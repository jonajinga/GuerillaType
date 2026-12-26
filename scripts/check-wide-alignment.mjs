#!/usr/bin/env node
/* Wide windows (release 237; the owner's report of November 30, 2026,
   from a window about 2000 px wide: "make sure all of our pages have
   proper alignment of the page name. for example Stats is all the way to
   the left on desktop", and "the close button should also not be all the
   way to the right").

   The page column is --max-width wide at most and centered in the
   window. A bar that spans the window (the header, the announcement
   above it, the bar of Stats or Settings open over a page) keeps its
   background and its hairline full width, but its contents sit on the
   column's edges. At 1440, 2000 and 2560 px, for a page of each kind:

     A. The column (.site-main's content box) is centered in the window:
        its left and right margins agree within 2 px.
     B. The header's mark starts on the column's left edge, and the
        picture at its right ends on the column's right edge.
     C. The announcement: its words are centered on the column (release
        227, the owner asked for a centered announcement), and its close
        mark ends on the column's right edge.
     D. Stats and Settings open over a page: the bar's title starts on
        the column's left edge, and its Close button ends on the
        column's right edge.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-wide-alignment.mjs
          [--only name,name] [--widths 1440,2000]
          (npm run wide-alignment; an OG_SKIP=1 build is fine; with
          GT_ACCOUNTS=1 it adds the pages only that build has) */
import { chromium } from "./lib/gate-browser.mjs";
import { settled } from "./lib/settled.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const B = process.env.BASE_URL || "http://localhost:8765";
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
const args = process.argv.slice(2);
const argOf = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ONLY = argOf("--only") ? new Set(argOf("--only").split(",")) : null;
const WIDTHS = argOf("--widths") ? argOf("--widths").split(",").map(Number) : [1440, 2000, 2560];
const TOL = 2;

/* A page of each kind: [name, path, { panel }]. A panel entry opens the
   path over the home page, as a link inside the site does. */
