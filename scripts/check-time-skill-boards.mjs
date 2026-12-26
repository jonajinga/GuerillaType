#!/usr/bin/env node
/* check-time-skill-boards: release 88, Time typed and Skill (plans/boards.md,
   "Release 88, Time typed and skill boards"; engine/time-skill.js,
   workers/api/src/lb/time-skill.ts, pages/leaderboards-time-skill.js).
   The account service's side (what counts, the overlap, who is listed,
   blocks, Remove my entries, the sweep, the hub's two rows) is tested in
   workers/api/test/time-skill.test.ts; the hub itself in
   check-leaderboards-hub.

   Node, always:
     A. The rules, against the site's own numbers: the accuracy floor is
        the boards', Skill's thresholds are skill.js's, every board is
        held to what feeds Skill, and the board ranks the measured speed, highest first.
     B. The account service: the two routes above /lb/:board, public and
        cached signed out, the runs that count and where they are
        counted, an entry on a board before anything is kept (and no
        time limit, since 23 November 2026),
        Remove my entries, the sweep and migration 0052.
     C. The site's source: the hub's sixth group, the boards' own script
        and Filters, the words of the guide, the privacy page and What's
        new, TODO and the plan.
   The build (when _site is there), in whichever mode it was made:
     D. Accounts off: not a word of either board. Accounts on: the hub's
        two rows, the guide's section and the privacy page's paragraph.
   Browser (BASE_URL, accounts on; the service is answered by the gate):
     E. The hub's two rows filled. Time typed signed out: one request
        with no cookie, its rows, its window in Filters and the address.
        Skill: the language and layout in Filters, each one request.
        Signed in: your own row, and the line that says why not. An
        older service: one line, and nothing else. No sideways scroll.
   SHOTS=<dir> also saves the hub and both boards at 390 and 1440 px.

   Usage: node scripts/check-time-skill-boards.mjs
          BASE_URL=http://localhost:8765 node scripts/check-time-skill-boards.mjs */

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BOARDS, RANKED_LANGS, periodOf } from "../src/assets/js/engine/ranked.js";
import { VERIFY_LIMITS } from "../src/assets/js/engine/verify.js";
import { PARAMS } from "../src/assets/js/engine/skill.js";
import {
  TIME_BOARD, TIME_WINDOWS, TIME_WINDOW_NAMES, FAIR_ACC, SKILL_MIN_MS, SKILL_WINDOW_KEYS, SKILL_MIN_KEYS, SKILL_MIN_RUNS, SKILL_KEEP_RUNS,
  countedMs, isSkillRun, effectiveWpm, skillOf, timeText, skillBoardFor, skillLangOf, isTimeSkillBoard,
} from "../src/assets/js/engine/time-skill.js";
import { HUB_GROUPS, hubName, hubBoardFor } from "../src/assets/js/lb/boards.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { duelRecording, recordsAfterRefusal } from "./lib/duel-recording.mjs";
import { competePart } from "./lib/guide-compete.mjs";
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

const GUIDE_TIME = "Time typed counts how long you typed in runs the server checked itself: ranked runs, duels, and camp races, as the server's replay measured them, with a gap between keys counting one second at most, as everywhere on the site. A run needs 95% accuracy or better.";
const GUIDE_SKILL = "The server measures a whole run, not each key and word, so your measured speed here is close to the one on Stats but not the same.";
const GUIDE_WHO = "You are on these two boards while you have an entry on one of the others";
const PRIVACY = "**Time typed and skill.** While you have an entry on a board and Post my runs to the boards is on, a ranked run the server accepts, a duel's run, and a camp race's run also count toward Time typed.";
const PRIVACY_LONG = "A day's, week's, month's, or year's time typed is deleted within an hour of its end; the runs kept for Skill stay until Remove my entries or your account's deletion.";
const TIME_NOTE = "Time typed counts ranked runs, duels, and camp races the server replayed, at 95% accuracy or better, with a gap between keys counting one second at most. A run that overlaps one already counted counts nothing.";

