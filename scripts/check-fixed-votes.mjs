#!/usr/bin/env node
/* Votes with fixed answers (release 71; plans/social.md, section 6, and
   plans/boards.md, "Release 71"). The plan's gate: one vote per account,
   fixed answers only, and every result at its true size, from one vote
   (the owner, 22 November 2026). The account service's
   routes are tested in workers/api/test/fixed-votes.test.ts; this holds
   the shared rules, the Worker's source, the words and the pages.

   Node only, always:
     R. The rules (votes/rules.js) and the owner's list (votes/list.js):
        the list passes; a broken list is caught (an id twice, an answer
        twice, too few or too many answers, a day that is not a day, a
        vote that closes before it opens, two votes at once); one vote at
        a time, a closed one shown until the next opens; a result from
        one vote and from two, in whole percents that add up to 100; a result
        from the service is checked against the vote.
     W. The Worker: its rules and answers from the same files; the answer
        checked before anything is written; an account a day old; a mark
        that holds no answer and a count that holds no account, with no
        time and no row order; the count only when the mark is new; the
        public answer holds a result only once closed; the sweep deletes
        the marks.
     P. The words (votes/view.js), and the privacy page's sentences as
        pinned here (a sentence a gate pins changes with the gate).
     M. The markup: the board's row and the vote's page only in the build
        with accounts, and no menu row (71.1 A).

   In a browser, with BASE_URL (the build served), in whichever mode the
   site was BUILT (read from the board's data-messages-api and the vote
   page's presence):
     O. Accounts off: no vote on the board or the privacy page, and no
        vote page.
     S. Accounts on, the account service stood in by page.route: the
        board's row; the vote's page signed out, signed in, too new,
        voting, voted with a result of one vote, the result with this
        device's check, closed with and without a result, an older
        service, and a result that does not add up. The vote now is asked for without a cookie.

   Usage: node scripts/check-fixed-votes.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-fixed-votes.mjs */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}

/* The privacy page's sentences on votes, accounts on. */
const PRIVACY = [
  "At the top of the board, one vote at a time asks a question of mine with fixed answers, and the board asks for it without a cookie.",
  "Voting keeps two things apart: a mark that your account voted, and a count for each answer, with nothing joining the two, so nothing kept says how you voted.",
  "That is also why a vote cannot be changed or taken back, and why your answer stays in its count when you delete your account.",
  "A vote shows its result however few voted, so a result from very few votes can show how those few voted, though never who, and the check beside your answer is kept on this device only.",
  "The mark that your account voted on a vote at the top of the board is deleted within an hour of the vote closing; the counts stay.",
];

const R = await import(pathToFileURL(join(ROOT, "src/assets/js/votes/rules.js")).href);
const { VOTES } = await import(pathToFileURL(join(ROOT, "src/assets/js/votes/list.js")).href);
const V = await import(pathToFileURL(join(ROOT, "src/assets/js/votes/view.js")).href);
const DAY = 86400000;
const A3 = [{ id: "a", label: "One" }, { id: "b", label: "Two" }, { id: "c", label: "Three" }];
const vote = (id, opens, closes, more = {}) => ({ id, question: "Which one?", answers: A3, opens, closes, ...more });

