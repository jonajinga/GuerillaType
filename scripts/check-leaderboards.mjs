#!/usr/bin/env node
/* Leaderboards (M5), the site side, end to end, in whichever mode the
   site was BUILT. Same shape as check-account-card.mjs: it reads the
   built settings page to see whether accounts are on, says so, and runs
   the matching half.

   OFF (the default build):
     A. There is no /leaderboards/ page and no menu link to one, and
        /practice/?ranked=words-50 says ranked runs are not available
        and offers the ordinary test, without loading any account code.

   ON (GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:8796):
     This half starts the real Worker (`wrangler dev`, local D1 and R2 in
     a throwaway directory) and drives the real pages against it.
     B. A signed-out visitor: the leaderboards page opens on the hub
        (release 81) with one public request for every board, and a
        press on a row loads its board
        with one public board request and no cookie, and no
        button stands in the way (plans/quiet.md, section 7, answer 2);
        the Ranked runs page lists the five runs, asks for nothing, and
        says a ranked run needs an account; ranked mode says so too,
        offers Sign in and the ordinary test, and asks for nothing.
     C. A new account opens a ranked run and is refused a ticket (under
        24 hours old) at once, with no Start to press first, and the
        panel says why and offers Try again. The account is then made old enough by editing
        its row in the local D1 directly:
          wrangler d1 execute guerillatype --local --persist-to <dir>
            --command "UPDATE users SET created_at = '2020-01-01T00:00:00.000Z' WHERE id = '<id>'"
        which is the only way to get a day-old account in a test that
        runs for minutes. The Worker reads created_at at every ticket and
        submission, so the change applies at once. It has synced no
        typing, so the real service says its 90 minutes are all to go
        (release 84), and it is then marked as there (lb_ready).
     D. An honest ranked 50-word run: Pause is hidden, the text is the
        ticket's (rankedText of its seed), nothing is sent when the run
        ends, Submit sends it, and the server's verdict is shown.
     E. The board shows it with the server's numbers, marked as mine: a
        plain row with its number on a medal's color and no podium, my
        own row pinned under the board, dates in words. A press on a
        row opens its one sheet, with the run's details.
     F. Watch, in the sheet, opens its proof on /r/, with the numbers,
        the text and the keystrokes the server stored.
     G. A stopped run is not offered for submission.
     H. A ranked 15-second run: submitted, and its proof on /r/ carries
        only the part of the 400-word text that was reached.
     I. A second account sees Add friend, Report and Block in the sheet
        of the first one's row; a report is accepted (the sheet closes
        first: no dialog opens over another); the Friends filter shows
        nobody else; Add friend sends a request (release 83); Block hides the first account's
        entries for the second.
     Q. Play, beside the board's name, starts the board shown, on your
        own layout (the owner, 14 November 2026): signed out it reads
        "Sign in to play" and opens sign-in; signed in it opens
        /practice/?ranked=<board>, never with a layout of its own; on a
        board filtered to another layout it reads "Play on QWERTY (US)", and
        the run's ticket is for that board.
     J. Signed out again: the entries are there on open, with Watch and
        Sign in to add friends but without Report or Block, and it leads
        to Sign in.
        Signed in, the Ranked runs page shows each run's best and place,
        and a tap on a row starts the run.
     P. A plain run with a ranked run's setup asks for its board's spread,
        naming only the board, and says "Faster than N% of the people on
        the ... board." under its figures, worked out in the browser.
     K. Remove my entries, in More beside the information button (the
        owner's look-round of 15 November 2026), takes every entry and
        proof down.

   Usage: node scripts/check-leaderboards.mjs   (needs _site served; BASE_URL)
          npm run leaderboards */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");

const { rankedText, useRankedWords, useRankedQuotes, periodOf } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/ranked.js")).href);
/* Release 37: a board for every quote of the frozen list. */
useRankedQuotes((await import(pathToFileURL(join(ROOT, "src/assets/js/engine/ranked-quotes.js")).href)).default);
/* Release 31: a test's board opens on this week (plans/boards.md, L2). */
const WEEK = periodOf("week", Date.now());
/* Release 22: a daily board per language; Polish stands for them all. */
useRankedWords("pl", (await import(pathToFileURL(join(ROOT, "src/assets/js/engine/ranked-words/pl.js")).href)).default);
const { trimToRun, BOARD_ORDER } = await import(pathToFileURL(join(ROOT, "src/assets/js/lb/boards.js")).href);
const codec = await import(pathToFileURL(join(ROOT, "src/assets/js/share/codec.js")).href);

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail ? "  " + String(detail).slice(0, 300) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }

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

const looksLikeApi = (u) => {
  try {
    const x = new URL(u);
    if (API && x.origin === new URL(API).origin) return true;
    return x.origin !== new URL(B).origin && /^\/(auth|sync|lb|blocks|friends)(\/|$)/.test(x.pathname);
  } catch { return false; }
};

const browser = await chromium.launch();

/* A deterministic generator for the typing delays, so a failure can be
   reproduced keystroke for keystroke. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Type like a person: 70 to 160 ms between keys, never two the same,
   with one slip corrected early on. The verifier's bot checks (median
   gap, bursts, a metronome's evenness) have to see a hand. Stops early
   when `done()` says the run is over (a time board's bell). */
async function typeHonestly(page, text, { seed = 1, done = null, slipAt = 7 } = {}) {
  const r = rng(seed);
  const pause = () => page.waitForTimeout(70 + Math.floor(r() * 90));
  let i = 0;
  for (const ch of Array.from(text)) {
    if (done && i % 8 === 0 && (await done())) return;
    if (i === slipAt && ch !== " ") {
      await page.keyboard.type(ch === "x" ? "z" : "x");
      await pause();
      await page.keyboard.press("Backspace");
      await pause();
    }
    await page.keyboard.type(ch);
    await pause();
    i++;
  }
}

/* ------------------------------------------------------------------ */
if (!API) {
  console.log(`\nThis build has accounts OFF (no gt-api tag on ${B}/settings/). Checking that the boards are absent.`);
  console.log("\n## A. No leaderboards without accounts");
  const lbRes = await fetch(B + "/leaderboards/");
  chk(lbRes.status === 404 || !existsSync(join(ROOT, "_site", "leaderboards", "index.html")), "/leaderboards/ was not built", String(lbRes.status));
  const home = await (await fetch(B + "/")).text();
  chk(!/href=["']?\/leaderboards\//.test(home), "no page links to /leaderboards/ (menus included)");
  chk(!/ranked=/.test(home), "and the menus carry no ranked-run link");

  const ctx = await browser.newContext({ serviceWorkers: "block" });
  const page = await ctx.newPage();
  const seen = [];
  const errors = [];
  page.on("request", (q) => seen.push(q.url()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(B + "/practice/?ranked=words-50", { waitUntil: "load" });
  await page.waitForSelector("#tt-ranked", { timeout: 15000 }).catch(() => {});
  const panel = await page.evaluate(() => {
    const p = document.getElementById("tt-ranked");
    return p ? { text: p.textContent, ordinary: (document.getElementById("tt-ranked-ordinary") || {}).href || "", stageHidden: document.getElementById("tt-stage").hidden } : null;
  });
  chk(panel && /not available/.test(panel.text), "ranked mode says ranked runs are not available here", panel && panel.text.trim().slice(0, 80));
  chk(panel && /mode=words&words=50/.test(panel.ordinary), "and offers the ordinary 50-word test", panel && panel.ordinary);
  chk(panel && panel.stageHidden, "no surface is offered for a ranked run that cannot be submitted");
  chk(await page.evaluate(() => { const c = document.getElementById("tt-caption"); return !c || c.hidden || !/Ranked/.test(c.textContent); }), "and no line says Ranked");
  chk(!seen.some((u) => /\/assets\/js\/(account\.js|net\/api\.js|net\/lb-api\.js|auth\/session\.js)/.test(u)), "no account code was loaded");
  chk(!seen.some(looksLikeApi), "and nothing API-shaped was requested");
  chk(errors.length === 0, "no uncaught page errors", errors.slice(0, 2).join(" | "));
  await ctx.close();
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

/* ------------------------------------------------------------------ */
console.log(`\nThis build has accounts ON, with the API at ${API}.`);
let apiUrl;
try { apiUrl = new URL(API); } catch { die(`The gt-api tag is not a URL: ${API}`); }
if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") {
  die(`This build points at ${API}. This gate drives a LOCAL Worker only. Rebuild with GT_API_ORIGIN=http://localhost:8796.`);
}
const PORT = apiUrl.port || "80";
const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");

const stateDir = mkdtempSync(join(tmpdir(), "gt-lb-"));
const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
const wr = (args) => spawnSync(process.execPath, [WRANGLER, ...args], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", env: wrEnv });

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
  "--var", "DEV_LINKS:1",
  "--show-interactive-dev-session=false",
], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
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

/* Sign in with an emailed link, the way the Account card does it, minus
   the card: ask for the link from the site's origin (the Worker only
   accepts trusted origins), open it, press its button. */
async function signIn(page, email) {
  await page.goto(B + "/settings/", { waitUntil: "load" });
  const asked = await page.evaluate(async ([apiBase, address]) => {
    const r = await fetch(apiBase + "/auth/email", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: address, redirect: "/settings/" }),
    });
    return r.json();
  }, [API, email]);
  if (!asked || !asked.devLink) throw new Error("no dev link: " + JSON.stringify(asked));
  await page.goto(asked.devLink, { waitUntil: "load" });
  await Promise.all([page.waitForURL((u) => u.origin === new URL(B).origin, { timeout: 20000 }), page.click("button[type=submit]")]);
  await page.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
  return page.evaluate(async (apiBase) => (await (await fetch(apiBase + "/auth/me", { credentials: "include" })).json()).user, API);
}

/* Make an account a day old, in the local D1 the Worker is using. */
function ageAccount(id) {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("unexpected id " + id);
  const r = wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir,
    "--command", `UPDATE users SET created_at = '2020-01-01T00:00:00.000Z' WHERE id = '${id}'`]);
  return r.status === 0 ? null : (r.stdout || "") + (r.stderr || "");
}

