#!/usr/bin/env node
/* check-qualifying-runs: release 87, a qualifying run is offered to its
   board (plans/boards.md, "Release 87, a qualifying run is offered to
   its board"; src/assets/js/lb/qualifying.js, the rule, and
   src/assets/js/pages/qualifying-run.js, the ticket and the card), and
   since 23 November 2026 it posts itself, with no time limit before
   any board (plans/boards.md, "Runs post themselves"). This gate took
   over from check-ninety-minutes, retired with the 90 minutes: E holds
   that no time limit remains.

   Node, always:
     A. The rule against every board in engine/ranked.js: each board a
        test from the mode bar can be (the time and word runs in every
        language, punctuation and numbers, code) is matched by its exact
        setup and by nothing else; a setup that differs in any one way
        (length, list, an extra, British spelling, a modifier, a layout
        the boards do not know, any of the ranked settings, not a plain
        test) is never offered; the boards no test from the bar can be
        (quotes, the Daily, the Weekly challenge, the text of the year,
        the weekly hour, a quote's own board) never are.
     B. The site's source: practice-boot.js's four hooks, the module's
        rules (no wait, a ticket kept and reused, asks ten seconds apart,
        quiet), the ranked card reused quietly, the guide, What's new,
        CHANGELOG.md and the record.
   The build (when _site is there), in whichever mode it was made:
     C. Accounts off: not a word of it in the guide or What's new.
        Accounts on: both say it.
   Browser (BASE_URL, accounts on; the service is answered by the gate):
     D. A qualifying 15-second test from the home page: the page's first
        test is its own and a ticket is asked for; the next draws the
        ticket's text, is typed, and posts itself once, with no Submit,
        and the card says where it went. Offline, the next one waits,
        says so, and posts when the connection returns. A slow ticket
        leaves an ordinary run with nothing said. Signed out, nothing is
        asked and nothing is said.
   Node, always:
     E. No time limit remains: neither the 90 minutes (release 84) nor
        the day-old account, in the account service, the site's source,
        the guide or the privacy page; the mark the 90 minutes kept is
        dropped by migration 0062.

   Usage: node scripts/check-qualifying-runs.mjs
          BASE_URL=http://localhost:8765 node scripts/check-qualifying-runs.mjs */

import { mulberry32 } from "../src/assets/js/util/rng.js";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BOARDS, RANKED_LANGS, CODE_LISTS, rankedText, boardSpec, periodOf } from "../src/assets/js/engine/ranked.js";
import { RANKED_ENGINE } from "../src/assets/js/lb/boards.js";
import { qualifyingBoard, engineMatches, boardExtras, boardWords } from "../src/assets/js/lb/qualifying.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { competeGuide, competePart } from "./lib/guide-compete.mjs";
import { whatsNew } from "./lib/whats-new.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const squash = (s) => s.replace(/\s+/g, " ");

/* Post my runs to the boards (24 November 2026): only while it is on. */
const GUIDE = "You do not have to start from here. Signed in, with Post my runs to the boards on, a time or word test on the main page with a board's exact settings goes on that board";
const POSTS = "when it ends, it posts itself, as a ranked run does, and its card says where it went.";

/* The setup a board's own test has on the main page. */
function setupOf(spec) {
  const language = spec.list === "code" ? `code-${spec.code}` : `${spec.lang || "en"}-1k`;
  return {
    plain: true, mode: spec.mode, duration: spec.mode === "time" ? spec.duration : 30, words: spec.mode === "words" ? spec.words : 25,
    language, punctuation: spec.decor === "pn", numbers: spec.decor === "pn", british: false, mods: [], layout: "qwerty",
    engine: { ...RANKED_ENGINE },
  };
}

