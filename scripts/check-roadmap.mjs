#!/usr/bin/env node
/* The roadmap (release 49; plans/board.md, release 49, and plans/boards.md,
   "Release 49"). Board posts only, in three groups: Planned, Building,
   and Live lately (the last 60 days).

   Node only:
     A. The groups (src/assets/js/board/roadmap.js): each holds only its
        status; Under review and Not planned are on none; a post live more
        than 60 days ago has left Live lately; Planned and Building put
        counted votes first, then the newest; Live lately the newest live
        first, from its latest Live line. What reaches the page is what
        cleanPublicPosts keeps, never a sender.
     B. The source: src/roadmap.njk reads the board's copy and draws the
        three groups with no control (49.1 A); the /roadmap redirects are
        gone from src/_redirects and menu-coverage no longer counts
        /roadmap/ as removed; the footer does not link it (49.2 A), and
        What's new, the board, and the guide do.
   On the built site (_site), in either build:
     C. /roadmap/ is public (in the sitemap, not noindex), with Planned,
        Building and Live lately in that order; every row opens a post the
        board's copy holds, with the status of its group, and holds no
        reference or sender; the line above is true for the copy; the
        built _redirects sends /roadmap nowhere; What's new, the board and
        the guide link /roadmap/, and the footer does not; 49's entry is
        on What's new.

   In a browser (BASE_URL), in whichever build was made; the account
   service is always a stand-in here, never the real one:
     U. The service cannot be reached: the build's rows stay, with "This
        is the list as of <date>. The latest could not be loaded." (49.3
        A), or the roadmap says it could not be loaded.
     L. The latest from a stand-in, asked GET /board with no cookie: each
        group holds the right posts in order, nothing else; a Live post
        links to its What's new entry; nothing about a sender shows.
     S. The same rows on every size: one under another at 390 px, side
        by side at 1280 px, nothing sideways.

   Usage: node scripts/check-roadmap.mjs, or with BASE_URL for the browser
   half (BASE_URL=http://127.0.0.1:8765 npm run roadmap). */
