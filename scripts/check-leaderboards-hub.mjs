#!/usr/bin/env node
/* check-leaderboards-hub: release 81, the leaderboards hub (plans/boards.md,
   "Release 81, the leaderboards hub"; src/leaderboards.njk,
   pages/leaderboards-hub.js, lb/boards.js HUB_GROUPS, the Worker's
   src/lb/hub.ts). The account service's side (each board's leader,
   count and your place in its period, blocks, the cache) is tested in
   workers/api/test/lb-hub.test.ts; a board itself in check-leaderboards.

   Node, always:
     A. The groups: every board's test in exactly one of six groups,
        named plainly, in every language a board of that language; the
        sixth, Time and skill, holds the two boards of release 88
        (check-time-skill-boards holds the rest of them).
     B. The account service: one route above /lb/:board, public and
        cached signed out and private signed in, limited as a board is,
        the people you blocked passed over, and a leader that is a place,
        a handle and a speed, nothing else.
     C. The site's source: the two views and their back links, the rows
        with room held for their figures, the one request, the language,
        and the words of the guide, the privacy page and What's new.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: no page, and no link to one. Accounts on: every
        row, each a link to its board.
   Browser (BASE_URL, accounts on; the service is answered by the gate):
     E. Signed out: one request, without credentials, and every row
        filled from it without moving; an empty board says so; 44 px
        rows, no sideways scroll, nothing cut short; two columns on a
        computer. Signed in, your best place this week first and large. The language: chosen, remembered, and before any
        choice the word list setting's. Signed in: your place. An older
        service: the names, and nothing said. A press: the board, with
        All leaderboards as its first link and Filters working. An old
        address opens its board.
   R and F (release 93): the reset lines, worked out in node and ticking
   in a browser, still for screen readers and under reduced motion too.
   HUB_SHOTS=<dir> also saves the hub at 390 and 1440 px, light and dark.

   Usage: node scripts/check-leaderboards-hub.mjs
          BASE_URL=http://localhost:8765 node scripts/check-leaderboards-hub.mjs */

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { TESTS, BOARDS, RANKED_LANGS, boardFor, testHasLanguages } from "../src/assets/js/engine/ranked.js";
import { HUB_GROUPS, hubName, noRunsText, hubBoardFor } from "../src/assets/js/lb/boards.js";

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

const GROUP_TITLES = ["Today, this week, and this year", "Timed", "Words", "Quotes", "Code", "Time and skill"];
/* The game boards (plans/boards.md, "Game boards"): a seventh group, of
   one row for each game, filled by a request of its own (GET /lb/games/hub). */
/* The endless runs' boards (plans/boards.md, "Endless runs"): an eighth
   group, a row for each group of runs, filled by a request of its own
   (GET /lb/sequences/hub). */
const PAGE_TITLES = [...GROUP_TITLES, "Games", "Endless runs"];
const TEST_IDS = Object.keys(TESTS);
/* Release 88: two rows that are not a test's board. */
const EXTRA = ["time-typed", "skill"];
const HUB_TESTS = HUB_GROUPS.flatMap(([, , list]) => list);
const HUB_SPEED = HUB_TESTS.filter((t) => !EXTRA.includes(t));
const GUIDE = "page opens on every board at once, in eight groups: Today, this week, and this year (the Daily, the Weekly challenge, and the text of the year), Timed, Words, Quotes, Code, Time and skill (see [Time typed and skill](#time-typed-and-skill)), Games (see [Game boards](#game-boards)), and Endless runs (see [Endless runs](#endless-runs)). Each row shows the board's leader, how many people are on it, and, signed in, your place: this week's, or today's for the Daily, this year's for the text of the year, and as it stands for Skill. Language, at the top, chooses the language of the boards that have one, and the page remembers it on this device. A board nobody has typed yet says so. Press a row to open its board, and All leaderboards to come back.";
const PRIVACY = "Opening the leaderboards page asks the account service for the boards on screen: on the first page, each board's leader and how many are on it; on a board, its entries.";
const NOTE = "Each board shows this week, the Daily today, the text of the year this year, and Skill as it stands.";
const ENGLISH = "Quotes, the weekly challenge, the text of the year, and code are in English, and Time typed counts every language.";

