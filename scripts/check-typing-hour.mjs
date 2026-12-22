#!/usr/bin/env node
/* check-typing-hour: release 63, a weekly typing hour (plans/social.md,
   section 6, 63; plans/boards.md, "Release 63"; engine/hour.js,
   lb/hour.js, pages/weekly-hour-boot.js, the Worker's src/lb/hour.ts).
   The account service's side is tested in workers/api/test/hour.test.ts.

   Node, always:
     A. The rules: every Sunday 16:00 to 17:00 UTC (63.1 A); a run may
        start until two minutes before the close and counts only before
        it; the board of an hour only once it has closed; a 60-second run
        on the ranked words (63.3 A), on no list of boards; the count and
        your place at any size, one typist and two included (the owner,
        22 November 2026), and the list of the top ten by handle only at
        10 or more (63.4 A, held for the owner's word).
     B. The words: the countdown, the Compete row's value, the card in
        each state, the closed hour's lines, the refusals, and "not
        ready" for an older service.
     C. The account service: the text is fixed by the server (a secret
        seed from the week, given only while the hour is open, the same
        one in every ticket); one start a week (63.2 A); a ticket only
        inside the hour, a run only before the close, both refused
        before anything is spent; the runs kept apart from the
        leaderboards, so nothing is published before the close; under 10
        typists the true count and your place, and no list of handles;
        Remove my entries, the sweep and
        migration 0035.
     D. The site: a menu row, Weekly hour, in Compete's This week group (release 76, M.3); the page only
        with accounts, the guide's section, the privacy paragraph, the
        What's new entry and the unranked run on the practice page.
   The build (when _site is there), in whichever mode it was made:
     E. Accounts off: no page, no row, and no word of it in the guide or
        on the privacy page. Accounts on: the page, the row, the guide's
        section and the privacy paragraph.
   Browser (BASE_URL; the service is answered by the gate itself):
     F. Accounts on: the page before, during and after the hour, signed
        out and signed in; the board with ten, with three, with two and
        with one; an older
        service; the Compete row's countdown; the hour's text unranked on
        the practice page, and nothing of it outside the hour; a refused
        second start on the ranked run.

   Usage: node scripts/check-typing-hour.mjs
          BASE_URL=http://localhost:8765 node scripts/check-typing-hour.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  LIST_MIN, HOUR_MS, LAST_START_MS, TOP, canStart, closesAt, counts, hourState, isClosed, isHourBoard, lastClosedWeek,
  nextOpensAt, opensAt, showsList,
} from "../src/assets/js/engine/hour.js";
import { BOARD_IDS, boardSpec, periodFor, rankedText } from "../src/assets/js/engine/ranked.js";
import { boardName, errorText, isBoard } from "../src/assets/js/lb/boards.js";
import { cardView, closedLine, countLine, failText, leftText, rowText, startedText, RANKED_URL, UNRANKED_URL } from "../src/assets/js/lb/hour.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { competePart, competeOnlyWithAccounts } from "./lib/guide-compete.mjs";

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

/* Sunday, November 22, 2026: the hour of 2026-W47. */
const WEEK = "2026-W47";
const OPEN = Date.UTC(2026, 10, 22, 16, 0, 0);
const CLOSE = OPEN + HOUR_MS;

/* The sentences the guide and the privacy page hold. */
const GUIDE = [
  "is one hour a week when everyone types the same text. The results appear when the hour closes.",
  "It opens every Sunday at 16:00 UTC and closes at 17:00 UTC; the page shows the time in your own time zone, and Compete → This week → Weekly hour counts down to it.",
  "The text is 60 seconds of the ranked words, chosen by the server and kept secret until the hour opens, so nobody can practice it before.",
  "With an account, the button starts your one ranked run of the hour, which posts itself when it ends. There is no second, even if the first is not posted, since everyone types the same text and a second try would be rehearsed.",
  "Start it by two minutes before the close; a run that reaches the server after the close does not count.",
  "The count and your place show however few typed it; the list of the ten fastest shows only when 10 or more did.",
];
const PRIVACY = [
  "Signed out, the request carries no cookie and nothing about you. Signed in, starting your ranked run of the hour records the week and the time you started, so you have one;",
  "the server keeps its own measure of the speed, raw speed, accuracy, consistency and length, and the time, but not your keystrokes.",
  "Nothing of the hour is shown before it closes. Then its page shows how many typed it, however few, and, to you alone, your own result and place. It shows the codenames and speeds of the ten fastest only when 10 or more typed it.",
  "or sooner with Remove my entries. A run of the weekly hour is deleted in the same way.",
];

