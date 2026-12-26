#!/usr/bin/env node
/* Votes, following and merging (release 48; plans/board.md, release 48,
   and plans/boards.md, "Release 48"), the site side. The account
   service's own rules (one vote per account, from an account a day old;
   votes, follows and asks from 1 (the asks since 22 November 2026), and never a
   voter; notices only to followers whose
   switch is on, and always to the senders; asks counted apart; votes
   closed on Live and Not planned; a merge counts each account once and
   the old number leads on) are tested in
   workers/api/test/board-votes.test.ts.

   Node only:
     A. The shared rules (src/assets/js/board/fields.js): votes and
        follows survive cleanPublicPost from 1 (release 92), and the asks
        from 1 too (the owner, 22 November 2026); the count line's words,
        one ask said as 1 person; votes close
        on Live and Not planned. The service: migration 0028 keeps one
        vote and one follow per account and post, the inbox has the
        notice kind "board" and the switch Posts you follow, on to begin
        with, and the Worker tests are there.
   On the built site (_site), in whichever mode it was built:
     B. With accounts: a post's page has Vote (the primary), Follow and
        Sign in to vote, all hidden until the service answers; /board/
        sorts by Most votes and its sheet explains votes; the inbox has
        Posts you follow, hidden until the service sends it; the privacy
        page says a vote is kept with the account and only counts show.
        Without accounts: none of it, and the privacy page says nothing
        of votes. In both: the count line is there, empty in a page with
        no copy, and 48's entry is on What's new.

   In a browser (BASE_URL), against a stand-in service (never the real
   one), on /board/404.html?n=<n>, as Pages serves a post newer than the
   build:
     C. Accounts on: signed out, Sign in to vote shows and nothing else;
        signed in, Vote and Follow show and repaint from the answer
        (Voted, Following), and the votes and follows show from the first
        vote; votes
        closed hide Vote and keep Follow; a service older than votes (404
        on /me) shows neither and nothing breaks; a merged post leads to
        the post it was merged into. Accounts off: no Vote anywhere, and
        the count line still shows a count of asks.

   Usage: BASE_URL=http://localhost:8940 node scripts/check-votes.mjs */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { whatsNew } from "./lib/whats-new.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log(`\nRUN ABORTED, the counts are partial.\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});
const mod = (rel) => import(pathToFileURL(join(ROOT, rel)).href);
const src = (rel) => { try { return readFileSync(join(ROOT, rel), "utf8"); } catch { return ""; } };