/* ================================================================ R */
console.log("## R. The rules and the owner's list");
{
  chk(R.problems(VOTES).length === 0, "the owner's list passes", R.problems(VOTES).join(" | "));
  chk(VOTES.length > 0 && VOTES.every((v) => v.answers.length >= R.MIN_ANSWERS && v.answers.length <= R.MAX_ANSWERS), "it has a vote, each with two to six answers");
  const bad = [
    [[vote("x", "2026-12-01", "2026-12-07"), vote("x", "2026-12-08", "2026-12-14")], "an id used twice"],
    [[vote("x", "2026-12-01", "2026-12-07", { answers: [{ id: "a", label: "One" }, { id: "a", label: "Two" }] })], "an answer's id used twice"],
    [[vote("x", "2026-12-01", "2026-12-07", { answers: [{ id: "a", label: "One" }] })], "one answer"],
    [[vote("x", "2026-12-01", "2026-12-07", { answers: Array.from({ length: 7 }, (_, i) => ({ id: `a${i}`, label: `A${i}` })) })], "seven answers"],
    [[vote("x", "2026-02-30", "2026-03-07")], "a day that is not a day"],
    [[vote("x", "2026-12-07", "2026-12-01")], "a vote that closes before it opens"],
    [[vote("x", "2026-12-01", "2026-12-07"), vote("y", "2026-12-07", "2026-12-14")], "two votes open at once"],
    [[vote("X Y", "2026-12-01", "2026-12-07")], "an id that is not lower-case letters, digits and hyphens"],
    [[vote("x", "2026-12-01", "2026-12-07", { question: "?".repeat(R.QUESTION_MAX + 1) })], "a question too long"],
    [[vote("x", "2026-12-01", "2026-12-07", { answers: [{ id: "a", label: "" }, { id: "b", label: "Two" }] })], "an empty answer"],
  ];
  const missed = bad.filter(([l]) => R.problems(l).length === 0).map(([, why]) => why);
  chk(!missed.length, "a broken list is caught", missed.join(" | "));
  chk(R.problems([vote("x", "2026-12-01", "2026-12-07"), vote("y", "2026-12-08", "2026-12-14")]).length === 0, "two votes one after the other pass");

  const list = [vote("first", "2026-12-01", "2026-12-07"), vote("second", "2026-12-14", "2026-12-20")];
  const at = (day, h = 12) => Date.parse(`${day}T${String(h).padStart(2, "0")}:00:00Z`);
  chk(R.currentVote(list, at("2026-11-30")) === null, "before the first opens, there is none");
  const c1 = R.currentVote(list, at("2026-12-01", 0));
  chk(c1 && c1.vote.id === "first" && c1.open, "a vote opens at the start of its first day (UTC)");
  const c2 = R.currentVote(list, at("2026-12-07", 23));
  chk(c2 && c2.open, "and is open through its last day");
  const c3 = R.currentVote(list, at("2026-12-08", 0));
  chk(c3 && c3.vote.id === "first" && !c3.open, "then it is closed, and stays shown (71.4 A)");
  const c4 = R.currentVote(list, at("2026-12-14", 0));
  chk(c4 && c4.vote.id === "second" && c4.open, "until the next one opens: one vote at a time (71.1 A)");

  const v = vote("x", "2026-12-01", "2026-12-07");
  chk(R.resultOf(v, {}) === null && R.resultOf(v, { a: 0 }) === null, "no vote, no result");
  chk(JSON.stringify(R.resultOf(v, { b: 1 })) === JSON.stringify({ total: 1, answers: [{ id: "a", pct: 0 }, { id: "b", pct: 100 }, { id: "c", pct: 0 }] }), "one vote: its true result", JSON.stringify(R.resultOf(v, { b: 1 })));
  chk(JSON.stringify(R.resultOf(v, { a: 1, c: 1 })) === JSON.stringify({ total: 2, answers: [{ id: "a", pct: 50 }, { id: "b", pct: 0 }, { id: "c", pct: 50 }] }), "two votes: half and half", JSON.stringify(R.resultOf(v, { a: 1, c: 1 })));
  chk(JSON.stringify(R.resultOf(v, { a: 5, b: 4 })) === JSON.stringify({ total: 9, answers: [{ id: "a", pct: 56 }, { id: "b", pct: 44 }, { id: "c", pct: 0 }] }), "nine votes: their result", JSON.stringify(R.resultOf(v, { a: 5, b: 4 })));
  const r10 = R.resultOf(v, { a: 6, b: 2, c: 2 });
  chk(JSON.stringify(r10) === JSON.stringify({ total: 10, answers: [{ id: "a", pct: 60 }, { id: "b", pct: 20 }, { id: "c", pct: 20 }] }), "ten votes: each answer's share", JSON.stringify(r10));
  const thirds = R.resultOf(v, { a: 4, b: 4, c: 4 });
  chk(thirds.answers.map((x) => x.pct).join() === "34,33,33", "whole percents that add up to 100, the earlier answer first on a tie", JSON.stringify(thirds));
  const odd = R.resultOf(v, { a: 5, b: 4, c: 3 });
  chk(odd.answers.map((x) => x.pct).join() === "42,33,25", "the largest remainder rounds up", JSON.stringify(odd));
  chk(R.resultOf(v, { a: 5, b: 4, zzz: 50 }).total === 9, "a count under an answer that is not in the vote is not counted");
  chk(R.isAnswer(v, "a") && !R.isAnswer(v, "d") && !R.isAnswer(v, "A") && !R.isAnswer(v, 1) && !R.isAnswer(v, null), "only the fixed answers are answers");
  chk(JSON.stringify(R.cleanResult(v, r10)) === JSON.stringify(r10), "a result from the service is taken as it is");
  const wrong = [
    { total: 0, answers: r10.answers },
    { total: 10, answers: r10.answers.slice(1) },
    { total: 10, answers: [{ id: "a", pct: 60 }, { id: "b", pct: 20 }, { id: "c", pct: 21 }] },
    { total: 10, answers: [{ id: "b", pct: 60 }, { id: "a", pct: 20 }, { id: "c", pct: 20 }] },
    { total: 10, answers: [{ id: "a", pct: 60.5 }, { id: "b", pct: 19.5 }, { id: "c", pct: 20 }] },
  ];
  chk(wrong.every((w) => R.cleanResult(v, w) === null), "and refused when it does not fit the vote, does not add up or has no vote");
  chk(R.cleanResult(v, { total: 1, answers: [{ id: "a", pct: 100 }, { id: "b", pct: 0 }, { id: "c", pct: 0 }] }) !== null, "a result of one vote from the service is taken");
  chk(JSON.stringify(Object.keys(R.publicVote(VOTES[0])).sort()) === JSON.stringify(["answers", "closes", "id", "opens", "question"]), "what anyone reads of a vote: the question, the answers and the days");
}

