#!/usr/bin/env node
/* check-leagues: release 55, Weekly leagues (plans/social.md, section 6,
   55; plans/boards.md, "Release 55"; engine/leagues.js, lb/leagues.js,
   pages/leagues-boot.js, the Worker's src/lb/leagues.ts). The account
   service's side (joining and leaving, the weekly placing and moves,
   the board read back) is tested in workers/api/test/leagues.test.ts.

   Node, always:
     A. The rules: the leagues are the rating's tiers, Bronze to
        Diamond; boards of about 30 by speed, a small board joining its
        nearest (55.5 A), and fewer than 10 in all on one board, one or
        two included (the owner, 22 November 2026); the
        top 5 move up and the bottom 5 down, one in six on a smaller list
        (55.1 A); nobody up from Diamond or down from Bronze; a week with
        no run is not listed and keeps its league (55.4 A).
     B. The words: a league's name, the one line after a move (55.3 A),
        the three groups (55.2 A), what the leagues are before you join,
        and an older service "not ready", said plainly.
     C. The account service: scores only from the runs it replayed and
        kept; a row on a board is a place, a handle, the week's best
        speed and a move, nothing else; the people you blocked are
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
        last week's move, the speed only, and nothing to press on a row;
        no board this week; Leave, in one step.

   Usage: node scripts/check-leagues.mjs
          BASE_URL=http://localhost:8765 node scripts/check-leagues.mjs */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DOWN, LEVELS, MIN_BOARD, SIZE, TOP_LEVEL, UP, buildBoards, levelAt, moveCount, movedLevel, rankBoard,
} from "../src/assets/js/engine/leagues.js";
import { TIERS } from "../src/assets/js/engine/rating.js";
import { isImprovedBoard } from "../src/assets/js/engine/improved.js";
import {
  EMPTY, GROUPS, NOTE, NO_BOARD, SIGNED_OUT, UNLISTED, entryLabel, failText, groupsOf, introText, leagueName, movedText,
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
  "puts you on a board of about 30 typists near your speed each week. Everyone signed in is in them from the start, and Leave weekly leagues, on the same page, takes you out at once, until you join again.",
  "There are five leagues, named for the rating's tiers: Bronze, Silver, Gold, Platinum and Diamond. Everyone starts in Bronze.",
  "A board that would have fewer than 10 typists joins the board nearest to it in speed, and when fewer than 10 are placed in all, they share one board.",
  "Your score for the week is your best ranked run of the week, as the server measured it.",
  "When the week ends, the top 5 on a board move up a league and the bottom 5 move down. A board with fewer than 25 typists listed moves one in six each way, rounded up, and a typist listed alone moves nowhere. Nobody moves up from Diamond or down from Bronze. A week without a ranked run keeps your league, and you are not listed that week.",
  "in three groups: Moves up, Stays and Moves down. Nothing else about anyone is shown, and nothing can be sent to anyone from a board. The people you blocked are hidden for you.",
];
const PRIVACY = [
  "from the start: the first Monday after a week with a ranked run you submitted, you are placed on a board. While you are in them, the server keeps your league, when you joined, your last move between leagues, and which board you were placed on this week and last week.",
  "Others on your board see your rank, your codename and your best speed of the week, and nothing else; the people you blocked are hidden for you. Leave weekly leagues deletes all of it at once and keeps only that you left, so you are not placed again until you join; deleting your account deletes it too.",
  "A week's place on a league board is deleted within an hour of the end of the week after it, or sooner when you leave weekly leagues.",
];