import { existsSync, readFileSync } from "node:fs";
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
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log(`\nRUN ABORTED, the counts are partial.\n${pass} passed, ${fail + 1} failed`);
  process.exit(1);
});
const mod = (rel) => import(pathToFileURL(join(ROOT, rel)).href);
const src = (rel) => readFileSync(join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const DAY = 86400000;

/* ================================================================ A */
console.log("## A. The groups");
const R = await mod("src/assets/js/board/roadmap.js");
const F = await mod("src/assets/js/board/fields.js");
const NOW = Date.parse("2026-11-16T12:00:00Z");
const iso = (daysAgo) => new Date(NOW - daysAgo * DAY).toISOString();
const post = (n, status, daysAgo, extra = {}) => ({ n, board: "ideas", title: `Post ${n}`, summary: "S", status, labels: ["languages"], response: null, responseAt: null,
  changelog: null, at: iso(daysAgo), updated: iso(daysAgo), updates: [{ at: iso(daysAgo), status, body: null }], ...extra });
{
  const posts = F.cleanPublicPosts([
    post(1, "review", 1), post(2, "not_planned", 1, { response: "Not for this site." }),
    post(3, "planned", 5), post(4, "planned", 2), post(5, "planned", 9, { votes: 12 }),
    post(6, "building", 3, { votes: 40 }), post(7, "building", 1),
    post(8, "live", 90, { updates: [{ at: iso(90), status: "planned", body: null }, { at: iso(10), status: "live", body: null }, { at: iso(2), status: null, body: "An update." }], changelog: "release-47" }),
    post(9, "live", 3), post(10, "live", 61),
    { ...post(11, "planned", 1), ref: "M-4821", handle: "Quiet-Otter-123", message_id: "abc", user_id: "u1" },
  ]);
  const g = R.roadmapGroups(posts, NOW);
  const ids = (list) => list.map((p) => p.n).join();
  chk(JSON.stringify(Object.keys(g)) === '["planned","building","live"]' && R.GROUPS.map((x) => x.name).join() === "Planned,Building,Live lately",
    "three groups: Planned, Building, and Live lately");
  chk(R.roadmapMore(posts, NOW) && !R.roadmapMore(posts.filter((p) => p.n !== 10), NOW), "Everything live shows only when the board has more Live posts than the list");
  chk(g.planned.every((p) => p.status === "planned") && g.building.every((p) => p.status === "building") && g.live.every((p) => p.status === "live"),
    "each group holds only its status");
  chk(![...g.planned, ...g.building, ...g.live].some((p) => p.n === 1 || p.n === 2), "Under review and Not planned are on none");
  chk(ids(g.planned) === "5,11,4,3" && ids(g.building) === "6,7", "Planned and Building: counted votes first, then the newest", `${ids(g.planned)} | ${ids(g.building)}`);
  chk(ids(g.live) === "9,8", "Live lately: the last 60 days, newest live first, from the latest Live line", ids(g.live));
  chk(R.LIVE_DAYS === 60, "Live lately is the last 60 days");
  const many = R.roadmapGroups(F.cleanPublicPosts(Array.from({ length: 40 }, (_, i) => post(100 + i, "live", 40 - i))), NOW).live;
  chk(R.LIVE_SHOWN === 12 && many.length === 12 && many[0].n === 139 && many[11].n === 128, "and at most the 12 newest of them (release 613)", ids(many));
  const three = F.cleanPublicPost({ ...post(1, "planned", 1), votes: 3, followers: 4 });
  chk(R.countsText({ votes: 12, followers: 15 }) === "12 votes, 15 following" && R.countsText({ votes: 1, followers: 1 }) === "1 vote, 1 following"
    && R.countsText({ followers: 3 }) === "3 following" && R.countsText({ votes: null }) === "" && three.votes === 3 && three.followers === 4,
    "votes and follows show from 1 (release 92)", JSON.stringify(three));
  chk(R.roadmapSub(g.live[1], (id) => ({ languages: "Languages and layouts" })[id]) === "Languages and layouts, November 6, 2026", "a Live row says its labels and the day it went live", R.roadmapSub(g.live[1]));
  chk(!/M-4821|Quiet-Otter|abc|u1/.test(JSON.stringify(g)), "nothing about a sender reaches a group");
}

/* ================================================================ B */
console.log("\n## B. The source");
const tpl = src("src/roadmap.njk");
chk(/permalink:\s*"\/roadmap\/"/.test(tpl) && /boardPosts\.posts\s*\|\s*roadmapGroups/.test(tpl) && /data-board-copy="\{\{ copy \}\}"/.test(tpl),
  "src/roadmap.njk is /roadmap/, drawn from the board's copy");
chk(!/<(button|select|input|form)\b|lc\.bar|data-opens/.test(tpl), "no control: three short lists (49.1 A)");
chk(!/noindex:\s*true/.test(tpl), "the page is public (owner's decision)");
chk(!src("src/_redirects").split("\n").some((l) => /^\/roadmap\b/.test(l.trim())), "src/_redirects no longer sends /roadmap anywhere");
chk(/href="\/board\/\?status=live"/.test(tpl), "Everything live, under Live lately, opens the board's Live posts");
chk(!/"\/roadmap\/"/.test((/const REMOVED = \[[\s\S]*?\];/.exec(src("scripts/check-menu-coverage.mjs")) || [""])[0]), "menu-coverage no longer counts /roadmap/ as removed");
const nav = (await mod("src/_data/navigation.js")).default;
chk(!nav.footer.some((i) => i.href === "/roadmap/"), "the footer does not link the roadmap (49.2 A)", nav.footer.map((i) => i.href).join(" "));
chk(/href="\/roadmap\/">Roadmap</.test(src("src/changelog.njk")) && /href="\/roadmap\/"/.test(src("src/board.njk")) && /\]\(\/roadmap\/\)/.test(src("src/_includes/partials/guide/contact-and-suggestions.md")),
  "What's new, the board, and the guide link the roadmap (49.2 A)");
chk(existsSync(join(ROOT, "src/changelog/release-49.md")), "49 has its entry for What's new");

