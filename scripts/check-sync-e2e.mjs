#!/usr/bin/env node
/* Sync, end to end: two browsers, one account, the real Worker.

   Two Playwright contexts play a laptop and a phone. Each has its own
   localStorage and its own session cookie; they share one account on a
   local `wrangler dev` (D1 and R2 in a throwaway directory). The pages
   are the real built pages and the code paths are the real ones: a run
   is typed on the practice page, the Account card asks its question,
   the engine uploads, the other browser folds it in.

   What it holds the whole thing to, section by section:

     A. Practice already on a device joins the account when its owner
        signs in (release 41c, 41c.1), and the Account page lists it under
        Profiles in your account, switched on.
     B. A fresh browser signing in gets the account's profile and loses
        its untouched Default, so there is one profile, not two.
     C. A run typed on one device reaches the other, and going round
        again inflates nothing (the round-trip law, in the browser).
     C2. A run typed just before the page goes away reaches the account
        from the closing page itself, whether it is left for another
        address or its tab is closed (1 November 2026). Checked from the
        other device, before any later page could send it instead.
     W. A line typed on the welcome is kept as one run, marked "line", and
        reaches the other device once: its time, its day, and the streak
        are the same on both, further syncs add nothing, and it is in no
        average on either.
     D. Settings follow the last change, field by field; a device-only
        setting stays put.
     E. A profile deleted on one device goes on the other, and stays
        gone.
     F. Signing out stops sync and touches no data; nothing is sent
        afterwards.
     G. Deleting the account leaves the browser's copy, now nobody's.
     D2. Highlights (highlights/store.js): one on a library text reaches
        the other device with its note; one on a text of your own that is
        not in the account is in no blob; a restyle and a delete travel,
        the delete as a record of it, and more syncs bring nothing back.
     D3. A poem's favourite and an idiom's rating (itemFavorites,
        itemRatings) travel; an un-favourite travels and stays.
     Q. Your quarters and your day (release 248, the owner's report of
        November 30, 2026): things placed on the laptop and on the phone
        while apart are all in the room on both, in the page itself; a
        page opened on the phone just after its last look still brings
        the laptop's newest run, and the card's time typed today counts
        both devices.
     K. What the account keeps beside its profiles (release 41c): a word
        list, a text under the cap and the key that deletes a short link
        reach the other device; a text over 2,000,000 characters stays,
        marked On this device only on Your texts, and so does one past
        the account's 20,000,000 (release 11 of Your texts; they were
        100,000 and 1,000,000 before); a highlight on a text in the account
        travels, one on a text kept here does not; a text that grows past
        the cap leaves the account, marked so, and the other device keeps
        its copy, marked so; deletes of a list and a link travel; the
        replay of a personal best reaches the other device, and when the
        best is beaten its old replay leaves the account.
     X. A line typed signed out, in a browser that has typed nothing
        else, joins the account made there after it, and reaches a second
        device once. It is the day's only run: the streak is one day on
        both devices, and further syncs add nothing. (On an account of its
        own, at the end.)
     Y. A line typed signed out in another browser joins the account that
        has one already, through the Account card's question (Join): both
        lines are on both devices, once each.
     L. Keep on this device only: a profile switched off on the laptop
        leaves the account, the phone keeps its copy there only, and the
        switch says so on both.

   Needs a build with accounts ON pointing at a local Worker:
     GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8791 OG_SKIP=1 npm run build
   Usage: node scripts/check-sync-e2e.mjs   (needs _site served on 8765)
          npm run sync-e2e */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";
import { quartersInBuilt } from "./lib/help-switch.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail ? "  " + String(detail).slice(0, 300) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }

const SETTINGS = join(ROOT, "_site", "settings", "index.html");
if (!existsSync(SETTINGS)) die("_site/settings/index.html is missing. Build first (see the header of this file).");
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(readFileSync(SETTINGS, "utf8"));
if (!API) {
  console.log("\nThis build has accounts OFF: there is nothing to sync. check-account-card covers the OFF build.");
  console.log("\n0 passed, 0 failed   (accounts OFF build; skipped)");
  process.exit(0);
}
let apiUrl;
try { apiUrl = new URL(API); } catch { die(`The gt-api tag is not a URL: ${API}`); }
if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") {
  die(`This build points at ${API}. This gate drives a LOCAL Worker only.\nRebuild with: GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8791 OG_SKIP=1 npm run build`);
}
const PORT = apiUrl.port || "80";

/* ---------------- the Worker ---------------- */
const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");
const stateDir = mkdtempSync(join(tmpdir(), "gt-sync-"));
const wr = (args) => spawnSync(process.execPath, [WRANGLER, ...args], {
  cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" },
});
const mig = wr(["d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir]);
if (mig.status !== 0) die("Could not apply the local D1 migrations:\n" + (mig.stdout || "") + (mig.stderr || ""));

let apiLog = "";
const api = spawn(process.execPath, [
  WRANGLER, "dev", "--port", PORT, "--persist-to", stateDir,
  // The Worker is set up as the Custom Domain api.guerillatype.com
  // (wrangler.jsonc), and wrangler dev would hand it requests addressed
  // there, which a local-mode Worker refuses (assertDevIsLocal). It sees
  // the address the page really uses instead.
  "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
  "--var", `APP_ORIGIN:${B}`,
  "--var", "STATE_SECRET:local-gate-state-secret-0123456789",
  // Emailed links come back to the page (the Worker also checks that the
  // origin is http:// and that the request arrived on localhost).
  "--var", "DEV_LINKS:1",
  "--show-interactive-dev-session=false",
], { cwd: join(ROOT, "workers", "api"), env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" } });
api.stdout.on("data", (d) => { apiLog += d; });
api.stderr.on("data", (d) => { apiLog += d; });
function stopApi() {
  try {
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(api.pid), "/T", "/F"]);
    else api.kill("SIGTERM");
  } catch {}
  try { rmSync(stateDir, { recursive: true, force: true }); } catch {}
}
process.on("exit", stopApi);
process.on("SIGINT", () => { stopApi(); process.exit(130); });
async function waitForApi() {
  for (let i = 0; i < 120; i++) {
    try { const r = await fetch(`${API}/health`); if (r.ok) return true; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}
if (!(await waitForApi())) { stopApi(); die("The local Worker did not come up on " + API + ".\n" + apiLog.slice(-1500)); }

/* ---------------- two devices ---------------- */
const browser = await chromium.launch();
const errors = { laptop: [], phone: [] };
const apiCalls = { laptop: [], phone: [] };

async function device(name) {
  errors[name] = errors[name] || [];
  apiCalls[name] = apiCalls[name] || [];
  const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } });
  /* Sign-in asks once whether you are 13 or older (release 75, S.1 A); this browser has said yes. */
  await ctx.addInitScript(() => { try { localStorage.setItem("tt:age13", "yes"); } catch {} });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors[name].push(String(e)));
  page.on("request", (r) => {
    /* The site totals' anonymous count (release 19) goes from every
       visitor, signed in or not, without a cookie; it is checked by
       check-site-totals and left out here. Any other request counts. */
    /* So do the typical typist's median (release 51), the count of
       personal bests today (release 52), and today's daily board with
       the replays of its chosen runs on the daily text (release 59),
       read without a cookie. */
    try { const u = new URL(r.url()); const anon = !r.headers()["cookie"] && ((r.method() === "POST" && u.pathname === "/totals/run") || (r.method() === "GET" && /^\/totals\/(pb|text\/[^/]+)$/.test(u.pathname)) || (r.method() === "GET" && /^\/lb\/daily(-[a-z]{2})?(\/proof\/[^/]+)?$/.test(u.pathname))); if (u.origin === apiUrl.origin && !anon) apiCalls[name].push(`${r.method()} ${u.pathname}`); } catch {}
  });
  return { name, ctx, page };
}
const laptop = await device("laptop");
const phone = await device("phone");

const isoDay = new Date().toISOString().slice(0, 10);
const settle = (ms) => new Promise((r) => setTimeout(r, ms));

/* Everything a test wants to know about the browser's copy. */
const profiles = (d) => d.page.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]"));
const activeId = (d) => d.page.evaluate(() => JSON.parse(localStorage.getItem("tt:active-profile") || "null"));
const dirty = (d) => d.page.evaluate(() => JSON.parse(localStorage.getItem("tt:sync-dirty") || "null"));
/* The account, as the server lists it, asked from the page so the
   cookie goes along. */
const manifest = (d) => d.page.evaluate(async (api) => {
  const r = await fetch(api + "/sync", { credentials: "include" });
  return r.ok ? r.json() : { status: r.status };
}, API);

/* The card's sync line starts every page as "Checking your account" and
   ends in a settled sentence once the cycle the card runs on opening
   has finished (or at once, signed out). Waiting for THAT is how the
   tests below avoid racing the engine's own cycle. */
