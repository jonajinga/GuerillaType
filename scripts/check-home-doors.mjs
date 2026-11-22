#!/usr/bin/env node
/* check-home-doors: the home page's three doors (plans/apple-sitewide.md,
   phase 2; src/_includes/partials/practice/shell/home-doors.njk,
   src/assets/js/pages/home-doors.js, practice.css).

     A. A new visitor: three real links, each at least 44 px. The book
        door is Browse the Library (no book typed yet), the quote door
        opens today's quote and names its author and length, the lesson
        door opens the course's first lesson. The daily goal and Take the
        tour sit under the doors, in the doors' landmark.
     B. A book in progress: the door says Continue your book, names it,
        says where typing stopped and how much is typed, draws the thin
        line, and opens the practice page at that page. A book typed to
        its end leaves the door as Browse the Library.
     C. Lessons: three passed, the door opens the fourth in the course;
        every one passed, the door goes and the other two keep their
        place.
     D. Nothing moves: filling the doors adds no layout shift, and each
        door's box is where the first paint put it (computer and phone).
     E. A run: the doors are out of sight while it goes, keeping their
        room, and gone while the results card shows.
     F. A phone: the book door the full width, the other two side by
        side under it, no sideways scroll.
     G. Only the home page has them.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-home-doors.mjs
          (npm run home-doors; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
};
if (!B) {
  console.log("BASE_URL is not set; this gate needs a built site served locally.");
  console.log("\n0 passed, 0 failed");
  process.exit(0);
}

const DESK = { viewport: { width: 1440, height: 900 }, serviceWorkers: "block" };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: "block" };
const BOOK = "a-christmas-carol";

/* Every layout shift, and each door's box as the first paint has it. */
const OBSERVE = () => {
  window.__ls = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ls.push(e.value); }).observe({ type: "layout-shift", buffered: true }); } catch {}
  document.addEventListener("DOMContentLoaded", () => {
    requestAnimationFrame(() => {
      window.__first = [...document.querySelectorAll(".home-door")].map((d) => { const r = d.getBoundingClientRect(); return [d.id, Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)]; });
    });
  });
};
const getJson = async (path) => (await fetch(B + path)).json();
const index = await getJson(`/data/books/${BOOK}/index.json`);
const order = await getJson("/data/course-order.json");
const lesson1 = await getJson(`/data/lessons/${order[0]}.json`);
const lesson4 = await getJson(`/data/lessons/${order[3]}.json`);
const now = new Date();
const daily = await getJson(`/data/daily/${String(now.getUTCMonth() + 1).padStart(2, "0")}.json`);
const pick = daily[now.getUTCDate() - 1].passage;

async function seed(page, src) {
  await page.goto(B + "/privacy/", { waitUntil: "load" });
  await page.evaluate(async (s) => {
    const m = await import("/assets/js/profiles.js");
    if (!m.hasStoredProfiles()) m.saveProfiles(m.getProfiles());
    const f = new Function("p", s);
    m.updateActive((p) => { f(p); return p; });
  }, src);
}
async function open(ctx, path = "/") {
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  await p.goto(B + path, { waitUntil: "load" });
  await p.waitForFunction(() => { const r = document.getElementById("home-doors"); return !r || r.hasAttribute("data-ready"); }, null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(300);
  return { p, errors };
}
const doors = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll(".home-door")].map((d) => {
  const r = d.getBoundingClientRect();
  const t = (s) => { const e = d.querySelector(s); return e ? e.textContent.trim() : null; };
  const bar = d.querySelector("[data-door-bar]");
  return [d.id, { tag: d.tagName, href: d.getAttribute("href"), hidden: d.hidden, label: t(".home-door__label"), title: t(".home-door__title"), line: t(".home-door__line"), bar: !!bar && !bar.hidden, box: [Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)] }];
})));
const typedAll = `const t = {}; ${JSON.stringify(index.chapters.map((c) => c.n))}.forEach((n, ch) => { for (let i = 0; i < n; i++) t[ch + ":p" + i] = { at: new Date(Date.now() - 6e5).toISOString() }; }); p.bookProgress = p.bookProgress || {}; p.bookProgress["${BOOK}"] = { typed: t, lastChapter: ${index.chapters.length - 1} };`;
const typedSome = `const at = new Date(Date.now() - 6e5).toISOString(), t = {}; for (let i = 0; i < 3; i++) t["0:p" + i] = { at }; for (let i = 0; i < 2; i++) t["1:p" + i] = { at }; p.bookProgress = p.bookProgress || {}; p.bookProgress["${BOOK}"] = { typed: t, lastChapter: 1 };`;
const pageOf = (starts, i) => { let k = 0; while (k + 1 < starts.length && starts[k + 1] <= i) k++; return k; };

