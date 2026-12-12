#!/usr/bin/env node
/* A saved text is a row on /texts/ (release 482; it was a card on
   /custom/, and this gate began with one screenshot of it: an imported
   PDF on a phone, and four things wrong with the card showing it).

   What the screenshot taught still holds, now for rows: a size is one
   token and one line; a title is the raw filename and must wrap, never
   be cut; the text-level actions are not mixed with the ways to read;
   a long unbreakable name must not push the row off the page.

   The gate measures; it does not assert markup. WHAT IS ASSERTED:

     A. At 390 and 1440 px, for every row: the title wraps and is not cut
        (nothing reaches past the row or the screen, no ellipsis); the
        size is one line; the fact, the one primary button and More sit
        on the title's row or wrap under it as one group; there is
        exactly one primary button; the list is one column; the page
        does not scroll sideways.
     B. The More menu, at both widths: it opens under its button inside
        the page, nothing clips it, its rows are menu items in the
        order the plan gives, it opens and closes from the keyboard
        (Enter, the arrows, Home and End, Escape and focus back on
        More), closes on a press outside and on choosing, and only one
        is open at a time.
     C. Opening a picker under a row does not change the row's width.
        The chapter picker's rows, at 390 px, are left-aligned: the
        number, then the title, and the pages and percent typed to the
        right of the title or under it, never centered.
     D. Delete, from More, with the confirmation.
     E. Rename, driven by the keyboard only, from More.
     F. Default titles at import: the function, the call sites, and
        real imports through the real box on /texts/add/.
     G. The chapters-unavailable hint, and its chapter picker, remain.
     H. Where you left off: the text typed most recently, with a
        Continue that goes to the text's one place; a text without a
        time counts after those with one; nothing typed, nothing shown;
        the chapter for a text of several, the part for a text of one.
     I. Texts and Word lists: one view at a time, the address says
        which, choosing one writes it without a history step, and the
        older anchors open Word lists.
     J. /texts/add/ holds the form; saving there puts the text on
        /texts/; one line of controls (Add, Export all) at 390 px.

   Section F's EPUB uses fflate, which the site serves itself since 31
   October 2026, so it needs no network.

   Serves _site itself on a port derived from this task id, and refuses
   to run until the server has proved it is THIS project answering. A
   200 from a sibling worker's build is not evidence.

   Usage:
     OG_SKIP=1 npm run build     # not optional: this reads _site
     npm run custom-card
*/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";
import { openTexts, openAdd, addText, openMore, pressItem, clearTexts, seedTexts } from "./lib/texts-pages.mjs";

const TASK = "custom-card";
const PORT = Number(process.env.PORT)
  || 8100 + ([...TASK].reduce((a, c) => a + c.charCodeAt(0), 0) % 600);
const ROOT = resolve("_site");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
const eq = (got, want, name) =>
  chk(got === want, name, got === want ? "" : `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
/* Two measurements agree when they agree to within half a device
   pixel. Sub-pixel layout means "the same left edge" is never an
   exact float match, and rounding to integers would let a genuine
   one-pixel misalignment through. */
const near = (a, b, name, tol = 0.5) =>
  chk(Math.abs(a - b) <= tol, name, Math.abs(a - b) <= tol ? "" : `${a} vs ${b}`);

process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection — ${err && err.message ? err.message : err}`);
  console.log("\nRUN ABORTED — the counts below are partial.");
  process.exit(1);
});

// ---------------------------------------------------------------- server
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon", ".xml": "application/xml; charset=utf-8",
};

try {
  await stat(join(ROOT, "texts", "index.html"));
  await stat(join(ROOT, "texts", "add", "index.html"));
} catch {
  console.log("  FAIL  _site is not built — run `OG_SKIP=1 npm run build` first");
  process.exit(1);
}

const server = createServer(async (req, res) => {
  try {
    const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = join(ROOT, normalize(p).replace(/^(\.\.[/\\])+/, ""));
    try {
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    } catch {
      if (!extname(file)) file += ".html";
    }
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("not found");
  }
});
await new Promise((ok, no) => {
  server.on("error", no);
  server.listen(PORT, "127.0.0.1", ok);
}).catch((e) => {
  console.log(`  FAIL  could not bind 127.0.0.1:${PORT} — ${e.code || e.message}`);
  console.log("\nRUN ABORTED — refusing to share a port with something else.");
  process.exit(1);
});
const B = `http://127.0.0.1:${PORT}`;