/* Mark an account as having typed its 90 minutes (release 84,
   lb/ninety.ts): an account here syncs no profile, and the way there is
   held by workers/api/test/ninety.test.ts and check-ninety-minutes. */
function markReady(id) {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new Error("unexpected id " + id);
  const r = wr(["d1", "execute", "guerillatype", "--local", "--persist-to", stateDir,
    "--command", `INSERT OR IGNORE INTO lb_ready (user_id) VALUES ('${id}')`]);
  return r.status === 0 ? null : (r.stdout || "") + (r.stderr || "");
}

/* Start a ranked run: open its address, and the run asks for its ticket
   at once (no Start panel since the quiet sweep); wait for the ticket
   and the surface. Returns the ticket the page received. */
async function startRanked(page, board) {
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url() === `${API}/lb/ticket` && r.request().method() === "POST", { timeout: 20000 }),
    page.goto(`${B}/practice/?ranked=${board}`, { waitUntil: "load" }),
  ]);
  const ticket = await res.json();
  await page.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready" && !document.getElementById("tt-stage").hidden, null, { timeout: 15000 });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  return ticket;
}

/* Press a row and read its sheet: which actions it offers, and the
   run's details. */
async function openRow(page, handle) {
  await page.click(`#lb-rows tr[data-handle="${handle}"] .lb__open`);
  await page.waitForSelector("#lb-entry[open]", { timeout: 5000 });
  /* Add friend shows once the service has said where the two stand
     (release 83); on your own row it never does. */
  await page.waitForFunction(() => !document.getElementById("lb-entry-follow").hidden, null, { timeout: 3000 }).catch(() => {});
  return page.evaluate(() => {
    const shown = (id) => { const e = document.getElementById(id); return !!e && !e.hidden; };
    const text = (id) => document.getElementById(id).textContent.trim();
    return {
      watch: shown("lb-entry-watch"), follow: shown("lb-entry-follow"), report: shown("lb-entry-report"), block: shown("lb-entry-block"),
      title: text("lb-entry-title"), place: text("lb-entry-place"), speed: text("lb-entry-speed"), acc: text("lb-entry-acc"), con: text("lb-entry-con"), date: text("lb-entry-date"),
      dialogs: document.querySelectorAll("dialog[open]").length,
    };
  });
}
const closeRow = async (page) => { await page.click("#lb-entry-close"); await page.waitForSelector("#lb-entry:not([open])", { state: "attached", timeout: 5000 }); };

const resultsShown = (page) => page.evaluate(() => !document.getElementById("tt-results").hidden);
const fmt1 = (n) => (Math.round(Number(n) * 10) / 10).toFixed(1);

const errors = [];
let handleA = null;

