#!/usr/bin/env node
/* check-leagues: release 55, Weekly leagues (plans/social.md, section 6,
   55; plans/boards.md, "Release 55"; engine/leagues.js, lb/leagues.js,
   pages/leagues-boot.js, the Worker's src/lb/leagues.ts). The account
   service's side (joining and leaving, the weekly placing and moves,
   the board read back) is tested in workers/api/test/leagues.test.ts.

   Node, always:
     A. The rules: five leagues, Lowland to
        Summit, with the ids from before the rename still read as the
        same league; boards of about 30 by rating (this season's, or
        last season's final in a season's first week for anyone with
        fewer than five rated runs, the unrated last), a small board joining its
        nearest (55.5 A), and fewer than 10 in all on one board, one or
        two included (the owner, 22 November 2026); the
        top 5 move up and the bottom 5 down, one in six on a smaller list
        (55.1 A); nobody up from Summit or down from Lowland; a week with
        no run is not listed and keeps its league (55.4 A).
     B. The words: a league's name, the one line after a move (55.3 A),
        the three groups (55.2 A), what the leagues are before you join,
        and an older service "not ready", said plainly.
     C. The account service: scores only from the runs it replayed and
        kept; a row on a board is a place, a handle, the week's best
        rated points and a move, nothing else; the people you blocked are
        hidden for you; nothing is sent from a board; leaving deletes it
        all; the placing runs once a week from the hourly sweep.
     D. The site: the row is under Compete beside Most improved, the page
        is built only with accounts, and the guide, the privacy page and
        What's new say what the leagues are and what is kept.
   The build (when _site is there), in whichever mode it was made:
     E. Accounts off: no page, no row, and no word of it in the guide or
        on the privacy page. Accounts on: the page, the row, the guide's
        section and the privacy paragraph.
   Browser (BASE_URL; the service is answered by the gate itself):
     F. Accounts on: signed out, the leagues explained with no Join; a
        service that does not know them (not ready, and nothing else
        shows); signed in, Join; a member's board in three groups, with
        last week's move, the points only (an older service's speed too), and nothing to press on a row;
        no board this week; Leave, in one step.

   Usage: node scripts/check-leagues.mjs
          BASE_URL=http://localhost:8765 node scripts/check-leagues.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DOWN, LEVELS, MIN_BOARD, SIZE, TOP_LEVEL, UP, buildBoards, inSeasonsFirstWeek, levelAt, levelOfId, moveCount, movedLevel, placingRating, rankBoard,
} from "../src/assets/js/engine/leagues.js";
import { isImprovedBoard } from "../src/assets/js/engine/improved.js";
import {
  EMPTY, GROUPS, NOTE, NO_BOARD, SIGNED_OUT, UNLISTED, entryLabel, failText, groupsOf, introText, leagueName, movedText, scoreText,
} from "../src/assets/js/lb/leagues.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { competePart } from "./lib/guide-compete.mjs";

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

/* The sentences the guide and the privacy page hold. */
const GUIDE = [
  "puts you on a board with about 30 typists near your rating each week. Everyone signed in starts in one; to leave, press Leave weekly leagues on the same page.",
  "There are five leagues: Lowland, Foothill, Ridge, Highland, and Summit. Everyone starts in Lowland.",
  "each league's typists are sorted by their rating this season and cut into boards of about 30. In a season's first week, a typist with fewer than 5 rated runs is sorted by last season's final rating.",
  "A board that would have fewer than 10 typists joins the board nearest to it in rating, and when fewer than 10 are placed in all, they share one board.",
  "Your score for the week is your best rated run of the week, in points, so a hard text is no handicap. A run counts when it is on a rated board; [Rating](/guide/rating/) lists them.",
  "When the week ends, the top 5 on a board move up a league and the bottom 5 move down. A board with fewer than 25 typists listed moves one in six each way, rounded up, and a typist listed alone moves nowhere. Nobody moves up from Summit or down from Lowland. A week without a rated run keeps your league, and you are not listed that week.",
  "in three groups: Moves up, Stays, and Moves down. Nothing else about anyone is shown, and nothing can be sent to anyone from a board. The people you blocked are hidden for you.",
];
const PRIVACY = [
  "Boards are cut by your rating. Your score, your best rated run of the week in points, comes from the runs kept for Most improved, with the points each one earned, so nothing more about your runs is kept for it.",
  "from the start: the first Monday after a week with a ranked run you submitted, you are placed on a board. While you are in them, the server keeps your league, when you joined, your last move between leagues, and which board you were placed on this week and last week.",
  "Others on your board see your rank, your codename, and your best score of the week, and nothing else; the people you blocked are hidden for you. Leave weekly leagues deletes all of it at once and keeps only that you left, so you are not placed again until you join; deleting your account deletes it too.",
  "A week's place on a league board is deleted within an hour of the end of the week after it, or sooner when you leave weekly leagues.",
];

