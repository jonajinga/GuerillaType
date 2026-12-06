#!/usr/bin/env node
/* check-leaderboards-hub: the leaderboards page's choice of a board.
   Release 81 made it a hub of every board; release 202 (the owner's
   approval of November 28, 2026) made it one board with three pop-up
   buttons (src/leaderboards.njk, pages/leaderboards-boot.js,
   lb/picker.js, lb/picker-ui.js). The account service's side (each
   board's leader, count and your place, GET /lb/hub) is tested in
   workers/api/test/lb-hub.test.ts; a board itself in check-leaderboards.

   Node, always:
     A. The kinds: eleven, in order; every board's test belongs to exactly
        one, reachable from the second choice (or Code's language), in
        every language a board that exists.
     R. The reset countdown functions (release 93).
     B. The account service: GET /lb/hub, still there.
     C. The site's source: the one page, the controls, the address, the
        words of the guide and the privacy page.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: no page, and no link to one. Accounts on: the controls.
   Browser (BASE_URL, accounts on; the service is answered by the gate):
     E. It opens on 60 seconds this week with you on it, the top five, a
        gap and your own row; each choice changes the board and the
        address; an old address opens its board; one line each at 360,
        390 and 1440 px, 44 px targets, no sideways scroll; Games and
        Endless lead to their pages; the service unreachable says so.
     F. (release 250) The owner's board, one row of their own, at 390
        and 1440 px: Play, Filters, Pin, More, the pop-up buttons, the
        switch and the white space never open the run, and nothing in a
        row is a layer stretched over the page; a press on the row opens
        it, with its exact stored speed in the person's unit; the flag,
        on its pole or after the codename, never meets "(you)".
   HUB_SHOTS=<dir> also saves the page at 390 and 1440 px, dark.

   Usage: node scripts/check-leaderboards-hub.mjs
          BASE_URL=http://localhost:8765 node scripts/check-leaderboards-hub.mjs */

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { TESTS, BOARDS, RANKED_LANGS, boardFor, testHasLanguages } from "../src/assets/js/engine/ranked.js";
import { HUB_GROUPS, hubName, noRunsText, hubBoardFor } from "../src/assets/js/lb/boards.js";
import { KINDS, kindOfBoard, kindOfTest, testOptions, hasWordList, boardOfChoice, optionName, LANGUAGES } from "../src/assets/js/lb/picker.js";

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
  chk(JSON.stringify(KINDS.map((k) => k.name)) === JSON.stringify(["Timed", "Words", "Service", "Quotes", "Daily", "Weekly", "Year", "Code", "Games", "Endless", "Skill", "Time typed"]), "twelve kinds, in order (Service, release 311, after Words)", KINDS.map((k) => k.name).join(" | "));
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
  chk(/class="page-title__back lb__back" href="\/menu\/compete\/"/.test(page) && !/data-view=|lb-hub|All leaderboards<\/span>/.test(page), "one view, going back to Compete: no hub, no All leaderboards");
  chk(/id="lb-kind"/.test(page) && /id="lb-test"/.test(page) && /id="lb-lang"/.test(page) && /id="lb-win-seg"/.test(page) && /data-win="week"/.test(page) && /data-win="all"/.test(page) && /id="lb-reset"/.test(page), "the reset, This week | All time, and the three pop-up buttons");
  const icons = [...page.matchAll(/inlineSvg "([^"]+)"/g)].map((m) => m[1]);
  const lucide = new Set(["chevron-left", "chevron-right", "chevron-down", "info", "sliders-horizontal", "pin", "ellipsis", "x", "check", "play", "flag"]);
  chk(icons.every((i) => lucide.has(i)), "Lucide icons only", icons.filter((i) => !lucide.has(i)).join(", "));
  const boot = read("src/assets/js/pages/leaderboards-boot.js");
  chk(/let kind = "timed";\s*let test = "time-60";/.test(boot) && /if \(TIME_SKILL_RE\.test\(params\.get\("board"\) \|\| ""\)\) import\("\.\/leaderboards-time-skill\.js"\);\s*else boot\(\);/.test(boot), "it opens on 60 seconds; Time typed and Skill have their own script, every other address is the board's");
  chk(/params\.get\("kind"\) \|\| location\.hash\.slice\(1\)/.test(boot) && /q\.set\("kind", kind\)/.test(boot), "Games and Endless are in the address too (?kind=games&pick=<id>, or #games)");
  chk(!existsSync(join(ROOT, "src/assets/js/pages/leaderboards-hub.js")) && !existsSync(join(ROOT, "src/assets/js/pages/leaderboards-games-hub.js")), "the hub's scripts are gone");
  const css = read("src/assets/css/partials/pages/popup.css");
  chk(/\.pop > select\{position:absolute;inset:0/.test(css) && /\.pop__text\{[^}]*overflow-wrap:anywhere/.test(css) && !/ellipsis/.test(css) && /min-height:var\(--tap-target\)/.test(css), "a pop-up button is a real select under a name and a chevron, 44 px, its name never cut off (it wraps; CLAUDE.md)");
  chk(squash(read("src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md")).includes("page opens on a board, this week's 60 seconds, in the word list chosen last, with you on it."), "the guide says what the page opens on");
  chk(squash(read("src/privacy.md")).includes("asks the account service for the board on screen: its entries."), "the privacy page says what the page asks for");
  const entry = read("src/changelog/release-202.md");
  chk(/^release: 202$/m.test(entry) && /^order: 224$/m.test(entry) && /^accounts: true$/m.test(entry), "202's entry on What's new is about accounts, order 224");
  const ranked = read("src/ranked.njk"), rb = read("src/assets/js/pages/ranked-boot.js");
  chk(/id="ranked-test"/.test(ranked) && /id="ranked-length"/.test(ranked) && /id="ranked-pn"/.test(ranked) && /id="ranked-start"/.test(ranked) && (ranked.match(/class="rk-shared ranked__run"/g) || []).length === 1 && /\["daily", "Daily"/.test(ranked) && /\["weekly", "Weekly"/.test(ranked) && /\["year", "Year"/.test(ranked), "Ranked runs: standing, three cards, the test and length and punctuation, one button");
  chk(/lb\.getMyRating\(\)/.test(rb) && /Start a ranked/.test(rb) && /"Sign in"/.test(rb), "its standing asks for the rating and the places, and the button says Sign in signed out");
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
    chk(/id=lb-kind/.test(html) || /id="lb-kind"/.test(html), "with its controls");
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
  const answer = (id, signedIn, period = "2026-W48") => {
    const entries = Array.from({ length: 30 }, (_, i) => ({ rank: i + 1, handle: NAMES[i % 7] + i, wpm: 150 - i * 1.5, acc: 98.2, consistency: 80, at: new Date(now).toISOString(), layout: "qwerty", rankNo: 3, public: false, pic: null, proof: null }));
    return { board: id, period, layout: null, entries, total: 120, version: 1, now: new Date(now).toISOString(), ...(period === "all" ? {} : { resetsAt: new Date(now + 34 * 3600e3).toISOString() }),
      ...(signedIn ? { me: { rank: 41, handle: "QuietOtter", wpm: 96.2, acc: 98, consistency: 80, at: new Date(now).toISOString(), layout: "qwerty", rankNo: 3, public: false, pic: null, proof: null } } : {}) };
  };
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
      if (u.pathname.startsWith("/lb/")) return j(answer(decodeURIComponent(u.pathname.slice(4)), signedIn, u.searchParams.get("period") || "2026-W48"));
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
  const texts = (p) => p.evaluate(() => ({
    kind: document.querySelector("#lb-pop-kind .pop__text").textContent, test: document.querySelector("#lb-pop-test").hidden ? null : document.querySelector("#lb-pop-test .pop__text").textContent,
    lang: document.querySelector("#lb-pop-lang").hidden ? null : document.querySelector("#lb-pop-lang .pop__text").textContent,
    reset: document.getElementById("lb-reset").textContent, seg: document.getElementById("lb-win-seg").hidden ? null : [...document.querySelectorAll("#lb-win-seg [data-win]")].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.win).join(),
    rows: [...document.querySelectorAll("#lb-rows tr")].map((r) => (r.classList.contains("lb__gap") ? "gap" : r.dataset.rank)).join(","), search: location.search,
  }));
  {
    const { ctx, p, asked } = await open({ signedIn: true });
    await ready(p);
    const t = await texts(p);
    chk(t.kind === "Timed" && t.test === "60 seconds" && t.lang === "English" && t.seg === "week" && /^Resets in \d+ d \d+ h$|^Resets in \d+ h \d+ min$/.test(t.reset), "it opens on Timed, 60 seconds, English, this week, with when it resets", JSON.stringify(t));
    chk(t.rows === "1,2,3,4,5,gap,41" && asked.some((x) => x.startsWith("/lb/time-60")), "the top five, a gap, and your own row", t.rows);
    await p.click(".lb__gap-btn");
    await p.waitForFunction(() => document.getElementById("lb-near") && !document.getElementById("lb-near").hidden, null, { timeout: 8000 }).catch(() => {});
    chk(await p.evaluate(() => !document.getElementById("lb-near").hidden), "the gap shows the places near yours");
    await p.click("#lb-top");
    await ready(p);
    await p.click("#lb-all");
    chk(await p.evaluate(() => document.querySelectorAll("#lb-rows tr").length >= 30), "Show the top 100 opens the rest");
    await p.selectOption("#lb-kind", "words");
    await p.waitForFunction(() => /words-50/.test(location.search), null, { timeout: 8000 }).catch(() => {});
    chk(/board=words-50/.test((await texts(p)).search) && (await texts(p)).test === "50 words", "the kind changes the board and the address");
    await p.selectOption("#lb-test", "words-100");
    await p.selectOption("#lb-lang", "pl");
    await p.waitForFunction(() => /words-100-pl/.test(location.search), null, { timeout: 8000 }).catch(() => {});
    chk((await texts(p)).search === "?board=words-100-pl", "the length and the word list too", (await texts(p)).search);
    await p.click('#lb-win-seg [data-win="all"]');
    /* The address changes before the board's answer clears the reset. */
    await p.waitForFunction(() => /period=all/.test(location.search) && !document.getElementById("lb-reset").textContent, null, { timeout: 8000 }).catch(() => {});
    chk(/period=all/.test((await texts(p)).search) && (await texts(p)).reset === "", "All time has no reset", JSON.stringify(await texts(p)));
    await p.selectOption("#lb-kind", "daily");
    await p.waitForFunction(() => /daily/.test(location.search) && /^Resets in/.test(document.getElementById("lb-reset").textContent), null, { timeout: 8000 }).catch(() => {});
    const d = await texts(p);
    chk(d.kind === "Daily" && d.test === null && d.seg === null && /^Resets in/.test(d.reset), "the Daily has no length and one period, and its own reset", JSON.stringify(d));
    await p.selectOption("#lb-kind", "code");
    await p.waitForFunction(() => /code-/.test(location.search), null, { timeout: 8000 }).catch(() => {});
    chk((await texts(p)).lang === null && /^[A-Z]/.test((await texts(p)).test || ""), "Code's second choice is the language of the code, with no word list");
    await p.selectOption("#lb-kind", "games");
    chk(await p.evaluate(() => !document.getElementById("lb-link").hidden && document.getElementById("lb-board").hidden && /leaderboards\/games\//.test(document.getElementById("lb-link-a").getAttribute("href"))), "Games leads to its page");
    await p.selectOption("#lb-kind", "endless");
    chk(await p.evaluate(() => /leaderboards\/endless\//.test(document.getElementById("lb-link-a").getAttribute("href")) && /kind=endless/.test(location.search)), "Endless too");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ path: "/leaderboards/?board=words-50&period=all" });
    await ready(p);
    const t = await texts(p);
    chk(t.kind === "Words" && t.test === "50 words" && t.seg === "all", "an old address opens its board", JSON.stringify(t));
    const { p: q } = { p: await ctx.newPage() };
    await q.goto(`${B}/leaderboards/?board=daily-pl`, { waitUntil: "load" });
    await q.waitForSelector("#lb-rows tr", { timeout: 10000 }).catch(() => {});
    chk((await texts(q)).kind === "Daily" && (await texts(q)).lang === "Polish", "and so does a language's daily board");
    await ctx.close();
  }
  for (const width of [360, 390, 1440]) {
    const { ctx, p } = await open({ width, signedIn: true });
    await ready(p);
    const m = await p.evaluate(() => {
      const one = (el) => el.getBoundingClientRect().height <= parseFloat(getComputedStyle(el).lineHeight || 20) * 1.6 + 0.5 || getComputedStyle(el).whiteSpace === "nowrap";
      const bars = [...document.querySelectorAll(".lb__bar")].map((b) => b.getBoundingClientRect().height);
      const rows = [...document.querySelectorAll("#lb-rows tr")].map((r) => r.getBoundingClientRect().height);
      const targets = [...document.querySelectorAll(".pop, .seg__opt, .lb__gap-btn, .lb__play, .lb__filters-open")].filter((e) => e.getClientRects().length).map((e) => Math.round(e.getBoundingClientRect().height));
      const names = [...document.querySelectorAll(".lb__open")].every(one);
      return { bars, rowMax: Math.max(...rows), rowMin: Math.min(...rows), targets: Math.min(...targets), names, wide: document.documentElement.scrollWidth - innerWidth,
        acc: getComputedStyle(document.querySelector(".lb__table td.lb__acc")).display, rk: (() => { const k = document.querySelector(".lb__rk"), cs = getComputedStyle(k), r = k.getBoundingClientRect(); return { display: cs.display, hidden: cs.position === "absolute" && r.width <= 1 && r.height <= 1, text: k.textContent }; })() };
    });
    chk(m.bars.every((h) => h <= 60) && m.rowMax <= 60 && m.targets >= 44 && m.names && m.wide <= 0, `at ${width} px: each line of controls and each row on one line, 44 px targets, no sideways scroll`, JSON.stringify(m));
    /* The rank's name leaves only the eye (release 252): a screen reader
       still hears it, since the patch on the picture says nothing. */
    chk(width < 400 ? m.acc === "none" && m.rk.display !== "none" && m.rk.hidden && !!m.rk.text : m.acc !== "none" && m.rk.display !== "none" && !m.rk.hidden, width < 400 ? "below 400 px accuracy leaves the row, and the rank title is hidden from the eye only" : "above 400 px the row has them", JSON.stringify(m.rk));
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ down: true });
    await p.waitForFunction(() => !document.getElementById("lb-status").hidden && !/^Loading/.test(document.getElementById("lb-status").textContent), null, { timeout: 15000 }).catch(() => {});
    const said = await p.evaluate(() => document.getElementById("lb-status").textContent);
    chk(said === "The boards could not be reached. Check the connection and try again.", "without the service, one line says so", said);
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
    const ME = "CrimsonCypress834";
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
          summary: document.getElementById("lb-summary").textContent.trim(), wpm: (document.querySelector("#lb-rows tr.is-me .lb__wpm") || {}).textContent,
          layer: [...document.querySelectorAll("#lb-rows *")].some((n) => ["::before", "::after"].some((ps) => { const c = getComputedStyle(n, ps); return c.content !== "none" && c.content !== "normal" && c.position === "absolute" && !n.closest(".lb__disc"); })),
        }));
        chk(base.rows === 1 && base.mine && base.summary === "1 person", `${where}: the owner's board, one row, their own`, JSON.stringify(base));
        chk(!base.layer, `${where}: nothing in a row is stretched over the page by a positioned layer`);
        if (width === 390 && !noPole) chk(base.wpm === "83.84", "the row shows the board's speed to two places, as it keeps it (release 257)", base.wpm);
        /* Each control lands on itself. */
        const controls = ["#lb-play", "#lb-filters-open", "#lb-pin", "#lb-more-open", "#lb-kind", "#lb-test", "#lb-lang", '#lb-win-seg [data-win="all"]', '#lb-win-seg [data-win="week"]'];
        const landed = {};
        for (const sel of controls) landed[sel] = await lands(p, sel);
        const missed = Object.entries(landed).filter(([s, v]) => v !== "ok" && !(v === "absent" && s === "#lb-pin"));
        chk(!missed.length, `${where}: a press on Play, Filters, Pin, More, each pop-up button and This week | All time lands on it, not on the row`, JSON.stringify(landed));
        /* Pressed, each does its own job, and none opens the run. */
        const did = {};
        for (const [sel, sheet] of [["#lb-filters-open", "#lb-filters"], ["#lb-more-open", "#lb-more"]]) {
          const c = await centre(p, sel);
          if (!c) { did[sel] = "absent"; continue; }
          await p.mouse.click(c.x, c.y);
          await p.waitForTimeout(250);
          did[sel] = { own: await p.evaluate((s) => !!document.querySelector(`${s}[open]`), sheet), run: await sheetOpen(p) };
          await p.keyboard.press("Escape");
          await p.waitForTimeout(250);
        }
        for (const sel of ["#lb-pin", "#lb-kind", '#lb-win-seg [data-win="all"]']) {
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
        await p.click('#lb-win-seg [data-win="week"]').catch(() => {});
        await p.waitForSelector("#lb-rows tr.lb__row", { timeout: 8000 }).catch(() => {});
        await p.waitForTimeout(300);
        chk(did["#lb-filters-open"].own && !did["#lb-filters-open"].run && did["#lb-more-open"].own && !did["#lb-more-open"].run
          && Object.values(did).every((v) => v === true || v === "absent" || !v.run) && did.period,
          `${where}: Filters and More open their own sheets, All time changes the period, and Pin, the pop-up button and the switch open no run`, JSON.stringify(did));
        /* White space: beside the pop-up buttons, between the board and
           Play, beside Play, and under the foot. */
        const blanks = await p.evaluate(() => {
          window.scrollTo(0, 0);
          const r = (id) => document.getElementById(id).getBoundingClientRect();
          const out = [];
          const bar = document.querySelector(".lb__bar--pops").getBoundingClientRect();
          const pops = [...document.querySelectorAll(".lb__bar--pops .pop")].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect().right);
          if (Math.max(...pops) + 24 < bar.right) out.push({ x: (Math.max(...pops) + bar.right) / 2, y: bar.top + bar.height / 2 });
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
          const inline = tr.querySelector("img.name-flag");
          const pole = tr.querySelector(".disc__pole");
          const flag = inline && !inline.hasAttribute("data-on-pole") ? box(inline) : pole && getComputedStyle(pole).display !== "none" ? box(pole.querySelector("img")) : null;
          const cn = tr.querySelector(".codename");
          const range = document.createRange();
          range.selectNodeContents(cn.firstChild);
          const nr = range.getBoundingClientRect();
          const open = tr.querySelector(".lb__open");
          return { flag, you: box(tr.querySelector(".lb__you")), name: { l: nr.left, r: nr.right, t: nr.top, b: nr.bottom }, onPole: !!(inline && inline.hasAttribute("data-on-pole")),
            cut: open.scrollWidth > open.clientWidth + 1, text: tr.querySelector(".lb__who").textContent.replace(/\s+/g, " ").trim() };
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