console.log("\n## A. The rules");
{
  chk(JSON.stringify(LEVELS.map((l) => l.name)) === JSON.stringify(TIERS.map((t) => t.name)) && LEVELS.map((l) => l.name).join() === "Bronze,Silver,Gold,Platinum,Diamond" && TOP_LEVEL === 4,
    "the leagues are the rating's tiers, Bronze to Diamond", LEVELS.map((l) => l.name).join());
  chk(SIZE === 30 && MIN_BOARD === 10 && UP === 5 && DOWN === 5, "about 30 a board, a board under 10 joining its nearest, 5 up and 5 down (55.1 A, 55.5 A)", `${SIZE} ${MIN_BOARD} ${UP} ${DOWN}`);
  chk(JSON.stringify([30, 25, 24, 12, 6, 2, 1, 0].map(moveCount)) === "[5,5,4,2,1,1,0,0]", "one in six each way on a smaller list, rounded up; nobody alone moves", JSON.stringify([30, 25, 24, 12, 6, 2, 1, 0].map(moveCount)));
  const board = (level, n) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, handle: `H${String(i).padStart(2, "0")}`, level, best: 120 - i, at: "" }));
  const silver = rankBoard(board(1, 30));
  chk(silver.filter((r) => r.move === "up").map((r) => r.rank).join() === "1,2,3,4,5" && silver.filter((r) => r.move === "down").map((r) => r.rank).join() === "26,27,28,29,30",
    "on a board of 30, the top 5 move up and the bottom 5 move down");
  chk(!rankBoard(board(TOP_LEVEL, 30)).some((r) => r.move === "up") && !rankBoard(board(0, 30)).some((r) => r.move === "down"), "nobody moves up from Diamond or down from Bronze");
  chk(movedLevel(1, "up") === 2 && movedLevel(1, "down") === 0 && movedLevel(4, "up") === 4 && movedLevel(0, "down") === 0 && levelAt(5) === null, "a move is one league, within Bronze and Diamond");
  const some = rankBoard([...board(1, 4), { id: "idle", handle: "Idle", level: 1, best: null, at: null }]);
  chk(some.length === 4 && !some.some((r) => r.id === "idle"), "a week with no ranked run is not listed (55.4 A)");
  const sixty = Array.from({ length: 60 }, (_, i) => ({ id: `s${i}`, level: 0, speed: 20 + i }));
  const cut = buildBoards(sixty);
  chk(cut.length === 2 && cut[0].ids.length === 30 && cut[0].ids.includes("s0") && cut[1].ids.includes("s59"), "60 in a league make two boards of 30, by speed", JSON.stringify(cut.map((b) => b.ids.length)));
  chk(JSON.stringify(buildBoards(sixty.slice(0, 9)).map((b) => b.ids.length)) === "[9]", "fewer than 10 in all share one board");
  chk(JSON.stringify(buildBoards([{ id: "solo", level: 2, speed: 70 }])) === '[{"level":2,"ids":["solo"]}]', "one typist in all: a board of one");
  chk(JSON.stringify(buildBoards([{ id: "a", level: 0, speed: 30 }, { id: "b", level: 3, speed: 90 }]).map((b) => b.ids.length)) === "[2]", "two typists in two leagues: one board of two");
  let ok = true;
  for (let n = 10; n < 200; n += 3) {
    const people = Array.from({ length: n }, (_, i) => ({ id: `r${i}`, level: (i * 7) % 5, speed: 15 + ((i * 53) % 140) }));
    const bs = buildBoards(people);
    if (!bs.length || bs.some((b) => b.ids.length < MIN_BOARD) || bs.reduce((s, b) => s + b.ids.length, 0) !== n) ok = false;
  }
  chk(ok, "from 10 in all, everyone is placed and no board has fewer than 10 (55.5 A)");
}

console.log("\n## B. The words");
{
  chk(leagueName("silver") === "Silver league" && leagueName("nope") === "", "a member's heading names the league");
  chk(movedText({ dir: "up", from: "bronze" }) === "Last week you moved up from Bronze." && movedText({ dir: "down", from: "gold" }) === "Last week you moved down from Gold." && movedText(null) === "",
    "one line after a move (55.3 A), and none without one");
  chk(introText(5, 5) === "Each Monday I place you on a board of about 30 typists near your speed. When the week ends, the top 5 move up a league and the bottom 5 move down.", "what the leagues are, before you join", introText(5, 5));
  chk(NOTE === "Others on your board see only your rank, your codename and your best speed of the week. Nothing can be sent to you from a board. You can leave in one step.", "what others see, and that nothing can be sent", NOTE);
  chk(SIGNED_OUT === "Weekly leagues need an account." && /^You have no board this week\./.test(NO_BOARD) && /post a ranked run this week/.test(UNLISTED) && /^Nobody on your board/.test(EMPTY), "the lines for signed out, no board, not listed and an empty board");
  chk(GROUPS.map((g) => g[1]).join() === "Moves up,Stays,Moves down", "three groups, Moves up, Stays and Moves down (55.2 A)");
  const g = groupsOf([{ rank: 1, move: "up" }, { rank: 2, move: "stay" }, { rank: 3, move: "down" }, { rank: 4 }]);
  chk(g.up.length === 1 && g.stay.length === 2 && g.down.length === 1, "each row in its group");
  chk(entryLabel({ rank: 3, handle: "QuietOtter" }) === "3rd QuietOtter" && entryLabel({ rank: 1, handle: "QuietOtter", me: true }) === "1st You", "a row is a place and a handle, You for your own");
  chk(failText({ status: 404 }) === "Weekly leagues are not ready yet. Try again later." && /could not be reached/.test(failText({ offline: true })) && /could not be loaded/.test(failText({ status: 500 })),
    "a service that does not know the leagues: not ready, said plainly; an error says what happened");
}