console.log("\n## A. The rules");
{
  chk(LEVELS.map((l) => l.name).join() === "Lowland,Foothill,Ridge,Highland,Summit" && LEVELS.map((l) => l.id).join() === "lowland,foothill,ridge,highland,summit" && TOP_LEVEL === 4,
    "five leagues, Lowland to Summit", LEVELS.map((l) => l.name).join());
  chk(["bronze", "silver", "gold", "platinum", "diamond"].every((old, i) => levelOfId(old) === LEVELS[i] && levelOfId(LEVELS[i].id) === LEVELS[i]) && levelOfId("nope") === null,
    "an id from before the rename is read as the same league");
  chk(SIZE === 30 && MIN_BOARD === 10 && UP === 5 && DOWN === 5, "about 30 a board, a board under 10 joining its nearest, 5 up and 5 down (55.1 A, 55.5 A)", `${SIZE} ${MIN_BOARD} ${UP} ${DOWN}`);
  chk(JSON.stringify([30, 25, 24, 12, 6, 2, 1, 0].map(moveCount)) === "[5,5,4,2,1,1,0,0]", "one in six each way on a smaller list, rounded up; nobody alone moves", JSON.stringify([30, 25, 24, 12, 6, 2, 1, 0].map(moveCount)));
  const board = (level, n) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, handle: `H${String(i).padStart(2, "0")}`, level, best: 120 - i, at: "" }));
  const silver = rankBoard(board(1, 30));
  chk(silver.filter((r) => r.move === "up").map((r) => r.rank).join() === "1,2,3,4,5" && silver.filter((r) => r.move === "down").map((r) => r.rank).join() === "26,27,28,29,30",
    "on a board of 30, the top 5 move up and the bottom 5 move down");
  chk(!rankBoard(board(TOP_LEVEL, 30)).some((r) => r.move === "up") && !rankBoard(board(0, 30)).some((r) => r.move === "down"), "nobody moves up from Summit or down from Lowland");
  chk(movedLevel(1, "up") === 2 && movedLevel(1, "down") === 0 && movedLevel(4, "up") === 4 && movedLevel(0, "down") === 0 && levelAt(5) === null, "a move is one league, within Lowland and Summit");
  const some = rankBoard([...board(1, 4), { id: "idle", handle: "Idle", level: 1, best: null, at: null }]);
  chk(some.length === 4 && !some.some((r) => r.id === "idle"), "a week with no ranked run is not listed (55.4 A)");
  const sixty = Array.from({ length: 60 }, (_, i) => ({ id: `s${i}`, level: 0, rating: 20 + i }));
  const cut = buildBoards(sixty);
  chk(cut.length === 2 && cut[0].ids.length === 30 && cut[0].ids.includes("s0") && cut[1].ids.includes("s59"), "60 in a league make two boards of 30, by rating", JSON.stringify(cut.map((b) => b.ids.length)));
  chk(JSON.stringify(buildBoards(sixty.slice(0, 9)).map((b) => b.ids.length)) === "[9]", "fewer than 10 in all share one board");
  chk(JSON.stringify(buildBoards([{ id: "solo", level: 2, rating: 70 }])) === '[{"level":2,"ids":["solo"]}]', "one typist in all: a board of one");
  chk(JSON.stringify(buildBoards([{ id: "a", level: 0, rating: 30 }, { id: "b", level: 3, rating: 90 }]).map((b) => b.ids.length)) === "[2]", "two typists in two leagues: one board of two");
  let ok = true;
  for (let n = 10; n < 200; n += 3) {
    const people = Array.from({ length: n }, (_, i) => ({ id: `r${i}`, level: (i * 7) % 5, rating: 15 + ((i * 53) % 140) }));
    const bs = buildBoards(people);
    if (!bs.length || bs.some((b) => b.ids.length < MIN_BOARD) || bs.reduce((s, b) => s + b.ids.length, 0) !== n) ok = false;
  }
  chk(ok, "from 10 in all, everyone is placed and no board has fewer than 10 (55.5 A)");
  const mixed = [...Array.from({ length: 10 }, (_, i) => ({ id: `n${i}`, level: 0 })), ...Array.from({ length: 50 }, (_, i) => ({ id: `r${i}`, level: 0, rating: 1000 + i }))];
  const byRating = buildBoards(mixed);
  chk(byRating.length === 2 && byRating[0].ids.slice(0, 10).every((id) => id.startsWith("n")) && byRating[1].ids.includes("r49"), "a league is cut by rating, and those with none sort after everyone with one");
  const first = Date.UTC(2027, 0, 4, 1), later = Date.UTC(2027, 1, 1, 1);
  chk(inSeasonsFirstWeek(first) && !inSeasonsFirstWeek(later) && placingRating(2000, 4, 5000, true) === 5000 && placingRating(2000, 5, 5000, true) === 2000 && placingRating(2000, 4, 5000, false) === 2000 && placingRating(null, null, null, true) === 0,
    "in a season's first week, fewer than 5 rated runs are placed by last season's final rating");
}

