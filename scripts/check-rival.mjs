#!/usr/bin/env node
/* A rival (release 60; plans/social.md, section 6, and plans/boards.md,
   "Release 60, a rival"), the site side, in a real browser, in whichever
   mode the site was BUILT (read from the gt-api tag, as
   check-suggest-handicap.mjs does). The account service's own rules,
   among them that only opted-in players are paired and nothing can be
   sent between rivals, are tested in workers/api/test/rival.test.ts.

   Node only, always:
     N. social/rival.js: the band is within a tenth of the faster speed,
        or 5 wpm; the change reads "Up 12 wpm", "Down 3 wpm", "The same"
        or "Not known yet"; the waiting lines say I look every hour ("A
        rival for everyone", 23 November 2026); the sparring rival is
        worked out from this device's runs alone, a few percent from
        your own average, the same all week, and with no runs at all.
        The Worker's rival routes write no notice and send nothing to a
        person. The privacy page's sentences on a rival are as pinned
        here (a sentence a gate pins changes with the gate).

   Accounts OFF:
     O. The Rival page is not built, no page links it or loads a rival
        module, and the privacy page says nothing of a rival.

   Accounts ON (GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port>),
   against the real Worker started here with a throwaway local D1:
     S. Signed out: the Rival page shows the one Sign in row, and
        neither it nor Compete asks the account service about a rival.
     T. The switch: Find me a rival starts on (23 November 2026: on
        unless turned off). A, the only account and no owner set for this
        Worker: the page says nobody can be paired yet and shows the
        sparring rival, named Sparring rival, with no picture, no link
        and no End pairing, and a line that says it is not a person;
        Compete's row says Sparring rival. B signs in, opens the page and
        is paired with A at once. C signs in alone and turns it off.
     R. Paired (each week's ranked runs written straight into the local
        D1): A's Rival page shows B's
        handle, Not yet for practiced today, B's speed this week, Up 12
        wpm since last week, and A's own speed; no picture, no link to B
        and nothing to press but End pairing. Compete's Your rival row,
        in This week since release 76 (M.3), says Not yet today. B sends
        the day it typed, and A's page says Yes, and so does the row.
     X. Nothing can be sent between them: a phrase, a duel and a
        suggestion are refused as not to a friend, and B's inbox stays
        empty.
     E. A ends the pairing: A's page says it ended for both; B's says
        only that the pairing ended, and both get the sparring rival;
        Compete's row shows B Sparring rival. A turns the switch off, and
        it stays off, with no rival of any kind.
     I. The owner standing in (GET /rival's answer for it, played to
        C's page): the owner's codename, the footnote that says I stand
        in, and End pairing with its own note; the owner's own page says
        how many people the owner stands in for.
     W. An account service from before release 60: the Rival page says
        rivals are not ready and shows no switch; Compete's row shows no
        value.

   Usage: BASE_URL=http://localhost:8940 node scripts/check-rival.mjs
   (with accounts on, use localhost, not 127.0.0.1, so cookies stick). */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log(`\nRUN ABORTED, the counts are partial.\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});

/* The privacy page's sentences on a rival, accounts on. */
const PRIVACY = [
  "Under Compete → This week → Your rival, Find me a rival is on unless you turn it off.",
  "While it is on, the account service keeps for each week the number of your ranked runs it replayed and the sum of their speeds, nothing else about them, and when you turn it off it keeps only that it is off; it pairs you with someone else who has it on, as near your speed as it can, at once or within the hour, and never with someone either of you blocked.",
  "Until it has counted three of your ranked runs, it goes by the ranked runs it already keeps for the leaderboards, only to choose your rival.",
  "When no one else can be paired with you, your rival may be the site's owner, who stands in until someone else can be; the owner may stand in for many people at once, and sees only how many.",
  "Where not even the owner can stand in, a sparring rival is worked out in your browser from the runs on this device, and nothing about it is sent.",
  "Your rival sees your rank, your codename, your speed this week and last week, and whether you typed today, on their Rival page and on Play, and nothing else: no picture, no link and no way to send you anything.",
  "Either of you can end the pairing, which deletes it, and the other is told only that it ended; each of you keeps the other as your last rival, so you are not paired again straight away.",
  "Turning the switch off ends it too, and deletes everything kept for it.",
  "A rival stays until either of you ends it, turns Find me a rival off or deletes their account, or until your speeds move apart and someone nearer is free; the owner standing in stays until someone else can be paired with you. Block deletes either, and a week's count of your ranked runs is deleted five weeks after the week began.",
  "and a rival sees your speed this week and whether you typed today unless you turn off Find me a rival (see A rival).",
];

/* ================================================================ node */
console.log("## N. The band, the words, and what the service can send");
{
  const r = await import(pathToFileURL(join(ROOT, "src/assets/js/social/rival.js")).href);
  chk(r.inBand(60, 66) && !r.inBand(60, 67) && r.inBand(20, 25) && !r.inBand(20, 26), "two speeds are near within a tenth of the faster, or 5 wpm");
  chk(r.changeText(62, 50) === "Up 12.00 wpm" && r.changeText(47, 50) === "Down 3.00 wpm" && r.changeText(50.2, 50) === "Up 0.20 wpm" && r.changeText(50.004, 50) === "The same" && r.changeText(50, null) === "Not known yet",
    "the change since last week reads Up, Down, The same or Not known yet", [r.changeText(62, 50), r.changeText(47, 50), r.changeText(50.2, 50), r.changeText(50, null)].join(" | "));
  chk(r.weekText(null) === "No ranked runs yet" && r.weekText(61.6) === "61.60 wpm", "a week with no ranked run says so, and a week's speed shows to two places");
  chk(r.waitingText({ on: true, mine: { runs: 5 }, min: 3 }) === "Nobody can be paired with you yet. I look every hour.", "no rival: I look every hour");
  chk(r.waitingText({ on: true, ended: true, mine: { runs: 5 }, min: 3 }) === "The pairing ended. I look for someone new every hour.", "ended by the other: only that it ended");
  chk(r.waitingText({ on: true, rival: { handle: "AmberBeacon917" }, mine: { runs: 5 }, min: 3 }) === "", "paired: no waiting line");
  chk(r.waitingText({ on: true, mine: { runs: 1 }, min: 3 }) === "Nobody can be paired with you yet. I look every hour." && r.waitingText({ on: false }) === "",
    "too few runs no longer holds pairing back; off says nothing");
  chk(r.SPAR_NAME === "Sparring rival", "the sparring rival is named Sparring rival, a name no codename can have");
  const none = r.sparring([], new Date(2026, 10, 25, 12));
  chk(none.week >= r.SPAR_START * 0.95 && none.week <= r.SPAR_START * 1.09 && none.mine === null, "with no runs at all, it types near 40 wpm, and your week has no run", JSON.stringify(none));
  const mine = [
    { wpm: 80, at: new Date(2026, 10, 18, 9).toISOString() },
    { wpm: 82, at: new Date(2026, 10, 19, 9).toISOString() },
    { wpm: 90, at: new Date(2026, 10, 24, 9).toISOString() },
  ];
  const mon = r.sparring(mine, new Date(2026, 10, 24, 12)), sun = r.sparring([...mine, { wpm: 120, at: new Date(2026, 10, 27, 9).toISOString() }], new Date(2026, 10, 29, 20));
  const share = Math.abs(mon.week / 81 - 1);
  chk(share >= 0.029 && share <= 0.081 && mon.mine === 90, "it types a few percent from your average going into the week", JSON.stringify(mon));
  chk(sun.week === mon.week, "and the same all week, whatever you type in it", JSON.stringify([mon.week, sun.week]));
  chk(typeof r.sparPracticed("2026-11-24") === "boolean" && r.sparPracticed("2026-11-24") === r.sparPracticed("2026-11-24"), "whether it practiced today is chosen by the date");
  const svc = readFileSync(join(ROOT, "workers/api/src/social/rival.ts"), "utf8");
  chk(!/putNotice|putAsk|INSERT INTO notices|spendSend/.test(svc), "the Worker's rival routes write no notice and send nothing to a person");
  const priv = readFileSync(join(ROOT, "src/privacy.md"), "utf8");
  const missing = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missing.length, "the privacy page's sentences on a rival are as pinned", missing.join(" | "));
}

const { chromium } = await import("./lib/gate-browser.mjs");
const SETTINGS = join(ROOT, "_site", "settings", "index.html");
if (!existsSync(SETTINGS)) die("_site/settings/index.html is missing. Build first.");
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(readFileSync(SETTINGS, "utf8"));
const browser = await chromium.launch();
const errors = [];
const mainText = (p) => p.evaluate(() => (document.querySelector("main") || document.body).textContent.replace(/\s+/g, " "));

/* ================================================================ off */
if (!API) {
  console.log("\n## O. Accounts off: no rival anywhere");
  chk(!existsSync(join(ROOT, "_site", "you", "rival", "index.html")), "the Rival page is not built");
  const pages = [];
  const walk = (d) => { for (const n of readdirSync(d)) { const f = join(d, n); if (statSync(f).isDirectory()) { if (n !== "og" && n !== "assets") walk(f); } else if (n === "index.html") pages.push(f); } };
  walk(join(ROOT, "_site"));
  const loading = pages.filter((f) => /href="?\/you\/rival\/|rival-day\.js|rival-row\.js/.test(readFileSync(f, "utf8")));
  chk(pages.length > 100 && !loading.length, "no page links the Rival page or loads a rival module", loading.slice(0, 5).join(" "));
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  chk(!/rival/i.test(await mainText(page)), "the privacy page says nothing of a rival");
  await ctx.close();
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

/* ================================================================ on */
let apiUrl;
try { apiUrl = new URL(API); } catch { die(`The gt-api tag is not a URL: ${API}`); }
if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") {
  die(`This build points at ${API}. This gate drives a LOCAL Worker only.`);
}

console.log("\n## S. Signed out");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const asked = [];
  page.on("request", (r) => { if (r.url().startsWith(API) && /\/rival/.test(r.url())) asked.push(r.url()); });
  await page.goto(B + "/you/rival/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  chk(await page.isVisible("#account-signed-out") && !(await page.isVisible("#account-signed-in")), "the Rival page shows the one Sign in row");
  /* Release 295: what each of you sees is a short labelled list on the page, and the rest of the old paragraph is in the i box. */
  const sees = await page.evaluate(() => { const l = document.querySelector("#rival-sees"); const h = document.getElementById("rival-sees-h"); return { tag: l && l.tagName, labelled: l && l.getAttribute("aria-labelledby") === "rival-sees-h", head: h && h.textContent, items: l ? [...l.children].map((x) => x.textContent.trim()) : [], footnote: document.querySelector("#rival-switch .glist__footnote").textContent.length, help: document.getElementById("rival-help") ? document.getElementById("rival-help").textContent : "" }; });
  chk(sees.tag === "UL" && sees.labelled && /You and your rival see these about each other/.test(sees.head) && JSON.stringify(sees.items) === JSON.stringify(["Rank", "Codename", "Speed this week", "Change since last week", "Practiced today"]), "the Rival page shows what each of you sees as a short labelled list", JSON.stringify(sees));
  chk(sees.footnote < 100 && /Being rivals gives neither of you a way to write to the other/.test(sees.help), "the explanation is in the i box, and the note on the page is one short line", `${sees.footnote} characters`);
  await page.goto(B + "/menu/compete/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  chk((await competeRow(page, false)).value === "", "Compete's Your rival row shows no value");
  chk(asked.length === 0, "nothing asked the account service about a rival", asked.join(" "));
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  const text = (await mainText(page)).replace(/[‘’]/g, "'");
  const missing = PRIVACY.filter((s) => !text.includes(s));
  chk(!missing.length, "the privacy page says what a rival keeps and shows", missing.join(" | "));
  await ctx.close();
}

const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");
const stateDir = mkdtempSync(join(tmpdir(), "gt-rival-"));
const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
const wr = (...a) => spawnSync(process.execPath, [WRANGLER, ...a], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
const mig = wr("d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir);
if (mig.status !== 0) die("Could not apply the local D1 migrations:\n" + (mig.stdout || "") + (mig.stderr || ""));
let apiLog = "";
const api = spawn(process.execPath, [
  WRANGLER, "dev", "--port", apiUrl.port || "80", "--persist-to", stateDir,
  "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
  "--var", `APP_ORIGIN:${B}`,
  "--var", "STATE_SECRET:local-gate-state-secret-0123456789",
  "--var", "DEV_LINKS:1",
  "--show-interactive-dev-session=false",
], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
api.stdout.on("data", (d) => { apiLog += d; });
api.stderr.on("data", (d) => { apiLog += d; });
function stopApi() {
  try { api.kill("SIGTERM"); } catch {}
  try { rmSync(stateDir, { recursive: true, force: true }); } catch {}
}
process.on("exit", stopApi);
process.on("SIGINT", () => { stopApi(); process.exit(130); });
let up = false;
for (let i = 0; i < 120 && !up; i++) {
  try { up = (await fetch(`${API}/health`)).ok; } catch {}
  if (!up) await new Promise((r) => setTimeout(r, 500));
}
if (!up) { stopApi(); die("The local Worker did not come up on " + API + ".\n" + apiLog.slice(-1500)); }

async function signIn(p, email) {
  await p.goto(B + "/you/account/", { waitUntil: "load" });
  const asked = await p.evaluate(async ([apiBase, address]) => {
    const r = await fetch(apiBase + "/auth/email", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: address, redirect: "/you/account/" }),
    });
    return r.json();
  }, [API, email]);
  if (!asked || !asked.devLink) throw new Error("no dev link: " + JSON.stringify(asked));
  await p.goto(asked.devLink, { waitUntil: "load" });
  await Promise.all([p.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }), p.click("button[type=submit]")]);
  await p.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
  return p.evaluate(async (apiBase) => (await (await fetch(apiBase + "/auth/me", { credentials: "include" })).json()).user, API);
}
const apiCall = (p, method, path, body) => p.evaluate(async ([apiBase, m, pth, b]) => {
  const r = await fetch(apiBase + pth, { method: m, credentials: "include", headers: b ? { "Content-Type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined });
  return { status: r.status, body: await r.json().catch(() => null) };
}, [API, method, path, body]);
const sql = (command) => {
  const r = wr("d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command", command);
  return r.status === 0 ? null : (r.stdout || "") + (r.stderr || "");
};
const safeId = (id) => { if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("unexpected id " + id); return id; };
/* The Monday of the UTC week that holds `ms`, as the Worker keeps it. */
const weekOf = (ms) => {
  const d = new Date(ms);
  const back = (d.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back)).toISOString().slice(0, 10);
};

/* The Rival page, once it has its answer. */
async function rivalPage(p) {
  await p.goto(B + "/you/rival/", { waitUntil: "load" });
  await p.waitForSelector("#account-signed-in:not([hidden])", { timeout: 15000 });
  await p.waitForFunction(() => document.getElementById("account-signed-in").getAttribute("aria-busy") === "false", null, { timeout: 15000 });
  return p.evaluate(() => {
    const vis = (e) => !!e && !e.hidden && e.offsetParent !== null;
    const t = (id) => (document.getElementById(id) || {}).textContent || "";
    const now = document.getElementById("rival-now");
    return {
      paired: vis(now), handle: t("rival-handle"), today: t("rival-today"), week: t("rival-week"), change: t("rival-change"), mine: t("rival-mine"),
      status: vis(document.getElementById("rival-status")) ? t("rival-status") : "",
      switchShown: vis(document.getElementById("rival-switch")), on: document.getElementById("rival-on").checked,
      end: vis(document.getElementById("rival-end")),
      links: now ? now.querySelectorAll("a").length : 0, discs: now ? now.querySelectorAll(".disc, img").length : 0,
      rank: !!document.querySelector("#rival-handle [data-rank], #rival-handle .rank-tag") || !!document.getElementById("rival-handle").dataset.rank,
      weekLabel: t("rival-week-label"),
      personNote: vis(document.getElementById("rival-note-person")) ? t("rival-note-person") : "",
      ownerNote: vis(document.getElementById("rival-note-owner")) ? t("rival-note-owner") : "",
      sparNote: vis(document.getElementById("rival-note-spar")) ? t("rival-note-spar") : "",
      endNote: vis(document.getElementById("rival-end-note")) ? t("rival-end-note") : "",
      standing: vis(document.getElementById("rival-standing")) ? t("rival-standing") : "",
      buttons: [...document.querySelectorAll("#account-signed-in button")].filter(vis).map((b) => b.textContent.trim()),
    };
  });
}
async function setSwitch(p, on) {
  await rivalPage(p);
  await p.waitForSelector("#rival-on:not([disabled])");
  if ((await p.isChecked("#rival-on")) !== on) {
    await Promise.all([
      p.waitForResponse((r) => r.url() === `${API}/rival` && r.request().method() === "PUT", { timeout: 10000 }),
      p.click("label:has(#rival-on)"),
    ]);
    await p.waitForFunction(() => !document.getElementById("rival-on").disabled, null, { timeout: 10000 });
  }
}
/* Compete's Your rival row (release 76, M.3: a menu row in This week,
   in place of the group Compete's page drew; on Compete's page since release 125):
   its group, its label and its value as shown, "" when none shows. */
async function competeRow(p, go = true) {
  if (go) {
    await p.goto(B + "/menu/compete/all/", { waitUntil: "load" });
    await p.waitForTimeout(1200);
  }
  return p.evaluate(() => {
    const a = document.querySelector('main a.mc-row[href="/you/rival/"]');
    if (!a) return null;
    const v = a.querySelector(".mc-row__value");
    /* A link on Compete's page since release 125, under its group's
       title; plain text since the Apple way (22 November 2026). */
    return { group: a.closest(".mc-group").querySelector(".mc-group__title").textContent.trim(), label: a.querySelector(".mc-row__label").textContent, value: v && !v.hidden ? v.textContent.trim() : "" };
  });
}

const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const ctxC = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const pA = await ctxA.newPage(), pB = await ctxB.newPage(), pC = await ctxC.newPage();
for (const [n, p] of [["A", pA], ["B", pB], ["C", pC]]) p.on("pageerror", (e) => errors.push(`${n}: ${String(e).slice(0, 200)}`));

try {
  const a = await signIn(pA, "rival-a@example.com");
  chk(!!(a && a.handle), "A signed in", JSON.stringify(a));

  console.log("\n## T. The switch");
  let st = await rivalPage(pA);
  chk(st.switchShown && st.on, "Find me a rival starts on", JSON.stringify(st));
  chk(st.on && st.status === "Nobody can be paired with you yet. I look every hour.", "on, with nobody else waiting, the page says I look every hour", JSON.stringify(st));
  chk(st.paired && st.handle === "Sparring rival" && st.weekLabel === "Its speed this week" && /\d wpm$/.test(st.week) && st.mine === "No runs yet",
    "and shows the sparring rival, near your speed, with no run of yours this week", JSON.stringify(st));
  chk(st.sparNote === "Your sparring rival is not a person. It types near your speed until a person turns up. Its speeds, and yours here, come from the runs on this device." && !st.personNote && !st.ownerNote,
    "with a line that says it is not a person", JSON.stringify(st));
  chk(st.links === 0 && st.discs === 0 && !st.rank && st.buttons.length === 0, "no picture, no rank, no link and no End pairing", JSON.stringify(st));
  let row0 = await competeRow(pA);
  chk(row0 && row0.value === "Sparring rival", "Compete's Your rival row says Sparring rival", JSON.stringify(row0));
  const b = await signIn(pB, "rival-b@example.com");
  st = await rivalPage(pB);
  chk(st.on && st.paired && st.handle === a.handle && !!st.personNote && !st.sparNote, "B opens the page and is paired with A at once", JSON.stringify(st));
  const c = await signIn(pC, "rival-c@example.com");
  chk(!!(b && b.handle && c && c.handle), "B and C signed in", JSON.stringify([b, c]));
  await setSwitch(pC, false);
  st = await rivalPage(pC);
  chk(!st.on && !st.paired && st.status === "", "C turns it off, and it stays off, with no rival of any kind", JSON.stringify(st));

  console.log("\n## R. Paired");
  const now = Date.now();
  const [A, Bid, C] = [safeId(a.id), safeId(b.id), safeId(c.id)];
  const seeded = sql(
    `INSERT INTO rival_speeds (user_id, week, n, sum) VALUES ('${A}', '${weekOf(now)}', 3, 180), ('${Bid}', '${weekOf(now)}', 3, 186), ('${Bid}', '${weekOf(now - 7 * 86400000)}', 2, 100);` +
    "");
  chk(seeded === null, "the week's runs are in the local database", seeded);
  void C;
  st = await rivalPage(pA);
  chk(st.paired && st.handle === b.handle, "A's Rival page names B", JSON.stringify(st));
  chk(st.today === "Not yet" && st.week === "62.00 wpm" && st.change === "Up 12.00 wpm" && st.mine === "60.00 wpm",
    "with Not yet, B's speed this week, Up 12.00 wpm and A's own speed", JSON.stringify(st));
  chk(st.links === 0 && st.discs === 0, "and no link to B and no picture", JSON.stringify(st));
  chk(JSON.stringify(st.buttons) === JSON.stringify(["End pairing"]) && st.status === "", "the only thing to press is End pairing", JSON.stringify(st));
  let row = await competeRow(pA);
  chk(row && row.group === "This week" && row.label === "Your rival" && row.value === "Not yet today",
    "the Your rival row on Compete's page of everything, in This week, says Not yet today (release 76, M.3; release 436)", JSON.stringify(row));
  row = await competeRow(pC);
  chk(row && row.value === "", "C, with the switch off, sees no value beside Your rival", JSON.stringify(row));
  st = await rivalPage(pB);
  chk(st.paired && st.handle === a.handle && st.change === "Not known yet", "B's page names A; A typed no ranked run last week", JSON.stringify(st));
  const today = await pB.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; });
  const day = await apiCall(pB, "PUT", "/rival/day", { day: today });
  chk(day.status === 200 && day.body && day.body.kept === true, "B's browser sends the day it typed", JSON.stringify(day));
  st = await rivalPage(pA);
  chk(st.today === "Yes", "and A's page says B practiced today", JSON.stringify(st));
  row = await competeRow(pA);
  chk(row && row.value === "Practiced today", "and so does the row on Compete's page of everything", JSON.stringify(row));

  console.log("\n## X. Nothing can be sent between rivals");
  await apiCall(pB, "PUT", "/inbox/prefs", { duels: true, runs: true, reactions: true, suggestions: true });
  const tries = [
    await apiCall(pA, "POST", "/inbox/phrase", { to: b.handle, phrase: 0 }),
    await apiCall(pA, "POST", "/duels", { to: b.handle }),
    await apiCall(pA, "POST", "/suggest", { to: b.handle, item: { kind: "book", id: "walden" } }),
  ];
  chk(tries.every((t) => t.status === 404 && t.body && t.body.error === "not_friend"), "a phrase, a duel and a suggestion are refused as not to a friend", JSON.stringify(tries));
  const inbox = await apiCall(pB, "GET", "/inbox");
  /* The welcome dispatch every new account gets (social/welcome.ts) is
     the site's, not A's. */
  const fromA = inbox.status === 200 && Array.isArray(inbox.body.notices) ? inbox.body.notices.filter((n) => n.kind !== "welcome") : null;
  chk(!!fromA && fromA.length === 0, "and B's inbox has nothing from A", JSON.stringify(fromA));

  console.log("\n## E. Ending");
  await rivalPage(pA);
  await Promise.all([
    pA.waitForResponse((r) => r.url() === `${API}/rival/pair` && r.request().method() === "DELETE", { timeout: 10000 }),
    pA.click("#rival-end"),
  ]);
  await pA.waitForFunction(() => document.getElementById("rival-end-group").hidden, null, { timeout: 10000 });
  chk((await pA.textContent("#rival-status")) === "The pairing ended for both of you. I look for someone new every hour.", "A's page says it ended for both", await pA.textContent("#rival-status"));
  st = await rivalPage(pB);
  chk(st.status === "The pairing ended. I look for someone new every hour." && st.on, "B's page says only that the pairing ended, and B's switch stays on", JSON.stringify(st));
  chk(st.paired && st.handle === "Sparring rival" && !!st.sparNote, "and B has the sparring rival meanwhile", JSON.stringify(st));
  row = await competeRow(pB);
  chk(row && row.value === "Sparring rival", "Compete shows B Sparring rival beside Your rival", JSON.stringify(row));
  await setSwitch(pA, false);
  chk((await pA.textContent("#rival-status")) === "Find me a rival is off. What was kept for it is deleted.", "A turns the switch off, and the page says what that did");
  st = await rivalPage(pA);
  chk(!st.on && st.status === "" && !st.paired, "and it stays off, with no rival of any kind", JSON.stringify(st));
  row = await competeRow(pA);
  chk(row && row.value === "", "and Compete shows A no value", JSON.stringify(row));

  console.log("\n## I. The owner standing in");
  const standIn = (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({
    on: true, rival: { handle: b.handle, day: null, week: 71, last: null, since: new Date().toISOString(), standIn: true },
    mine: { week: null, last: null, runs: 0 }, min: 3, ended: false }) });
  await pC.route(`${API}/rival`, standIn);
  st = await rivalPage(pC);
  chk(st.paired && st.handle === b.handle && st.week === "71.00 wpm" && st.weekLabel === "Their speed this week", "C's page names the owner standing in, with the owner's speed", JSON.stringify(st));
  chk(st.ownerNote === "Nobody else can be paired with you yet, so I stand in: I run this site. When someone else can be paired with you, they take my place." && !st.personNote && !st.sparNote,
    "with the line that says I stand in", JSON.stringify(st));
  chk(st.end && st.endNote === "I stop standing in for you until you have had another rival.", "and End pairing says what it does", JSON.stringify(st));
  row = await competeRow(pC);
  chk(row && row.value === "Not yet today", "Compete's row reads as for any rival", JSON.stringify(row));
  await pC.unroute(`${API}/rival`);
  const owner = (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({
    on: false, rival: null, mine: null, min: 3, ended: false, standingIn: 3 }) });
  await pC.route(`${API}/rival`, owner);
  st = await rivalPage(pC);
  chk(st.standing === "You are the stand-in rival for 3 people." && !st.paired && !st.on, "the owner's page says how many people the owner stands in for", JSON.stringify(st));
  await pC.unroute(`${API}/rival`);

  console.log("\n## W. An account service from before release 60");
  const old = (route) => route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ error: "not_found", message: "No such endpoint." }) });
  await pB.route(`${API}/rival`, old);
  st = await rivalPage(pB);
  chk(st.status === "Rivals are not ready yet. Try again later." && !st.switchShown && !st.paired, "the Rival page says rivals are not ready, and shows no switch", JSON.stringify(st));
  row = await competeRow(pB);
  chk(row && row.value === "", "Compete shows no value beside Your rival", JSON.stringify(row));
  await pB.unroute(`${API}/rival`);
} finally {
  await ctxA.close().catch(() => {});
  await ctxB.close().catch(() => {});
  await ctxC.close().catch(() => {});
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
stopApi();
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