console.log("\n## A. The groups");
{
  chk(JSON.stringify(HUB_GROUPS.map((g) => g[1])) === JSON.stringify(GROUP_TITLES), "six groups: Today, this week, and this year; Timed; Words; Quotes; Code; Time and skill", HUB_GROUPS.map((g) => g[1]).join(" | "));
  chk(JSON.stringify(HUB_GROUPS[5][2]) === JSON.stringify(EXTRA) && hubName("time-typed") === "Time typed" && hubName("skill") === "Skill", "the sixth group: Time typed and Skill");
  const twice = HUB_TESTS.filter((t, i) => HUB_TESTS.indexOf(t) !== i);
  const missing = TEST_IDS.filter((t) => !HUB_SPEED.includes(t));
  const extra = HUB_SPEED.filter((t) => !TEST_IDS.includes(t));
  chk(!twice.length && !missing.length && !extra.length && HUB_SPEED.length === TEST_IDS.length, `every board's test is in exactly one group (${TEST_IDS.length})`, JSON.stringify({ twice, missing, extra }));
  chk(HUB_GROUPS[0][2].join() === "daily,weekly,year" && HUB_GROUPS[1][2].at(-1) === "time-60-pn" && HUB_GROUPS[4][2].every((t) => /^code-/.test(t)), "the shared texts first; punctuation and numbers with the timed tests; one board for each code list");
  const names = HUB_TESTS.map(hubName);
  chk(names.every((n) => n && !/…|\.\.\.|^(time|words|quote|code)-/.test(n)) && new Set(names).size === names.length, "each board has a plain name of its own", names.filter((n) => !n || /…/.test(n)).join(" | "));
  chk(hubName("time-15") === "15 seconds" && hubName("daily") === "Daily 50 words" && hubName("code-py") === "Python" && hubName("time-60-pn") === "60 seconds with punctuation and numbers" && hubName("quote-long") === "Long quote", "names as a person reads them: 15 seconds, Daily 50 words, Python");
  chk(noRunsText("time-15") === "No runs yet this week. Be the first." && noRunsText("daily") === "No runs yet today. Be the first." && noRunsText("year") === "No runs yet this year. Be the first." && noRunsText("weekly") === "No runs yet this week. Be the first.",
    "an empty board says so, by the period it opens on, and invites a run");
  chk(noRunsText("time-typed") === "No time typed yet this week. Be the first." && noRunsText("skill") === "Nobody is on this board yet.", "Time typed and Skill say so in their own words");
  let ok = true;
  for (const lang of ["en", ...RANKED_LANGS]) {
    if (hubBoardFor("time-typed", lang) !== "time-typed" || hubBoardFor("skill", lang) !== (lang === "en" ? "skill" : `skill-${lang}`)) ok = false;
    for (const t of HUB_SPEED) {
      const b = boardFor(t, lang);
      if (!BOARDS[b] || (testHasLanguages(t) && lang !== "en" ? b !== `${t}-${lang}` : b !== t)) ok = false;
    }
  }
  chk(ok, `in each of ${RANKED_LANGS.length + 1} languages every row is a board that exists: the language's own, or the English one where a test has no languages`);
}

console.log("\n## R. When the boards reset (release 93)");
{
  const C = await import("../src/assets/js/lb/countdown.js");
  chk(C.leftText(4 * 3600e3 + 12 * 60e3 + 9e3) === "4 h 12 min 09 s" && C.leftText(3 * 864e5 + 4 * 3600e3 + 5 * 60e3 + 9e3) === "3 days 4 h 05 min 09 s"
    && C.leftText(864e5) === "1 day 0 h 00 min 00 s" && C.leftText(12 * 60e3 + 9e3) === "12 min 09 s" && C.leftText(9e3) === "9 s" && C.leftText(8.2e3) === "9 s" && C.leftText(0) === "",
    "the time left, to the second, in plain units", [C.leftText(4 * 3600e3 + 12 * 60e3 + 9e3), C.leftText(9e3)].join(" | "));
  chk(C.clockText(4 * 3600e3 + 12 * 60e3 + 9e3) === "4:12:09" && C.clockText(864e5 + 8 * 3600e3 + 7 * 60e3 + 9e3) === "1d 08:07:09" && C.clockText(65e3) === "1:05" && C.clockText(0) === "",
    "the compact clock (release 104): 4:12:09, 1d 08:07:09, 1:05");
  chk(C.resetSecondsText(65e3) === "Resets in 1:05" && C.resetSecondsText(-1) === "", "a board's line: \"Resets in 1:05\"");
  const mon = Date.parse("2026-11-23T00:00:00Z");
  chk(C.nextReset("week", Date.parse("2026-11-21T10:00:00Z")) === mon && C.nextReset("day", Date.parse("2026-11-21T10:00:00Z")) === Date.parse("2026-11-22T00:00:00Z"),
    "the weekly boards reset on Monday at 00:00 UTC, the Daily each day at 00:00 UTC");
  chk(/^at \d{1,2}:\d{2} [AP]M your time$/.test(C.whenText(mon, mon - 3600e3)) && /^on [A-Z][a-z]+day at \d{1,2}:\d{2} [AP]M your time$/.test(C.whenText(mon, mon - 2 * 864e5))
    && /^on [A-Z][a-z]+ \d{1,2} at /.test(C.whenText(mon, mon - 30 * 864e5)), "the reset in the reader's own time: the hour, the weekday within a week, else the date");
  const lines = C.hubLines(Date.parse("2026-11-21T10:00:00Z"));
  const [dl, wk] = lines;
  chk(lines.length === 2 && dl.id === "day" && wk.id === "week" && dl.clock === "14:00:00" && wk.clock === "1d 14:00:00"
    && /^At .+ your time$/.test(dl.when) && /^On [A-Z][a-z]+day at .+ your time$/.test(wk.when)
    && /^The Daily resets at .+ your time\.$/.test(dl.said) && /^This week's boards reset on [A-Z][a-z]+day at .+ your time\.$/.test(wk.said),
    "two tiles on the hub, the Daily then the weekly boards: a clock, when, and a still sentence for screen readers (release 104)", JSON.stringify(lines));
}