const PAGES = [
  ["home", "/"],
  ["practice", "/practice/"],
  ["stats", "/stats/"],
  ["stats-report", "/stats/#progress"],
  ["settings", "/settings/"],
  ["settings-group", "/settings/look/"],
  ["library", "/library/"],
  ["book", "/library/a-tale-of-two-cities/"],
  ["lessons", "/lessons/"],
  ["menu-learn", "/menu/learn/"],
  /* Play's page is Games itself since release 375. */
  ["games", "/games/"],
  ["you", "/menu/you/"],
  ["depot", "/you/shop/"],
  ["guide", "/guide/"],
  ["guide-all", GUIDE_ALL],
  ["changelog", "/changelog/"],
  ["mode", "/modes/capitals/"],
  ["stats-panel", "/stats/", { panel: true }],
  ["settings-panel", "/settings/", { panel: true }],
  ...(ACCOUNTS ? [
    ["menu-compete", "/menu/compete/"],
    ["ranked", "/ranked/"],
    ["profile", "/u/"],
    ["field-post", "/you/inbox/"],
  ] : []),
];

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  if (!ok || process.env.VERBOSE) console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + detail : ""}`);
}
const near = (a, b) => a != null && b != null && Math.abs(a - b) <= TOL;
const r1 = (n) => (n == null ? "none" : Math.round(n * 10) / 10);

/* Every edge, measured in the page. */
const MEASURE = () => {
  const shown = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.visibility === "hidden" || s.display === "none") return false;
    }
    return true;
  };
  const col = (main) => {
    const r = main.getBoundingClientRect(), s = getComputedStyle(main);
    return { left: r.left + parseFloat(s.paddingLeft), right: r.right - parseFloat(s.paddingRight) };
  };
  /* The first line's first character of an element's text. */
  const textLeft = (el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent.trim() ? 1 : 3) });
    const n = w.nextNode();
    if (!n) return el.getBoundingClientRect().left;
    const i = n.textContent.search(/\S/);
    const rg = document.createRange();
    rg.setStart(n, i); rg.setEnd(n, i + 1);
    return rg.getBoundingClientRect().left;
  };
  const panel = document.querySelector("dialog.gt-panel[open]");
  const out = { width: document.documentElement.clientWidth };
  if (panel) {
    const main = panel.querySelector("[data-panel-main]");
    out.width = panel.querySelector(".gt-panel__scroll").clientWidth;
    out.col = col(main);
    out.colBase = panel.querySelector(".gt-panel__scroll").getBoundingClientRect().left;
    const t = panel.querySelector(".gt-panel__title"), c = panel.querySelector(".gt-panel__close");
    out.barTitle = shown(t) ? textLeft(t) : null;
    out.barClose = shown(c) ? c.getBoundingClientRect().right : null;
    return out;
  }
  const main = [...document.querySelectorAll(".site-main")].find(shown);
  if (!main) return out;
  out.col = col(main);
  out.colBase = 0;
  const mark = document.querySelector(".site-header .site-brand__mark");
  out.logo = shown(mark) ? mark.getBoundingClientRect().left : null;
  /* The picture: the disc or icon inside the button, whose box ends on
     the column's edge while its 44 px target hangs outside it. */
  const pic = document.querySelector(".site-header .header-pic");
  const inner = pic && [...pic.querySelectorAll("img, svg, .you-disc, [class*=disc]")].find(shown);
  out.pic = inner ? inner.getBoundingClientRect().right : null;
  const ann = document.getElementById("announce");
  if (shown(ann)) {
    /* the middle of the words as drawn, not of their box */
    const rg = document.createRange();
    rg.selectNodeContents(ann.querySelector(".announce__text"));
    const tr = rg.getBoundingClientRect();
    out.annText = (tr.left + tr.right) / 2;
    const x = ann.querySelector(".announce__close svg");
    out.annClose = shown(x) ? x.getBoundingClientRect().right : null;
  }
  return out;
};

const browser = await chromium.launch();
const errors = [];
/* The announcement's day is the first day of the first line this build
   carries (the build drops lines that have ended), so the check never
   depends on the day it is run. */
let ANNOUNCE_DAY = null;
try {
  const html = await (await fetch(B + "/privacy/")).text();
  const carried = JSON.parse((html.match(/<script type="?application\/json"? id="?announce-data"?>([\s\S]*?)<\/script>/) || [, "[]"])[1]);
  if (carried.length) ANNOUNCE_DAY = carried[0].start;
} catch (e) {}
for (const w of WIDTHS) {
  console.log(`\n${w} px`);
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
  /* The announcement shows in this check, on the first day of the first line the build carries. */
  await ctx.addInitScript((d) => { window.__ttAnnounce = true; if (d) window.__ttAnnounceDay = d; }, ANNOUNCE_DAY);
  /* Nobody sees one before a first finished run (release 956), so the
     visitor here has one. */
  await ctx.addInitScript(() => { try { if (!localStorage.getItem("tt:profiles")) localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p1", name: "Guest", sessions: [], lifetime: { sessions: 1 } }])); } catch {} });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  for (const [name, path, opt = {}] of PAGES) {
    if (ONLY && !ONLY.has(name)) continue;
    try {
      if (opt.panel) {
        await page.goto(B + "/", { waitUntil: "load" });
        await page.waitForFunction(() => typeof window.gtOpenPanel === "function", null, { timeout: 15000 });
        await page.evaluate((p) => window.gtOpenPanel(p), path);
        await page.waitForFunction(() => { const d = document.getElementById("gt-panel"); return d && d.open && (d.dataset.ready === "true" || d.dataset.failed === "true"); }, null, { timeout: 30000 }).catch(() => {});
      } else {
        await page.goto(B + path, { waitUntil: "load" });
      }
      await settled(page);
      const m = await page.evaluate(MEASURE);
      if (!m.col) { chk(false, `${name}: the page column is there`, path); continue; }
      const L = m.col.left - m.colBase, R = m.width - (m.col.right - m.colBase);
      chk(Math.abs(L - R) <= TOL, `${name}: the column is centered`, `left margin ${r1(L)}, right margin ${r1(R)}`);
      if (opt.panel) {
        chk(near(m.barTitle, m.col.left), `${name}: the bar's title starts on the column's left edge`, `title ${r1(m.barTitle)}, column ${r1(m.col.left)}`);
        chk(near(m.barClose, m.col.right), `${name}: Close ends on the column's right edge`, `close ${r1(m.barClose)}, column ${r1(m.col.right)}`);
        await page.keyboard.press("Escape");
        continue;
      }
      chk(near(m.logo, m.col.left), `${name}: the header's mark starts on the column's left edge`, `mark ${r1(m.logo)}, column ${r1(m.col.left)}`);
      chk(near(m.pic, m.col.right), `${name}: the header's picture ends on the column's right edge`, `picture ${r1(m.pic)}, column ${r1(m.col.right)}`);
      if (m.annText !== undefined) {
        chk(near(m.annText, (m.col.left + m.col.right) / 2), `${name}: the announcement's words are centered on the column`, `words' middle ${r1(m.annText)}, column's ${r1((m.col.left + m.col.right) / 2)}`);
        chk(near(m.annClose, m.col.right), `${name}: the announcement's close mark ends on the column's right edge`, `close ${r1(m.annClose)}, column ${r1(m.col.right)}`);
      } else if (name === "home") {
        chk(false, "home: the announcement shows for this check", "the build carries no announcement line");
      }
    } catch (e) {
      chk(false, `${name}: loads and measures`, String(e).split("\n")[0].slice(0, 200));
    }
  }
  await ctx.close();
}
await browser.close();
chk(errors.length === 0, "no script errors", errors.slice(0, 3).join(" | "));
console.log(`\nwide-alignment: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