console.log("\n## A. The rules");
{
  chk(new Date(opensAt(WEEK)).toISOString() === "2026-11-22T16:00:00.000Z" && new Date(closesAt(WEEK)).toISOString() === "2026-11-22T17:00:00.000Z",
    "the hour of 2026-W47 is Sunday, November 22, 16:00 to 17:00 UTC (63.1 A)");
  chk(new Date(opensAt("2027-W01")).getUTCDay() === 0 && new Date(opensAt("2026-W01")).getUTCDay() === 0, "every week's hour is on a Sunday, across a new year");
  chk(hourState(OPEN - 1).state === "before" && hourState(OPEN).state === "open" && hourState(CLOSE - 1).state === "open" && hourState(CLOSE).state === "closed",
    "before, open for exactly one hour, then closed");
  chk(!canStart(WEEK, OPEN - 1) && canStart(WEEK, OPEN) && canStart(WEEK, CLOSE - LAST_START_MS - 1) && !canStart(WEEK, CLOSE - LAST_START_MS) && LAST_START_MS === 120000,
    "a ranked run starts only inside the hour, until two minutes before the close");
  chk(!counts(WEEK, OPEN - 1) && counts(WEEK, CLOSE - 1) && !counts(WEEK, CLOSE), "a run counts only before the close");
  chk(!isClosed(WEEK, CLOSE - 1) && isClosed(WEEK, CLOSE) && lastClosedWeek(OPEN + 5) === "2026-W46" && lastClosedWeek(CLOSE) === WEEK,
    "the board shown is the latest hour that has closed, never the open one");
  chk(nextOpensAt(OPEN - 5) === OPEN && nextOpensAt(OPEN + 5) === OPEN + 7 * 86400000, "the next hour is this week's until it opens, then next week's");
  const s = boardSpec("hour");
  chk(s && s.mode === "time" && s.duration === 60 && s.words === boardSpec("time-60").words && periodFor("hour", OPEN) === WEEK, "a 60-second run on the ranked words, its period the week (63.3 A)");
  chk(isHourBoard("hour") && !BOARD_IDS.includes("hour") && !isBoard("hour") && boardName("hour") === "Weekly hour", "on no list of boards: not on the leaderboards, the Ranked runs page or Most improved");
  chk(rankedText("hour", 42) === rankedText("hour", 42) && rankedText("hour", 42) !== rankedText("hour", 43), "the text is built from the seed alone");
  chk(TOP === 10 && LIST_MIN === 10 && !showsList(9) && showsList(10), "the top ten, and the list of handles only at 10 or more (63.4 A)");
}

