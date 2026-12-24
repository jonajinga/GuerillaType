#!/usr/bin/env node
/* check-leaderboards-hub: the leaderboards page's choice of a board.
   Release 81 made it a hub of every board; release 202 (the owner's
   approval of November 28, 2026) made it one board with three pop-up
   buttons; release 275 (the owner's design of December 1, 2026, "Boards,
   Redesigned") put where you stand first, then your boards on one line,
   then the board as a real table with folded places, its name beside
   Change board, which opens every board in one sheet: a search, What and
   Which and Language, each a pop-up list, and
   the list of a kind's boards (src/leaderboards.njk,
   pages/leaderboards-boot.js, lb/finder.js, lb/picker.js,
   lb/picker-ui.js, lb/standing.js). The account service's side (each
   board's leader, count and your place, GET /lb/hub) is tested in
   workers/api/test/lb-hub.test.ts; a board itself in check-leaderboards.

   Node, always:
     A. The kinds: in the owner's order, every board's test in exactly
        one, reachable from the second choice (or Code's language), in
        every language a board that exists.
     S. Where you stand, in words (lb/standing.js): the place line, the
        gap with exact speeds, the goal's button, the folded board, your
        boards, and the run that needs you; finding a board by words.
     R. The reset countdown functions (release 93).
     B. The account service: GET /lb/hub, still there.
     C. The site's source: the one page, the controls, the address, the
        words of the guide and the privacy page.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: no page, and no link to one. Accounts on: the controls.
   Browser (BASE_URL, accounts on; the service is answered by the gate):
     E. It opens on 60 seconds this week with you on it: your place with
        its gap and its button, your boards on one line, Change board
        opening its sheet as a dialog (focus in, Escape and Close shut
        it, focus back), What, Which and Language in it three pop-up
        lists, 44 px, one under another at 320, 390 and 1440 px, no name
        cut, the search, the list with the open boards
        last, and the board as a table with a caption, a header for each
        column and each row, the top ten, folds that open, and your row
        marked; each choice changes the board and the address; an old
        address opens its board; the keyboard moves a pop-up list; Games
        and Endless lead to their pages; the service unreachable says so.
     F. (release 250) The owner's board, one row of their own, at 390
        and 1440 px: Play, More filters, Pin, More, the pop-up lists, the tabs
        and the white space never open the run, and nothing in a row is
        a layer stretched over the page; a press on the row opens it,
        with its exact stored speed in the person's unit; the flag, on
        its pole or after the codename, never meets "(you)".
     G, H. (S3) Find a codename: the codename's rule and the whole-name,
        any-case match (lb/find-field.js); the field above the board in
        leaderboards.njk, wired in leaderboards-boot.js and
        leaderboards-time-skill.js; typing a codename and pressing Enter
        draws the place and the two either side with the found row
        marked, a missing name says so, at 390 and 1440 px.
   HUB_SHOTS=<dir> also saves the page at 390 and 1440 px, dark.

   Usage: node scripts/check-leaderboards-hub.mjs
          BASE_URL=http://localhost:8765 node scripts/check-leaderboards-hub.mjs */

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { TESTS, BOARDS, RANKED_LANGS, boardFor, testHasLanguages } from "../src/assets/js/engine/ranked.js";
import { HUB_GROUPS, hubName, noRunsText, hubBoardFor } from "../src/assets/js/lb/boards.js";
import { KINDS, kindOfBoard, kindOfTest, testOptions, hasWordList, boardOfChoice, optionName, LANGUAGES, periodTabs, findBoards } from "../src/assets/js/lb/picker.js";
import * as ST from "../src/assets/js/lb/standing.js";
import { boardSpec, periodOf } from "../src/assets/js/engine/ranked.js";
import { speedText } from "../src/assets/js/util/speed-unit.js";
import { validHandle, matchIndex, SAYS as FIND_SAYS } from "../src/assets/js/lb/find-field.js";
import { competePart } from "./lib/guide-compete.mjs";
import { TEST_OWNER_HANDLE } from "./lib/test-identity.mjs";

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

console.log("\n## A. The kinds");
{
  /* The owner's order (December 1, 2026): Timed, Words, Daily, Weekly,
     Year, Quotes, Code, Games; Endless, Skill and Time typed after, so
     every board stays three choices away. Service joins after Words
     (release 311). */
  chk(JSON.stringify(KINDS.map((k) => k.name)) === JSON.stringify(["Timed", "Words", "Service", "Daily", "Weekly", "Year", "Quotes", "Dialogue", "Long facts", "Songs", "Code", "Games", "Endless", "Skill", "Time typed"]), "fifteen kinds, in the owner's order, Service after Words (release 311)", KINDS.map((k) => k.name).join(" | "));
  const all = KINDS.flatMap((k) => k.tests || []);
  const twice = all.filter((t, i) => all.indexOf(t) !== i);
  const missing = TEST_IDS.filter((t) => !all.includes(t));
  chk(!twice.length && !missing.length && all.filter((t) => !EXTRA.includes(t)).length === TEST_IDS.length, `every board's test is in exactly one kind (${TEST_IDS.length})`, JSON.stringify({ twice, missing }));
  chk(KINDS.filter((k) => k.link).map((k) => k.id).join() === "games,endless" && KINDS.filter((k) => k.own).map((k) => k.id).join() === "skill,time-typed", "Games and Endless lead to pages; Skill and Time typed are boards of their own");
  chk(KINDS.filter((k) => k.href).map((k) => `${k.id} ${k.href}`).join() === "service /leaderboards/service/" && !KINDS.find((k) => k.id === "service").tests, "Service opens its own page (release 311), with no board of this page");
  let ok = true;
  for (const t of TEST_IDS) if (kindOfTest(t) !== KINDS.find((k) => k.tests && k.tests.includes(t)).id) ok = false;
  chk(ok && kindOfBoard("time-60-pl") === "timed" && kindOfBoard("daily-pl") === "daily" && kindOfBoard("skill-pl") === "skill" && kindOfBoard("time-typed") === "time-typed" && kindOfBoard("code-py") === "code", "a board, in any language, is of its kind");
  chk(testOptions("timed").length === 7 && testOptions("timed")[2].name === "60 seconds" && testOptions("timed").at(-1).name === "Punctuation and numbers" && testOptions("code").every((o) => /^code-/.test(o.value)) && !testOptions("daily").length && !testOptions("skill").length, "the second choice: seven lengths, code's languages, nothing for a kind of one board");
  chk(hasWordList("timed", "time-60") && hasWordList("daily") && hasWordList("skill") && !hasWordList("quotes", "quote-short") && !hasWordList("code", "code-py") && !hasWordList("weekly") && !hasWordList("year") && !hasWordList("time-typed"), "the word list is there only for the boards that have one");
  const names = KINDS.flatMap((k) => testOptions(k.id).map((o) => o.name));
  chk(names.every((n) => n && !/…|\.\.\.|^(time|words|quote|code)-/.test(n)) && optionName("time-15") === "15 seconds" && optionName("code-py") === "Python" && optionName("quote-long") === "Long quote", "each option has a plain name");
  let langs = true;
  for (const lang of LANGUAGES.map((l) => l.code)) {
    for (const k of KINDS.filter((x) => x.tests)) for (const t of k.tests) {
      const b = boardOfChoice(k.id, t, lang);
      if (k.id === "skill" ? b !== (lang === "en" ? "skill" : `skill-${lang}`) : k.id === "time-typed" ? b !== "time-typed" : !BOARDS[b] || (testHasLanguages(t) && lang !== "en" ? b !== `${t}-${lang}` : b !== t)) langs = false;
    }
  }
  chk(langs, `in each of ${LANGUAGES.length} languages every choice is a board that exists`);
  chk(noRunsText("time-15") === "No runs yet this week. Be the first." && noRunsText("daily") === "No runs yet today. Be the first.", "an empty board says so, by the period it opens on");
  void HUB_GROUPS; void hubName; void hubBoardFor; void HUB_SPEED; void GROUP_TITLES; void PAGE_TITLES; void GUIDE; void NOTE; void ENGLISH; void HUB_TESTS; void twice;
}