console.log("\n## A. The rule, against every board");
{
  const offered = Object.values(BOARDS).filter((s) => s.windowed && (s.mode === "time" || s.mode === "words") && s.list !== "quote" && s.list !== "passage" && s.list !== "dialogue" && s.list !== "song" && s.list !== "fact");
  const notOffered = Object.values(BOARDS).filter((s) => !offered.includes(s));
  const expectCount = 13 * (1 + RANKED_LANGS.length) + CODE_LISTS.length;
  chk(offered.length === expectCount, `the boards a test from the bar can be: 12 lengths and punctuation and numbers, in English and ${RANKED_LANGS.length} languages, and ${CODE_LISTS.length} code lists (${expectCount})`, offered.length);
  const wrong = offered.filter((s) => qualifyingBoard(setupOf(s)) !== s.id).map((s) => `${s.id}→${qualifyingBoard(setupOf(s))}`);
  chk(!wrong.length, "each is matched by its exact setup", wrong.slice(0, 5).join(", "));

  /* Every single change of an exact setup is never offered, or is the
     setup of another board exactly. */
  const variants = (s0) => {
    const out = [];
    const v = (why, patch) => out.push([why, { ...s0, ...patch }]);
    v("not a plain test", { plain: false });
    v("a modifier", { mods: ["mirror"] });
    v("British spelling", { british: true });
    v("a layout the boards do not know", { layout: "no-such-layout" });
    v("no layout", { layout: undefined });
    v("punctuation alone", { punctuation: true, numbers: false });
    v("numbers alone", { punctuation: false, numbers: true });
    v("another list", { language: s0.language.replace(/-1k$/, "-10k").replace(/^code-/, "codes-") });
    v("quote mode", { mode: "quote" });
    v("zen", { mode: "zen" });
    v("tape", { mode: "tape" });
    v("another length", s0.mode === "time" ? { duration: s0.duration + 1 } : { words: s0.words + 1 });
    for (const [k, val] of Object.entries(RANKED_ENGINE)) {
      /* Lining up at a space may differ (lb/qualifying.js, engineMatches). */
      if (k === "lineUp") continue;
      const other = typeof val === "boolean" ? !val : typeof val === "number" ? val + 1 : val === "off" ? "letter" : val === "normal" ? "expert" : "x";
      v(`${k} changed`, { engine: { ...RANKED_ENGINE, [k]: other } });
    }
    return out;
  };
  const leaks = [];
  for (const s of offered) {
    for (const [why, setup] of variants(setupOf(s))) {
      const b = qualifyingBoard(setup);
      if (b && b === s.id) leaks.push(`${s.id}: ${why}`);
      else if (b) {
        /* Only another board's own exact setup may match another board. */
        const o = setupOf(BOARDS[b]);
        const same = o.mode === setup.mode && o.language === setup.language && o.punctuation === !!setup.punctuation && o.numbers === !!setup.numbers
          && (o.mode === "time" ? o.duration === setup.duration : o.words === setup.words);
        if (!same) leaks.push(`${s.id}: ${why} → ${b}`);
      }
    }
  }
  chk(!leaks.length, "a setup that differs in any one way is never offered for that board (or is another board's own setup exactly)", leaks.slice(0, 6).join(", "));

  /* A broad grid of setups from the bar: whatever matches is a board
     whose own setup it is, and no board outside `offered` ever is. */
  const lengths = [1, 5, 10, 15, 20, 25, 30, 45, 50, 60, 90, 100, 120, 200, 300, 500, 600, 1000, 3600];
  const langs = ["en-1k", "en-200", "en-10k", "pl-1k", "de-1k", "xx-1k", "code-js", "code-py", "code-nope", ""];
  const seen = new Set();
  let bad = [];
  for (const mode of ["time", "words", "quote", "zen", "adaptive", "letters", "dialogue"]) {
    for (const n of lengths) for (const language of langs) for (const p of [false, true]) for (const num of [false, true]) {
      const setup = { plain: true, mode, duration: n, words: n, language, punctuation: p, numbers: num, british: false, mods: [], layout: "qwerty", engine: {} };
      const b = qualifyingBoard(setup);
      if (!b) continue;
      seen.add(b);
      const spec = BOARDS[b];
      if (!offered.includes(spec) || spec.mode !== mode || (mode === "time" ? spec.duration !== n : spec.words !== n)) bad.push(`${mode} ${n} ${language} ${p}/${num} → ${b}`);
    }
  }
  chk(!bad.length, "across a grid of setups from the bar, a match is always that setup's own board", bad.slice(0, 5).join(", "));
  chk(["time-15", "time-60-pn", "time-60-pn-pl", "words-50-pl", "code-js", "words-500-de"].every((b) => seen.has(b)) && notOffered.every((s) => !seen.has(s.id)),
    `and never one of the ${notOffered.length} boards no test from the bar can be (quotes, the Daily, the Weekly challenge, the text of the year)`, notOffered.filter((s) => seen.has(s.id)).map((s) => s.id).join(", "));
  chk(qualifyingBoard({ ...setupOf(BOARDS["time-15"]), mode: "time", duration: 60 }) === "time-60" && qualifyingBoard({ ...setupOf(BOARDS["time-15"]), board: "hour" }) === "time-15" && !Object.keys(BOARDS).includes("hour"),
    "the weekly hour, which is not in BOARDS, is never a match");
  chk(qualifyingBoard(null) === null && qualifyingBoard({}) === null && qualifyingBoard({ ...setupOf(BOARDS["time-15"]), duration: "fifteen" }) === null && qualifyingBoard({ ...setupOf(BOARDS["time-15"]), duration: 15.5 }) === null && qualifyingBoard({ ...setupOf(BOARDS["time-15"]), mods: "mirror" }) === null,
    "nothing, an empty setup or a length that is not a number is never offered");
  chk(engineMatches({}) && engineMatches(RANKED_ENGINE) && !engineMatches(null) && !engineMatches({ ...RANKED_ENGINE, deleteOnError: "word" }), "a setting left unsaid is the engine's default, the ranked one");
  chk(boardExtras("time-60-pn") === "pn" && boardExtras("time-15") === "" && boardWords("code-js") === "code-js" && boardWords("words-50-pl") === "pl" && boardWords("time-15") === "en",
    "a board's extras and word list, as the page keeps them");
}