/* ================================================================ A */
console.log("## A. The rules");
const B = await mod("src/assets/js/board/fields.js");
{
  const base = { n: 4, board: "ideas", title: "T", summary: "S", status: "review", labels: [], at: "2026-11-16T00:00:00Z" };
  const nine = B.cleanPublicPost({ ...base, votes: 1, followers: 2, asks: 9 });
  const ten = B.cleanPublicPost({ ...base, votes: 10, followers: 11, asks: 12 });
  const none = B.cleanPublicPost({ ...base, votes: 0, followers: 0, asks: 0 });
  const old = B.cleanPublicPost(base);
  const one = B.cleanPublicPost({ ...base, asks: 1 }), two = B.cleanPublicPost({ ...base, asks: 2 });
  chk(B.COUNT_FLOOR === 1 && B.POST_COUNT_FLOOR === 1 && nine.votes === 1 && nine.followers === 2 && nine.asks === 9 && ten.votes === 10 && ten.asks === 12 && one.asks === 1 && two.asks === 2 && none.asks === null
    && none.votes === null && none.followers === null && old.votes === null && old.followers === null,
    "votes, follows and asks survive from 1, and a service older than votes gives none", JSON.stringify({ nine, ten }));
  chk(B.countLine(ten) === "10 votes, 11 following. Also asked for through the contact form by 12 people." && B.countLine({ votes: null, asks: 11 }) === "Asked for through the contact form by 11 people."
    && B.countLine(nine) === "1 vote, 2 following. Also asked for through the contact form by 9 people." && B.countLine(none) === "" && B.countsText({ followers: 3 }) === "3 following"
    && B.countLine(one) === "Asked for through the contact form by 1 person." && B.countLine(two) === "Asked for through the contact form by 2 people.",
    "the count line: votes and follows from 1, then the asks apart, from 1 person", B.countLine(ten));
  chk(JSON.stringify([...B.VOTES_CLOSED]) === '["live","not_planned"]', "votes close on Live and Not planned (48.7 A)");
}
{
  const mig = src("workers/api/migrations/0028_board_votes.sql");
  chk(/CREATE TABLE board_votes[\s\S]*?PRIMARY KEY \(post_id, user_id\)/.test(mig) && /CREATE TABLE board_follows[\s\S]*?PRIMARY KEY \(post_id, user_id\)/.test(mig)
    && /user_id\s+TEXT NOT NULL REFERENCES users\(id\) ON DELETE CASCADE/.test(mig),
    "migration 0028: one vote and one follow per account and post, each going with the account");
  chk(/ALTER TABLE inbox_prefs ADD COLUMN posts INTEGER NOT NULL DEFAULT 1/.test(mig), "the inbox's switch, Posts you follow, starts on (48.6 A)");
  const inbox = src("workers/api/src/social/inbox.ts");
  /* Later kinds follow board in the list (release 62's shared, release 68's bracket and relay). */
  chk(/"duel_declined", "board"(?:, "[a-z_]+")*\] as const/.test(inbox) && /posts: true[,}]/.test(inbox), "the inbox has the notice kind board, and posts on by default");
  const votes = src("workers/api/src/board/votes.ts");
  chk(!/handle|email/.test(votes.replace(/\/\*[\s\S]*?\*\//g, "")), "the votes module reads no handle and no email: only counts leave it");
  chk(existsSync(join(ROOT, "workers/api/test/board-votes.test.ts")), "the Worker tests are there (workers/api/test/board-votes.test.ts)");
  chk(existsSync(join(ROOT, "src/changelog/release-48.md")), "48 has its What's new entry");
}

if (!existsSync(join(SITE, "board", "index.html"))) {
  console.log(`\n${pass} passed, ${fail} failed   (no _site/board/: build first for B and the browser half)`);
  process.exit(fail ? 1 : 2);
}
const read = (rel) => { try { return readFileSync(join(SITE, rel), "utf8"); } catch { return ""; } };

/* ================================================================ B */
const accounts = existsSync(join(SITE, "you", "inbox", "index.html"));
console.log(`\n## B. The built pages (accounts ${accounts ? "on" : "off"})`);
const shell = read("board/404.html");
const board = read("board/index.html");
const priv = read("privacy/index.html");
const sorts = [...((/data-lc-sort[^>]*>([\s\S]*?)<\/select>/.exec(board) || [])[1] || "").matchAll(/<option[^>]*>([^<]*)(?=<|$)/g)].map((m) => m[1].trim());
chk(/id="?board-post-counts"?[^>]*hidden/.test(shell), "a page with no copy has the count line, hidden until there is a count");
if (accounts) {
  const acts = (/<div[^>]*id="?board-post-acts"?[\s\S]*?<\/div>/.exec(shell) || [""])[0];
  chk(/\bhidden\b/.test((/<div[^>]*id="?board-post-acts"?[^>]*>/.exec(acts) || [""])[0]) && /id="?board-vote"?[^>]*>Vote</.test(acts) && /class="?btn btn--primary"?[^>]*id="?board-vote"?/.test(acts)
    /* The minifier writes a tag's attributes in any order. */
    && /id="?board-follow"?[^>]*>Follow</.test(acts) && /<a\b(?=[^>]*\bid="?board-vote-signin\b)(?=[^>]*\bhref="?\/you\/account\/)(?=[^>]*\bhidden\b)[^>]*>Sign in to vote</.test(acts),
    "a post's page has Vote, the primary, Follow and Sign in to vote, hidden until the service answers (48.1 A)", acts);
  chk(sorts.join() === "Newest first,Most votes,By status", "/board/ sorts by Most votes (47.2 A's Top)", sorts.join());
  chk(/Each post shows how many voted and how many follow it, never who\./.test(board), "How the board works says each post shows how many voted and follow, never who");
  const inbox = read("you/inbox/index.html");
  chk(/<li\b(?=[^>]*\bhidden\b)(?=[^>]*\bdata-inbox-pref-row="?posts\b)[^>]*>[\s\S]*?Posts you follow/.test(inbox), "the inbox has Posts you follow, hidden until the service sends it");
  chk(/a vote or a follow on a post is kept with your account/.test(priv) && /The board shows only how many voted and how many follow, never who\./.test(priv),
    "the privacy page: a vote is kept with the account, and only counts show");
} else {
  chk(!/board-vote|board-follow|board-post-acts/.test(shell + board), "no Vote and no Follow without accounts");
  chk(sorts.join() === "Newest first,By status", "no Most votes without accounts, so no choice sorts by nothing", sorts.join());
  chk(!/never who voted|kept with your account/.test(priv + board), "nothing about votes on the board or the privacy page without accounts");
}
chk(/how many messages asked for it, from 1, never whose\./.test(priv), "the privacy page says the asks are counted from 1, never whose");
chk(/id="?release-48"?/.test(whatsNew(SITE)), "48's entry is on What's new");

if (!BASE) {
  console.log(`\n${pass} passed, ${fail} failed   (node only; set BASE_URL for the browser half)`);
  process.exit(fail ? 1 : 0);
}

/* ================================================================ C */
console.log("\n## C. In a browser, against a stand-in service");
const { chromium } = await import("./lib/gate-browser.mjs");
const MSG_API = ((/data-messages-api="?([^"\s>]+)/.exec(shell) || [])[1] || "").replace(/\/$/, "");
const browser = await chromium.launch();
const errors = [];
const now = new Date().toISOString();
const POST = (n, extra = {}) => ({ n, board: "ideas", title: `Post ${n}`, summary: "A summary.", status: "planned", labels: [], response: null, responseAt: null, changelog: null, at: now, updated: now, updates: [], votes: null, asks: null, ...extra });
const cors = { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };

async function open(n, handler) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  const seen = [];
  await p.route(`${MSG_API}/**`, async (r) => {
    if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    const u = new URL(r.request().url());
    seen.push(`${r.request().method()} ${u.pathname}`);
    const out = await handler(u, r.request());
    if (!out) return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: JSON.stringify({ error: "not_found", message: "No such endpoint." }) });
    return r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
  });
  /* A post newer than the build has no page of its own: Pages serves the
     nearest 404.html, the board's shell, which a plain local server does
     not. A merged post's page moves to the post it went into this way. */
  await p.route(/\/board\/[1-9]\d*\/$/, async (r) => {
    const path = new URL(r.request().url()).pathname;
    if (existsSync(join(SITE, path, "index.html"))) return r.continue();
    return r.fulfill({ status: 404, contentType: "text/html", body: readFileSync(join(SITE, "board", "404.html"), "utf8") });
  });
  await p.goto(`${BASE}/board/404.html?n=${n}`, { waitUntil: "load" });
  await p.waitForFunction(() => { const r = document.querySelector("[data-board-post]"); return !!(r && r.dataset.boardLoaded); }, null, { timeout: 15000 }).catch(() => {});
  return { p, ctx, seen };
}
const vis = (p, sel) => p.isVisible(sel).catch(() => false);