console.log("\n## B. The words");
{
  chk(leftText(2 * 86400000 + 4 * 3600000 + 11 * 60000 + 1) === "2 d 4 h 12 min" && leftText(59 * 60000) === "59 min" && leftText(0) === "", "the countdown: days, hours and minutes, rounded up");
  chk(rowText(OPEN - (2 * 86400000 + 4 * 3600000)) === "Opens in 2 d 4 h" && rowText(OPEN - 30 * 60000) === "Opens in 30 min" && rowText(OPEN + 1) === "Open now",
    "the This week row: Opens in 2 d 4 h, Opens in 30 min, Open now", [rowText(OPEN - (2 * 86400000 + 4 * 3600000)), rowText(OPEN - 30 * 60000), rowText(OPEN + 1)].join(" | "));
  chk(rowText(CLOSE + 1) === "Opens in 6 d 23 h", "after the close, it counts to next Sunday", rowText(CLOSE + 1));
  const iso = (ms) => new Date(ms).toISOString();
  const data = (state, extra = {}) => ({ state, opensAt: iso(OPEN), closesAt: iso(CLOSE), lastStartAt: iso(CLOSE - LAST_START_MS), nextOpensAt: iso(state === "before" ? OPEN : OPEN + 7 * 86400000), ...extra });
  const before = cardView(data("before"), OPEN - 3600000, "UTC");
  chk(before.label === "Next hour" && before.big === "1 h 0 min" && before.line === "Opens Sunday, November 22, at 4:00 PM, your time." && !before.open,
    "before: the time left, and when it opens in your own time", JSON.stringify(before));
  const open = cardView(data("open"), OPEN + 600000, "UTC");
  chk(open.label === "Open now" && open.big === "50 min left" && open.line === "Closes at 5:00 PM, your time. Start your run by 4:58 PM." && open.open,
    "during: the time left, the close and the last start", JSON.stringify(open));
  chk(/The last ranked run has started\.$/.test(cardView(data("open"), CLOSE - 60000, "UTC").line), "in the last two minutes it says no ranked run starts");
  chk(startedText({ started: true, submitted: true }) === "Your ranked run is in. The results appear when the hour closes. Typing it again is not ranked." && startedText({ started: false }) === "",
    "your own line once your run is in");
  chk(closedLine({ closesAt: iso(CLOSE) }, "UTC") === "Closed Sunday, November 22, at 5:00 PM, your time.", "the closed hour, in your own time");
  chk(countLine({ total: 12 }) === "12 people typed it." && countLine({ total: 0 }) === "Nobody typed it." && countLine({ total: null }) === "", "how many typed it, or that nobody did");
  chk(countLine({ total: 1 }) === "1 person typed it. The list of codenames shows only when 10 or more type it." && countLine({ total: 2 }) === "2 people typed it. The list of codenames shows only when 10 or more type it.", "one typist and two: the true count, and why there is no list");
  chk(failText({ status: 404 }) === "The weekly hour is not ready yet. Try again later." && /could not be reached/.test(failText({ offline: true })), "an older service: not ready, said plainly");
  chk(/^The weekly hour is not open now\./.test(errorText({ code: "hour_closed" })) && /^You have already started this hour's ranked run/.test(errorText({ code: "hour_typed" })), "the two refusals say what happened");
  chk(RANKED_URL === "/practice/?ranked=hour" && UNRANKED_URL === "/practice/?mode=time&duration=60&hour=1", "the ranked run and the same text unranked");
}

console.log("\n## C. The account service");
{
  const routes = read("workers/api/src/lb/routes.ts");
  const hour = read("workers/api/src/lb/hour.ts");
  const ticket = read("workers/api/src/lb/ticket.ts");
  chk(/spec\.hour \? await hourSeed\(env, period\)/.test(ticket), "the text is fixed by the server: a ticket of the hour carries the week's seed, never a random one");
  chk(/export async function hourSeed[\s\S]*?hmacSha256\(secretOf\(env\), "hour-seed\.v1\." \+ week\)/.test(hour), "the seed is an HMAC of the week under the service's secret, so nobody can work it out first");
  chk(/const seed = now\.state === "open" \? await hourSeed\(env, now\.week as string\) : null;/.test(hour), "GET /lb/hour gives the seed only while the hour is open");
  const tk = routes.slice(routes.indexOf("export async function ticket"), routes.indexOf("function reasonFor"));
  chk(tk.indexOf("await startHour(env, user.id, now)") > 0 && tk.indexOf("await startHour(env, user.id, now)") < tk.indexOf("await issueTicket("), "one start a week, written before the ticket is issued (63.2 A)");
  chk(/if \(!canStart\(week, nowMs\)\)[\s\S]*?"hour_closed"/.test(hour) && /ON CONFLICT \(week, user_id\) DO NOTHING[\s\S]*?"hour_typed"/.test(hour), "a ticket only inside the hour, and a second start is refused");
  const sub = routes.slice(routes.indexOf("export async function submit"), routes.indexOf("async function rankOf"));
  chk(sub.indexOf("assertCounts(periodFor(t.b, t.i)!, now)") > 0 && sub.indexOf("assertCounts(") < sub.indexOf("// Spend it."), "a run sent after the close is refused before its ticket is spent");
  chk(sub.indexOf("if (spec.hour) {") > sub.indexOf('return refuse("too_quick"') && sub.indexOf("if (spec.hour) {") < sub.indexOf("INSERT INTO lb_entries") && /if \(spec\.hour\) \{\s*await recordHourRun[\s\S]*?return json\(\{\s*accepted: true, board, period, computed, hour:/.test(sub),
    "an accepted run of the hour is kept apart, after every refusal, and answered with no place: nothing reaches a leaderboard");
  chk(/const lw = lastClosedWeek\(nowMs\) as string;\s*if \(!isClosed\(lw, nowMs\)\)/.test(hour), "the board read is always an hour that has closed");
  chk(/const listed = showsList\(total\);/.test(hour) && /closesAt: iso\(closesAt\(lw\)!\), total, entries \}/.test(hour) && /LIMIT \?`,\s*\)\.bind\(lw, TOP\)/.test(hour), "the count always, and the top ten only at 10 or more (63.4 A)");
  chk(!/if \(listed\) \{\s*const ahead/.test(hour) && /rank: \(ahead\?\.n \?\? 0\) \+ 1/.test(hour), "your place at any size");
  chk((routes.match(/isHourBoard\(boardId\)/g) || []).length === 3 && /!boardSpec\(b\) \|\| isHourBoard\(b\)/.test(routes), "no leaderboard, spread, proof or report reaches the hour");
  chk(/await deleteHourRuns\(env, user\.id\)/.test(routes.slice(routes.indexOf("export async function deleteMine"))) && /WHERE user_id = \? AND week = \?/.test(hour), "Remove my entries deletes the runs, keeping only the start of an hour not yet closed");
  chk(/sweepHourRuns\(env, runsAt, BATCH\)/.test(read("workers/api/src/sweep.ts")), "the hourly sweep deletes old weeks");
  const index = read("workers/api/src/index.ts");
  chk(/pathname === "\/lb\/hour"\) return hour\.board/.test(index) && index.indexOf('"/lb/hour"') < index.indexOf('match(pathname, "/lb/:board")'), "GET /lb/hour is routed above /lb/:board");
  chk(existsSync(join(ROOT, "workers/api/migrations/0035_hour_runs.sql")) && /CREATE TABLE IF NOT EXISTS hour_runs/.test(read("workers/api/migrations/0035_hour_runs.sql")) && /CREATE TABLE IF NOT EXISTS hour_runs/.test(hour),
    "migration 0035 makes hour_runs, and the Worker makes it on first use");
  chk(!/proof_key|SYNC\.put/.test(hour), "no keystroke log of the hour is kept");
}

console.log("\n## D. The site's source");
{
  const nav = read("src/_data/navigation.js");
  /* Compete, its own section since release 125, after Practice and
     before the Library in the owner's order (release 188), from the
     ACCOUNTS spread that holds it. */
  const compete = nav.slice(nav.lastIndexOf("...(ACCOUNTS", nav.indexOf('id: "compete"')), nav.indexOf('id: "library"'));
  /* Until release 76 Compete's panel was full and the hour had no menu
     row: Compete's page drew a group of its own for it (lb/hour-row.js).
     Release 76 (M.3) made it a real row, Weekly hour, in Compete's This
     week group, in the build with accounts; the drawn group went. */
  /* This week is Compete's last group. */
  const week = compete.slice(compete.indexOf('label: "This week"'));
  chk(/\{ label: "Weekly hour", href: "\/weekly-hour\/"/.test(week) && !existsSync(join(ROOT, "src/assets/js/lb/hour-row.js")) && !/hour-row\.js/.test(read("src/menu.njk")),
    "a menu row, Weekly hour, in Compete's This week group; no group drawn for it (M.3; Play's from release 119 to release 124)");
  chk(/permalink: on \? "\/weekly-hour\/" : false/.test(read("src/weekly-hour.11tydata.js")), "the page is built only with accounts");
  const page = read("src/weekly-hour.njk");
  chk(/href="\/guide\/weekly-hour\/" aria-label="How the weekly hour works"/.test(page), "the information button opens the guide's Weekly hour");
  chk(/>Type the hour's text</.test(page), "during the hour the card holds one button");
  chk(/if \(u\.pathname === "\/weekly-hour\/"\) return \{ kind: "hour" \};/.test(read("src/assets/js/lb/compete-values.js")), "the This week row counts down from the clock alone");
  const prac = read("src/assets/js/pages/practice-boot.js");
  chk(/params\.get\("hour"\) === "1" && state\.mode === "time"/.test(prac) && /d && d\.state === "open" && rk\.isSeed\(d\.seed\) \? rk\.rankedText\("hour", d\.seed\)/.test(prac), "the unranked run types the hour's text, only while the hour is open");
  chk(/if \(state\._hourText\) return "practice";/.test(prac), "and sets no personal best");
  const guideSrc = competePart("weekly-hour");
  const guide = squash(guideSrc);
  const missingG = GUIDE.filter((s) => !guide.includes(s));
  chk(!missingG.length && guideSrc.includes('<h2 id="weekly-hour">Weekly hour</h2>'), "the guide says how the hour works", missingG.join(" | "));
  chk(competeOnlyWithAccounts("weekly-hour"), "and only in the build with accounts");
  const priv = squash(read("src/privacy.md"));
  const missingP = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missingP.length, "the privacy page says what is kept, who sees it, and for how long", missingP.join(" | "));
  const on = priv.indexOf('<h2 id="site-totals">'), end = priv.indexOf("{% endif %}## Cookies");
  const at = priv.indexOf("**The weekly hour.**");
  chk(on > 0 && at > on && at < end, "and only in the build with accounts");
  const entry = read("src/changelog/release-63.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 78$/m.test(entry), "63's entry on What's new is about accounts, order 78");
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
  console.log("\n(no _site: the build checks E and the browser checks F are skipped)");
} else {
  const site = (p) => readFileSync(join(SITE, p), "utf8");
  API = apiOf(site("index.html"));
  console.log(`\n## E. The build, with accounts ${API ? "on" : "off"}`);
  const text = (html) => squash(html.replace(/<[^>]+>/g, " ")
    .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[‘’]/g, "'"));
  const guide = text(site(GUIDE_ALL_FILE));
  const priv = text(site("privacy/index.html"));
  const page = join(SITE, "weekly-hour", "index.html");
  if (!API) {
    chk(!existsSync(page), "no Weekly hour page");
    chk(!/\/weekly-hour\//.test(site("index.html")) && !/\/weekly-hour\//.test(site("privacy/index.html")), "no row or link to it");
    chk(!/Weekly hour|weekly hour/.test(guide) && !/weekly hour/i.test(priv), "the guide and the privacy page say nothing of it");
  } else {
    chk(existsSync(page), "the page is built");
    /* Since the menus' contents (December 10, 2026) Compete's page shows
       the three groups the header's panel shows, and since release 537
       Head to head is one of them where This week was; every other link
       is on Everything in Compete (/menu/compete/all/). */
    const mainOf = (p) => existsSync(join(SITE, ...p.split("/"))) ? (site(p).match(/<main\b[\s\S]*?<\/main>/) || [""])[0] : "";
    const compete = mainOf("menu/compete/index.html"), all = mainOf("menu/compete/all/index.html");
    chk(/href="?\/weekly-hour\/"?/.test(all) && !/lb\/hour-row\.js/.test(compete + all), "Everything in Compete holds the Weekly hour link, and neither page loads a script that draws a group for it (release 125)");
    chk(GUIDE.every((s) => guide.includes(s)), "the guide's section is there", GUIDE.filter((s) => !guide.includes(s)).join(" | "));
    chk(PRIVACY.every((s) => priv.includes(s)), "and the privacy paragraph", PRIVACY.filter((s) => !priv.includes(s)).join(" | "));
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## F. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const iso = (ms) => new Date(ms).toISOString();
  const SEED = 424242;
  /* GET /lb/hour as the service answers it at `now`. */
  const HOUR = (now, extra = {}) => {
    const s = hourState(now);
    const lw = lastClosedWeek(now);
    return {
      version: 1, now: iso(now), week: s.week, state: s.state, opensAt: iso(s.opensAt), closesAt: iso(s.closesAt), lastStartAt: iso(s.lastStartAt),
      nextOpensAt: iso(nextOpensAt(now)), seed: s.state === "open" ? SEED : null, top: 10, listMin: 10,
      results: { week: lw, opensAt: iso(opensAt(lw)), closesAt: iso(closesAt(lw)), total: 3, entries: [] },
      ...extra,
    };
  };
  const TEN = Array.from({ length: 10 }, (_, i) => ({ rank: i + 1, handle: `Typist-${i + 1}`, wpm: 100 - i, acc: 97 }));
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });

  async function open(answer, { signedIn = false, url = "/weekly-hour/", ticket = null } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const asked = [];
    await p.route(`${API}/**`, async (r) => {
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(r.request().url());
      if (u.pathname === "/auth/me") {
        return signedIn
          ? r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) })
          : r.fulfill({ status: 401, contentType: "application/json", headers: cors, body: '{"error":"unauthenticated"}' });
      }
      if (u.pathname === "/lb/hour") {
        asked.push(u.pathname);
        const out = typeof answer === "function" ? answer(u) : answer;
        return r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
      }
      if (u.pathname === "/lb/ticket" && ticket) {
        asked.push(u.pathname);
        return r.fulfill({ status: ticket.status, contentType: "application/json", headers: cors, body: JSON.stringify(ticket.body) });
      }
      return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"not_found"}' });
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    }
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    if (url === "/weekly-hour/") {
      await p.waitForFunction(() => { const s = document.getElementById("wh-status"); return s && (s.hidden || !/^Loading/.test(s.textContent)); }, null, { timeout: 10000 }).catch(() => {});
    }
    return { ctx, p, asked };
  }
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const txt = async (p, sel) => ((await p.textContent(sel).catch(() => "")) || "").trim().replace(/’/g, "'");
  const rows = (p, sel) => p.$$eval(`${sel} .glist__row`, (rs) => rs.map((r) => [...r.querySelectorAll("span")].map((s) => s.textContent.trim()).join(" = ")));
  const real = Date.now();
  const st = hourState(real);
  /* Times this week, by the real clock, so the page's own clock agrees. */
  const BEFORE = real;
  const DURING = st.opensAt + 10 * 60000;
  const AFTER = st.closesAt + 60000;

  {
    const { ctx, p } = await open({ body: HOUR(BEFORE) });
    if (st.state === "before") {
      chk((await txt(p, "#wh-card-label")) === "Next hour" && /^(\d+ d )?(\d+ h )?\d+ min$/.test(await txt(p, "#wh-left")) && /^Opens Sunday, /.test(await txt(p, "#wh-line")), "before the hour: the time left and when it opens", `${await txt(p, "#wh-left")} | ${await txt(p, "#wh-line")}`);
      chk(!(await vis(p, "#wh-go")), "and no button before it opens");
    }
    chk(await vis(p, "#wh-signed-out") && (await txt(p, "#wh-count")) === "3 people typed it. The list of codenames shows only when 10 or more type it." && !(await vis(p, "#wh-entries")), "signed out, a small last hour: its true count, no list, and your result needs an account");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ body: HOUR(DURING) });
    chk((await txt(p, "#wh-card-label")) === "Open now" && /left$/.test(await txt(p, "#wh-left")), "during the hour: Open now and the time left", await txt(p, "#wh-left"));
    chk(await vis(p, "#wh-go") && (await p.getAttribute("#wh-go", "href")) === UNRANKED_URL && (await txt(p, "#wh-go")) === "Type the hour's text", "signed out: one button, the same text unranked");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ body: HOUR(DURING, { me: { started: false, submitted: false, result: null } }) }, { signedIn: true });
    chk((await p.getAttribute("#wh-go", "href")) === RANKED_URL && !(await vis(p, "#wh-mine")), "signed in, not yet started: the button starts the one ranked run (63.2 A)");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ body: HOUR(DURING, { me: { started: true, submitted: true, result: null } }) }, { signedIn: true });
    chk((await p.getAttribute("#wh-go", "href")) === UNRANKED_URL && /^Your ranked run is in\./.test(await txt(p, "#wh-mine")), "once started: your run is in, and the button types it unranked");
    await ctx.close();
  }
  {
    const body = HOUR(AFTER, { results: { ...HOUR(AFTER).results, total: 12, entries: TEN }, me: { started: true, submitted: true, result: { wpm: 80, acc: 96.5, rank: 12 } } });
    const { ctx, p } = await open({ body }, { signedIn: true });
    const top = await rows(p, "#wh-entries");
    chk(top.length === 10 && /^1st Typist-1 = 100/.test(top[0]) && /^10th Typist-10 = 91/.test(top[9]), "after the close: the top ten (63.4 A)", JSON.stringify(top));
    chk((await txt(p, "#wh-count")) === "12 people typed it." && /^Closed /.test(await txt(p, "#wh-closed")), "how many typed it, and when it closed");
    const you = await rows(p, "#wh-you-rows");
    chk(you[0] === "Place = 12th" && /^Speed = 80/.test(you[1] || "") && you[2] === "Accuracy = 96.5%", "and your own result and place", JSON.stringify(you));
    await ctx.close();
  }
  {
    const body = HOUR(AFTER, { results: { ...HOUR(AFTER).results, total: 2 }, me: { started: true, submitted: true, result: { wpm: 80, acc: 96, rank: 2 } } });
    const { ctx, p } = await open({ body }, { signedIn: true });
    const you = await rows(p, "#wh-you-rows");
    chk(you[0] === "Place = 2nd" && /^Speed = 80/.test(you[1] || "") && !(await vis(p, "#wh-entries")) && /^2 people typed it\./.test(await txt(p, "#wh-count")), "two typists: the count of 2 and your place, and no list of handles", JSON.stringify(you));
    await ctx.close();
  }
  {
    const body = HOUR(AFTER, { results: { ...HOUR(AFTER).results, total: 1 }, me: { started: true, submitted: true, result: { wpm: 80, acc: 96, rank: 1 } } });
    const { ctx, p } = await open({ body }, { signedIn: true });
    const you = await rows(p, "#wh-you-rows");
    chk(you[0] === "Place = 1st" && /^1 person typed it\./.test(await txt(p, "#wh-count")) && !(await vis(p, "#wh-entries")), "one typist: a count of 1 and first place", JSON.stringify(you));
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ status: 404, body: { error: "not_found", message: "Not found." } });
    chk((await txt(p, "#wh-status")) === "The weekly hour is not ready yet. Try again later." && !(await vis(p, "#wh-card")) && !(await vis(p, "#wh-results")), "a service from before release 63: not ready, and nothing else shows");
    await ctx.close();
  }
  {
    const { ctx, p, asked } = await open({ body: HOUR(real) }, { url: "/menu/compete/all/", signedIn: true });
    await p.waitForFunction(() => { const v = document.querySelector('main a.mc-row[href="/weekly-hour/"] .mc-row__value'); return v && !v.hidden; }, null, { timeout: 10000 }).catch(() => {});
    const value = await p.evaluate(() => { const a = document.querySelector('main a.mc-row[href="/weekly-hour/"] .mc-row__value'); return a && !a.hidden ? a.textContent.trim() : ""; });
    chk(/^(Opens in (\d+ d )?\d+ h|Opens in \d+ min|Open now)$/.test(value) && !asked.length, "signed in, Compete's Weekly hour row counts down to the hour, and asks the service nothing for it", `${value} ${JSON.stringify(asked)}`);
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ body: HOUR(DURING) }, { url: UNRANKED_URL });
    await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 }).catch(() => {});
    const target = await p.evaluate(() => (window.__tt && window.__tt.target) || "");
    const caption = await p.evaluate(() => { const c = document.getElementById("tt-caption"); return c && !c.hidden ? c.textContent.trim() : ""; });
    chk(String(target).split(" ").slice(0, 20).join(" ") === rankedText("hour", SEED).split(" ").slice(0, 20).join(" ") && /Weekly hour text/.test(caption), "the hour's text unranked: the server's seed, the very words of the ranked run", `${String(target).slice(0, 60)} | ${caption}`);
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ body: HOUR(AFTER) }, { url: UNRANKED_URL });
    await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 }).catch(() => {});
    const caption = await p.evaluate(() => { const c = document.getElementById("tt-caption"); return c && !c.hidden ? c.textContent.trim() : ""; });
    chk(!/Weekly hour text/.test(caption), "outside the hour the address is an ordinary 60-second test", caption);
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ body: HOUR(DURING) }, { url: RANKED_URL, signedIn: true, ticket: { status: 409, body: { error: "hour_typed", message: "You have already started this hour's run." } } });
    await p.waitForSelector("#tt-ranked-note", { timeout: 10000 }).catch(() => {});
    chk(/^You have already started this hour's ranked run/.test(await txt(p, "#tt-ranked-note")) && (await p.getAttribute("#tt-ranked-ordinary", "href")) === UNRANKED_URL && await vis(p, "#tt-ranked-hour"),
      "a second ranked start is refused, with the page and the same text unranked", await txt(p, "#tt-ranked-note"));
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (B && built && !API) {
  console.log("\n(accounts off: nothing to open in a browser; E holds that there is no page)");
} else if (built) {
  console.log("\n(BASE_URL not set: the browser checks F are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