if (!existsSync(join(SITE, "roadmap", "index.html"))) {
  console.log(`\n${pass} passed, ${fail} failed   (no _site/roadmap/: build first for C and the browser half)`);
  process.exit(fail ? 1 : 2);
}
const read = (rel) => { try { return readFileSync(join(SITE, rel), "utf8"); } catch { return null; } };
const robotsOf = (html) => ((html || "").match(/<meta\b[^>]*\bname=["']?robots["']?[^>]*>/i) || [""])[0];
const attr = (tag, name) => { const m = new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag); return m ? (m[1] ?? m[2] ?? m[3]) : null; };

/* ================================================================ C */
console.log("\n## C. The built page");
const page = read("roadmap/index.html");
const board = read("board/index.html") || "";
chk(!/noindex/.test(robotsOf(page)) && /<loc>[^<]*\/roadmap\/<\/loc>/.test(read("sitemap.xml") || ""), "/roadmap/ is public: not noindex, and in the sitemap");
const heads = [...page.matchAll(/<h2\b[^>]*id="?roadmap-h-([a-z]+)"?[^>]*>([^<]*)</g)].map((m) => `${m[1]}:${m[2].trim()}`);
chk(heads.join() === "planned:Planned,building:Building,live:Live lately", "Planned, Building and Live lately, in that order", heads.join());
const boardStatus = Object.fromEntries([...board.matchAll(/<li\b[^>]*class="?lc-row board-row[^>]*>/g)].map((m) => [attr(m[0], "data-id"), attr(m[0], "data-f-status")]));
const groupRows = (id) => {
  const ul = (new RegExp(`<ul\\b[^>]*id="?roadmap-${id}"?[^>]*>([\\s\\S]*?)</ul>`).exec(page) || [, ""])[1];
  return [...ul.matchAll(/<li\b[^>]*class="?roadmap-row[\s\S]*?<\/li>/g)].map((m) => ({ html: m[0], n: attr(m[0], "data-id"), href: attr((/<a\b[^>]*>/.exec(m[0]) || [""])[0], "href") }));
};
const built = { planned: groupRows("planned"), building: groupRows("building"), live: groupRows("live") };
const all = [...built.planned, ...built.building, ...built.live];
const wrong = Object.entries(built).flatMap(([status, rows]) => rows.filter((r) => boardStatus[r.n] !== status || r.href !== `/board/${r.n}/`).map((r) => `${status}:${r.n}`));
chk(wrong.length === 0, `every row (${all.length}) opens a post on the board's copy, with the status of its group`, wrong.join(" "));
chk(all.every((r) => !/M-\d{4}|data-(?:ref|handle|user|message)/.test(r.html)), "no row holds a reference or a sender");
const copy = attr((/<div\b[^>]*data-roadmap[^>]*>/.exec(page) || [""])[0], "data-board-copy") || "";
chk(copy === (attr((/<div\b[^>]*\bdata-board(?=[\s>])[^>]*>/.exec(board) || [""])[0], "data-board-copy") || ""), "the roadmap and the board hold the same copy", copy);
const state = ((/id="?roadmap-state"?[^>]*>([^<]*)</.exec(page) || [])[1] || "").trim();
chk(copy ? state === "" : state === "No posts to show.", "the line above the groups is true for the copy", JSON.stringify({ copy, state }));
const builtRedirects = read("_redirects") || "";
chk(!/^\/roadmap\b/m.test(builtRedirects), "the built _redirects sends /roadmap nowhere");
const linksRoadmap = (html) => /<a\b[^>]*href="?\/roadmap\/"?[\s>]/.test(html || "");
chk(linksRoadmap(read("changelog/index.html")) && linksRoadmap(board) && linksRoadmap(read(GUIDE_ALL_FILE)), "What's new, the board, and the guide link /roadmap/");
const footer = (/<footer\b[\s\S]*?<\/footer>/.exec(read(GUIDE_ALL_FILE) || "") || [""])[0];
chk(!!footer && !linksRoadmap(footer), "the footer does not (49.2 A)");
/* Battle Plans since 22 November 2026 (the owner's rename): the page's
   title and heading say so, and the links to it in the site's words. */
chk(/<h1 class="?page-title__heading"?>Roadmap<\/h1>/.test(read("roadmap/index.html") || "") && /<title>Roadmap/.test(read("roadmap/index.html") || ""), "the page is Roadmap, in its title and its heading");
chk(/<a\b[^>]*href="?\/roadmap\/"?[^>]*>Roadmap<\/a>/.test(read("changelog/index.html") || "") && /<a href="?\/roadmap\/"?[^>]*>what I build next<\/a>/.test(board || ""), "What's new links it with a button, Roadmap, and the board's line links it as what I build next (the owner, 22 November 2026)");
chk(/id="?release-49"?/.test(read("changelog/2026-11-16/index.html") || ""), "49's entry is on What's new, on its week's page");

if (!BASE) {
  console.log(`\n${pass} passed, ${fail} failed   (node only; set BASE_URL for the browser half)`);
  process.exit(fail ? 1 : 0);
}

/* ================================================================ browser */
const { chromium } = await import("./lib/gate-browser.mjs");
const MSG_API = (attr((/<div\b[^>]*data-roadmap[^>]*>/.exec(page) || [""])[0], "data-messages-api") || "").replace(/\/$/, "");
const browser = await chromium.launch();
const errors = [];
const watch = (p, name) => p.on("pageerror", (e) => errors.push(`${name}: ${String(e).slice(0, 200)}`));
const loaded = (p) => p.waitForFunction(() => !!(document.querySelector("[data-roadmap]") || {}).dataset?.roadmapLoaded, null, { timeout: 15000 }).catch(() => {});
const shown = (p) => p.evaluate(() => Object.fromEntries(["planned", "building", "live"].map((id) => [id, [...document.querySelectorAll(`#roadmap-${id} > li`)].map((li) => ({
  n: li.dataset.id, text: li.textContent.replace(/\s+/g, " ").trim(), hrefs: [...li.querySelectorAll("a")].map((a) => a.getAttribute("href")),
}))])));
const ids = (rows) => rows.map((r) => r.n).join();
const now = Date.now();
const at = (daysAgo) => new Date(now - daysAgo * DAY).toISOString();
const sp = (n, status, daysAgo, extra = {}) => ({ n, board: "ideas", title: `Stand-in post ${n}`, summary: "A summary.", status, labels: ["languages"], response: null, responseAt: null,
  changelog: null, at: at(daysAgo), updated: at(daysAgo), updates: [{ at: at(daysAgo), status, body: null }], ...extra });
const POSTS = [
  sp(1, "review", 1), sp(2, "not_planned", 1, { response: "Not for this site." }),
  sp(3, "planned", 4, { votes: 1, followers: 1 }), sp(4, "planned", 6, { votes: 25, followers: 27 }),
  sp(5, "building", 2, { ref: "M-1111", handle: "Quiet-Otter-123", message: "msgstandin01" }),
  sp(6, "live", 5, { changelog: "release-47" }), sp(7, "live", 80),
];
const cors = { "access-control-allow-origin": new URL(BASE).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET" };

console.log("\n## U. The service cannot be reached");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  watch(p, "U");
  await p.route(`${MSG_API}/**`, (r) => r.abort());
  await p.goto(BASE + "/roadmap/", { waitUntil: "load" });
  await loaded(p);
  const s = await p.evaluate(() => ({ state: document.getElementById("roadmap-state").textContent, rows: document.querySelectorAll(".roadmap-row").length }));
  chk(s.rows === all.length && (copy ? /^This is the list as of [A-Z][a-z]+ \d{1,2}, \d{4}\. The latest could not be loaded\.$/.test(s.state) : s.state === "This did not load. Try again later."),
    "the build's rows stay, with the day the copy was made, or the roadmap says it could not be loaded (49.3 A)", JSON.stringify(s));
  await ctx.close();
}

console.log("\n## L. The latest, from a stand-in");
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  watch(p, "L");
  const asked = [];
  await p.route(`${MSG_API}/**`, async (r) => {
    const req = r.request();
    if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    const u = new URL(req.url());
    asked.push({ path: u.pathname, cookie: req.headers().cookie || "" });
    if (u.pathname !== "/board") return r.abort();
    return r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ posts: POSTS }) });
  });
  await p.goto(BASE + "/roadmap/", { waitUntil: "load" });
  await loaded(p);
  const g = await shown(p);
  chk(ids(g.planned) === "4,3" && ids(g.building) === "5" && ids(g.live) === "6", "each group holds the right posts, in order; Under review, Not planned and a post live 80 days ago are on none", JSON.stringify(g));
  chk([...g.planned, ...g.building, ...g.live].every((r) => r.hrefs[0] === `/board/${r.n}/`), "every row opens its post");
  chk(/25 votes, 27 following/.test(g.planned[0]?.text || "") && /1 vote, 1 following/.test(g.planned[1]?.text || "") && !/vote|following/.test(g.building[0]?.text || ""),
    "votes and follows show from 1, under the title; a post with none shows no count (release 92)", JSON.stringify(g.planned));
  chk((g.live[0]?.hrefs || []).includes("/changelog/#release-47") && /Release 47/.test(g.live[0]?.text || ""), "a Live post links to its What's new entry, by the release's number", JSON.stringify(g.live));
  chk(!/M-1111|Quiet-Otter-123|msgstandin01/.test(await p.textContent("main")), "nothing the stand-in adds about a sender is shown");
  chk(asked.length > 0 && asked.every((a) => a.path === "/board" && !a.cookie), "it asks GET /board, with no cookie", JSON.stringify(asked));
  chk(await p.isVisible("#roadmap-all"), "with more live than the list shows, Everything live is there");
  const empty = await p.evaluate(() => ({ state: document.getElementById("roadmap-state").textContent, hidden: ["planned", "building", "live"].map((id) => document.getElementById(`roadmap-empty-${id}`).hidden) }));
  chk(empty.state === "" && empty.hidden.every(Boolean), "with the latest, no line about a copy, and no group says it is empty", JSON.stringify(empty));
  await ctx.close();
}

console.log("\n## S. The same rows on every size");
{
  const shapes = {};
  for (const [w, h] of [[390, 844], [1280, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    watch(p, `S${w}`);
    await p.route(`${MSG_API}/**`, (r) => r.request().method() === "OPTIONS" ? r.fulfill({ status: 204, headers: cors })
      : r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify({ posts: POSTS }) }));
    await p.goto(BASE + "/roadmap/", { waitUntil: "load" });
    await loaded(p);
    shapes[w] = await p.evaluate(() => ({
      boxes: [...document.querySelectorAll(".roadmap__group")].map((s) => { const r = s.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top) }; }),
      rows: document.querySelectorAll(".roadmap-row").length,
      sideways: document.documentElement.scrollWidth > window.innerWidth + 1,
      /* A link in a line of the page's title (the Assembly's, 22 November
         2026) is a link in text, not a row. */
      small: [...document.querySelectorAll(".roadmap a:not(.page-title__lede a)")].filter((a) => a.offsetParent && a.getBoundingClientRect().height < 44).map((a) => a.textContent.trim()).slice(0, 4),
    }));
    await ctx.close();
  }
  const [ph, pc] = [shapes[390], shapes[1280]];
  chk(ph.boxes.length === 3 && ph.boxes.every((b) => b.x === ph.boxes[0].x) && ph.boxes[1].y > ph.boxes[0].y && ph.boxes[2].y > ph.boxes[1].y, "on a phone the groups sit one under another (49.1 A)", JSON.stringify(ph.boxes));
  chk(pc.boxes.length === 3 && pc.boxes.every((b) => b.y === pc.boxes[0].y) && pc.boxes[1].x > pc.boxes[0].x && pc.boxes[2].x > pc.boxes[1].x, "on a computer they sit side by side", JSON.stringify(pc.boxes));
  chk(ph.rows === pc.rows, "the same rows on both", `${ph.rows} and ${pc.rows}`);
  chk(!ph.sideways && !pc.sideways, "nothing sideways");
  chk(!ph.small.length && !pc.small.length, "every link is 44 px tall", JSON.stringify([ph.small, pc.small]));
}

await browser.close();
chk(!errors.length, "no page errors", errors.join(" | "));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
