#!/usr/bin/env node
/* The one header of a text of yours on the practice page (release 486;
   plans/your-texts.md, "Typing a text").

   Whichever way a text is typed, by page or by part, its header is the
   same: the title as the way back (a link to the text's page), the chapter as
   a pop-up button ("Chapter 4/15") that opens the contents, and a thin bar
   for the whole text. Under the text: "Page 2/5" or "Part 12/481".

     A. A text of three chapters, by page: the way back is the title, the
        chapter button counts the chapters, the bar is the share typed,
        and the page line counts the chapter's pages.
     B. By part: the same header, and the part's number in the whole text.
     C. The contents is a menu of the chapters, the current one marked,
        each a link that opens that chapter in page mode.
     D. The keyboard: Enter or Space opens it, the arrows move, Escape
        closes it and returns to the button.
     E. A text of one chapter has no chapter button, and has the bar.
     F. The bar follows the typing: a part typed moves it, exactly.
     G. A quote kept as a text keeps its own header; a library book keeps
        the one it has.
     H. At 390 and 1440 px: no word is cut off (a long title wraps),
        nothing runs past the page, the menu sits inside it.
     I. Nothing of the old header is left: no segment, no "Back to your texts".

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-custom-header.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { seedTexts, typeAll, typingTarget } from "./lib/texts-pages.mjs";

const B = process.env.BASE_URL;
if (!B) { console.log("custom-header: needs BASE_URL (a built site, served); skipped"); process.exit(0); }
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const pageErrors = [];

const b = await chromium.launch();
const LONG = "The Collected Field Notes of a Very Patient Observer of Small Birds in Large Gardens, Volume the Second";
const words = (n, w) => Array.from({ length: n }, (_, i) => `${w} paragraph number ${i + 1} has a few plain words in it.`);

const TEXTS = [
  { id: "c_multi", title: LONG, chapters: [
    { title: "Mornings by the Water", paragraphs: words(8, "Alpha") },
    { title: "Afternoons", paragraphs: words(2, "Bravo") },
    { title: "Evenings, and What Came After the Long Rain", paragraphs: words(2, "Charlie") },
  ] },
  { id: "c_one", title: "A short paste", chapters: [{ title: "Full text", paragraphs: words(3, "Delta") }] },
  { id: "c_quote", title: "On patience", meta: { kind: "quote", author: "Jean-Jacques Rousseau", year: "1762", source: "Emile" },
    chapters: [{ title: "Full text", paragraphs: ["Patience is bitter but its fruit is sweet."] }] },
];

async function open(viewport) {
  const ctx = await b.newContext({ viewport, serviceWorkers: "block" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => pageErrors.push(String(e).slice(0, 180)));
  await page.goto(B + "/license/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed")); });
  await seedTexts(page, TEXTS);
  return page;
}
async function load(page, url) {
  await page.goto(B + url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".tt-char", { timeout: 20000 });
  await page.waitForSelector("#tt-book-header .tt-textbar, #tt-attribution, #tt-lesson-header", { timeout: 10000 }).catch(() => {});
}
const read = (page) => page.evaluate(() => {
  const txt = (s) => { const n = document.querySelector(s); return n ? n.textContent.replace(/\s+/g, " ").trim() : null; };
  const back = document.getElementById("tt-back-link");
  const bar = document.querySelector("#tt-book-header .tt-textbar");
  return {
    headers: ["tt-book-header", "tt-custom-header", "tt-attribution", "tt-lesson-header", "tt-challenge-header"].filter((i) => document.getElementById(i)),
    back: back && !back.hidden ? back.textContent.trim() : null,
    backHref: back ? back.getAttribute("href") : null,
    title: txt("#tt-book-header h2"),
    chapter: txt("#tt-chapmenu-btn"),
    hasMenu: !!document.getElementById("tt-chapmenu-list"),
    bar: bar ? { now: bar.getAttribute("aria-valuenow"), role: bar.getAttribute("role"), label: bar.getAttribute("aria-label"), width: bar.firstElementChild.style.width, text: bar.getAttribute("aria-valuetext") } : null,
    caption: txt("#tt-caption"),
    mine: !!(document.getElementById("tt-book-header") && document.getElementById("tt-book-header").hasAttribute("data-mine")),
    everything: document.body.innerText.replace(/\s+/g, " "),
  };
});

// ---- A. by page, at 1440
{
  const page = await open({ width: 1440, height: 900 });
  await load(page, "/practice/?book=custom%3Ac_multi&ch=0&page=1");
  const a = await read(page);
  chk(a.headers.join() === "tt-book-header", "one header, and it is the reader's", a.headers.join());
  chk(a.back === LONG && a.backHref === "/texts/text/#c_multi", "the title is the way back, a link to the text's page", JSON.stringify([a.back, a.backHref]));
  chk(a.chapter === "Chapter 1/3", "the chapter is a pop-up button, Chapter 1/3", JSON.stringify(a.chapter));
  chk(a.title === "Mornings by the Water", "the chapter's name is the heading", JSON.stringify(a.title));
  chk(!!a.bar && a.bar.role === "progressbar" && a.bar.now === "0" && a.bar.label === `Progress in ${LONG}`, "a progress bar for the whole text, at 0 with nothing typed", JSON.stringify(a.bar));
  chk(a.caption === "Page 2/2", "under the text: Page 2/2 (a chapter of eight paragraphs is two pages)", JSON.stringify(a.caption));
  chk(!/egment|Back to your texts|Back to /.test(a.everything), "nothing of the old header: no segment, no Back to", "");

  // C. the contents
  await page.click("#tt-chapmenu-btn");
  await page.waitForSelector("#tt-chapmenu-list:not([hidden])");
  const rows = await page.$$eval("#tt-chapmenu-list a", (as) => as.map((x) => ({ t: x.textContent.replace(/\s+/g, " ").trim(), href: x.getAttribute("href"), cur: x.getAttribute("aria-current"), role: x.getAttribute("role") })));
  chk(rows.length === 3 && rows.every((r) => r.role === "menuitem"), "the contents lists the three chapters as menu items", JSON.stringify(rows.map((r) => r.t)));
  chk(rows[0].t.startsWith("1") && rows[0].t.includes("Mornings by the Water") && rows[2].t.includes("Evenings, and What Came After the Long Rain"), "each row is its number and its title, whole", JSON.stringify(rows.map((r) => r.t)));
  chk(rows[0].cur === "true" && rows[1].cur === null, "the current chapter is marked", JSON.stringify(rows.map((r) => r.cur)));
  chk(rows[1].href === "/practice/?book=custom%3Ac_multi&ch=1&page=0", "a chapter opens in page mode", rows[1].href);
  chk(await page.$eval("#tt-chapmenu-btn", (e) => e.getAttribute("aria-expanded")) === "true", "the button says it is open");
  // D. keyboard
  const focus = () => page.evaluate(() => (document.activeElement.textContent || "").replace(/\s+/g, " ").trim());
  chk((await focus()).includes("Mornings"), "opening puts focus on the first row", await focus());
  await page.keyboard.press("ArrowDown");
  chk((await focus()).includes("Afternoons"), "ArrowDown moves to the next chapter", await focus());
  await page.keyboard.press("ArrowUp");
  chk((await focus()).includes("Mornings"), "ArrowUp moves back", await focus());
  await page.keyboard.press("Escape");
  const closed = await page.evaluate(() => ({ hidden: document.getElementById("tt-chapmenu-list").hidden, focus: document.activeElement.id }));
  chk(closed.hidden && closed.focus === "tt-chapmenu-btn", "Escape closes it and returns focus to the button", JSON.stringify(closed));
  await page.focus("#tt-chapmenu-btn");
  await page.keyboard.press("Enter");
  chk(!(await page.$eval("#tt-chapmenu-list", (e) => e.hidden)), "Enter opens it");
  await page.keyboard.press("Escape");
  await page.focus("#tt-chapmenu-btn");
  await page.keyboard.press("Space");
  chk(!(await page.$eval("#tt-chapmenu-list", (e) => e.hidden)), "Space opens it");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForURL(/ch=1/, { timeout: 10000 }).catch(() => {});
  await page.waitForSelector(".tt-char");
  chk(/ch=1&page=0/.test(page.url()), "choosing a chapter opens it, from its first page", page.url());
  chk((await typingTarget(page)).startsWith("Bravo"), "…and it is that chapter's words that are typed");
  await page.context().close();
}

// ---- B and F. by part, and the bar following the typing, at 390
{
  const page = await open({ width: 390, height: 800 });
  await load(page, "/practice/?book=custom%3Ac_multi&ch=0&p=p3");
  let h = await read(page);
  chk(h.caption === "Part 4/12", "by part: the part's number in the whole text, Part 4/12", JSON.stringify(h.caption));
  chk(h.chapter === "Chapter 1/3" && h.back === LONG && !!h.bar, "by part: the same header as by page", JSON.stringify([h.chapter, h.bar && h.bar.now]));
  await load(page, "/practice/?book=custom%3Ac_multi&ch=1&p=p1");
  h = await read(page);
  chk(h.caption === "Part 10/12" && h.chapter === "Chapter 2/3" && h.title === "Afternoons", "a part of the second chapter counts on from the first (8 + 2)", JSON.stringify([h.caption, h.chapter, h.title]));
  // F. type part 10: 1 of 12 typed is 8 percent
  await typeAll(page);
  await page.waitForSelector("#tt-next-page", { timeout: 10000 });
  h = await read(page);
  chk(h.bar && h.bar.now === "8" && h.bar.width === "8%" && h.bar.text === "8% typed", "the bar moves when a part is typed: 1 of 12 is 8%", JSON.stringify(h.bar));
  await load(page, "/practice/?book=custom%3Ac_multi&ch=0&page=0");
  h = await read(page);
  chk(h.bar && h.bar.now === "8", "…and it is the same on the next page", JSON.stringify(h.bar));

  // H. at 390: the menu is inside the page, nothing is cut
  await page.click("#tt-chapmenu-btn");
  await page.waitForSelector("#tt-chapmenu-list:not([hidden])");
  const box = await page.evaluate(() => {
    const m = document.getElementById("tt-chapmenu-list").getBoundingClientRect();
    const rows = [...document.querySelectorAll("#tt-chapmenu-list .more-menu__label")].map((e) => ({ over: e.scrollWidth > e.clientWidth + 1, ell: getComputedStyle(e).textOverflow, h: e.getBoundingClientRect().height }));
    return { l: m.left, r: m.right, w: innerWidth, rows };
  });
  chk(box.l >= 0 && box.r <= box.w + 0.5, "the contents sits inside the page at 390 px", JSON.stringify([box.l, box.r, box.w]));
  chk(box.rows.every((r) => !r.over && r.ell !== "ellipsis"), "no chapter name is cut off in the contents", JSON.stringify(box.rows));
  await page.keyboard.press("Escape");
  const cut = await page.evaluate(() => {
    const out = [];
    for (const sel of ["#tt-back-link", "#tt-back-link .tt-back-link__label", "#tt-book-header h2", "#tt-chapmenu-btn", "#tt-caption"]) {
      const e = document.querySelector(sel);
      if (!e) { out.push([sel, "missing"]); continue; }
      const cs = getComputedStyle(e);
      if (cs.textOverflow === "ellipsis" || (e.scrollWidth > e.clientWidth + 1 && cs.overflow !== "visible")) out.push([sel, cs.textOverflow, cs.overflow, e.scrollWidth, e.clientWidth]);
    }
    return { out, scroll: document.documentElement.scrollWidth, w: innerWidth };
  });
  chk(cut.out.length === 0, "title, chapter and caption: no ellipsis and no clipping at 390 px", JSON.stringify(cut.out));
  chk(cut.scroll <= cut.w, "the page does not scroll sideways at 390 px", JSON.stringify([cut.scroll, cut.w]));
  const wrapped = await page.evaluate(() => {
    const l = document.querySelector("#tt-back-link .tt-back-link__label");
    return l ? Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight || 20)) : 0;
  });
  chk(wrapped >= 2, "a long title wraps onto more lines, and is all there", `${wrapped} lines`);
  chk((await page.textContent("#tt-back-link")).trim() === LONG, "…every word of it", "");
  await page.context().close();
}

// ---- E. one chapter
{
  const page = await open({ width: 1440, height: 900 });
  await load(page, "/practice/?book=custom%3Ac_one&ch=0&page=0");
  const o = await read(page);
  chk(o.chapter === null && !o.hasMenu, "a text of one chapter has no chapter button", JSON.stringify(o.chapter));
  chk(!!o.bar && o.bar.now === "0" && o.back === "A short paste", "…and has the bar and the title", JSON.stringify([o.bar && o.bar.now, o.back]));
  chk(o.caption === "Page 1/1", "…and the page line", JSON.stringify(o.caption));
  await load(page, "/practice/?book=custom%3Ac_one&ch=0&p=p2");
  chk((await read(page)).caption === "Part 3/3", "by part: Part 3/3");

  // G. a quote kept as a text, a library book
  await page.goto(B + "/practice/?mode=custom&custom=c_quote", { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".tt-char");
  const q = await read(page);
  chk(q.headers.join() === "tt-attribution" && !q.mine && !q.chapter && !q.bar, "a quote kept as a text keeps its attribution header, and gains no chapter or bar", JSON.stringify(q.headers));
  chk(/Rousseau/.test(q.everything), "…and its author");
  await page.goto(B + "/practice/?book=alice-in-wonderland&ch=0&page=0", { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".tt-char", { timeout: 30000 });
  await page.waitForTimeout(800);
  const lib = await read(page);
  chk(lib.headers.join() === "tt-book-header" && !lib.mine && !lib.bar && !lib.chapter, "a library book keeps its header: no bar, no chapter button", JSON.stringify([lib.headers, lib.mine, !!lib.bar]));
  chk(/^Back to /.test(lib.back || ""), "…and its way back, ‘Back to’ the book", JSON.stringify(lib.back));
  await page.context().close();
}

// ---- H at 1440: the long title fits on its line or wraps whole
{
  const page = await open({ width: 1440, height: 900 });
  await load(page, "/practice/?book=custom%3Ac_multi&ch=2&page=0");
  const h = await read(page);
  chk(h.back === LONG && h.title === "Evenings, and What Came After the Long Rain" && h.chapter === "Chapter 3/3", "at 1440 px the header reads in full", JSON.stringify([h.chapter, h.title]));
  const cut = await page.evaluate(() => ["#tt-back-link .tt-back-link__label", "#tt-book-header h2", "#tt-chapmenu-btn", "#tt-caption"].filter((s) => { const e = document.querySelector(s); const cs = getComputedStyle(e); return cs.textOverflow === "ellipsis" || (e.scrollWidth > e.clientWidth + 1 && cs.overflow !== "visible"); }));
  chk(cut.length === 0, "…and nothing is cut", JSON.stringify(cut));
  await page.context().close();
}

chk(pageErrors.length === 0, "no uncaught page errors", pageErrors.slice(0, 3).join(" ; "));
await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
