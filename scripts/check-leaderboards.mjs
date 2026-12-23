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
     C. A new account, made a moment ago with no typing synced, opens a
        ranked run and is given its ticket at once, with no Start to
        press first: no time limit stands before a board (23 November
        2026, "Runs post themselves").
     D. An honest ranked 50-word run: Pause is hidden, the text is the
        ticket's (rankedText of its seed), the run posts itself when it
        ends, with no Submit, and the card says where it went.
     E. The board shows it with the server's numbers, marked as mine: a
        plain row with its number on a medal's color and no podium, my
        own place first above the board, dates in words. A press on a
        row opens its one sheet, with the run's details.
     F. Watch, in the sheet, opens its proof on /r/, with the numbers,
        the text and the keystrokes the server stored.
     G. A stopped run is not offered for submission.
     G2. A run the service does not count stays in the history, the
        totals and the day, earns nothing, and says so; one refused for
        its accuracy, or with no answer in a second, earns as any run.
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
import { guideHrefAt } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://localhost:8765").replace(/\/$/, "");

const { rankedText, useRankedWords, useRankedQuotes, periodOf, shiftPeriod } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/ranked.js")).href);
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
   when `done()` says the run is over (a time board's bell).

   RANKED_LINES=now runs the whole gate as it will be from January 1, 2027:
   the service gives every ticket the rule that lines up at each space
   (JUDGE_LINES_FROM), and a long run leaves one letter too many after a
   word. Under the rule before it that run's later keys all count as wrong,
   so its place on the board and the card's own figures prove the rule. */
const LINES_NOW = process.env.RANKED_LINES === "now";
async function typeHonestly(page, text, { seed = 1, done = null, slipAt = 7 } = {}) {
  const r = rng(seed);
  const pause = () => page.waitForTimeout(70 + Math.floor(r() * 90));
  let i = 0;
  let extra = LINES_NOW && text.length > 150;
  for (const ch of Array.from(text)) {
    if (extra && ch === " " && i > 12) { extra = false; await page.keyboard.type("x"); await pause(); }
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
const wr = (args) => spawnSync(process.execPath, [WRANGLER, ...args], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });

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
  ...(LINES_NOW ? ["--var", "JUDGE_LINES_FROM:1"] : []),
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
/* Accuracy as every card shows it: rounded down, to the tenth here. */
const fmt1 = (n) => (Math.floor(Number(n) * 10 + 1e-6) / 10).toFixed(1);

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
  /* Release 202 (the owner's approval of November 28, 2026): /leaderboards/
     opens on a board, this week's 60 seconds, from one public board
     request (check-leaderboards-hub holds the controls). Release 275 (the
     owner's design of December 1, 2026) adds two more, each public with
     no cookie: the week before, for how it finished, and the figures of
     the list in Change board's sheet (GET /lb/hub). */
  await ap.goto(B + "/leaderboards/", { waitUntil: "load" });
  await ap.waitForSelector("#lb-board:not([hidden])", { timeout: 15000 });
  await ap.waitForTimeout(600);
  chk(await ap.evaluate(() => !document.getElementById("lb-gate") && !document.getElementById("lb-show")), "the leaderboards page has no button in front of the board");
  {
    const wk = periodOf("week", Date.now());
    const want = [`/lb/time-60?period=${wk}`, `/lb/time-60?period=${shiftPeriod(wk, -1)}`, "/lb/hub?lang=en"].sort().join(" ");
    chk(anonApi.every((x) => x.m === "GET") && anonApi.map((x) => x.p).sort().join(" ") === want, "opening it makes three public requests: this week's 60-second board, the week before, and the list's figures", anonApi.map((x) => `${x.m} ${x.p}`).join(", "));
    chk(anonApi.length === 3 && anonApi.every((x) => !x.cookie), "with no cookie on any");
  }
  chk(await ap.evaluate(() => /Nobody is on this board yet/.test(document.getElementById("lb-empty").textContent) && !document.getElementById("lb-empty").hidden), "an empty board says so");
  chk(await ap.evaluate(() => document.getElementById("lb-who-field").hidden && document.getElementById("lb-more-open").hidden), "no friends filter and no More (Remove my entries) while signed out");
  /* The owner's look-round (15 November 2026): Remove my entries is
     never on the page itself, only in More. */
  chk(await ap.evaluate(() => !!document.getElementById("lb-remove").closest("dialog#lb-more") && !/Your entries|comes off every board at once/.test(document.querySelector("main").textContent)), "Remove my entries and its sentence are not on the page");
  /* Release 275: What, Which and Language are in Change board's sheet,
     the period the board's tabs; the window, the layout and who are in
     More filters. */
  const head = await ap.evaluate(() => ({
    tabs: document.querySelectorAll(".lb__tabs, [data-board]").length, h: document.getElementById("lb-heading").textContent,
    period: document.getElementById("lb-period").textContent, prev: !document.getElementById("lb-window").hidden,
  }));
  chk(head.tabs === 0 && head.h === "60-second test" && head.period === "This week", "the page names the board", JSON.stringify(head));
  await ap.click("#lb-filters-open");
  await ap.waitForSelector("#lb-filters[open]", { timeout: 5000 });
  const sheetF = await ap.evaluate(() => ({
    win: [...document.querySelectorAll("#lb-window-pick option")].map((o) => o.value).join(","), prev: !document.getElementById("lb-window").hidden,
    layout: document.getElementById("lb-layout").options[0].textContent, dialogs: document.querySelectorAll("dialog[open]").length,
  }));
  chk(sheetF.win === "week,month,season,all" && sheetF.prev && sheetF.layout === "All layouts" && sheetF.dialogs === 1, "Filters holds the window with its arrows, and the layout", JSON.stringify(sheetF));
  anonApi = [];
  await ap.selectOption("#lb-window-pick", "month");
  await ap.waitForFunction(() => /period=\d{4}-\d{2}(&|$)/.test(location.search), null, { timeout: 5000 }).catch(() => {});
  await ap.click("#lb-filters .lc-sheet__foot [data-lb-close]");
  await ap.click("#lb-change");
  await ap.waitForSelector("#lb-find[open]", { timeout: 5000 });
  await ap.selectOption("#lb-lang", "pl");
  await ap.selectOption("#lb-test", "time-60-pn");
  await ap.waitForFunction(() => document.getElementById("lb-heading").textContent === "60 seconds with punctuation and numbers, Polish", null, { timeout: 10000 }).catch(() => {});
  chk(await ap.evaluate(() => document.getElementById("lb-heading").textContent === "60 seconds with punctuation and numbers, Polish" && /board=time-60-pn-pl/.test(location.search)), "in Change board, a language and a Which chosen show their board at once, and the address carries it", await ap.evaluate(() => location.search));
  chk(anonApi.some((x) => x.p.startsWith("/lb/time-60-pn-pl?period=")), "and asks for that board", anonApi.map((x) => x.p).join(", "));
  /* Q, signed out: Play is there for the board shown, and opens sign-in. */
  await ap.waitForSelector("#lb-play:not([hidden])", { timeout: 10000 }).catch(() => {});
  const playOut = await ap.evaluate(() => { const a = document.getElementById("lb-play"); const r = a.getBoundingClientRect(); const h = document.getElementById("lb-heading").getBoundingClientRect(); return { text: a.textContent.trim(), href: a.getAttribute("href"), shown: !a.hidden, primary: a.classList.contains("btn--primary"), h: r.height, line: r.top >= h.bottom - 1 }; });
  chk(playOut.shown && playOut.text === "Sign in to play" && playOut.href === "/settings/#account-card" && playOut.primary && playOut.h >= 44 && playOut.line, "signed out, under the board, a filled Sign in to play, 44 px tall", JSON.stringify(playOut));
  await Promise.all([ap.waitForURL((u) => u.pathname === "/settings/", { timeout: 15000 }), ap.click("#lb-play")]);
  chk(new URL(ap.url()).hash === "#account-card", "and it opens sign-in", ap.url());
  await ap.evaluate(() => { try { localStorage.removeItem("tt:lb-lang"); } catch {} });

  /* The Ranked runs page (release 275): a row per run, each its one
     link; signed out it asks for nothing and says an account is needed. */
  anonApi = [];
  await ap.goto(B + "/ranked/", { waitUntil: "load" });
  await ap.waitForTimeout(900);
  const rk = await ap.evaluate(() => ({
    cards: [...document.querySelectorAll(".rk-run [data-ranked-go]")].filter((a) => a.checkVisibility()).map((a) => a.getAttribute("href")),
    join: [...document.querySelectorAll("#ranked-signed-out a")].map((a) => [a.getAttribute("href"), a.textContent.trim()]),
    start: (document.querySelector("#ranked-choice [data-ranked-name]") || {}).textContent || "",
    standing: !document.getElementById("ranked-standing"),
    reset: (document.querySelector("[data-ranked-reset]") || {}).textContent || "",
    signedOut: !document.getElementById("ranked-signed-out").hidden,
    info: (document.querySelector(".page-title .info-btn") || {}).getAttribute?.("href") || "",
  }));
  chk(rk.cards.length === 0 && JSON.stringify(rk.join) === JSON.stringify([["/you/account/", "Sign in to get ranked"]]) && rk.start === "2 minutes", "signed out, no card of the Ranked runs page starts a run, and one button over them leads to Sign in and says so", JSON.stringify(rk));
  chk(rk.standing, "and shows no standing line");
  chk(/^Resets in (\d+ h \d+ min|\d+ min)$/.test(rk.reset), "the Daily's card says how long its board has left", rk.reset);
  chk(rk.info === await guideHrefAt("ranked-runs", B), "the rules are in the guide, behind the information button", rk.info);
  chk(rk.signedOut && anonApi.length === 0, "it says an account is needed, and asks the API for nothing", anonApi.map((x) => x.p).join(", "));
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
  const fresh = await newTicket.json().catch(() => ({}));
  chk(newTicket.status() === 200 && typeof fresh.ticket === "string" && fresh.wait === undefined, "a new account, with nothing typed, is given its ticket at once, with no Start to press and no time limit", `${newTicket.status()} ${JSON.stringify(fresh).slice(0, 120)}`);
  await pa.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready" && !document.getElementById("tt-stage").hidden, null, { timeout: 15000 }).catch(() => {});
  chk(await pa.evaluate(() => !document.getElementById("tt-ranked-note") && !document.getElementById("tt-stage").hidden), "and the run is on the surface, with no refusal");
  const readyGone = await pa.evaluate(async (apiBase) => (await fetch(apiBase + "/lb/ready", { credentials: "include" })).status, API);
  chk(readyGone === 404, "the service has no GET /lb/ready any more", String(readyGone));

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
  const [subRes] = await Promise.all([
    pa.waitForResponse((r) => r.url() === `${API}/lb/submit`, { timeout: 60000 }),
    typeHonestly(pa, expected, { seed: 11 }),
  ]);
  await pa.waitForSelector("#tt-ranked-result", { timeout: 15000 });
  const card = await pa.evaluate(() => ({
    wpm: Number(document.querySelector(".results__title-num").textContent),
    submit: !!document.getElementById("tt-ranked-submit"),
    next: (document.querySelector('.results__actions [aria-keyshortcuts="Enter"] .results__btn-label') || {}).textContent || "",
    order: [...document.querySelectorAll(".results__actions > .btn .results__btn-label")].map((e) => e.textContent.trim()).join(),
    setup: (document.getElementById("tt-setup-line") || {}).textContent || "",
  }));
  chk(!card.submit, "the finished run's card has no Submit: the run posts itself");
  chk(card.order === "Next run,Share,See the board", "See the board comes after the two main buttons, in the document as on the screen", JSON.stringify(card));
  chk(card.setup === "Ranked · 50 words", "the line over the speed says the run is ranked", card.setup);
  chk(card.next === "Next run", "Enter stays on Next run, a ranked run's one-line first button (the owner, 23 November 2026)", card.next);
  const sub = await subRes.json();
  const subBody = JSON.parse(subRes.request().postData() || "{}");
  chk(subBody.layout === "qwerty", "the run's keyboard layout setting goes with it (L5)", String(subBody.layout));
  chk(sub.accepted === true && sub.improved === true && sub.rank === 1, "the server accepted the first run of an account made minutes ago, at rank 1", JSON.stringify(sub).slice(0, 200));
  chk(sub.best && Math.abs(sub.best.wpm - card.wpm) <= 1, "with the numbers on the card, within a word a minute", `${sub.best && sub.best.wpm} vs ${card.wpm}`);
  await pa.waitForFunction(() => document.getElementById("tt-ranked-verdict").dataset.accepted === "1", null, { timeout: 10000 });
  const verdict = await pa.textContent("#tt-ranked-verdict");
  chk(verdict === "1st this week. Verified on the 50-word board.", "the card says the run's place, then where, and Verified", verdict);
  const took = await pa.textContent("#tt-ranked-rating");
  chk(/^(\+[\d,]+ to your rating, your best run|Your best run\. It adds less than a point to your rating)\. Your time: \d+:\d\d\.\d{3}\.$/.test(took), "and, under the figures, what it did to the rating and the run's exact time", took);
  /* Verified (rating plan, P3): a rated board's accepted run, the badge
     beside the word, linking to what the word means. */
  const vmark = await pa.evaluate(() => { const m = document.querySelector("#tt-ranked-verdict .ranked-result__verified"); return m ? { href: m.getAttribute("href"), icon: !!m.querySelector("svg"), word: m.textContent.trim() } : null; });
  chk(!!vmark && vmark.href === "/guide/how-ranking-works/#verified" && vmark.icon && vmark.word === "Verified", "the card marks the run Verified, the badge beside the word, linked to the guide", JSON.stringify(vmark));
  await pa.waitForTimeout(1000);
  chk(submitSeen === 1, "and it was sent once", String(submitSeen));
  if (LINES_NOW) {
    const own = await pa.evaluate(() => ({ lines: window.__tt.lineUp, held: document.querySelectorAll("#tt-text .tt-char--extra").length, rule: !!document.querySelector(".ranked-result__rule") }));
    chk(t1.lines === true && own.lines === true && subBody.log && !own.rule && card.wpm > 60 && sub.best.acc > 99, "RANKED_LINES=now: the ticket names the rule, the page types by it, and one letter too many cost one word on the card and on the board alike", JSON.stringify({ ticket: t1.lines, own, card: card.wpm, board: sub.best }));
  }
  const best50 = sub.best;

  /* ---- E ---- */
  console.log("\n## E. The board");
  await pa.goto(`${B}/leaderboards/?board=words-50`, { waitUntil: "load" });
  await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 });
  const rowA = await pa.evaluate((h) => {
    const tr = document.querySelector(`#lb-rows tr[data-handle="${h}"]`);
    return {
      rank: tr.dataset.rank, wpm: tr.querySelector(".lb__wpm").textContent, acc: tr.querySelector(".lb__acc").textContent, mine: tr.classList.contains("is-me"),
      medal: !!tr.querySelector(".lb__rank .lb__medal--1"), disc: tr.querySelector(".lb__disc").textContent, pic: tr.querySelector(".lb__disc").dataset.pic || "", when: "January 1, 2026",
      buttons: tr.querySelectorAll("button, a").length, podium: !!document.querySelector(".lb__podium, #lb-podium"),
      again: (tr.querySelector(".lb__act a") || {}).textContent, againHref: (tr.querySelector(".lb__act a") || { getAttribute: () => "" }).getAttribute("href"),
    };
  }, handleA);
  chk(rowA.rank === "1" && rowA.wpm === Number(best50.wpm).toFixed(2), "my entry is at rank 1 with the server's wpm, to the hundredth (release 257)", JSON.stringify(rowA));
  chk(rowA.acc === `${fmt1(best50.acc)}%`, "and its accuracy", rowA.acc);
  chk(rowA.mine && rowA.buttons === 2 && rowA.again === "Try again" && rowA.againHref === "/practice/?ranked=words-50", "marked as mine, with two controls: the name, which opens its sheet, and Try again, which starts the run (release 275)", JSON.stringify(rowA));
  chk(rowA.medal && !rowA.podium, "the first place is a plain row with its number on a medal's color, and there is no podium");
  /* Release 151: a profile that never chose a picture sends the default
     one like a chosen one, so the disc shows it, not the handle's letter. */
  chk(rowA.pic === "mark", "a disc shows the person's picture (the default one, release 151)", JSON.stringify(rowA));
  chk(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(rowA.when), "the date is in words, not an ISO date", rowA.when);
  /* Release 275: your own row is in the list, below the top ten and a fold when you are not among them. */
  chk(await pa.evaluate(() => !document.querySelector("#lb-rows .lb__fold") && document.querySelectorAll("#lb-rows tr.is-me").length === 1 && !document.querySelector("#lb-me .lb__me-row")), "my own row is in the list (rank 1, so no fold)");
  chk(/ · 1 typist$/.test((await pa.textContent("#lb-caption")).trim()), "the table's caption says how many are on the board", await pa.textContent("#lb-caption"));
  const sheetA = await openRow(pa, handleA);
  chk(sheetA.watch && !sheetA.follow && !sheetA.report && !sheetA.block, "my row's sheet has Watch, and no Follow, Report or Block", JSON.stringify(sheetA));
  chk(sheetA.speed === Number(best50.wpm).toFixed(2) && sheetA.acc === `${fmt1(best50.acc)}%` && /^\d+%$/.test(sheetA.con) && /^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(sheetA.date) && sheetA.place === "1st on this week's board", "the sheet has the run's details: its speed as stored, to the hundredth (release 250), accuracy, consistency, date and place", JSON.stringify(sheetA));
  await closeRow(pa);
  /* On a phone the row is a card: rank, picture, name and speed, with accuracy and the day under the name; the accuracy column and the rank's name leave it (release 202, release 508). */
  await pa.setViewportSize({ width: 390, height: 844 });
  const phone = await pa.evaluate((h) => {
    const tr = document.querySelector(`#lb-rows tr[data-handle="${h}"]`);
    return { accGone: getComputedStyle(tr.querySelector(".lb__acc")).display === "none", rowH: tr.getBoundingClientRect().height, sideways: document.documentElement.scrollWidth - innerWidth };
  }, handleA);
  chk(phone.accGone && phone.rowH >= 44 && phone.rowH <= 96 && phone.sideways <= 0, "at 390 px a row is a card, the name with accuracy and the day under it (release 508), and nothing scrolls sideways", JSON.stringify(phone));
  await pa.setViewportSize({ width: 1280, height: 720 });

  /* Release 22: a language's daily board, its text and its reset. */
  const tpl = await startRanked(pa, "daily-pl");
  const plText = rankedText("daily-pl", tpl.seed);
  const onPl = await pa.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : window.__tt.target));
  const capPl = await pa.evaluate(() => document.getElementById("tt-caption").textContent.trim());
  chk(capPl === "Ranked: Daily, Polish", "a language's daily run names its language in the line", capPl);
  chk(tpl.board === "daily-pl" && onPl === plText && plText !== rankedText("daily", tpl.seed), "the Polish daily run types the Polish daily text", onPl.slice(0, 50));
  const [plRes] = await Promise.all([pa.waitForResponse((r) => r.url() === `${API}/lb/submit`, { timeout: 60000 }), typeHonestly(pa, plText, { seed: 13 })]);
  const plSub = await plRes.json();
  chk(plSub.accepted === true && plSub.board === "daily-pl", "the service replays it against the same Polish words and takes it", JSON.stringify(plSub).slice(0, 160));
  await pa.goto(`${B}/leaderboards/?board=daily-pl`, { waitUntil: "load" });
  await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 15000 });
  const pl = await pa.evaluate(() => ({ h: document.getElementById("lb-heading").textContent, day: document.getElementById("lb-period").textContent, reset: document.getElementById("lb-reset").textContent, lang: document.getElementById("lb-lang").value, test: document.getElementById("lb-kind").value }));
  chk(pl.h === "Daily 50 words, Polish" && /^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(pl.day) && pl.lang === "pl" && pl.test === "daily", "the Polish daily board, its day in words between the arrows, with Daily and Polish chosen above the board", JSON.stringify(pl));
  chk(/^Resets in (\d+ d \d+ h|\d+ h \d+ min|\d+ min)$/.test(pl.reset), "it says how long is left until it resets (release 202)", pl.reset);
  /* The day before, and back: the daily board keeps its days. */
  await pa.click("#lb-filters-open");
  await pa.click("#lb-prev");
  await pa.waitForFunction(() => /period=\d{4}-\d{2}-\d{2}/.test(location.search) && !document.getElementById("lb-next").disabled && !document.getElementById("lb-empty").hidden, null, { timeout: 10000 }).catch(() => {});
  chk(await pa.evaluate(() => !/^Resets in/.test(document.getElementById("lb-reset").textContent) && /Nobody was on this board/.test(document.getElementById("lb-empty").textContent)), "the day before opens from the arrow in Filters, with no countdown (its day stands there), and the other arrow leads back");
  await pa.click("#lb-next");
  await pa.click("#lb-filters .lc-sheet__foot [data-lb-close]");
  await pa.waitForSelector(`#lb-rows tr[data-handle="${handleA}"]`, { timeout: 10000 });
  await pa.goto(`${B}/leaderboards/?board=year`, { waitUntil: "load" });
  await pa.waitForSelector("#lb-board:not([hidden])", { timeout: 15000 });
  const yr = await pa.evaluate(() => { const a = document.getElementById("lb-play"); return { h: document.getElementById("lb-heading").textContent, period: document.getElementById("lb-period").textContent, reset: document.getElementById("lb-reset").textContent, play: a && !a.hidden ? `${a.textContent.trim()} ${a.getAttribute("href")}` : "" }; });
  chk(yr.h === "Text of the year" && yr.period === String(new Date().getUTCFullYear()) && /^Resets in \d+ d \d+ h$/.test(yr.reset), "the text of the year's board, with the time left to its reset", JSON.stringify(yr));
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
  chk(await pa.evaluate(() => !document.getElementById("lb-who-field").hidden && !document.getElementById("lb-more-open").hidden && document.getElementById("lb-more-open").closest(".lb__foot-more").querySelector(".pin-btn + #lb-more-open") !== null), "signed in: the Friends filter, and More beside Pin under the board (release 202; More filters is over the board since release 275)");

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
  chk(rUrl.searchParams.get("wpm") === String(Math.round(Number(best50.wpm) * 100) / 100) && rUrl.searchParams.get("mode") === "words", "the /r/ link carries the server's numbers", rUrl.search);
  chk(frag.get("t") === expected, "its fragment carries the text the run was typed against");
  chk(!!log && JSON.stringify(log.entries) === JSON.stringify(stored), "and the stored keystrokes, unchanged", log ? `${log.entries.length} vs ${stored.length}` : "no log");
  chk(!rUrl.searchParams.has("handle") && !rUrl.search.includes(handleA), "the query names no one");
  const rPage = await pa.evaluate(() => ({
    wpm: document.querySelector("[data-r=wpm]").textContent,
    text: document.getElementById("tt-shared-text").textContent,
    play: !document.getElementById("tt-replay-play").hidden,
  }));
  chk(rPage.wpm === Number(best50.wpm).toFixed(2) && rPage.text === expected && rPage.play, "the /r/ page shows the numbers and the text, and offers Play", JSON.stringify({ wpm: rPage.wpm, play: rPage.play }));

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
  const raced = await pa.evaluate(() => ({ race: new URL(location.href).searchParams.get("race"), ghost: !!(window.__ttGhost && window.__ttGhost.state && window.__ttGhost.state().ready), submit: !!document.querySelector("#tt-ranked-submit, #tt-quote-submit, #tt-quote-verdict") }));
  chk(raced.race === "1" && raced.ghost, "Race opens the run's /r/ page with the race begun", JSON.stringify(raced));
  chk(!raced.submit, "and a race offers no Submit: it is practice (Q5)");

  /* ---- G ---- */
  console.log("\n## G. A stopped run is not posted");
  const t2 = await startRanked(pa, "words-50");
  await typeHonestly(pa, rankedText("words-50", t2.seed).slice(0, 40), { seed: 5 });
  await pa.keyboard.press("Escape");
  await pa.waitForSelector("#tt-ranked-result", { timeout: 15000 });
  const seenBeforeStop = submitSeen;
  const stopped = await pa.evaluate(() => ({ submit: !!document.getElementById("tt-ranked-submit"), reason: document.getElementById("tt-ranked-verdict").dataset.reason, text: document.getElementById("tt-ranked-verdict").textContent }));
  await pa.waitForTimeout(800);
  chk(!stopped.submit && stopped.reason === "stopped" && stopped.text === "Not posted: it was stopped before the end." && submitSeen === seenBeforeStop, "a run ended with Esc is not sent, and the card says it was stopped", stopped.text);

  /* ---- G2 ---- */
  console.log("\n## G2. What a run that is not counted earns");
  /* The service's answer is written here; the typing is the same hand's.
     `wait` is how long the answer takes, `lost` a connection that drops. */
  let standIn = null;   // how a run sent now is answered; null, by the service
  await pa.route(`${API}/lb/submit`, (r) => (standIn ? standIn(r) : r.fallback()));
  const judged = async (answer, seed, { wait = 0, lost = false } = {}) => {
    const t = await startRanked(pa, "words-10");
    const held = () => pa.evaluate(async () => {
      const a = (await import("/assets/js/profiles.js")).getActive(), d = await import("/assets/js/engine/depot.js"), f = await import("/assets/js/util/format.js"), sv = await import("/assets/js/engine/service.js");
      const s = a.sessions[0] || {}, day = (a.daily || {})[f.todayIso()] || {};
      return { id: s.id, un: s.un, wpm: s.wpm, runs: a.sessions.length, life: a.lifetime.sessions, day: day.sessions || 0, ach: (a.achievements || []).length, coins: d.ledgerOf(a).earnedTotal, svc: sv.totalsOf(a).all.pts };
    });
    const was = await held();
    let posts = 0;
    const onReq = (r) => { if (r.url() === `${API}/service/run` && r.method() === "POST") posts++; };
    pa.on("request", onReq);
    standIn = async (r) => {
      if (wait) await new Promise((ok) => setTimeout(ok, wait));
      if (lost) return r.abort();
      return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true" }, body: JSON.stringify(answer) }).catch(() => {});
    };
    /* What the card says of the run when it is first drawn. */
    await pa.evaluate(() => {
      window.__firstVerdict = null;
      const el = document.getElementById("tt-results"), look = () => { const v = document.getElementById("tt-ranked-verdict"); if (window.__firstVerdict === null && !el.hidden && v) requestAnimationFrame(() => { window.__firstVerdict ??= v.textContent; }); };
      new MutationObserver(look).observe(el, { attributes: true, childList: true, subtree: true });
    });
    await typeHonestly(pa, rankedText("words-10", t.seed), { seed });
    const from = Date.now();
    await pa.waitForSelector("#tt-results:not([hidden]) #tt-ranked-result", { timeout: 15000 });
    const took = Date.now() - from, first = await pa.evaluate(() => window.__firstVerdict);
    await pa.waitForFunction(() => { const v = document.getElementById("tt-ranked-verdict"); return v && v.dataset.accepted; }, null, { timeout: 15000 }).catch(() => {});
    await pa.waitForTimeout(600);
    const now = await held(), verdict = await pa.textContent("#tt-ranked-verdict");
    pa.off("request", onReq);
    standIn = null;
    return { was, now, verdict, first, took, posts, kept: now.id !== was.id && now.life === was.life + 1 && now.day === was.day + 1 && now.wpm > 0 };
  };
  const no = (reason) => ({ accepted: false, reason, flags: [reason], computed: null, board: "words-10", period: "all" });
  const bot = await judged(no("bot"), 31);
  chk(bot.kept && bot.now.un === 1, "a run the service does not count stays in the history, the totals and the day's runs, marked", JSON.stringify(bot.now));
  chk(bot.now.ach === bot.was.ach && bot.now.coins === bot.was.coins && bot.now.svc === bot.was.svc && bot.posts === 0, "and earns no achievements, coins or service points", JSON.stringify([bot.was, bot.now, bot.posts]));
  chk(bot.first === bot.verdict && bot.verdict === "Not posted: the timing between keys did not look like a person typing. It earned nothing. Your next run can post.", "and its card says so, from the first moment it shows", JSON.stringify([bot.first, bot.verdict]));
  const acc = await judged(no("accuracy"), 32);
  chk(acc.kept && acc.now.un === undefined && acc.now.svc > acc.was.svc && acc.posts === 1 && !/earned nothing/.test(acc.verdict), "a run refused for its accuracy earns as any run does", JSON.stringify([acc.now, acc.posts, acc.verdict]));
  const late = await judged(no("bot"), 33, { wait: 3500 });
  chk(late.kept && late.now.un === undefined && late.now.svc > late.was.svc && late.took < 2600 && !/earned nothing/.test(late.verdict), "an answer that takes too long is not waited for: the card shows, and the run earns", JSON.stringify([late.took, late.now, late.verdict]));
  /* The wait itself: the text stands, a key does nothing, a Tab acts
     once the run is saved, and a page left has it. */
  const holdAnswer = () => { standIn = async (r) => { await new Promise((ok) => setTimeout(ok, 6000)); return r.abort().catch(() => {}); }; };
  const kept = () => pa.evaluate(() => { const p = JSON.parse(localStorage.getItem("tt:profiles"))[0]; return { runs: p.sessions.length, id: p.sessions[0].id }; });
  const inWait = () => pa.evaluate(() => ({ state: document.getElementById("tt-stage").dataset.state, host: window.__tt.host.dataset.state, card: !document.getElementById("tt-results").hidden, text: document.getElementById("tt-text").textContent.length, top: Math.round(document.getElementById("tt-text").getBoundingClientRect().top) }));
  {
    const t = await startRanked(pa, "words-10"), was = await kept(), full = rankedText("words-10", t.seed);
    holdAnswer();
    await typeHonestly(pa, full.slice(0, -1), { seed: 35 });
    const before = await inWait();
    await pa.keyboard.type(full.slice(-1));
    await pa.keyboard.type("x");
    await pa.keyboard.press("Enter");
    const w = await inWait(), mid = await kept();
    chk(!w.card && w.host === "done" && w.text === before.text && w.top === before.top && mid.runs === was.runs, "while the answer is awaited the text stands where it was, and a letter or Enter does nothing", JSON.stringify([before, w]));
    await pa.waitForSelector("#tt-results:not([hidden]) #tt-ranked-result", { timeout: 5000 });
    chk((await kept()).runs === was.runs + 1, "then the card shows and the run is saved, once");
    standIn = null;
  }
  {
    const t = await startRanked(pa, "words-10"), was = await kept();
    holdAnswer();
    await typeHonestly(pa, rankedText("words-10", t.seed).slice(0, -1), { seed: 36 });
    await pa.keyboard.type(rankedText("words-10", t.seed).slice(-1));
    await pa.keyboard.press("Tab");
    await pa.keyboard.press("Enter");
    const atOnce = await inWait();
    const again = await pa.waitForResponse((r) => r.url() === `${API}/lb/ticket`, { timeout: 8000 }).then(() => true, () => false);
    chk(!atOnce.card && again && (await kept()).runs === was.runs + 1, "Tab then Enter in the wait starts the next run once this one is saved", JSON.stringify([atOnce, again]));
    standIn = null;
  }
  {
    const t = await startRanked(pa, "words-10"), was = await kept();
    holdAnswer();
    await typeHonestly(pa, rankedText("words-10", t.seed).slice(0, -1), { seed: 37 });
    await pa.keyboard.type(rankedText("words-10", t.seed).slice(-1));
    const mid = await kept();
    await pa.goto(`${B}/privacy/`, { waitUntil: "load" });
    const now = await kept();
    chk(mid.runs === was.runs && now.runs === was.runs + 1, "a page left in the wait has saved the run", JSON.stringify([was, mid, now]));
    standIn = null;
  }
  {
    /* Back in the wait, then Forward: the browser may keep the page or
       load it again, and the run is there once either way. */
    await pa.goto(`${B}/privacy/`, { waitUntil: "load" });
    const t = await startRanked(pa, "words-10"), was = await kept();
    holdAnswer();
    await typeHonestly(pa, rankedText("words-10", t.seed).slice(0, -1), { seed: 38 });
    await pa.keyboard.type(rankedText("words-10", t.seed).slice(-1));
    await pa.goBack({ waitUntil: "load" });
    const away = await kept(), at = new URL(pa.url()).pathname;
    await pa.goForward({ waitUntil: "load" });
    await pa.waitForTimeout(2500);
    const now = await kept(), life = await pa.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].lifetime.sessions);
    await pa.waitForTimeout(5000);
    const later = await kept(), lifeLater = await pa.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0].lifetime.sessions);
    chk(at === "/privacy/" && away.runs === was.runs + 1 && now.runs === was.runs + 1 && later.runs === was.runs + 1 && now.id === away.id && later.id === away.id && life === lifeLater, "Back in the wait and Forward again has the run once, and the late answer changes nothing", JSON.stringify([at, was, away, now, later, life, lifeLater]));
    standIn = null;
  }
  const lost = await judged(null, 34, { lost: true });
  chk(lost.kept && lost.now.un === undefined && lost.now.svc > lost.was.svc, "and so does a run whose answer never comes", JSON.stringify([lost.now, lost.verdict]));

  /* ---- H ---- */
  console.log("\n## H. A ranked 15-second run, and its trimmed proof");
  const t3 = await startRanked(pa, "time-15");
  const text15 = rankedText("time-15", t3.seed);
  const [r15] = await Promise.all([
    pa.waitForResponse((r) => r.url() === `${API}/lb/submit`, { timeout: 60000 }).catch(() => null),
    typeHonestly(pa, text15, { seed: 23, done: () => resultsShown(pa) }),
  ]);
  await pa.waitForSelector("#tt-ranked-result", { timeout: 20000 });
  const sub15 = r15 ? await r15.json() : null;
  chk(!!r15, "a 15-second run that reached the bell posts itself");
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
  await pa.waitForFunction(() => [...document.querySelectorAll("[data-ranked-best]")].some((d) => /\d/.test(d.textContent)), null, { timeout: 15000 }).catch(() => {});
  const stand = await pa.evaluate(() => ({
    place: document.querySelector("#ranked-choice [data-ranked-place]").textContent.trim(),
    bests: [...document.querySelectorAll("[data-ranked-best]")].map((d) => d.textContent.trim()),
    standing: !!document.getElementById("ranked-standing"),
  }));
  chk(stand.place === "Not ranked" && stand.bests.some((b) => /^\d+(\.\d{2})? wpm$/.test(b)) && stand.bests.every((b) => b === "None yet" || /^\d+(\.\d{2})? wpm$/.test(b)) && !stand.standing, "signed in, a card has my place on its board (Another run, not ranked) and my best this period, and there is no standing line (release 508)", JSON.stringify(stand));
  chk(await pa.evaluate(() => document.getElementById("ranked-signed-out").hidden && document.querySelector("#ranked-choice [data-ranked-go]").textContent.trim() === "Get ranked"), "no line about needing an account, and Another run's button is named for the goal: Get ranked, on a board I am not on (release 275)");
  /* Every ranked run there is is a choice or a row (release 202; a row
     per run since release 275). */
  const reach = await pa.evaluate(async () => {
    const seen = new Set([...document.querySelectorAll(".rk-run:not(#ranked-choice) [data-ranked-go]")].map((a) => new URL(a.href).searchParams.get("ranked")));
    const t = document.getElementById("ranked-test"), l = document.getElementById("ranked-length"), pn = document.getElementById("ranked-pn");
    const set = (el, v) => { el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); };
    for (const test of [...t.options].map((o) => o.value)) {
      set(t, test);
      for (const len of [...l.options].map((o) => o.value)) {
        set(l, len);
        seen.add(new URL(document.querySelector("#ranked-choice [data-ranked-go]").href).searchParams.get("ranked"));
        if (!document.getElementById("ranked-pn-row").hidden) { pn.checked = true; pn.dispatchEvent(new Event("change", { bubbles: true })); seen.add(new URL(document.querySelector("#ranked-choice [data-ranked-go]").href).searchParams.get("ranked")); pn.checked = false; pn.dispatchEvent(new Event("change", { bubbles: true })); }
      }
    }
    set(t, "time"); set(l, "time-60");
    return [...seen];
  });
  /* A hidden row takes no room: the switch is only for 60 seconds, and
     Songs, with one board, has no length to choose. */
  const rows = await pa.evaluate(() => {
    const t = document.getElementById("ranked-test"), l = document.getElementById("ranked-length");
    const set = (el, v) => { el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); };
    const shown = (el) => el.getClientRects().length > 0;
    const at = () => `${shown(l.closest(".glist__row")) ? "length" : ""} ${shown(document.getElementById("ranked-pn-row")) ? "switch" : ""}`.trim();
    const out = [];
    for (const test of ["song", "fact"]) { set(t, test); out.push(at()); }
    set(t, "time"); set(l, "time-60"); out.push(at());
    return out.join(" | ");
  });
  chk(rows === " | length | length switch", "Songs shows no length, Long facts its topic, and only 60 seconds the switch for punctuation and numbers", JSON.stringify(rows));
  chk(JSON.stringify([...reach].sort()) === JSON.stringify([...BOARD_ORDER].sort()), `each of the ${BOARD_ORDER.length} ranked runs is a choice or a row`, JSON.stringify(BOARD_ORDER.filter((b) => !reach.includes(b))));
  const [tapTicket] = await Promise.all([
    pa.waitForResponse((r) => r.url() === `${API}/lb/ticket` && r.request().method() === "POST", { timeout: 20000 }),
    pa.click("#ranked-choice [data-ranked-go]"),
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
    return { mine: tr.classList.contains("is-me"), me: `${document.getElementById("lb-stand-place").textContent} | ${document.getElementById("lb-stand-title").textContent}`, go: document.getElementById("lb-stand-go").textContent };
  }, handleA);
  const sheetB = await openRow(pb, handleA);
  chk(sheetB.watch && sheetB.follow && sheetB.report && sheetB.block && !seenByB.mine && sheetB.title === handleA, "someone else's row opens a sheet with Watch, Add friend, Report and Block", JSON.stringify(sheetB));
  chk(seenByB.me === "Not on it yet | Your place this week · 50 words · English" && seenByB.go === "Get ranked", "and the top of the page says I am not on the board, with Get ranked (release 275)", JSON.stringify(seenByB));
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
    /* Release 246: the page asks for the quote board's ticket as the
       quote is shown, before the run begins. */
    const qTicketP = pa.waitForResponse((r) => r.url() === `${API}/lb/ticket` && (r.request().postData() || "").includes(QID), { timeout: 20000 }).catch(() => null);
    await pa.goto(`${B}/practice/?mode=quote&quote=id&qid=${QID}`, { waitUntil: "load" });
    await pa.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready", null, { timeout: 15000 });
    const qTicket = await qTicketP;
    chk(!!qTicket && qTicket.status() === 200, "the quote's board gives its ticket as the quote is shown");
    const qText = await pa.evaluate(() => (Array.isArray(window.__tt.target) ? window.__tt.target.join(" ") : window.__tt.target));
    chk(qText === rankedText(QID, 0), "the quote on the surface is its board's frozen text", qText);
    /* The run posts itself when it ends (release of November 24, 2026:
       "Any qualifying run should be automatically posted"): no Submit,
       the card first, then the quiet line under its buttons. Fireworks
       for first place are asked for (fx/best-fireworks.js lets them run
       under automation only when a gate asks). */
    await pa.evaluate(() => { window.__ttFireworks = true; });
    const qResP = pa.waitForResponse((r) => r.url() === `${API}/lb/submit`, { timeout: 60000 }).catch(() => null);
    await pa.click("#tt-stage").catch(() => {});
    await typeHonestly(pa, qText, { seed: 41, slipAt: 3 });
    await pa.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
    const qRes = await qResP;
    const qc = await pa.evaluate(() => {
      const see = document.querySelector("#tt-results-details .results__more #tt-quote-board");
      const v = document.getElementById("tt-quote-verdict");
      const acts = document.querySelector(".results__actions");
      return {
        see: see ? see.getAttribute("href") : "",
        submit: !!document.querySelector("#tt-quote-submit, #tt-quote-see"),
        under: !!(v && acts && acts.nextElementSibling && acts.nextElementSibling.contains(v)),
        after: acts ? [...acts.parentNode.children].map((e) => e.className || e.id).join(" | ") : "",
      };
    });
    chk(qc.see === `/leaderboards/?board=${QID}`, "the quote run's Details offers See the board (Q1)", JSON.stringify(qc));
    chk(!qc.submit, "the card offers no Submit: the run posts itself", JSON.stringify(qc));
    chk(qc.under, "the verdict is a line under the card's buttons", JSON.stringify(qc));
    chk(!!qRes, "the run was sent when it ended, with no press");
    const qSub = qRes ? await qRes.json() : {};
    const qBody = qRes ? JSON.parse(qRes.request().postData() || "{}") : {};
    chk(qBody.board === QID && typeof qBody.ticket === "string", "it goes to the quote's board, with its ticket", JSON.stringify({ board: qBody.board, ticket: typeof qBody.ticket }));
    chk(qSub.accepted === true && qSub.rank === 1 && qSub.period === "all", "the server accepted it at rank 1, for all time", JSON.stringify(qSub).slice(0, 200));
    await pa.waitForFunction(() => { const v = document.getElementById("tt-quote-verdict"); return v && v.dataset.accepted === "1"; }, null, { timeout: 10000 }).catch(() => {});
    const qv = await pa.evaluate(() => { const v = document.getElementById("tt-quote-verdict") || { dataset: {} }; return { text: v.textContent || "", top: v.dataset.top || "", fx: !!document.querySelector(".tt-fireworks") }; });
    chk(qv.text === "Verified Posted to the quote's board: 1st of all time.", "the card's line says where it went, after Verified", qv.text);
    chk(qv.top === "1", "first place sets off the fireworks", JSON.stringify(qv));
    await pa.waitForTimeout(1500);
    chk(sent === 1, "the run was sent once", String(sent));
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