console.log("\n## C. The account service");
{
  const lg = read("workers/api/src/lb/leagues.ts");
  chk(/LEFT JOIN lb_runs r ON r\.user_id = p\.user_id AND r\.week = \?1/.test(lg) && !/claimed/.test(lg), "a week's score comes from the runs the server replayed and kept (lb_runs), never a claimed number");
  chk(isImprovedBoard("time-60") && !isImprovedBoard("daily") && /only for a board that counts|isImprovedBoard/.test(read("workers/api/src/lb/improved.ts")), "the same runs as Most improved: never the Daily, the Weekly challenge or the text of the year");
  chk(/\.map\(\(r\) => \(\{ rank: r\.rank, handle: r\.handle, speed: round1\(r\.best\), move: r\.move, \.\.\.\(r\.id === me \? \{ me: true \} : \{\}\) \}\)\)/.test(lg),
    "a row on a board is a place, a handle, the week's best speed and a move: no other speed, no league, nothing else");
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
  chk(/label: "Most improved"[\s\S]{0,400}?label: "Weekly leagues", href: "\/leagues\/"/.test(compete), "Weekly leagues is a row under Compete's Leaderboards, beside Most improved");
  chk(/\.\.\.\(ACCOUNTS \? \[[\s\S]*?id: "leaderboards"/.test(compete), "Compete's Leaderboards, with its rows, only with accounts");
  chk(/permalink: on \? "\/leagues\/" : false/.test(read("src/leagues.11tydata.js")), "the page is built only with accounts");
  const page = read("src/leagues.njk");
  chk(/href="\/guide\/weekly-leagues\/" aria-label="How the leagues work"/.test(page), "the information button opens the guide's Weekly leagues");
  chk(/>Join weekly leagues</.test(page) && />Leave weekly leagues</.test(page), "Join and Leave, one press each");
  chk(GROUPS.every(([k, label]) => page.includes(`id="wl-${k}-h">${label}<`)), "the three groups' headings");
  chk(!/<a [^>]*class="[^"]*glist__row/.test(page) && !/inlineSvg "(?!chevron-left|info)/.test(page), "no row opens anything, and the only icons are Back and the information button (Lucide)");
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
  const page = join(SITE, "leagues", "index.html");
  if (!API) {
    chk(!existsSync(page), "no Weekly leagues page");
    chk(!/\/leagues\//.test(site("index.html")) && !/\/leagues\//.test(site("privacy/index.html")), "no row or link to it");
    chk(!/Weekly leagues/i.test(guide) && !/Weekly leagues/i.test(priv), "the guide and the privacy page say nothing of it");
  } else {
    chk(existsSync(page), "the page is built");
    const compete = existsSync(join(SITE, "menu", "compete", "index.html")) ? (site("menu/compete/index.html").match(/<main\b[\s\S]*?<\/main>/) || [""])[0] : "";
    /* One of Compete's large places since the Apple way (release 131).
       Since release 537 the owner's order puts Head to head first (the
       owner, December 16, 2026: Head to head leads Compete's page and
       panel, with Race at its top), and Weekly leagues is one of its rows:
       Ranked runs, then Race, Duels and Weekly leagues, then Leaderboards. */
    chk(/href="?\/ranked\/"?[\s\S]*?href="?\/race\/"?[\s\S]*?href="?\/d\/"?[\s\S]*?href="?\/leagues\/"?[\s\S]*?href="?\/leaderboards\/"?/.test(compete), "Compete's page has Weekly leagues among its large places, in Head to head after Race and Duels, before Leaderboards");
    chk(GUIDE.every((s) => guide.includes(s)), "the guide's section is there");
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
  const entry = (rank, handle, speed, move, me) => ({ rank, handle, speed, move, ...(me ? { me: true } : {}) });
  const BOARD = {
    ...RULES, signedIn: true, on: true, level: "silver", moved: { dir: "up", from: "bronze" },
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
          const out = onPut ? onPut(body) : { body: { ...RULES, signedIn: true, on: !!body.on, ...(body.on ? { level: "bronze", moved: null, board: null } : {}) } };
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
    await p.goto(`${B}/leagues/`, { waitUntil: "load" });
    await p.waitForFunction(() => { const s = document.getElementById("wl-status"); return s && (s.hidden || !/^Loading/.test(s.textContent)); }, null, { timeout: 10000 }).catch(() => {});
    return { ctx, p, puts };
  }
  const vis = (p, sel) => p.isVisible(sel).catch(() => false);
  const rows = (p, sel) => p.$$eval(`${sel} .glist__row`, (rs) => rs.map((r) => [...r.querySelectorAll("span")].map((s) => s.textContent.trim()).join(" = ")));

  {
    const { ctx, p } = await open({ body: { ...RULES, signedIn: false, on: false } });
    chk(/^Each Monday I place you on a board of about 30 typists near your speed\./.test((await p.textContent("#wl-intro")).trim()) && await vis(p, "#wl-note"), "signed out: what the leagues are, and what others see");
    chk(await vis(p, "#wl-signed-out") && !(await vis(p, "#wl-join-btn")) && !(await vis(p, "#wl-head")), "they need an account; no Join, no board");
    await ctx.close();
  }
  {
    const { ctx, p } = await open({ status: 404, body: { error: "not_found", message: "Not found." } });
    chk((await p.textContent("#wl-status")).trim() === "Weekly leagues are not ready yet. Try again later.", "a service from before release 55: not ready, said plainly");
    chk(!(await vis(p, "#wl-join")) && !(await vis(p, "#wl-head")) && !(await vis(p, "#wl-leave")), "and nothing else shows");
    await ctx.close();
  }
  {
    const { ctx, p, puts } = await open({ body: { ...RULES, signedIn: true, on: false } }, { signedIn: true });
    chk(await vis(p, "#wl-join-btn") && !(await vis(p, "#wl-signed-out")), "signed in, after leaving: Join weekly leagues");
    await p.click("#wl-join-btn");
    await p.waitForFunction(() => !document.getElementById("wl-head").hidden, null, { timeout: 5000 }).catch(() => {});
    chk(JSON.stringify(puts) === '[{"on":true}]' && (await p.textContent("#wl-heading")).trim() === "Bronze league", "Join: one press, and you are in Bronze", JSON.stringify(puts));
    chk(/^You have no board this week\./.test((await p.textContent("#wl-none-text")).trim()) && await vis(p, "#wl-play") && !(await vis(p, "#wl-moved")), "with no board yet, says so, with Start a ranked run");
    await ctx.close();
  }
  {
    const { ctx, p, puts } = await open({ body: BOARD }, { signedIn: true });
    chk((await p.textContent("#wl-heading")).trim() === "Silver league" && (await p.textContent("#wl-moved")).trim() === "Last week you moved up from Bronze.", "a member: the league, and last week's move in one line (55.3 A)");
    const up = await rows(p, "#wl-up-rows"), stay = await rows(p, "#wl-stay-rows"), down = await rows(p, "#wl-down-rows");
    chk(up.length === 2 && /^1st BraveFinch = 71/.test(up[0]) && /^2nd You = 69/.test(up[1]) && stay.length === 1 && /^3rd CalmHeron = 66/.test(stay[0]) && down.length === 1 && /^4th SlowMoth = 50/.test(down[0]),
      "three groups, Moves up, Stays and Moves down, each row a place, a handle and the week's best (55.2 A)", JSON.stringify({ up, stay, down }));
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
    const diamond = { ...BOARD, level: "diamond", moved: null, board: { members: 12, listed: false, entries: [entry(1, "BraveFinch", 140, "stay"), entry(2, "CalmHeron", 130, "down")] } };
    const { ctx, p } = await open({ body: diamond }, { signedIn: true });
    chk(!(await vis(p, "#wl-up")) && await vis(p, "#wl-stay") && await vis(p, "#wl-down") && !(await vis(p, "#wl-moved")), "in Diamond, no Moves up; with no move, no line");
    chk(await vis(p, "#wl-unlisted") && await vis(p, "#wl-play"), "not listed this week: says so, with Start a ranked run (55.4 A)");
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