const waitSettled = (d, ms = 25000) => d.page.waitForFunction(() => {
  const signedIn = !document.getElementById("account-signed-in").hidden;
  const signedOut = !document.getElementById("account-signed-out").hidden;
  if (!signedIn && signedOut) return true;
  const text = document.getElementById("sync-status").textContent;
  return !document.getElementById("sync-now").disabled && /Synced at|up to date|could not|did not/.test(text);
}, null, { timeout: ms });
/* The account's page, /you/account/: the Account card of Settings until
   the quiet redesign, with the same ids. */
const openSettings = async (d, at = "") => {
  await d.page.goto(B + "/you/account/" + at, { waitUntil: "load" });
  await d.page.waitForSelector("[data-account-root]");
  await waitSettled(d);
  await settle(150);
};
const cardState = (d) => d.page.evaluate(() => ({
  signedIn: !document.getElementById("account-signed-in").hidden,
  status: document.getElementById("sync-status").textContent,
  /* Profiles in your account (release 41c, 41c.1): one switch each. */
  switchesShown: !!document.getElementById("sync-profiles-group") && !document.getElementById("sync-profiles-group").hidden,
  switches: [...document.querySelectorAll("#sync-profiles li")].map((li) => ({ id: li.dataset.id, text: li.textContent.trim(), on: !!(li.querySelector("input") || {}).checked })),
}));

/* A sync cycle, to completion: once the page's own cycle has settled,
   press the button and wait for the event the engine fires at the end
   of a cycle. The listener is registered before the click, so it
   cannot miss the event. */
async function syncNow(d) {
  await waitSettled(d);
  const done = d.page.evaluate(() => new Promise((res) => {
    window.addEventListener("gt:synced", (e) => res(e.detail), { once: true });
    setTimeout(() => res(null), 20000);
  }));
  await d.page.click("#sync-now");
  const detail = await done;
  await settle(200);
  return detail;
}

/* Sign in by email: ask for the link, open it, press the button. */
async function signIn(d, email) {
  await openSettings(d, "?new=1");
  await d.page.fill("#signin-email", email);
  const [res] = await Promise.all([
    d.page.waitForResponse((r) => r.url() === `${API}/auth/email` && r.request().method() === "POST"),
    d.page.click("#signin-email-send"),
  ]);
  const { devLink } = await res.json();
  await d.page.goto(devLink, { waitUntil: "load" });
  await Promise.all([
    d.page.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }),
    d.page.click("button[type=submit]"),
  ]);
  await d.page.waitForSelector("[data-account-root]");
  await waitSettled(d);
  await settle(150);
}

/* Type one real run on the practice page. Ten words, every key right,
   at about 170 wpm: a run over 285 wpm is flagged suspect and counts
   toward no day (session-recorder.js, owner's decision of 15 October),
   which an 8 ms delay (1,500 wpm) was, so the day checks failed. */
async function typeRun(d) {
  await d.page.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
  await d.page.waitForSelector('#tt-stage[data-state="ready"]');
  await d.page.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  const target = await d.page.evaluate(() => window.__tt.target);
  await d.page.click(".tt-stage").catch(() => {});
  await d.page.keyboard.type(target, { delay: 70 });
  await d.page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  await settle(400);
  return target;
}

/* Type the welcome's first line to its end, and wait until it is kept as
   a run in this browser. -> true once it is. */
async function typeLine(d) {
  await d.page.goto(B + "/welcome/", { waitUntil: "load" });
  await d.page.waitForTimeout(1500);
  const line = await d.page.evaluate(() => document.querySelector("#welcome-words .sr-only").textContent);
  for (const c of line) { await d.page.keyboard.press(c === " " ? "Space" : c); await d.page.waitForTimeout(80); }
  const kept = await d.page.waitForFunction(() => !localStorage.getItem("gt:welcome-lines") && JSON.parse(localStorage.getItem("tt:profiles") || "[]").some((p) => (p.sessions || []).some((s) => s.pk === "line")), null, { timeout: 20000 }).then(() => true, () => false);
  await settle(500);
  return kept;
}
const linesOf = (p) => ((p && p.sessions) || []).filter((s) => s.pk === "line");
/* The runs behind the average, by the module Stats reads. */
const averaged = (d) => d.page.evaluate(async () => {
  const [prof, kept] = await Promise.all([import("/assets/js/profiles.js"), import("/assets/js/stats/kept-range.js")]);
  return [...kept.speedDays(prof.getActive()).values()].reduce((n, x) => n + x.n, 0);
});

/* Change settings the way the settings page does: through profiles.js,
   which stamps each changed field with the time. */
const change = (d, patch) => d.page.evaluate(async (ch) => {
  const m = await import("/assets/js/profiles.js");
  m.updateActive((p) => {
    p.settings = { ...(p.settings || {}), ...(ch.settings || {}) };
    p.preferences = { ...(p.preferences || {}), ...(ch.preferences || {}) };
    return p;
  });
}, patch);

const EMAIL = "sync-" + Date.now() + "@example.com";
const sum = (a) => a.reduce((n, x) => n + x, 0);