console.log("\n## B. The words");
{
  chk(leagueName("foothill") === "Foothill league" && leagueName("silver") === "Foothill league" && leagueName("nope") === "", "a member's heading names the league, and an id from before the rename still does");
  chk(movedText({ dir: "up", from: "lowland" }) === "Last week you moved up from Lowland." && movedText({ dir: "down", from: "ridge" }) === "Last week you moved down from Ridge." && movedText({ dir: "up", from: "bronze" }) === "Last week you moved up from Lowland." && movedText(null) === "",
    "one line after a move (55.3 A), and none without one");
  chk(introText(5, 5) === "Each Monday I place you on a board of about 30 typists near your rating. When the week ends, the top 5 move up a league and the bottom 5 move down.", "what the leagues are, before you join", introText(5, 5));
  chk(NOTE === "Others on your board see only your rank, your codename, and your best score of the week. Nothing can be sent to you from a board. You can leave in one step.", "what others see, and that nothing can be sent", NOTE);
  chk(SIGNED_OUT === "This needs an account." && /^You have no board this week\./.test(NO_BOARD) && /post a rated run this week/.test(UNLISTED) && /^Nobody on your board/.test(EMPTY), "the lines for signed out, no board, not listed and an empty board");
  chk(GROUPS.map((g) => g[1]).join() === "Moves up,Stays,Moves down", "three groups, Moves up, Stays, and Moves down (55.2 A)");
  const g = groupsOf([{ rank: 1, move: "up" }, { rank: 2, move: "stay" }, { rank: 3, move: "down" }, { rank: 4 }]);
  chk(g.up.length === 1 && g.stay.length === 2 && g.down.length === 1, "each row in its group");
  chk(entryLabel({ rank: 3, handle: "QuietOtter" }) === "3rd QuietOtter" && entryLabel({ rank: 1, handle: "QuietOtter", me: true }) === "1st You", "a row is a place and a handle, You for your own");
  chk(scoreText({ points: 71.24 }, () => "x") === "71.2 points" && scoreText({ speed: 52 }, (n) => `${n} wpm`) === "52 wpm", "a row's score is its points, and an older service's speed is shown as before");
  chk(failText({ status: 404 }) === "This is not ready yet. Try again later." && /could not be reached/.test(failText({ offline: true })) && /did not load/.test(failText({ status: 500 })),
    "a service that does not know the leagues: not ready, said plainly; an error says what happened");
}

