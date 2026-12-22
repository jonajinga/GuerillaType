#!/usr/bin/env node
/* Similar posts while writing, and the owner's priorities (release 50;
   plans/board.md, release 50, and plans/boards.md, "Release 50").

   Node only:
     A. The match (src/assets/js/board/fields.js): the contact page's
        index holds only published posts, cut to their number, title,
        summary and status; similarPosts gives at most five, best first,
        only from the index, and none for words that match nothing.
     B. The estimate: shown only when set, in words worked out when the
        page opens ("Expected this month." or "Expected by the end of
        December."), never once its month has passed (50.5 A), never on
        a post that is Live or Not planned; the desk's choices name this
        month and the quarter's last month; the public post keeps a valid
        estimate and drops anything else.
     C. The source: the five topics that can become a post carry the box
        (50.3 A), and no other; the matching makes no request while a
        person types (the input handler calls nothing on the network,
        50.2 A); Vote is only in the build with accounts; the size and the
        notes are never in a public answer (routes.ts publicPost and
        fields.js cleanPublicPost), and board_private is read only by the
        desk's routes; the post page and the roadmap draw the estimate.
   On the built site (_site), in either build:
     D. /contact/ carries the index, as JSON a script element cannot be
        broken out of, each entry exactly n, title, summary and status,
        every one a post in the build's copy of the board; five boxes.

   Usage: node scripts/check-similar-posts.mjs (npm run similar-posts). */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}