try {
  /* ================================================================ A */
  console.log("\n## A. Practice already on the laptop joins the account at sign-in");
  const first = await typeRun(laptop);
  let L = await profiles(laptop);
  chk(L.length === 1 && L[0].lifetime.sessions === 1 && L[0].sessions.length === 1, "the laptop has one profile with one run in it", `${L.length} profiles, ${L[0] && L[0].lifetime.sessions} sessions`);
  const laptopId = L[0].id;
  const runChars = first.length;

  await signIn(laptop, EMAIL);
  chk(apiCalls.laptop.includes("GET /sync"), "signing in looks at the account straight away", apiCalls.laptop.filter((c) => /sync/.test(c)).join(", "));
  await laptop.page.waitForFunction(() => /uploaded/.test(document.getElementById("sync-status").textContent), null, { timeout: 15000 }).catch(() => {});
  let st = await cardState(laptop);
  chk(st.signedIn, "the laptop is signed in");
  chk(apiCalls.laptop.some((c) => c === `PUT /sync/${laptopId}`), "the profile is uploaded without a question", apiCalls.laptop.filter((c) => /sync/.test(c)).join(", "));
  let m = await manifest(laptop);
  chk(m.profiles.length === 1 && m.profiles[0].id === laptopId && m.profiles[0].devices.length === 1, "the account now holds that profile from one device", JSON.stringify(m.profiles).slice(0, 160));
  L = await profiles(laptop);
  chk(L[0].sync && L[0].sync.mode === "account" && typeof L[0].sync.account === "string", "the browser's copy knows it is in the account", JSON.stringify(L[0].sync).slice(0, 100));
  chk((await dirty(laptop)) === null, "and nothing is left waiting to upload");
  st = await cardState(laptop);
  chk(/Synced at .*1 uploaded/.test(st.status), "the card says so", st.status);
  chk(st.switches.length === 1 && st.switches[0].on && !/On this device only/.test(st.switches[0].text) && st.switchesShown, "and lists it under Profiles in your account, switched on", JSON.stringify(st.switches));

  /* ================================================================ B */
  console.log("\n## B. The phone signs in: the profile arrives, its untouched Default gives way");
  await openSettings(phone);
  let P = await profiles(phone);
  /* A browser stores nothing until its first save; the Default it would
     type into is held by the page (profiles.js, getProfiles). */
  const phoneDefault = await phone.page.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const p = m.getActive();
    return { id: p.id, sessions: p.lifetime.sessions, stored: m.hasStoredProfiles() };
  });
  chk(P.length === 0 && !phoneDefault.stored && phoneDefault.sessions === 0 && phoneDefault.id !== laptopId,
    "the phone starts with an empty Default of its own, not yet stored", JSON.stringify({ stored: P.length, ...phoneDefault }));
  const phoneDefaultId = phoneDefault.id;
  await signIn(phone, EMAIL);
  P = await profiles(phone);
  chk(P.length === 1 && P[0].id === laptopId, "the phone has ONE profile, and it is the laptop's", P.map((p) => p.id).join(","));
  chk(P[0].lifetime.sessions === 1 && P[0].sessions.length === 1 && P[0].sessions[0].id === L[0].sessions[0].id, "with the run that was typed on the laptop", `${P[0].lifetime.sessions} sessions`);
  chk(P[0].lifetime.chars === L[0].lifetime.chars && (P[0].daily[isoDay] || {}).sessions === 1, "and the same totals", `${P[0].lifetime.chars} vs ${L[0].lifetime.chars}`);
  chk((await activeId(phone)) === laptopId, "it is the open profile");
  chk(!P.some((p) => p.id === phoneDefaultId), "the empty Default is gone");
  chk(Object.keys(P[0].perKey || {}).length > 0, "the adaptive model came too", Object.keys(P[0].perKey || {}).length + " keys");
  st = await cardState(phone);
  chk(/brought to this device/.test(st.status) || /up to date/.test(st.status), "the card explains", st.status);

  /* ================================================================ C */
  console.log("\n## C. A run on the phone reaches the laptop; going round again counts nothing twice");
  const second = await typeRun(phone);
  P = await profiles(phone);
  chk(P[0].lifetime.sessions === 2, "the phone has two runs");
  chk((await dirty(phone)) !== null, "and knows it has something to upload");
  await openSettings(phone);
  let r = await syncNow(phone);
  chk((await dirty(phone)) === null, "opening the card, or Sync now, uploads it", JSON.stringify(r && r.result));
  m = await manifest(phone);
  chk(m.profiles.length === 1 && m.profiles[0].devices.length === 2, "the account holds a blob from each device", JSON.stringify(m.profiles).slice(0, 160));

  await openSettings(laptop);
  r = await syncNow(laptop);
  L = await profiles(laptop);
  chk(Object.keys(L[0].sync.seen || {}).length === 1, "the laptop folded the phone's blob in", JSON.stringify(L[0].sync.seen));
  chk(L[0].lifetime.sessions === 2 && L[0].sessions.length === 2, "and shows two runs", `${L[0].lifetime.sessions}`);
  chk(L[0].lifetime.chars === first.length + second.length, "with the characters of both", `${L[0].lifetime.chars} = ${first.length} + ${second.length}`);
  chk((L[0].daily[isoDay] || {}).sessions === 2, "on one day", JSON.stringify(L[0].daily));
  chk(L[0].sessions.every((s) => !s.suspect), "neither run was flagged suspect (typed under 285 wpm)");

  // Round trips. Nothing may grow.
  for (let i = 0; i < 2; i++) { await syncNow(laptop); await openSettings(phone); await syncNow(phone); await openSettings(laptop); }
  L = await profiles(laptop); P = await profiles(phone);
  chk(L[0].lifetime.sessions === 2 && P[0].lifetime.sessions === 2, "after two round trips both still say two runs", `${L[0].lifetime.sessions} / ${P[0].lifetime.sessions}`);
  chk(L[0].lifetime.chars === P[0].lifetime.chars && L[0].lifetime.chars === first.length + second.length, "and the same characters", `${L[0].lifetime.chars} / ${P[0].lifetime.chars}`);
  chk((L[0].daily[isoDay] || {}).sessions === 2 && (P[0].daily[isoDay] || {}).sessions === 2, "the day bucket did not inflate");
  const finger = (p) => sum(Object.values(p.perFinger || {}).map((f) => f.n || 0));
  chk(finger(L[0]) === finger(P[0]) && finger(L[0]) > 0, "per-finger counts agree", `${finger(L[0])} / ${finger(P[0])}`);

  /* ================================================================ C2 */
  console.log("\n## C2. A run typed just before the page goes away still reaches the account");
  {
    const phoneDevice = await phone.page.evaluate(() => localStorage.getItem("tt:device-id"));
    const stampOf = async () => {
      const mm = await manifest(laptop);
      const dev = ((mm.profiles || [])[0] || { devices: [] }).devices.find((x) => x.deviceId === phoneDevice);
      return dev ? dev.updatedAt : "";
    };
    // Left for another address, a few seconds after the run (its bytes are ready).
    let before = await stampOf();
    await typeRun(phone);
    await settle(1500);
    await phone.page.goto("about:blank");
    await settle(1500);
    let after = await stampOf();
    chk(after && after > before, "leaving the page for another address sent the run from the page itself", `${before} -> ${after}`);
    // The tab closed at once, before the bytes could be made ready.
    before = after;
    await typeRun(phone);
    await phone.page.close({ runBeforeUnload: false });
    await settle(1500);
    after = await stampOf();
    chk(after && after > before, "closing the tab right after the run sent it too", `${before} -> ${after}`);
    // The laptop now has all four runs; the phone gets a fresh tab for what follows.
    phone.page = await phone.ctx.newPage();
    phone.page.on("pageerror", (e) => errors.phone.push(String(e)));
    await openSettings(laptop);
    await syncNow(laptop);
    L = await profiles(laptop);
    chk(L[0].lifetime.sessions === 4, "and the laptop folds in both, four runs in all", `${L[0].lifetime.sessions}`);
    await openSettings(phone);
    await syncNow(phone);
    P = await profiles(phone);
    chk(P[0].lifetime.sessions === 4 && (await dirty(phone)) === null, "the phone agrees, with nothing left queued", `${P[0].lifetime.sessions}`);
  }

  /* ================================================================ W */
  console.log("\n## W. A line of the welcome is one run on both devices");
  /* A fresh minute of the account's sync allowance (see E). */
  await new Promise((r) => setTimeout(r, 61000));
  {
    /* What a line adds to: the time typed, the day, and the streak. */
    const tally = (p) => ({ ms: p.lifetime.totalMs, runs: p.lifetime.sessions, day: p.daily[isoDay] || {}, streak: p.lifetime.streakDays });
    const same = (a, b) => a.ms === b.ms && a.runs === b.runs && a.streak === b.streak && ["sessions", "timeMs", "chars", "wn", "ws", "as"].every((k) => (a.day[k] || 0) === (b.day[k] || 0));
    const said = (t) => `${t.runs} runs, ${t.ms} ms, day ${t.day.sessions} runs ${t.day.timeMs} ms, ${t.day.wn} in the average, streak ${t.streak}`;
    const was = tally((await profiles(laptop))[0]), wasPhone = tally((await profiles(phone))[0]);
    const wasAveraged = await averaged(phone);
    chk(same(was, wasPhone), "before it, both devices have the same totals", `${said(was)} / ${said(wasPhone)}`);

    const kept = await typeLine(laptop);
    L = await profiles(laptop);
    const mine = linesOf(L[0]), run = mine[0] || {}, now = tally(L[0]);
    chk(kept && mine.length === 1, "the line is one run on the laptop, marked as a line", `${mine.length}: ${run.id}, ${run.ms} ms`);
    chk(now.runs === was.runs + 1 && now.ms === was.ms + run.ms && now.day.sessions === was.day.sessions + 1 && now.day.timeMs === was.day.timeMs + run.ms && now.streak === was.streak && now.streak === 1, "it adds one run and its own time to the total and to the day, and the streak is still one day", `${said(was)} -> ${said(now)}`);

    /* Once to bring it, and twice more, where nothing may grow. */
    for (const round of ["the phone has it", "after a second round", "after a third round"]) {
      await openSettings(laptop); await syncNow(laptop);
      await openSettings(phone); await syncNow(phone);
      L = await profiles(laptop); P = await profiles(phone);
      const there = linesOf(P[0]), a = tally(L[0]), b = tally(P[0]);
      chk(there.length === 1 && there[0].id === run.id && there[0].ms === run.ms && P[0].sessions.filter((s) => s.id === run.id).length === 1, `${round}: the same run once, still marked as a line`, there.map((s) => `${s.id}, ${s.ms} ms`).join("; "));
      chk(same(a, now) && same(b, now), `${round}: the time typed, the day, and the streak are the laptop's, counted once`, `laptop ${said(a)}; phone ${said(b)}`);
    }
    const inAverage = await averaged(phone);
    chk(inAverage === wasAveraged && inAverage === was.runs && (P[0].daily[isoDay] || {}).wn === wasPhone.day.wn, "and it is in no average on the phone", `${inAverage} runs averaged of ${P[0].lifetime.sessions}`);
  }

  /* ================================================================ D */
  console.log("\n## D. Settings follow the last change, field by field");
  /* A fresh minute of the account's sync allowance: the steps above ask for
     about 60 in a minute, which is the whole of it (see E). */
  await new Promise((r) => setTimeout(r, 61000));
  await change(phone, { settings: { caret: "block", layout: "dvorak" } });
  await change(laptop, { preferences: { soundTheme: "mechanical" } });
  await openSettings(phone); await syncNow(phone);
  await openSettings(laptop); await syncNow(laptop);
  L = await profiles(laptop);
  chk(L[0].settings.caret === "block", "the laptop got the caret the phone chose", L[0].settings.caret);
  chk(L[0].preferences.soundTheme === "mechanical", "and kept the sound it chose itself", L[0].preferences.soundTheme);
  chk(L[0].settings.layout !== "dvorak", "the keyboard layout stayed the laptop's own: it describes the machine", L[0].settings.layout);
  await openSettings(phone); await syncNow(phone);
  P = await profiles(phone);
  chk(P[0].preferences.soundTheme === "mechanical" && P[0].settings.caret === "block" && P[0].settings.layout === "dvorak", "the phone has both changes and its own layout", `${P[0].preferences.soundTheme} ${P[0].settings.caret} ${P[0].settings.layout}`);

  /* =============================================================== D2 */
  console.log("\n## D2. Highlights: those on library texts travel, folded one by one; those on your own texts never leave");
  /* A fresh minute of the account's sync allowance (see E). */
  await new Promise((r) => setTimeout(r, 61000));
  {
    /* Through the store the reader uses (highlights/store.js), so the
       records are the reader's own; check-highlights drives the reader. */
    const put = (d, rec) => d.page.evaluate(async (r) => {
      const [{ save }, { getActiveId }] = await Promise.all([import("/assets/js/highlights/store.js"), import("/assets/js/profiles.js")]);
      return save(getActiveId(), r);
    }, rec);
    const listOf = (d, all) => d.page.evaluate(async (all) => {
      const [st, { getActiveId }] = await Promise.all([import("/assets/js/highlights/store.js"), import("/assets/js/profiles.js")]);
      return all ? st.allOf(getActiveId()) : st.listFor(getActiveId());
    }, !!all);
    const base = { ch: 0, start: 0, end: 4, exact: "Hope", prefix: "", suffix: " is the thing", style: 1 };
    const lib = await put(laptop, { ...base, text: "poem:p-dickinson-hope-is-thing-with-feathers", note: "A note on the laptop" });
    const own = await put(laptop, { ...base, text: "own-seg:c_secret1", exact: "my own words", note: "private" });
    await openSettings(laptop); await syncNow(laptop);
    const blobs = await laptop.page.evaluate(async (api) => {
      const m = await (await fetch(api + "/sync", { credentials: "include" })).json();
      const out = [];
      for (const pr of m.profiles || []) for (const dv of pr.devices || []) {
        const r = await fetch(`${api}/sync/${encodeURIComponent(pr.id)}/${encodeURIComponent(dv.deviceId)}`, { credentials: "include" });
        const buf = new Uint8Array(await r.arrayBuffer());
        let text;
        if (buf[0] === 0x1f && buf[1] === 0x8b) text = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
        else text = new TextDecoder().decode(buf);
        out.push(text);
      }
      return out;
    }, API);
    const sent = blobs.join("\n");
    chk(sent.includes(lib.id) && sent.includes("A note on the laptop"), "the highlight on a library poem is in the laptop's copy in the account", `${blobs.length} blobs`);
    chk(!sent.includes(own.id) && !sent.includes("my own words") && !sent.includes("c_secret1"), "the one on a text of the laptop's own that is not in the account is not, nor its words or its text's id");
    await openSettings(phone); await syncNow(phone);
    let ph = await listOf(phone);
    chk(ph.some((r) => r.id === lib.id && r.note === "A note on the laptop") && !ph.some((r) => r.id === own.id), "the phone has the library highlight with its note, and not the private one", ph.map((r) => r.id).join(","));
    /* The phone restyles it; the laptop deletes it a moment later: the
       later change wins on both, and the delete leaves a record. */
    await phone.page.evaluate(async (id) => {
      const [st, { getActiveId }] = await Promise.all([import("/assets/js/highlights/store.js"), import("/assets/js/profiles.js")]);
      const r = (await st.listFor(getActiveId())).find((x) => x.id === id);
      await st.save(getActiveId(), { ...r, style: 3 });
    }, lib.id);
    await openSettings(phone); await syncNow(phone);
    await openSettings(laptop); await syncNow(laptop);
    let lp = await listOf(laptop);
    chk((lp.find((r) => r.id === lib.id) || {}).style === 3, "the phone's restyle reaches the laptop", JSON.stringify(lp.find((r) => r.id === lib.id) || null).slice(0, 120));
    await laptop.page.evaluate(async (id) => {
      const [st, { getActiveId }] = await Promise.all([import("/assets/js/highlights/store.js"), import("/assets/js/profiles.js")]);
      await st.remove(getActiveId(), { id });
    }, lib.id);
    await openSettings(laptop); await syncNow(laptop);
    await openSettings(phone); await syncNow(phone);
    ph = await listOf(phone);
    const phAll = await listOf(phone, true);
    chk(!ph.some((r) => r.id === lib.id) && phAll.some((r) => r.id === lib.id && r.deleted), "the laptop's delete reaches the phone, as a record of the delete", JSON.stringify(phAll).slice(0, 160));
    /* Going round again brings nothing back. */
    for (let i = 0; i < 2; i++) { await openSettings(phone); await syncNow(phone); await openSettings(laptop); await syncNow(laptop); }
    lp = await listOf(laptop);
    ph = await listOf(phone);
    chk(!lp.some((r) => r.id === lib.id) && !ph.some((r) => r.id === lib.id) && lp.some((r) => r.id === own.id), "and stays deleted on both after more syncs; the laptop keeps its private one", `${lp.length} ${ph.length}`);
  }

  /* =============================================================== D3 */
  console.log("\n## D3. A poem's favourite and an idiom's rating travel, under their own keys, and an un-favourite stays");
  /* A fresh minute of the account's sync allowance, after D2's rounds. */
  await new Promise((r) => setTimeout(r, 61000));
  {
    const write = (d, fn, args) => d.page.evaluate(async ([fn, args]) => { const m = await import("/assets/js/personal.js"); return !!m[fn](...args); }, [fn, args]);
    const prof = (d) => d.page.evaluate(async () => { const { getActive } = await import("/assets/js/profiles.js"); const p = getActive(); return { f: p.itemFavorites || null, r: p.itemRatings || null, q: p.favorites || null }; });
    await write(laptop, "setItemFavorite", ["poem", "p-blake-tyger", true]);
    await write(laptop, "setItemRating", ["idiom", "id-acid-test", 4]);
    await openSettings(laptop); await syncNow(laptop);
    await openSettings(phone); await syncNow(phone);
    let ph = await prof(phone);
    chk((ph.f || []).some((f) => f.id === "poem:p-blake-tyger") && ph.r && ph.r["idiom:id-acid-test"] && ph.r["idiom:id-acid-test"].r === 4,
      "the laptop's favourite poem and its idiom rated 4 reach the phone", JSON.stringify(ph));
    chk(!(ph.q || []).some((f) => /:/.test(f.id)), "and nothing of theirs goes into the quotes' favourites", JSON.stringify(ph.q));
    await write(phone, "setItemFavorite", ["poem", "p-blake-tyger", false]);
    await openSettings(phone); await syncNow(phone);
    for (let i = 0; i < 2; i++) { await openSettings(laptop); await syncNow(laptop); await openSettings(phone); await syncNow(phone); }
    const lp = await prof(laptop);
    ph = await prof(phone);
    chk(!(lp.f || []).length && !(ph.f || []).length, "the phone's un-favourite reaches the laptop and stays gone after more syncs", JSON.stringify([lp.f, ph.f]));
  }

  /* ================================================================ K */
  /* ================================================================ Q */
  console.log("\n## Q. Your room and your day, on both devices");
  {
    /* As the Depot and the Trading Post's fold record a purchase (the
       depot record), then placed as the quarters page places it
       (social/my-quarters.js placeThing), which stamps the change. */
    const furnish = (d, things) => d.page.evaluate(async (list) => {
      const P = await import("/assets/js/profiles.js");
      const M = await import("/assets/js/social/my-quarters.js");
      P.updateActive((p) => { p.depot = { ...(p.depot || {}), bought: { ...((p.depot || {}).bought || {}) } }; for (const [, id] of list) p.depot.bought["q:" + id] = { at: "2026-11-29T10:00:00.000Z", price: 50 }; return p; });
      const out = [];
      for (const [place, id] of list) { out.push(M.placeThing(place, id)); await new Promise((r) => setTimeout(r, 5)); }
      return out;
    }, things);
    const LAPTOP = [["desk", "desk-mug"], ["wall", "wall-fern"], ["light", "light-lantern"], ["window", "win-chime"], ["roof", "roof-birdhouse"]];
    const PHONE = [["shelf", "shelf-crate"]];
    await openSettings(laptop); await openSettings(phone);
    const placedL = await furnish(laptop, LAPTOP);
    const placedP = await furnish(phone, PHONE);
    chk(placedL.every(Boolean) && placedP.every(Boolean), "the laptop places five things and the phone one, apart", JSON.stringify([placedL, placedP]));
    await openSettings(laptop); await syncNow(laptop);
    await openSettings(phone); await syncNow(phone);
    await openSettings(laptop); await syncNow(laptop);
    const roomRows = async (d) => {
      await d.page.goto(B + "/you/room/", { waitUntil: "load" });
      /* The rows are drawn while the list view is closed, so they are
         waited for in the page, not on the screen. */
      await d.page.waitForSelector("[data-quarters-places] .glist__row", { state: "attached" });
      await settle(300);
      return d.page.evaluate(() => Object.fromEntries([...document.querySelectorAll(".glist__row[data-place]")].map((b) => [b.dataset.place, (b.getAttribute("aria-label") || "").toLowerCase()])));
    };
    const wantNames = { desk: "tin mug", wall: "hanging fern", light: "hurricane lantern", window: "wind chime", roof: "birdhouse", shelf: "crate shelf" };
    /* While Your room is away (site.quarters.shown false, December 20,
       2026) its page draws no rows, but the room still syncs, since
       nothing is deleted: each device's profile must hold all six
       places. While it is shown, the page is read as before. */
    const roomShown = quartersInBuilt(await (await fetch(B + "/")).text());
    const wantIds = Object.fromEntries([...LAPTOP, ...PHONE]);
    for (const d of [phone, laptop]) {
      if (roomShown) {
        const rows = await roomRows(d);
        const missing = Object.entries(wantNames).filter(([pl, name]) => !(rows[pl] || "").includes(name)).map(([pl]) => pl);
        chk(!missing.length, `${d.name}: Your room shows all six things, inside and outside`, missing.length ? "missing " + missing.join(", ") + " " + JSON.stringify(rows) : "");
      } else {
        const places = (((((await profiles(d))[0] || {}).preferences || {}).quarters || {}).places) || {};
        const missing = Object.entries(wantIds).filter(([pl, id]) => places[pl] !== id).map(([pl]) => pl);
        chk(!missing.length, `${d.name}: with the room away, its profile still holds all six things, inside and outside`, missing.length ? "missing " + missing.join(", ") + " " + JSON.stringify(places) : "");
      }
    }

    /* The phone has just looked (opening Your quarters). The laptop types
       a run and sends it; the phone opens the typing page at once. */
    await typeRun(laptop);
    await openSettings(laptop); await syncNow(laptop);
    const L1 = await profiles(laptop);
    const newest = L1[0].sessions.slice().sort((a, b) => String(b.at).localeCompare(String(a.at)))[0].id;
    await typeRun(phone);
    const arrived = await phone.page.waitForFunction((id) => JSON.parse(localStorage.getItem("tt:profiles") || "[]").some((p) => (p.sessions || []).some((s) => s.id === id)), newest, { timeout: 15000 }).then(() => true, () => false);
    chk(arrived, "a page opened on the phone just after its last look brings the laptop's newest run, unasked");
    await settle(500);
    const today = await phone.page.evaluate(async () => {
      const g = await import("/assets/js/engine/daily-goal.js");
      const el = document.getElementById("results-today");
      return { shown: el ? el.textContent : null, want: g.typedTodayText().replace(/ today$/, "") };
    });
    const P1 = await profiles(phone);
    const day = Object.keys(P1[0].daily).sort().pop();
    const ms = P1[0].sessions.filter((x) => !x.suspect && String(x.at).slice(0, 10) === isoDay).reduce((t, x) => t + (Number(x.ms) || 0), 0);
    chk(P1[0].daily[day].timeMs >= ms - 1 && today.want && (today.shown === null || today.shown === today.want), "the time typed today on the phone counts both devices' runs, and the card says so", `${JSON.stringify(today)} ${P1[0].daily[day].timeMs} vs ${ms}`);
  }

  console.log("\n## K. What the account keeps beside its profiles: word lists, texts, short links' keys, replays of bests");
  /* A fresh minute of the account's sync allowance (see E). */
  await new Promise((r) => setTimeout(r, 61000));
  /* An object of the account, as the server holds it, read from the page
     so the cookie goes along; gzip is undone. */
  const fetchText = (d, path) => d.page.evaluate(async ([api, path]) => {
    const r = await fetch(api + path, { credentials: "include" });
    if (!r.ok) return null;
    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf[0] === 0x1f && buf[1] === 0x8b) return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
    return new TextDecoder().decode(buf);
  }, [API, path]);
  const keepState = (d) => d.page.evaluate(() => JSON.parse(localStorage.getItem("tt:sync-keep") || "{}"));
  const textsOf = (d) => d.page.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]"));
  /* What Your texts shows for each text: its title and its tags. */
  const yourTexts = async (d) => {
    await d.page.goto(B + "/texts/", { waitUntil: "load" });
    await d.page.waitForSelector("#saved-list .saved-item, #saved-list .stats-empty, .saved-item", { timeout: 15000 }).catch(() => {});
    await settle(400);
    return d.page.evaluate(() => Object.fromEntries([...document.querySelectorAll(".saved-item[id^='text-']")].map((a) => [a.id.slice(5), (a.querySelector(".saved-item__tags") || {}).textContent || ""])));
  };
  const laptopDevice = await laptop.page.evaluate(() => localStorage.getItem("tt:device-id"));
  let made;
  {
    await openSettings(laptop);
    made = await laptop.page.evaluate(async () => {
      const [lists, texts, marks] = await Promise.all([import("/assets/js/engine/own-lists.js"), import("/assets/js/engine/custom-text.js"), import("/assets/js/sync/keep-marks.js")]);
      const wl = lists.saveWordList({ name: "Spanish verbs", raw: "hablar comer vivir", split: "words", order: "shuffle" });
      const small = await texts.saveText({ title: "Notes for my class", raw: "The quick brown fox jumps over the lazy dog. ".repeat(40) });
      const big = await texts.saveText({ title: "A whole book", raw: "Call me Ishmael and listen well. ".repeat(64000) });
      /* A short link's key as share/short-link.js keeps it (making a real
         one needs the site's Pages Function, which this server lacks). */
      const code = "AbCdEfGh12", token = "TokenTokenTokenToken1234", e = Date.now() + 300 * 86400000;
      localStorage.setItem("tt:short-links", JSON.stringify({ v: 1, links: [{ c: code, k: token, e, r: null, h: "0123456789abcd" }] }));
      marks.touched();
      return { list: wl.list.id, small: small.id, smallBytes: small.bytes, big: big.id, bigBytes: big.bytes, code, token, e };
    });
    chk(made.smallBytes < 2000000 && made.bigBytes > 2000000, "the laptop has a short text and one over 2,000,000 characters", `${made.smallBytes} and ${made.bigBytes}`);
    await syncNow(laptop);
    let mk = await manifest(laptop);
    const listedTexts = ((mk.keep || {}).texts || []);
    chk(listedTexts.some((t) => t.id === made.small && t.chars > 0 && t.chars <= 2000000), "the short text's words are in the account, counted by the server", JSON.stringify(listedTexts));
    chk(!listedTexts.some((t) => t.id === made.big), "the one over 2,000,000 characters is not");
    const copy = await fetchText(laptop, `/sync/account/${encodeURIComponent(laptopDevice)}`);
    chk(!!copy && copy.includes("Spanish verbs") && copy.includes("hablar comer vivir") && copy.includes(made.token) && copy.includes("Notes for my class"), "the laptop's copy of the account's things holds the list, the link's key and the text's title", (copy || "").slice(0, 160));
    chk(!!copy && !copy.includes("A whole book") && !copy.includes(made.big), "and nothing of the text kept on the laptop, not even its title");
    const words = await fetchText(laptop, `/sync/texts/${made.small}`);
    chk(!!words && words.includes("quick brown fox") && !words.includes("Notes for my class"), "the text's words are one object, without its title");
    let tags = await yourTexts(laptop);
    chk(/On this device only/.test(tags[made.big] || "") && !/On this device only/.test(tags[made.small] || "x"), "Your texts marks the long one On this device only, and not the short one", JSON.stringify(tags));
  }
  {
    await openSettings(phone);
    await syncNow(phone);
    const lists = await phone.page.evaluate(() => JSON.parse(localStorage.getItem("tt:word-lists") || "[]"));
    chk(lists.some((l) => l.id === made.list && l.raw === "hablar comer vivir" && l.name === "Spanish verbs"), "the word list reaches the phone", JSON.stringify(lists).slice(0, 160));
    const ts = await textsOf(phone);
    chk(ts.some((t) => t.id === made.small && t.title === "Notes for my class") && !ts.some((t) => t.id === made.big), "the short text reaches the phone with its title; the long one does not", ts.map((t) => t.title).join(" | "));
    const body = await phone.page.evaluate(async (id) => (await (await import("/assets/js/engine/custom-text.js")).getSegments(id)).join(" "), made.small);
    chk(/quick brown fox/.test(body), "and its words are there to type", body.slice(0, 80));
    const links = await phone.page.evaluate(() => JSON.parse(localStorage.getItem("tt:short-links") || "{}"));
    chk(((links && links.links) || []).some((l) => l.c === made.code && l.k === made.token), "the short link's key reaches the phone", JSON.stringify(links).slice(0, 160));
    const tags = await yourTexts(phone);
    chk(made.small in tags && !/On this device only/.test(tags[made.small]), "Your texts on the phone lists it, unmarked", JSON.stringify(tags));
  }
  /* Highlights on a text of your own: on one in the account they travel. */
  await new Promise((r) => setTimeout(r, 61000));
  {
    const hl = (d, text, exact) => d.page.evaluate(async ([text, exact]) => {
      const [{ save }, { getActiveId }] = await Promise.all([import("/assets/js/highlights/store.js"), import("/assets/js/profiles.js")]);
      return save(getActiveId(), { text, ch: 0, start: 4, end: 4 + exact.length, exact, prefix: "The ", suffix: " fox", style: 2, note: "a note on my text" });
    }, [text, exact]);
    const onSmall = await hl(laptop, `own-seg:${made.small}`, "quick brown");
    const onBig = await hl(laptop, `own-seg:${made.big}`, "Ishmael and listen");
    await openSettings(laptop); await syncNow(laptop);
    const blob = await fetchText(laptop, `/sync/${encodeURIComponent(laptopId)}/${encodeURIComponent(laptopDevice)}`);
    chk(!!blob && blob.includes(onSmall.id) && !blob.includes(onBig.id) && !blob.includes("Ishmael and listen"), "a highlight on a text in the account goes with the profile; one on the text kept on the laptop does not");
    await openSettings(phone); await syncNow(phone);
    const ph = await phone.page.evaluate(async () => {
      const [st, { getActiveId }] = await Promise.all([import("/assets/js/highlights/store.js"), import("/assets/js/profiles.js")]);
      return st.listFor(getActiveId());
    });
    chk(ph.some((r) => r.id === onSmall.id && r.note === "a note on my text") && !ph.some((r) => r.id === onBig.id), "the phone has the highlight on the shared text, with its note, and not the other", ph.map((r) => r.text).join(","));
  }
  /* A text that grows past the cap after it synced (41c.3). Edit makes a
     text longer since release 8 of Your texts, so the words are made
     longer here through the edit's own save (engine/text-edit.js), which
     writes them to the texts' database (engine/texts-db.js; the old
     store, custom-store.js, holds no text since release 4), sets the
     record's length and notes the change for sync. */
  await new Promise((r) => setTimeout(r, 61000));
  {
    const grown = await laptop.page.evaluate(async (id) => {
      const [{ getChapters, getSaved }, { saveEdit }] = await Promise.all([import("/assets/js/engine/custom-text.js"), import("/assets/js/engine/text-edit.js")]);
      const chapters = (await getChapters(id)).map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((q) => ({ id: q.id, text: q.text })) }));
      const last = chapters[chapters.length - 1];
      for (let i = 0; i < 4300; i++) last.paragraphs.push({ id: `p${last.paragraphs.length}`, text: "More words that make this text grow past the cap. ".repeat(10).trim() });
      const out = await saveEdit(id, { title: getSaved(id).title, structure: chapters });
      return out.item.bytes;
    }, made.small);
    await openSettings(laptop); await syncNow(laptop);
    const mk = await manifest(laptop);
    chk(grown > 2000000 && !((mk.keep || {}).texts || []).some((t) => t.id === made.small), "a text that grows past 2,000,000 characters leaves the account: its words are deleted there", `${grown} characters; ${JSON.stringify((mk.keep || {}).texts)}`);
    chk((await fetchText(laptop, `/sync/texts/${made.small}`)) === null, "and the server no longer has them");
    let tags = await yourTexts(laptop);
    chk(/On this device only/.test(tags[made.small] || ""), "Your texts on the laptop marks it On this device only", JSON.stringify(tags));
    await openSettings(phone); await syncNow(phone);
    tags = await yourTexts(phone);
    chk(made.small in tags && /On this device only/.test(tags[made.small]), "the phone keeps its copy, marked On this device only", JSON.stringify(tags));
  }
  /* Deletes travel: the word list deleted on the phone, and the short link. */
  {
    await openSettings(phone);
    await phone.page.route("**/s/" + made.code, (route) => (route.request().method() === "DELETE" ? route.fulfill({ status: 204 }) : route.continue()));
    const out = await phone.page.evaluate(async ([id, code]) => {
      const [lists, links] = await Promise.all([import("/assets/js/engine/own-lists.js"), import("/assets/js/share/short-link.js")]);
      return { list: lists.deleteWordList(id), link: (await links.deleteShortLink(code)).ok };
    }, [made.list, made.code]);
    chk(out.list && out.link, "the phone deletes the word list and the short link", JSON.stringify(out));
    await syncNow(phone);
    await openSettings(laptop); await syncNow(laptop);
    const lists = await laptop.page.evaluate(() => JSON.parse(localStorage.getItem("tt:word-lists") || "[]"));
    const links = await laptop.page.evaluate(() => JSON.parse(localStorage.getItem("tt:short-links") || "null"));
    chk(!lists.some((l) => l.id === made.list), "the list is deleted on the laptop too", JSON.stringify(lists).slice(0, 120));
    chk(!((links && links.links) || []).some((l) => l.c === made.code), "and so is the link's key", JSON.stringify(links));
    await openSettings(phone); await syncNow(phone);
    const back = await phone.page.evaluate(() => JSON.parse(localStorage.getItem("tt:word-lists") || "[]"));
    chk(!back.some((l) => l.id === made.list), "and another sync brings neither back");
  }
  /* Replays of personal bests. A best is set here as a faster run would
     set it, with a replay of its own, so the test does not depend on
     which of the runs above was fastest. */
  await new Promise((r) => setTimeout(r, 61000));
  {
    const setBest = (d, id, wpm) => d.page.evaluate(async ([id, wpm]) => {
      const [rs, pf] = await Promise.all([import("/assets/js/engine/replay-store.js"), import("/assets/js/profiles.js")]);
      await rs.save({ id, keylog: [[0, "h", 0], [180, "i", 0]], textHash: rs.textHash("hi"), prefs: 0, text: "hi", at: new Date().toISOString() });
      pf.updateActive((p) => {
        p.testBests = p.testBests || {};
        /* The runs above set a best for each layout they were typed on
           (qwerty, and dvorak on the phone), each with its replay: the
           new, faster best takes each of them, so a merge keeps it and
           only its replay is the best's. */
        const keys = Object.keys(p.testBests).filter((k) => k.startsWith("words:10|"));
        for (const key of keys.length ? keys : ["words:10|en-1k|-|standard|qwerty"]) p.testBests[key] = { wpm, acc: 100, raw: wpm, cons: 90, at: new Date().toISOString(), id };
        return p;
      });
      return true;
    }, [id, wpm]);
    const replaysListed = async (d) => ((((await manifest(d)).keep || {}).replays) || []).filter((r) => r.profileId === laptopId).map((r) => r.id).sort();
    await openSettings(laptop);
    await setBest(laptop, "s_bestlaptop1", 400);
    await syncNow(laptop);
    chk(JSON.stringify(await replaysListed(laptop)) === JSON.stringify(["s_bestlaptop1"]), "the replay of the laptop's personal best is in the account, and only the best's", JSON.stringify(await replaysListed(laptop)));
    await openSettings(phone); await syncNow(phone);
    const got = await phone.page.evaluate(async () => (await import("/assets/js/engine/replay-store.js")).get("s_bestlaptop1"));
    chk(!!got && got.best === true && Array.isArray(got.keylog) && got.keylog.length === 2, "the phone has it, kept as a best", JSON.stringify(got).slice(0, 120));
    await setBest(phone, "s_bestphone01", 450);
    await syncNow(phone);
    chk(JSON.stringify(await replaysListed(phone)) === JSON.stringify(["s_bestphone01"]), "the phone beats the best: its replay goes in, the old best's leaves the account", JSON.stringify(await replaysListed(phone)));
    await openSettings(laptop); await syncNow(laptop);
    const lp = await laptop.page.evaluate(async () => { const rs = await import("/assets/js/engine/replay-store.js"); return { now: await rs.get("s_bestphone01"), old: await rs.get("s_bestlaptop1") }; });
    chk(!!lp.now && lp.now.best === true && !!lp.old && !lp.old.best, "the laptop gets the new best's replay; its old one is kept only as one of its runs", JSON.stringify({ now: !!lp.now && lp.now.best, old: !!lp.old && lp.old.best }));
  }

  /* ================================================================ L */
  console.log("\n## L. Keep on this device only: one switch per profile, on the Account page");
  await new Promise((r) => setTimeout(r, 61000));
  {
    await openSettings(laptop);
    const kidsId = await laptop.page.evaluate(async (main) => {
      const m = await import("/assets/js/profiles.js");
      const k = m.addProfile("Kids");
      m.setActiveId(main);
      return k.id;
    }, laptopId);
    await syncNow(laptop);
    let mm = await manifest(laptop);
    chk(mm.profiles.some((p) => p.id === kidsId), "a profile made while signed in is in the account", JSON.stringify(mm.profiles.map((p) => p.name)));
    await openSettings(phone); await syncNow(phone);
    let ps = await cardState(phone);
    chk(ps.switches.length === 2 && ps.switches.every((x) => x.on), "the phone has it too, and both profiles are switched on", JSON.stringify(ps.switches));
    await openSettings(laptop);
    const sel = `#sync-profiles li[data-id="${kidsId}"] input`;
    const gone = laptop.page.waitForResponse((res) => res.request().method() === "DELETE" && res.url().includes(`/sync/${kidsId}`), { timeout: 20000 }).catch(() => null);
    await laptop.page.focus(sel);
    await laptop.page.keyboard.press("Space");
    const res = await gone;
    chk(!!res && res.status() === 200 && /kept=1/.test(res.url()), "turning its switch off takes it out of the account, kept rather than deleted", res ? res.url() : "no DELETE");
    await settle(600);
    let ls = await cardState(laptop);
    const kidsRow = ls.switches.find((x) => x.id === kidsId);
    chk(!!kidsRow && !kidsRow.on && /On this device only/.test(kidsRow.text), "the laptop's switch is off and says On this device only", JSON.stringify(kidsRow));
    chk((await laptop.page.evaluate(() => document.activeElement && document.activeElement.type)) === "checkbox", "focus stays on the switch");
    mm = await manifest(laptop);
    chk(!mm.profiles.some((p) => p.id === kidsId) && mm.deleted.some((d) => d.id === kidsId && d.kept === true), "the account lists it as kept on a device, not as deleted", JSON.stringify(mm.deleted));
    /* Opening the card syncs, and that cycle is the one that reads the
       record and keeps the copy here: a Sync now after it finds nothing
       to do and says "Everything is up to date", so the card is read as
       that first cycle left it, as "the card says why" does below. */
    await openSettings(phone);
    await phone.page.waitForFunction((id) => JSON.parse(localStorage.getItem("tt:profiles") || "[]").some((p) => p && p.id === id && p.sync && p.sync.mode === "local"), kidsId, { timeout: 10000 }).catch(() => {});
    await settle(300);
    const P2 = await profiles(phone);
    const kids = P2.find((p) => p.id === kidsId);
    chk(!!kids && kids.sync && kids.sync.mode === "local", "the phone keeps its copy, on that device only", JSON.stringify(kids && kids.sync));
    ps = await cardState(phone);
    const pr = ps.switches.find((x) => x.id === kidsId);
    chk(!!pr && !pr.on && /On this device only/.test(pr.text) && /on this device only, as chosen on another device/.test(ps.status), "and its switch there says so, as does the status line", JSON.stringify({ pr, status: ps.status }));
    /* Kids goes from both, so E finds the devices as it expects them. */
    for (const d of [laptop, phone]) {
      await d.page.evaluate(async ([id, main]) => { const m = await import("/assets/js/profiles.js"); m.deleteProfile(id); m.setActiveId(main); }, [kidsId, laptopId]);
    }
  }

  /* ================================================================ M */
  console.log("\n## M. An account's 20,000,000 characters: the oldest texts first, the rest kept on the device");
  await new Promise((r) => setTimeout(r, 61000));
  {
    await openSettings(laptop);
    const ids = await laptop.page.evaluate(async () => {
      const texts = await import("/assets/js/engine/custom-text.js");
      const out = [];
      for (let i = 0; i < 11; i++) {
        const t = await texts.saveText({ title: `Chapter ${i + 1}`, raw: `Chapter ${i + 1}. ` + "Words to fill a long chapter of a book. ".repeat(49400) });
        out.push({ id: t.id, bytes: t.bytes });
        await new Promise((r) => setTimeout(r, 5));
      }
      return out;
    });
    chk(ids.every((t) => t.bytes > 1950000 && t.bytes < 2000000), "eleven texts of just under 2,000,000 characters", ids.map((t) => t.bytes).join(","));
    await syncNow(laptop);
    await openSettings(laptop);
    await syncNow(laptop);
    const listed = (((await manifest(laptop)).keep || {}).texts || []);
    const total = listed.reduce((n, t) => n + t.chars, 0);
    chk(listed.length === 10 && ids.slice(0, 10).every((t) => listed.some((x) => x.id === t.id)) && total <= 20000000, "the ten oldest are in the account, within 20,000,000 characters", `${listed.length} texts, ${total} characters`);
    const tags = await yourTexts(laptop);
    chk(/On this device only/.test(tags[ids[10].id] || "") && ids.slice(0, 10).every((t) => !/On this device only/.test(tags[t.id] || "x")), "the newest, which does not fit, is marked On this device only, and only it", JSON.stringify(ids.map((t) => /On this device only/.test(tags[t.id] || "") ? 1 : 0)));
  }

  /* ================================================================ E */
  console.log("\n## E. Deleting the profile on the phone deletes it on the laptop, and it stays deleted");
  /* The account allows 60 sync requests a minute (SYNC_LIMIT in
     workers/api/wrangler.jsonc), and D2's rounds of syncing on two
     devices of one account come close to it: on a busy machine the
     delete below met a 429. A minute's pause gives E a fresh allowance,
     as a person would have. */
  await new Promise((r) => setTimeout(r, 61000));
  /* Delete profile is on Settings, under Profile and data. */
  await phone.page.goto(B + "/settings/", { waitUntil: "load" });
  await settle(1500);
  const deleted = phone.page.waitForResponse((res) => res.request().method() === "DELETE" && /\/sync\//.test(res.url()), { timeout: 20000 }).catch(() => null);
  await phone.page.click("#profile-delete");
  await phone.page.waitForSelector("[data-ok]:visible");
  const warning = await phone.page.evaluate(() => document.querySelector("[data-message]").textContent);
  chk(/in your account/.test(warning) && /every device/.test(warning), "the confirmation says it is in the account and goes everywhere", warning.slice(0, 120));
  await confirmOk(phone.page, "[data-ok]:visible");
  const delRes = await deleted;
  chk(!!delRes && delRes.status() === 200, "the deletion reaches the account", delRes ? delRes.status() : "no DELETE request");
  m = await manifest(phone);
  /* L left a record of Kids, kept on a device: that one is not a delete. */
  const deletes = m.deleted.filter((d) => !d.kept);
  chk(m.profiles.length === 0 && deletes.length === 1 && deletes[0].id === laptopId, "the account lists it as deleted", JSON.stringify(m).slice(0, 700) + " laptop " + laptopId);

  await openSettings(laptop);
  /* The card can read as settled a moment before the removal is
     written (a busy machine showed the old profile still there, and the
     card's "removed because it was deleted" a moment later): give the
     cycle up to ten seconds to finish writing. */
  await laptop.page.waitForFunction((id) => !JSON.parse(localStorage.getItem("tt:profiles") || "[]").some((p) => p && p.id === id), laptopId, { timeout: 10000 }).catch(() => {});
  L = await profiles(laptop);
  chk(!L.some((p) => p.id === laptopId) && L.length === 1 && L[0].lifetime.sessions === 0, "and is left with a fresh Default", L.map((p) => p.name + ":" + p.lifetime.sessions).join(","));
  /* The card's status is written when the cycle ends, a moment after the
     removal on a busy machine ("Syncing…" until then). */
  await laptop.page.waitForFunction(() => !/^Syncing/.test(document.getElementById("sync-status").textContent), null, { timeout: 15000 }).catch(() => {});
  st = await cardState(laptop);
  chk(/removed because it was deleted on another device/.test(st.status), "the card says why", st.status);
  const laptopDefault = L[0].id;
  // A second look changes nothing: the deletion is not re-applied, the
  // new Default is not a twin of anything.
  r = await syncNow(laptop);
  L = await profiles(laptop);
  chk(L.length === 1 && L[0].id === laptopDefault, "a second look leaves the new Default alone", L.length);

  /* ================================================================ F */
  console.log("\n## F. Signing out stops sync and touches nothing");
  const before = JSON.stringify(await profiles(laptop));
  await openSettings(laptop);
  await laptop.page.click("#signout");
  await settle(600);
  apiCalls.laptop = [];
  await typeRun(laptop);
  await laptop.page.goto(B + "/stats/", { waitUntil: "load" });
  await settle(1500);
  await laptop.page.goto(B + "/settings/", { waitUntil: "load" });
  await settle(1500);
  chk(apiCalls.laptop.length === 0, "no request goes to the API after signing out", apiCalls.laptop.join(", "));
  const after = await profiles(laptop);
  chk(after.length === 1 && after[0].id === laptopDefault && after[0].lifetime.sessions === 1, "the run typed signed out is in the browser, where it was always going to be", after.map((p) => p.lifetime.sessions).join(","));
  chk(JSON.parse(before)[0].id === after[0].id, "and signing out deleted nothing");
  chk((await dirty(laptop)) === null, "nothing is queued for an account that is not signed in");

  /* ================================================================ F2 */
  console.log("\n## F2. Wipe everything while signed in signs out on the server too");
  await signIn(laptop, EMAIL);
  chk((await cardState(laptop)).signedIn, "the laptop is signed in again");
  /* Wipe everything is on Settings, under Profile and data. */
  await laptop.page.goto(B + "/settings/", { waitUntil: "load" });
  await settle(1200);
  await laptop.page.click("#reset-all");
  await laptop.page.waitForSelector("[data-ok]:visible");
  const wipeWarning = await laptop.page.evaluate(() => document.querySelector("[data-message]").textContent);
  chk(/signs you out/.test(wipeWarning), "the wipe dialog says it signs you out", wipeWarning.slice(0, 160));
  await Promise.all([laptop.page.waitForEvent("load", { timeout: 20000 }).catch(() => null), confirmOk(laptop.page, "[data-ok]:visible")]);
  await settle(800);
  const meAfterWipe = await laptop.page.evaluate(async (api) => (await fetch(api + "/auth/me", { credentials: "include" })).status, API);
  chk(meAfterWipe === 401, "the server no longer knows the laptop's session", String(meAfterWipe));
  await laptop.page.goto(B + "/you/account/?auth=ok", { waitUntil: "load" });
  await settle(1200);
  chk(!(await cardState(laptop)).signedIn, "so a sign-in marker cannot bring the previous person back");

  /* ================================================================ G */
  console.log("\n## G. Deleting the account leaves the phone's copy, now nobody's");
  await openSettings(phone);
  P = await profiles(phone);
  const phoneCount = P.length;
  /* The worst order, forced (December 24, 2026): the page's opening
     check of who is signed in is answered only once the account is gone,
     and before the page hears that its deletion went through. The
     profiles once kept the dead account's name when this happened. */
  let sayGone, sayTold;
  const isGone = new Promise((r) => { sayGone = r; });
  const wasTold = new Promise((r) => { sayTold = r; });
  let refused = 0;
  await phone.page.route("**/auth/me", async (route) => {
    await isGone;
    const res = await route.fetch();
    refused = res.status();
    await route.fulfill({ response: res });
    sayTold();
  });
  await phone.page.route("**/auth/account", async (route) => {
    if (route.request().method() !== "DELETE") return route.continue();
    const res = await route.fetch();
    sayGone();
    await Promise.race([wasTold, settle(10000)]);
    await settle(300);
    await route.fulfill({ response: res });
  });
  await phone.page.goto(B + "/you/account/", { waitUntil: "load" });
  await phone.page.waitForSelector("#account-delete:visible");
  await phone.page.click("#account-delete");
  await phone.page.waitForSelector("[data-ok]:visible");
  await confirmOk(phone.page, "[data-ok]:visible");
  await wasTold;
  await settle(2500);
  await phone.page.unroute("**/auth/me");
  await phone.page.unroute("**/auth/account");
  chk(refused === 401, "the page's opening check was answered after the account was gone", String(refused));
  st = await cardState(phone);
  chk(!st.signedIn, "the phone is signed out");
  P = await profiles(phone);
  chk(P.length === phoneCount, "its profiles are still there", `${P.length}`);
  chk(!P.some((p) => p.sync && p.sync.account), "and none of them claims to be in an account any more", JSON.stringify(P.map((p) => p.sync)));
  chk((await phone.page.evaluate(() => localStorage.getItem("tt:sync-deletes"))) === null, "no deletion is queued for an account that no longer exists");
  m = await manifest(phone);
  chk(m.status === 401, "the account is really gone", JSON.stringify(m));

  /* ================================================================ X */
  console.log("\n## X. A line typed signed out, and nothing else: it joins the account made after it, and is a day of the streak on both devices");
  /* An account and browsers of their own, so no count above changes. */
  const EMAIL2 = "line-" + Date.now() + "@example.com";
  const tallyOf = (p) => { const lt = (p && p.lifetime) || {}, day = ((p && p.daily) || {})[isoDay] || {}; return { runs: lt.sessions, ms: lt.totalMs, dayRuns: day.sessions, dayMs: day.timeMs, wn: day.wn || 0, streak: lt.streakDays, last: lt.lastDay }; };
  const saidOf = (t) => `${t.runs} runs, ${t.ms} ms, day ${t.dayRuns} runs ${t.dayMs} ms, ${t.wn} in the average, streak ${t.streak}, last day ${t.last}`;
  /* What a profile holding these lines and nothing else must say. */
  const onlyLines = (p, runs) => {
    const t = tallyOf(p), there = linesOf(p), time = sum(runs.map((x) => x.ms));
    return p.sessions.length === runs.length && there.length === runs.length && runs.every((x) => there.filter((s) => s.id === x.id && s.ms === x.ms).length === 1)
      && t.runs === runs.length && t.dayRuns === runs.length && t.ms === time && t.dayMs === time && t.wn === 0 && Object.keys(p.daily).length === 1;
  };
  const oneDay = (p) => p.lifetime.streakDays === 1 && p.lifetime.lastDay === isoDay;
  const told = (p) => `${linesOf(p).map((s) => `${s.id} ${s.ms} ms`).join(", ")}; ${saidOf(tallyOf(p))}`;
  const home = await device("home"), away = await device("away");
  let lineX = {};
  {
    const kept = await typeLine(home);
    let H = await profiles(home);
    lineX = linesOf(H[0])[0] || {};
    chk(kept && H.length === 1 && lineX.ms > 0 && onlyLines(H[0], [lineX]), "signed out, the line is kept in the browser as its one run", H[0] && told(H[0]));
    chk(H.length === 1 && oneDay(H[0]), "a line alone makes a streak of one day there", H[0] && saidOf(tallyOf(H[0])));
    chk(apiCalls.home.filter((c) => /sync/.test(c)).length === 0, "and nothing was sent to an account", apiCalls.home.join(", "));

    await signIn(home, EMAIL2);
    await syncNow(home);
    H = await profiles(home);
    chk(H.length === 1 && H[0].sync && H[0].sync.mode === "account" && onlyLines(H[0], [lineX]) && oneDay(H[0]), "the account made in that browser takes the line in, with nothing to answer", H[0] && told(H[0]));
    await signIn(away, EMAIL2);
    for (const round of ["the second device has it", "after one more round"]) {
      await openSettings(home); await syncNow(home);
      await openSettings(away); await syncNow(away);
      H = await profiles(home);
      const S = await profiles(away);
      chk(S.length === 1 && S[0].id === H[0].id && onlyLines(S[0], [lineX]) && onlyLines(H[0], [lineX]), `${round}: the same line once, its time and its day counted once, and in no average`, `first ${told(H[0])} / second ${told(S[0])}`);
      chk(oneDay(H[0]) && oneDay(S[0]), `${round}: the streak is one day on both, ending today`, `first ${H[0].lifetime.streakDays} (${H[0].lifetime.lastDay}) / second ${S[0].lifetime.streakDays} (${S[0].lifetime.lastDay})`);
    }
    chk((await averaged(home)) === 0 && (await averaged(away)) === 0, "Stats averages no run on either device");
  }

  /* ================================================================ Y */
  console.log("\n## Y. A line typed signed out in another browser joins that account through the card's question");
  /* A fresh minute of the account's sync allowance (see E). */
  await new Promise((r) => setTimeout(r, 61000));
  {
    const third = await device("third");
    const kept = await typeLine(third);
    let T = await profiles(third);
    const lineY = linesOf(T[0])[0] || {};
    chk(kept && T.length === 1 && lineY.ms > 0 && lineY.id !== lineX.id && onlyLines(T[0], [lineY]) && oneDay(T[0]), "signed out, the third browser has a line of its own", T[0] && told(T[0]));
    await signIn(third, EMAIL2);
    const asks = await third.page.waitForSelector("#sync-offers button:visible", { timeout: 15000 }).then(() => true, () => false);
    const question = await third.page.evaluate(() => document.getElementById("sync-offers").textContent);
    chk(asks && /named Default with 1 run\./.test(question), "signing in asks whether to join its one run into the account's profile", question);
    await third.page.click("#sync-offers button:text-is('Join')");
    await third.page.waitForFunction(() => !document.querySelector("#sync-offers button") && JSON.parse(localStorage.getItem("tt:profiles") || "[]").length === 1, null, { timeout: 20000 }).catch(() => {});
    await syncNow(third);
    for (const round of ["joined", "after one more round"]) {
      await openSettings(third); await syncNow(third);
      await openSettings(away); await syncNow(away);
      T = await profiles(third);
      const S = await profiles(away);
      chk(T.length === 1 && S.length === 1 && T[0].id === S[0].id && onlyLines(T[0], [lineX, lineY]) && onlyLines(S[0], [lineX, lineY]), `${round}: both lines once each on both devices, their time and the day counted once, and in no average`, `third ${told(T[0])} / second ${told(S[0])}`);
      chk(oneDay(T[0]) && oneDay(S[0]), `${round}: and the streak is still one day on both`, `third ${T[0].lifetime.streakDays} (${T[0].lifetime.lastDay}) / second ${S[0].lifetime.streakDays} (${S[0].lifetime.lastDay})`);
    }
    chk((await averaged(third)) === 0 && (await averaged(away)) === 0, "and Stats still averages no run");
  }

  console.log("\n## Errors");
  chk(errors.laptop.length === 0, "no uncaught errors on the laptop", errors.laptop.slice(0, 2).join(" | "));
  chk(errors.phone.length === 0, "no uncaught errors on the phone", errors.phone.slice(0, 2).join(" | "));
  const others = ["home", "away", "third"].flatMap((n) => errors[n]);
  chk(others.length === 0, "nor in the browsers of X and Y", others.slice(0, 2).join(" | "));
} catch (e) {
  chk(false, "the run completed", (e && e.stack) || String(e));
} finally {
  await browser.close();
  stopApi();
}

console.log(`\n${pass} passed, ${fail} failed   (accounts ON build, local Worker)`);
process.exit(fail ? 1 : 0);
