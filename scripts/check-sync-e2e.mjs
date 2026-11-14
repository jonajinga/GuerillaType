#!/usr/bin/env node
/* Sync, end to end: two browsers, one account, the real Worker.

   Two Playwright contexts play a laptop and a phone. Each has its own
   localStorage and its own session cookie; they share one account on a
   local `wrangler dev` (D1 and R2 in a throwaway directory). The pages
   are the real built pages and the code paths are the real ones: a run
   is typed on the practice page, the Account card asks its question,
   the engine uploads, the other browser folds it in.

   What it holds the whole thing to, section by section:

     A. Practice already on a device is NOT uploaded when its owner signs
        in; it is asked about, and uploaded only on a yes.
     B. A fresh browser signing in gets the account's profile and loses
        its untouched Default, so there is one profile, not two.
     C. A run typed on one device reaches the other, and going round
        again inflates nothing (the round-trip law, in the browser).
     C2. A run typed just before the page goes away reaches the account
        from the closing page itself, whether it is left for another
        address or its tab is closed (1 November 2026). Checked from the
        other device, before any later page could send it instead.
     D. Settings follow the last change, field by field; a device-only
        setting stays put.
     E. A profile deleted on one device goes on the other, and stays
        gone.
     F. Signing out stops sync and touches no data; nothing is sent
        afterwards.
     G. Deleting the account leaves the browser's copy, now nobody's.
     D2. Highlights (highlights/store.js): one on a library text reaches
        the other device with its note; one on a text of your own is in
        no blob; a restyle and a delete travel, the delete as a record
        of it, and more syncs bring nothing back.
     D3. A poem's favourite and an idiom's rating (itemFavorites,
        itemRatings) travel; an un-favourite travels and stays.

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
  cwd: join(ROOT, "workers", "api"), encoding: "utf8", env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" },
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
  const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors[name].push(String(e)));
  page.on("request", (r) => {
    /* The site totals' anonymous count (release 19) goes from every
       visitor, signed in or not, without a cookie; it is checked by
       check-site-totals and left out here. Any other request counts. */
    try { const u = new URL(r.url()); if (u.origin === apiUrl.origin && !(r.method() === "POST" && u.pathname === "/totals/run" && !r.headers()["cookie"])) apiCalls[name].push(`${r.method()} ${u.pathname}`); } catch {}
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
const openSettings = async (d) => {
  await d.page.goto(B + "/you/account/", { waitUntil: "load" });
  await d.page.waitForSelector("[data-account-root]");
  await waitSettled(d);
  await settle(150);
};
const cardState = (d) => d.page.evaluate(() => ({
  signedIn: !document.getElementById("account-signed-in").hidden,
  status: document.getElementById("sync-status").textContent,
  asks: [...document.querySelectorAll("#sync-asks li")].map((li) => li.textContent.trim()),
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
  await openSettings(d);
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
   at about 170 wpm: a run over 250 wpm is flagged suspect and counts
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
  console.log("\n## A. Practice already on the laptop is asked about, not uploaded");
  const first = await typeRun(laptop);
  let L = await profiles(laptop);
  chk(L.length === 1 && L[0].lifetime.sessions === 1 && L[0].sessions.length === 1, "the laptop has one profile with one run in it", `${L.length} profiles, ${L[0] && L[0].lifetime.sessions} sessions`);
  const laptopId = L[0].id;
  const runChars = first.length;

  await signIn(laptop, EMAIL);
  chk(apiCalls.laptop.includes("GET /sync"), "signing in looks at the account straight away", apiCalls.laptop.filter((c) => /sync/.test(c)).join(", "));
  /* The question is drawn after the status line settles; under load it
     came after the 150 ms the sign-in allows. Wait for it, up to 10 s. */
  await laptop.page.waitForSelector("#sync-asks li", { timeout: 10000 }).catch(() => {});
  let st = await cardState(laptop);
  chk(st.signedIn, "the laptop is signed in");
  chk(st.asks.length === 1 && /Default on this device has progress that is not in your account/.test(st.asks[0]), "the card asks about the profile instead of uploading it", st.asks.join(" | "));
  chk(!apiCalls.laptop.some((c) => c.startsWith("PUT /sync")), "nothing has been uploaded", apiCalls.laptop.filter((c) => /sync/.test(c)).join(", "));
  let m = await manifest(laptop);
  chk(Array.isArray(m.profiles) && m.profiles.length === 0, "and the account is empty", JSON.stringify(m).slice(0, 120));

  {
    const done = laptop.page.evaluate(() => new Promise((res) => {
      window.addEventListener("gt:synced", (e) => res(e.detail), { once: true });
      setTimeout(() => res(null), 20000);
    }));
    await laptop.page.click("#sync-asks li:first-child button:first-of-type");   // Add it to my account
    const r = await done;
    chk(!!r && r.result && r.result.uploaded === 1, "saying yes uploads it", JSON.stringify(r && r.result));
  }
  m = await manifest(laptop);
  chk(m.profiles.length === 1 && m.profiles[0].id === laptopId && m.profiles[0].devices.length === 1, "the account now holds that profile from one device", JSON.stringify(m.profiles).slice(0, 160));
  L = await profiles(laptop);
  chk(L[0].sync && L[0].sync.mode === "account" && typeof L[0].sync.account === "string", "the browser's copy knows it is in the account", JSON.stringify(L[0].sync).slice(0, 100));
  chk((await dirty(laptop)) === null, "and nothing is left waiting to upload");
  st = await cardState(laptop);
  chk(st.asks.length === 0 && /Synced at .*1 uploaded/.test(st.status), "the card says so", st.status);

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
  chk(L[0].sessions.every((s) => !s.suspect), "neither run was flagged suspect (typed under 250 wpm)");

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

  /* ================================================================ D */
  console.log("\n## D. Settings follow the last change, field by field");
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
    chk(!sent.includes(own.id) && !sent.includes("my own words") && !sent.includes("c_secret1"), "the one on a text of the laptop's own is not, nor its words or its text's id");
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
  chk(m.profiles.length === 0 && m.deleted.length === 1 && m.deleted[0].id === laptopId, "the account lists it as deleted", JSON.stringify(m).slice(0, 700) + " laptop " + laptopId);

  await openSettings(laptop);
  /* The card can read as settled a moment before the removal is
     written (a busy machine showed the old profile still there, and the
     card's "removed because it was deleted" a moment later): give the
     cycle up to ten seconds to finish writing. */
  await laptop.page.waitForFunction((id) => !JSON.parse(localStorage.getItem("tt:profiles") || "[]").some((p) => p && p.id === id), laptopId, { timeout: 10000 }).catch(() => {});
  L = await profiles(laptop);
  chk(!L.some((p) => p.id === laptopId) && L.length === 1 && L[0].lifetime.sessions === 0, "and is left with a fresh Default", L.map((p) => p.name + ":" + p.lifetime.sessions).join(","));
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
  await phone.page.click("#account-delete");
  await phone.page.waitForSelector("[data-ok]:visible");
  await confirmOk(phone.page, "[data-ok]:visible");
  await settle(1200);
  st = await cardState(phone);
  chk(!st.signedIn, "the phone is signed out");
  P = await profiles(phone);
  chk(P.length === phoneCount, "its profiles are still there", `${P.length}`);
  chk(!P.some((p) => p.sync && p.sync.account), "and none of them claims to be in an account any more", JSON.stringify(P.map((p) => p.sync)));
  chk((await phone.page.evaluate(() => localStorage.getItem("tt:sync-deletes"))) === null, "no deletion is queued for an account that no longer exists");
  m = await manifest(phone);
  chk(m.status === 401, "the account is really gone", JSON.stringify(m));

  console.log("\n## Errors");
  chk(errors.laptop.length === 0, "no uncaught errors on the laptop", errors.laptop.slice(0, 2).join(" | "));
  chk(errors.phone.length === 0, "no uncaught errors on the phone", errors.phone.slice(0, 2).join(" | "));
} catch (e) {
  chk(false, "the run completed", (e && e.stack) || String(e));
} finally {
  await browser.close();
  stopApi();
}

console.log(`\n${pass} passed, ${fail} failed   (accounts ON build, local Worker)`);
process.exit(fail ? 1 : 0);
