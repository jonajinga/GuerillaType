#!/usr/bin/env node
/* The board (release 47; plans/board.md, release 47, and plans/boards.md,
   "Release 47"), the site side. The account service's own rules (only the
   owner publishes; a post never carries the sender; a message about
   security or privacy is never published; the board, the status and the
   labels from fixed lists; the sender's words only when allowed) are
   tested in workers/api/test/board.test.ts.

   Node only:
     A. The lists. The board's labels are What's new's, id for id
        (src/assets/js/board/fields.js and src/_data/changeLabels.js).
        cleanPublicPosts keeps only what anyone may read: a post handed
        a reference, an account, a handle or a message drops them.
   On the built site (_site):
     B. /board/ is built, public (in the sitemap, not noindex), with the
        search and Filters (board, label, status, and New and Status as
        the sorts, and Most votes with accounts, release 48), its information sheet, and the true line for an
        empty copy; /board/404.html is built and noindex; no row of the
        build's copy holds a sender.
     C. The Assembly (Ideas and problems until the owner's word of 22
        November 2026) is the footer's first link, a row under You with
        its short line, a line at the top of The Wire and the Battle
        Plans, and named in the Field Manual; its page has its one line;
        the contact page links it. In both builds.
     D. The contact form: a problem has "This is about security or
        privacy", and the five topics that can become a post have "You
        may publish this on the board"; every such box is a field the
        account service keeps. The privacy page says what a post holds:
        never the sender.
     E. 47's entry on What's new.
     F. The posts the board was brought up to date with (release 613,
        scripts/board-now.mjs): each keeps its rules, its SQL is current
        and is the same applied twice, and the board has room for more.

   In a browser (BASE_URL), in whichever mode the site was BUILT (read
   from the gt-api tag, as check-messages does):

   Accounts OFF (the account service is a stand-in here, never the real
   one):
     U. The service cannot be reached: /board/ keeps the build's copy, or
        says the board could not be loaded, and nothing breaks; a post's
        page from the 404 page says it could not be loaded.
     L. The latest from a stand-in: rows drawn from it, the Label filter
        offers the labels the posts use, Filters by board, label and
        status, the sort by status and the search return the right
        posts; nothing a stand-in adds about a sender is shown.
     V. A board of 320 posts at 390 and 1440 px (release 613): the
        controls work before the service answers, 50 rows show at a time,
        what was typed stays when the latest comes, and ?status=live, the
        roadmap's way in, opens the Live posts.
     P. A post's page (/board/404.html?n=<n>, as Pages serves a post newer
        than the build): title, status, board and labels, the response
        at the top, the summary, a Live post's What's new link, the
        dated updates; a post taken down says so.
     M. The sender's thread shows Published as, with the status.

   Accounts ON (GT_ACCOUNTS=1 GT_API_ORIGIN=http://localhost:<port>),
   against the real Worker started here with a throwaway local D1, and
   OWNER_ACCOUNT set to an account made here:
     O. A signed-out sender sends an idea that allows its words, and a
        problem about security; on the desk the idea offers Publish to
        board and the problem does not; the owner publishes the idea in
        the sender's words, sets Planned with a response, and adds an
        update; /board/ and the post's page show it without the
        reference or anything about the sender; the sender's thread
        shows Published as.
     S. Another account cannot publish (404); the security problem is
        refused (409); Take it down removes the post from /board/.

   Usage: BASE_URL=http://localhost:8940 node scripts/check-board.mjs
   (with accounts on, use localhost, not 127.0.0.1, so cookies stick). */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail && !ok ? "  " + String(detail).slice(0, 400) : ""}`);
}
function die(msg) { console.error("\n" + msg + "\n"); process.exit(2); }
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log(`\nRUN ABORTED, the counts are partial.\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});
const mod = (rel) => import(pathToFileURL(join(ROOT, rel)).href);

/* ================================================================ A */
console.log("## A. The lists");
const B = await mod("src/assets/js/board/fields.js");
const labels = (await mod("src/_data/changeLabels.js")).default.labels;
chk(JSON.stringify([...B.LABEL_IDS]) === JSON.stringify(labels.map((l) => l.id)), "the board's labels are What's new's, id for id", B.LABEL_IDS.join(","));
chk(JSON.stringify(Object.keys(B.BOARDS)) === '["ideas","problems","type"]' && Object.values(B.BOARDS).join() === "Ideas,Problems,Things to type", "three boards: Ideas, Problems and Things to type");
chk(Object.values(B.STATUSES).join() === "Under review,Planned,Building,Live,Not planned", "the statuses are Under review, Planned, Building, Live and Not planned (47.3 A)");
{
  const dirty = { n: 3, board: "ideas", title: "T", summary: "S", status: "live", labels: ["languages", "roadmap"], response: null, responseAt: null, changelog: "release-47",
    at: "2026-11-16T00:00:00Z", updated: "2026-11-16T00:00:00Z", updates: [{ at: "2026-11-16T00:00:00Z", status: "live", body: null, by: "x" }],
    ref: "M-4821", message: "abc", message_id: "abc", user_id: "u1", handle: "Someone-123", fromSender: true };
  const clean = B.cleanPublicPosts([dirty, { n: 0, title: "x" }, { ...dirty, board: "bugs" }]);
  const text = JSON.stringify(clean);
  chk(clean.length === 1 && !/M-4821|abc|u1|Someone-123|fromSender|message|handle/.test(text) && clean[0].labels.join() === "languages" && !("by" in clean[0].updates[0]),
    "a post handed a reference, an account, a handle or a message keeps none of them, and drops what is not on a list", text);
}