try {
  /* ---- B ---- */
  console.log("\n## B. A signed-out visitor");
  const anon = await browser.newContext({ serviceWorkers: "block" });
  const ap = await anon.newPage();
  ap.on("pageerror", (e) => errors.push("anon: " + String(e)));
  let anonApi = [];
  ap.on("request", (r) => { if (looksLikeApi(r.url())) anonApi.push({ m: r.method(), p: new URL(r.url()).pathname + new URL(r.url()).search, cookie: r.headers().cookie || "" }); });
  /* Release 81: /leaderboards/ is the hub, every board at once from one
     public request (check-leaderboards-hub holds the rest); a press on a
     row opens that board, as the board always opened. */
  await ap.goto(B + "/leaderboards/", { waitUntil: "load" });
  await ap.waitForFunction(() => !document.querySelector("#lb-hub .lb-hub__ph"), null, { timeout: 15000 }).catch(() => {});
  await ap.waitForTimeout(400);
  chk(anonApi.length === 1 && anonApi[0].m === "GET" && anonApi[0].p === "/lb/hub?lang=en" && !anonApi[0].cookie, "opening it makes one public request for every board, with no cookie", anonApi.map((x) => `${x.m} ${x.p}`).join(", "));
  chk(await ap.evaluate(() => /^No runs yet this week\./.test(document.querySelector('[data-hub-test="time-15"] [data-hub-lead]').textContent.trim())), "the real service answers it: an empty board says so", await ap.evaluate(() => document.querySelector('[data-hub-test="time-15"]').textContent.replace(/\s+/g, " ")));
  anonApi = [];
  await Promise.all([ap.waitForURL((u) => u.search === "?board=time-15", { timeout: 15000 }), ap.click('[data-hub-test="time-15"]')]);
  await ap.waitForSelector("#lb-board:not([hidden])", { timeout: 15000 });
  await ap.waitForTimeout(600);
  chk(await ap.evaluate(() => !document.getElementById("lb-gate") && !document.getElementById("lb-show")), "the leaderboards page has no button in front of the board");
  chk(anonApi.length === 1 && anonApi[0].m === "GET" && anonApi[0].p === `/lb/time-15?period=${WEEK}`, "a board from the hub makes one public board request, for this week's board", anonApi.map((x) => `${x.m} ${x.p}`).join(", "));
  chk(anonApi.length === 1 && !anonApi[0].cookie, "with no cookie on it");
  chk(await ap.evaluate(() => /Nobody is on this board yet/.test(document.getElementById("lb-empty").textContent) && !document.getElementById("lb-empty").hidden), "an empty board says so");
  chk(await ap.evaluate(() => document.getElementById("lb-who-field").hidden && document.getElementById("lb-more-open").hidden), "no friends filter and no More (Remove my entries) while signed out");
  /* The owner's look-round (15 November 2026): Remove my entries is
     never on the page itself, only in More. */
  chk(await ap.evaluate(() => !!document.getElementById("lb-remove").closest("dialog#lb-more") && !/Your entries|comes off every board at once/.test(document.querySelector("main").textContent)), "Remove my entries and its sentence are not on the page");
  /* Release 31: no tabs; the test, window, language and layout are in
     one Filters sheet, and the page names the board (L1). */
  const head = await ap.evaluate(() => ({
    tabs: document.querySelectorAll(".lb__tabs, [data-board]").length, h: document.getElementById("lb-heading").textContent,
    period: document.getElementById("lb-period").textContent, prev: !document.getElementById("lb-window").hidden,
  }));
  chk(head.tabs === 0 && head.h === "15-second test" && head.period === "This week" && head.prev, "the page names the test, and the window's name sits between its arrows", JSON.stringify(head));
  await ap.click("#lb-filters-open");
  await ap.waitForSelector("#lb-filters[open]", { timeout: 5000 });
  const sheetF = await ap.evaluate(() => ({
    tests: document.querySelectorAll("#lb-test option").length, groups: [...document.querySelectorAll("#lb-test optgroup")].map((g) => g.label).join(","),
    win: [...document.querySelectorAll("#lb-window-pick option")].map((o) => o.value).join(","), lang: !document.getElementById("lb-lang-field").hidden,
    layout: document.getElementById("lb-layout").options[0].textContent, dialogs: document.querySelectorAll("dialog[open]").length,
  }));
  chk(sheetF.tests === BOARD_ORDER.length && sheetF.groups === "Time,Words,Texts,Other" && sheetF.win === "week,month,season,all" && sheetF.lang && sheetF.layout === "All layouts" && sheetF.dialogs === 1, "Filters holds the test in four groups, the window, the language and the layout", JSON.stringify(sheetF));
  anonApi = [];
  await ap.selectOption("#lb-window-pick", "month");
  await ap.waitForFunction(() => /period=\d{4}-\d{2}(&|$)/.test(location.search), null, { timeout: 5000 }).catch(() => {});
  await ap.selectOption("#lb-test", "time-60-pn");
  await ap.selectOption("#lb-lang", "pl");
  await ap.waitForFunction(() => document.getElementById("lb-heading").textContent === "60 seconds with punctuation and numbers, Polish", null, { timeout: 10000 }).catch(() => {});
  chk(await ap.evaluate(() => document.getElementById("lb-heading").textContent === "60 seconds with punctuation and numbers, Polish" && /board=time-60-pn-pl/.test(location.search)), "a change in Filters shows its board at once, and the address carries it", await ap.evaluate(() => location.search));
  chk(anonApi.some((x) => x.p.startsWith("/lb/time-60-pn-pl?period=")), "and asks for that board", anonApi.map((x) => x.p).join(", "));
  await ap.click("#lb-filters .lc-sheet__foot [data-lb-close]");
  /* Q, signed out: Play is there for the board shown, and opens sign-in. */
  await ap.waitForSelector("#lb-play:not([hidden])", { timeout: 10000 }).catch(() => {});
  const playOut = await ap.evaluate(() => { const a = document.getElementById("lb-play"); const r = a.getBoundingClientRect(); const h = document.getElementById("lb-heading").getBoundingClientRect(); return { text: a.textContent.trim(), href: a.getAttribute("href"), shown: !a.hidden, primary: a.classList.contains("btn--primary"), h: r.height, line: r.top < h.bottom && r.bottom > h.top }; });
  chk(playOut.shown && playOut.text === "Sign in to play" && playOut.href === "/settings/#account-card" && playOut.primary && playOut.h >= 44 && playOut.line, "signed out, the board's line offers a filled Sign in to play, 44 px tall", JSON.stringify(playOut));
  await Promise.all([ap.waitForURL((u) => u.pathname === "/settings/", { timeout: 15000 }), ap.click("#lb-play")]);
  chk(new URL(ap.url()).hash === "#account-card", "and it opens sign-in", ap.url());
  await ap.evaluate(() => { try { localStorage.removeItem("tt:lb-lang"); } catch {} });

  /* The Ranked runs page: five rows, each a run with its board beside
     it; signed out it asks for nothing and says an account is needed. */
  anonApi = [];
  await ap.goto(B + "/ranked/", { waitUntil: "load" });
  await ap.waitForTimeout(900);
  const rk = await ap.evaluate(() => ({
    runs: [...document.querySelectorAll(".ranked__run")].map((a) => [a.textContent.trim(), a.getAttribute("href")]),
    boards: [...document.querySelectorAll(".ranked__board")].map((a) => a.getAttribute("href")),
    groups: [...document.querySelectorAll(".ranked .glist__title")].map((h) => h.textContent.trim()).join(","),
    reset: (document.querySelector("[data-ranked-reset]") || {}).textContent || "",
    signedOut: !document.getElementById("ranked-signed-out").hidden,
    values: [...document.querySelectorAll("[data-ranked-value]")].filter((v) => !v.hidden).length,
    info: (document.querySelector(".page-title .info-btn") || {}).getAttribute?.("href") || "",
  }));
  chk(JSON.stringify(rk.runs.map((r) => r[1])) === JSON.stringify(BOARD_ORDER.map((b) => `/practice/?ranked=${b}`)), `the Ranked runs page lists the ${BOARD_ORDER.length} runs, each row a link that starts one`, JSON.stringify(rk.runs.map((r) => r[1])));
  chk(rk.groups === "Time,Words,Texts,Other" && rk.boards.length === 0, "in four groups, Time, Words, Texts and Other, one row per run", rk.groups);
  chk(/^Resets in (\d+ h )?\d+ min$/.test(rk.reset), "the daily row says when its board resets", rk.reset);
  chk(rk.info === "/guide/#ranked-runs", "the rules are in the guide, behind the information button", rk.info);
  chk(rk.signedOut && rk.values === 0 && anonApi.length === 0, "signed out, it shows no values, says an account is needed, and asks the API for nothing", anonApi.map((x) => x.p).join(", "));

  anonApi = [];
  await ap.goto(B + "/practice/?ranked=words-50", { waitUntil: "load" });
  await ap.waitForSelector("#tt-ranked-signin", { timeout: 15000 });
  await ap.waitForTimeout(600);
  const sp = await ap.evaluate(() => ({ text: document.getElementById("tt-ranked").textContent, stageHidden: document.getElementById("tt-stage").hidden, ordinary: (document.getElementById("tt-ranked-ordinary") || {}).href || "" }));
  chk(/Ranked runs need an account/.test(sp.text), "ranked mode says ranked runs need an account, and offers Sign in", sp.text.trim().slice(0, 60));
  chk(/mode=words&words=50/.test(sp.ordinary), "and offers the ordinary test", sp.ordinary);
  chk(sp.stageHidden, "the surface is not offered for a ranked run");
  chk(anonApi.length === 0, "and no request went to the API", anonApi.map((x) => x.p).join(", "));

  /* ---- C ---- */
  console.log("\n## C. A new account, then a day-old one");
  const ctxA = await browser.newContext({ serviceWorkers: "block" });
  const pa = await ctxA.newPage();
  pa.on("pageerror", (e) => errors.push("A: " + String(e)));
  const userA = await signIn(pa, `lb-a-${Date.now()}@example.com`);
  handleA = userA.handle;
  chk(!!handleA, "signed in as a generated handle", handleA);
  const [newTicket] = await Promise.all([
    pa.waitForResponse((r) => r.url() === `${API}/lb/ticket` && r.request().method() === "POST", { timeout: 20000 }),
    pa.goto(`${B}/practice/?ranked=words-50`, { waitUntil: "load" }),
  ]);
  chk(newTicket.status() === 403 || newTicket.status() >= 400, "signed in, opening a ranked run asks for its ticket at once, with no Start to press", String(newTicket.status()));
  await pa.waitForSelector("#tt-ranked-note", { timeout: 15000 });
  const note = await pa.textContent("#tt-ranked-note");
  chk(/24 hours after an account is created/.test(note), "a new account is refused, and the panel says why", note);
  chk(await pa.evaluate(() => !!document.getElementById("tt-ranked-start") && document.getElementById("tt-stage").hidden), "with Try again, and no surface");
  const aged = ageAccount(userA.id);
  chk(aged === null, "the account was made a day old in the local D1", aged || "");
  /* Release 84: a day old, but no typing synced, so its 90 minutes are
     all to go, from the real service; then it is marked as there. */
  const ready0 = await pa.evaluate(async (apiBase) => (await fetch(apiBase + "/lb/ready", { credentials: "include" })).json(), API);
  chk(ready0 && ready0.ready === false && ready0.minutes === 90, "a day-old account with no typing synced has its 90 minutes to go", JSON.stringify(ready0));
  const marked = markReady(userA.id);
  chk(marked === null, "and is marked as having typed them, in the local D1", marked || "");

  /* ---- D ---- */
  console.log("\n## D. An honest ranked 50-word run");
  let submitSeen = 0;
  pa.on("request", (r) => { if (r.url() === `${API}/lb/submit`) submitSeen++; });
  const t1 = await startRanked(pa, "words-50");
  chk(t1 && t1.board === "words-50" && Number.isInteger(t1.seed), "Start asked for a ticket for this board", JSON.stringify(t1).slice(0, 120));
  const expected = rankedText("words-50", t1.seed);
  const onScreen = await pa.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : window.__tt.target));
  chk(onScreen === expected, "the text on the surface is rankedText of the ticket's seed", onScreen.slice(0, 60));
  const bar = await pa.evaluate(() => ({ pause: ["tt-bar-pause", "tt-live-pause"].every((id) => document.getElementById(id).hidden), list: document.getElementById("tt-wordlist-pick").hidden, auto: document.getElementById("tt-autoadvance").hidden }));
  chk(bar.pause && bar.list && bar.auto, "Pause, the word-list picker and Auto are off the bar", JSON.stringify(bar));
  const cap50 = await pa.evaluate(() => { const c = document.getElementById("tt-caption"); return c && !c.hidden ? c.textContent.trim() : ""; });
  chk(cap50 === "Ranked: 50 words", "one line under the text says the run is ranked and names its board", cap50);
  await typeHonestly(pa, expected, { seed: 11 });
  await pa.waitForSelector("#tt-ranked-result", { timeout: 15000 });
  const card = await pa.evaluate(() => ({
    wpm: Number(document.querySelector(".results__title-num").textContent),
    submit: !!document.getElementById("tt-ranked-submit"),
    verdict: document.getElementById("tt-ranked-verdict").textContent,
    next: (document.querySelector('.results__actions [aria-keyshortcuts="Enter"] .results__btn-label') || {}).textContent || "",
    first: (document.querySelector(".results__actions > .btn, .results__actions > a.btn") || {}).id || "",
    primary: [...document.querySelectorAll(".results__actions .btn--primary")].map((b) => b.id).join(","),
  }));
  chk(card.submit, "the finished run's card offers Submit to leaderboard", card.verdict);
  chk(/Not submitted/.test(card.verdict), "and says it has not been submitted");
  await pa.waitForTimeout(1500);
  chk(submitSeen === 0, "nothing was submitted when the run ended");
  chk(card.first === "tt-ranked-submit" && card.primary === "tt-ranked-submit", "Submit is the first of the card's buttons, and its one primary action (L10)", JSON.stringify(card));
  chk(card.next === "Another ranked run", "Enter stays on Another ranked run: Submit is pressed on purpose", card.next);
  const [subRes] = await Promise.all([
    pa.waitForResponse((r) => r.url() === `${API}/lb/submit`),
    pa.click("#tt-ranked-submit"),
  ]);
  const sub = await subRes.json();
  const subBody = JSON.parse(subRes.request().postData() || "{}");
  chk(subBody.layout === "qwerty", "the run's keyboard layout setting goes with it (L5)", String(subBody.layout));
  chk(sub.accepted === true && sub.improved === true && sub.rank === 1, "the server accepted it at rank 1", JSON.stringify(sub).slice(0, 200));
  chk(sub.best && Math.abs(sub.best.wpm - card.wpm) <= 1, "with the numbers on the card, within a word a minute", `${sub.best && sub.best.wpm} vs ${card.wpm}`);
  await pa.waitForFunction(() => document.getElementById("tt-ranked-verdict").dataset.accepted === "1", null, { timeout: 10000 });
  const verdict = await pa.textContent("#tt-ranked-verdict");
  chk(/rank 1/.test(verdict), "the card shows the server's verdict", verdict);
  chk(!(await pa.$("#tt-ranked-submit")) && (await pa.evaluate(() => { const a = document.getElementById("tt-ranked-board"); return !!a && a.parentNode.firstElementChild === a && /See the board/.test(a.textContent); })), "and Submit has become See the board: the ticket is spent");
  const best50 = sub.best;

  /* ---- E ---- */
  console.log("\n## E. The board");
  await pa.goto(`${B}/leaderboards/?board=words-50`, { waitUntil: "load" });
  await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 });
  const rowA = await pa.evaluate((h) => {
    const tr = document.querySelector(`#lb-rows tr[data-handle="${h}"]`);
    return {
      rank: tr.dataset.rank, wpm: tr.querySelector(".lb__wpm").textContent, acc: tr.querySelector(".lb__acc-n").textContent, mine: tr.classList.contains("is-me"),
      medal: !!tr.querySelector(".lb__rank .lb__medal--1"), disc: tr.querySelector(".lb__disc").textContent, when: tr.querySelector(".lb__when").textContent,
      buttons: tr.querySelectorAll("button, a").length, podium: !!document.querySelector(".lb__podium, #lb-podium"),
    };
  }, handleA);
  chk(rowA.rank === "1" && rowA.wpm === fmt1(best50.wpm), "my entry is at rank 1 with the server's wpm", JSON.stringify(rowA));
  chk(rowA.acc === `${fmt1(best50.acc)}%`, "and its accuracy", rowA.acc);
  chk(rowA.mine && rowA.buttons === 1, "marked as mine, and the row is one control", JSON.stringify(rowA));
  chk(rowA.medal && !rowA.podium, "the first place is a plain row with its number on a medal's color, and there is no podium");
  chk(rowA.disc === handleA[0].toUpperCase(), "a disc shows the handle's first letter", rowA.disc);
  chk(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(rowA.when), "the date is in words, not an ISO date", rowA.when);
  const meRow = await pa.evaluate(() => { const b = document.querySelector("#lb-me .lb__me-row"); return b ? { n: b.querySelector(".lb__n").textContent, name: b.querySelector(".lb__me-name").textContent, wpm: b.querySelector(".lb__wpm").textContent, sticky: getComputedStyle(document.getElementById("lb-me")).position } : null; });
  chk(meRow && meRow.n === "1" && meRow.name === "You" && meRow.wpm === fmt1(best50.wpm) && meRow.sticky === "sticky", "my own row is pinned under the board, with my place and speed", JSON.stringify(meRow));
  chk((await pa.textContent("#lb-summary")).trim() === "1 person", "one line says how many are on the board", await pa.textContent("#lb-summary"));
  const sheetA = await openRow(pa, handleA);
  chk(sheetA.watch && !sheetA.follow && !sheetA.report && !sheetA.block, "my row's sheet has Watch, and no Follow, Report or Block", JSON.stringify(sheetA));
  chk(sheetA.speed === fmt1(best50.wpm) && sheetA.acc === `${fmt1(best50.acc)}%` && /^\d+%$/.test(sheetA.con) && /^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(sheetA.date) && sheetA.place === "1st on this week's board", "the sheet has the run's details: speed, accuracy, consistency, date and place", JSON.stringify(sheetA));
  await closeRow(pa);
  /* Near me (L6): my pinned row opens the places around mine. */
  const [nearRes] = await Promise.all([
    pa.waitForResponse((r) => r.url().startsWith(`${API}/lb/words-50?`) && /near=1/.test(r.url()), { timeout: 10000 }),
    pa.click("#lb-me .lb__me-row"),
  ]);
  await pa.waitForSelector("#lb-near:not([hidden])", { timeout: 5000 }).catch(() => {});
  chk((await nearRes.json()).near === true && (await pa.evaluate(() => !document.getElementById("lb-near").hidden && document.getElementById("lb-me").hidden)), "pressing my pinned row opens near me, with a way back to the top");
  await pa.click("#lb-top");
  await pa.waitForSelector("#lb-me:not([hidden])", { timeout: 5000 }).catch(() => {});
  /* On a phone nothing is lost: accuracy is under the handle, and the
     columns that do not fit are in the sheet. */
  await pa.setViewportSize({ width: 390, height: 844 });
  const phone = await pa.evaluate((h) => {
    const tr = document.querySelector(`#lb-rows tr[data-handle="${h}"]`);
    const box = (sel) => tr.querySelector(sel).getBoundingClientRect();
    return {
      accUnder: box(".lb__acc").top >= box(".lb__open").bottom - 1 && tr.querySelector(".lb__acc").textContent, wideHidden: getComputedStyle(tr.querySelector(".lb__when")).display === "none",
      rowH: tr.getBoundingClientRect().height, sideways: document.documentElement.scrollWidth - innerWidth,
    };
  }, handleA);
  chk(/^\d+\.\d% accuracy$/.test(phone.accUnder || "") && phone.wideHidden && phone.rowH >= 44 && phone.sideways <= 0, "at 390 px a row is rank, handle and speed, with accuracy under the handle, and nothing scrolls sideways", JSON.stringify(phone));
  await pa.setViewportSize({ width: 1280, height: 720 });

  /* Release 22: a language's daily board, its text and its reset. */
  const tpl = await startRanked(pa, "daily-pl");
  const plText = rankedText("daily-pl", tpl.seed);
  const onPl = await pa.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : window.__tt.target));
  const capPl = await pa.evaluate(() => document.getElementById("tt-caption").textContent.trim());
  chk(capPl === "Ranked: Daily, Polish", "a language's daily run names its language in the line", capPl);
  chk(tpl.board === "daily-pl" && onPl === plText && plText !== rankedText("daily", tpl.seed), "the Polish daily run types the Polish daily text", onPl.slice(0, 50));
  await typeHonestly(pa, plText, { seed: 13 });
  await pa.waitForSelector("#tt-ranked-submit", { timeout: 15000 });
  const [plRes] = await Promise.all([pa.waitForResponse((r) => r.url() === `${API}/lb/submit`), pa.click("#tt-ranked-submit")]);
  const plSub = await plRes.json();
  chk(plSub.accepted === true && plSub.board === "daily-pl", "the service replays it against the same Polish words and takes it", JSON.stringify(plSub).slice(0, 160));
  await pa.goto(`${B}/leaderboards/?board=daily-pl`, { waitUntil: "load" });
  await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 });
  const pl = await pa.evaluate(() => ({ h: document.getElementById("lb-heading").textContent, day: document.getElementById("lb-period").textContent, reset: document.getElementById("lb-reset").textContent, lang: document.getElementById("lb-lang").value, test: document.getElementById("lb-test").value }));
  chk(pl.h === "Daily 50 words, Polish" && /^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(pl.day) && pl.lang === "pl" && pl.test === "daily", "the Polish daily board, its day in words between the arrows, with Daily and Polish chosen in Filters", JSON.stringify(pl));
  chk(/^Resets in (\d{1,2}:)?\d{1,2}:\d{2}$/.test(pl.reset), "it says how long is left until it resets, to the second, as a clock (release 104)", pl.reset);
  /* The day before, and back: the daily board keeps its days. */
  await pa.click("#lb-prev");
  await pa.waitForFunction(() => /period=\d{4}-\d{2}-\d{2}/.test(location.search) && !document.getElementById("lb-next").disabled && !document.getElementById("lb-empty").hidden, null, { timeout: 10000 }).catch(() => {});
  chk(await pa.evaluate(() => document.getElementById("lb-reset").hidden && /Nobody was on this board/.test(document.getElementById("lb-empty").textContent)), "the day before opens from the arrow beside its name, with no countdown, and the other arrow leads back");
  await pa.click("#lb-next");
  await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 10000 });
  await pa.goto(`${B}/leaderboards/?board=year`, { waitUntil: "load" });
  await pa.waitForSelector("#lb-board:not([hidden])", { timeout: 15000 });
  const yr = await pa.evaluate(() => { const a = document.getElementById("lb-play"); return { h: document.getElementById("lb-heading").textContent, period: document.getElementById("lb-period").textContent, reset: document.getElementById("lb-reset").textContent, play: a && !a.hidden ? `${a.textContent.trim()} ${a.getAttribute("href")}` : "" }; });
  chk(yr.h === "Text of the year" && yr.period === String(new Date().getUTCFullYear()) && /^Resets in \d+d \d{2}:\d{2}:\d{2}$/.test(yr.reset), "the text of the year's board, with the time left to its reset, to the second", JSON.stringify(yr));
  chk(yr.play === "Play /practice/?ranked=year", "signed in, its Play starts the text of the year's run", yr.play);
  /* Q, signed in: Play starts the board shown, its test and language,
     always on my own layout setting (QWERTY here). */
  const playOf = () => pa.evaluate(() => ({ h: document.getElementById("lb-heading").textContent, text: document.getElementById("lb-play").textContent.trim(), href: document.getElementById("lb-play").getAttribute("href") }));
  await pa.goto(`${B}/leaderboards/?board=time-60-pl&layout=qwerty`, { waitUntil: "load" });
  await pa.waitForSelector("#lb-play:not([hidden])", { timeout: 15000 });
  const playOwn = await playOf();
  chk(playOwn.h === "60-second test, Polish" && playOwn.text === "Play" && playOwn.href === "/practice/?ranked=time-60-pl", "signed in, Play beside 60-second test, Polish, on my own layout's board, leads to that board's run", JSON.stringify(playOwn));
  await pa.goto(`${B}/leaderboards/?board=time-60-pl&layout=dvorak`, { waitUntil: "load" });
  await pa.waitForSelector("#lb-play:not([hidden])", { timeout: 15000 });
  const playIn = await playOf();
  chk(playIn.text === "Play on QWERTY (US)" && playIn.href === "/practice/?ranked=time-60-pl", "on the Dvorak board it says the run uses my own layout, Play on QWERTY (US), and the address carries no layout", JSON.stringify(playIn));
  const [playTicket] = await Promise.all([
    pa.waitForResponse((r) => r.url() === `${API}/lb/ticket` && r.request().method() === "POST", { timeout: 20000 }),
    pa.click("#lb-play"),
  ]);
  const playT = await playTicket.json();
  await pa.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready" && !document.getElementById("tt-stage").hidden, null, { timeout: 15000 }).catch(() => {});
  const capPlay = await pa.evaluate(() => (document.getElementById("tt-caption") || {}).textContent?.trim() || "");
  chk(playT.board === "time-60-pl" && capPlay === "Ranked: 60 seconds, Polish", "and the run begins with a ticket for that board, its line naming the language", `${playT.board} ${capPlay}`);
  /* Back to the 50-word board, where my row's Watch is (F). */
  await pa.goto(`${B}/leaderboards/?board=words-50`, { waitUntil: "load" });
  await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 });
  chk(await pa.evaluate(() => !document.getElementById("lb-who-field").hidden && !document.getElementById("lb-more-open").hidden && document.getElementById("lb-more-open").closest(".lb__head-actions").querySelector(".info-btn + #lb-more-open") !== null), "signed in: the Friends filter, and More beside the information button");

  /* ---- F ---- */
  console.log("\n## F. Watch the proof on /r/");
  const proof = await pa.evaluate(async ([apiBase, h]) => (await fetch(`${apiBase}/lb/words-50/proof/${h}?period=all`)).json(), [API, handleA]);
  await openRow(pa, handleA);
  await Promise.all([
    pa.waitForURL((u) => u.pathname === "/r/", { timeout: 15000 }),
    pa.click("#lb-entry-watch"),
  ]);
  await pa.waitForSelector("#tt-shared:not([hidden])", { timeout: 15000 });
  const rUrl = new URL(pa.url());
  const frag = new URLSearchParams(rUrl.hash.replace(/^#/, ""));
  const log = await codec.unpackLog({ r: frag.get("r"), ru: frag.get("ru") });
  const stored = codec.decodeLog(codec.fromBase64Url(proof.log)).entries;
  chk(rUrl.searchParams.get("wpm") === String(Math.round(best50.wpm)) && rUrl.searchParams.get("mode") === "words", "the /r/ link carries the server's numbers", rUrl.search);
  chk(frag.get("t") === expected, "its fragment carries the text the run was typed against");
  chk(!!log && JSON.stringify(log.entries) === JSON.stringify(stored), "and the stored keystrokes, unchanged", log ? `${log.entries.length} vs ${stored.length}` : "no log");
  chk(!rUrl.searchParams.has("handle") && !rUrl.search.includes(handleA), "the query names no one");
  const rPage = await pa.evaluate(() => ({
    wpm: document.querySelector("[data-r=wpm]").textContent,
    text: document.getElementById("tt-shared-text").textContent,
    play: !document.getElementById("tt-replay-play").hidden,
  }));
  chk(rPage.wpm === String(Math.round(best50.wpm)) && rPage.text === expected && rPage.play, "the /r/ page shows the numbers and the text, and offers Play", JSON.stringify({ wpm: rPage.wpm, play: rPage.play }));

  /* Release 37 (plans/boards.md, Q4 and Q5): Race, beside Watch, opens
     the same /r/ page with the race begun: the same text, the entry's
     run as the ghost. /r/ has no Submit, so a race is never sent. */
  console.log("\n## F2. Race the entry");
  await pa.goto(`${B}/leaderboards/?board=words-50&period=all`, { waitUntil: "load" });
  await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 });
  await openRow(pa, handleA);
  const raceBtn = await pa.evaluate(() => { const r = document.getElementById("lb-entry-race"); const w = document.getElementById("lb-entry-watch"); return r ? { shown: !r.hidden, beside: r.previousElementSibling === w, label: r.textContent.trim() } : null; });
  chk(raceBtn && raceBtn.shown && raceBtn.beside && raceBtn.label === "Race", "the entry's sheet offers Race beside Watch (Q4)", JSON.stringify(raceBtn));
  await Promise.all([
    pa.waitForURL((u) => u.pathname === "/r/", { timeout: 15000 }),
    pa.click("#lb-entry-race"),
  ]);
  await pa.waitForFunction(() => window.__ttGhost && window.__ttGhost.state && window.__ttGhost.state().ready, null, { timeout: 15000 }).catch(() => {});
  const raced = await pa.evaluate(() => ({ race: new URL(location.href).searchParams.get("race"), ghost: !!(window.__ttGhost && window.__ttGhost.state && window.__ttGhost.state().ready), submit: !!document.querySelector("#tt-ranked-submit, #tt-quote-submit") }));
  chk(raced.race === "1" && raced.ghost, "Race opens the run's /r/ page with the race begun", JSON.stringify(raced));
  chk(!raced.submit, "and a race offers no Submit: it is practice (Q5)");

  /* ---- G ---- */
  console.log("\n## G. A stopped run cannot be submitted");
  const t2 = await startRanked(pa, "words-50");
  await typeHonestly(pa, rankedText("words-50", t2.seed).slice(0, 40), { seed: 5 });
  await pa.keyboard.press("Escape");
  await pa.waitForSelector("#tt-ranked-result", { timeout: 15000 });
  const stopped = await pa.evaluate(() => ({ submit: !!document.getElementById("tt-ranked-submit"), reason: document.getElementById("tt-ranked-verdict").dataset.reason, text: document.getElementById("tt-ranked-verdict").textContent }));
  chk(!stopped.submit && stopped.reason === "stopped", "a run ended with Esc has no Submit, and the card says it was stopped", stopped.text);

  /* ---- H ---- */
  console.log("\n## H. A ranked 15-second run, and its trimmed proof");
  const t3 = await startRanked(pa, "time-15");
  const text15 = rankedText("time-15", t3.seed);
  await typeHonestly(pa, text15, { seed: 23, done: () => resultsShown(pa) });
  await pa.waitForSelector("#tt-ranked-result", { timeout: 20000 });
  const can15 = await pa.evaluate(() => ({ submit: !!document.getElementById("tt-ranked-submit"), verdict: document.getElementById("tt-ranked-verdict").textContent }));
  chk(can15.submit, "a 15-second run that reached the bell is offered for submission", can15.verdict);
  let sub15 = null;
  if (can15.submit) {
    const [r15] = await Promise.all([pa.waitForResponse((r) => r.url() === `${API}/lb/submit`), pa.click("#tt-ranked-submit")]);
    sub15 = await r15.json();
  }
  chk(sub15 && sub15.accepted === true && sub15.rank === 1, "and accepted", JSON.stringify(sub15 || {}).slice(0, 200));
  await pa.goto(`${B}/leaderboards/?board=time-15`, { waitUntil: "load" });
  await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 });
  await openRow(pa, handleA);
  await Promise.all([pa.waitForURL((u) => u.pathname === "/r/", { timeout: 15000 }), pa.click("#lb-entry-watch")]);
  const f15 = new URLSearchParams(new URL(pa.url()).hash.replace(/^#/, ""));
  const proof15 = await pa.evaluate(async ([apiBase, h]) => (await fetch(`${apiBase}/lb/time-15/proof/${h}?period=all`)).json(), [API, handleA]);
  const entries15 = codec.decodeLog(codec.fromBase64Url(proof15.log)).entries;
  const t15 = f15.get("t") || "";
  chk(t15.length > 20 && t15.length < proof15.text.length / 2, "the 15-second proof's text is cut to what was reached, not all 400 words", `${t15.length} of ${proof15.text.length} characters`);
  chk(t15 === trimToRun(proof15.text, entries15) && proof15.text.startsWith(t15), "and it is the start of the ranked text, cut after a whole word");
  chk(new URL(pa.url()).searchParams.get("mode") === "time" && new URL(pa.url()).searchParams.get("dur") === "15", "the link says a 15-second time run", new URL(pa.url()).search);

  /* The Ranked runs page, signed in: each run's best and place, and a
     tap on a row starts the run (plans/quiet.md, section 7, answer 3). */
  console.log("\n## H2. Ranked runs, signed in");
  await pa.goto(`${B}/ranked/`, { waitUntil: "load" });
  await pa.waitForFunction((n) => document.querySelectorAll("[data-ranked-value]:not([hidden])").length === n, BOARD_ORDER.length, { timeout: 15000 }).catch(() => {});
  const vals = await pa.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-ranked-row]")].map((r) => [r.dataset.rankedRow, r.querySelector("[data-ranked-value]").textContent])));
  chk(/^\d+ wpm, 1st$/.test(vals["words-50"] || "") && /^\d+ wpm, 1st$/.test(vals["time-15"] || ""), "the 50-word and 15-second rows show my best and my place", JSON.stringify(vals));
  chk(vals["time-60"] === "Not entered" && vals.year === "Not entered", "a board I am not on says so", JSON.stringify(vals));
  chk(await pa.evaluate(() => document.getElementById("ranked-signed-out").hidden), "and no line about needing an account");
  const [tapTicket] = await Promise.all([
    pa.waitForResponse((r) => r.url() === `${API}/lb/ticket` && r.request().method() === "POST", { timeout: 20000 }),
    pa.click("#ranked-time-60"),
  ]);
  const tapT = await tapTicket.json();
  await pa.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready" && !document.getElementById("tt-stage").hidden, null, { timeout: 15000 }).catch(() => {});
  chk(tapT.board === "time-60" && new URL(pa.url()).search === "?ranked=time-60" && (await pa.evaluate(() => !document.getElementById("tt-stage").hidden && document.getElementById("tt-ranked").hidden)), "one tap on 60 seconds opens the run, ticket in hand, ready to type", JSON.stringify(tapT).slice(0, 100));
  const cap60 = await pa.evaluate(() => document.getElementById("tt-caption").textContent.trim());
  chk(cap60 === "Ranked: 60 seconds", "and its line says Ranked: 60 seconds", cap60);

  /* ---- I ---- */
  console.log("\n## I. Another account: report, block, friends");
  const ctxB = await browser.newContext({ serviceWorkers: "block" });
  const pb = await ctxB.newPage();
  pb.on("pageerror", (e) => errors.push("B: " + String(e)));
  const userB = await signIn(pb, `lb-b-${Date.now()}@example.com`);
  await pb.goto(`${B}/leaderboards/?board=words-50`, { waitUntil: "load" });
  await pb.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 });
  const seenByB = await pb.evaluate((h) => {
    const tr = document.querySelector(`#lb-rows tr[data-handle="${h}"]`);
    return { mine: tr.classList.contains("is-me"), me: document.getElementById("lb-me").textContent };
  }, handleA);
  const sheetB = await openRow(pb, handleA);
  chk(sheetB.watch && sheetB.follow && sheetB.report && sheetB.block && !seenByB.mine && sheetB.title === handleA, "someone else's row opens a sheet with Watch, Add friend, Report and Block", JSON.stringify(sheetB));
  chk(/not on this board yet/.test(seenByB.me), "and the page says I am not on the board", seenByB.me);
  await pb.click("#lb-entry-report");
  await pb.waitForSelector("#lb-report[open]", { timeout: 5000 });
  chk(await pb.evaluate(() => document.querySelectorAll("dialog[open]").length === 1), "Report closes the sheet first: no dialog opens over another");
  chk(await pb.evaluate(() => document.querySelectorAll("#lb-report input[name=reason]").length === 3 && !document.querySelector("#lb-report textarea, #lb-report input[type=text]")), "Report offers three fixed reasons and nowhere to type");
  await pb.check('#lb-report input[value="impossible"]');
  const [repRes] = await Promise.all([pb.waitForResponse((r) => r.url() === `${API}/lb/report`), pb.click("#lb-report-send")]);
  const repBody = JSON.parse(repRes.request().postData() || "{}");
  chk(repRes.status() === 200 && repBody.reason === "impossible" && repBody.handle === handleA && repBody.period === WEEK, "the report is sent with the reason chosen", JSON.stringify(repBody));
  await pb.waitForFunction(() => /Thank you/.test(document.getElementById("lb-status").textContent), null, { timeout: 5000 });
  chk(true, "and the page thanks the reporter");

  await pb.click("#lb-filters-open");
  await pb.selectOption("#lb-who", "friends");
  await pb.click("#lb-filters .lc-sheet__foot [data-lb-close]");
  await pb.waitForFunction(() => document.querySelectorAll("#lb-rows tr").length === 0 && !document.getElementById("lb-empty").hidden, null, { timeout: 10000 }).catch(() => {});
  chk(await pb.evaluate(() => document.querySelectorAll("#lb-rows tr").length === 0 && /None of your friends/.test(document.getElementById("lb-empty").textContent)), "the Friends filter shows nobody: B follows no one");
  await pb.click("#lb-filters-open");
  await pb.selectOption("#lb-who", "");
  await pb.click("#lb-filters .lc-sheet__foot [data-lb-close]");
  await pb.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 10000 });

  /* Add friend, from the row's sheet (release 83). */
  await openRow(pb, handleA);
  chk((await pb.textContent("#lb-entry-follow")) === "Add friend", "the sheet says Add friend", await pb.textContent("#lb-entry-follow"));
  const [folRes] = await Promise.all([pb.waitForResponse((r) => r.url() === `${API}/friends/${handleA}/ask` && r.request().method() === "POST"), pb.click("#lb-entry-follow")]);
  await pb.waitForFunction(() => document.getElementById("lb-entry-follow").textContent === "Request sent", null, { timeout: 5000 }).catch(() => {});
  chk(folRes.status() === 200 && (await pb.textContent("#lb-entry-follow")) === "Request sent", "Add friend, in the sheet, sends the row's person a request, and the button says so", `${folRes.status()} ${await pb.textContent("#lb-entry-follow")}`);

  await pb.click("#lb-entry-block");
  await pb.waitForSelector("dialog[open] [data-ok]", { timeout: 5000 });
  chk(await pb.evaluate(() => document.querySelectorAll("dialog[open]").length === 1), "Block closes the sheet before it asks");
  const [blkRes] = await Promise.all([pb.waitForResponse((r) => r.url().startsWith(`${API}/blocks/`)), confirmOk(pb, "dialog[open] [data-ok]")]);
  chk(blkRes.status() === 200 && blkRes.request().method() === "POST", "Block is sent after a confirmation", `${blkRes.request().method()} ${blkRes.status()}`);
  await pb.waitForFunction((h) => !document.querySelector(`#lb-rows tr[data-handle="${h}"]`) && /blocked/.test(document.getElementById("lb-status").textContent), handleA, { timeout: 10000 });
  chk(true, "the blocked person's entry is gone from B's board");
  void userB;

  /* ---- J ---- */
  console.log("\n## J. Signed out, the boards as anyone sees them");
  await ap.goto(`${B}/leaderboards/?board=words-50`, { waitUntil: "load" });
  await ap.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 });
  const pub = await openRow(ap, handleA);
  pub.me = await ap.evaluate(() => document.getElementById("lb-me").hidden);
  chk(pub.watch && pub.follow && !pub.report && !pub.block && pub.me, "a signed-out visitor's sheet has Watch and Sign in to add friends, and no Report or Block", JSON.stringify(pub));
  await Promise.all([ap.waitForURL((u) => u.pathname === "/settings/", { timeout: 15000 }), ap.click("#lb-entry-follow")]);
  chk(new URL(ap.url()).hash === "#account-card", "signed out, Sign in to add friends leads to Sign in", ap.url());

  /* ---- P ---- */
  console.log("\n## P. Faster than N%, for any run with a ranked run's setup");
  {
    /* The real service first: an empty board gives no bands, and the
       card says nothing. The request names the board
       and carries no cookie and no speed. */
    const spreadReqs = [];
    const onReq = (r) => { if (/\/lb\/[^/]+\/spread/.test(r.url())) spreadReqs.push({ url: r.url(), cookie: r.headers().cookie || "" }); };
    ap.on("request", onReq);
    const typeTen = async () => {
      await ap.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "load" });
      await ap.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready", null, { timeout: 15000 });
      await ap.evaluate(() => { try { sessionStorage.removeItem("tt:lb-spread"); } catch {} });
      const target = await ap.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : window.__tt.target));
      await ap.click("#tt-stage").catch(() => {});
      await typeHonestly(ap, target, { seed: 31, slipAt: -1 });
      await ap.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
      await ap.waitForTimeout(1500);
    };
    await typeTen();
    chk(spreadReqs.length === 1 && /\/lb\/words-10\/spread\?period=all$/.test(spreadReqs[0].url) && !spreadReqs[0].cookie, "a plain 10-word run asks for the 10-word board's spread, naming only the board, with no cookie", JSON.stringify(spreadReqs));
    chk(await ap.evaluate(() => !document.getElementById("tt-percentile")), "an empty board gives no line");
    /* Then a board with a spread, answered here: the line is worked out
       in the browser, under the figures. */
    await ap.route(`${API}/lb/words-10/spread*`, (route) => route.fulfill({
      status: 200, contentType: "application/json",
      headers: { "Access-Control-Allow-Origin": B, "Access-Control-Allow-Credentials": "true" },
      body: JSON.stringify({ board: "words-10", period: "all", layout: null, total: 20, bands: [[10, 10], [399, 10]] }),
    }));
    await typeTen();
    const line = await ap.evaluate(() => { const p = document.getElementById("tt-percentile"); return p ? { text: p.textContent, inHead: !!p.closest(".results__head") } : null; });
    chk(line && line.text === "Faster than 50% of the people on the 10-word board." && line.inHead, "the card says it in one line under its figures", JSON.stringify(line));
    await ap.unroute(`${API}/lb/words-10/spread*`);
    /* A board of one entry and of two (the owner, 22 November 2026: a
       spread at any size). */
    for (const [bands, want] of [[[[10, 1]], "Faster than everyone on the 10-word board."], [[[10, 1], [399, 1]], "Faster than 50% of the people on the 10-word board."]]) {
      await ap.route(`${API}/lb/words-10/spread*`, (route) => route.fulfill({
        status: 200, contentType: "application/json",
        headers: { "Access-Control-Allow-Origin": B, "Access-Control-Allow-Credentials": "true" },
        body: JSON.stringify({ board: "words-10", period: "all", layout: null, total: bands.length, bands }),
      }));
      await typeTen();
      const small = await ap.evaluate(() => (document.getElementById("tt-percentile") || {}).textContent || null);
      chk(small === want, `a board of ${bands.length === 1 ? "one entry" : "two entries"} gives its line`, small);
      await ap.unroute(`${API}/lb/words-10/spread*`);
    }
    ap.off("request", onReq);
  }

  /* ---- K ---- */
  console.log("\n## K. Remove my entries");
  await pa.goto(`${B}/leaderboards/?board=words-50`, { waitUntil: "load" });
  await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 });
  /* Remove my entries is in More (the owner's look-round of 15
     November 2026): its row closes the sheet, then the confirmation
     opens, one dialog at a time. */
  await pa.click("#lb-more-open");
  await pa.waitForSelector("#lb-more[open] #lb-remove", { timeout: 5000 });
  chk(await pa.evaluate(() => document.getElementById("lb-remove").classList.contains("glist__row--danger")), "More holds Remove my entries, in the danger color");
  await pa.click("#lb-remove");
  await pa.waitForSelector("dialog[open] [data-ok]", { timeout: 5000 });
  chk(await pa.evaluate(() => !document.getElementById("lb-more").open && document.querySelectorAll("dialog[open]").length === 1), "More closes before the confirmation opens");
  const [delRes] = await Promise.all([pa.waitForResponse((r) => r.url() === `${API}/lb/me`), confirmOk(pa, "dialog[open] [data-ok]")]);
  const del = await delRes.json();
  chk(delRes.request().method() === "DELETE" && del.removed === 3, "Remove my entries removed all three runs (50 words, 15 seconds, the Polish daily), in every window", JSON.stringify(del));
  await pa.waitForFunction(() => /Removed 3 entries/.test(document.getElementById("lb-status").textContent), null, { timeout: 10000 }).catch(() => {});
  chk(/Removed 3 entries/.test(await pa.textContent("#lb-status")), "the page says so", await pa.textContent("#lb-status"));
  chk(await pa.evaluate((h) => !document.querySelector(`#lb-rows tr[data-handle="${h}"]`), handleA), "and the board no longer lists me");
  /* no-store: the proof route is public and cached for a minute, and
     this browser fetched the same proof in H. The question is what the
     server holds, not what the browser kept. */
  const gone = await pa.evaluate(async ([apiBase, h]) => (await fetch(`${apiBase}/lb/time-15/proof/${h}?period=all`, { cache: "no-store" })).status, [API, handleA]);
  chk(gone === 404, "the proofs are gone too", String(gone));

  /* ---- R ---- */
  console.log("\n## R. A quote's own board (release 37)");
  {
    const QID = "q-anthony-failure";
    let sent = 0;
    const onSub = (r) => { if (r.url() === `${API}/lb/submit`) sent++; };
    pa.on("request", onSub);
    await pa.goto(`${B}/practice/?mode=quote&quote=id&qid=${QID}`, { waitUntil: "load" });
    await pa.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready", null, { timeout: 15000 });
    const qText = await pa.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : window.__tt.target));
    chk(qText === rankedText(QID, 0), "the quote on the surface is its board's frozen text", qText);
    await pa.click("#tt-stage").catch(() => {});
    await typeHonestly(pa, qText, { seed: 41, slipAt: 3 });
    await pa.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
    await pa.waitForSelector("#tt-quote-submit", { state: "attached", timeout: 15000 }).catch(() => {});
    const qc = await pa.evaluate(() => {
      const acts = document.querySelector(".results__actions");
      /* Share stands beside the first action (the board's card,
         plans/apple-sitewide.md, phase 3); the three are the others. */
      const btns = acts ? [...acts.children].filter((c) => !c.classList.contains("results__more-wrap") && c.id !== "tt-share") : [];
      const see = document.querySelector("#tt-card-menu #tt-quote-board");
      return { see: see ? see.getAttribute("href") : "", third: btns[2] ? btns[2].id : "", count: btns.length };
    });
    chk(qc.see === `/leaderboards/?board=${QID}`, "the quote run's More offers See the board (Q1)", JSON.stringify(qc));
    chk(qc.third === "tt-quote-submit" && qc.count === 3, "on an empty board the run would make the top ten, so Submit is third of the card's three buttons besides Share (Q3)", JSON.stringify(qc));
    await pa.waitForTimeout(1000);
    chk(sent === 0, "nothing was sent when the run ended (Q2)");
    const [qRes] = await Promise.all([pa.waitForResponse((r) => r.url() === `${API}/lb/submit`), pa.click("#tt-quote-submit")]);
    const qSub = await qRes.json();
    const qBody = JSON.parse(qRes.request().postData() || "{}");
    chk(qBody.board === QID && qBody.ticket === undefined, "Submit sends the run to the quote's board, with no ticket", JSON.stringify({ board: qBody.board, ticket: qBody.ticket }));
    chk(qSub.accepted === true && qSub.rank === 1 && qSub.period === "all", "the server accepted it at rank 1, for all time", JSON.stringify(qSub).slice(0, 200));
    await pa.waitForFunction(() => { const v = document.getElementById("tt-quote-verdict"); return v && !v.hidden && v.dataset.accepted === "1"; }, null, { timeout: 10000 }).catch(() => {});
    chk(/rank 1/.test(await pa.evaluate(() => (document.getElementById("tt-quote-verdict") || {}).textContent || "")), "the card shows the server's verdict");
    chk(!!(await pa.$("#tt-quote-see")) && !(await pa.$("#tt-quote-submit")), "and Submit has become See the board");
    pa.off("request", onSub);

    await pa.goto(`${B}/leaderboards/?board=${QID}`, { waitUntil: "load" });
    await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 }).catch(() => {});
    const qb = await pa.evaluate((h) => ({
      heading: document.getElementById("lb-heading").textContent.trim(),
      mine: !!document.querySelector(`#lb-rows tr[data-handle="${h}"]`),
      play: (document.getElementById("lb-play") || {}).getAttribute ? document.getElementById("lb-play").getAttribute("href") : "",
      address: location.search,
    }), handleA);
    chk(qb.mine && qb.heading === '"Failure is impossible."', "the quote's board lists the run, named by the quote's words", JSON.stringify(qb));
    chk(/mode=quote&quote=id&qid=q-anthony-failure/.test(qb.play || ""), "Play there types the quote", qb.play);
    chk(qb.address === `?board=${QID}`, "and the address keeps the quote's board", qb.address);

    /* The reader: See the board in the quote's More, once the service
       has answered; with an older service (it knows no quote boards),
       nothing. */
    const readerRow = async (qid) => {
      await pa.goto(`${B}/read/?quote=${qid}`, { waitUntil: "load" });
      await pa.waitForSelector(".reader__more", { timeout: 15000 });
      await pa.waitForTimeout(1500);
      return pa.evaluate(() => { const a = document.querySelector(".reader__quote-board"); return a ? { hidden: a.hidden, href: a.getAttribute("href") } : null; });
    };
    const shown = await readerRow(QID);
    chk(shown && !shown.hidden && shown.href === `/leaderboards/?board=${QID}`, "the reader's More offers the quote's board (Q1)", JSON.stringify(shown));
    await pa.route(`${API}/lb/q-aristotle-friend*`, (route) => route.fulfill({
      status: 404, contentType: "application/json",
      headers: { "Access-Control-Allow-Origin": B, "Access-Control-Allow-Credentials": "true" },
      body: JSON.stringify({ error: "no_board", message: "No such board." }),
    }));
    const old = await readerRow("q-aristotle-friend");
    chk(old && old.hidden, "with a service that has no quote boards, the reader offers none", JSON.stringify(old));
    await pa.unroute(`${API}/lb/q-aristotle-friend*`);
  }

  chk(errors.length === 0, "no uncaught page errors", errors.slice(0, 3).join(" | "));
  await anon.close(); await ctxA.close(); await ctxB.close();
} catch (e) {
  chk(false, "the run completed without throwing", String((e && e.stack) || e).split("\n").slice(0, 4).join(" | "));
  const reqs = apiLog.split(/\r?\n/).filter((l) => /\[wrangler:info\]\s+(GET|POST|PUT|DELETE|OPTIONS)\s/.test(l)).slice(-12);
  for (const l of reqs) console.log("     " + l.replace(/\x1b\[[0-9;]*m/g, "").trim());
} finally {
  await browser.close();
  stopApi();
}

console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