console.log("\n## B. The account service");
{
  const idx = read("workers/api/src/index.ts");
  const hubAt = idx.indexOf('pathname === "/lb/hub"'), boardAt = idx.indexOf('match(pathname, "/lb/:board")');
  chk(hubAt > 0 && boardAt > hubAt && /m === "GET" && pathname === "\/lb\/hub"\) return lbHub\.hub\(request, env, ctx\)/.test(idx), "GET /lb/hub is a fixed path, above /lb/:board");
  const hub = read("workers/api/src/lb/hub.ts");
  chk(/boardHeaders\(!!session\)/.test(hub) && /if \(session\) await limitUser\(env, session\.user\.id\); else await limitClient\(env, request\);/.test(hub), "kept a minute by the browser that asked signed out (release 89), private signed in, limited as a board is");
  chk(/SELECT blocked_id FROM blocks WHERE user_id = \?1/.test(hub) && /FROM placed WHERE hid = 0/.test(hub), "the people you blocked are passed over for the leader, the count still counts them");
  chk(/leader: l \? \{ rank: l\.place, handle: l\.handle, wpm: l\.wpm, acc: l\.acc, runMs: l\.run_ms \} : null/.test(hub) && /e\.acc, e\.ms AS run_ms/.test(hub) && /me: m \? \{ rank: m\.place, wpm: m\.wpm \} : null/.test(hub), "a leader is a place, a handle, a speed, and the run's accuracy and time; your own is a place and a speed");
  chk(/ROW_NUMBER\(\) OVER \(PARTITION BY e\.board, e\.period ORDER BY e\.wpm DESC, e\.at ASC\)/.test(hub) && /COUNT\(\*\) OVER \(PARTITION BY e\.board, e\.period\)/.test(hub) && (hub.match(/env\.DB\.prepare\(/g) || []).length === 1, "one statement: each board's rows numbered as a place is counted, and counted");
  chk(/await timeSkillHub\(env, me, lang, nowMs, !!session\)/.test(hub) && /boards: \[\.\.\.out, \.\.\.extra\]/.test(hub), "Time typed and Skill follow the speed boards, from lb/time-skill.ts");
  chk(/openPeriod\(b, nowMs\)/.test(hub) && /if \(open\.get\(r\.board\) !== r\.period\) continue;/.test(hub), "each board in the period it opens on");
  chk(/"bad_lang"/.test(hub) && existsSync(join(ROOT, "workers/api/test/lb-hub.test.ts")), "a language with no boards is refused, and the Worker's tests are there");
}