if (!existsSync(join(SITE, "board", "index.html"))) {
  console.log(`\n${pass} passed, ${fail} failed   (no _site/board/: build first for B to E and the browser half)`);
  process.exit(fail ? 1 : 2);
}
const read = (rel) => { try { return readFileSync(join(SITE, rel), "utf8"); } catch { return null; } };
const robotsOf = (html) => ((html || "").match(/<meta\b[^>]*\bname=["']?robots["']?[^>]*>/i) || [""])[0];

/* ================================================================ B */
console.log("\n## B. The built pages");
const board = read("board/index.html");
const shell = read("board/404.html");
chk(!/noindex/.test(robotsOf(board)) && /<loc>[^<]*\/board\/<\/loc>/.test(read("sitemap.xml") || ""), "/board/ is public: not noindex, and in the sitemap");
chk(/id="?lc-board"?/.test(board) && /data-lc-filter="?board"?/.test(board) && /data-lc-filter="?label"?/.test(board) && /data-lc-filter="?status"?/.test(board),
  "one line of search and Filters, with the board, the label and the status inside (47.1 A)");
const sorts = [...((/data-lc-sort[^>]*>([\s\S]*?)<\/select>/.exec(board) || [])[1] || "").matchAll(/<option[^>]*>([^<]*)(?=<|$)/g)].map((m) => m[1].trim()); /* the minifier drops </option> */
const accountsBuilt = existsSync(join(SITE, "you", "inbox", "index.html"));
chk(sorts.join() === (accountsBuilt ? "Newest first,Most votes,By status" : "Newest first,By status"),
  "sorted New or by Status, and by Most votes only in the build with accounts, where people can vote (47.2 A, release 48)", sorts.join());
chk(/id="?board-help"?/.test(board) && /How the board works/.test(board) && /A post never shows who sent it\./.test(board), "its information sheet, How the board works, says a post never shows who sent it");
const rows = [...board.matchAll(/<li\b[^>]*class="?lc-row board-row[\s\S]*?<\/li>/g)].map((m) => m[0]);
const copy = /data-board-copy="?([0-9-]*)"?/.exec(board);
const state = ((/id="?board-state"?[^>]*>([^<]*)</.exec(board) || [])[1] || "").trim();
chk(rows.length ? state === "" : (copy && copy[1] ? state === "Nothing is on the board yet." : state === "No posts to show."),
  "the line above an empty copy is true: nothing on the board yet when the copy was made, or no posts to show when there is none", JSON.stringify({ rows: rows.length, copy: copy && copy[1], state }));
chk(rows.every((r) => !/M-\d{4}|data-(?:ref|handle|user|message)/.test(r)), "no row of the build's copy holds a reference or a sender", rows.find((r) => /M-\d{4}/.test(r)) || "");
chk(!!shell && /noindex/.test(robotsOf(shell)) && !/\/board\/404\.html/.test(read("sitemap.xml") || "") && /This post is not in this copy of the site\./.test(shell),
  "/board/404.html is built for a post newer than the build, noindex and out of the sitemap");

/* ================================================================ C */
console.log("\n## C. Where it is linked");
const nav = (await mod("src/_data/navigation.js")).default;
const youItems = (nav.sections.find((s) => s.id === "you") || { groups: [] }).groups.flatMap((g) => g.items);
/* The Assembly since the owner's word of 22 November 2026 ("Ideas and
   problems needs a fun revolutionary name and to be positioned so
   people actually use it"): first in the footer and the phone menu's
   More rows, a row of You's with the short form of its line, a line at
   the top of The Wire and the Battle Plans, a line on the results card
   (check-results-card, N), and the Field Manual's Contact and
   suggestions. Its address stays, and its old name is a search word. */
const site = (await mod("src/_data/site.js")).default;
const ON = site.accounts.enabled;
/* The built pages leave out a closing </p>, so a paragraph ends at the
   next tag that cannot be inside it. */
const para = (h, id) => (new RegExp(`<p\\b[^>]*id="?${id}"?[^>]*>([\\s\\S]*?)(?=</p>|<p\\b|<div\\b|<style|</header|<form|<script|<ul\\b|<section)`).exec(h || "") || [])[1] || "";
const inTitle = (h, id) => { const at = (h || "").search(/<header\b[^>]*page-title\b/); return at >= 0 && h.indexOf(id, at) > at && h.indexOf(id, at) < h.indexOf("</header>", at); };
const plain = (h) => (h || "").replace(/<[^>]+>/g, "").replace(/&#39;|&rsquo;|’/g, "'").replace(/\s+/g, " ").trim();
const shownFoot = nav.footer.filter((i) => !i.menuOnly);
const youRow = youItems.find((i) => i.href === "/board/");
chk(nav.footer[0].href === "/board/" && nav.footer[0].label === "Feedback" && shownFoot[0] === nav.footer[0] && /ideas and problems/.test(nav.footer[0].keywords),
  "C. Feedback is the footer's first link and the phone menu's first More row, and search still knows it as ideas and problems", nav.footer.map((i) => i.label).join(", "));
chk(!!youRow && youRow.label === "Feedback" && youRow.note === "assembly" && youRow.phoneMenu === false && site.assemblyShort === (ON ? "Suggest and vote" : "Suggest and report"),
  "C. and a row of You's, with the short form of its line beside it, left out of the phone menu's You rows as it leads More", JSON.stringify(youRow));
const youPage = read("menu/you/index.html") || "";
chk(new RegExp(`href="?/board/"?[^>]*data-tip="?${site.assemblyShort}"?[^>]*>[\\s\\S]{0,2000}?Feedback`).test(youPage) && !new RegExp(`Feedback[\\s\\S]{0,120}?glist__value[^>]*>${site.assemblyShort}`).test(youPage), "C. You's page shows the row, its short line a tooltip (hover and focus) and no longer beside it", "");
const foot = (/<footer\b[\s\S]*?<\/footer>/.exec(read("privacy/index.html") || "") || [""])[0];
chk(/href="?\/board\/"?[^>]*>Feedback</.test(foot) && foot.indexOf("/board/") < foot.indexOf("/changelog/"), "C. a page's footer links it first", "");
const boardHtml = read("board/index.html") || "";
const lineHtml = para(boardHtml, "assembly-line");
chk(/<h1[^>]*>Feedback<\/h1>/.test(boardHtml) && /<title>Feedback/.test(boardHtml) && plain(lineHtml) === site.assemblyLine
  && /href="?\/contact\/\?about=idea"?/.test(lineHtml) && /href="?\/contact\/\?about=problem"?/.test(lineHtml),
  `C. the page is Feedback, in its title and heading, with one line under it: ${site.assemblyLine} (its suggest and report open the contact form; ${ON ? "voting needs an account, which this build has" : "without accounts there is no voting, so it says see"})`, plain(lineHtml));
/* One line under each title (the tooltip rule of 9 December 2026): What's
   new has none, since its list's bar has a Roadmap button, and the
   roadmap ends with a row to Feedback, Every idea and problem. */
{
  const wire = read("changelog/index.html") || "", plans = read("roadmap/index.html") || "";
  const ledes = (h) => (/<header\b[^>]*page-title[\s\S]*?<\/header>/.exec(h) || [""])[0].match(/page-title__lede/g) || [];
  chk(ledes(wire).length === 0 && /<a\b[^>]*href="?\/roadmap\/"?[^>]*>(?:\s|<svg[\s\S]*?<\/svg>|<\/?span[^>]*>)*Roadmap\b/.test((/<main\b[\s\S]*<\/main>/.exec(wire) || [""])[0]), "C. What's new has no line at its top, and its list's bar has a Roadmap button", "");
  chk(ledes(plans).length === 1 && /<a\b[^>]*href="?\/board\/"?[^>]*>\s*<span[^>]*>Every idea and problem</.test(plans), "C. the roadmap has one line at their top, and a row to Feedback: Every idea and problem", "");
}
const contact = read("contact/index.html") || "";
chk(/<a\b[^>]*href="?\/board\/"?[^>]*>Feedback<\/a>/.test(contact), "C. the contact page links to Feedback");
const guide = read(GUIDE_ALL_FILE) || "";
const help = (/id="?contact-and-suggestions"?[\s\S]*?(?=<h2\b)/.exec(guide) || [""])[0];
chk(/Bring it to <a[^>]*href="?\/board\/"?[^>]*>Feedback<\/a>/.test(help) && /<strong>Feedback:<\/strong>/.test(help), "C. the guide's Contact and suggestions brings ideas and problems to Feedback, and names it", "");
/* The Wire's past entries keep the names they shipped with. */
const old = ["board/index.html", "contact/index.html", GUIDE_ALL_FILE, "privacy/index.html", "menu/you/index.html", "roadmap/index.html"].filter((f) => />\s*(?:Ideas and problems|The Assembly)\s*</.test(read(f) || ""));
chk(old.length === 0, "C. no page names it Ideas and problems or the Assembly any more", old.join(" "));

/* ================================================================ D */
console.log("\n## D. The form's boxes, and the privacy page");
{
  const { TOPICS } = await mod("src/assets/js/messages/fields.js");
  const form = (/<form\b[^>]*id="?contact-form[\s\S]*?<\/form>/.exec(contact) || [""])[0];
  const groups = Object.fromEntries([...form.matchAll(/<fieldset\b[^>]*data-for="?([a-z]+)"?[^>]*>([\s\S]*?)<\/fieldset>/g)].map((m) => [m[1], m[2]]));
  const boardBox = (t) => /name="?permission_board"?/.test(groups[t] || "");
  const want = ["problem", "idea", "test", "type", "game"];
  chk(want.every(boardBox) && ["review", "thanks", "question", "other"].every((t) => !boardBox(t)),
    "the five topics that can become a post have the board's box, and no other", Object.keys(groups).filter(boardBox).join(","));
  chk(/You may publish this on the board as I wrote it\. A post never shows who sent it\./.test(groups.idea || ""), "the box says the sender's words may be published, and never who sent them");
  chk(/name="?security"?/.test(groups.problem || "") && /This is about security or privacy\. It is never published\./.test(groups.problem || "") && Object.entries(groups).filter(([t, g]) => /name="?security"?/.test(g)).length === 1,
    "a problem has This is about security or privacy, and only a problem (47.4 A)");
  chk(want.every((t) => "permission_board" in TOPICS[t].fields) && "security" in TOPICS.problem.fields, "every box is a field the account service keeps (messages/fields.js)");
  const clean = (await mod("src/assets/js/messages/fields.js")).cleanFields("problem", { what_happened: "x", security: "yes", permission_board: "no" });
  chk(clean && clean.security === "yes" && !("permission_board" in clean), "a box is kept only when ticked", JSON.stringify(clean));
  const priv = read("privacy/index.html") || "";
  chk(/A post never shows who sent the message, and a message about security or privacy is never published\./.test(priv) && /href="?\/board\/"?/.test(priv),
    "the privacy page says what a post holds: never the sender, and never a message about security or privacy");
}

/* ================================================================ E */
console.log("\n## E. What's new");
{
  const entry = read("changelog/index.html") || "";
  chk(existsSync(join(ROOT, "src", "changelog", "release-47.md")) && /id="?release-47"?/.test(entry), "47's entry is on What's new");
}

/* ================================================================ F */
/* The posts live in the account service, so they come as a file for its
   database, written from posts reviewed by hand (workers/api/seeds/
   board-now.json). */
console.log("\n## F. The board brought up to date");
{
  const r = spawnSync(process.execPath, [join(ROOT, "scripts", "board-now.mjs"), "--check"], { encoding: "utf8" });
  const line = (r.stdout || r.stderr || "").trim();
  chk(r.status === 0, `the posts keep their rules, and their SQL is current: ${line.replace(/^\s*(PASS|FAIL)\s+the board's posts: /, "")}`);
}

if (!BASE) {
  console.log(`\n${pass} passed, ${fail} failed   (node only; set BASE_URL for the browser half)`);
  process.exit(fail ? 1 : 0);
}

/* ================================================================ browser */
const { chromium } = await import("./lib/gate-browser.mjs");
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
const API = apiOf(read("settings/index.html") || "");
const MSG_API = ((/data-messages-api="?([^"\s>]+)/.exec(board) || [])[1] || "").replace(/\/$/, "");
const browser = await chromium.launch();
const errors = [];
const watch = (p, name) => p.on("pageerror", (e) => errors.push(`${name}: ${String(e).slice(0, 200)}`));
const loaded = (p) => p.waitForFunction(() => !!(document.querySelector("[data-board]") || document.querySelector("[data-board-post]") || {}).dataset?.boardLoaded, null, { timeout: 15000 }).catch(() => {});
const listRows = (p) => p.$$eval("#board-list > li", (lis) => lis.filter((li) => !li.hidden).map((li) => ({ n: li.dataset.id, text: li.textContent.replace(/\s+/g, " ").trim(), href: li.querySelector("a").getAttribute("href") })));
async function filterBy(p, key, value) {
  await p.click("#lc-board [data-lc-open]");
  await p.waitForSelector("#lc-board-sheet[open]");
  await p.selectOption(`#lc-board-sheet [data-lc-filter="${key}"]`, value);
  await p.click("#lc-board-sheet [data-lc-show]");
}

/* ================================================================ off */
if (!API) {
  const now = new Date().toISOString();
  const POSTS = [
    { n: 3, board: "type", title: "Poems by a poet of the 1800s", summary: "More poems from before 1929.", status: "review", labels: ["library"], response: null, responseAt: null, changelog: null, at: now, updated: now,
      updates: [{ at: now, status: "review", body: null }], ref: "M-1111", handle: "Quiet-Otter-123", message: "msgstandin01" },
    { n: 2, board: "problems", title: "The cursor jumps a line early on a phone", summary: "On a narrow screen the cursor moves down a line before the last word.", status: "building", labels: ["typing-test", "accessibility"],
      response: "I can see it, and a fix is under way.", responseAt: now, changelog: null, at: now, updated: now, updates: [{ at: now, status: null, body: "Found the cause." }, { at: now, status: "building", body: null }] },
    { n: 1, board: "ideas", title: "Word lists for Welsh", summary: "A word list for Welsh, with drills for its double letters.", status: "live", labels: ["languages"],
      response: "It is live.", responseAt: now, changelog: "release-47", at: now, updated: now, updates: [{ at: now, status: "live", body: null }] },
  ];
  const cors = { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
  const standIn = (p, handler) => p.route(`${MSG_API}/**`, async (r) => {
    if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    const out = await handler(new URL(r.request().url()), r.request());
    if (!out) return r.abort();
    return r.fulfill({ status: out.status || 200, contentType: "application/json", headers: cors, body: JSON.stringify(out.body) });
  });

  console.log("\n## U. Accounts off: the service cannot be reached");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    watch(p, "U");
    await p.route(`${MSG_API}/**`, (r) => r.abort());
    await p.goto(BASE + "/board/", { waitUntil: "load" });
    await loaded(p);
    const s = await p.evaluate(() => ({ state: document.getElementById("board-state").textContent, rows: document.querySelectorAll("#board-list > li").length, ready: document.querySelector("[data-lc='board']").hasAttribute("data-lc-ready") }));
    chk(s.ready && (s.rows ? /^This is the list as of [A-Z][a-z]+ \d{1,2}, \d{4}\. The latest could not be loaded\.$/.test(s.state) : s.state === "The board could not be loaded. Try again later."),
      "/board/ keeps the build's copy with the day it was made, or says the board could not be loaded, and its controls still work", JSON.stringify(s));
    await p.goto(BASE + "/board/404.html?n=5", { waitUntil: "load" });
    await loaded(p);
    chk((await p.textContent("#board-post-state")) === "This post could not be loaded. Try again later." && await p.isHidden("#board-post-body"),
      "a post newer than the build says it could not be loaded", await p.textContent("#board-post-state"));
    await ctx.close();
  }

  console.log("\n## L. Accounts off: the latest, from a stand-in");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    watch(p, "L");
    const asked = [];
    await standIn(p, (u, req) => {
      asked.push({ path: u.pathname, cookie: req.headers().cookie || "" });
      if (u.pathname === "/board") return { body: { posts: POSTS } };
      return null;
    });
    await p.goto(BASE + "/board/", { waitUntil: "load" });
    await loaded(p);
    let rows = await listRows(p);
    chk(rows.map((r) => r.n).join() === "3,2,1" && rows[0].href === "/board/3/" && /Things to type, Library/.test(rows[0].text) && /Under review/.test(rows[0].text),
      "the rows are drawn from the latest, newest first, each with its board, labels and status, opening /board/<n>/", JSON.stringify(rows));
    chk(!(await p.textContent("main")).match(/M-1111|Quiet-Otter-123|msgstandin01/), "nothing the stand-in adds about a sender is shown");
    chk(asked.length && asked.every((a) => a.path === "/board" && !a.cookie), "it asks GET /board, with no cookie", JSON.stringify(asked));
    const opts = await p.$$eval('[data-lc-filter="label"] option', (os) => os.map((o) => o.value).filter(Boolean));
    chk(opts.join() === "typing-test,library,languages,accessibility", "the Label filter offers the labels the posts use, in What's new's order", opts.join());
    await filterBy(p, "board", "problems");
    rows = await listRows(p);
    chk(rows.map((r) => r.n).join() === "2", "Filters by board", JSON.stringify(rows));
    await filterBy(p, "board", "");
    await filterBy(p, "label", "languages");
    chk((await listRows(p)).map((r) => r.n).join() === "1", "by label");
    await filterBy(p, "label", "");
    await filterBy(p, "status", "building");
    chk((await listRows(p)).map((r) => r.n).join() === "2", "by status");
    await filterBy(p, "status", "");
    await p.click("#lc-board [data-lc-open]");
    await p.selectOption("#lc-board-sheet [data-lc-sort]", "status");
    await p.click("#lc-board-sheet [data-lc-show]");
    chk((await listRows(p)).map((r) => r.n).join() === "3,2,1", "sorted by status: Under review, Building, Live");
    await p.fill("#board-search", "double letters");
    await p.waitForTimeout(400);
    chk((await listRows(p)).map((r) => r.n).join() === "1", "the search finds a post by the words of its summary");
    await ctx.close();
  }

  console.log("\n## V. Accounts off: a board of 320 posts");
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    watch(p, `V${width}`);
    const MANY = Array.from({ length: 320 }, (_, i) => ({ n: 320 - i, board: i % 4 ? "ideas" : "type", title: `Stand-in post ${320 - i}`, summary: i === 300 ? "The only one that speaks of marzipan." : "A summary of a sentence or two, as long as most of them are.",
      status: i % 40 ? "live" : "planned", labels: ["library"], response: null, responseAt: null, changelog: i % 40 ? "release-47" : null, at: now, updated: now, updates: [{ at: now, status: i % 40 ? "live" : "planned", body: null }] }));
    let answer;
    const held = new Promise((ok) => { answer = ok; });
    let sent = MANY;
    await standIn(p, async (u) => { if (u.pathname !== "/board") return null; await held; return { body: { posts: sent } }; });
    await p.goto(BASE + "/board/", { waitUntil: "domcontentloaded" });
    await p.waitForSelector("[data-lc='board'][data-lc-ready]", { timeout: 8000 }).catch(() => {});
    chk(await p.evaluate(() => document.querySelector("[data-lc='board']").hasAttribute("data-lc-ready") && !document.querySelector("[data-board]").dataset.boardLoaded), `${width} px: the search and Filters work before the service answers`);
    await p.fill("#board-search", "stand-in");
    answer();
    await loaded(p);
    const count = () => p.textContent("[data-lc-count]");
    let rows = await listRows(p);
    chk(rows.length === 50 && rows[0].n === "320" && await p.inputValue("#board-search") === "stand-in" && /^320 of 320 posts/.test(await count()), `${width} px: the latest is drawn, 50 at a time, and what was typed stays and is searched`, JSON.stringify([rows.length, await count()]));
    await p.click("[data-lc-more]");
    chk((await listRows(p)).length === 100 && await p.evaluate(() => document.activeElement.closest("li").dataset.id) === "270", `${width} px: Show 50 more shows them, and focus goes to the first`);
    await p.fill("#board-search", "marzipan");
    await p.waitForTimeout(300);
    rows = await listRows(p);
    chk(rows.length === 1 && rows[0].n === "20", `${width} px: the search reads the posts not yet shown`, JSON.stringify(rows));
    chk(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${width} px: nothing sideways`);
    await p.goto(BASE + "/board/?status=live", { waitUntil: "load" });
    await loaded(p);
    chk(/^312 of 320 posts/.test(await count()), `${width} px: the roadmap's Everything live opens the Live posts`, await count());
    await ctx.close();
  }

  console.log("\n## P. Accounts off: a post's page");
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    watch(p, "P");
    await standIn(p, (u) => {
      const m = /^\/board\/(\d+)$/.exec(u.pathname);
      if (m && m[1] === "9") return { status: 404, body: { error: "no_post", message: "That post is not on the board. It may have been taken down." } };
      const post = m && POSTS.find((x) => String(x.n) === m[1]);
      return post ? { body: { post } } : null;
    });
    await p.goto(BASE + "/board/404.html?n=2", { waitUntil: "load" });
    await loaded(p);
    const v = await p.evaluate(() => ({
      title: document.getElementById("board-post-title").textContent, tags: document.getElementById("board-post-tags").textContent.replace(/\s+/g, " ").trim(),
      response: document.getElementById("board-post-response").hidden ? "" : document.getElementById("board-post-response").textContent.replace(/\s+/g, " ").trim(),
      summary: document.getElementById("board-post-summary").textContent, updates: document.getElementById("board-post-updates").textContent.replace(/\s+/g, " ").trim(),
      state: document.getElementById("board-post-state").textContent, main: document.querySelector("main").textContent,
    }));
    chk(v.title === "The cursor jumps a line early on a phone" && v.tags === "Building Problems Typing test Accessibility" && /^My response, [A-Z][a-z]+ \d{1,2}, \d{4}\s*I can see it/.test(v.response)
      && v.summary.startsWith("On a narrow screen") && /Found the cause\./.test(v.updates) && /Building\./.test(v.updates) && v.state === "",
      "the title, status, board and labels, the response at the top, the summary and the dated updates", JSON.stringify(v));
    await p.goto(BASE + "/board/404.html?n=1", { waitUntil: "load" });
    await loaded(p);
    chk(await p.getAttribute("#board-post-live a", "href") === "/changelog/#release-47" && await p.isVisible("#board-post-live"), "a Live post links to its What's new entry");
    await p.goto(BASE + "/board/404.html?n=9", { waitUntil: "load" });
    await loaded(p);
    chk((await p.textContent("#board-post-state")) === "That post is not on the board. It may have been taken down." && await p.isHidden("#board-post-body"), "a post taken down says so");
    await ctx.close();
  }

  console.log("\n## M. Accounts off: the sender's thread");
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    watch(p, "M");
    const KEY = "k".repeat(32), ID = "msgstandin01";
    await standIn(p, (u, req) => {
      if (u.pathname === `/messages/${ID}/open`) {
        return { body: { message: { id: ID, ref: "M-4821", topic: "idea", status: "answered", at: now, updated: now, fields: { idea: "A word list for Welsh." }, posts: [], left: 5, account: false,
          post: { n: 1, title: "Word lists for Welsh", status: "planned", board: "ideas", updates: [{ at: now, status: "planned", body: null }] } } } };
      }
      return null;
    });
    await p.goto(BASE + `/you/messages/#m=${ID}.${KEY}`, { waitUntil: "load" });
    await p.waitForFunction(() => !document.getElementById("msg-published").hidden, null, { timeout: 8000 }).catch(() => {});
    const t = await p.evaluate(() => ({ line: document.getElementById("msg-published").textContent.replace(/\s+/g, " ").trim(), href: document.getElementById("msg-published-link").getAttribute("href"), entries: document.getElementById("msg-entries").textContent }));
    chk(t.line === "Published as Word lists for Welsh: Planned." && t.href === "/board/1/" && /Changes on the board/.test(t.entries) && /Planned\./.test(t.entries),
      "the thread shows Published as, with its status and its changes", JSON.stringify(t));
    await ctx.close();
  }

  await browser.close();
  chk(!errors.length, "no page errors", errors.join(" | "));
  console.log(`\n${pass} passed, ${fail} failed   (accounts OFF build)`);
  process.exit(fail ? 1 : 0);
}

/* ================================================================ on */
let apiUrl;
try { apiUrl = new URL(API); } catch { die(`The gt-api tag is not a URL: ${API}`); }
if (!/^(localhost|127\.0\.0\.1)$/.test(apiUrl.hostname) || apiUrl.protocol !== "http:") {
  die(`This build points at ${API}. This gate drives a LOCAL Worker only.`);
}
const WRANGLER = join(ROOT, "workers", "api", "node_modules", "wrangler", "bin", "wrangler.js");
if (!existsSync(WRANGLER)) die("workers/api/node_modules is missing. Run: npm --prefix workers/api ci");
const stateDir = mkdtempSync(join(tmpdir(), "gt-board-"));
const wrEnv = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
const OWNER_ID = "gate-owner-account-0001";
const OWNER_EMAIL = "board-owner@example.com";
const wr = (...a) => spawnSync(process.execPath, [WRANGLER, ...a], { cwd: join(ROOT, "workers", "api"), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: wrEnv });
const mig = wr("d1", "migrations", "apply", "guerillatype", "--local", "--persist-to", stateDir);
if (mig.status !== 0) die("Could not apply the local D1 migrations:\n" + (mig.stdout || "") + (mig.stderr || ""));
const stamp = new Date().toISOString();
const seed = wr("d1", "execute", "guerillatype", "--local", "--persist-to", stateDir, "--command",
  `INSERT INTO users (id, email, handle, created_at, updated_at) VALUES ('${OWNER_ID}', '${OWNER_EMAIL}', 'Board-Owner-001', '${stamp}', '${stamp}')`);
if (seed.status !== 0) die("Could not make the owner's account:\n" + (seed.stdout || "") + (seed.stderr || ""));
let apiLog = "";
const api = spawn(process.execPath, [
  WRANGLER, "dev", "--port", apiUrl.port || "80", "--persist-to", stateDir,
  "--local-upstream", apiUrl.host, "--upstream-protocol", "http",
  "--var", `APP_ORIGIN:${BASE}`,
  "--var", "STATE_SECRET:local-gate-state-secret-0123456789",
  "--var", "DEV_LINKS:1",
  "--var", `OWNER_ACCOUNT:${OWNER_ID}`,
  "--show-interactive-dev-session=false",
], { cwd: join(ROOT, "workers", "api"), env: wrEnv });
api.stdout.on("data", (d) => { apiLog += d; });
api.stderr.on("data", (d) => { apiLog += d; });
function stopApi() {
  try { api.kill("SIGTERM"); } catch {}
  try { rmSync(stateDir, { recursive: true, force: true }); } catch {}
}
process.on("exit", stopApi);
process.on("SIGINT", () => { stopApi(); process.exit(130); });
let up = false;
for (let i = 0; i < 120 && !up; i++) {
  try { up = (await fetch(`${API}/health`)).ok; } catch {}
  if (!up) await new Promise((r) => setTimeout(r, 500));
}
if (!up) { stopApi(); die("The local Worker did not come up on " + API + ".\n" + apiLog.slice(-1500)); }

async function signIn(p, email) {
  await p.goto(BASE + "/you/account/", { waitUntil: "load" });
  const asked = await p.evaluate(async ([apiBase, address]) => {
    const r = await fetch(apiBase + "/auth/email", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: address, redirect: "/you/account/" }),
    });
    return r.json();
  }, [API, email]);
  if (!asked || !asked.devLink) throw new Error("no dev link: " + JSON.stringify(asked));
  await p.goto(asked.devLink, { waitUntil: "load" });
  await Promise.all([p.waitForURL((u) => u.origin === new URL(BASE).origin, { timeout: 20000 }), p.click("button[type=submit]")]);
  await p.waitForFunction(() => !!localStorage.getItem("tt:session.v1"), null, { timeout: 15000 });
  return p.evaluate(async (apiBase) => (await (await fetch(apiBase + "/auth/me", { credentials: "include" })).json()).user, API);
}
const apiCall = (p, method, path, body) => p.evaluate(async ([apiBase, m, pth, b]) => {
  const r = await fetch(apiBase + pth, { method: m, credentials: "include", headers: b ? { "Content-Type": "application/json" } : {}, body: b ? JSON.stringify(b) : undefined });
  return { status: r.status, body: await r.json().catch(() => null) };
}, [API, method, path, body]);
async function send(p, about, fill, checks) {
  await p.goto(BASE + `/contact/?about=${about}`, { waitUntil: "load" });
  for (const [sel, v] of fill) await p.fill(sel, v);
  for (const sel of checks) await p.check(sel);
  await p.click(".contact__send");
  await p.waitForFunction(() => !document.getElementById("contact-sent").hidden, null, { timeout: 15000 });
  const s = await p.evaluate(() => ({ open: document.getElementById("contact-sent-open").getAttribute("href"), ref: document.getElementById("contact-sent-ref").textContent, kept: JSON.parse(localStorage.getItem("gt:messages") || "[]") }));
  return { id: decodeURIComponent(s.open.split("#")[1] || ""), ref: (/M-\d{4}/.exec(s.ref) || [""])[0], kept: s.kept };
}