console.log("\n## C. The account service");
{
  const lg = read("workers/api/src/lb/leagues.ts");
  chk(/LEFT JOIN lb_runs r ON r\.user_id = p\.user_id AND r\.week = \?1/.test(lg) && /MAX\(r\.points\) AS best/.test(lg) && !/MAX\(r\.wpm\)/.test(lg) && !/claimed/.test(lg), "a week's score comes from the points of the runs the server replayed and kept (lb_runs), never a claimed number or a raw speed");
  chk(/placingRating\(/.test(lg) && /LEFT JOIN ratings cur/.test(lg) && /LEFT JOIN ratings prev/.test(lg), "the placing reads this season's and last season's rating");
  const mig107 = "workers/api/migrations/0107_league_points.sql";
  chk(existsSync(join(ROOT, mig107)) && /^ALTER TABLE lb_runs ADD COLUMN points REAL;$/m.test(read(mig107)) && /noColumn/.test(read("workers/api/src/lb/improved.ts")) && /rating \? rating\.runPoints : null/.test(read("workers/api/src/lb/routes.ts")),
    "a kept run gains its rated points (migration 0107, additive), and a database from before it still works");
  chk(isImprovedBoard("time-60") && !isImprovedBoard("daily") && /only for a board that counts|isImprovedBoard/.test(read("workers/api/src/lb/improved.ts")), "the same runs as Most improved: never the Daily, the Weekly challenge or the text of the year");
  chk(/\.map\(\(r\) => \(\{ rank: r\.rank, handle: r\.handle, points: round1\(r\.best\), move: r\.move, \.\.\.\(r\.id === me \? \{ me: true \} : \{\}\) \}\)\)/.test(lg),
    "a row on a board is a place, a handle, the week's best points and a move: no speed, no league, nothing else");
  chk(/ranked\.filter\(\(r\) => !hide\.has\(r\.id\)\)/.test(lg) && /SELECT blocked_id FROM blocks WHERE user_id = \?/.test(lg), "the people you blocked are hidden for you, places kept");
  chk(!/INSERT INTO (notices|messages|duels|feed_events|follows)/.test(lg) && !/:handle|\/leagues\/:/.test(lg), "nothing is sent from a board: no notice, message, duel, follow or route to a person");
  const idx = read("workers/api/src/index.ts");
  chk(/pathname === "\/leagues"\) return leagues\.get/.test(idx) && /m === "PUT" && pathname === "\/leagues"\) return leagues\.put/.test(idx) && (idx.match(/return leagues\./g) || []).length === 2,
    "two routes only: GET and PUT /leagues");
  const put = lg.slice(lg.indexOf("export async function put"), lg.indexOf("export async function placeLeagues"));
  chk(/DELETE FROM league_places WHERE user_id = \?/.test(put) && /DELETE FROM league_members WHERE user_id = \?/.test(put) && /assertTrustedOrigin/.test(put) && /requireUser/.test(put),
    "off again in one step: leaving deletes the league and the places");
  chk(/INSERT INTO league_members \(user_id, level, joined_at\) SELECT \?1, 0,/.test(put), "joining starts in Bronze");
  chk(/INSERT INTO league_weeks \(week, at\) VALUES \(\?, \?\) ON CONFLICT \(week\) DO NOTHING/.test(lg) && /nowMs - periodStart\(week\)! < DAY_MS/.test(lg), "the placing claims its week, once, on the week's Monday");
  const sw = read("workers/api/src/sweep.ts");
  chk(/await placeLeagues\(env, runsAt\);\s*await sweepLeagues\(env, runsAt\);/.test(sw) && sw.indexOf("placeLeagues(env, runsAt)") > sw.indexOf("sweepRuns(env, runsAt, BATCH)"), "the hourly sweep places and deletes old places");
  const mig = "workers/api/migrations/0034_leagues.sql";
  chk(existsSync(join(ROOT, mig)) && ["league_members", "league_places", "league_weeks"].every((t) => new RegExp(`CREATE TABLE IF NOT EXISTS ${t}`).test(read(mig))) && /ON DELETE CASCADE/.test(read(mig)),
    "migration 0034 makes the tables, which go with the account; the Worker also makes them on first use");
}