if (MSG_API && accounts) {
  {
    const { p, ctx } = await open(7, (u) => (u.pathname === "/board/7" ? { body: { post: POST(7) } } : u.pathname === "/board/7/me" ? { status: 401, body: { error: "unauthorized", message: "Sign in first." } } : null));
    await p.waitForSelector("#board-vote-signin", { state: "visible", timeout: 5000 }).catch(() => {});
    chk(await vis(p, "#board-vote-signin") && !(await vis(p, "#board-vote")) && !(await vis(p, "#board-follow")), "signed out: Sign in to vote, and nothing else");
    await ctx.close();
  }
  {
    let mine = { voted: false, following: false, open: true, canVote: true, votes: null, followers: null };
    const { p, ctx, seen } = await open(8, (u, req) => {
      if (u.pathname === "/board/8") return { body: { post: POST(8, { asks: 12 }) } };
      if (u.pathname === "/board/8/me") return { body: mine };
      if (u.pathname === "/board/8/vote") { mine = { ...mine, voted: req.method() === "POST", following: true, votes: 1, followers: 1 }; return { body: mine }; }
      if (u.pathname === "/board/8/follow") { mine = { ...mine, following: JSON.parse(req.postData() || "{}").on === true }; return { body: mine }; }
      return null;
    });
    await p.waitForSelector("#board-vote", { state: "visible", timeout: 5000 }).catch(() => {});
    chk(await vis(p, "#board-vote") && await vis(p, "#board-follow") && !(await vis(p, "#board-vote-signin")), "signed in: Vote and Follow show");
    chk((await p.textContent("#board-post-counts")) === "Asked for through the contact form by 12 people.", "with no vote yet, no vote count; the asks show apart", await p.textContent("#board-post-counts"));
    await p.click("#board-vote");
    await p.waitForFunction(() => document.getElementById("board-vote").textContent === "Voted", null, { timeout: 5000 }).catch(() => {});
    chk((await p.textContent("#board-vote")) === "Voted" && (await p.getAttribute("#board-vote", "aria-pressed")) === "true" && (await p.textContent("#board-follow")) === "Following"
      && seen.includes("POST /board/8/vote"), "Vote sends one vote and repaints: Voted, and Following", seen.join(", "));
    chk((await p.textContent("#board-post-counts")) === "1 vote, 1 following. Also asked for through the contact form by 12 people.", "from the first vote, the votes and follows show (release 92)", await p.textContent("#board-post-counts"));
    await p.click("#board-follow");
    await p.waitForFunction(() => document.getElementById("board-follow").textContent === "Follow", null, { timeout: 5000 }).catch(() => {});
    chk((await p.textContent("#board-follow")) === "Follow" && (await p.textContent("#board-vote")) === "Voted", "Follow turns following off for this post and keeps the vote");
    await ctx.close();
  }
  {
    const { p, ctx } = await open(9, (u) => (u.pathname === "/board/9" ? { body: { post: POST(9, { status: "live", changelog: "release-47", votes: 14 }) } }
      : u.pathname === "/board/9/me" ? { body: { voted: true, following: true, open: false, canVote: true, votes: 14 } } : null));
    await p.waitForSelector("#board-follow", { state: "visible", timeout: 5000 }).catch(() => {});
    chk(!(await vis(p, "#board-vote")) && await vis(p, "#board-follow") && (await p.textContent("#board-post-counts")) === "14 votes.", "votes closed: no Vote, Follow stays, and the count stays (48.7 A)");
    await ctx.close();
  }
  {
    const { p, ctx } = await open(10, (u) => (u.pathname === "/board/10" ? { body: { post: POST(10) } } : null));
    await p.waitForTimeout(500);
    chk(!(await vis(p, "#board-post-acts")) && (await p.textContent("#board-post-title")) === "Post 10", "a service older than votes (404 on /me): no Vote, no Follow, and the post still shows");
    await ctx.close();
  }
} else if (MSG_API) {
  const { p, ctx } = await open(11, (u) => (u.pathname === "/board/11" ? { body: { post: POST(11, { asks: 10, votes: 12 }) } } : null));
  chk((await p.$("#board-vote")) === null && (await p.textContent("#board-post-counts")).startsWith("12 votes."), "accounts off: no Vote, and the counts the service sends still show");
  await ctx.close();
}
if (MSG_API) {
  const { p, ctx } = await open(12, (u) => (u.pathname === "/board/12" ? { body: { merged: 13 } } : u.pathname === "/board/13" ? { body: { post: POST(13) } } : null));
  await p.waitForURL(/\/board\/13\/?$/, { timeout: 8000 }).catch(() => {});
  chk(/\/board\/13\/?$/.test(new URL(p.url()).pathname), "a merged post's address leads to the post it was merged into", p.url());
  await ctx.close();
} else {
  chk(false, "the post page names its account service (data-messages-api)");
}
chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