console.log("\n## S. Where you stand, in words, and finding a board (release 275)");
{
  const now = Date.now(), wk = periodOf("week", now);
  const rows = Array.from({ length: 100 }, (_, i) => ({ rank: i + 1, handle: `T${i}`, wpm: Math.round((150 - i * 0.5) * 100) / 100 }));
  chk(ST.placeLine({ rank: 12, total: 1204, period: wk, board: "time-60", now }) === "12th of 1,204 this week · 60 seconds · English"
    && ST.placeLine({ rank: 3, total: 9, period: periodOf("day", now), board: "daily-pl", now }) === "3rd of 9 today · Daily · Polish"
    && ST.placeLine({ rank: 12, total: 1204, period: wk, board: "time-60", now, short: true }) === "12th/1,204 this week · 60 seconds · English"
    && ST.placeLine({ rank: 0, total: 50, period: wk, board: "time-60-pl", now }) === "Not on it yet this week · 60 seconds · Polish"
    && ST.placeLine({ rank: 2, total: 40, period: "2026", board: "year", now: Date.parse("2026-06-01T00:00:00Z") }) === "2nd of 40 this year · Text of the year",
    "the place and its field: \"12th of 1,204 this week · 60 seconds · English\"");
  const me = { rank: 12, wpm: 144.16 };
  const gap = ST.gapLine({ me, rows, unit: "wpm" });
  chk(gap === `${speedText(0.84, "wpm")} from 11th, ${speedText(150 - 9 * 0.5 - 144.16, "wpm")} from the top ten.` && gap === "0.84 wpm from 11th, 1.34 wpm from the top ten.", "the gap in plain words, each speed exact", gap);
  chk(ST.gapLine({ me: { rank: 5, wpm: 147 }, rows }) === "1.50 wpm from 4th." && ST.gapLine({ me: { rank: 1, wpm: 150 }, rows }) === "You are first."
    && ST.gapLine({ me: null, rows, total: 1204 }) === "1,204 typists are on it. A run the server accepts gets you a place." && ST.gapLine({ me: null, rows: [] }) === "Nobody is on it yet. A run the server accepts takes first place."
    && /cpm$/.test(ST.gapLine({ me, rows, unit: "cpm" }).split(" from")[0]),
    "within the top ten, first, not on it, an empty board, and in the reader's unit");
  chk(ST.goalLabel(me) === "Try for 11th" && ST.goalLabel({ rank: 23 }) === "Try for 22nd" && ST.goalLabel(null) === "Get ranked" && ST.goalLabel({ rank: 1 }) === "Try again", "one button, named for the goal: Try for 11th, Try for 22nd, Get ranked, Try again");
  const shape = (list) => list.map((x) => (x.fold ? `[${x.from}-${x.to}${x.rows.length ? "" : " shut"}]` : x.rank)).join(",");
  const a = shape(ST.foldBoard({ rows, mine: 41 }));
  chk(a === "1,2,3,4,5,6,7,8,9,10,[11-35],36,37,38,39,40,41,42,43,44,45,46,[47-100]", "the top ten, the places between folded, the five either side of yours, the rest folded", a);
  const b = shape(ST.foldBoard({ rows, near: Array.from({ length: 11 }, (_, i) => ({ rank: 495 + i, wpm: 20 })), mine: 500 }));
  chk(b === "1,2,3,4,5,6,7,8,9,10,[11-100],[101-494 shut],495,496,497,498,499,500,501,502,503,504,505", "past the top 100: a fold that opens to what the board sent, and one that cannot open", b);
  const c = shape(ST.foldBoard({ rows, mine: 41, open: new Set(["11-35"]) }));
  chk(c.startsWith("1,2,3,4,5,6,7,8,9,10,11,12") && c.includes(",35,36,") && c.endsWith("[47-100]"), "an opened fold shows its places");
  chk(shape(ST.foldBoard({ rows: rows.slice(0, 7) })) === "1,2,3,4,5,6,7" && ST.foldText({ n: 1 }) === "1 place between" && ST.foldText({ n: 1204 }) === "1,204 places between", "a short board has no fold; \"1 place between\", \"1,204 places between\"");
  const yb = ST.yourBoards({ runs: [{ rb: "time-30-pl" }, { rb: "time-30-pl" }, { rb: "words-50" }, { rb: "daily-pl" }, { rb: "nope" }], pins: [{ url: "/leaderboards/?board=code-py" }, { url: "/settings/" }], lang: "pl" });
  chk(JSON.stringify(yb.map((x) => `${x.why}:${x.board}`)) === JSON.stringify(["most:time-30-pl", "daily:daily-pl", "pin:code-py", "language:words-50"]), "your boards: the setup typed most in your language, the Daily, your pins, a second language you type; four at most", JSON.stringify(yb));
  chk(JSON.stringify(ST.yourBoards({ lang: "en" }).map((x) => x.board)) === JSON.stringify(["time-60", "daily"]), "before any run: 60 seconds and the Daily");
  chk(ST.needsYou({}) === "daily" && ST.needsYou({ daily: true }) === "weekly" && ST.needsYou({ daily: true, weekly: true }) === "year" && ST.needsYou({ daily: true, weekly: true, year: true }) === null, "the run that needs you today: the Daily, then the Weekly challenge, then the Text of the year");
  const find = (q, o) => findBoards(q, o).map((x) => x.board || x.href).join(",");
  const links = { games: [{ id: "g1", title: "Word Storm", href: "/leaderboards/games/?board=g1" }], endless: [] };
  chk(find("60 polish", { lang: "en" }).startsWith("time-60-pl,") && find("python", { lang: "en" }) === "code-py" && find("daily", { lang: "en" }) === "daily"
    && find("daily", { lang: "pl" }) === "daily-pl" && find("text of the year", { lang: "pl" }) === "year" && find("500 words german", { lang: "en" }) === "words-500-de"
    && find("storm", { lang: "en", links }) === "/leaderboards/games/?board=g1" && find("zzzz", { lang: "en" }) === "" && find("", { lang: "en" }) === "",
    "a board found by words: 60 polish, python, daily (in your language), text of the year, 500 words german, a game by its name, nothing for nonsense",
    JSON.stringify([find("60 polish", { lang: "en" }), find("python", { lang: "en" }), find("daily", { lang: "pl" })]));
  chk(find("service", { lang: "en" }) === "/leaderboards/service/" && find("effort", { lang: "en" }).split(",")[0] === "/leaderboards/service/" && KINDS.find((k) => k.id === "service").href === "/leaderboards/service/",
    "Service (release 311) is found by its name, first for effort (Time typed after it), and leads to its own page", find("service", { lang: "en" }));
  chk(JSON.stringify(periodTabs(boardSpec("time-60")).map((t) => t.name)) === JSON.stringify(["This week", "This season", "All time"]) && periodTabs(boardSpec("daily-pl"))[0].name === "Today"
    && periodTabs(boardSpec("weekly"))[0].name === "This week" && periodTabs(boardSpec("year"), "2026")[0].name === "2026", "the period's tabs: This week, This season and All time; Today; This week; the year");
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

console.log("\n## G. Find a codename: the pure helpers (lb/find-field.js)");
{
  chk(validHandle("RedKestrel12") && validHandle("a-b") && validHandle("abc") && !validHandle("ab") && !validHandle("a b c") && !validHandle("") && !validHandle("x".repeat(65)) && validHandle("x".repeat(64)) && !validHandle("bad_name") && !validHandle("a\u00e9b"),
    "a codename is 3 to 64 letters, digits, and hyphens");
  chk(matchIndex(["BraveFinch1", "RedKestrel12"], "redkestrel12") === 1 && matchIndex([{ handle: "KeenLynx3" }], " KEENLYNX3 ") === 0 && matchIndex(["BraveFinch1"], "Brave") === -1 && matchIndex(["BraveFinch1"], "") === -1 && matchIndex([], "abc") === -1,
    "the match is the whole codename, whatever its case, never part of one");
  chk(FIND_SAYS.bad === "A codename is letters, digits, and hyphens." && FIND_SAYS.error === "The boards could not be reached. Try again in a moment."
    && FIND_SAYS.none("Abc") === "No one with the codename Abc is on this board." && FIND_SAYS.noneHere("Abc") === "No one with the codename Abc is among the places shown here.",
    "the messages, in plain words");
  const lbApi = read("src/assets/js/net/lb-api.js");
  chk(/export function find\(board, handle,/.test(lbApi) && /\/lb\/find\?/.test(lbApi) && /apiFetch\(`\/lb\/find/.test(lbApi), "net/lb-api.js asks GET /lb/find through apiFetch");
  const src = read("src/assets/js/lb/find-field.js");
  chk(/Find a codename/.test(src) && /"Find"/.test(src) && /"Your place"/.test(src) && /"Clear"/.test(src) && /autocomplete = "off"/.test(src) && /spellcheck = false/.test(src) && /"autocapitalize", "off"/.test(src) && /role", "status"/.test(src) && /Found: /.test(src) && !/…|\.\.\./.test(src.replace(/\/\*[\s\S]*?\*\//g, "")),
    "the field: its label, Find, Your place, Clear, a field with no help from the browser, one status line, and the found row said in words");
  chk(/import \{ reducedMotion \} from "\.\.\/util\/motion\.js"/.test(src) && /reduced = \(\) => reducedMotion\(\)/.test(src) && /behavior: reduced\(\) \? "auto" : "smooth"/.test(src), "no smooth scroll under reduced motion, by the system's setting or the Motion switch");
  const pages = {
    "leaderboards-boot": ["mountFindField", "lb-findname"], "leaderboards-time-skill": ["mountFindField", "lb-findname"], "rating-boot": ["mountFindField", "rating-find"],
    "service-board": ["mountFindField", "svc-find"], "game-boards-page": ["mountFindField", "lbg-find"], "endless-boards-page": ["mountFindField", "lbs-find"],
    "leagues-boot": ["local:", "wl-find"], "weekly-hour-boot": ["local:", "wh-find"], "most-improved-boot": ["local:", "mi-find"],
  };
  const njkOf = { "leaderboards-boot": "leaderboards", "leaderboards-time-skill": "leaderboards", "rating-boot": "rating", "service-board": "leaderboards-service", "game-boards-page": "leaderboards-games", "endless-boards-page": "leaderboards-endless", "leagues-boot": "leagues", "weekly-hour-boot": "weekly-hour", "most-improved-boot": "most-improved" };
  const bad = Object.entries(pages).filter(([f, [a, id]]) => !read(`src/assets/js/pages/${f}.js`).includes(a) || !read(`src/assets/js/pages/${f}.js`).includes(id) || !read(`src/${njkOf[f]}.njk`).includes(`id="${id}"`)).map(([f]) => f);
  chk(!bad.length, "every board page mounts the field, in a host its template draws", bad.join(", "));
  const lb = read("src/leaderboards.njk");
  chk(/<div class="lb-findname" id="lb-findname"><\/div>\s*<div class="lb__card">/.test(lb) && lb.indexOf('id="lb-findname"') > lb.indexOf('id="lb-board"') && lb.indexOf('id="lb-findname"') < lb.indexOf('id="lb-table"'),
    "leaderboards.njk carries the find field inside the board section, above the table");
  const boot = read("src/assets/js/pages/leaderboards-boot.js");
  chk(/import \{ mountFindField, matchIndex \} from "\.\.\/lb\/find-field\.js"/.test(boot) && /mountFind\(\);\s*\n\s*wire\(\)|mountFind\(\);\s*\n\s*picker =/.test(boot.replace(/finder = mountFinder\(\);/, "")) && /lb\.find\(asked \? asked\.board : board\(\), name/.test(boot),
    "leaderboards-boot.js wires it, asking for the board and period last shown");
  const ts = read("src/assets/js/pages/leaderboards-time-skill.js");
  chk(/lb\.find\(board\(\), name/.test(ts) && /mountFind\(\);\s*\n\s*wire\(\);/.test(ts), "Time typed and Skill wire it too");
  const css = read("src/assets/css/partials/pages/leaderboards.css");
  chk(/\.lb-find__input\{[^}]*min-height:44px/.test(css) && /\.lb-find__form \.btn\{[^}]*min-height:44px/.test(css) && !/\.lb-find[^{]*\{[^}]*(text-overflow|white-space:nowrap)/.test(css), "44 px targets, and no text cut off");
}

console.log("\n## C. The site's source");
{
  const page = read("src/leaderboards.njk");
  chk(/class="page-title__back lb__back" href="\/menu\/compete\/"/.test(page) && !/data-view=|lb-hub|All leaderboards<\/span>/.test(page), "one view, going back to Compete: no hub, no All leaderboards");
  const order = ["id=\"lb-stand\"", "id=\"lb-yours\"", "id=\"lb-heading\"", "id=\"lb-change\"", "id=\"lb-board\"", "id=\"lb-periods\"", "id=\"lb-table\"", "id=\"lb-find\"", "id=\"lb-find-title\"", "id=\"lb-search\"", "id=\"lb-kind\"", "id=\"lb-test\"", "id=\"lb-lang\"", "id=\"lb-list\""].map((x) => page.indexOf(x));
  chk(order.every((i, k) => i > 0 && (k === 0 || i > order[k - 1])), "in the owner's order: your place, your boards, the board's name with Change board, then the board with its tabs and its table; every board in one sheet with the search, What, Which, Language and the list", JSON.stringify(order));
  const sheet = (page.match(/<dialog class="sheet lc-sheet lb-find" id="lb-find" aria-labelledby="lb-find-title">[\s\S]*?<\/dialog>/) || [""])[0];
  chk(/<button type="button" class="btn lb__change" id="lb-change" aria-haspopup="dialog" aria-controls="lb-find"/.test(page) && /<span>Change board<\/span>/.test(page) && /id="lb-find-title" tabindex="-1">Change board</.test(sheet) && /data-lb-find-close/.test(sheet) && /id="lb-search"/.test(sheet) && /id="lb-kind"/.test(sheet) && /id="lb-lang"/.test(sheet) && /id="lb-list"/.test(sheet), "one Change board button opens one sheet, a dialog named Change board with Close, holding the search, the choices and the list");
  const fin = read("src/assets/js/lb/finder.js");
  chk(/sheet\.showModal\(\)/.test(fin) && /\$\("lb-find-title"\)\.focus/.test(fin) && /addEventListener\("close", \(\) => \{ try \{ button\.focus/.test(fin), "the sheet opens modal, focus moves to its title, and on close it goes back to Change board");
  chk(/id="lb-stand-place"/.test(page) && /id="lb-stand-gap"/.test(page) && /id="lb-stand-go"/.test(page) && /id="lb-reset"/.test(page) && /id="lb-stand-last"/.test(page), "your place, its gap, its one button, the reset and how the period before finished");
  chk(!/role="toolbar"/.test(page) && ["lb-kind", "lb-test", "lb-lang"].every((id) => new RegExp(`<label class="pop lb__pop" id="lb-pop-\\w+"><span class="pop__text"></span>[\\s\\S]*?<select id="${id}"`).test(page)) && /<select id="lb-lang" aria-labelledby="lb-lang-label"><\/select>/.test(page) && /role="tablist" aria-label="Period"/.test(page) && /<span>More filters<\/span>/.test(page), "What, Which and Language are pop-up lists; the period a tablist; More filters");
  chk(/<caption class="lb__caption" id="lb-caption">/.test(page) && (page.match(/<th scope="col"/g) || []).length >= 6 && />Place<\/th>/.test(page) && />Typist<\/th>/.test(page) && />Accuracy<\/th>/.test(page) && />When<\/th>/.test(page), "the board is a real table: a caption, Place, Typist, Speed, Accuracy, When and the action, each a column header");
  const icons = [...page.matchAll(/inlineSvg "([^"]+)"/g)].map((m) => m[1]);
  const plain = new Set(["chevron-left", "chevron-right", "chevron-down", "info", "sliders-horizontal", "pin", "ellipsis", "x", "check", "play", "flag", "search", "arrow-left-right"]);
  chk(icons.every((i) => plain.has(i)), "plain signs only", icons.filter((i) => !plain.has(i)).join(", "));
  const boot = read("src/assets/js/pages/leaderboards-boot.js");
  chk(/let kind = "timed";\s*let test = "time-60";/.test(boot) && /if \(TIME_SKILL_RE\.test\(params\.get\("board"\) \|\| ""\)\) import\("\.\/leaderboards-time-skill\.js"\);\s*else boot\(\);/.test(boot), "it opens on 60 seconds (or the board chosen last); Time typed and Skill have their own script, every other address is the board's");
  chk(/params\.get\("kind"\) \|\| location\.hash\.slice\(1\)/.test(boot) && /q\.set\("kind", kind\)/.test(boot), "Games and Endless are in the address too (?kind=games&pick=<id>, or #games)");
  chk(/try \{ localStorage\.setItem\(CHOICE_KEY, JSON\.stringify\(\{ kind, test, win, layout \}\)\); \} catch \{\}/.test(boot) && /try \{ return JSON\.parse\(localStorage\.getItem\(CHOICE_KEY\)/.test(boot), "every choice is kept in this browser, behind try and catch, as well as in the address");
  chk(/cell\(null, "lb__who", "th"\)/.test(boot) && /who\.setAttribute\("scope", "row"\)/.test(boot) && /tr\.setAttribute\("aria-current", "true"\)/.test(boot) && /span\("lb__you", "\(you\)"\)/.test(boot), "each row's typist is its header; your row is aria-current and says (you)");
  chk(/lb\.getHub\(l, \{ anonymous: !signed \}\)/.test(boot) && !/lb\.getMine\(\)/.test(boot) && /near: true/.test(boot), "the list asks GET /lb/hub (signed out without a cookie), and the places around yours near=1; your boards ask for nothing more");
  chk(!existsSync(join(ROOT, "src/assets/js/pages/leaderboards-hub.js")) && !existsSync(join(ROOT, "src/assets/js/pages/leaderboards-games-hub.js")), "the hub's scripts are gone");
  const css = read("src/assets/css/partials/pages/leaderboards.css");
  chk(!/\.chips?[{:\[ ,]/.test(css) && /\.lb-find \.lb__pop\{[^}]*align-self:flex-start/.test(css) && !/\.lb__pop\{[^}]*(text-overflow|overflow:hidden)/.test(css), "no row of chips: What, Which and Language are pop-up lists, and their words are never cut");
  chk(/\.lb-grid tr\.is-me > \*\{position:sticky;top:[^;]+;bottom:0/.test(css), "your row stays in view");
  const guide = squash(competePart("leaderboards"));
  chk(guide.includes("page opens on a board, this week's 60 seconds or the board chosen last, in the word list chosen last, with you on it.") && guide.includes("Change board, beside the board's name, opens every board in one sheet. There, a board is three choices away") && guide.includes("Choosing a board closes the sheet and shows it.") && guide.includes("Your boards is one line of up to four boards") && guide.includes("marked Open, with a button to take first place"), "the guide says what the page opens on, your boards, Change board with its three choices, and the open boards");
  chk(squash(read("src/privacy.md")).includes("asks the account service for the board on screen: its entries. It also asks for the same board's period before, for how it finished, and for the boards listed under Change board") && squash(read("src/privacy.md")).includes("Signed in, each carries your sign-in cookie, for your own entry and your blocks. Signed in, the [Ranked runs](/ranked/) page asks in the same way for your places and your rating."), "the privacy page says what the page asks for, and no more");
  const entry = read("src/changelog/release-202.md");
  chk(/^release: 202$/m.test(entry) && /^order: 224$/m.test(entry) && /^accounts: true$/m.test(entry), "202's entry on What's new is about accounts, order 224");
  const ranked = read("src/ranked.njk"), rb = read("src/assets/js/pages/ranked-boot.js");
  chk(/id="ranked-test"/.test(ranked) && /id="ranked-length"/.test(ranked) && /id="ranked-pn"/.test(ranked) && /<li class="rk-run ranked__run" id="ranked-\{\{ id \}\}" data-ranked-row="\{\{ id \}\}">/.test(ranked) && ["daily", "weekly", "time-60", "time-15", "words-50", "year"].every((b) => ranked.includes(`card("${b}"`)) && /\{% call card\("choice"/.test(ranked), "Ranked runs: a card per run (release 508), and Another run with the test, length and punctuation");
  chk(!/getMyRating/.test(rb) && /lb\.getMine\(\)/.test(rb) && /goalLabel\(me\)/.test(rb) && /go\.hidden = out/.test(rb) && />Sign in to get ranked</.test(ranked), "it asks for the places, a card's button is named for its goal, and signed out one Sign in stands for them all");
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
    chk(!/href=["']?\/leaderboards\//.test(site("index.html")), "no link to it");
  } else {
    chk(existsSync(file), "the page is built");
    const html = existsSync(file) ? site("leaderboards/index.html") : "";
    chk((/id=lb-kind/.test(html) || /id="lb-kind"/.test(html)) && /id="?lb-search"?/.test(html) && /id="?lb-stand"?/.test(html) && /<caption/.test(html), "with its controls, its search, your place and its table");
    const links = (html.match(/id="?lb-link-data"?[^>]*>([^<]*)</) || [])[1] || "";
    chk(/leaderboards\/games\/\?board=/.test(links) && /leaderboards\/endless\/\?board=/.test(links), "and the pages Games and Endless lead to");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## E. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const NAMES = ["BraveFinch", "CalmHeron", "SwiftWren", "KeenLynx", "BoldMarten", "RedKestrel", "DustyBadger"];
  const now = Date.now();
  const WEEK = (await import("../src/assets/js/engine/ranked.js")).periodOf("week", now);
  const row = (rank) => ({ rank, handle: NAMES[rank % 7] + rank, wpm: Math.round((150 - rank * 1.5) * 100) / 100, acc: 98.2, consistency: 80, at: new Date(now).toISOString(), layout: "qwerty", rankNo: 3, public: false, pic: null, proof: rank % 7 ? "p" : null });
  const ME = { rank: 41, handle: "QuietOtter", wpm: 88.4, acc: 98, consistency: 80, at: new Date(now).toISOString(), layout: "qwerty", rankNo: 3, public: false, pic: null, proof: "p" };
  const answer = (id, signedIn, period = WEEK, near = false) => {
    /* The top 30, or with near=1 the five places either side of 41st. */
    const entries = near ? Array.from({ length: 11 }, (_, i) => (36 + i === 41 ? ME : row(36 + i))) : Array.from({ length: 30 }, (_, i) => row(i + 1));
    return { board: id, period, layout: null, entries, total: 120, near, version: 2, now: new Date(now).toISOString(), ...(period === "all" ? {} : { resetsAt: new Date(now + 34 * 3600e3).toISOString() }),
      ...(signedIn ? { me: ME } : {}) };
  };
  /* GET /lb/hub: 60 seconds with 120 typists, 15 seconds with 5, the rest
     empty. */
  const hubOf = (lang, signedIn) => ({ lang, now: new Date(now).toISOString(), version: 2, boards: ["time-15", "time-30", "time-60", "time-120", "time-300", "time-600", "time-60-pn"].map((t) => {
    const board = lang === "en" ? t : `${t}-${lang}`;
    const total = t === "time-60" ? 120 : t === "time-15" ? 5 : 0;
    return { board, period: WEEK, total, leader: total ? { rank: 1, handle: "BraveFinch1", wpm: 148.5, acc: 99, runMs: 60000 } : null, ...(signedIn ? { me: t === "time-60" ? { rank: 41, wpm: 88.4 } : null } : {}) };
  }) });
  async function open({ width = 390, scheme = "light", signedIn = false, down = false, path = "/leaderboards/" } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block", colorScheme: scheme });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      const j = (o, st = 200) => r.fulfill({ status: st, contentType: "application/json", headers: cors, body: JSON.stringify(o) });
      if (u.pathname === "/auth/me") return signedIn ? j({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) : j({ error: "unauthenticated" }, 401);
      asked.push(u.pathname + u.search);
      if (down) return r.abort("connectionrefused");
      if (u.pathname === "/lb/hub") return j(hubOf(u.searchParams.get("lang") || "en", signedIn));
      if (u.pathname === "/lb/mine") return j({ now: new Date(now).toISOString(), entries: signedIn ? [{ board: "time-60", period: WEEK, wpm: 88.4, rank: 41, total: 120 }] : [] });
      /* GET /lb/find: the place and two either side (S3). Only the 120 names of this board are on it. */
      if (u.pathname === "/lb/find") {
        const want = (u.searchParams.get("handle") || "").toLowerCase();
        const at = Array.from({ length: 120 }, (_, i) => i + 1).find((r) => row(r).handle.toLowerCase() === want);
        if (!at) return j({ board: u.searchParams.get("board"), period: u.searchParams.get("period") || WEEK, handle: null, found: false, rank: null, entries: [], total: 0 });
        const lo = Math.max(1, at - 2), hi = Math.min(120, at + 2);
        return j({ board: u.searchParams.get("board"), period: u.searchParams.get("period") || WEEK, handle: row(at).handle, found: true, rank: at, entries: Array.from({ length: hi - lo + 1 }, (_, i) => row(lo + i)), total: 120 });
      }
      if (u.pathname.startsWith("/lb/")) return j(answer(decodeURIComponent(u.pathname.slice(4)), signedIn, u.searchParams.get("period") || WEEK, u.searchParams.get("near") === "1" && signedIn));
      return j({ error: "not_found" }, 404);
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() }));
    }
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p, asked };
  }
  const ready = (p) => p.waitForSelector("#lb-rows tr", { timeout: 10000 }).catch(() => {});
  const texts = (p) => p.evaluate(() => {
    const on = (id) => { const l = document.getElementById(id); return l && !l.closest("[hidden]") && l.selectedIndex >= 0 ? l.options[l.selectedIndex].textContent : null; };
    const tabs = document.getElementById("lb-periods");
    return {
      kind: on("lb-kind"), test: on("lb-test"), lang: (() => { const l = document.getElementById("lb-lang"); return l && !l.closest("[hidden]") && l.selectedIndex >= 0 ? l.options[l.selectedIndex].textContent : null; })(),
      heading: document.getElementById("lb-heading").textContent,
      reset: document.getElementById("lb-reset").textContent,
      seg: tabs.hidden ? null : [...tabs.querySelectorAll('[aria-selected="true"]')].map((b) => b.dataset.win).join(),
      tabs: tabs.hidden ? null : [...tabs.querySelectorAll("[role=tab]")].map((b) => b.textContent).join("|"),
      rows: [...document.querySelectorAll("#lb-rows tr")].map((r) => (r.classList.contains("lb__fold") ? (r.querySelector("button") ? "fold" : "shut") : r.dataset.rank)).join(","), search: location.search,
    };
  });
  {
    const { ctx, p, asked } = await open({ signedIn: true });
    await ready(p);
    await p.waitForFunction(() => document.querySelector('#lb-rows tr[data-rank="40"]'), null, { timeout: 8000 }).catch(() => {});
    const t = await texts(p);
    chk(t.kind === "Timed" && t.test === "60 seconds" && t.lang === "English" && t.seg === "week" && t.tabs === "This week|This season|All time" && /^Resets in \d+ d \d+ h$|^Resets in \d+ h \d+ min$/.test(t.reset), "it opens on Timed, 60 seconds, English, the This week tab, with when it resets", JSON.stringify(t));
    const top = Array.from({ length: 10 }, (_, i) => i + 1).join(",");
    chk(t.rows === `${top},fold,shut,36,37,38,39,40,41,42,43,44,45,46` && asked.some((x) => x.startsWith("/lb/time-60")) && asked.some((x) => /near=1/.test(x)), "the top ten, the places between folded (the top 30 opens, 31st to 35th cannot), and the five places either side of yours", t.rows);
    /* Your place, first on the page. */
    const stand = await p.evaluate(() => ({
      shown: !document.getElementById("lb-stand").hidden && !document.getElementById("lb-stand-main").hidden,
      title: document.getElementById("lb-stand-title").textContent, place: document.getElementById("lb-stand-place").textContent, note: document.getElementById("lb-stand-note").textContent, when: document.getElementById("lb-stand-when").textContent, gap: document.getElementById("lb-stand-gap").textContent,
      go: document.getElementById("lb-stand-go").textContent, href: document.getElementById("lb-stand-go").getAttribute("href"),
      first: document.getElementById("lb-stand").getBoundingClientRect().top < document.getElementById("lb-heading").getBoundingClientRect().top && document.getElementById("lb-heading").getBoundingClientRect().top < document.getElementById("lb-table").getBoundingClientRect().top,
    }));
    const above = 150 - 40 * 1.5, tenth = 150 - 10 * 1.5;
    chk(stand.shown && stand.first && stand.title === "Your place this week · 60 seconds · English" && stand.place === "41st of 120" && stand.note === "Starts this board’s ranked run" && stand.when === "This week" && stand.gap === `${speedText(above - 88.4, "wpm")} from 40th, ${speedText(tenth - 88.4, "wpm")} from the top ten.`
      && stand.go === "Try for 40th" && stand.href === "/practice/?ranked=time-60", "your place first, then the board's name and its table: 41st of 120, the gap to 40th and the top ten with exact speeds, and Try for 40th starts that run", JSON.stringify(stand));
    await p.waitForFunction(() => !document.getElementById("lb-stand-last").hidden, null, { timeout: 8000 }).catch(() => {});
    chk(/^Last week: you finished 41st of 120, /.test(await p.textContent("#lb-stand-last")), "beside it, how the week before finished", await p.textContent("#lb-stand-last"));
    /* Your boards: one line of small buttons, each opening its board. */
    await p.waitForFunction(() => !document.getElementById("lb-yours").hidden, null, { timeout: 8000 }).catch(() => {});
    const yours = await p.evaluate(() => [...document.querySelectorAll("#lb-yours-list > li > button.lb-yours__btn[data-board]")].map((b) => ({ name: b.textContent, board: b.dataset.board, current: b.getAttribute("aria-current"), top: Math.round(b.getBoundingClientRect().top) })));
    chk(yours.length >= 2 && yours.length <= 4 && yours[0].name === "60 seconds · English" && yours[0].board === "time-60" && yours[0].current === "true"
      && yours[1].name === "Daily · English" && yours[1].board === "daily" && yours[1].current === null && new Set(yours.map((y) => y.top)).size === 1,
      "your boards: one line of up to four buttons, the setup you type and the Daily, each named for its board, the one shown marked current", JSON.stringify(yours));
    chk(!asked.some((x) => x.startsWith("/lb/mine")), "your boards ask the service for nothing more", asked.join(", "));
    await p.click('#lb-yours-list [data-board="daily"]');
    await p.waitForFunction(() => /board=daily/.test(location.search), null, { timeout: 8000 }).catch(() => {});
    chk(await p.evaluate(() => /board=daily/.test(location.search) && document.querySelector('#lb-yours-list [data-board="daily"]').getAttribute("aria-current") === "true" && !document.querySelector('#lb-yours-list [data-board="time-60"]').hasAttribute("aria-current")), "one press on a board of yours shows it, and marks it current");
    await p.click('#lb-yours-list [data-board="time-60"]');
    await p.waitForFunction(() => /board=time-60/.test(location.search) && document.querySelector('#lb-rows tr[data-rank="40"]'), null, { timeout: 8000 }).catch(() => {});
    /* Change board: one sheet, a real dialog. */
    const shut = await p.evaluate(() => ({ open: document.getElementById("lb-find").open, head: !document.getElementById("lb-boardhead").hidden, heading: document.getElementById("lb-heading").textContent, change: document.getElementById("lb-change").textContent.trim(), pops: document.getElementById("lb-kind").getClientRects().length }));
    chk(!shut.open && shut.head && shut.heading === "60-second test" && shut.change === "Change board" && shut.pops === 0, "the board's name with Change board beside it, and no choices on the page", JSON.stringify(shut));
    await p.focus("#lb-change");
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => document.getElementById("lb-find").open, null, { timeout: 5000 }).catch(() => {});
    const opened = await p.evaluate(() => ({ open: document.getElementById("lb-find").open, modal: document.getElementById("lb-find").matches(":modal"), focus: document.activeElement && document.activeElement.id, name: document.getElementById("lb-find").getAttribute("aria-labelledby") }));
    chk(opened.open && opened.modal && opened.focus === "lb-find-title" && opened.name === "lb-find-title", "Change board opens its sheet as a modal dialog, and focus moves to its title", JSON.stringify(opened));
    await p.keyboard.press("Escape");
    await p.waitForTimeout(200);
    const back = await p.evaluate(() => ({ open: document.getElementById("lb-find").open, focus: document.activeElement && document.activeElement.id }));
    chk(!back.open && back.focus === "lb-change", "Escape closes it, and focus goes back to Change board", JSON.stringify(back));
    const openFind = async () => { await p.click("#lb-change"); await p.waitForFunction(() => document.getElementById("lb-find").open, null, { timeout: 5000 }).catch(() => {}); };
    await openFind();
    await p.click("#lb-find [data-lb-find-close]");
    chk(await p.evaluate(() => !document.getElementById("lb-find").open && document.activeElement && document.activeElement.id === "lb-change"), "Close closes it too, focus back on Change board");
    await openFind();
    /* The list: typists first, then the open boards. */
    await p.waitForFunction(() => !document.getElementById("lb-list").hidden && document.querySelectorAll("#lb-list .lb-list__facts").length > 0, null, { timeout: 8000 }).catch(() => {});
    const list = await p.evaluate(() => [...document.querySelectorAll("#lb-list .lb-list__item")].map((li) => `${li.querySelector(".lb-list__name").textContent}:${(li.querySelector(".lb-list__facts") || {}).textContent || ""}:${(li.querySelector(".lb-list__go") || {}).textContent || ""}`));
    chk(list.length === 7 && /^60 seconds:120 typists this week · 1st BraveFinch1, .+ · you 41st:Type$/.test(list[0]) && /^15 seconds:5 typists this week/.test(list[1]) && list.slice(2).every((x) => /:Open:Take 1st place$/.test(x)), "in the sheet, the boards of the kind: those with typists first, with how many, first place and your place, then the empty ones, Open, with Take 1st place", JSON.stringify(list));
    chk(await p.evaluate(() => /ranked=time-30/.test([...document.querySelectorAll("#lb-list .lb-list__go")].map((a) => a.getAttribute("href")).join(" "))), "Take 1st place starts that run");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(150);
    /* The table. */
    const table = await p.evaluate(() => {
      const t = document.getElementById("lb-table");
      const me = t.querySelector("tr.is-me");
      return {
        caption: t.caption ? t.caption.textContent : "", cols: [...t.tHead.querySelectorAll("th[scope=col]")].map((h) => h.textContent.trim()),
        rowHeads: [...t.tBodies[0].querySelectorAll("tr[data-rank]")].every((r) => r.querySelector("th[scope=row]")),
        me: me ? { current: me.getAttribute("aria-current"), you: (me.querySelector(".lb__you") || {}).textContent, act: (me.querySelector(".lb__act a") || {}).textContent } : null,
        race: (t.querySelector('tr[data-rank="40"] .lb__act button') || {}).getAttribute ? t.querySelector('tr[data-rank="40"] .lb__act button').getAttribute("aria-label") : "",
        watch: (t.querySelector('tr[data-rank="1"] .lb__act button') || {}).getAttribute ? t.querySelector('tr[data-rank="1"] .lb__act button').getAttribute("aria-label") : "",
        fold: (t.querySelector(".lb__fold button") || {}).textContent, foldExpanded: (t.querySelector(".lb__fold button") || { getAttribute: () => "" }).getAttribute("aria-expanded"),
        shut: (t.querySelector(".lb__fold .lb__fold-text") || {}).textContent,
        focusable: [...t.querySelectorAll("button, a")].every((b) => b.tabIndex >= 0),
      };
    });
    chk(table.caption === "This week · 60 seconds · English · everyone · 120 typists" && table.cols.join("|") === "Place|Typist|Speed, wpm|Accuracy|When|Action" && table.rowHeads, "a real table: its caption, a header for each column, and each row's typist its header", JSON.stringify(table));
    chk(table.me && table.me.current === "true" && table.me.you === "(you)" && /Try again/.test(table.me.act || "") && /^Race QuietOtter|^Race /.test(table.race) && /^Watch /.test(table.watch) && table.focusable, "your row is marked in words and for a screen reader, with Try again; Race on the place above yours, Watch on a replay; every control reachable by the keyboard", JSON.stringify(table));
    chk(table.fold === "20 places between" && table.foldExpanded === "false" && table.shut === "5 places between", "the folds say how many places they hold", JSON.stringify(table));
    await p.click(".lb__fold button");
    await p.waitForFunction(() => document.querySelector('#lb-rows tr[data-rank="11"]'), null, { timeout: 5000 }).catch(() => {});
    chk(await p.evaluate(() => !!document.querySelector('#lb-rows tr[data-rank="11"]') && !!document.querySelector('#lb-rows tr[data-rank="30"]') && document.activeElement && document.activeElement.closest('tr[data-rank="11"]')), "a fold opens to its places, and the focus goes to the first");
    /* Your row stays in view. */
    const kept = await p.evaluate(async () => {
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const top = document.getElementById("lb-table").getBoundingClientRect().top;
      window.scrollTo(0, window.scrollY + top - 80);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const r = document.querySelector("#lb-rows tr.is-me th").getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, h: innerHeight };
    });
    chk(kept.top >= 0 && kept.bottom <= kept.h + 1, "your row stays in view while the board scrolls past it", JSON.stringify(kept));
    /* The keyboard on a pop-up list, in the sheet. */
    await openFind();
    const keys = await p.evaluate(() => {
      const sel = ["lb-kind", "lb-test", "lb-lang"].map((id) => document.getElementById(id));
      return { stops: sel.filter((e) => e.tagName === "SELECT" && e.tabIndex === 0).length, kind: sel[0].value };
    });
    await p.focus("#lb-kind");
    await p.keyboard.press("ArrowDown");
    await p.waitForFunction(() => document.getElementById("lb-kind").value === "words", null, { timeout: 5000 }).catch(() => {});
    chk(keys.stops === 3 && keys.kind === "timed" && (await p.evaluate(() => document.getElementById("lb-kind").value)) === "words", "each pop-up list is one stop for the Tab key; the arrow keys move along its options", JSON.stringify(keys));
    /* The choices. */
    await p.selectOption("#lb-kind", "words");
    await p.waitForFunction(() => /words-50/.test(location.search), null, { timeout: 8000 }).catch(() => {});
    chk(/board=words-50/.test((await texts(p)).search) && (await texts(p)).test === "50 words", "What changes the board and the address");
    chk(await p.evaluate(() => document.getElementById("lb-find").open), "What keeps the sheet open, for Which");
    await p.selectOption("#lb-test", "words-100");
    await p.waitForFunction(() => !document.getElementById("lb-find").open, null, { timeout: 5000 }).catch(() => {});
    chk(await p.evaluate(() => !document.getElementById("lb-find").open && document.activeElement && document.activeElement.id === "lb-change"), "choosing a board closes the sheet and shows it, focus back on Change board");
    await openFind();
    await p.selectOption("#lb-lang", "pl");
    await p.waitForFunction(() => /words-100-pl/.test(location.search), null, { timeout: 8000 }).catch(() => {});
    chk((await texts(p)).search === "?board=words-100-pl" && (await texts(p)).heading === "100-word test, Polish", "Which and Language too, and the board's name follows", JSON.stringify(await texts(p)));
    chk(await p.evaluate(() => document.getElementById("lb-find").open && document.getElementById("lb-pop-lang").querySelector(".pop__text").textContent === "Polish"), "Language keeps the sheet open, its pop-up showing the language chosen");
    await p.keyboard.press("Escape");
    chk(await p.evaluate(() => { try { const c = JSON.parse(localStorage.getItem("tt:lb-choice")); return c.kind === "words" && c.test === "words-100" && localStorage.getItem("tt:lb-lang") === "pl"; } catch { return false; } }), "and each choice is remembered in this browser");
    await p.click('#lb-periods [data-win="all"]');
    /* The address changes before the board's answer clears the reset. */
    await p.waitForFunction(() => /period=all/.test(location.search) && !document.getElementById("lb-reset").textContent, null, { timeout: 8000 }).catch(() => {});
    chk(/period=all/.test((await texts(p)).search) && (await texts(p)).reset === "" && (await texts(p)).seg === "all", "the All time tab: its period in the address, and no reset", JSON.stringify(await texts(p)));
    await openFind();
    await p.selectOption("#lb-kind", "daily");
    await p.waitForFunction(() => /daily/.test(location.search) && /^Resets in/.test(document.getElementById("lb-reset").textContent), null, { timeout: 8000 }).catch(() => {});
    const d = await texts(p);
    chk(d.kind === "Daily" && d.test === null && d.tabs === "Today" && d.seg === "day" && /^Resets in/.test(d.reset), "the Daily has no Which, one tab, Today, and its own reset", JSON.stringify(d));
    await p.selectOption("#lb-kind", "code");
    await p.waitForFunction(() => /code-/.test(location.search), null, { timeout: 8000 }).catch(() => {});
    chk((await texts(p)).lang === null && /^[A-Z]/.test((await texts(p)).test || ""), "Code's Which is the language of the code, with no Language");
    /* Search, in the sheet. */
    await p.fill("#lb-search", "60 polish");
    const hits = await p.evaluate(() => ({ list: [...document.querySelectorAll("#lb-search-results .lb-search__hit")].map((b) => b.textContent), said: document.getElementById("lb-search-said").textContent }));
    chk(hits.list[0] === "60 seconds, Polish" && /^\d+ boards? found\.$/.test(hits.said), "the search finds a board by words, and says how many", JSON.stringify(hits));
    await p.press("#lb-search", "Enter");
    await p.waitForFunction(() => /board=time-60-pl/.test(location.search), null, { timeout: 8000 }).catch(() => {});
    chk(/board=time-60-pl/.test(await p.evaluate(() => location.search)) && (await texts(p)).lang === "Polish", "Enter shows the first board found, and the choices follow it");
    chk(await p.evaluate(() => !document.getElementById("lb-find").open), "and closes the sheet");
    await openFind();
    await p.fill("#lb-search", "zzzz");
    chk((await p.textContent("#lb-search-said")) === "No board has those words." && await p.evaluate(() => document.getElementById("lb-search-results").hidden), "nothing found says so");
    await p.fill("#lb-search", "");
    await p.selectOption("#lb-kind", "games");
    chk(await p.evaluate(() => !document.getElementById("lb-link").hidden && document.getElementById("lb-board").hidden && /leaderboards\/games\//.test(document.getElementById("lb-link-a").getAttribute("href"))), "Games leads to its page");
    await p.selectOption("#lb-kind", "endless");
    chk(await p.evaluate(() => /leaderboards\/endless\//.test(document.getElementById("lb-link-a").getAttribute("href")) && /kind=endless/.test(location.search)), "Endless too");
    await p.selectOption("#lb-kind", "service");
    const sv = await p.evaluate(() => ({ path: location.pathname, link: !document.getElementById("lb-link").hidden, board: document.getElementById("lb-board").hidden, name: document.getElementById("lb-link-name").textContent, href: document.getElementById("lb-link-a").getAttribute("href"), which: document.getElementById("lb-which").hidden }));
    chk(sv.path === "/leaderboards/" && sv.link && sv.board && sv.name === "Service board" && sv.href === "/leaderboards/service/" && sv.which, "Service (release 311) shows one row, Service board, to its own page, and the board is hidden; nothing navigates until the row is pressed", JSON.stringify(sv));
    await Promise.all([p.waitForURL(/\/leaderboards\/service\//, { timeout: 15000 }).catch(() => {}), p.click("#lb-list a")]);
    chk(/\/leaderboards\/service\/$/.test(await p.evaluate(() => location.pathname)), "pressing its row in the sheet opens the Service page", await p.evaluate(() => location.pathname));
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open({ path: "/leaderboards/?board=words-50&period=all" });
    await ready(p);
    const t = await texts(p);
    chk(t.kind === "Words" && t.test === "50 words" && t.seg === "all", "an old address opens its board", JSON.stringify(t));
    chk(await p.evaluate(() => document.getElementById("lb-stand-main").hidden && document.getElementById("lb-yours").hidden), "signed out: no place of your own and no Your boards");
    chk(!asked.some((x) => x.startsWith("/lb/mine")), "and nothing of yours is asked for", asked.join(", "));
    const { p: q } = { p: await ctx.newPage() };
    await q.goto(`${B}/leaderboards/?board=daily-pl`, { waitUntil: "load" });
    await q.waitForSelector("#lb-rows tr", { timeout: 10000 }).catch(() => {});
    chk((await texts(q)).kind === "Daily" && (await texts(q)).lang === "Polish", "and so does a language's daily board");
    await ctx.close();
  }
  for (const width of [320, 390, 1440]) {
    const { ctx, p } = await open({ width, signedIn: true });
    await ready(p);
    await p.waitForTimeout(300);
    const page = await p.evaluate(() => {
      const ys = [...document.querySelectorAll("#lb-yours-list .lb-yours__btn")];
      const list = document.getElementById("lb-yours-list");
      const head = document.getElementById("lb-boardhead").getBoundingClientRect(), change = document.getElementById("lb-change").getBoundingClientRect();
      return { yours: ys.length, yoursLines: new Set(ys.map((b) => Math.round(b.offsetTop))).size, yoursCut: ys.filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent), yoursX: getComputedStyle(list).overflowX,
        yoursOut: ys.filter((b) => { const r = b.getBoundingClientRect(); return r.left < -0.5 || r.right > innerWidth + 0.5; }).map((b) => b.textContent),
        change: Math.round(change.height), changeIn: change.right <= innerWidth + 0.5 && change.top >= head.top - 0.5 };
    });
    chk(page.yours >= 2 && !page.yoursCut.length && !page.yoursOut.length && page.yoursX === "visible" && page.change >= 44 && page.changeIn, `at ${width} px: your boards wrap rather than scroll, every button whole on the screen (release 568), no button's words cut; Change board 44 px, beside the board's name`, JSON.stringify(page));
    await p.click("#lb-change");
    await p.waitForFunction(() => document.getElementById("lb-find").open, null, { timeout: 5000 }).catch(() => {});
    await p.waitForTimeout(300);
    const m = await p.evaluate(() => {
      const sheetBox = document.getElementById("lb-find").getBoundingClientRect();
      const rows = ["lb-pop-kind", "lb-pop-test", "lb-pop-lang"].map((id) => document.getElementById(id)).filter((r) => r.getClientRects().length).map((r) => {
        const t = r.querySelector(".pop__text"), b = r.getBoundingClientRect();
        return { id: r.id, h: Math.round(b.height), top: Math.round(b.top), cut: t.scrollWidth > t.clientWidth + 1 || getComputedStyle(t).textOverflow === "ellipsis", inSheet: b.left >= sheetBox.left - 0.5 && b.right <= sheetBox.right + 0.5 };
      });
      const tabs = document.getElementById("lb-periods");
      const tabTops = new Set([...tabs.querySelectorAll("[role=tab]")].map((b) => Math.round(b.offsetTop)));
      const pop = document.getElementById("lb-pop-lang"), popText = pop.querySelector(".pop__text"), sheet = document.getElementById("lb-find").getBoundingClientRect();
      const box = document.getElementById("lb-search"), icon = document.querySelector(".lb-search__icon .icon");
      const clear = icon.getBoundingClientRect().right + 2 <= box.getBoundingClientRect().left + parseFloat(getComputedStyle(box).paddingLeft);
      const lang = { clear, h: Math.round(pop.getBoundingClientRect().height), cut: popText.scrollWidth > popText.clientWidth + 1 || getComputedStyle(popText).textOverflow === "ellipsis", options: document.getElementById("lb-lang").options.length, inSheet: sheet.left >= -0.5 && sheet.right <= innerWidth + 0.5 };
      const targets = [...document.querySelectorAll(".lb-tab, .lb__fold-btn, .lb__play, .lb__filters-open, .lb-stand__go, .lb-list__go, .lb-yours__btn, .lb__change, .lb-find .pop, .lb__act-btn, .lb-search__box")].filter((e) => e.getClientRects().length).map((e) => Math.round(e.getBoundingClientRect().height));
      const names = [...document.querySelectorAll(".lb__open")].every((o) => o.scrollWidth <= o.clientWidth + 1);
      return { rows, lang, tabLines: tabTops.size, targets: Math.min(...targets), names, wide: document.documentElement.scrollWidth - innerWidth,
        acc: getComputedStyle(document.querySelector("#lb-table td.lb__acc")).display, when: getComputedStyle(document.querySelector("#lb-table td.lb__when")).display,
        act: getComputedStyle(document.querySelector("#lb-table td.lb__act")).display, actHead: getComputedStyle(document.querySelector("#lb-table th.lb__act")).display,
        actWord: (() => { const w = document.querySelector("#lb-table .lb__act-word"); const r = w.getBoundingClientRect(); return r.width > 1 ? "shown" : "hidden"; })(),
        rk: (() => { const k = document.querySelector(".lb__rk"), cs = getComputedStyle(k), r = k.getBoundingClientRect(); return { display: cs.display, hidden: cs.position === "absolute" && r.width <= 1 && r.height <= 1, text: k.textContent }; })() };
    });
    chk(m.rows.length === 3 && m.rows.every((r, i) => r.h >= 44 && !r.cut && r.inSheet && (i === 0 || r.top > m.rows[i - 1].top)) && m.tabLines === 1, `at ${width} px: in the sheet, What, Which and Language are three pop-up lists one under another, 44 px, no name cut; the tabs on one line`, JSON.stringify(m.rows));
    chk(m.lang.clear, `at ${width} px: the search's words start clear of its icon`, JSON.stringify(m.lang));
    chk(m.lang.h >= 44 && !m.lang.cut && m.lang.options >= 30 && m.lang.inSheet, `at ${width} px: Language is one pop-up list of every language, 44 px, its name never cut, and the sheet fits the screen`, JSON.stringify(m.lang));
    chk(m.targets >= 44 && m.names && m.wide <= 0, `at ${width} px: 44 px targets, no name cut, no sideways scroll of the page`, JSON.stringify({ targets: m.targets, names: m.names, wide: m.wide }));
    /* The rank's name leaves only the eye (release 252): a screen reader
       still hears it, since the patch on the picture says nothing. */
    chk(width < 400 ? m.acc === "none" && m.rk.display !== "none" && m.rk.hidden && !!m.rk.text : m.acc !== "none" && m.rk.display !== "none" && !m.rk.hidden, width < 400 ? "below 400 px accuracy leaves the row, and the rank title is hidden from the eye only" : "above 400 px the row has them", JSON.stringify(m.rk));
    chk(width < 480 ? m.when === "none" && m.act === "none" && m.actHead === "none" : width < 640 ? m.when === "none" && m.act !== "none" && m.actWord === "hidden" : m.when !== "none" && m.act !== "none" && m.actWord === "shown",
      width < 480 ? "below 480 px When and the action leave the row (its sheet holds Watch and Race), so the name keeps its line" : width < 640 ? "below 640 px When leaves the row, and an action is its icon, its words still its name" : "from 640 px the row has When and the action's words", JSON.stringify({ when: m.when, act: m.act, actWord: m.actWord }));
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ down: true });
    await p.waitForFunction(() => !document.getElementById("lb-status").hidden && !/^Loading/.test(document.getElementById("lb-status").textContent), null, { timeout: 15000 }).catch(() => {});
    const said = await p.evaluate(() => document.getElementById("lb-status").textContent);
    chk(said === "The service could not be reached. Check your connection and try again.", "without the service, one line says so", said);
    await ctx.close();
  }
  /* H. Find a codename (S3): the field above the board; a codename and
     Enter draws the place and the two either side, the found row marked
     in class and in words; a name that is not there says so. */
  console.log("\n## H. Find a codename, at 390 and 1440 px");
  for (const width of [390, 1440]) {
    const { ctx, p, asked } = await open({ width, signedIn: true });
    await ready(p);
    await p.waitForFunction(() => document.querySelector('#lb-rows tr[data-rank="40"]'), null, { timeout: 8000 }).catch(() => {});
    const box = await p.evaluate(() => {
      const h = document.getElementById("lb-findname");
      const input = h && h.querySelector("input");
      const label = h && h.querySelector("label");
      const buttons = h ? [...h.querySelectorAll("button:not([hidden])")] : [];
      const table = document.getElementById("lb-table");
      return {
        label: label ? label.textContent : null, linked: !!(label && input && label.htmlFor === input.id),
        off: input ? [input.autocomplete, input.spellcheck, input.getAttribute("autocapitalize")].join() : null,
        h: input ? input.getBoundingClientRect().height : 0, buttons: buttons.map((b) => `${b.textContent}:${Math.round(b.getBoundingClientRect().height)}`),
        above: !!(h && table && h.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING),
        yours: !!(h && h.querySelector(".lb-find__yours:not([hidden])")),
      };
    });
    chk(box.label === "Find a codename" && box.linked && box.off === "off,false,off" && box.h >= 44 && box.above, `${width}: a labeled field above the board, 44 px, with nothing guessed for it`, JSON.stringify(box));
    chk(box.buttons.some((b) => /^Find:(4[4-9]|[5-9]\d)$/.test(b)) && box.yours && box.buttons.some((b) => /^Your place:(4[4-9]|[5-9]\d)$/.test(b)), `${width}: Find and, since your row is on the board, Your place, each 44 px or more`, JSON.stringify(box.buttons));
    /* The codename, typed, then Enter. */
    await p.fill("#lb-findname input", "redkestrel12");
    await p.press("#lb-findname input", "Enter");
    await p.waitForSelector("#lb-findname .lb-find__block tr.is-found", { timeout: 8000 }).catch(() => {});
    const got = await p.evaluate(() => {
      const b = document.querySelector("#lb-findname .lb-find__block");
      const rows = b ? [...b.querySelectorAll("tbody tr")] : [];
      const f = b && b.querySelector("tr.is-found");
      return {
        shown: !!b && !b.hidden, ranks: rows.map((r) => r.dataset.rank).join(","), found: f ? f.dataset.rank : null,
        word: f ? !!f.querySelector(".visually-hidden") && f.querySelector(".visually-hidden").textContent === "Found: " : false, current: f ? f.getAttribute("aria-current") : null,
        clear: !!(b && [...b.querySelectorAll("button")].some((x) => x.textContent === "Clear")), focused: !!(f && document.activeElement === f),
        said: document.querySelector("#lb-findname [role=status]").textContent, wide: document.documentElement.scrollWidth > innerWidth,
      };
    });
    chk(got.shown && got.ranks === "10,11,12,13,14" && got.found === "12" && got.word && got.current === null && got.clear && got.focused && !got.said && !got.wide,
      `${width}: Enter draws the place and the two either side, the found row marked in words and in class, with Clear`, JSON.stringify(got));
    chk(asked.some((x) => /^\/lb\/find\?/.test(x) && /board=time-60(&|$)/.test(x) && /handle=redkestrel12/.test(x) && /period=/.test(x)), `${width}: it asks GET /lb/find for the board and period on screen`, asked.filter((x) => /find/.test(x)).join(" | "));
    /* Clear takes the block away. */
    await p.click("#lb-findname .lb-find__clear");
    chk(await p.evaluate(() => document.querySelector("#lb-findname .lb-find__block").hidden && document.querySelectorAll("#lb-findname tr.is-found").length === 0), `${width}: Clear removes the rows`);
    /* A name that is not there, and one that is not a codename. */
    await p.fill("#lb-findname input", "NobodyHere");
    await p.press("#lb-findname input", "Enter");
    await p.waitForFunction(() => /NobodyHere/.test(document.querySelector("#lb-findname [role=status]").textContent), null, { timeout: 8000 }).catch(() => {});
    const none = await p.evaluate(() => ({ said: document.querySelector("#lb-findname [role=status]").textContent, hidden: document.querySelector("#lb-findname .lb-find__block").hidden }));
    chk(none.said === "No one with the codename NobodyHere is on this board." && none.hidden, `${width}: a codename that is not there says so`, JSON.stringify(none));
    await p.fill("#lb-findname input", "no good!");
    await p.press("#lb-findname input", "Enter");
    chk(await p.evaluate(() => document.querySelector("#lb-findname [role=status]").textContent) === "A codename is letters, digits, and hyphens.", `${width}: a bad codename says what a codename is`);
    /* Your place scrolls to your row and focuses it. */
    await p.click("#lb-findname .lb-find__yours");
    chk(await p.evaluate(() => { const r = document.querySelector("#lb-rows tr.is-me"); return !!r && document.activeElement === r; }), `${width}: Your place focuses your own row`);
    await ctx.close();
  }
  /* F. Only the row opens a run (release 250; the owner, November 30,
     2026, on an iPhone: "Just about every button on this page opens the
     user's run there instead of doing what they say. Also clicking in
     the open white space also opens the user's run."). The row's
     button carried a layer stretched over the row by the row's
     position: relative, which Safari does not honor on a table row, so
     the layer covered the page. Chromium honors it, so the layer itself
     is held absent here, and each control and the white space are
     pressed where a finger would press them. The board is the owner's:
     one entry, their own, at 83.84 wpm, with a flag. */
  console.log("\n## F. Only the row opens a run, its exact speed, and the flag beside (you)");
  {
    const ME = TEST_OWNER_HANDLE;
    const own = () => ({ rank: 1, handle: ME, wpm: 83.84, acc: 97.5, consistency: 80, at: new Date(now).toISOString(), layout: "qwerty", rankNo: 3, public: false, pic: null, proof: null });
    async function openOwn({ width, unit = "wpm", noPole = false }) {
      const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block" });
      /* Without the pole (a picture under 28 px, or a browser without
         :has), the flag after the codename shows: it too keeps its room. */
      if (noPole) await ctx.addInitScript(() => { document.addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = ".disc__pole{display:none!important}"; document.head.append(s); }); });
      const p = await ctx.newPage();
      p.on("pageerror", (e) => errors.push(`F ${width}: ${String(e).slice(0, 200)}`));
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        const j = (o, st = 200) => r.fulfill({ status: st, contentType: "application/json", headers: cors, body: JSON.stringify(o) });
        if (u.pathname === "/auth/me") return j({ user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (u.pathname.startsWith("/lb/")) {
          const period = u.searchParams.get("period") || "2026-W48";
          return j({ board: decodeURIComponent(u.pathname.slice(4)), period, layout: null, entries: [own()], total: 1, version: 1, now: new Date(now).toISOString(),
            ...(period === "all" ? {} : { resetsAt: new Date(now + 6 * 864e5 + 14 * 3600e3).toISOString() }), me: own() });
        }
        return j({ error: "not_found" }, 404);
      });
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((me) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })), ME);
      await p.evaluate(async (unit) => {
        const m = await import("/assets/js/profiles.js");
        m.updateActive((x) => {
          x.preferences = { ...(x.preferences || {}), outfit: ["flag-cc-us"], speedUnit: unit };
          x.depot = { bought: { "flag-cc-us": { at: new Date(Date.now() - 864e5).toISOString(), price: 50 } }, banked: {}, drops: {} };
          return x;
        });
      }, unit);
      await p.goto(`${B}/leaderboards/`, { waitUntil: "load" });
      await p.waitForSelector("#lb-rows tr.lb__row", { timeout: 10000 }).catch(() => {});
      await p.waitForFunction(() => !document.getElementById("lb-play").hidden, null, { timeout: 8000 }).catch(() => {});
      await p.waitForTimeout(700); /* the flag's pairing runs a frame, then 400 ms, after the row */
      return { ctx, p };
    }
    const sheetOpen = (p) => p.evaluate(() => !!document.querySelector("#lb-entry[open]"));
    const centre = (p, sel) => p.evaluate((s) => {
      const e = document.querySelector(s);
      if (!e || !e.getClientRects().length) return null;
      e.scrollIntoView({ block: "center" });
      const r = e.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, sel);
    /* What a finger at the middle of a control lands on: the control
       itself, never the row or anything stretched from it. */
    const lands = (p, sel) => p.evaluate((s) => {
      const e = document.querySelector(s);
      if (!e || !e.getClientRects().length) return "absent";
      e.scrollIntoView({ block: "center" });
      const r = e.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return hit && (hit === e || e.contains(hit) || hit.contains(e)) && !hit.closest("#lb-rows") ? "ok" : (hit ? `${hit.tagName}.${hit.className}` : "nothing");
    }, sel);
    for (const width of [390, 1440]) {
      for (const noPole of [false, true]) {
        const unit = width === 390 && noPole ? "cpm" : "wpm";
        const { ctx, p } = await openOwn({ width, unit, noPole });
        const where = `at ${width} px${noPole ? ", the flag after the codename" : ", the flag on its pole"}`;
        const base = await p.evaluate(() => ({
          rows: document.querySelectorAll("#lb-rows tr.lb__row").length, mine: !!document.querySelector("#lb-rows tr.is-me .lb__you"),
          summary: document.getElementById("lb-caption").textContent.trim(), wpm: (document.querySelector("#lb-rows tr.is-me .lb__wpm") || {}).textContent,
          layer: [...document.querySelectorAll("#lb-rows *")].some((n) => ["::before", "::after"].some((ps) => { const c = getComputedStyle(n, ps); return c.content !== "none" && c.content !== "normal" && c.position === "absolute" && !n.closest(".lb__disc"); })),
        }));
        chk(base.rows === 1 && base.mine && / · 1 typist$/.test(base.summary), `${where}: the owner's board, one row, their own`, JSON.stringify(base));
        chk(!base.layer, `${where}: nothing in a row is stretched over the page by a positioned layer`);
        if (width === 390 && !noPole) chk(base.wpm === "83.84", "the row shows the board's speed to two places, as it keeps it (release 257)", base.wpm);
        /* Each control lands on itself. */
        const controls = ["#lb-play", "#lb-filters-open", "#lb-pin", "#lb-more-open", "#lb-change", '#lb-periods [data-win="all"]', '#lb-periods [data-win="week"]'];
        const landed = {};
        for (const sel of controls) landed[sel] = await lands(p, sel);
        await p.click("#lb-change");
        await p.waitForFunction(() => document.getElementById("lb-find").open, null, { timeout: 5000 }).catch(() => {});
        /* The sheet rises from below the edge: pressed once it has come to rest. */
        await p.evaluate(() => Promise.all(document.getElementById("lb-find").getAnimations().map((x) => x.finished.catch(() => {}))));
        for (const sel of ["#lb-pop-kind", "#lb-pop-test", "#lb-pop-lang", "#lb-search"]) landed[sel] = await lands(p, sel);
        await p.keyboard.press("Escape");
        await p.waitForTimeout(200);
        const missed = Object.entries(landed).filter(([s, v]) => v !== "ok" && !(v === "absent" && s === "#lb-pin"));
        chk(!missed.length, `${where}: a press on Play, More filters, Pin, More, Change board and the tabs lands on it, not on the row; in the sheet, What, Which, Language and the search`, JSON.stringify(landed));
        /* Pressed, each does its own job, and none opens the run. */
        const did = {};
        for (const [sel, sheet] of [["#lb-filters-open", "#lb-filters"], ["#lb-more-open", "#lb-more"], ["#lb-change", "#lb-find"]]) {
          const c = await centre(p, sel);
          if (!c) { did[sel] = "absent"; continue; }
          await p.mouse.click(c.x, c.y);
          await p.waitForTimeout(250);
          did[sel] = { own: await p.evaluate((s) => !!document.querySelector(`${s}[open]`), sheet), run: await sheetOpen(p) };
          await p.keyboard.press("Escape");
          await p.waitForTimeout(250);
        }
        for (const sel of ["#lb-pin", '#lb-periods [data-win="all"]']) {
          const c = await centre(p, sel);
          if (!c) { did[sel] = "absent"; continue; }
          await p.mouse.click(c.x, c.y);
          await p.waitForTimeout(300);
          did[sel] = { run: await sheetOpen(p) };
          await p.keyboard.press("Escape");
          if (await sheetOpen(p)) await p.evaluate(() => document.getElementById("lb-entry").close());
        }
        await p.waitForFunction(() => /period=all/.test(location.search), null, { timeout: 5000 }).catch(() => {});
        did.period = /period=all/.test(await p.evaluate(() => location.search));
        await p.click('#lb-periods [data-win="week"]').catch(() => {});
        await p.waitForSelector("#lb-rows tr.lb__row", { timeout: 8000 }).catch(() => {});
        await p.waitForTimeout(300);
        chk(did["#lb-filters-open"].own && !did["#lb-filters-open"].run && did["#lb-more-open"].own && !did["#lb-more-open"].run && did["#lb-change"].own && !did["#lb-change"].run
          && Object.values(did).every((v) => v === true || v === "absent" || !v.run) && did.period,
          `${where}: More filters, More and Change board open their own sheets, All time changes the period, and Pin and the tabs open no run`, JSON.stringify(did));
        /* White space: beside the pop-up buttons, between the board and
           Play, beside Play, and under the foot. */
        const blanks = await p.evaluate(() => {
          window.scrollTo(0, 0);
          const r = (id) => document.getElementById(id).getBoundingClientRect();
          const out = [];
          const bar = document.querySelector(".lb__tabs-bar").getBoundingClientRect();
          const tabs = document.getElementById("lb-periods").getBoundingClientRect(), more = r("lb-filters-open");
          if (tabs.right + 24 < more.left) out.push({ x: (tabs.right + more.left) / 2, y: bar.top + bar.height / 2 });
          const table = r("lb-table"), foot = document.querySelector(".lb__foot").getBoundingClientRect();
          out.push({ x: 8, y: (table.bottom + foot.top) / 2 });
          const play = r("lb-play");
          out.push({ x: Math.max(4, play.left / 2), y: play.top + play.height / 2 });
          out.push({ x: innerWidth / 2, y: Math.min(innerHeight - 4, foot.bottom + 12) });
          return out.map((pt) => ({ ...pt, hit: (() => { const h = document.elementFromPoint(pt.x, pt.y); return h ? `${h.tagName}${h.id ? "#" + h.id : ""}` : ""; })() }));
        });
        const opened = [];
        for (const pt of blanks) {
          if (/^(A|BUTTON|SELECT|INPUT|LABEL)\b/.test(pt.hit)) continue;
          await p.mouse.click(pt.x, pt.y);
          await p.waitForTimeout(200);
          if (await sheetOpen(p)) { opened.push(pt); await p.evaluate(() => document.getElementById("lb-entry").close()); }
        }
        chk(blanks.length >= 3 && !opened.length, `${where}: a press in the white space opens nothing`, JSON.stringify({ blanks, opened }));
        /* The row: anywhere on it, once. */
        const speedCell = await centre(p, "#lb-rows tr.is-me .lb__wpm");
        if (speedCell) await p.mouse.click(speedCell.x, speedCell.y);
        await p.waitForSelector("#lb-entry[open]", { timeout: 4000 }).catch(() => {});
        const sheet = await p.evaluate(() => ({ open: !!document.querySelector("#lb-entry[open]"), dialogs: document.querySelectorAll("dialog[open]").length, speed: document.getElementById("lb-entry-speed").textContent.trim(), unit: document.querySelector(".lb-entry__speed [data-speed-unit]").textContent.trim() }));
        const want = unit === "cpm" ? ["419.20", "cpm"] : ["83.84", "wpm"];
        chk(sheet.open && sheet.dialogs === 1, `${where}: a press on the row opens its run, once`, JSON.stringify(sheet));
        chk(sheet.speed === want[0] && sheet.unit === want[1], `${where}: the run shows its exact stored speed, ${want.join(" ")}`, JSON.stringify(sheet));
        await p.click("#lb-entry-close").catch(() => {});
        await p.waitForSelector("#lb-entry:not([open])", { state: "attached", timeout: 4000 }).catch(() => {});
        const byButton = await centre(p, "#lb-rows tr.is-me .lb__open");
        if (byButton) await p.mouse.click(byButton.x, byButton.y);
        await p.waitForSelector("#lb-entry[open]", { timeout: 4000 }).catch(() => {});
        chk(await p.evaluate(() => document.querySelectorAll("dialog[open]").length === 1 && !!document.querySelector("#lb-entry[open]")), `${where}: a press on the name opens it too`);
        await p.click("#lb-entry-close").catch(() => {});
        /* The flag and "(you)": apart, and nothing cut. */
        const boxes = await p.evaluate(() => {
          const tr = document.querySelector("#lb-rows tr.is-me");
          const box = (e) => { if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? { l: r.left, r: r.right, t: r.top, b: r.bottom } : null; };
          const inline = tr.querySelector(".name-flag");
          const pole = tr.querySelector(".disc__pole");
          const flag = inline && !inline.hasAttribute("data-on-pole") ? box(inline) : pole && getComputedStyle(pole).display !== "none" ? box(pole.querySelector("svg")) : null;
          const cn = tr.querySelector(".codename");
          const range = document.createRange();
          range.selectNodeContents(cn.firstChild);
          const nr = range.getBoundingClientRect();
          const open = tr.querySelector(".lb__open");
          return { flag, you: box(tr.querySelector(".lb__you")), name: { l: nr.left, r: nr.right, t: nr.top, b: nr.bottom }, onPole: !!(inline && inline.hasAttribute("data-on-pole")),
            cut: open.scrollWidth > open.clientWidth + 1, text: tr.querySelector(".lb__who-line").textContent.replace(/\s+/g, " ").trim() };
        });
        const meets = (a, b) => !!(a && b && a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5);
        chk(boxes.flag && boxes.you && !meets(boxes.flag, boxes.you) && !meets(boxes.name, boxes.you) && !meets(boxes.flag, boxes.name) && !boxes.cut && boxes.text.startsWith(ME) && boxes.text.endsWith("(you)"),
          `${where}: the flag, the codename and "(you)" each keep their own room, uncut`, JSON.stringify(boxes));
        chk(noPole ? !boxes.onPole : boxes.onPole, noPole ? `${where}: without the pole the flag after the codename shows` : `${where}: the flag flies on the picture's pole, and the one after the codename is for a screen reader`);
        await ctx.close();
      }
    }
  }
  if (process.env.HUB_SHOTS) {
    const dir = resolve(process.env.HUB_SHOTS);
    mkdirSync(dir, { recursive: true });
    for (const width of [390, 1440]) {
      const { ctx, p } = await open({ width, scheme: "dark", signedIn: true });
      await ready(p);
      await p.waitForTimeout(300);
      await p.screenshot({ path: join(dir, `leaderboards-${width}-dark.png`) });
      await ctx.close();
    }
    console.log(`  (screenshots in ${dir})`);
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