const probe = await fetch(B + "/texts/").then((r) => r.text()).catch(() => "");
const probeAdd = await fetch(B + "/texts/add/").then((r) => r.text()).catch(() => "");
const isThisProject = /<title>[^<]*GuerillaType[^<]*<\/title>/.test(probe)
  && /id=["']?saved-list["'\s>]/.test(probe)
  && /id=["']?uploader-file["'\s>]/.test(probeAdd);
chk(isThisProject, `server on ${PORT} is this project's /texts/ and /texts/add/`,
  isThisProject ? "" : `got ${probe.length} bytes`);
if (!isThisProject) {
  console.log("\nRUN ABORTED — refusing to test something that is not this build.");
  server.close();
  process.exit(1);
}


// ---------------------------------------------------------------- browser
const browser = await chromium.launch();
const pageErrors = [];
const page = await browser.newPage({ viewport: { width: 430, height: 940 }, serviceWorkers: "block" });
page.on("pageerror", (e) => pageErrors.push(String(e).slice(0, 200)));

async function need(selector, why, timeout = 30000) {
  const el = await page.waitForSelector(selector, { timeout }).catch(() => null);
  if (el) return el;
  chk(false, why, `never saw ${selector}`);
  console.log("\nRUN ABORTED — the counts below are partial.");
  await browser.close().catch(() => {});
  server.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(1);
}

/* An empty /texts/ with the bundled sample dismissed, so "the first
   row" below is always the one this gate put there. */
async function freshTextsPage() {
  await page.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await clearTexts(page);
  await page.reload({ waitUntil: "domcontentloaded" });
  await need(".saved-item, .stats-empty", "/texts/ finished booting");
}

/* Put index records on the page without an import. Layout sections
   want rows with exact, reproducible numbers -- the ones from the
   screenshot -- and an import cannot produce 141,107 words on demand. */
async function seedRecords(records) {
  await page.evaluate(async (recs) => {
    localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    localStorage.setItem("tt:custom-texts", JSON.stringify(recs));
  }, records);
  await page.reload({ waitUntil: "domcontentloaded" });
  await need(".saved-item", "the seeded records rendered rows");
}

/* Texts as they are kept since release 483: a text has one place, the
   reader's marks in the profile (bookProgress["custom:<id>"]). `bare`
   are records with no words behind them, for layout, whose percent is
   told from the chapter the place is in; `bodies` are real texts (their
   chapters in the database); `marks` is { id: { typed: ["0:p0", …],
   lastChapter, at } }. */
async function seedAll({ bodies = [], bare = [], marks = {} }) {
  await seedTexts(page, bodies);
  await page.evaluate(async ({ bare, marks }) => {
    localStorage.setItem("tt:custom-sample", JSON.stringify("dismissed"));
    const key = "tt:custom-texts";
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    for (const r of bare) list.push({ v: 2, ...r });
    localStorage.setItem(key, JSON.stringify(list));
    const { updateActive } = await import("/assets/js/profiles.js");
    updateActive((p) => {
      p.bookProgress = p.bookProgress || {};
      for (const [id, m] of Object.entries(marks)) {
        const at = m.at || "2026-12-10T09:00:00.000Z";
        p.bookProgress["custom:" + id] = { typed: Object.fromEntries((m.typed || []).map((k) => [k, { wpm: 40, acc: 99, at }])), lastChapter: m.lastChapter || 0, lastPage: 0, lastParagraphId: null };
      }
      return p;
    });
  }, { bare, marks });
  await page.reload({ waitUntil: "domcontentloaded" });
  await need(".saved-item", "the seeded texts rendered rows");
}
const chapters3 = (word) => [0, 1, 2].map((i) => ({ title: `Chapter ${i + 1}`, paragraphs: paras(word, 2) }));

/* Import through the real box and the real save button, on /texts/add/,
   and read the record back. Leaves the page on /texts/add/. */
async function importFile(name, mimeType, buffer) {
  const id = await addText(page, B, { file: { name, mimeType, buffer } });
  return page.evaluate((tid) => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").find((x) => x.id === tid), id);
}
async function importPaste(title, text) {
  const id = await addText(page, B, { title, text });
  return page.evaluate((tid) => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").find((x) => x.id === tid), id);
}
const records = () => page.evaluate(() => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]"));

const ODY = {
  id: "c_ody",
  title: "The-Odyssey-Homer-Full-text-pdf",
  createdAt: "2026-09-16T09:00:00.000Z",
  bytes: 846643,          // "826.8 KB" in the screenshot
  words: 141107,
  segCount: 2010,
  chapCount: 21,
  typedAt: "2026-12-10T09:00:00.000Z",
  meta: null,
};
/* Typed up to the sixth of twenty-one chapters: 5 of 21 chapters is 23%. */
const ODY_MARKS = { c_ody: { typed: ["5:p0"], lastChapter: 5 } };
const NASTY = "TheOdysseyHomerFullTextUnabridgedTranslatedCompleteEditionScannedCopy";
const paras = (word, n) =>
  Array.from({ length: n }, (_, i) => `${word} paragraph ${i + 1} of this chapter, written plainly.`);
const BOOK = [
  "CHAPTER I. THE ARRIVAL", "", paras("Alpha", 7).join("\n\n"), "",
  "CHAPTER II. THE VERY LONG DEPARTURE FROM THE HARBOR OF A CITY WITH A NAME NOBODY CAN SAY", "", paras("Bravo", 7).join("\n\n"), "",
  "CHAPTER III. END", "", paras("Charlie", 7).join("\n\n"), "",
].join("\n");

/* The rows, measured in the page. Every number is a rect or a computed
   style; no markup is read except the class names the page is built
   with. */
const measureRows = () => page.evaluate(() => {
  const vw = document.documentElement.clientWidth;
  const lines = (el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    return [...r.getClientRects()].filter((x) => x.width > 0.5 && x.height > 0.5);
  };
  const rows = [...document.querySelectorAll("#saved-list .saved-item")].map((row) => {
    const rb = row.getBoundingClientRect();
    const title = row.querySelector(".saved-item__title");
    const size = row.querySelector(".saved-item__size");
    const fact = row.querySelector(".saved-item__fact");
    const go = row.querySelector(".saved-item__go");
    const more = row.querySelector(".saved-item__morebtn");
    const tb = title.getBoundingClientRect();
    const mid = (el) => { const b = el.getBoundingClientRect(); return b.top + b.height / 2; };
    const side = [fact, go, more].filter(Boolean);
    const sideTop = Math.min(...side.map((e) => e.getBoundingClientRect().top));
    const sideMids = side.map(mid);
    const spill = [];
    const cs = getComputedStyle(row);
    const content = { left: rb.left + parseFloat(cs.paddingLeft), right: rb.right - parseFloat(cs.paddingRight) };
    for (const el of row.querySelectorAll("*")) {
      if (el.closest("[hidden]")) continue;
      const b = el.getBoundingClientRect();
      if (b.width < 0.5 && b.height < 0.5) continue;
      if (getComputedStyle(el).position === "fixed") continue;
      if (b.right > rb.right + 0.5 || b.left < rb.left - 0.5) spill.push(`${el.className || el.tagName}`);
    }
    return {
      id: row.id.replace(/^text-/, ""),
      left: rb.left, right: rb.right, top: rb.top, bottom: rb.bottom, width: rb.width,
      title: {
        text: title.textContent.trim(),
        lines: lines(title).length,
        widest: lines(title).reduce((m, x) => Math.max(m, x.right), 0),
        scrollW: title.scrollWidth, clientW: title.clientWidth,
        overflow: getComputedStyle(title).textOverflow,
        top: tb.top, bottom: tb.bottom,
        wrap: getComputedStyle(title).overflowWrap,
      },
      size: size ? { text: size.textContent.trim(), lines: lines(size).length, ws: getComputedStyle(size).whiteSpace, ellipsis: getComputedStyle(size).textOverflow } : null,
      side: {
        sameLine: Math.max(...sideMids) - Math.min(...sideMids) <= 2,
        onTitleRow: sideTop < tb.bottom - 1,
        underTitle: sideTop >= tb.bottom - 1,
        right: Math.max(...side.map((e) => e.getBoundingClientRect().right)),
        count: side.length,
      },
      factText: fact ? fact.textContent.replace(/\s+/g, " ").trim() : null,
      factKind: fact ? fact.dataset.fact : null,
      factHasIcon: !!(fact && fact.querySelector("svg")),
      go: go ? go.textContent.trim() : null,
      goHref: go ? go.getAttribute("href") : null,
      primaries: [...row.querySelectorAll(".btn--primary")].filter((e) => e.getClientRects().length).length,
      spill,
      content,
    };
  });
  return { vw, doc: { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }, rows };
});

// ══════════════════════════════════ A. the rows, at phone and desktop width
for (const width of [390, 1440]) {
  console.log(`\n## A. ${width} px: the rows`);
  await page.setViewportSize({ width, height: 940 });
  await freshTextsPage();
  await seedAll({
    bare: [ODY],
    bodies: [
      { id: "c_nasty", title: NASTY, createdAt: "2026-09-17T09:00:00.000Z", bytes: 12345, words: 2100, chapters: [{ title: "Full text", paragraphs: paras("Echo", 4) }] },
      { id: "c_part", title: "Second one", createdAt: "2026-09-18T09:00:00.000Z", bytes: 12345, words: 1204, forLesson: true, typedAt: "2026-12-09T09:00:00.000Z", chapters: chapters3("Foxtrot") },
      { id: "c_done", title: "Finished one", createdAt: "2026-09-19T09:00:00.000Z", bytes: 5000, words: 800, typedAt: "2026-12-08T09:00:00.000Z", chapters: [{ title: "Full text", paragraphs: paras("Golf", 3) }] },
    ],
    marks: { ...ODY_MARKS, c_part: { typed: ["0:p0"], at: "2026-12-09T09:00:00.000Z" }, c_done: { typed: ["0:p0", "0:p1", "0:p2"], at: "2026-12-08T09:00:00.000Z" } },
  });
  const m = await measureRows();
  const by = Object.fromEntries(m.rows.map((r) => [r.id, r]));
  eq(m.rows.length, 4, `A. four texts, four rows`);
  chk(m.doc.sw <= m.doc.cw + 0.5, "A. the page does not scroll sideways", `${m.doc.sw} vs ${m.doc.cw}`);
  chk(m.rows.every((r, i) => i === 0 || (Math.abs(r.left - m.rows[0].left) < 0.5 && Math.abs(r.width - m.rows[0].width) < 0.5 && r.top >= m.rows[i - 1].bottom - 0.5)),
    "A. the list is one column: the rows share a left edge and a width, one under the next",
    JSON.stringify(m.rows.map((r) => [Math.round(r.left), Math.round(r.width), Math.round(r.top)])));
  chk(m.rows.every((r) => r.right <= m.vw + 0.5), "A. …and none reaches off the right edge", JSON.stringify(m.rows.map((r) => Math.round(r.right))));
  for (const r of m.rows) {
    const who = `${r.title.text.slice(0, 20)}…`;
    eq(r.spill.length, 0, `A. ${who} nothing in the row reaches past the row's own edge`);
    chk(r.title.widest <= r.content.right + 0.5, `A. ${who} no line of the title runs past the row's padding`, `${Math.round(r.title.widest)} vs ${Math.round(r.content.right)}`);
    chk(r.title.scrollW <= r.title.clientW + 1, `A. ${who} the title is not cut (nothing hidden beyond its box)`, `${r.title.scrollW} vs ${r.title.clientW}`);
    chk(r.title.overflow !== "ellipsis", `A. ${who} …and has no ellipsis`, r.title.overflow);
    chk(r.size && r.size.lines <= 1 && r.size.ws === "nowrap" && r.size.ellipsis !== "ellipsis", `A. ${who} the size is one line, told not to wrap`, JSON.stringify(r.size));
    eq(r.primaries, 1, `A. ${who} exactly one primary button`);
    eq(r.side.count, 3, `A. ${who} a fact, a button and More`);
    chk(r.side.sameLine, `A. ${who} the fact, the button and More sit on one line together`);
    chk(r.side.onTitleRow || r.side.underTitle, `A. ${who} …on the title's row, or wrapped whole under it`);
    chk(r.side.right <= r.content.right + 0.5, `A. ${who} …and inside the row's padding`);
  }
  chk(by.c_nasty.title.lines >= 2 || width >= 1000, "A. the unbreakable title wraps onto more than one line at 390 px", `${by.c_nasty.title.lines} line boxes`);
  eq(by.c_ody.size.text, "141,107 words", "A. the size is in words");
  chk(by.c_ody.title.lines >= 1, "A. a filename title is shown whole", by.c_ody.title.text);
  eq(by.c_ody.factText, "23% typed", "A. a text part way through says its percent (the reader's place, in the sixth of 21 chapters)");
  eq(by.c_ody.factKind, "percent", "A. …as the percent fact");
  eq(by.c_ody.go, "Continue", "A. …with Continue");
  eq(by.c_ody.goHref, "/practice/?book=custom%3Ac_ody", "A. …which goes on at the text's one place, in the reader");
  eq(by.c_nasty.factText, "New", "A. a text with nothing typed says New");
  eq(by.c_nasty.go, "Type", "A. …with Type");
  eq(by.c_nasty.goHref, "/practice/?book=custom%3Ac_nasty&ch=0&page=0", "A. …which starts it from the first page");
  eq(by.c_done.factKind, "done", "A. a text typed to its end shows the finished fact");
  chk(by.c_done.factHasIcon && /Finished/.test(by.c_done.factText) && !/%/.test(by.c_done.factText), "A. …a check icon with the hidden word Finished", by.c_done.factText);
  const tags = await page.evaluate(() => [...document.querySelectorAll("#text-c_part .saved-item__tags > *")].map((e) => e.textContent.trim()));
  eq(tags.join("|"), "1,204 words|· 3 chapters|Saved as lesson", "A. under the title: words, then chapters, then the badges");
  const noChap = await page.evaluate(() => document.querySelector("#text-c_nasty .saved-item__chapmeta").textContent.trim());
  eq(noChap, "", "A. a text of one chapter does not say so");
  const gone = await page.evaluate(() => /Saved \w{3}|\d+ (segments?|parts?)\b|to type/.test(document.querySelector("#saved-list").textContent));
  chk(!gone, "A. the row no longer carries the saved date, a count of parts or the time to type");
}

// ══════════════════════════════════ B. the More menu
const ITEMS_TYPED = ["Start over", "Choose chapter", "Choose part", "Word test", "Save as lesson", "Rename", "Export", "Delete"];
const ACTIONS = { "Start over": "start-over", "Choose part": "segments", "Choose chapter": "chapters", "Word test": "play", "Save as lesson": "pin", "Rename": "rename", "Export": "export", "Delete": "delete" };
for (const width of [390, 1440]) {
  console.log(`\n## B. ${width} px: the More menu`);
  await page.setViewportSize({ width, height: 700 });
  await freshTextsPage();
  await seedAll({
    bare: [ODY, { id: "c_new", title: "Never typed", createdAt: "2026-09-17T09:00:00.000Z", bytes: 12345, words: 2100, segCount: 4, chapCount: 1, meta: null }],
    marks: ODY_MARKS,
  });
  const btn = await page.evaluate(() => {
    const b = document.querySelector("#more-c_ody");
    return { label: b.getAttribute("aria-label"), haspopup: b.getAttribute("aria-haspopup"), expanded: b.getAttribute("aria-expanded"), icon: !!b.querySelector("svg"), text: b.textContent.trim(), w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height };
  });
  eq(btn.label, "More for The-Odyssey-Homer-Full-text-pdf", "B. More is named for its text");
  eq(btn.haspopup, "menu", "B. …and says it opens a menu");
  eq(btn.expanded, "false", "B. …closed");
  chk(btn.icon && btn.text === "", "B. …drawn as an icon, with no words");
  chk(btn.w >= 43.5 && btn.h >= 43.5, "B. …a 44 px target", `${btn.w}x${btn.h}`);

  await page.click("#more-c_ody");
  /* On a phone the menu rises from the bottom; measure it once it has stopped. */
  await page.waitForTimeout(450);
  const open = await page.evaluate(() => {
    const m = document.querySelector("#menu-c_ody");
    const b = m.getBoundingClientRect();
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const hit = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && m.contains(e); };
    return {
      hidden: m.hidden, role: m.getAttribute("role"),
      rect: { l: b.left, r: b.right, t: b.top, b: b.bottom }, vw, vh,
      corners: [hit(b.left + 3, b.top + 3), hit(b.right - 3, b.top + 3), hit(b.left + 3, b.bottom - 3), hit(b.right - 3, b.bottom - 3)],
      labels: [...m.querySelectorAll('[role="menuitem"]')].map((e) => e.querySelector(".more-menu__label") ? e.querySelector(".more-menu__label").textContent.trim() : e.textContent.trim()),
      actions: Object.fromEntries([...m.querySelectorAll("[data-action]")].map((e) => [e.dataset.action, e.tagName])),
      allItems: m.querySelectorAll(".more-menu__item").length,
      focus: document.activeElement && document.activeElement.closest("#menu-c_ody") ? document.activeElement.textContent.trim() : null,
      expanded: document.querySelector("#more-c_ody").getAttribute("aria-expanded"),
      docSw: document.documentElement.scrollWidth,
    };
  });
  eq(open.hidden, false, "B. a press on More opens the menu");
  eq(open.role, "menu", "B. …which is a menu");
  eq(open.expanded, "true", "B. …and More says it is open");
  chk(open.rect.l >= -0.5 && open.rect.r <= open.vw + 0.5 && open.rect.t >= -0.5 && open.rect.b <= open.vh + 0.5,
    "B. it sits inside the page, whole", JSON.stringify(open.rect) + ` in ${open.vw}x${open.vh}`);
  chk(open.corners.every(Boolean), "B. nothing clips or covers it: each corner is the menu's own", JSON.stringify(open.corners));
  chk(open.docSw <= open.vw + 0.5, "B. …and the page does not scroll sideways for it");
  eq(open.labels.join("|"), ITEMS_TYPED.join("|"), "B. the rows are Start over, the two pickers, Word test, then Save as lesson, Rename, Export and Delete, in that order");
  eq(open.allItems, open.labels.length, "B. …and every row is a menu item");
  chk(Object.entries(ACTIONS).every(([label, a]) => open.actions[a] === "BUTTON"), "B. each keeps the data-action it has always had", JSON.stringify(open.actions));
  chk(!open.actions["chapter-start"] && !open.actions["chapter-resume"], "B. there is no Resume by chapter or Type by chapter: a text has one place", JSON.stringify(open.actions));
  chk(open.focus === "Start over", "B. focus is on the first row", String(open.focus));

  /* The keyboard. */
  const focusText = () => page.evaluate(() => (document.activeElement.querySelector && document.activeElement.querySelector(".more-menu__label") ? document.activeElement.querySelector(".more-menu__label").textContent : document.activeElement.textContent).trim());
  await page.keyboard.press("ArrowDown");
  eq(await focusText(), "Choose chapter", "B. ArrowDown moves to the next row");
  await page.keyboard.press("End");
  eq(await focusText(), "Delete", "B. End goes to the last");
  await page.keyboard.press("ArrowDown");
  eq(await focusText(), "Start over", "B. ArrowDown from the last wraps to the first");
  await page.keyboard.press("ArrowUp");
  eq(await focusText(), "Delete", "B. ArrowUp from the first wraps to the last");
  await page.keyboard.press("Home");
  eq(await focusText(), "Start over", "B. Home goes to the first");
  await page.keyboard.press("Escape");
  const esc = await page.evaluate(() => ({ hidden: document.querySelector("#menu-c_ody").hidden, focus: document.activeElement.id, expanded: document.querySelector("#more-c_ody").getAttribute("aria-expanded") }));
  chk(esc.hidden && esc.expanded === "false", "B. Escape closes it");
  eq(esc.focus, "more-c_ody", "B. …and puts focus back on More");
  await page.keyboard.press("Enter");
  chk(await page.evaluate(() => !document.querySelector("#menu-c_ody").hidden && !!document.activeElement.closest("#menu-c_ody")), "B. Enter on More opens it and moves focus in");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Space");
  chk(await page.evaluate(() => !document.querySelector("#menu-c_ody").hidden), "B. Space on More opens it too");

  /* A press outside, and only one at a time. */
  await page.mouse.click(5, 130);   // the margin beside the title: nothing there
  chk(await page.evaluate(() => document.querySelector("#menu-c_ody").hidden), "B. a press outside closes it");
  await page.click("#more-c_ody");
  /* On a phone the open sheet covers the other rows, so the second More is
     pressed as a script presses it; what is tested is that one is open. */
  await page.dispatchEvent("#more-c_new", "click");
  chk(await page.evaluate(() => document.querySelector("#menu-c_ody").hidden && !document.querySelector("#menu-c_new").hidden), "B. opening another row's menu closes the first");
  const newItems = await page.evaluate(() => [...document.querySelectorAll("#menu-c_new .more-menu__item")].map((e) => e.textContent.trim()));
  chk(!newItems.includes("Start over") && newItems[0] === "Choose chapter", "B. a text with nothing typed has no Start over", newItems.join("|"));
  await page.keyboard.press("Escape");

  /* Choosing a row closes the menu and does the row's work. */
  await page.click("#more-c_new");
  await page.click('#menu-c_new [data-action="play"]');
  const chose = await page.evaluate(() => ({ hidden: document.querySelector("#menu-c_new").hidden, form: !document.querySelector("#play-c_new").hidden, focus: document.activeElement.id }));
  chk(chose.hidden && chose.form, "B. choosing Word test closes the menu and opens the form under the row");
  eq(chose.focus, "more-c_new", "B. …and focus is on More, not lost");
}

// ══════════════════════════════════ C. a picker does not change the row; the chapter list reads from the left
console.log("\n## C. Pickers open under the row; the chapter list is left-aligned");
for (const width of [390, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await freshTextsPage();
  const rec = await importPaste("A Borrowed Book", BOOK);
  await openTexts(page, B);
  const id = rec.id;
  const w0 = await page.evaluate((i) => document.querySelector(`#text-${i}`).getBoundingClientRect().width, id);
  await pressItem(page, id, "segments");
  await need(`#pick-${id} .seg-picker__item`, `C. ${width}: the segment picker opened`);
  const w1 = await page.evaluate((i) => document.querySelector(`#text-${i}`).getBoundingClientRect().width, id);
  near(w1, w0, `C. ${width}: opening the segment picker leaves the row as wide as it was`);
  const lay = await page.evaluate((i) => {
    const row = document.querySelector(`#text-${i}`).getBoundingClientRect();
    const p = document.querySelector(`#pick-${i}`).getBoundingClientRect();
    const main = document.querySelector(`#text-${i} .saved-item__main`).getBoundingClientRect();
    return { under: p.top >= main.bottom - 0.5, full: p.width >= row.width - 80, inside: p.right <= row.right + 0.5 };
  }, id);
  chk(lay.under && lay.inside, `C. ${width}: the picker is under the row's band, inside the row`, JSON.stringify(lay));
  await pressItem(page, id, "chapters");
  await need(`#chapters-${id} .seg-picker__item--chapter`, `C. ${width}: the chapter picker opened`);
  const w2 = await page.evaluate((i) => document.querySelector(`#text-${i}`).getBoundingClientRect().width, id);
  near(w2, w0, `C. ${width}: …and so does the chapter picker`);
  const rowsC = await page.evaluate((i) => {
    const out = [];
    for (const a of document.querySelectorAll(`#chapters-${i} .seg-picker__item--chapter`)) {
      const ab = a.getBoundingClientRect();
      const cs = getComputedStyle(a);
      const left = ab.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
      const n = a.querySelector(".seg-picker__n"), t = a.querySelector(".seg-picker__preview"), mt = a.querySelector(".seg-picker__meta");
      const nb = n.getBoundingClientRect(), tb = t.getBoundingClientRect(), mb = mt.getBoundingClientRect();
      const lines = (el) => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].filter((x) => x.width > 0.5).length; };
      out.push({
        text: t.textContent.trim().slice(0, 24),
        nOff: nb.left - left, tAfterN: tb.left - nb.right,
        align: [getComputedStyle(n).textAlign, getComputedStyle(t).textAlign, getComputedStyle(mt).textAlign, cs.textAlign],
        sameLine: Math.abs((mb.top + mb.height / 2) - (tb.top + tb.height / 2)) < Math.max(tb.height, mb.height) * 0.6 && mb.left >= tb.left,
        under: mb.top >= tb.bottom - 2,
        metaLeftOffTitle: mb.left - tb.left,
        metaRightInside: mb.right <= ab.right + 0.5,
        metaLines: lines(mt),
        metaText: mt.textContent.trim(),
      });
    }
    return out;
  }, id);
  eq(rowsC.length, 3, `C. ${width}: three chapters, three rows`);
  chk(rowsC.every((r) => r.nOff >= -0.5 && r.nOff < 12), `C. ${width}: each number sits at the left edge of its row`, JSON.stringify(rowsC.map((r) => Math.round(r.nOff))));
  chk(rowsC.every((r) => r.tAfterN >= 0 && r.tAfterN < 40), `C. ${width}: …with its title right after it`, JSON.stringify(rowsC.map((r) => Math.round(r.tAfterN))));
  chk(rowsC.every((r) => r.align.every((a) => a !== "center" && a !== "right")), `C. ${width}: nothing is centered or right-aligned`, JSON.stringify(rowsC[0].align));
  chk(rowsC.every((r) => r.sameLine || (r.under && Math.abs(r.metaLeftOffTitle) <= 2)), `C. ${width}: the pages and percent are beside the title, or under it from the title's own left edge`, JSON.stringify(rowsC.map((r) => ({ s: r.sameLine, u: r.under, d: Math.round(r.metaLeftOffTitle) }))));
  chk(rowsC.every((r) => r.metaRightInside && r.metaLines === 1), `C. ${width}: …and each is one line inside the row`);
  chk(rowsC.every((r) => /^\d+ pages? · \d+% typed$/.test(r.metaText)), `C. ${width}: they read "N pages · N% typed"`, rowsC[0].metaText);
  if (width === 390) {
    chk(rowsC.some((r) => r.under), "C. 390: a long title pushes its facts under it", JSON.stringify(rowsC.map((r) => r.under)));
    chk(rowsC.some((r) => r.sameLine), "C. 390: a short one keeps them beside it", JSON.stringify(rowsC.map((r) => r.sameLine)));
  }
}

// ══════════════════════════════════ D. delete, from More
console.log("\n## D. Delete, from More");
await page.setViewportSize({ width: 1100, height: 940 });
await freshTextsPage();
await seedAll({ bare: [ODY], marks: ODY_MARKS });
await pressItem(page, "c_ody", "delete");
await confirmOk(page).catch(() => {});
const goneEmpty = await page.waitForFunction(
  () => JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").length === 0,
  null, { timeout: 8000 }).then(() => true).catch(() => false);
chk(goneEmpty, "D. Delete still deletes: the menu row, the confirmation and the real deleteSaved path");
chk(await page.evaluate(() => !!document.querySelector(".stats-empty")), "D. …and the list says there are none");

// ══════════════════════════════════ E. rename, from the keyboard
console.log("\n## E. Rename, driven by the keyboard only");
await freshTextsPage();
const imported = await importFile("A-Borrowed-Book-txt.txt", "text/plain", Buffer.from(BOOK, "utf8"));
const RID = imported.id;
eq(imported.title, "A Borrowed Book", "E. the import is titled from its filename, so the rename below has something to change");
await openTexts(page, B);
/* Walk to a menu row with the arrows, as a person without a mouse would. */
async function keyToItem(id, action) {
  await page.focus(`#more-${id}`);
  await page.keyboard.press("Enter");
  for (let i = 0; i < 12; i++) {
    if (await page.evaluate((a) => document.activeElement.dataset.action === a, action)) return true;
    await page.keyboard.press("ArrowDown");
  }
  return false;
}
chk(await keyToItem(RID, "rename"), "E. Rename is reached from More with the arrow keys");
await page.keyboard.press("Enter");
await need(`#rename-${RID}:not([hidden])`, "E. Enter on Rename opens the field");
eq(await page.evaluate(() => document.activeElement.id), `rename-field-${RID}`, "E. …and focus moves into it, so a keyboard user can just type");
await page.keyboard.type("  Notes On A Borrowed Book  ");
await page.keyboard.press("Enter");
await page.waitForTimeout(250);
eq((await records())[0].title, "Notes On A Borrowed Book", "E. Enter saves the new title, trimmed");
eq((await page.textContent(".saved-item__title")).trim(), "Notes On A Borrowed Book", "E. …and the row says so without a reload");
const savedToast = ((await page.textContent("#toast")) || "").trim();
chk(/Renamed to "Notes On A Borrowed Book"/.test(savedToast), "E. …with a toast naming the new title", JSON.stringify(savedToast));
await page.reload({ waitUntil: "domcontentloaded" });
await need(".saved-item__title", "E. the list came back after a reload");
eq((await page.textContent(".saved-item__title")).trim(), "Notes On A Borrowed Book", "E. the new title survives a reload");
await page.goto(`${B}/practice/?mode=custom&custom=${encodeURIComponent(RID)}&seg=0`, { waitUntil: "domcontentloaded" });
await need("#tt-book-header .tt-textbar", "E. the old address went on to the reader, and the practice page painted its header");
eq((await page.textContent("#tt-back-link")).trim(), "Notes On A Borrowed Book", "E. the way back is the renamed title");
await page.goto(`${B}/practice/?book=custom:${encodeURIComponent(RID)}&ch=0&page=0`, { waitUntil: "domcontentloaded" });
await need("#tt-book-header", "E. the reader painted its header");
await page.waitForFunction(() => document.getElementById("tt-back-link") && document.getElementById("tt-back-link").textContent.trim() === "Notes On A Borrowed Book", null, { timeout: 8000 }).catch(() => {});
eq((await page.textContent("#tt-back-link")).trim(), "Notes On A Borrowed Book", "E. …in page mode too");

await openTexts(page, B);
chk(await keyToItem(RID, "rename"), "E. back on /texts/, Rename is reached again");
await page.keyboard.press("Enter");
await need(`#rename-${RID}:not([hidden])`, "E. the field opened again");
await page.keyboard.press("Control+a");
await page.keyboard.type("Something Else Entirely");
await page.keyboard.press("Escape");
await page.waitForTimeout(200);
const afterEsc = await page.evaluate(() => ({
  title: JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0].title,
  hidden: document.querySelector(".saved-item__rename").hidden,
  focus: document.activeElement.id,
}));
eq(afterEsc.title, "Notes On A Borrowed Book", "E. Escape throws the edit away");
eq(afterEsc.hidden, true, "E. …and closes the field");
eq(afterEsc.focus, `more-${RID}`, "E. …and gives focus back to More, which the menu row came from");
chk(await keyToItem(RID, "rename"), "E. Rename is reached a third time");
await page.keyboard.press("Enter");
await need(`#rename-${RID}:not([hidden])`, "E. the field opened a third time");
await page.fill(`#rename-field-${RID}`, "     ");
await page.keyboard.press("Enter");
await page.waitForTimeout(200);
const afterBlank = await page.evaluate(() => ({
  title: JSON.parse(localStorage.getItem("tt:custom-texts") || "[]")[0].title,
  toast: (document.getElementById("toast") || {}).textContent || "",
}));
eq(afterBlank.title, "Notes On A Borrowed Book", "E. a blank title is refused, not saved");
chk(/needs a title/i.test(afterBlank.toast), "E. …and the refusal is said out loud", JSON.stringify(afterBlank.toast.trim()));
await page.keyboard.press("Escape");

// ══════════════════════════════════ F. default titles at import
console.log("\n## F. What a file is called when nothing inside it says");
const MOD = pathToFileURL(join(ROOT, "assets", "js", "engine", "import-parsers.js")).href;
let cleanFilenameTitle = null;
try {
  ({ cleanFilenameTitle } = await import(MOD));
} catch (e) {
  chk(false, "F. the shipped module exports a filename-title helper", String(e).slice(0, 120));
}
chk(typeof cleanFilenameTitle === "function",
  "F. cleanFilenameTitle is exported from engine/import-parsers.js");
if (typeof cleanFilenameTitle === "function") {
  eq(cleanFilenameTitle("My-Book-pdf.pdf"), "My Book",
    "F. ‘My-Book-pdf.pdf’ → ‘My Book’");
  /* The trailing word is matched against what a document format is
     CALLED, not against this file's own extension. The first version
     of this fix compared the two, so a name that said "pdf" on a .txt
     kept it -- and that is the ordinary case, because the importer's
     own error message tells people with a scanned PDF to run OCR and
     upload the .txt. */
  eq(cleanFilenameTitle("My-Book-pdf.txt"), "My Book",
    "F. ‘My-Book-pdf.txt’ → ‘My Book’ — the stray word need not match the real extension");
  eq(cleanFilenameTitle("The-Odyssey-Homer-Full-text-pdf.pdf"), "The Odyssey Homer Full text",
    "F. the name from the screenshot loses its hyphens and its stray ‘pdf’");
  eq(cleanFilenameTitle("The-Odyssey-Homer-Full-text-pdf.txt"), "The Odyssey Homer Full text",
    "F. …and so does the OCR’d .txt of the same book");
  eq(cleanFilenameTitle("My-Book-epub.txt"), "My Book",
    "F. any of the format words goes, whatever the file really is");
  eq(cleanFilenameTitle("Already Titled.txt"), "Already Titled",
    "F. a name with spaces is left exactly as it was");
  eq(cleanFilenameTitle("How to read a PDF.pdf"), "How to read a PDF",
    "F. …including one whose LAST WORD is the format — there it is the subject");
  eq(cleanFilenameTitle("war_and_peace.epub"), "war and peace",
    "F. underscores are separators too");
  eq(cleanFilenameTitle("pdf.pdf"), "pdf",
    "F. a name that is nothing but its format keeps the one word it has");
  eq(cleanFilenameTitle("The-Odyssey.txt"), "The Odyssey",
    "F. nothing is lowercased or title-cased on the way through");
  eq(cleanFilenameTitle("Full-text.txt"), "Full text",
    "F. ‘text’ is not a document format — a word that merely looks like one survives");
  /* An article or a preposition before the format word means the
     filename is a SENTENCE and that word is what it is about. Round
     two dropped it anyway, so the hyphenated twin of the very name
     round two's own comment defended ("How to read a PDF.pdf")
     regressed to "How to read a". */
  eq(cleanFilenameTitle("Read-the-doc.txt"), "Read the doc",
    "F. ‘the’ before the format word keeps it — a sentence, not a filename");
  eq(cleanFilenameTitle("How-to-read-a-pdf.txt"), "How to read a pdf",
    "F. …and so does ‘a’ — the hyphenated twin of ‘How to read a PDF.pdf’");
  eq(cleanFilenameTitle("Intro-to-html.txt"), "Intro to html",
    "F. …and ‘to’");
  eq(cleanFilenameTitle("notes-of-a-doc.txt"), "notes of a doc",
    "F. …and a marker that is two words back does not count, only the one before");
  /* Written down because it is wrong and known to be wrong: nothing in
     a filename says whether "html" after "Learning" is the subject or
     the format, and a list of verbs would be guessing at grammar. */
  eq(cleanFilenameTitle("Learning-html.txt"), "Learning",
    "F. the accepted edge: no marker, so ‘Learning-html’ still loses its ‘html’");
  eq(cleanFilenameTitle("My-Book-pdf-txt.txt"), "My Book pdf",
    "F. exactly one trailing word goes, not a run of them");
}

/* Every filename fallback has to go through it, and "every" means
   every FILE. Round one of this fix swept engine/import-parsers.js,
   found nothing left, and reported the job done -- while a fourth
   fallback sat in pages/custom-boot.js writing the parser's title
   into #paste-title, with its own copy of the strip-the-extension
   rule. A sweep that only looks where the author was looking cannot
   find the one they missed, so this one names every file. */
/* The source, not _site: since 1 November 2026 the build minifies every
   script (scripts/minify-js.mjs), which renames the locals this sweep
   reads. */
const SWEEP = [
  ["engine/import-parsers.js", resolve("src", "assets", "js", "engine", "import-parsers.js")],
  ["pages/texts-add-boot.js", resolve("src", "assets", "js", "pages", "texts-add-boot.js")],
  ["pages/custom-boot.js", resolve("src", "assets", "js", "pages", "custom-boot.js")],
];
let wiredTotal = 0;
for (const [label, file] of SWEEP) {
  const src = await readFile(file, "utf8").catch(() => "");
  chk(src.length > 0, `F. could read ${label} to sweep it`);
  /* Any `<something>.name.replace(` — file.name, f.name, whatever the
     local is called. Naming the variable would let the next copy hide
     behind a rename. */
  const bare = (src.match(/\.name\.replace\(/g) || []).length;
  eq(bare, 0, `F. ${label}: no filename fallback still strips the extension by hand`);
  wiredTotal += (src.match(/cleanFilenameTitle\(/g) || []).length;
}
/* Three call sites and the declaration: titleOf(), the one guarantee
   every format's title now goes through (parseBytes and parseFile, for
   plain text, Markdown, Word, OpenDocument, RTF, web pages and PDF;
   November 2026), the EPUB with no usable <dc:title>, and
   the form's fallback (texts-add-boot.js). */
chk(wiredTotal >= 4, "F. every fallback in both files calls the helper", `${wiredTotal} calls`);

/* Real imports, through the real file input and the real save button.
   The names are the shapes the FIRST version of this fix got wrong: a
   .txt whose name still says "pdf". This section used to import
   "My-Book-txt.txt" -- the one shape where comparing the trailing word
   against the file's REAL extension happens to work -- so it could not
   tell the old rule from the new one and passed under both. */
const BODY = Buffer.from(paras("Gamma", 6).join("\n\n"), "utf8");
const IMPORTS = [
  ["My-Book-pdf.txt", "My Book",
    "F. a real .txt import named for a PDF is stored as ‘My Book’"],
  ["The-Odyssey-Homer-Full-text-pdf.txt", "The Odyssey Homer Full text",
    "F. …and the book from the screenshot, OCR’d to .txt, as ‘The Odyssey Homer Full text’"],
  ["Read-the-doc.txt", "Read the doc",
    "F. a real import of a hyphenated SENTENCE keeps its last word"],
  ["How-to-read-a-pdf.txt", "How to read a pdf",
    "F. …and so does the hyphenated twin of ‘How to read a PDF.pdf’"],
  ["Intro-to-html.txt", "Intro to html",
    "F. …and one whose marker is ‘to’"],
  ["Already Titled.txt", "Already Titled",
    "F. and ‘Already Titled.txt’ keeps its title untouched"],
];
for (const [name, want, why] of IMPORTS) {
  await freshTextsPage();
  const rec = await importFile(name, "text/plain", BODY);
  eq(rec.title, want, why);
}

/* ── a store-only ZIP writer, so an EPUB needs no dependency. Lifted
      from scripts/check-custom-chapters.mjs, which lifted it from
      check-import-extraction.mjs, which proved fflate reads what it
      writes. ──────────────────────────────────────────────────────── */
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function zipStore(entries) {
  const chunks = [], central = [];
  let offset = 0;
  for (const [name, text] of entries) {
    const nameBuf = Buffer.from(name, "utf8");
    const data = Buffer.from(text, "utf8");
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6); local.writeUInt16LE(0, 8);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    chunks.push(local, nameBuf, data);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(data.length, 20); cen.writeUInt32LE(data.length, 24);
    cen.writeUInt16LE(nameBuf.length, 28);
    cen.writeUInt32LE(offset, 42);
    central.push(cen, nameBuf);
    offset += local.length + nameBuf.length + data.length;
  }
  const cenBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cenBuf.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([Buffer.concat(chunks), cenBuf, end]);
}
/* An EPUB whose package supplies no usable title, so the only title it
   can possibly get is the one derived from its filename.

   Two ways a package does that and they are not the same code path:
   no <dc:title> element at all, and a <dc:title> that is there but
   holds nothing but whitespace. The second one matched the regex and
   trimmed to "", which the parser handed back as the title -- and the
   caller, having been given a blank, invented its own from the raw
   filename. */
function buildUntitledEpub(titleEl = "") {
  const doc = (ps) => `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>One</title></head>
<body>${ps.map((p) => `<p>${p}</p>`).join("\n")}</body></html>`;
  const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
${titleEl}<dc:identifier id="id">urn:uuid:untitled</dc:identifier>
</metadata>
<manifest><item id="ch1" href="ch1.xhtml" media-type="application/xhtml+xml"/></manifest>
<spine><itemref idref="ch1"/></spine>
</package>`;
  const container = `<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>`;
  return zipStore([
    ["mimetype", "application/epub+zip"],
    ["META-INF/container.xml", container],
    ["OEBPS/content.opf", opf],
    ["OEBPS/ch1.xhtml", doc(paras("Epsilon", 8))],
  ]);
}
await freshTextsPage();
const epubRec = await importFile("My-Book-epub.epub", "application/epub+zip", buildUntitledEpub());
eq(epubRec.title, "My Book",
  "F. an EPUB with no <dc:title> falls back through the same helper");

await freshTextsPage();
const epubBlank = await importFile("My-Book-epub.epub", "application/epub+zip",
  buildUntitledEpub("<dc:title>   </dc:title>\n"));
eq(epubBlank.title, "My Book",
  "F. …and so does one whose <dc:title> is there but holds only whitespace");

/* A title already on disk is a title someone may have chosen. The
   import-time cleanup must not reach back and rewrite it. */
await openTexts(page, B);
await seedRecords([{ ...ODY, id: "c_old", title: "An-Old-Record-pdf" }]);
eq((await page.textContent(".saved-item__title")).trim(), "An-Old-Record-pdf",
  "F. a title already stored is left exactly as it is");


// ══════════════════════════════════ G. the chapters-unavailable hint
console.log("\n## G. The chapters-unavailable hint stays, and the chapter picker with it");
await seedRecords([{ ...ODY, id: "c_nodb", chaptersUnavailable: true }]);
const hint = await page.evaluate(() => {
  const el = document.querySelector('[data-hint="chapters-unavailable"]');
  if (!el) return null;
  return {
    text: el.textContent.replace(/\s+/g, " ").trim(),
    inRow: !!el.closest("#text-c_nodb"),
    underBand: el.getBoundingClientRect().top >= document.querySelector("#text-c_nodb .saved-item__main").getBoundingClientRect().bottom - 0.5,
    chaptersBtn: !!document.querySelector('[data-action="chapters"][data-id="c_nodb"]'),
  };
});
chk(!!hint, "G. the hint is rendered");
chk(hint && /no database/i.test(hint.text), "G. …and says why", hint ? JSON.stringify(hint.text.slice(0, 60)) : "");
chk(hint && hint.inRow && hint.underBand, "G. …in its row, under the band of title and buttons");
chk(hint && hint.chaptersBtn, "G. the chapter picker is still offered, degraded and not removed");

// ══════════════════════════════════ H. where you left off
console.log("\n## H. Where you left off");
await page.setViewportSize({ width: 390, height: 900 });
const seg = (id, title, extra) => ({ id, title, createdAt: "2026-09-16T09:00:00.000Z", bytes: 481000, words: 80000, meta: null,
  chapters: [{ title: "Full text", paragraphs: Array.from({ length: 481 }, (_, i) => `Paragraph number ${i + 1} of this long text.`) }], ...extra });
/* A text of one chapter and 481 parts, its place at part n: the reader has marked the first n parts typed. */
const placeAt = (n, at = "2026-12-10T09:00:00.000Z") => ({ typed: Array.from({ length: n }, (_, i) => `0:p${i}`), at });
const hidden = () => page.evaluate(() => document.querySelector("#left-off").hidden);
const leftOff = () => page.evaluate(() => ({
  hidden: document.querySelector("#left-off").hidden,
  title: document.querySelector("#left-off-title").textContent.trim(),
  line: document.querySelector("#left-off-line").textContent.trim(),
  href: document.querySelector("#left-off-go").getAttribute("href"),
  go: document.querySelector("#left-off-go").textContent.trim(),
  bar: document.querySelector("#left-off-bar").getAttribute("aria-valuenow"),
  primaries: [...document.querySelectorAll("#left-off .btn--primary")].length,
  heading: document.querySelector("#left-off-label").textContent.trim(),
  above: document.querySelector("#left-off").getBoundingClientRect().bottom <= document.querySelector("#saved-list").getBoundingClientRect().top + 0.5,
  wide: document.querySelector("#left-off").getBoundingClientRect().right <= document.documentElement.clientWidth + 0.5,
}));
await seedAll({ bodies: [seg("c_new", "Never typed", {}), seg("c_old", "Older", { typedAt: "2026-12-01T09:00:00.000Z" })], marks: { c_old: placeAt(40) } });
chk(!(await hidden()), "H. a typed text makes Where you left off appear");
let lo = await leftOff();
eq(lo.title, "Older", "H. …naming the text typed");
await seedAll({ bodies: [seg("c_new", "Never typed", {})] });
chk(await hidden(), "H. with nothing typed, there is no Where you left off");
await seedAll({
  bodies: [
    seg("c_a", "Older", { typedAt: "2026-12-01T09:00:00.000Z" }),
    seg("c_b", "Newest", { typedAt: "2026-12-11T09:00:00.000Z" }),
    seg("c_c", "No time kept", {}),
  ],
  marks: { c_a: placeAt(40), c_b: placeAt(11), c_c: placeAt(300) },
});
lo = await leftOff();
eq(lo.title, "Newest", "H. the text typed most recently is the one shown, whatever order the list is in");
eq(lo.heading, "Where you left off", "H. under that heading");
chk(/^Part 12\/481 · (about [\d.,]+ (hours?|minutes?)|under a minute) left$/.test(lo.line), "H. one line: for a text of one chapter, the part it is up to, and the time left", JSON.stringify(lo.line));
eq(lo.go, "Continue", "H. ONE button, Continue");
eq(lo.primaries, 1, "H. …and it is the only primary one");
eq(lo.href, "/practice/?book=custom%3Ac_b", "H. …which goes to the same address a row's Continue does");
eq(lo.bar, "2", "H. the bar says how far (11 of 481 parts typed, 2%)");
chk(lo.above && lo.wide, "H. it sits above the list, inside the screen");
await seedAll({ bodies: [seg("c_c", "No time kept", {}), seg("c_n", "Never typed", {})], marks: { c_c: placeAt(300) } });
lo = await leftOff();
eq(lo.title, "No time kept", "H. a text typed before the time was kept still counts as typed");
await seedAll({
  bodies: [seg("c_c", "No time kept", {}), seg("c_t", "With a time", { typedAt: "2026-01-01T09:00:00.000Z" })],
  marks: { c_c: placeAt(300), c_t: placeAt(3) },
});
eq((await leftOff()).title, "With a time", "H. …but after one that has a time, however old");

/* By chapter: a real text, and the reader's own place seeded as the
   practice page would write it. */
await freshTextsPage();
const chRec = await importPaste("By the chapter", BOOK);
await openTexts(page, B);
await page.evaluate(async (id) => {
  const at = new Date().toISOString();
  const { updateActive } = await import("/assets/js/profiles.js");
  updateActive((p) => {
    p.bookProgress = p.bookProgress || {};
    p.bookProgress["custom:" + id] = { typed: { "0:p0": { wpm: 40, acc: 99, at: "2026-12-11T08:00:00.000Z" }, "0:p1": { wpm: 40, acc: 99, at } }, lastChapter: 0, lastPage: 0, lastParagraphId: "p1" };
    return p;
  });
  const recs = JSON.parse(localStorage.getItem("tt:custom-texts") || "[]");
  recs[0].typedAt = at;
  localStorage.setItem("tt:custom-texts", JSON.stringify(recs));
}, chRec.id);
await page.reload({ waitUntil: "domcontentloaded" });
await need("#left-off:not([hidden])", "H. a text typed by page shows Where you left off");
await page.waitForFunction(() => /^Chapter \d+\/3/.test(document.querySelector("#left-off-line").textContent), null, { timeout: 8000 }).catch(() => {});
lo = await leftOff();
chk(/^Chapter 1\/3 · (about [\d.,]+ (hours?|minutes?)|under a minute) left$/.test(lo.line), "H. for a text of three chapters, the line gives the chapter and how many there are", JSON.stringify(lo.line));
eq(lo.href, `/practice/?book=${encodeURIComponent("custom:" + chRec.id)}`, "H. …and Continue goes where the chapter Resume goes");
const rowFact = await page.evaluate((id) => {
  const row = (s) => document.querySelector(`#text-${id} ${s}`);
  const r = document.querySelector(`#menu-${id} [data-action="chapter-resume"]`);
  return { fact: row(".saved-item__fact").textContent.replace(/\s+/g, " ").trim(), go: row(".saved-item__go").textContent.trim(), href: row(".saved-item__go").getAttribute("href"), resume: r ? r.textContent.replace(/\s+/g, " ").trim() : null };
}, chRec.id);
chk(/^\d+% typed$/.test(rowFact.fact), "H. the row says the percent typed", rowFact.fact);
eq(rowFact.go, "Continue", "H. …with Continue");
eq(rowFact.href, lo.href, "H. …to the same place as Where you left off");
chk(rowFact.resume === null, "H. More has no Resume by chapter: the one Continue is the way", JSON.stringify(rowFact.resume));

// ══════════════════════════════════ I. Texts and Word lists
console.log("\n## I. Texts and Word lists");
await page.setViewportSize({ width: 390, height: 900 });
await freshTextsPage();
const vis = () => page.evaluate(() => ({
  texts: !document.querySelector("#view-texts").hidden,
  lists: !document.querySelector("#word-lists").hidden,
  hash: location.hash,
  hist: history.length,
  checked: [...document.querySelectorAll('input[name="texts-view"]')].find((r) => r.checked).value,
  seg: !!document.querySelector("#texts-views.seg"),
  radios: document.querySelectorAll('#texts-views input[type="radio"]').length,
}));
let v = await vis();
chk(v.texts && !v.lists && v.checked === "texts", "I. the page opens on Texts, and the word lists are hidden");
eq(v.radios, 2, "I. a segmented control with two choices");
chk(v.seg, "I. …the site's own segmented control");
const h0 = v.hist;
await page.click('#texts-views label:has(input[value="word-lists"])');
v = await vis();
chk(!v.texts && v.lists && v.checked === "word-lists", "I. choosing Word lists shows them and hides the texts");
eq(v.hash, "#word-lists", "I. …and writes #word-lists");
eq(v.hist, h0, "I. …without a step in the history");
chk(await page.evaluate(() => document.querySelector("#wl-name").getClientRects().length > 0), "I. …and the word list form is there to use");
await page.click('#texts-views label:has(input[value="texts"])');
v = await vis();
chk(v.texts && !v.lists, "I. choosing Texts brings them back");
eq(v.hash, "", "I. …and clears the address's hash");
eq(v.hist, h0, "I. …still without a step in the history");
for (const hash of ["#word-lists", "#word-lists-title", "#wl-form"]) {
  await page.goto(`${B}/texts/${hash}`, { waitUntil: "domcontentloaded" });
  await need("#word-lists:not([hidden])", `I. ${hash} opens the Word lists view`);
  v = await vis();
  chk(!v.texts && v.lists && v.checked === "word-lists", `I. ${hash} shows Word lists and not the texts`);
}
await page.goto(`${B}/texts/#word-lists`, { waitUntil: "domcontentloaded" });
await need("#wl-name", "I. #word-lists lands on the form");
await page.waitForFunction(() => document.activeElement && document.activeElement.id === "wl-name", null, { timeout: 5000 }).catch(() => {});
eq(await page.evaluate(() => document.activeElement.id), "wl-name", "I. …with the cursor in its first field");

// ══════════════════════════════════ J. Add a text is its own page
console.log("\n## J. /texts/add/ and the line of controls");
await page.setViewportSize({ width: 390, height: 900 });
await freshTextsPage();
const onTexts = await page.evaluate(() => ({
  noBox: !document.querySelector("#paste-text") && !document.querySelector("#uploader"),
  add: (() => { const a = document.querySelector("#texts-add"); return a ? { href: a.getAttribute("href"), text: a.textContent.trim(), icon: !!a.querySelector("svg"), primary: a.classList.contains("btn--primary") } : null; })(),
  exportHidden: document.querySelector("#export-all").hidden,
  h1: document.querySelector("h1").textContent.trim(),
}));
chk(onTexts.noBox, "J. /texts/ has no box to paste into");
chk(onTexts.add && onTexts.add.href === "/texts/add/" && onTexts.add.text === "Add" && onTexts.add.icon && onTexts.add.primary, "J. Add is a primary link to /texts/add/, with a plus", JSON.stringify(onTexts.add));
eq(onTexts.exportHidden, true, "J. Export all is not offered while there is nothing to export");
eq(onTexts.h1, "Your texts", "J. the page is Your texts");
chk(await page.evaluate(() => /No texts yet\. Paste one or add a file, and it will be listed here\./.test(document.querySelector("#saved-list").textContent) && !!document.querySelector('#saved-list a[href="/texts/add/"]')), "J. with none, the list says so and offers Add");
await openAdd(page, B);
const onAdd = await page.evaluate(() => ({
  ids: ["uploader", "uploader-file", "uploader-browse", "paste-text", "paste-title", "paste-save", "import-status", "import-status-text", "import-preview", "chapter-adjust", "preview-changes", "import-done", "import-done-chapter", "import-done-again", "ocr-panel"].filter((i) => !document.getElementById(i)),
  noList: !document.querySelector("#saved-list") && !document.querySelector("#word-lists"),
  h1: document.querySelector("h1").textContent.trim(),
  back: (() => { const a = document.querySelector(".page-title__back"); return a ? { href: a.getAttribute("href"), text: a.textContent.trim() } : null; })(),
  info: document.querySelector(".info-btn") && document.querySelector(".info-btn").getAttribute("href"),
}));
eq(onAdd.ids.join(","), "", "J. every part of the form is on /texts/add/, with its id");
chk(onAdd.noList, "J. …and neither the list nor the word lists are");
eq(onAdd.h1, "Add a text", "J. the page is Add a text");
chk(onAdd.back && onAdd.back.href === "/texts/" && onAdd.back.text === "Your texts", "J. its back link goes to Your texts", JSON.stringify(onAdd.back));
eq(onAdd.info, "/guide/your-texts/", "J. …and its information button to the guide");
const savedId = await addText(page, B, { title: "Added on its own page", text: paras("Delta", 6).join("\n\n") });
const doneLink = await page.evaluate(() => ({ lead: document.querySelector("#import-done-lead").textContent, a: (() => { const a = document.querySelector("#import-done-lead a"); return a ? [a.getAttribute("href"), a.textContent] : null; })() }));
chk(/find it any time in Your texts\.$/.test(doneLink.lead) && doneLink.a && doneLink.a[0] === "/texts/", "J. the done panel's own words are true: it links to Your texts", JSON.stringify(doneLink));
await openTexts(page, B);
chk(await page.evaluate((i) => !!document.querySelector(`#text-${i}`) && document.querySelector(`#text-${i} .saved-item__title`).textContent.trim() === "Added on its own page", savedId), "J. the text saved there is a row on /texts/");
const bar = await page.evaluate(() => {
  const a = document.querySelector("#texts-add").getBoundingClientRect(), e = document.querySelector("#export-all").getBoundingClientRect();
  return { hidden: document.querySelector("#export-all").hidden, sameLine: Math.abs((a.top + a.height / 2) - (e.top + e.height / 2)) < 2, right: e.right, vw: document.documentElement.clientWidth, noSentence: !document.querySelector(".saved-tools__hint") };
});
chk(!bar.hidden, "J. with a text, Export all is offered");
chk(bar.sameLine && bar.right <= bar.vw, "J. Add and Export all are one line at 390 px", JSON.stringify(bar));
chk(bar.noSentence, "J. …with no sentence beside them");

chk(pageErrors.length === 0, "no uncaught page errors", pageErrors.slice(0, 3).join(" ; "));

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