/* ================================================================ W */
console.log("\n## W. The Worker");
{
  const svc = read("workers/api/src/votes/routes.ts");
  chk(/from "\.\.\/\.\.\/\.\.\/\.\.\/src\/assets\/js\/votes\/list\.js"/.test(svc) && /from "\.\.\/\.\.\/\.\.\/\.\.\/src\/assets\/js\/votes\/rules\.js"/.test(svc), "the Worker takes the list and the rules from the same files as the site");
  const cast = (svc.match(/export async function cast[^]*?\n}\n/) || [""])[0];
  const answerAt = cast.indexOf("isAnswer("), writeAt = cast.indexOf("env.DB.batch");
  chk(answerAt > 0 && writeAt > answerAt && /bad_answer/.test(cast), "fixed answers only: the answer is checked before anything is written");
  chk(/oldEnough\(env, user\.id\)/.test(cast) && /account_too_new/.test(cast) && /requireUser/.test(cast), "a vote needs an account at least a day old");
  chk(/!cur\.open/.test(cast) && /vote_closed/.test(cast), "and an open vote");
  chk(/INSERT OR IGNORE INTO vote_marks \(vote_id, user_id\)/.test(cast) && /WHERE changes\(\) = 1/.test(cast) && /already_voted/.test(cast), "one vote per account: the count is added only when the mark is new");
  const get = (svc.match(/export async function get[^]*?\n}\n/) || [""])[0];
  chk(/cur\.open \? null/.test(get) && !/user|cookie/i.test(get.replace(/nothing about the visitor/, "")), "the public answer holds a result only once the vote has closed, and nothing about the visitor", get.slice(0, 300));
  chk(!/answer/.test((svc.match(/SELECT 1 FROM vote_marks[^`]*/) || [""])[0]), "the mark is read without an answer");
  const mig = read("workers/api/migrations/0043_fixed_votes.sql");
  const table = (name) => (mig.match(new RegExp(`CREATE TABLE ${name} \\(([^;]*)\\)\\s*WITHOUT ROWID;`)) || [])[1] || "";
  const marks = table("vote_marks"), tallies = table("vote_tallies");
  chk(marks && !/\banswer\b|\bat\b|_at\b/.test(marks) && /user_id[^,]*REFERENCES users\(id\) ON DELETE CASCADE/.test(marks), "a mark holds no answer and no time, and goes with the account (71.2 A)", marks);
  chk(tallies && !/user|\bat\b|_at\b/.test(tallies), "a count holds no account and no time", tallies);
  chk(!/\bJOIN\b/i.test(svc), "nothing joins a mark to a count");
  const sweep = read("workers/api/src/sweep.ts");
  chk(/await sweepVoteMarks\(env\)/.test(sweep) && /DELETE FROM vote_marks WHERE vote_id != \?/.test(svc), "the sweep deletes the marks of every vote but the open one");
  const index = read("workers/api/src/index.ts");
  chk(/pathname === "\/votes"\) return fixedVotes\.get/.test(index) && /"\/votes\/me"\) return fixedVotes\.mine/.test(index) && /"\/votes\/:id"/.test(index), "the routes: GET /votes, GET /votes/me, POST /votes/:id");
  chk(existsSync(join(ROOT, "workers/api/test/fixed-votes.test.ts")), "the Worker's tests are there");
  const api = read("src/assets/js/messages/api.js");
  chk(api.includes('export const voteNow = () => call("GET", "/votes", undefined, { anonymous: true });'), "the site asks for the vote now without a cookie");
}

/* ================================================================ P */
console.log("\n## P. The words, and the privacy page");
{
  const v = { id: "x", question: "Which one?", answers: A3, opens: "2026-11-23", closes: "2026-11-29" };
  const res = { total: 34, answers: [{ id: "a", pct: 50 }, { id: "b", pct: 30 }, { id: "c", pct: 20 }] };
  const cases = [
    [{ vote: v, open: true, voted: false, result: null }, "Choose one. You see the results after you vote. Open until November 29, 2026.", "", "One vote for each account, and it cannot be changed. I count the answers, and I never show anyone's vote."],
    [{ vote: v, open: true, voted: true, result: res, mine: "b" }, "Your vote is counted. 34 votes so far. Open until November 29, 2026.", "", "The check marks the answer you chose, on this device only."],
    [{ vote: v, open: true, voted: true, result: null }, "Your vote is counted. Open until November 29, 2026.", "There is no result yet.", "I show every result, however few voted, and never anyone's vote."],
    [{ vote: v, open: true, voted: true, result: { total: 1, answers: res.answers } }, "Your vote is counted. 1 vote so far. Open until November 29, 2026.", "", "I show every result, however few voted, and never anyone's vote."],
    [{ vote: v, open: false, voted: false, result: res }, "Voting closed on November 29, 2026. 34 votes.", "", "I show every result, however few voted, and never anyone's vote."],
    [{ vote: v, open: false, voted: false, result: { total: 2, answers: res.answers } }, "Voting closed on November 29, 2026. 2 votes.", "", "I show every result, however few voted, and never anyone's vote."],
    [{ vote: v, open: false, voted: false, result: null }, "Voting closed on November 29, 2026.", "Nobody voted, so there is no result.", "I show every result, however few voted, and never anyone's vote."],
  ];
  for (const [s, lead, none, foot] of cases) {
    const got = [V.leadLine(s), V.noResultLine(s), V.footLine(s)];
    chk(got[0] === lead && got[1] === none && got[2] === foot, `${s.open ? "open" : "closed"}, ${s.voted ? "voted" : "not voted"}, ${s.result ? "a result" : "no result"}: ${lead}`, got.join(" | "));
  }
  chk(V.NOT_READY === "Votes are not ready yet. Try again later." && V.TOO_NEW === "Voting opens 24 hours after an account is created.", "an older service, and an account under a day old, in plain words");
  chk(V.dayText("2026-11-29") === "November 29, 2026" && V.dayText("nope") === "", "a day as the site writes dates");
  const priv = read("src/privacy.md");
  const missing = PRIVACY.filter((s) => !priv.includes(s));
  chk(!missing.length, "the privacy page's sentences on votes are as pinned", missing.join(" | "));
  const board = (priv.match(/\*\*The board\.\*\*[^\n]*/) || [""])[0];
  chk(board.indexOf("{% if site.accounts.enabled %}") > 0 && board.indexOf(PRIVACY[0]) > board.indexOf("{% if site.accounts.enabled %}"), "and they are only in the build with accounts");
}

/* ================================================================ M */
console.log("\n## M. The markup");
{
  const board = read("src/board.njk");
  chk(/\{%- if site\.accounts\.enabled %\}\s*\{#-[^]*?#\}\s*<div class="glist board-vote" id="vote-row" hidden>[^]*?href="\/board\/vote\/"[^]*?\{%- endif %\}/.test(board), "the board's row is only in the build with accounts, hidden until the service answers");
  const page = read("src/board-vote.njk");
  chk(/permalink: \(data\) => \(data\.site && data\.site\.accounts && data\.site\.accounts\.enabled \? "\/board\/vote\/" : false\)/.test(page), "the vote's page is built only with accounts");
  chk(/data-opens="vote-help"/.test(page) && /you\.help\("vote-help"/.test(page), "its help is behind its information button");
  const menus = readdirSync(join(ROOT, "src/_data")).filter((f) => /menu|nav/i.test(f)).map((f) => read(join("src/_data", f))).join("\n") + read("src/menu.njk");
  chk(!/\/board\/vote\//.test(menus), "no menu row: it is reached from the board (71.1 A)");
}

/* ================================================================ browser */
if (!B) {
  console.log("\n(no BASE_URL: the browser half is skipped)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const SITE = join(ROOT, "_site");
const BOARD = join(SITE, "board", "index.html");
if (!existsSync(BOARD)) { console.error("\n_site/board/index.html is missing. Build first.\n"); process.exit(2); }
const boardHtml = readFileSync(BOARD, "utf8");
const API = ((/data-messages-api="?([^"\s>]+)/.exec(boardHtml) || [])[1] || "").replace(/\/$/, "");
const ACCOUNTS = existsSync(join(SITE, "board", "vote", "index.html"));
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const watch = (p) => {
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
};

if (!ACCOUNTS) {
  console.log("\n## O. Accounts off: no vote anywhere");
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  watch(p);
  await p.goto(B + "/board/", { waitUntil: "load" });
  chk(await p.evaluate(() => !document.getElementById("vote-row") && !document.querySelector('a[href="/board/vote/"]')), "the board has no vote and no link to one");
  await p.goto(B + "/privacy/", { waitUntil: "load" });
  chk(await p.evaluate(() => !/fixed answers|account voted/.test(document.body.textContent)), "the privacy page says nothing of votes with fixed answers");
  await ctx.close();
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

console.log("\n## S. Accounts on, the service stood in");
chk(!!API, "the board names the account service", API);
const VOTE = { id: "layout-test", question: "Which keyboard layout do you use?", answers: [{ id: "qwerty", label: "QWERTY" }, { id: "dvorak", label: "Dvorak" }, { id: "colemak", label: "Colemak" }, { id: "other", label: "Another layout" }], opens: "2026-11-23", closes: "2026-11-29" };
const RESULT = { total: 34, answers: [{ id: "qwerty", pct: 71 }, { id: "dvorak", pct: 12 }, { id: "colemak", pct: 15 }, { id: "other", pct: 2 }] };
const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST" };
const UNAUTH = { status: 401, body: { error: "unauthorized", message: "Sign in first." } };

/* Opens `path` with the service answering through `handler(url, req)`;
   null is a 404 not_found, as an older service gives. */
async function open(path, handler, { mine = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  /* A session cookie for the service, so a request without one is seen. */
  await ctx.addCookies([{ name: "gt_test_session", value: "1", url: API + "/" }]);
  if (mine) await ctx.addInitScript((m) => { try { localStorage.setItem("gt:vote-answers", JSON.stringify(m)); } catch {} }, mine);
  const p = await ctx.newPage();
  watch(p);
  const seen = [];
  await p.route(`${API}/**`, async (r) => {
    const req = r.request();
    if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    const u = new URL(req.url());
    seen.push({ at: `${req.method()} ${u.pathname}`, cookie: !!(req.headers().cookie || ""), body: req.postData() || "" });
    const out = await handler(u, req);
    if (!out) return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: JSON.stringify({ error: "not_found", message: "No such endpoint." }) });
    return r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
  });
  await p.goto(B + path, { waitUntil: "load" });
  if (path === "/board/vote/") await p.waitForFunction(() => !!document.querySelector("[data-fixed-vote]").dataset.vote, null, { timeout: 8000 }).catch(() => {});
  else await p.waitForTimeout(600);
  return { p, ctx, seen };
}
const vis = (p, sel) => p.isVisible(sel).catch(() => false);
const text = (p, sel) => p.textContent(sel).then((t) => (t || "").trim()).catch(() => "");
const shares = (p) => p.evaluate(() => [...document.querySelectorAll("#vote-shares li")].map((li) => ({ label: li.querySelector(".glist__label").firstChild.textContent.trim(), pct: li.querySelector(".glist__value").textContent, check: !!li.querySelector(".board-vote__mine svg"), bar: li.querySelector(".board-vote__meter > i").style.width })));
const now = (open, result = null) => ({ body: { vote: VOTE, open, result } });

/* The board's row. */
{
  const { p, ctx, seen } = await open("/board/", (u) => (u.pathname === "/votes" ? now(true) : u.pathname === "/board" ? { body: { posts: [] } } : null));
  await p.waitForSelector("#vote-row", { state: "visible", timeout: 5000 }).catch(() => {});
  chk(await vis(p, "#vote-row") && (await text(p, "#vote-row-q")) === VOTE.question && (await text(p, "#vote-row-open")) === "Open"
    && (await p.getAttribute("#vote-row a", "href")) === "/board/vote/", "the board's row: the question, Open, and the vote's page");
  const asked = seen.find((s) => s.at === "GET /votes");
  chk(asked && !asked.cookie, "the vote now is asked for without a cookie", JSON.stringify(seen));
  await ctx.close();
}
{
  const { p, ctx } = await open("/board/", (u) => (u.pathname === "/board" ? { body: { posts: [] } } : null));
  chk(!(await vis(p, "#vote-row")), "an older service, or none: no row, and the board as it was");
  await ctx.close();
}
{
  const { p, ctx } = await open("/board/", (u) => (u.pathname === "/votes" ? { body: { vote: null, open: false, result: null } } : u.pathname === "/board" ? { body: { posts: [] } } : null));
  chk(!(await vis(p, "#vote-row")), "no vote yet: no row");
  await ctx.close();
}

/* Signed out, open. */
{
  const { p, ctx } = await open("/board/vote/", (u) => (u.pathname === "/votes" ? now(true) : u.pathname === "/votes/me" ? UNAUTH : null));
  const radios = await p.$$eval("#vote-answers input[type=radio]", (els) => els.map((e) => [e.value, e.disabled]));
  chk((await text(p, "#vote-title")) === VOTE.question && radios.length === 4 && radios.every(([, d]) => d), "signed out: the question and its four answers", JSON.stringify(radios));
  chk(await vis(p, "#vote-signin") && !(await vis(p, "#vote-cast")) && !(await vis(p, "#vote-result")), "Sign in to vote, no Vote and no result");
  chk((await text(p, "#vote-lead")) === "Choose one. You see the results after you vote. Open until November 29, 2026.", "the line under the question", await text(p, "#vote-lead"));
  await ctx.close();
}

/* Signed in, too new. */
{
  const { p, ctx } = await open("/board/vote/", (u) => (u.pathname === "/votes" ? now(true) : u.pathname === "/votes/me" ? { body: { vote: VOTE.id, open: true, voted: false, canVote: false, result: null } } : null));
  chk(!(await vis(p, "#vote-cast")) && (await text(p, "#vote-say")) === "Voting opens 24 hours after an account is created.", "an account under a day old: no Vote, and when it can", await text(p, "#vote-say"));
  await ctx.close();
}

/* Signed in: vote, and the result with this device's check. */
{
  let mine = { vote: VOTE.id, open: true, voted: false, canVote: true, result: null };
  const { p, ctx, seen } = await open("/board/vote/", (u, req) => {
    if (u.pathname === "/votes") return now(true);
    if (u.pathname === "/votes/me") return { body: mine };
    if (u.pathname === `/votes/${VOTE.id}` && req.method() === "POST") { mine = { ...mine, voted: true, result: RESULT }; return { body: mine }; }
    return null;
  });
  chk(await vis(p, "#vote-cast") && !(await vis(p, "#vote-signin")) && (await p.$$eval("#vote-answers input", (els) => els.every((e) => !e.disabled))), "signed in: the answers and Vote");
  await p.click("#vote-cast");
  chk((await text(p, "#vote-say")) === "Choose one of the answers, then press Vote." && !seen.some((s) => s.at.startsWith("POST")), "Vote with no answer chosen says what to do, and sends nothing");
  await p.click("#vote-answers label:has(input[value=dvorak])");
  await p.click("#vote-cast");
  await p.waitForSelector("#vote-result", { state: "visible", timeout: 5000 }).catch(() => {});
  const post = seen.find((s) => s.at === `POST /votes/${VOTE.id}`);
  chk(post && JSON.parse(post.body).answer === "dvorak" && Object.keys(JSON.parse(post.body)).length === 1, "Vote sends the chosen answer's id and nothing else", post && post.body);
  chk((await text(p, "#vote-lead")) === "Your vote is counted. 34 votes so far. Open until November 29, 2026." && !(await vis(p, "#vote-form")), "the line says it is counted, with the votes so far", await text(p, "#vote-lead"));
  const s = await shares(p);
  chk(s.map((x) => `${x.label} ${x.pct}`).join(", ") === "QWERTY 71%, Dvorak 12%, Colemak 15%, Another layout 2%" && s.map((x) => x.bar).join() === "71%,12%,15%,2%", "each answer's share, with a bar of the same number", JSON.stringify(s));
  chk(s.filter((x) => x.check).map((x) => x.label).join() === "Dvorak", "a check beside the answer chosen (71.3 A)", JSON.stringify(s));
  chk(await p.evaluate(() => JSON.parse(localStorage.getItem("gt:vote-answers") || "{}")["layout-test"]) === "dvorak", "kept on this device");
  chk((await text(p, "#vote-foot")) === "The check marks the answer you chose, on this device only.", "and the page says so");
  const look = await p.evaluate(() => ({
    tiny: [...document.querySelectorAll(".board-vote-page *")].filter((el) => el.offsetParent && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(el).fontSize) < 11.9).map((el) => el.textContent.trim().slice(0, 30)),
    wide: document.documentElement.scrollWidth > innerWidth + 1,
  }));
  chk(!look.tiny.length && !look.wide, "its text is 12 px or more, with no sideways scroll", JSON.stringify(look));
  await ctx.close();
}

/* Already voted on another device: no check, the result. */
{
  const { p, ctx } = await open("/board/vote/", (u) => (u.pathname === "/votes" ? now(true) : u.pathname === "/votes/me" ? { body: { vote: VOTE.id, open: true, voted: true, canVote: true, result: RESULT } } : null));
  const s = await shares(p);
  chk(s.length === 4 && !s.some((x) => x.check) && (await text(p, "#vote-foot")) === "I show every result, however few voted, and never anyone's vote.", "voted elsewhere: the result, and no check, since this device did not choose", JSON.stringify(s));
  await ctx.close();
}

/* Voted, the first vote: the result of one vote. */
{
  const ONE = { total: 1, answers: [{ id: "qwerty", pct: 100 }, { id: "dvorak", pct: 0 }, { id: "colemak", pct: 0 }, { id: "other", pct: 0 }] };
  const { p, ctx } = await open("/board/vote/", (u) => (u.pathname === "/votes" ? now(true) : u.pathname === "/votes/me" ? { body: { vote: VOTE.id, open: true, voted: true, canVote: true, result: ONE } } : null), { mine: { "layout-test": "qwerty" } });
  const s = await shares(p);
  chk(await vis(p, "#vote-result") && s.length === 4 && !(await vis(p, "#vote-form")) && (await text(p, "#vote-none")) === ""
    && (await text(p, "#vote-lead")) === "Your vote is counted. 1 vote so far. Open until November 29, 2026.", "one vote: its result and its count of 1", await text(p, "#vote-lead"));
  await ctx.close();
}

/* Closed: the result for everyone, signed out too. */
{
  const { p, ctx, seen } = await open("/board/vote/", (u) => (u.pathname === "/votes" ? now(false, RESULT) : u.pathname === "/votes/me" ? UNAUTH : null), { mine: { "layout-test": "colemak" } });
  const s = await shares(p);
  chk(s.length === 4 && !(await vis(p, "#vote-form")) && (await text(p, "#vote-lead")) === "Voting closed on November 29, 2026. 34 votes.", "closed: the result for everyone, and no form", await text(p, "#vote-lead"));
  chk(s.filter((x) => x.check).map((x) => x.label).join() === "Colemak" && (await text(p, "#vote-foot")) === "The check marks the answer you chose, on this device only.", "the check this device kept stays once the vote has closed", JSON.stringify(s));
  chk(!seen.some((s2) => s2.at.startsWith("POST")), "nothing is sent");
  await ctx.close();
}
{
  const { p, ctx } = await open("/board/vote/", (u) => (u.pathname === "/votes" ? now(false, null) : u.pathname === "/votes/me" ? UNAUTH : null));
  chk(!(await vis(p, "#vote-result")) && (await text(p, "#vote-none")) === "Nobody voted, so there is no result.", "closed with no vote: no result, and the page says so");
  await ctx.close();
}

/* A result that does not add up is not drawn; one of two votes is. */
{
  const bad = { total: 34, answers: RESULT.answers.map((a, i) => (i ? a : { ...a, pct: 80 })) };
  const { p, ctx } = await open("/board/vote/", (u) => (u.pathname === "/votes" ? now(false, bad) : u.pathname === "/votes/me" ? UNAUTH : null));
  chk(!(await vis(p, "#vote-result")), "a result whose shares do not add up to 100 is not drawn");
  await ctx.close();
}
{
  const few = { total: 2, answers: [{ id: "qwerty", pct: 50 }, { id: "dvorak", pct: 50 }, { id: "colemak", pct: 0 }, { id: "other", pct: 0 }] };
  const { p, ctx } = await open("/board/vote/", (u) => (u.pathname === "/votes" ? now(false, few) : u.pathname === "/votes/me" ? UNAUTH : null));
  chk(await vis(p, "#vote-result") && (await text(p, "#vote-lead")) === "Voting closed on November 29, 2026. 2 votes.", "a result of two votes is drawn, with its count");
  await ctx.close();
}

/* An older service. */
{
  const { p, ctx } = await open("/board/vote/", () => null);
  chk((await text(p, "#vote-lead")) === "Votes are not ready yet. Try again later." && !(await vis(p, "#vote-form")), "an older service: votes are not ready yet", await text(p, "#vote-lead"));
  await ctx.close();
}

chk(!errors.length, "no page errors", errors.join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