console.log("\n## A. The rules");
{
  chk(FAIR_ACC === VERIFY_LIMITS.minAcc, `the accuracy floor is the boards' own (${FAIR_ACC}%)`);
  chk(SKILL_MIN_MS === PARAMS.PACE_MIN_SECONDS * 1000 && SKILL_WINDOW_KEYS === PARAMS.PACE_CAP && SKILL_MIN_KEYS === PARAMS.PROVISIONAL_KEYS && SKILL_MIN_RUNS === 3 && SKILL_KEEP_RUNS === 20,
    "Skill's thresholds are skill.js's: 30 seconds, the last 3,000 keystrokes, 800 before a place; and 3 runs, 20 kept");
  chk(JSON.stringify(TIME_WINDOWS) === '["day","week","month","year"]' && Object.values(TIME_WINDOW_NAMES).join() === "Today,This week,This month,This year", "Time typed's windows: Today, This week, This month, This year");
  const skill = Object.keys(BOARDS).filter((b) => isSkillRun(b, 60_000));
  const expect = Object.keys(BOARDS).filter((b) => /^(time|words)-\d+(-[a-z]{2,3})?$/.test(b) && !/-pn/.test(b));
  chk(skill.length === expect.length && skill.every((b) => expect.includes(b)), `Skill takes the timed and word tests of every language and nothing else (${skill.length} boards)`, skill.filter((b) => !expect.includes(b)).join(","));
  chk(!isSkillRun("time-60", 29_999) && isSkillRun("words-50-pl", 30_000), "a run under 30 seconds feeds nothing");
  chk(countedMs({ board: "time-60", ms: 60_000, acc: 95 }) === 60_000 && countedMs({ board: "time-60", ms: 60_000, acc: 94.99 }) === 0
    && countedMs({ board: "time-15", ms: 16_001, acc: 99 }) === 0 && countedMs({ board: "words-50", ms: 11 * 60_000, acc: 99 }) === 0
    && countedMs({ board: "words-500", ms: 40 * 60_000, acc: 99 }) === 40 * 60_000 && countedMs({ board: "time-60", ms: 900, acc: 99 }) === 0,
    "a run counts its own length, at 95% or better, no longer than its test can be");
  chk(Math.abs(effectiveWpm(104, 99) - 100) < 1e-9 && PARAMS.LAMBDA === 4, "a run's effective speed charges each mistake 4 keystrokes, as skill.js does");
  const s = skillOf([{ wpm: 60, cons: 80, keys: 300 }, { wpm: 60, cons: 80, keys: 300 }, { wpm: 60, cons: 80, keys: 300 }]);
  chk(s && s.xp === PARAMS.XP_PER_WPM * 60 + PARAMS.XP_PER_KEY_WPM * 60 + PARAMS.XP_PER_WORD_WPM * 60 + PARAMS.XP_PER_CONS * 80 && s.level === 13, "XP is weighed as skill.js weighs it: 100, 10, 10 and 5", JSON.stringify(s));
  chk(skillOf([{ wpm: 60, cons: 80, keys: 500 }, { wpm: 60, cons: 80, keys: 500 }]) === null && skillOf([{ wpm: 60, cons: 80, keys: 200 }, { wpm: 60, cons: 80, keys: 200 }, { wpm: 60, cons: 80, keys: 200 }]) === null,
    "no place before 3 runs and 800 keystrokes");
  chk(timeText(4 * 3600_000 + 12 * 60_000) === "4 h 12 min" && timeText(65_000) === "1 min 5 s" && timeText(9_000) === "9 s", "time reads plainly, and xpText is gone from the engine");
  chk(skillBoardFor("en") === "skill" && skillBoardFor("pl") === "skill-pl" && skillBoardFor("xx") === "skill" && skillLangOf("skill-de") === "de" && skillLangOf("skill-xx") === null
    && isTimeSkillBoard(TIME_BOARD) && !isTimeSkillBoard("time-15") && RANKED_LANGS.every((l) => skillLangOf(skillBoardFor(l)) === l), "a Skill board for English and each ranked language");
}