const ctxS = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const ctxO = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
const pS = await ctxS.newPage(), pO = await ctxO.newPage(), pB = await ctxB.newPage();
for (const [n, p] of [["sender", pS], ["owner", pO], ["B", pB]]) watch(p, n);

try {
  console.log("\n## O. Publishing from the desk");
  const IDEA = "A word list for Welsh. Its double letters would make a good drill.";
  const idea = await send(pS, "idea", [["#c-idea", IDEA], ["#c-idea-why", "I write Welsh at work."]], ['[data-for="idea"] input[name="permission_board"]']);
  const problem = await send(pS, "problem", [["#c-problem", "Another account's stats showed on mine."]], ['[data-for="problem"] input[name="security"]']);
  chk(!!idea.id && !!problem.id, "a signed-out sender sends an idea that allows its words, and a problem about security");

  const owner = await signIn(pO, OWNER_EMAIL);
  chk(owner && owner.id === OWNER_ID, "the owner signs in to the account in OWNER_ACCOUNT", JSON.stringify(owner));
  await pO.goto(BASE + "/desk/#" + problem.id, { waitUntil: "load" });
  await pO.waitForFunction((id) => document.getElementById("desk-thread").dataset.id === id, problem.id, { timeout: 15000 });
  chk(await pO.isHidden("#desk-board-publish") && /never published/.test(await pO.textContent("#desk-board-line")), "the problem about security offers no Publish to board, and says it is never published", await pO.textContent("#desk-board-line"));
  await pO.goto(BASE + "/desk/#" + idea.id, { waitUntil: "load" });
  await pO.waitForFunction((id) => document.getElementById("desk-thread").dataset.id === id, idea.id, { timeout: 15000 });
  chk(await pO.isVisible("#desk-board-publish"), "the idea offers Publish to board");
  await pO.click("#desk-board-publish");
  await pO.waitForFunction(() => !document.getElementById("desk-post-view").hidden, null, { timeout: 15000 });
  chk(await pO.isVisible("#desk-post-words-row") && /never shows who sent it/.test(await pO.textContent("#desk-post-from")), "Publish to board offers the sender's words, and says the post never shows who sent it");
  await pO.check("#desk-post-words");
  chk((await pO.inputValue("#desk-post-summary")) === IDEA, "Use the sender's words fills the summary with them");
  await pO.fill("#desk-post-title", "Word lists for Welsh");
  await pO.check('input[name="desk-post-label"][value="languages"]');
  await pO.click("#desk-post-save");
  await pO.waitForFunction(() => /^#post=\d+$/.test(location.hash) && !document.getElementById("desk-update-row").hidden, null, { timeout: 15000 });
  const n = Number(/\d+/.exec(new URL(pO.url()).hash)[0]);
  chk(n > 0, "Publish makes post " + n);
  await pO.selectOption("#desk-post-status", "planned");
  await pO.fill("#desk-post-response", "Yes. A word list comes first, then lessons.");
  /* Release 77 (D.2 A): one Save sends the status, the response and the update together. */
  await pO.fill("#desk-update-text", "The word list is drawn up and checked.");
  await pO.click("#desk-post-save");
  await pO.waitForFunction(() => document.getElementById("desk-status").textContent === "Saved.", null, { timeout: 15000 }).catch(() => {});
  chk((await pO.textContent("#desk-status")) === "Saved." && /drawn up and checked/.test(await pO.textContent("#desk-history")),
    "the owner sets Planned with a response, and adds a dated update, with one Save");

  await pB.goto(BASE + "/board/", { waitUntil: "load" });
  await loaded(pB);
  const rows = await listRows(pB);
  const main = await pB.textContent("main");
  chk(rows.length === 1 && rows[0].href === `/board/${n}/` && /Word lists for Welsh/.test(rows[0].text) && /Ideas, Languages and layouts/.test(rows[0].text) && /Planned/.test(rows[0].text),
    "/board/ shows it, Planned, with its board and label", JSON.stringify(rows));
  chk(!main.includes(idea.ref) && !main.includes(problem.ref) && !main.includes("Another account's stats"), "with no reference, and nothing of the problem about security");
  await pB.goto(BASE + `/board/404.html?n=${n}`, { waitUntil: "load" });
  await loaded(pB);
  const page = await pB.textContent("main");
  chk(page.includes(IDEA) && page.includes("Yes. A word list comes first") && page.includes("The word list is drawn up") && !page.includes(idea.ref) && !page.includes("I write Welsh at work"),
    "the post's page shows the summary, the response and the update, and nothing else the sender wrote");
  const pub = await apiCall(pB, "GET", `/board/${n}`);
  chk(pub.status === 200 && !JSON.stringify(pub.body).match(/M-\d{4}|message|handle|user/), "the service's answer holds no reference and nothing about the sender", JSON.stringify(pub.body).slice(0, 300));

  await pS.goto(BASE + "/you/messages/#" + idea.id, { waitUntil: "load" });
  await pS.waitForFunction(() => !document.getElementById("msg-published").hidden, null, { timeout: 15000 }).catch(() => {});
  chk((await pS.textContent("#msg-published")).replace(/\s+/g, " ").trim() === "Published as Word lists for Welsh: Planned.", "the sender's thread shows Published as, with the status", await pS.textContent("#msg-published"));

  console.log("\n## S. The rules, from the page's side");
  await signIn(pB, "board-b@example.com");
  chk((await apiCall(pB, "POST", "/desk/board", { board: "ideas", title: "x", summary: "y", status: "review", labels: [] })).status === 404, "another account cannot publish: 404");
  const sec = await apiCall(pO, "POST", "/desk/board", { board: "problems", title: "x", summary: "y", status: "review", labels: [], message: problem.id });
  chk(sec.status === 409 && sec.body && sec.body.error === "security", "the problem about security is refused", JSON.stringify(sec));
  await pO.goto(BASE + `/desk/#post=${n}`, { waitUntil: "load" });
  /* Release 77 (D.5 A): Take it down is last in the post's ⋯ sheet. */
  await pO.waitForFunction(() => document.getElementById("desk-more-open").dataset.opens === "desk-post-more" && !document.getElementById("desk-more-open").hidden, null, { timeout: 15000 });
  await pO.click("#desk-more-open");
  await pO.waitForSelector("#desk-post-more[open]", { timeout: 5000 });
  await pO.click("#desk-post-delete");
  await pO.waitForSelector("#confirm-modal[open]", { timeout: 5000 });
  await pO.fill("#confirm-modal-typed", "delete");
  await pO.click("#confirm-modal [data-ok]");
  await pO.waitForFunction(() => location.hash === "#board", null, { timeout: 10000 }).catch(() => {});
  chk((await apiCall(pB, "GET", `/board/${n}`)).status === 404, "Take it down removes the post at once");
} finally {
  await ctxS.close(); await ctxO.close(); await ctxB.close();
  await browser.close();
  stopApi();
}

chk(!errors.length, "no page errors", errors.join(" | "));
console.log(`\n${pass} passed, ${fail} failed   (accounts ON build)`);
process.exit(fail ? 1 : 0);