const browser = await chromium.launch();

console.log("\nA. A new visitor");
{
  const ctx = await browser.newContext(DESK);
  const { p, errors } = await open(ctx);
  const d = await doors(p);
  chk(Object.keys(d).join() === "door-book,door-quote,door-lesson" && Object.values(d).every((x) => x.tag === "A" && x.href && !x.hidden), "A. three doors, each a real link", JSON.stringify(Object.keys(d)));
  chk(Object.values(d).every((x) => x.box[2] >= 44 && x.box[3] >= 44), "A. each door at least 44 px", JSON.stringify(Object.values(d).map((x) => x.box)));
  chk(d["door-book"].href === "/library/" && d["door-book"].title === "Browse the Library" && /^[\d,]+ books$/.test(d["door-book"].line) && !d["door-book"].bar, "A. no book typed: the book door is Browse the Library", JSON.stringify(d["door-book"]));
  chk(d["door-quote"].href === `/practice/?mode=quote&qid=${encodeURIComponent(pick.id)}` && /^Today.s quote$/.test(d["door-quote"].label) && d["door-quote"].title === pick.author && d["door-quote"].line === `${pick.words.toLocaleString("en-US")} words`, "A. the quote door opens today's quote, with its author and length", JSON.stringify(d["door-quote"]));
  chk(d["door-lesson"].href === `/practice/?lesson=${order[0]}` && d["door-lesson"].title === lesson1.title && d["door-lesson"].line === `Lesson 1 of ${order.length.toLocaleString("en-US")}`, "A. the lesson door opens the course's first lesson", JSON.stringify(d["door-lesson"]));
  const lm = await p.evaluate(() => { const n = document.getElementById("home-doors"); return [n.tagName, n.getAttribute("aria-label"), !!n.querySelector("#tt-goal"), !!n.querySelector("#tt-tour-offer")]; });
  chk(lm[0] === "NAV" && !!lm[1] && lm[2] && lm[3], "A. one labeled landmark, with the daily goal and Take the tour under the doors", JSON.stringify(lm));
  chk(!errors.length, "A. no page errors", errors.join(" | "));
  await ctx.close();
}

console.log("\nB. A book in progress");
{
  const ctx = await browser.newContext(DESK);
  await ctx.addInitScript(OBSERVE);
  const s = await ctx.newPage();
  await seed(s, typedSome);
  await s.close();
  const { p, errors } = await open(ctx);
  const d = (await doors(p))["door-book"];
  const page = pageOf(index.chapters[1].pages || [0], 2);
  const want = `/practice/?book=${BOOK}&ch=1&page=${page}`;
  chk(d.label === "Continue your book" && d.title === index.title, "B. the door names the book", JSON.stringify(d));
  chk(d.href === want, "B. it opens the practice page where typing stopped", `${d.href} (want ${want})`);
  chk(new RegExp(`^Chapter 2 of ${index.chapters.length}, page ${page + 1}, \\d+% typed$`).test(d.line) && d.bar, "B. it says where, how much is typed, and draws the line", d.line);
  const go = await (await fetch(B + d.href)).status;
  chk(go === 200, "B. the link answers", go);
  /* D, on a computer, here: the filled page against its first paint. */
  const ls = await p.evaluate(() => window.__ls.reduce((a, b) => a + b, 0));
  chk(ls < 0.01, "D. filling the doors shifts nothing (computer)", ls.toFixed(4));
  const moved = await p.evaluate(() => (window.__first || []).filter(([id, x, y, w, h]) => { const r = document.getElementById(id).getBoundingClientRect(); return Math.round(r.x) !== x || Math.round(r.y + scrollY) !== y || Math.round(r.width) !== w || Math.round(r.height) !== h; }).map((a) => a[0]));
  chk(moved.length === 0, "D. every door is where the first paint put it (computer)", moved.join());
  chk(!errors.length, "B. no page errors", errors.join(" | "));
  await ctx.close();
}
{
  const ctx = await browser.newContext(DESK);
  const s = await ctx.newPage();
  await seed(s, typedAll);
  await s.close();
  const { p } = await open(ctx);
  const d = (await doors(p))["door-book"];
  chk(d.href === "/library/" && d.title === "Browse the Library", "B. a book typed to its end leaves Browse the Library", JSON.stringify(d));
  await ctx.close();
}