console.log("\n## B. The site's source");
{
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/if \(!rankedParam && document\.querySelector\('meta\[name="gt-api"\]'\)\) \{\s*import\("\.\/qualifying-run\.js"\)\.then\(\(m\) => \{ qualify = m\.createQualifying\(\); qualify\.prepare\(qualifySetup\(\)\); \}\)/.test(boot),
    "practice-boot.js loads the module only with accounts, never on a ranked run's page, and asks for the first test's ticket");
  const bt = boot.slice(boot.indexOf("async function buildText()"));
  const firstAt = bt.indexOf("const first = window.__ttFirst;"), hookAt = bt.indexOf("const q = qualify && qualify.take(qualifySetup());"), modsAt = bt.indexOf("if (changesWords(state._mods)) {\n    await loadModPools");
  chk(firstAt > 0 && hookAt > firstAt && modsAt > hookAt, "buildText takes the board's text after the page's own first text and before any other draw", `${firstAt} ${hookAt} ${modsAt}`);
  chk(/result\._autoAdvance = !ranked && .* && !\(qualify && qualify\.holds\(result, qualifySetup\(\)\)\);/.test(boot), "a run on a ticket does not auto-advance, so its card can be read");
  chk(/if \(ranked\) ranked\.decorateResults\(resultsEl, r, \{ stopped: !!\(engine && engine\._stopped\), place \}\);\n  else if \(qualify\) qualify\.decorate\(resultsEl, r, \{ stopped: !!\(engine && engine\._stopped\), setup: qualifySetup\(\), place \}\);/.test(boot), "the card is decorated, in the ranked card's place");
  chk(/plain: plainTest\(\) && !cycle && !state\._dailyText && !state\._hourText && !state\._wordPractice && !state\._isRepeat/.test(boot) && /mods: activeIds\(modsNow\(\), state\.mode\), layout: state\.layout, engine: runConfig\(\)/.test(boot),
    "the setup: a plain test, no daily or hourly text, word practice or Repeat, every modifier, the layout and the settings the run is typed under");
  const q = read("src/assets/js/pages/qualifying-run.js");
  chk(!/await/.test(q.slice(q.indexOf("function take(setup)"), q.indexOf("/* The page's first test, already drawn"))), "take() never waits");
  chk(/const GAP_MS = 10000;/.test(q) && /const at = Math\.max\(lastAsk \+ GAP_MS, quietUntil\);/.test(q) && /quietUntil = Date\.now\(\) \+ WAIT_MS;/.test(q), "asks are ten seconds apart, and a refusal waits");
  chk(/localStorage\.setItem\(STORE, JSON\.stringify\(\{ handle, tickets \}\)\)/.test(q) && /if \(!s \|\| !handle \|\| s\.handle !== handle\) return null;/.test(q) && /keep\(board, null\);/.test(q), "a ticket is kept for its account until its text is drawn");
  chk(/ticketTtlMs\(board\) \/ 2, \(spec\.duration \|\| 0\) \* 1000 \+ MARGIN_MS/.test(q), "and used only while half its life and the run's length are left");
  chk(/apiFetch\("\/lb\/ticket", \{ method: "POST", body: JSON\.stringify\(\{ board \}\), quiet: true \}\)/.test(q), "the ask is quiet");
  chk(/const check = preflight\(\{ board: c\.board, text: c\.text, result: r, stopped, expiresAt: c\.ticket\.expiresAt, lines: !!c\.ticket\.lines \}\);\s*if \(!check\.ok && !check\.ruled\) return;/.test(q) && /m\.createRankedRun\(\{ board: c\.board, quiet: true \}\)/.test(q) && /run\.adopt\(c\.ticket, c\.text\);/.test(q),
    "the card is a ranked run's, only for a run the service would take, or would but for the board's rule");
  const sweep = read("workers/api/src/sweep.ts");
  chk(/DELETE FROM lb_tickets WHERE nonce IN \(SELECT nonce FROM lb_tickets WHERE issued_at < \? LIMIT \?\)/.test(sweep), "unspent tickets are swept by the account service");
  const run = read("src/assets/js/pages/ranked-run.js");
  chk(/export function createRankedRun\(\{ board, stage, hintEl, quiet = false \} = \{\}\)/.test(run) && /if \(!quiet\) stage\.parentNode\.insertBefore\(panel, stage\);/.test(run) && /&& !spec\.hour && !quiet\) \{/.test(run) && /function adopt\(t, txt\) \{ ticket = t; text = txt; \}/.test(run),
    "the ranked run's card, quiet: no panel, and the next button keeps its words");
  chk(squash(competePart("ranked-tests-on-the-main-page")).includes(GUIDE), "the guide's Ranked tests on the main page says it");
  /* Runs post themselves (23 November 2026). */
  const body = run.slice(run.indexOf("function decorateResults("), run.indexOf("/* The period a verdict speaks of"));
  chk(!/tt-ranked-submit|>Submit</.test(run) && /^  function decorateResults\(/m.test(run) && !/await/.test(body),
    "the ranked card has no Submit, and is drawn without waiting on the network");
  chk(/post\(\{ ticket: ticket\.ticket, log: check\.log, claimed: check\.claimed, board, layout: r && r\.layout \}, say\)/.test(body) && /if \(!check \|\| !check\.ok \|\| ticket\.posting === false\) return;/.test(body),
    "a run the service would take is posted at once, and only such a run, while posting is on");
  /* Post my runs to the boards (24 November 2026; lb/posting.js): off,
     no ticket is asked for a qualifying run, and a ranked run's card
     says it was not posted, with the switch's link. */
  chk(/if \(!board \|\| !handle \|\| !postingOn\(userId\)\) return null;/.test(q) && /held\(board\) \|\| !postingOn\(userId\)\) return;/.test(q),
    "with posting off, a qualifying run asks no ticket and types the page's own words");
  chk(/ticket\.posting === false\) \{[\s\S]{0,500}offHtml\(htmlEscape\)/.test(body), "with posting off, the ranked card says so in one line, and sends nothing");
  chk(/^const posts = new Map\(\);$/m.test(run) && /if \(posts\.has\(body\.ticket\)\) \{\s*const was = posts\.get\(body\.ticket\);[\s\S]{0,120}return was\.go;/.test(run) && /posts\.set\(body\.ticket, sent\);/.test(run),
    "a ticket is sent once: a card drawn again reads the answer it had");
  chk(/navigator\.onLine === false/.test(run) && /window\.addEventListener\("online", resolve, \{ once: true \}\)/.test(run) && /Not posted yet: there is no connection\. It posts when the connection returns\./.test(run) && /notPosted\(WHY\.offline\)/.test(run),
    "offline, it waits for the connection and says so; online and unanswered, it says it was not posted");
  chk(squash(competePart("ranked-tests-on-the-main-page")).includes(POSTS), "the guide says a qualifying run posts itself");
  const entry = read("src/changelog/release-87.md");
  chk(/^release: 87$/m.test(entry) && /^order: 101$/m.test(entry) && /^accounts: true$/m.test(entry), "87's entry on What's new is about accounts, order 101");
  chk(/^## Release 87: A qualifying run is offered to its board/m.test(read("CHANGELOG.md")), "CHANGELOG.md has its entry");
  const rec = read("plans/boards.md");
  const at = rec.indexOf("## Release 87, a qualifying run is offered to its board"), owner = rec.indexOf("## The owner's answers of 16 November 2026");
  chk(at > 0 && owner > at, "the record in plans/boards.md, before the owner's answers of 16 November");
}

console.log("\n## E. No time limit remains");
{
  const routes = read("workers/api/src/lb/routes.ts");
  chk(!/accountAgeOk|MIN_ACCOUNT_AGE_MS|account_too_new|assertReady|readiness|waitOf|ninety/.test(routes), "the account service's leaderboards ask no account age and no 90 minutes, at the ticket or at submit");
  chk(!existsSync(join(ROOT, "workers/api/src/lb/ninety.ts")) && !existsSync(join(ROOT, "src/assets/js/engine/ninety.js")), "the 90 minutes' code is gone from the service and the site");
  chk(!/\/lb\/ready|ninety/.test(read("workers/api/src/index.ts")), "GET /lb/ready is gone");
  chk(!/lb_ready|"ninety"/.test(read("workers/api/src/lb/time-skill.ts")), "Time typed asks only for an entry on a board");
  /* The table the 90 minutes kept stays, unread: the account service
     deploys itself from main with its migrations, and a drop could land
     before the new Worker, while the old one still reads it. */
  chk(!/lb_ready/.test(read("workers/api/src/lb/routes.ts")), "nothing at the ticket or submit reads the mark the 90 minutes kept");
  const site = ["src/assets/js/lb/boards.js", "src/assets/js/lb/quote-board.js", "src/assets/js/net/lb-api.js", "src/assets/js/pages/ranked-run.js", "src/assets/js/pages/ranked-boot.js",
    "src/assets/js/pages/leaderboards-boot.js", "src/assets/js/pages/leaderboards-time-skill.js", "src/assets/js/pages/qualifying-run.js", "src/ranked.njk"];
  const left = site.filter((f) => /ninety|not_ninety|getReady|account_too_new|TOO_NEW_MS|90 minutes/.test(read(f)));
  chk(!left.length, "the site's leaderboards say nothing of a time limit", left.join(", "));
  const words = squash(competeGuide() + read("src/privacy.md"));
  chk(!/90 minutes|a day old before it can play|account at least a day old, the button/.test(words) && words.includes("Your first ranked run can go on a board, however new your account is."),
    "neither the guide nor the privacy page names one, and the guide says the first run can go on a board");
}

/* ================================================================ build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
let API = null;
if (!built) {
  console.log("\n(no _site: the build checks C and the browser checks D are skipped)");
} else {
  const site = (p) => (p === "changelog/index.html" ? whatsNew(SITE) : existsSync(join(SITE, p)) ? readFileSync(join(SITE, p), "utf8") : "");
  API = apiOf(site("index.html"));
  console.log(`\n## C. The build, with accounts ${API ? "on" : "off"}`);
  const plain = (p) => squash(site(p).replace(/<[^>]+>/g, " ").replace(/&#39;|&#x27;|&rsquo;|’/g, "'"));
  const words = /You do not have to start from here|A test with a board's settings is offered for it/;
  if (!API) {
    const found = [GUIDE_ALL_FILE, "changelog/index.html"].filter((p) => words.test(plain(p)));
    chk(!found.length, "not a word of it in the guide or What's new", found.join(", "));
  } else {
    chk(plain(GUIDE_ALL_FILE).includes(GUIDE), "the guide says it");
    chk(plain("changelog/index.html").includes("A test with a board's settings is offered for it"), "What's new has release 87");
    chk(plain(GUIDE_ALL_FILE).includes(POSTS) && !/90 minutes|a day old before it can play/.test(plain(GUIDE_ALL_FILE)), "the guide says it posts itself, and names no time limit");
    chk(plain("changelog/index.html").includes("A run that can go on a leaderboard now posts itself when it ends"), "What's new says runs post themselves");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## D. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
  const json = (r, status, body) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  const SEED = 4242;
  const ticketFor = (board, seed) => {
    const now = Date.now();
    return { ticket: `t-${seed}.sig`, seed, board, period: "all", issuedAt: new Date(now).toISOString(), expiresAt: new Date(now + boardSpec(board).ttlMin * 60000).toISOString() };
  };

  /* signedIn: a session is cached; ticketDelay: ms before a ticket is
     answered. Every request to the service is listed in `asked`. */
  async function open(path, { signedIn = true, ticketDelay = 0, seed = SEED } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    const bodies = [];
    let seeds = seed;
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      asked.push(`${req.method()} ${u.pathname}`);
      if (u.pathname === "/auth/me") return signedIn ? json(r, 200, { user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) : json(r, 401, { error: "unauthenticated" });
      if (u.pathname === "/lb/ticket") {
        const body = JSON.parse(req.postData() || "{}");
        const t = ticketFor(body.board, seeds++);
        if (ticketDelay) await new Promise((res) => setTimeout(res, ticketDelay));
        return json(r, 200, t).catch(() => {});
      }
      if (u.pathname === "/lb/submit") {
        const body = JSON.parse(req.postData() || "{}");
        bodies.push(body);
        const best = { wpm: body.claimed && body.claimed.wpm, raw: body.claimed && body.claimed.raw, acc: body.claimed && body.claimed.acc };
        return json(r, 200, { accepted: true, rank: 1, best, improved: true, computed: best, board: body.board, period: "all", windows: [{ window: "week", period: periodOf("week", Date.now()), rank: 1, best, improved: true }] });
      }
      return json(r, 404, { error: "not_found", message: "No such endpoint." });
    });
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    if (signedIn) await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p, asked, bodies };
  }
  const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.host && window.__tt.host.dataset.state === "ready", null, { timeout: 15000 }).catch(() => {});
  const targetOf = (p) => p.evaluate(() => String(window.__tt && window.__tt.target));
  async function restart(p) {
    const before = await p.evaluate(() => window.__tt);
    await p.evaluate(() => window.ttRestart && window.ttRestart());
    await p.waitForFunction(() => window.__tt && window.__tt.host.dataset.state === "ready", null, { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(300);
    return before;
  }
  /* Type the text on screen at a human pace until the card shows. */
  async function typeRun(p, text) {
    const rnd = mulberry32(11);
    for (const ch of Array.from(text)) {
      if (await p.evaluate(() => document.getElementById("tt-stage") && document.getElementById("tt-stage").dataset.state === "done").catch(() => true)) break;
      await p.keyboard.type(ch);
      await p.waitForTimeout(90 + Math.floor(rnd() * 100));
    }
    await p.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden; }, null, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(1200);
  }
  const ticketsAsked = (asked) => asked.filter((x) => x === "POST /lb/ticket").length;

  {
    const { ctx, p, asked, bodies } = await open("/?mode=time&duration=15");
    await ready(p);
    await p.waitForFunction(() => { try { return !!JSON.parse(localStorage.getItem("gt:qualifying-tickets") || "null"); } catch { return false; } }, null, { timeout: 10000 }).catch(() => {});
    const first = await targetOf(p);
    const text = rankedText("time-15", SEED);
    chk(first !== text && ticketsAsked(asked) === 1, "the home page's first 15-second test is its own, and one ticket is asked for, for time-15", `${ticketsAsked(asked)} ${asked.join(", ")}`);
    await p.waitForTimeout(500);
    chk(ticketsAsked(asked) === 1, "and not another while it waits");
    await restart(p);
    const second = await targetOf(p);
    chk(second.startsWith(text), "the next 15-second test types the ticket's text, drawn from its seed", second.slice(0, 60));
    chk(!(await p.evaluate(() => document.body.classList.contains("is-ranked") || !!document.getElementById("tt-ranked") || !!document.getElementById("tt-ranked-caption"))), "and nothing on the page says so");
    await typeRun(p, text);
    const card = await p.evaluate(() => ({
      setup: ((document.getElementById("tt-setup-line") || {}).textContent || "").trim(),
      verdict: ((document.getElementById("tt-ranked-verdict") || {}).textContent || "").trim(),
      submit: !!document.getElementById("tt-ranked-submit"),
      next: ((document.querySelector(".results__actions .results__btn-label") || {}).textContent || ""),
      labels: [...document.querySelectorAll(".results__actions .results__btn-label")].map((x) => x.textContent.trim()),
    }));
    chk(!card.submit && /^Ranked · /.test(card.setup), "its card is a ranked run's card, with no Submit", JSON.stringify(card));
    chk(!card.labels.includes("Another ranked run") && card.labels.includes("See the board"), "its next button keeps its own words, and See the board is there", card.labels.join(", "));
    await p.waitForFunction(() => { const v = document.getElementById("tt-ranked-verdict"); return v && v.dataset.state === "posted"; }, null, { timeout: 10000 }).catch(() => {});
    const after = await p.evaluate(() => ({ state: (document.getElementById("tt-ranked-verdict") || { dataset: {} }).dataset.state, text: ((document.getElementById("tt-ranked-verdict") || {}).textContent || "").trim() }));
    chk(bodies.length === 1 && bodies[0].board === "time-15" && bodies[0].ticket === `t-${SEED}.sig` && bodies[0].prefs === 0 && typeof bodies[0].log === "string" && after.state === "posted",
      "the run posts itself on its ticket, with no press", JSON.stringify({ n: bodies.length, b: bodies[0] && bodies[0].board, t: bodies[0] && bodies[0].ticket, after }));
    chk(after.text === "1st this week. Verified on the 15-second board.", "the card says where it went, quietly, after Verified (rating P3)", after.text);
    await p.waitForTimeout(800);
    chk(bodies.length === 1, "and it is posted once");
    chk(ticketsAsked(asked) === 2, "a ticket was asked for the next test once this one's text was drawn, and no more", ticketsAsked(asked));

    /* Offline: the next run waits, says so, and posts when the
       connection returns. */
    await restart(p);
    const text2 = rankedText("time-15", SEED + 1);
    chk((await targetOf(p)).startsWith(text2), "the next qualifying test types the next ticket's text");
    await ctx.setOffline(true);
    await typeRun(p, text2);
    const waiting = await p.evaluate(() => { const v = document.getElementById("tt-ranked-verdict"); return { state: v && v.dataset.state, text: v ? v.textContent.trim() : "" }; });
    chk(waiting.state === "waiting" && waiting.text === "Not posted yet: there is no connection. It posts when the connection returns." && bodies.length === 1,
      "offline, the card says it is not posted yet, and nothing is sent", JSON.stringify({ waiting, n: bodies.length }));
    await ctx.setOffline(false);
    await p.waitForFunction(() => { const v = document.getElementById("tt-ranked-verdict"); return v && v.dataset.state === "posted"; }, null, { timeout: 10000 }).catch(() => {});
    const back = await p.evaluate(() => (document.getElementById("tt-ranked-verdict") || { dataset: {} }).dataset.state);
    chk(back === "posted" && bodies.length === 2 && bodies[1].ticket === `t-${SEED + 1}.sig`, "when the connection returns, it posts, once", JSON.stringify({ back, n: bodies.length }));
    await ctx.close();
  }
  /* A slip, before the boards line up at each space (January 1, 2027):
     the page scores the run by one rule and the board by another, and
     the card says so (lb/boards.js, ruleNote). One letter too many, at
     the first word's end after `after` ms. */
  for (const [board, path, after, posts] of [["time-15", "/?mode=time&duration=15", 2000, false], ["time-60", "/?mode=time&duration=60", 58200, true]]) {
    const { ctx, p, bodies } = await open(path);
    await ready(p);
    await p.waitForFunction(() => { try { return !!JSON.parse(localStorage.getItem("gt:qualifying-tickets") || "null"); } catch { return false; } }, null, { timeout: 10000 }).catch(() => {});
    await restart(p);
    const text = rankedText(board, SEED);
    chk((await targetOf(p)).startsWith(text), `${board}, with a slip: the ticket's text`);
    let slipped = false;
    const t0 = Date.now(), rnd = mulberry32(12);
    for (const ch of Array.from(text)) {
      if (await p.evaluate(() => document.getElementById("tt-stage").dataset.state === "done").catch(() => true)) break;
      if (!slipped && ch === " " && Date.now() - t0 > after) { slipped = true; await p.keyboard.type("e"); await p.waitForTimeout(110); }
      await p.keyboard.type(ch);
      await p.waitForTimeout(80 + Math.floor(rnd() * 80));
    }
    await p.waitForSelector("#tt-ranked-result", { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(2500);
    const card = await p.evaluate(() => {
      const t = (q) => ((document.querySelector(q) || {}).textContent || "").trim(), box = document.getElementById("tt-ranked-result");
      return { verdict: t("#tt-ranked-verdict"), rule: t(".ranked-result__rule"), wide: box ? box.scrollWidth > box.clientWidth + 1 : null };
    });
    if (posts) chk(slipped && bodies.length === 1 && card.rule.startsWith(`The board reads this run as ${bodies[0].claimed.wpm.toFixed(2)} wpm at `) && card.rule.endsWith("Until January 1, 2027, it compares each key with the text one place at a time.") && !card.wide,
      "a slip near the end: the run is posted, and the card gives the board's own figures and why they differ", JSON.stringify({ card, claimed: bodies[0] && bodies[0].claimed }));
    else chk(slipped && !bodies.length && card.verdict === "Not posted. Until January 1, 2027, the boards compare each key with the text one place at a time, and a slip put this run's later keys out of place." && !card.wide,
      "a slip near the start: the run is not posted, and the card says why", JSON.stringify({ card, n: bodies.length }));
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open("/?mode=words&words=10", { ticketDelay: 30000 });
    await ready(p);
    await p.waitForFunction(() => window.__ttAsked, null, { timeout: 1500 }).catch(() => {});
    chk(ticketsAsked(asked) === 1, "a slow ticket: it is asked for", asked.join(", "));
    await restart(p);
    const text = await targetOf(p);
    chk(text !== rankedText("words-10", SEED) && text.split(" ").length === 10, "the next test does not wait for it: the page's own 10 words", text);
    await typeRun(p, text);
    const card = await p.evaluate(() => ({ shown: !document.getElementById("tt-results").hidden, ranked: !!document.getElementById("tt-ranked-result") }));
    chk(card.shown && !card.ranked && !asked.includes("POST /lb/submit"), "an ordinary run: its card says nothing of a board", JSON.stringify(card));
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open("/?mode=words&words=10", { signedIn: false });
    await ready(p);
    await p.waitForTimeout(1500);
    await restart(p);
    const text = await targetOf(p);
    await typeRun(p, text);
    const card = await p.evaluate(() => ({ shown: !document.getElementById("tt-results").hidden, ranked: !!document.getElementById("tt-ranked-result") }));
    /* The spread of a board (the percentile line, release 39) is a public read, asked signed out too. */
    chk(card.shown && !card.ranked && !asked.some((x) => x === "POST /lb/ticket" || x === "POST /lb/submit" || x === "GET /lb/mine"), "signed out: no ticket asked, and nothing said", `${JSON.stringify(card)} ${asked.join(", ")}`);
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; C holds that there is nothing to see)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks D are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