console.log("\n## D. The site's source");
{
  const nav = read("src/_data/navigation.js");
  /* Compete, its own section since release 125, after Practice and
     before the Library in the owner's order (release 188), from the
     ACCOUNTS spread that holds it. */
  const compete = nav.slice(nav.lastIndexOf("...(ACCOUNTS", nav.indexOf('id: "compete"')), nav.indexOf('id: "library"'));
  chk(/label: "Most improved"[\s\S]{0,400}?label: "Weekly leagues", href: "\/rating\/#week"/.test(compete), "Weekly leagues is a row under Compete's Leaderboards, beside Most improved, and opens Rating's This week");
  chk(/\.\.\.\(ACCOUNTS \? \[[\s\S]*?id: "leaderboards"/.test(compete), "Compete's Leaderboards, with its rows, only with accounts");
  /* The league is the rating's week (plans/competing.md, release 4): a
     part of the Rating page, at /rating/#week, and the old address leads
     there. */
  chk(!existsSync(join(ROOT, "src", "leagues.njk")) && /^\/leagues\/ \/rating\/#week 301$/m.test(read("src/_redirects")) && /^\/leagues \/rating\/#week 301$/m.test(read("src/_redirects")), "the league has no page of its own, and its old address leads to Rating's This week");
  chk(/permalink: on \? "\/rating\/" : false/.test(read("src/rating.11tydata.js")), "the page is built only with accounts");
  const whole = read("src/rating.njk");
  const page = whole.slice(whole.indexOf('id="wl"'), whole.indexOf('id="rating-season-view"'));
  chk(/data-view="season" aria-pressed="true">This season</.test(whole) && /data-view="week" aria-pressed="false">This week</.test(whole) && page.length > 500, "Rating has two parts, This season and This week, and the league is the second");
  chk(/id="rating-info" href="\/guide\/rating\/" aria-label="How the rating works" data-week-href="\/guide\/weekly-leagues\/" data-week-label="How the leagues work"/.test(whole) && /info\.setAttribute\("href", w \? guide\.weekHref : guide\.href\)/.test(read("src/assets/js/pages/rating-boot.js")), "the information button opens the guide's Weekly leagues while the week is in view");
  chk(/>Join weekly leagues</.test(page) && />Leave weekly leagues</.test(page), "Join and Leave, one press each");
  chk(GROUPS.every(([k, label]) => page.includes(`id="wl-${k}-h">${label}<`)), "the three groups' headings");
  chk(!/<a [^>]*class="[^"]*glist__row/.test(page) && !/inlineSvg "/.test(page), "no row of the week opens anything, and it has no icon of its own");
  const guideSrc = competePart("weekly-leagues");
  const guide = squash(guideSrc);
  const missingG = GUIDE.filter((s) => !guide.includes(s));
  chk(!missingG.length && guideSrc.includes('<h2 id="weekly-leagues">Weekly leagues</h2>'), "the guide says how the leagues work", missingG.join(" | "));
  const priv = squash(read("src/privacy.md"));
  const missingP = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missingP.length, "the privacy page says what is kept, who sees it, and for how long", missingP.join(" | "));
  const on = priv.indexOf('<h2 id="site-totals">'), end = priv.indexOf("{% endif %}## Cookies");
  const at = priv.indexOf("**Weekly leagues.**");
  chk(on > 0 && at > on && at < end, "and only in the build with accounts");
  const entry = read("src/changelog/release-55.md");
  chk(/^accounts: true$/m.test(entry) && /^order: 77$/m.test(entry) && /^labels: \[compete\]$/m.test(entry), "55's entry on What's new is about accounts, order 77");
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
  const page = join(SITE, "rating", "index.html");
  if (!API) {
    chk(!existsSync(page) && !existsSync(join(SITE, "leagues", "index.html")), "no Weekly leagues page");
    chk(!/\/leagues\//.test(site("index.html")) && !/\/leagues\//.test(site("privacy/index.html")), "no row or link to it");
    chk(!/Weekly leagues/i.test(guide) && !/Weekly leagues/i.test(priv), "the guide and the privacy page say nothing of it");
  } else {
    chk(existsSync(page) && !existsSync(join(SITE, "leagues", "index.html")) && /id="?wl"?/.test(site("rating/index.html")), "the Rating page is built with the week in it, and no page at the old address");
    const compete = existsSync(join(SITE, "menu", "compete", "index.html")) ? (site("menu/compete/index.html").match(/<main\b[\s\S]*?<\/main>/) || [""])[0] : "";
    /* One of Compete's large places since the Apple way (release 131).
       Since release 537 the owner's order puts Head to head first (the
       owner, December 16, 2026: Head to head leads Compete's page and
       panel, with Race at its top), and Weekly leagues is one of its rows:
       Ranked runs, then Race, Duels and Weekly leagues, then Leaderboards. */
    /* Since the second part of release 3 of plans/competing.md Compete's page holds a handful of links, and Weekly leagues is on Everything in Compete. */
    const competeAll = existsSync(join(SITE, "menu", "compete", "all", "index.html")) ? (site("menu/compete/all/index.html").match(/<main\b[\s\S]*?<\/main>/) || [""])[0] : "";
    chk(/href="?\/race\/"?[\s\S]*?href="?\/leaderboards\/"?/.test(compete) && /href="?\/rating\/#week"?/.test(competeAll), "Compete's page has Race and then Leaderboards, and Everything in Compete holds Weekly leagues");
    /* The built page shows a link as its words alone. */
    chk(GUIDE.map((s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")).every((s) => guide.includes(s)), "the guide's section is there");
    chk(PRIVACY.every((s) => priv.includes(s)), "and the privacy paragraph");
  }
}

/* ================================================================ browser */
if (B && built && API) {
  console.log("\n## F. In a browser, against a stand-in service");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const now = new Date();
  const resetsAt = new Date(now.getTime() + 3 * 86400000).toISOString();
  const RULES = { week: "2026-W47", now: now.toISOString(), resetsAt, up: 5, down: 5, size: 30, min: 10, version: 1 };
  const session = () => JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() });
  const entry = (rank, handle, points, move, me) => ({ rank, handle, points, move, ...(me ? { me: true } : {}) });
  const BOARD = {
    ...RULES, signedIn: true, on: true, level: "foothill", moved: { dir: "up", from: "lowland" },
    board: { members: 14, listed: true, entries: [
      entry(1, "BraveFinch", 71.2, "up"), entry(2, "QuietOtter", 69, "up", true),
      entry(3, "CalmHeron", 66, "stay"), entry(4, "SlowMoth", 50, "down"),
    ] },
  };

  async function open(answer, { signedIn = false, onPut = null } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const puts = [];
    await p.route(`${API}/**`, async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const u = new URL(req.url());
      if (u.pathname === "/auth/me") {
        return signedIn
          ? r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ user: { id: "u-1", handle: "QuietOtter" }, expiresAt: new Date(Date.now() + 864e5).toISOString() }) })
          : r.fulfill({ status: 401, contentType: "application/json", headers: cors, body: '{"error":"unauthenticated"}' });
      }
      if (u.pathname === "/leagues") {
        if (req.method() === "PUT") {
          const body = JSON.parse(req.postData() || "{}");
          puts.push(body);
          const out = onPut ? onPut(body) : { body: { ...RULES, signedIn: true, on: !!body.on, ...(body.on ? { level: "lowland", moved: null, board: null } : {}) } };
          return r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
        }
        const out = typeof answer === "function" ? answer(u) : answer;
        return r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
      }
      return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"not_found"}' });
    });
    if (signedIn) {
      await p.goto(`${B}/privacy/`, { waitUntil: "load" });
      await p.evaluate((s) => localStorage.setItem("tt:session.v1", s), session());
    }
    await p.goto(`${B}/rating/#week`, { waitUntil: "load" });
    await p.waitForFunction(() => { const s = document.getElementById("wl-status"); return s && (s.hidden || !/^Loading/.test(s.textContent)); }, null, { timeout: 10000 }).catch(() => {});
    return { ctx, p, puts };
  }
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const rows = (p, sel) => p.$$eval(`${sel} .glist__row`, (rs) => rs.map((r) => [...r.querySelectorAll("span")].filter((s) => !s.closest(".place") || s.matches(".place")).map((s) => s.textContent.trim()).join(" = ")));

  {
    const { ctx, p } = await open({ body: { ...RULES, signedIn: false, on: false } });
    chk(/^Each Monday I place you on a board of about 30 typists near your rating\./.test((await p.textContent("#wl-intro")).trim()) && await vis(p, "#wl-note"), "signed out: what the leagues are, and what others see");
    chk(await vis(p, "#wl-signed-out") && !(await vis(p, "#wl-join-btn")) && !(await vis(p, "#wl-head")), "they need an account; no Join, no board");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ status: 404, body: { error: "not_found", message: "Not found." } });
    chk((await p.textContent("#wl-status")).trim() === "This is not ready yet. Try again later.", "a service from before release 55: not ready, said plainly");
    chk(!(await vis(p, "#wl-join")) && !(await vis(p, "#wl-head")) && !(await vis(p, "#wl-leave")), "and nothing else shows");
    await ctx.close();
  }
  {
    const { ctx, p, puts } = await open({ body: { ...RULES, signedIn: true, on: false } }, { signedIn: true });
    chk(await vis(p, "#wl-join-btn") && !(await vis(p, "#wl-signed-out")), "signed in, after leaving: Join weekly leagues");
    await p.click("#wl-join-btn");
    await p.waitForFunction(() => !document.getElementById("wl-head").hidden, null, { timeout: 5000 }).catch(() => {});
    chk(JSON.stringify(puts) === '[{"on":true}]' && (await p.textContent("#wl-heading")).trim() === "Lowland league", "Join: one press, and you are in Lowland", JSON.stringify(puts));
    chk(/^You have no board this week\./.test((await p.textContent("#wl-none-text")).trim()) && await vis(p, "#wl-play") && !(await vis(p, "#wl-moved")), "with no board yet, says so, with Start a ranked run");
    await ctx.close();
  }
  {
    const { ctx, p, puts } = await open({ body: BOARD }, { signedIn: true });
    chk((await p.textContent("#wl-heading")).trim() === "Foothill league" && (await p.textContent("#wl-moved")).trim() === "Last week you moved up from Lowland.", "a member: the league, and last week's move in one line (55.3 A)");
    const up = await rows(p, "#wl-up-rows"), stay = await rows(p, "#wl-stay-rows"), down = await rows(p, "#wl-down-rows");
    chk(up.length === 2 && /^1st BraveFinch = 71\.2 points$/.test(up[0]) && /^2nd You = 69\.0 points$/.test(up[1]) && stay.length === 1 && /^3rd CalmHeron = 66\.0 points$/.test(stay[0]) && down.length === 1 && /^4th SlowMoth = 50\.0 points$/.test(down[0]),
      "three groups, Moves up, Stays, and Moves down, each row a place, a handle and the week's best points (55.2 A)", JSON.stringify({ up, stay, down }));
    chk((await p.getAttribute("#wl-up-rows li:nth-child(2) .glist__row", "aria-current")) === "true", "your own row is marked");
    chk((await p.$$eval("#wl-up-rows a, #wl-up-rows button, #wl-stay-rows a, #wl-stay-rows button, #wl-down-rows a, #wl-down-rows button", (x) => x.length)) === 0, "nothing on a row to press: nothing can be sent from a board");
    chk(/^Resets in (3 d 0 h|2 d 23 h)$/.test((await p.textContent("#wl-reset")) || "") && !(await vis(p, "#wl-unlisted")), "the week's reset, by the service's clock", await p.textContent("#wl-reset"));
    await p.click("#wl-leave-btn");
    await p.waitForFunction(() => !document.getElementById("wl-join").hidden, null, { timeout: 5000 }).catch(() => {});
    chk(JSON.stringify(puts) === '[{"on":false}]' && (await p.textContent("#wl-status")).trim() === "You left weekly leagues." && !(await vis(p, "#wl-up")) && await vis(p, "#wl-join-btn"),
      "Leave weekly leagues: one press, and the board is gone", JSON.stringify(puts));
    await ctx.close();
  }
  {
    const summit = { ...BOARD, level: "summit", moved: null, board: { members: 12, listed: false, entries: [entry(1, "BraveFinch", 140, "stay"), entry(2, "CalmHeron", 130, "down")] } };
    const { ctx, p } = await open({ body: summit }, { signedIn: true });
    chk(!(await vis(p, "#wl-up")) && await vis(p, "#wl-stay") && await vis(p, "#wl-down") && !(await vis(p, "#wl-moved")), "in Summit, no Moves up; with no move, no line");
    chk(await vis(p, "#wl-unlisted") && await vis(p, "#wl-play"), "not listed this week: says so, with Start a ranked run (55.4 A)");
    await ctx.close();
  }
  {
    /* A service from before points answers `speed` and an id from before the rename. */
    const old = { ...BOARD, level: "silver", moved: { dir: "up", from: "bronze" }, board: { members: 3, listed: true, entries: [{ rank: 1, handle: "QuietOtter", speed: 71.2, move: "stay", me: true }] } };
    const { ctx, p } = await open({ body: old }, { signedIn: true });
    const stay = await rows(p, "#wl-stay-rows");
    chk((await p.textContent("#wl-heading")).trim() === "Foothill league" && stay.length === 1 && /^1st You = 71\.2/.test(stay[0]) && !/points/.test(stay[0]),
      "an older service's answer: its league ids and its speed read as before", JSON.stringify(stay));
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