console.log("\n## C. The site's source");
{
  const page = read("src/leaderboards.njk");
  chk(/id="lb" data-view="hub"/.test(page) && /new URLSearchParams\(location\.search\)\.has\("board"\)\) document\.getElementById\("lb"\)\.dataset\.view = "board"/.test(page), "the view is chosen before anything is drawn: a board when the address names one");
  chk(/class="page-title__back lb__back lb__back--hub" href="\/menu\/compete\/"/.test(page) && /class="page-title__back lb__back lb__back--board" id="lb-all" href="\/leaderboards\/">\{% inlineSvg "chevron-left" %\}<span>All leaderboards<\/span>/.test(page),
    "the hub goes back to Compete, a board to All leaderboards");
  chk(/data-hub-lead><span class="lb-hub__ph" aria-hidden="true"><\/span>/.test(page) && /data-hub-count><span class="lb-hub__ph lb-hub__ph--short" aria-hidden="true"><\/span>/.test(page), "each row holds the room of its figures from the start");
  chk(page.includes(NOTE) && page.includes(ENGLISH) && /<span class="glist__label">Language<\/span>/.test(page), "one Language control, and the footnote");
  const icons = [...page.matchAll(/inlineSvg "([^"]+)"/g)].map((m) => m[1]);
  const lucide = new Set(["chevron-left", "chevron-right", "info", "sliders-horizontal", "pin", "ellipsis", "x", "check", "play", "flag"]);
  chk(icons.every((i) => lucide.has(i)), "Lucide icons only", icons.filter((i) => !lucide.has(i)).join(", "));
  const css = read("src/assets/css/partials/pages/leaderboards.css");
  const hubCss = css.slice(css.indexOf("── The hub"), css.indexOf("/* A row's sheet. */"));
  chk(hubCss.length > 100 && !/text-overflow|line-clamp/.test(hubCss), "nothing on the hub is cut short with an ellipsis");
  const boot = read("src/assets/js/pages/leaderboards-boot.js");
  chk(/else if \(params\.has\("board"\)\) boot\(\);\s*else import\("\.\/leaderboards-hub\.js"\);/.test(boot) && /if \(TIME_SKILL_RE\.test\(params\.get\("board"\) \|\| ""\)\) import\("\.\/leaderboards-time-skill\.js"\);/.test(boot), "an address with a board is a board, as before (Time typed and Skill by their own script); without one, the hub");
  const js = read("src/assets/js/pages/leaderboards-hub.js");
  chk(/lb\.getHub\(lang, \{ anonymous: !signedIn\(\) \}\)/.test(js) && (js.match(/getHub\(/g) || []).length === 1 && !/getBoard\(/.test(js), "one request for every figure, without credentials signed out");
  chk(/localStorage\.setItem\(LANG_KEY, lang\)/.test(js) && /const LANG_KEY = "tt:lb-lang";/.test(js) && /p\.settings\.language/.test(js), "the language is remembered on this device, shared with Filters, and starts from the word list setting");
  chk(/err\.status === 404 \|\| err\.code === "no_board"\)\) return;/.test(js), "an older service: the names, and nothing said");
  chk(/apiFetch\(`\/lb\/hub\?lang=\$\{enc\(lang \|\| "en"\)\}`/.test(read("src/assets/js/net/lb-api.js")), "the request goes through the one door to the account service");
  chk(squash(read("src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md")).includes(GUIDE), "the guide says what the hub shows");
  chk(squash(read("src/privacy.md")).includes(PRIVACY), "the privacy page says what the first page asks for");
  const entry = read("src/changelog/release-81.md");
  chk(/^release: 81$/m.test(entry) && /^order: 95$/m.test(entry) && /^accounts: true$/m.test(entry) && /^labels: \[compete\]$/m.test(entry), "81's entry on What's new is about accounts, order 95");
  chk(/^description: "Every leaderboard on one page:/m.test(page), "the page's description says what it is");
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
  console.log("\n(no _site: the build checks D and the browser checks E are skipped)");
} else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## D. The build, with accounts ${API ? "on" : "off"}`);
  const file = join(SITE, "leaderboards", "index.html");
  if (!API) {
    chk(!existsSync(file), "no leaderboards page");
    chk(!/href=["']?\/leaderboards\//.test(site("index.html")) && !/All leaderboards/.test(site("guide/index.html")), "no link to it, and the guide says nothing of the hub");
  } else {
    chk(existsSync(file), "the page is built");
    const html = existsSync(file) ? site("leaderboards/index.html") : "";
    const rows = [...html.matchAll(/href="?\/leaderboards\/\?board=([a-z0-9-]+)"?[^>]*data-hub-test="?([a-z0-9-]+)/g)].map((m) => [m[1], m[2]]);
    chk(rows.length === HUB_TESTS.length && rows.every(([b, t], i) => b === t && t === HUB_TESTS[i]), `every row is drawn, in order, each a link to its board (${rows.length})`, rows.slice(0, 3).join(" "));
    chk(GROUP_TITLES.every((t) => html.includes(`>${t.replace(/,/g, ",")}</h2>`)), "with its group's title");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## E. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
  const HANDLES = ["BraveFinch", "CalmHeron", "SwiftWren", "KeenLynx", "BoldMarten", "QuietOtter"];
  const now = Date.now();
  /* The stand-in's answer: every board of the language; a few empty, so
     an empty board shows; signed in, a place on the 15-second board. */
  const EMPTY = new Set(["time-600", "words-500", "daily", "year", "code-lua", "quote-long"]);
  function hubAnswer(lang, signedIn) {
    const boards = TEST_IDS.map((t, i) => {
      const board = boardFor(t, lang);
      const total = EMPTY.has(t) ? 0 : t === "time-15" ? 12 : (i * 7) % 40 + 1;
      return {
        board, period: "2026-W47", total,
        leader: total ? { rank: 1, handle: HANDLES[i % HANDLES.length], wpm: 80 + ((i * 13) % 70) + 0.4, acc: 96.47, runMs: 38240 } : null,
        ...(signedIn ? { me: t === "time-15" ? { rank: 3, wpm: 88.2 } : null } : {}),
      };
    });
    boards.push(
      { board: "time-typed", period: "2026-W47", total: 9, leader: { rank: 1, handle: "SwiftWren", ms: 4 * 3600_000 + 12 * 60_000 }, ...(signedIn ? { me: { rank: 4, ms: 600_000 } } : {}) },
      { board: lang === "en" ? "skill" : `skill-${lang}`, period: "now", total: 0, leader: null, ...(signedIn ? { me: null } : {}) },
    );
    return { lang, now: new Date(now).toISOString(), version: 1, boards };
  }
  const BOARD15 = { board: "time-15", period: "2026-W47", layout: null, entries: [{ rank: 1, handle: "BraveFinch", wpm: 120.4, raw: 125, acc: 98, consistency: 80, ms: 15000, at: new Date(now).toISOString(), layout: "qwerty", public: false, pic: null, proof: null }], total: 1, now: new Date(now).toISOString(), resetsAt: new Date(now + 3 * 864e5).toISOString(), first: "2026-W47", near: false, version: 2 };

  /* hub: "ok" | "old" | "down"; hold: a promise the hub's answer waits on. */
  async function open({ width = 390, scheme = "light", signedIn = false, hub = "ok", hold = null, path = "/leaderboards/", setup = null } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block", colorScheme: scheme });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      if (u.pathname === "/auth/me") {
        return signedIn
          ? r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) })
          : r.fulfill({ status: 401, contentType: "application/json", headers: cors, body: '{"error":"unauthenticated"}' });
      }
      asked.push({ path: u.pathname + u.search, cookie: (await req.allHeaders()).cookie || "" });
      if (u.pathname === "/lb/hub") {
        if (hold) await hold;
        if (hub === "down") return r.abort("connectionrefused");
        if (hub === "old") return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"no_board","message":"No such board."}' });
        return r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(hubAnswer(u.searchParams.get("lang") || "en", signedIn)) });
      }
      if (u.pathname.startsWith("/lb/")) {
        const id = u.pathname.slice(4);
        return r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ ...BOARD15, board: id }) });
      }
      return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"not_found"}' });
    });
    if (signedIn || setup) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      if (signedIn) await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
      if (setup) await setup(p);
    }
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p, asked };
  }
  const filled = (p) => p.waitForFunction(() => !document.querySelector("#lb-hub .lb-hub__ph"), null, { timeout: 10000 }).catch(() => {});
  const rowOf = (p, test) => p.evaluate((t) => {
    const a = document.querySelector(`[data-hub-test="${t}"]`);
    if (!a) return null;
    const q = (s) => a.querySelector(s);
    return {
      href: a.getAttribute("href"), name: q(".lb-hub__name").textContent.trim(),
      lead: q("[data-hub-lead]").hidden ? null : q("[data-hub-lead]").textContent.replace(/\s+/g, " ").trim(),
      count: q("[data-hub-figs]").hidden ? null : q("[data-hub-count]").textContent.trim(), me: q("[data-hub-me]").textContent.trim(),
      h: a.getBoundingClientRect().height,
      /* The run's line sits under the codename, and no figure in it is
         broken across lines (the owner, 24 November 2026). */
      runOwn: (() => { const r = q(".lb-hub__run"), w = q(".lb-hub__who"); return !!r && !!w && r.getBoundingClientRect().top >= w.getBoundingClientRect().bottom - 1; })(),
      whole: [...a.querySelectorAll(".lb-hub__speed")].every((x) => x.getClientRects().length === 1),
      oneLine: (() => { const r = q(".lb-hub__run"); if (!r) return true; const lh = parseFloat(getComputedStyle(r).lineHeight); return r.getBoundingClientRect().height <= lh * 1.5; })(),
    };
  }, test);

  {
    let release;
    const hold = new Promise((r) => { release = r; });
    const { ctx, p, asked } = await open({ hold });
    await p.waitForSelector("#lb-hub .lb-hub__ph", { timeout: 10000 }).catch(() => {});
    const view = await p.evaluate(() => {
      const shown = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
      return {
        view: document.getElementById("lb").dataset.view, hub: shown(document.getElementById("lb-hub")), board: shown(document.getElementById("lb-board")),
        back: [...document.querySelectorAll(".lb__back")].filter(shown).map((a) => `${a.textContent.trim()} ${a.getAttribute("href")}`),
        rows: document.querySelectorAll("[data-hub-test]").length, titles: [...document.querySelectorAll("#lb-hub .glist__title")].filter((h) => !h.closest("#lb-hub-mine")).map((h) => h.textContent.trim()),
        heights: [...document.querySelectorAll("[data-hub-test]")].map((a) => Math.round(a.getBoundingClientRect().height)),
        top: Math.round(document.querySelector('[data-hub-test="code-json"]').getBoundingClientRect().top + scrollY),
      };
    });
    chk(view.view === "hub" && view.hub && !view.board && view.back.join() === "Compete /menu/compete/", "with no board in the address, the hub, going back to Compete", JSON.stringify(view.back));
    chk(view.rows === HUB_TESTS.length && JSON.stringify(view.titles) === JSON.stringify(PAGE_TITLES), `every board in its group (${view.rows}), and the games after them`, view.titles.join(" | "));
    release();
    await filled(p);
    await p.waitForTimeout(150);
    const after = await p.evaluate(() => ({
      heights: [...document.querySelectorAll("[data-hub-test]")].map((a) => Math.round(a.getBoundingClientRect().height)),
      top: Math.round(document.querySelector('[data-hub-test="code-json"]').getBoundingClientRect().top + scrollY),
    }));
    chk(JSON.stringify(after.heights) === JSON.stringify(view.heights) && after.top === view.top, "the figures fill the room held for them: no row moves", `${view.heights.join(",")} -> ${after.heights.join(",")}; ${view.top} -> ${after.top}`);
    const tests = asked.filter((x) => !x.path.startsWith("/lb/games/") && !x.path.startsWith("/lb/sequences/"));
    chk(tests.length === 1 && tests[0].path === "/lb/hub?lang=en" && !tests[0].cookie, "one request for every board's figure, with no cookie (the games' rows and the endless runs' ask once more each, for their own)", asked.map((x) => x.path).join(", "));
    const t15 = await rowOf(p, "time-15"), daily = await rowOf(p, "daily"), year = await rowOf(p, "year"), w500 = await rowOf(p, "words-500");
    const want = hubAnswer("en", false).boards.find((b) => b.board === "time-15");
    chk(t15.name === "15 seconds" && t15.lead === `11st: ${want.leader.handle}, ${want.leader.wpm.toFixed(1)} wpm · 96.4% accuracy · 38.2s` && t15.runOwn && t15.whole && t15.oneLine && t15.count === `${want.total} ${want.total === 1 ? "person" : "people"}` && t15.me === "" && t15.href === "/leaderboards/?board=time-15",
      "a row: its name, this period's leader and speed, how many are on it, and a link to its board", JSON.stringify(t15));
    const tt = await rowOf(p, "time-typed"), sk = await rowOf(p, "skill");
    chk(tt.name === "Time typed" && tt.lead === "11st: SwiftWren, 4 h 12 min" && tt.count === "9 people" && tt.href === "/leaderboards/?board=time-typed" && sk.lead === "Nobody is on this board yet." && sk.href === "/leaderboards/?board=skill",
      "Time typed shows its leader's time; an empty Skill says so", JSON.stringify([tt, sk]));
    chk(daily.lead === "No runs yet today. Be the first." && year.lead === "No runs yet this year. Be the first." && w500.lead === "No runs yet this week. Be the first." && !daily.count, "a board nobody has typed says so, with no count", JSON.stringify([daily, year, w500].map((r) => r.lead)));
    const look = await p.evaluate(() => {
      const hub = document.getElementById("lb-hub");
      const targets = [...hub.querySelectorAll("a, select, button")].filter((e) => e.getClientRects().length).map((e) => { const r = (e.closest(".glist__row") || e).getBoundingClientRect(); return [r.width, r.height]; });
      const small = [...hub.querySelectorAll("*")].filter((e) => e.getClientRects().length && e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).length;
      const cut = [...hub.querySelectorAll("*")].filter((e) => getComputedStyle(e).textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1).length;
      return { minH: Math.min(...targets.map((t) => t[1])), minW: Math.min(...targets.map((t) => t[0])), small, cut, wide: document.documentElement.scrollWidth - innerWidth };
    });
    chk(await p.evaluate(() => document.getElementById("lb-you").getClientRects().length === 0), "signed out, there is no card for your place");
    chk(look.minH >= 44 && look.minW >= 44 && look.small === 0 && look.cut === 0 && look.wide <= 0, "at 390 px: every target 44 px or more, no text under 12 px, nothing cut short, no sideways scroll", JSON.stringify(look));

    /* The language: chosen here, remembered, and the rows follow it. */
    asked.length = 0;
    await p.selectOption("#lb-hub-lang", "pl");
    await p.waitForFunction(() => document.querySelector('[data-hub-test="time-15"]').getAttribute("href") === "/leaderboards/?board=time-15-pl", null, { timeout: 5000 }).catch(() => {});
    await filled(p);
    const pl = { t15: await rowOf(p, "time-15"), q: await rowOf(p, "quote-short"), d: await rowOf(p, "daily"), code: await rowOf(p, "code-py"), tt: await rowOf(p, "time-typed"), sk: await rowOf(p, "skill") };
    const plWant = hubAnswer("pl", false).boards.find((b) => b.board === "time-15-pl");
    chk(asked.some((x) => x.path === "/lb/hub?lang=pl") && asked.every((x) => x.path === "/lb/hub?lang=pl" || x.path === "/lb/games/hub" || x.path === "/lb/sequences/hub"), "choosing Polish asks once for Polish", asked.map((x) => x.path).join(", "));
    chk(pl.t15.href === "/leaderboards/?board=time-15-pl" && pl.d.href === "/leaderboards/?board=daily-pl" && pl.q.href === "/leaderboards/?board=quote-short" && pl.code.href === "/leaderboards/?board=code-py" && pl.t15.lead.includes(plWant.leader.handle) && pl.sk.href === "/leaderboards/?board=skill-pl" && pl.tt.href === "/leaderboards/?board=time-typed",
      "the boards that have languages follow it; quotes, code and the rest stay English", JSON.stringify([pl.t15.href, pl.d.href, pl.q.href]));
    chk(await p.evaluate((s) => !document.getElementById("lb-hub-english").hidden && document.getElementById("lb-hub-note").textContent.includes(s) && localStorage.getItem("tt:lb-lang") === "pl", ENGLISH), "the footnote says which boards stay English, and the choice is remembered");
    asked.length = 0;
    await p.reload({ waitUntil: "load" });
    await filled(p);
    chk(await p.evaluate(() => document.getElementById("lb-hub-lang").value) === "pl" && asked.some((x) => x.path === "/lb/hub?lang=pl") && asked.every((x) => x.path === "/lb/hub?lang=pl" || x.path === "/lb/games/hub" || x.path === "/lb/sequences/hub"), "and opens in it next time", asked.map((x) => x.path).join(", "));

    /* A press on a row: the board, with All leaderboards first. */
    await p.selectOption("#lb-hub-lang", "en");
    await filled(p);
    await Promise.all([p.waitForURL((u) => u.search === "?board=time-15", { timeout: 10000 }), p.click('[data-hub-test="time-15"]')]);
    await p.waitForSelector("#lb-board:not([hidden])", { timeout: 10000 }).catch(() => {});
    const board = await p.evaluate(() => {
      const shown = (el) => !!el && el.getClientRects().length > 0;
      const links = [...document.querySelectorAll("#lb a[href]")].filter(shown);
      return { view: document.getElementById("lb").dataset.view, hub: shown(document.getElementById("lb-hub")), first: links[0] ? `${links[0].textContent.trim()} ${links[0].getAttribute("href")}` : "", h: document.getElementById("lb-heading").textContent };
    });
    chk(board.view === "board" && !board.hub && board.first === "All leaderboards /leaderboards/" && board.h === "15-second test", "a press opens its board, whose first link is All leaderboards", JSON.stringify(board));
    await p.click("#lb-filters-open");
    chk(await p.waitForSelector("#lb-filters[open]", { timeout: 5000 }).then(() => true).catch(() => false), "and its Filters still opens");
    await p.keyboard.press("Escape");
    await Promise.all([p.waitForURL((u) => u.pathname === "/leaderboards/" && !u.search, { timeout: 10000 }), p.click("#lb-all")]);
    chk(await p.evaluate(() => document.getElementById("lb").dataset.view === "hub"), "All leaderboards comes back to the hub");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ path: "/leaderboards/?board=words-50&period=all" });
    await p.waitForSelector("#lb-board:not([hidden])", { timeout: 10000 }).catch(() => {});
    chk(await p.evaluate(() => document.getElementById("lb-heading").textContent === "50-word test" && document.getElementById("lb").dataset.view === "board" && /board=words-50/.test(location.search)), "an old address opens its board, as before");
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open({ signedIn: true });
    await filled(p);
    const t15 = await rowOf(p, "time-15"), t30 = await rowOf(p, "time-30");
    chk((await rowOf(p, "time-typed")).me === "You: 4th", "signed in, your place on Time typed", (await rowOf(p, "time-typed")).me);
    /* The Apple way, family E: your best place this week first and
       large, its board named under it; Time typed, which is not a
       speed, never stands for it. */
    const you = await p.evaluate(() => {
      const box = document.getElementById("lb-you");
      const shown = !!box && box.getClientRects().length > 0;
      const go = document.getElementById("lb-you-go");
      const first = [...document.querySelectorAll("#lb-hub .cp-hero, #lb-hub .glist__group")].find((e) => e.getClientRects().length);
      return { shown, first: first === box, label: document.getElementById("lb-you-label").textContent, place: document.getElementById("lb-you-place").textContent, line: document.getElementById("lb-you-line").textContent, go: go.hidden ? "" : `${go.textContent} ${go.getAttribute("href")}`, fs: parseFloat(getComputedStyle(document.getElementById("lb-you-place")).fontSize), name: document.getElementById("lb-you-name").textContent };
    });
    chk(you.shown && you.first && you.label === "Your best place this week" && you.place === "3rd" && you.line === "15 seconds, at 88.2 wpm" && you.go === "Open the board /leaderboards/?board=time-15" && you.fs >= 44 && /QuietOtter$/.test(you.name),
      "signed in, your best place this week comes first and large, with its board under it and a way to it", JSON.stringify(you));
    chk(t15.me === "You: 3rd" && t30.me === "" && asked.filter((x) => x.path.startsWith("/lb/hub")).length === 1, "signed in, your place on the boards you are on", JSON.stringify([t15.me, t30.me]));
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open({ setup: (pg) => pg.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.settings = x.settings || {}; x.settings.language = "de-1k"; return x; }); }) });
    await filled(p);
    chk(await p.evaluate(() => document.getElementById("lb-hub-lang").value) === "de" && asked.some((x) => x.path === "/lb/hub?lang=de"), "before any choice, the language of the word list setting", asked.map((x) => x.path).join(", "));
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ hub: "old" });
    await p.waitForFunction(() => document.querySelector('[data-hub-test="time-15"] [data-hub-lead]').hidden && !document.querySelector("[data-hub-game] .lb-hub__ph"), null, { timeout: 10000 }).catch(() => {});
    const old = await p.evaluate(() => ({
      rows: document.querySelectorAll("[data-hub-test]").length, ph: document.querySelectorAll("#lb-hub .lb-hub__ph").length,
      figs: [...document.querySelectorAll("[data-hub-figs]")].filter((e) => !e.hidden).length, status: document.getElementById("lb-status").hidden ? "" : document.getElementById("lb-status").textContent,
    }));
    chk(old.rows === HUB_TESTS.length && old.ph === 0 && old.figs === 0 && old.status === "", "an older service: every board by name, no figures, and nothing said", JSON.stringify(old));
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ hub: "down" });
    await p.waitForFunction(() => !document.getElementById("lb-status").hidden && !document.querySelector("[data-hub-game] .lb-hub__ph"), null, { timeout: 10000 }).catch(() => {});
    chk(await p.evaluate(() => document.getElementById("lb-status").textContent === "The boards could not be reached. Check the connection and try again." && !document.querySelector("#lb-hub .lb-hub__ph") && document.querySelectorAll("[data-hub-test]").length > 0), "unreachable: the names, and one line saying what to do");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ width: 1440 });
    await filled(p);
    const cols = await p.evaluate(() => {
      const x = (t) => Math.round(document.querySelector(`[data-hub-test="${t}"]`).getBoundingClientRect().left);
      return { first: x("daily"), last: x("code-js"), wide: document.documentElement.scrollWidth - innerWidth };
    });
    chk(cols.last > cols.first && cols.wide <= 0, "at 1440 px the groups sit in two columns", JSON.stringify(cols));
    await ctx.close();
  }
  if (process.env.HUB_SHOTS) {
    const dir = resolve(process.env.HUB_SHOTS);
    mkdirSync(dir, { recursive: true });
    for (const width of [390, 1440]) {
      for (const scheme of ["light", "dark"]) {
        const { ctx, p } = await open({ width, scheme, signedIn: true });
        await filled(p);
        await p.waitForTimeout(300);
        await p.screenshot({ path: join(dir, `hub-${width}-${scheme}.png`), fullPage: width === 1440 });
        await ctx.close();
      }
    }
    console.log(`  (screenshots in ${dir})`);
  }
  {
    console.log("\n## F. The reset lines, ticking (release 93)");
    const { ctx, p } = await open({ width: 390 });
    await filled(p);
    const read = () => p.evaluate(() => [...document.querySelectorAll("[data-hub-reset]")].map((r) => ({
      id: r.dataset.hubReset, live: r.querySelector("[data-live]").textContent, hidden: r.querySelector("[data-live]").getAttribute("aria-hidden"),
      said: r.querySelector("[data-said]").textContent, fs: parseFloat(getComputedStyle(r).fontSize), w: r.scrollWidth <= r.clientWidth + 1,
    })));
    const a = await read();
    await p.waitForTimeout(1300);
    const b = await read();
    chk(a.length === 2 && a[0].id === "day" && a[1].id === "week" && /^\d{1,2}:\d{2}:\d{2}$|^\d{1,2}:\d{2}$/.test(a[0].live)
      && /^(\d+d )?\d{1,2}:\d{2}:\d{2}$/.test(a[1].live), "the leaderboards page shows when the Daily and the weekly boards reset, as clocks to the second (release 104)", JSON.stringify(a));
    chk(a.every((r, i) => r.live !== b[i].live) && a.every((r, i) => r.said === b[i].said), "the seconds tick, and the still sentences do not", JSON.stringify([a[1].live, b[1].live]));
    chk(a.every((r) => r.hidden === "true" && /your time\.$/.test(r.said)), "screen readers hear the still sentence, not the ticking");
    chk(a.every((r) => r.fs >= 12 && r.w), "12 px or more, and nothing cut short at 390 px", JSON.stringify(a.map((r) => [r.fs, r.w])));
    await ctx.close();
    const rm = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", reducedMotion: "reduce" });
    const q = await rm.newPage();
    await q.goto(B + "/leaderboards/", { waitUntil: "load" });
    await q.waitForFunction(() => document.querySelector('[data-hub-reset="day"] [data-live]').textContent, null, { timeout: 5000 }).catch(() => {});
    const t1 = await q.textContent('[data-hub-reset="day"] [data-live]');
    await q.waitForTimeout(1300);
    chk(t1 && t1 !== (await q.textContent('[data-hub-reset="day"] [data-live]')), "with reduced motion on, the seconds still tick (the owner's answer Q3)");
    await rm.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; D holds that there is no page)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks E are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