console.log("\n## B. The account service");
{
  const idx = read("workers/api/src/index.ts");
  const at = (s) => idx.indexOf(s);
  chk(at('pathname === "/lb/time-typed") return timeSkill.timeBoard') > 0 && at('pathname === "/lb/skill") return timeSkill.skillBoard') > 0
    && at('pathname === "/lb/skill")') < at('match(pathname, "/lb/:board")'), "GET /lb/time-typed and GET /lb/skill are fixed paths, above /lb/:board");
  const ts = read("workers/api/src/lb/time-skill.ts");
  chk((ts.match(/boardHeaders\(!!session\)/g) || []).length === 2 && (ts.match(/if \(session\) await limitUser\(env, session\.user\.id\); else await limitClient\(env, request\);/g) || []).length === 2,
    "each board kept a minute by the browser that asked signed out (release 89), private signed in, limited as a board is");
  chk(/SELECT \?1, \?2 WHERE EXISTS \(SELECT 1 FROM lb_entries WHERE user_id = \?1\)/.test(ts) && !/lb_ready/.test(ts), "time is kept only with an entry on a board, and no time limit before it");
  chk(/DO UPDATE SET until = excluded\.until WHERE lb_time_clock\.until <= \?3/.test(ts) && /if \(!moved\.meta\.changes\) return 0;/.test(ts), "a run that overlaps the last one counted counts nothing, decided in one statement");
  chk(/SELECT blocked_id FROM blocks WHERE user_id = \?/.test(ts) && /filter\(\(r\) => !hide\.has\(r\.user_id\)\)/.test(ts), "the people you blocked are hidden, places kept");
  chk(!/timeText|xpText|wpm: v\.wpm|claimed/.test(ts), "nothing the browser claims is read");
  const routes = read("workers/api/src/lb/routes.ts");
  chk(/await recordTime\(env, userId, \{ board, ms: computed\.ms, acc: computed\.acc, active: r\.active \}, now\);/.test(routes) && /active: activeMsOfLog\(entries\),/.test(routes)
    && /await recordSkill\(env, userId, board, layout, \{ raw: computed\.raw, acc: computed\.acc, consistency: computed\.consistency, ms: computed\.ms, keys: r\.chars \}, now\);/.test(routes)
    && /if \(await postingOff\(env, userId\)\) return 0;/.test(ts),
    "an accepted ranked run counts by the replay's own numbers, its active time included (release 311; release 246: a quote's own board takes a ticket and counts once, so it adds time too), and nothing while posting is off");
  chk(/spec\.hour\) \{\s*await recordHourRun[\s\S]{0,200}await recordTime\(/.test(routes), "the weekly hour's run counts its time");
  chk(/await deleteTimeSkill\(env, user\.id\);/.test(routes), "Remove my entries takes both");
  /* Since release 419 a duel's run, sent or just typed, is recorded in
     one place, recordRun, from the replay (scripts/lib/duel-recording.mjs). */
  const dRec = duelRecording(read("workers/api/src/social/duels.ts"));
  chk(recordsAfterRefusal(dRec, "await recordTime(env, userId, { board, ms, acc, active: activeMsOfLog(entries) });") && /await recordTime\(env, user\.id, \{ board: r\.board, ms, acc, active: activeMsOfLog\(entries\) \}\);/.test(read("workers/api/src/social/group-races.ts")),
    "a duel's run and a group race's run count by their replay, by its active time (release 311)");
  chk(/await sweepTimeSkill\(env, runsAt\);/.test(read("workers/api/src/sweep.ts")), "the hourly sweep deletes ended windows");
  const mig = existsSync(join(ROOT, "workers/api/migrations/0052_time_skill.sql")) ? read("workers/api/migrations/0052_time_skill.sql") : "";
  chk(["lb_time", "lb_time_clock", "lb_skill_runs", "lb_skill"].every((t) => new RegExp(`CREATE TABLE IF NOT EXISTS ${t} \\(`).test(mig) && ts.includes(`CREATE TABLE IF NOT EXISTS ${t} (`)) && !/DROP|ALTER/.test(mig),
    "migration 0052 makes the four tables, additive, and the Worker makes them on first use");
  chk(existsSync(join(ROOT, "workers/api/test/time-skill.test.ts")), "the Worker's tests are there");
}

console.log("\n## C. The site's source");
{
  const g = HUB_GROUPS.find(([id]) => id === "time-skill");
  chk(!!g && g[1] === "Time and skill" && g[2].join() === "time-typed,skill" && hubName("time-typed") === "Time typed" && hubName("skill") === "Skill", "the hub's sixth group, Time and skill");
  chk(hubBoardFor("skill", "pl") === "skill-pl" && hubBoardFor("time-typed", "pl") === "time-typed", "Skill follows the hub's language; Time typed counts every language");
  const boot = read("src/assets/js/pages/leaderboards-boot.js");
  chk(/const TIME_SKILL_RE = \/\^\(time-typed\|skill\(-\[a-z\]\{2,3\}\)\?\)\$\/;/.test(boot), "a board's address names Time typed or Skill, and their own script paints it");
  const page = read("src/leaderboards.njk");
  chk(/id="lb-span-field" hidden>/.test(page) && /<option value="day">Today<\/option>\s*<option value="week">This week<\/option>\s*<option value="month">This month<\/option>\s*<option value="year">This year<\/option>/.test(page),
    "Filters holds Time typed's four windows");
  chk(/id="lb-ts-table"[^>]*hidden/.test(page) && /id="lb-ts-note" hidden/.test(page), "a table of their own, and a note under it");
  const js = read("src/assets/js/pages/leaderboards-time-skill.js");
  chk(/lb\.getTimeTyped\(/.test(js) && /lb\.getSkill\(lang, layout, \{ anonymous \}\)/.test(js) && /const anonymous = !signedIn\(\);/.test(js), "one request a board, without credentials signed out");
  chk(js.includes(TIME_NOTE) && /so it can differ from the measured speed on your Stats\./.test(js), "each board says how its figure is measured");
  chk(/is not ready yet\. Try again later\./.test(js), "an older service: the board is not ready yet");
  chk(!/addEventListener\("click", \(\) => openEntry|lb__open/.test(js), "a row has nothing to press");
  const guide = squash(competePart("time-typed-and-skill"));
  chk(guide.includes('<h2 id="time-typed-and-skill">Time typed and skill</h2>') && guide.includes(GUIDE_TIME) && guide.includes(GUIDE_SKILL) && guide.includes(GUIDE_WHO), "the guide says what counts, its limit, and who is listed");
  const privacy = squash(read("src/privacy.md"));
  chk(privacy.includes(PRIVACY) && privacy.includes(PRIVACY_LONG), "the privacy page says what is kept, for how long, and who sees it");
  const entry = read("src/changelog/release-88.md");
  chk(/^release: 88$/m.test(entry) && /^order: 102$/m.test(entry) && /^accounts: true$/m.test(entry) && /^labels: \[compete\]$/m.test(entry), "88's entry on What's new is about accounts, order 102");
  chk(/^## Release 88: Time typed and skill boards/m.test(read("CHANGELOG.md")), "CHANGELOG.md has the release");
  const plan = read("plans/boards.md");
  chk(plan.indexOf("## Release 88, Time typed and skill boards") > 0 && plan.indexOf("## Release 88, Time typed and skill boards") < plan.indexOf("## The owner's answers of 16 November 2026"), "the plan records the release before the owner's answers of 16 November");
  chk(/\*\*XP leaderboards[^\n]*\*\*Built 17 November 2026 on `task\/88-time-and-skill-boards`/.test(read("TODO.md")), "TODO marks XP leaderboards built");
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
  const site = (p) => (existsSync(join(SITE, p)) ? readFileSync(join(SITE, p), "utf8") : "");
  API = apiOf(site("index.html"));
  console.log(`\n## D. The build, with accounts ${API ? "on" : "off"}`);
  const guide = site(GUIDE_ALL_FILE), privacy = site("privacy/index.html"), changes = whatsNew(SITE);
  if (!API) {
    chk(!existsSync(join(SITE, "leaderboards", "index.html")), "no leaderboards page");
    /* The words a reader sees, and the board's own address: a heading's
       id such as "how-time-typed-is-measured" (the Service guide's
       "How time typed is measured", about time in Stats) is neither. */
    const seen = (h) => h.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ");
    const hrefs = (h) => (h.match(/href=["']?[^"' >]*time-typed[^"' >]*/g) || []).join(" ");
    /* Stats names its own figure Time typed in both builds, and the
       guide's Stats articles name it as Stats does (W7). The board is
       what this build must not mention: the guide may not name a Time
       typed board, its article, or its address; the privacy page and
       What's new may not say the words at all. */
    const boardWords = /Time typed (board|leaderboard|and skill)|boards? (of|for) Time typed/i;
    chk(!/Time typed/.test(seen(privacy + changes)) && !boardWords.test(seen(guide)) && !hrefs(guide + privacy + changes), "neither the guide, the privacy page nor What's new says a word of the Time typed board");
  } else {
    const html = site("leaderboards/index.html");
    chk(/id=lb-kind|id="lb-kind"/.test(html) && /name: "Skill"/.test(readFileSync(join(ROOT, "src/assets/js/lb/picker.js"), "utf8")) && /name: "Time typed"/.test(readFileSync(join(ROOT, "src/assets/js/lb/picker.js"), "utf8")), "the page's first choice has Skill and Time typed (release 202; the hub's group is gone)");
    chk(/id="?time-typed-and-skill"?/.test(guide) && guide.includes("Time typed counts how long you typed"), "the guide has its section");
    chk(privacy.includes("Time typed and skill."), "the privacy page has its paragraph");
    chk(changes.includes("Time typed and skill boards"), "What's new has release 88");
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
  const now = Date.now();
  const HANDLES = ["BraveFinch", "CalmHeron", "SwiftWren", "KeenLynx", "BoldMarten", "QuietOtter", "GentleMoth", "BrightEel"];
  const TIME = HANDLES.map((handle, i) => ({ rank: i + 1, handle, ms: (9 - i) * 1_800_000 + 37_000, runs: 40 - i * 3, public: false, pic: null }));
  const SKILL = HANDLES.map((handle, i) => ({ rank: i + 1, handle, xp: 9800 - i * 610, wpm: 80 - i * 5.1, level: 1 + Math.floor((80 - i * 5.1) / 5), layout: i % 3 ? "qwerty" : "dvorak", public: false, pic: null }));

  function timeAnswer(period, signedIn) {
    const win = period ? (period.length === 10 ? "day" : period.includes("W") ? "week" : period.length === 7 ? "month" : "year") : "week";
    return {
      board: "time-typed", period: period || periodOf("week", now), window: win, entries: TIME, total: TIME.length,
      now: new Date(now).toISOString(), resetsAt: new Date(now + 2 * 864e5).toISOString(), version: 1,
      ...(signedIn ? { me: { rank: 6, ms: TIME[5].ms, runs: TIME[5].runs }, why: null } : {}),
    };
  }
  function skillAnswer(lang, layout, signedIn) {
    return {
      board: lang === "en" ? "skill" : `skill-${lang}`, lang, layout: layout || null, entries: layout ? SKILL.filter((e) => e.layout === layout).map((e, i) => ({ ...e, rank: i + 1 })) : SKILL,
      total: SKILL.length, now: new Date(now).toISOString(), version: 1,
      ...(signedIn ? { me: null, mine: { runs: 1, keys: 350 } } : {}),
    };
  }
  function hubAnswer(lang, signedIn) {
    return {
      lang, now: new Date(now).toISOString(), version: 1, boards: [
        { board: "time-typed", period: periodOf("week", now), total: TIME.length, leader: { rank: 1, handle: TIME[0].handle, ms: TIME[0].ms }, ...(signedIn ? { me: { rank: 6, ms: TIME[5].ms } } : {}) },
        { board: lang === "en" ? "skill" : `skill-${lang}`, period: "now", total: SKILL.length, leader: { rank: 1, handle: SKILL[0].handle, xp: SKILL[0].xp }, ...(signedIn ? { me: null } : {}) },
      ],
    };
  }

  /* mode: "ok" | "old" */
  async function open({ width = 390, scheme = "light", signedIn = false, mode = "ok", path = "/leaderboards/?board=time-typed" } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block", colorScheme: scheme });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      const ok = (body) => r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
      if (u.pathname === "/auth/me") {
        return signedIn
          ? ok({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() })
          : r.fulfill({ status: 401, contentType: "application/json", headers: cors, body: '{"error":"unauthenticated"}' });
      }
      asked.push({ path: u.pathname + u.search, cookie: (await req.allHeaders()).cookie || "" });
      if (mode === "old" && (u.pathname === "/lb/time-typed" || u.pathname === "/lb/skill")) return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"no_board","message":"No such board."}' });
      if (u.pathname === "/lb/time-typed") return ok(timeAnswer(u.searchParams.get("period"), signedIn));
      if (u.pathname === "/lb/skill") return ok(skillAnswer(u.searchParams.get("lang") || "en", u.searchParams.get("layout"), signedIn));
      if (u.pathname === "/lb/hub") return ok(hubAnswer(u.searchParams.get("lang") || "en", signedIn));
      return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"not_found"}' });
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => { localStorage.setItem("tt:session.v1", s); localStorage.removeItem("tt:lb-lang"); }, session());
    }
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p, asked };
  }
  const shown = (p) => p.waitForSelector("#lb-board:not([hidden])", { timeout: 10000 }).then(() => true).catch(() => false);
  const state = (p) => p.evaluate(() => {
    const $ = (id) => document.getElementById(id);
    const vis = (e) => !!e && !e.hidden && e.getClientRects().length > 0;
    return {
      heading: $("lb-heading").textContent, summary: $("lb-summary").textContent, reset: $("lb-reset").hidden ? "" : $("lb-reset").textContent,
      rows: [...document.querySelectorAll("#lb-ts-rows tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent.replace(/\s+/g, " ").trim()).join(" | ")),
      oldTable: vis($("lb-table")), note: $("lb-ts-note").hidden ? "" : $("lb-ts-note").textContent, me: $("lb-me").hidden ? "" : [...$("lb-me").querySelectorAll(".lb__n, .lb__me-name, .lb__me-sub, .lb__wpm, .lb__me-none")].map((e) => e.textContent.trim()).join(" | "),
      play: $("lb-play").hidden ? "" : `${$("lb-play").textContent} ${$("lb-play").getAttribute("href")}`, status: $("lb-status").hidden ? "" : $("lb-status").textContent,
      buttons: [...document.querySelectorAll("#lb-ts-rows button, #lb-ts-rows a")].length, wide: document.documentElement.scrollWidth - innerWidth,
      search: location.search,
    };
  });
  const fields = (p) => p.evaluate(() => ["lb-test", "lb-window-pick", "lb-span-pick", "lb-lang", "lb-layout", "lb-who"].filter((id) => { const f = document.getElementById(id).closest(".lc-field"); return f && !f.hidden; }));

  {
    const { ctx, p } = await open({ path: "/leaderboards/?board=time-typed" });
    await shown(p);
    chk(await p.evaluate(() => !document.getElementById("lb-boardhead").hidden && document.getElementById("lb-heading").textContent === "Time typed" && !document.getElementById("lb-find").open), "the board's name with Change board beside it");
    await p.click("#lb-change");
    await p.waitForFunction(() => document.getElementById("lb-find").open, null, { timeout: 5000 }).catch(() => {});
    chk(await p.evaluate(() => document.getElementById("lb-find").open && document.activeElement && document.activeElement.id === "lb-find-title"), "Change board opens its sheet here too, focus on its title");
    chk(await p.evaluate(() => (() => { const k = document.getElementById("lb-kind"); return k.options[k.selectedIndex].textContent; })() === "Time typed" && document.getElementById("lb-which").hidden && document.getElementById("lb-language").hidden), "Time typed is an option of What, with no Which and no Language (release 275)");
    await p.selectOption("#lb-kind", "skill");
    await p.waitForURL((u) => u.search === "?board=skill", { timeout: 10000, waitUntil: "commit" }).catch(() => {});
    await shown(p);
    chk(await p.evaluate(() => (() => { const k = document.getElementById("lb-kind"); return k.options[k.selectedIndex].textContent; })() === "Skill" && !document.getElementById("lb-language").hidden && document.getElementById("lb-lang").tagName === "SELECT"), "choosing Skill opens its board, with Language, a pop-up list");
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open();
    const ok = await shown(p);
    await p.waitForTimeout(300);
    const s = await state(p);
    chk(ok && s.heading === "Time typed" && s.summary === "This week · 8 people" && /^Resets in/.test(s.reset) && !s.oldTable, "Time typed opens on this week, with how many and the reset", JSON.stringify([s.heading, s.summary, s.reset]));
    chk(s.rows.length === 8 && s.rows[0] === `1B | BraveFinch | ${timeText(TIME[0].ms)} | 40 runs` && s.buttons === 0, "a row: its place, the handle, the time and the runs, with nothing to press", s.rows[0]);
    chk(s.note === TIME_NOTE && s.play === "Sign in to play /settings/#account-card" && s.me === "", "the note says what counts; signed out, Sign in to play and no row of your own", JSON.stringify([s.note, s.play]));
    chk(asked.length === 1 && asked[0].path === "/lb/time-typed" && !asked[0].cookie, "one request, with no cookie", asked.map((a) => a.path).join(", "));
    chk(s.wide <= 0, "no sideways scroll at 390 px", String(s.wide));
    await p.click("#lb-filters-open");
    await p.waitForSelector("#lb-filters[open]", { timeout: 5000 }).catch(() => {});
    chk(JSON.stringify(await fields(p)) === '["lb-span-pick"]', "More filters shows the window alone", JSON.stringify(await fields(p)));
    asked.length = 0;
    await p.selectOption("#lb-span-pick", "day");
    await p.waitForFunction(() => document.getElementById("lb-summary").textContent.startsWith("Today"), null, { timeout: 5000 }).catch(() => {});
    const day = periodOf("day", Date.now());
    const d = await state(p);
    chk(asked.length === 1 && asked[0].path === `/lb/time-typed?period=${day}` && d.summary.startsWith("Today") && d.search === `?board=time-typed&period=${day}`, "Today asks for today, and the address says so", JSON.stringify([asked.map((a) => a.path), d.summary, d.search]));
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open({ path: "/leaderboards/?board=skill", width: 1440 });
    await shown(p);
    await p.waitForTimeout(300);
    const s = await state(p);
    chk(s.heading === "Skill, English" && s.summary === "All layouts · 8 people" && s.reset === "" && s.rows[0] === "1B | BraveFinch | 80.00 wpm measured speed | Level 17", "Skill: measured speed, level and layout, with no reset", JSON.stringify([s.heading, s.summary, s.rows[0]]));
    chk(/so it can differ from the measured speed on your Stats\.$/.test(s.note), "the note says the board's measured speed is the server's measure", s.note);
    await p.click("#lb-filters-open");
    await p.waitForSelector("#lb-filters[open]", { timeout: 5000 }).catch(() => {});
    chk(JSON.stringify(await fields(p)) === '["lb-layout"]', "More filters shows the layout (the language is in Change board)", JSON.stringify(await fields(p)));
    /* The language is in Change board's sheet: close More filters first,
       as a person would, and open it again for the layout. */
    await p.keyboard.press("Escape");
    await p.waitForSelector("#lb-filters:not([open])", { state: "attached", timeout: 5000 }).catch(() => {});
    asked.length = 0;
    await p.click("#lb-change");
    await p.waitForFunction(() => document.getElementById("lb-find").open, null, { timeout: 5000 }).catch(() => {});
    await p.selectOption("#lb-lang", "pl");
    await p.waitForFunction(() => document.getElementById("lb-heading").textContent === "Skill, Polish", null, { timeout: 5000 }).catch(() => {});
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => !document.getElementById("lb-find").open, null, { timeout: 5000 }).catch(() => {});
    chk(await p.evaluate(() => document.activeElement && document.activeElement.id === "lb-change"), "Escape closes the sheet, focus back on Change board");
    await p.click("#lb-filters-open");
    await p.waitForSelector("#lb-filters[open]", { timeout: 5000 }).catch(() => {});
    await p.selectOption("#lb-layout", "dvorak");
    await p.waitForFunction(() => document.getElementById("lb-summary").textContent.startsWith("Dvorak"), null, { timeout: 5000 }).catch(() => {});
    const q = await state(p);
    chk(asked.map((a) => a.path).join() === "/lb/skill?lang=pl,/lb/skill?lang=pl&layout=dvorak" && q.search === "?board=skill-pl&layout=dvorak" && q.heading === "Skill, Polish",
      "the language and the layout each ask once, and the address follows", JSON.stringify([asked.map((a) => a.path), q.search]));
    chk(await p.evaluate(() => localStorage.getItem("tt:lb-lang")) === "pl", "the language is remembered with the boards'");
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open({ signedIn: true });
    await shown(p);
    await p.waitForTimeout(300);
    const s = await state(p);
    chk(s.me === `You | 6 | ${timeText(TIME[4].ms - TIME[5].ms)} to 5th | ${timeText(TIME[5].ms)}` && s.play === "Play /ranked/", "signed in: your own row, the time to the next place, and Play", JSON.stringify([s.me, s.play]));
    chk(asked.some((a) => a.path === "/lb/time-typed"), "signed in, the board is asked for");
    await p.goto(`${B}/leaderboards/?board=skill`, { waitUntil: "load" });
    await shown(p);
    await p.waitForTimeout(300);
    const k = await state(p);
    chk(k.me === `You are not on this board yet. You need ${SKILL_MIN_RUNS} ranked runs of 30 seconds or more in English, timed or word tests, with 800 keystrokes in all. You have 1 of 3.` && k.play === "Play /practice/?ranked=time-60",
      "not on Skill yet: what is missing, and Play starts a 60-second run", JSON.stringify([k.me, k.play]));
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ mode: "old" });
    await p.waitForFunction(() => !document.getElementById("lb-status").hidden && !/Loading/.test(document.getElementById("lb-status").textContent), null, { timeout: 10000 }).catch(() => {});
    const s = await state(p);
    chk(s.status === "This is not ready yet. Try again later." && await p.evaluate(() => document.getElementById("lb-board").hidden), "an older service: one line, and nothing else", s.status);
    await ctx.close();
  }
  if (process.env.SHOTS) {
    const dir = resolve(process.env.SHOTS);
    mkdirSync(dir, { recursive: true });
    for (const width of [390, 1440]) {
      for (const [name, path] of [["time-typed", "/leaderboards/?board=time-typed"], ["skill", "/leaderboards/?board=skill"]]) {
        const { ctx, p } = await open({ width, signedIn: true, path });
        await shown(p);
        await p.waitForTimeout(400);
        await p.screenshot({ path: join(dir, `${name}-${width}.png`), fullPage: width === 1440 });
        await ctx.close();
      }
    }
    console.log(`  (screenshots in ${dir})`);
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; D holds that there is no word of either board)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks E are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