console.log("\nC. Lessons");
{
  const ctx = await browser.newContext(DESK);
  const s = await ctx.newPage();
  await seed(s, `const at = new Date().toISOString(); p.lessonBests = {}; for (const id of ${JSON.stringify(order.slice(0, 3))}) p.lessonBests[id] = { wpm: 30, acc: 96, at };`);
  await s.close();
  const { p } = await open(ctx);
  const d = (await doors(p))["door-lesson"];
  chk(d.href === `/practice/?lesson=${order[3]}` && d.title === lesson4.title && d.line === `Lesson 4 of ${order.length.toLocaleString("en-US")}`, "C. three passed: the door opens the fourth", JSON.stringify(d));
  await ctx.close();
}
{
  const ctx = await browser.newContext(DESK);
  const s = await ctx.newPage();
  await seed(s, `const at = new Date().toISOString(); p.lessonBests = {}; for (const id of ${JSON.stringify(order)}) p.lessonBests[id] = { wpm: 30, acc: 96, at };`);
  await s.close();
  await ctx.addInitScript(OBSERVE);
  const { p } = await open(ctx);
  const d = await doors(p);
  chk(d["door-lesson"].hidden, "C. every lesson passed: the lesson door goes");
  const first = await p.evaluate(() => window.__first || []);
  const kept = first.filter(([id]) => id !== "door-lesson").every(([id, x, y]) => d[id].box[0] === x && d[id].box[1] === y);
  chk(kept, "C. the other two keep their place", JSON.stringify(first));
  await ctx.close();
}

console.log("\nD, F. A phone");
{
  const ctx = await browser.newContext(PHONE);
  await ctx.addInitScript(OBSERVE);
  const s = await ctx.newPage();
  await seed(s, typedSome);
  await s.close();
  const { p, errors } = await open(ctx);
  const d = await doors(p);
  const ls = await p.evaluate(() => window.__ls.reduce((a, b) => a + b, 0));
  chk(ls < 0.01, "D. filling the doors shifts nothing (phone)", ls.toFixed(4));
  const moved = await p.evaluate(() => (window.__first || []).filter(([id, x, y, w, h]) => { const r = document.getElementById(id).getBoundingClientRect(); return Math.round(r.x) !== x || Math.round(r.y + scrollY) !== y || Math.round(r.width) !== w || Math.round(r.height) !== h; }).map((a) => a[0]));
  chk(moved.length === 0, "D. every door is where the first paint put it (phone)", moved.join());
  const [b, q, l] = [d["door-book"].box, d["door-quote"].box, d["door-lesson"].box];
  chk(b[2] > q[2] + l[2] && q[1] === l[1] && q[1] > b[1] && q[0] < l[0] && Math.abs(q[2] - l[2]) <= 1, "F. the book door full width, the other two side by side under it", JSON.stringify({ b, q, l }));
  chk(Object.values(d).every((x) => x.box[3] >= 44 && x.box[2] >= 44), "F. each door at least 44 px");
  chk(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "F. no sideways scroll");
  chk(!errors.length, "F. no page errors", errors.join(" | "));
  await ctx.close();
}

console.log("\nE. A run");
{
  const ctx = await browser.newContext(DESK);
  const { p } = await open(ctx, "/?mode=words&words=10");
  await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 20000 });
  await p.click(".tt-stage").catch(() => {});
  const target = await p.evaluate(() => window.__tt.target);
  const before = await p.evaluate(() => document.getElementById("home-doors").getBoundingClientRect().top);
  await p.keyboard.type(target.slice(0, 4), { delay: 60 });
  await p.waitForTimeout(200);
  const mid = await p.evaluate(() => { const n = document.getElementById("home-doors"); return [getComputedStyle(n).visibility, n.getBoundingClientRect().top]; });
  chk(mid[0] === "hidden" && Math.abs(mid[1] - before) < 1, "E. out of sight while the test runs, keeping its room", JSON.stringify(mid));
  await p.keyboard.type(target.slice(4), { delay: 40 });
  await p.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
  await p.waitForTimeout(300);
  chk(await p.evaluate(() => getComputedStyle(document.getElementById("home-doors")).display === "none"), "E. gone while the results card shows");
  await ctx.close();
}

console.log("\nG. Only the home page");
{
  const ctx = await browser.newContext(DESK);
  const { p } = await open(ctx, "/practice/");
  chk(await p.evaluate(() => !document.getElementById("home-doors") && !!document.getElementById("tt-goal")), "G. the practice page has no doors, and keeps its daily goal line");
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