const mod = (rel) => import(pathToFileURL(join(ROOT, rel)).href);
const src = (rel) => readFileSync(join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");

const F = await mod("src/assets/js/board/fields.js");
const post = (n, title, summary, status = "planned", extra = {}) => ({
  n, board: "ideas", title, summary, status, labels: [], response: null, responseAt: null, changelog: null,
  at: "2026-11-01T00:00:00Z", updated: "2026-11-01T00:00:00Z", updates: [], votes: null, asks: null, ...extra,
});

/* ================================================================ A */
console.log("## A. The match");
{
  const posts = [
    post(1, "Word lists for Welsh", "A word list for Welsh, with drills for ll and dd."),
    post(2, "Lessons in more languages", "Lessons in Welsh, Irish and Basque."),
    post(3, "A dark theme for the keyboard", "The keyboard picture in the dark theme."),
    { n: 9, title: "not a post" },
    post(4, "Welsh keyboard layout", "A Welsh layout.", "live"),
    post(5, "Welsh poems", "Poems in Welsh to type."),
    post(6, "Welsh speeches", "Speeches in Welsh."),
    post(7, "Welsh idioms", "Idioms in Welsh."),
  ];
  const index = F.similarIndex(posts.map((p) => ({ ...p, message: "M-1234", user: "someone" })));
  chk(index.every((p) => Object.keys(p).sort().join() === "n,status,summary,title"), "the index holds only number, title, summary and status", JSON.stringify(index[0]));
  chk(!index.some((p) => p.n === 9), "the index holds only published posts, as cleanPublicPosts keeps them");
  const long = F.similarIndex([post(8, "Long", "x".repeat(2000))]);
  chk(long[0].summary.length === 140, "a summary is cut to 140 characters");
  const found = F.similarPosts("Welsh words to type, with drills for ll and dd", index);
  chk(found.length > 0 && found.length <= F.SIMILAR_MAX && F.SIMILAR_MAX === 5, "at most five similar posts", found.length);
  chk(found[0] && found[0].n === 1, "the best match first", found.map((p) => p.n).join());
  chk(found.every((p) => index.includes(p)), "only posts from the index");
  chk(F.similarPosts("Welsh", index).length === 5, "five of six posts that name Welsh");
  chk(F.similarPosts("zebra quokka", index).length === 0 && F.similarPosts("", index).length === 0, "none for words that match nothing, or none at all");
}

/* ================================================================ B */
console.log("## B. The estimate");
{
  const now = new Date(2026, 10, 16, 12); // November 16, 2026, local
  chk(F.estimateFor("month", now) === "2026-11" && F.estimateFor("quarter", now) === "2026-12", "this month and the quarter's last month", `${F.estimateFor("month", now)} ${F.estimateFor("quarter", now)}`);
  chk(F.estimateFor("quarter", new Date(2026, 1, 3)) === "2026-03" && F.estimateFor("none", now) === null, "February's quarter ends in March; no choice, no estimate");
  const line = (estimate, status = "planned") => F.estimateLine({ estimate, status }, now);
  chk(line("2026-11") === "Expected this month.", "this month", line("2026-11"));
  chk(line("2026-12") === "Expected by the end of December.", "by the end of the quarter", line("2026-12"));
  chk(line(null) === "" && line("") === "", "nothing when none is set");
  chk(line("2026-10") === "", "nothing once its month has passed (50.5 A)");
  chk(line("2026-12", "live") === "" && line("2026-12", "not_planned") === "", "nothing on a post that is Live or Not planned");
  chk(F.estimatePassed("2026-10", now) && !F.estimatePassed("2026-11", now) && !F.estimatePassed(null, now), "a passed estimate is marked for the desk");
  chk(F.cleanPublicPost(post(1, "T", "S", "planned", { estimate: "2026-12" })).estimate === "2026-12", "a public post keeps a valid estimate");
  chk(F.cleanPublicPost(post(1, "T", "S", "planned", { estimate: "soon" })).estimate === null
    && F.cleanPublicPost(post(1, "T", "S")).estimate === null, "and drops anything else");
  const kept = F.cleanPublicPost(post(1, "T", "S", "planned", { size: "small", notes: "private", plan: { notes: "private" } }));
  chk(!("size" in kept) && !("notes" in kept) && !("plan" in kept), "a public post never keeps a size or notes");
}

/* ================================================================ C */
console.log("## C. The source");
{
  const njk = src("src/contact.njk");
  const groups = [...njk.matchAll(/<fieldset class="contact__group" data-for="([a-z]+)">([\s\S]*?)<\/fieldset>/g)];
  const withBox = groups.filter((g) => g[2].includes("{{ similarBox() }}")).map((g) => g[1]).sort();
  chk(withBox.join() === "game,idea,problem,test,type", "the five topics that can become a post carry the box (50.3 A)", withBox.join());
  chk(/\{%\s*if site\.accounts\.enabled\s*%\}\s*data-board-vote\s*\{%\s*endif\s*%\}/.test(njk), "Vote only in the build with accounts");
  chk(/id="c-board-index">\{\{ boardPosts\.posts \| boardSimilarIndex \| safe \}\}/.test(njk), "the index is the build's copy of the board");
  chk(njk.includes("These posts may already ask for it:"), "the box says what it shows");

  const boot = src("src/assets/js/pages/contact-boot.js");
  const block = boot.slice(boot.indexOf("/* ---- An idea or a problem"), boot.indexOf("/* ---- Sending, in place"));
  const onInput = block.slice(block.indexOf('form.addEventListener("input"'), block.indexOf('form.addEventListener("click"'));
  chk(onInput.length > 0 && !/fetch\(|msgs\.|XMLHttpRequest|sendBeacon|navigator\./.test(onInput), "no request while a person types (50.2 A)");
  const draw = block.slice(block.indexOf("function drawSimilar"), block.indexOf('form.addEventListener("input"'));
  chk(draw.length > 0 && !/fetch\(|msgs\./.test(draw) && draw.includes("similarPosts(text, boardIndex)"), "the match runs in the browser against the page's index");
  chk(/sessionStorage\.setItem\(DRAFT_KEY/.test(block) && /sessionStorage\.removeItem\(DRAFT_KEY\)/.test(block), "opening a post keeps the draft in this tab, once");
  chk(/canVote && !VOTES_CLOSED\.includes\(p\.status\)/.test(block), "Vote only where votes are open, signed in, with accounts");

  const routes = src("workers/api/src/board/routes.ts");
  const pub = routes.slice(routes.indexOf("function publicPost"), routes.indexOf("async function updatesFor"));
  chk(pub.length > 0 && !/\bnotes\b\s*:|\bsize\b\s*:|board_private/.test(pub), "the public answer never carries the size or the notes");
  const desk = routes.indexOf("/* -------------------------------------------------------------- the desk */");
  const uses = [...routes.matchAll(/board_private/g)].map((m) => m.index);
  chk(desk > 0 && uses.length > 0 && uses.every((i) => i > desk), "board_private is read only by the desk's routes");
  chk(/estimateShown\(row\.estimate, row\.status, new Date\(\), true\) \? row\.estimate : null/.test(pub), "the public estimate only while it is to come");
  chk(existsSync(join(ROOT, "workers/api/migrations/0029_board_priorities.sql")), "the migration is 0029");

  chk(/estimateLine\(p\)/.test(src("src/assets/js/board/view.js")) && src("src/_includes/partials/board/post.njk").includes('id="board-post-estimate" hidden'), "the post page draws the estimate when it opens");
  chk(/estimateLine\(p\)/.test(src("src/assets/js/pages/roadmap-page.js")), "the roadmap draws the estimate when it opens");
  const deskNjk = src("src/desk.njk");
  chk(deskNjk.includes('id="desk-plan-notes"') && /id="desk-board-sort" role="group"/.test(deskNjk), "the desk has the sort, as chips (release 77), and the private notes");
}

/* ================================================================ D */
console.log("## D. The built contact page");
const page = (() => { try { return readFileSync(join(SITE, "contact", "index.html"), "utf8"); } catch { return null; } })();
if (!page) {
  console.log("  SKIP  no _site/contact/index.html: build first for D");
} else {
  /* The minifier drops quotes and may reorder a tag's attributes. */
  const m = /<script\b(?=[^>]*\bid="?c-board-index\b)(?=[^>]*\btype="?application\/json\b)[^>]*>([\s\S]*?)<\/script>/.exec(page);
  let index = null;
  try { index = JSON.parse(m[1]); } catch {}
  chk(Array.isArray(index), "the contact page carries the index as JSON");
  chk(m && !m[1].includes("<"), "nothing in it can close the script element");
  if (Array.isArray(index)) {
    chk(index.every((p) => Object.keys(p).sort().join() === "n,status,summary,title"), "each entry is exactly a number, title, summary and status");
    const copy = (() => { try { return readFileSync(join(SITE, "board", "index.html"), "utf8"); } catch { return ""; } })();
    chk(index.every((p) => copy.includes(`/board/${p.n}/`)), "every entry is a post in the build's copy of the board");
  }
  const boxes = (page.match(/<[a-z]+\b(?=[^>]*\bhidden\b)(?=[^>]*\bdata-similar(?=[\s>]))[^>]*>/g) || []).length;
  chk(boxes === 5, "five boxes, hidden until something matches", boxes);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
