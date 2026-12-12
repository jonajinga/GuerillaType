#!/usr/bin/env node
/* One alignment rule for the site (plans/design-system.md, "Alignment";
   the owner's report of 7 November 2026: "I think the text/UI text can
   be better aligned on the website", from a book page where the way
   back, the chapter's title, the prompt to start, the box and the text
   in the box had five different left edges).

   Each kind of page is loaded at phone and computer widths, and the
   edges the rule says are one edge are measured and must agree within
   1 px:

     A. The frame: the header's mark starts on the page column's left
        edge, and its last button's icon ends on the right edge.
     B. The practice page, in every mode and state: the way back's
        chevron, the title, the prompt to start, the first letter of
        the text, the readouts, the caption and the list's credit start
        on one edge; a book, a poem or a quote has no box (the owner's
        answer 9 of 14 November 2026) and keeps the same edges;
        the last icon of the bar ends on the text's right edge; the
        results card and the on-screen keyboard fill the column.
     C. The other pages: a page head and its hairline are as wide as
        the column the page's content uses, and the content starts on
        its edges; a centered page is centered on the column's axis.
     D. Nothing moves while a page loads: the layout shifts the browser
        reports add up to no more than 0.01 on the practice page and
        0.05 elsewhere. The few shifts that were there before (KNOWN)
        may not grow, and a baseline from another build
        (CLS_BASELINE=file.json; WRITE_CLS=file.json writes one) allows
        a page what it had there, plus 0.005.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-alignment.mjs
          [--only name,name] [--widths 390,1220]
          (npm run alignment; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium, settingsAsBuilt } from "./lib/gate-browser.mjs";
import { settled } from "./lib/settled.mjs";
import { readFileSync, writeFileSync } from "node:fs";

const B = process.env.BASE_URL || "http://localhost:8765";
const args = process.argv.slice(2);
const argOf = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const ONLY = argOf("--only") ? new Set(argOf("--only").split(",")) : null;
const WIDTHS = argOf("--widths") ? argOf("--widths").split(",").map(Number) : [320, 390, 768, 1220, 1440, 1920];
const BASELINE = process.env.CLS_BASELINE ? JSON.parse(readFileSync(process.env.CLS_BASELINE, "utf8")) : null;
const clsOut = {};
/* Shifts this check found on the day it was written, in the same pages
   on the build before the alignment work (7 November 2026), which are
   not alignment's to fix: they may not grow. The reader draws its text
   after the first paint (0.53 on a phone, 0.28 on a computer); the
   guide's contents fill in above the article at 768 px (0.64); with
   Hide UI on, the practice page moves 0.018 at 768 px. The about page
   and the inbox, measured then too, are gone (8 November 2026). */
const KNOWN = { reader: 0.56, "reader-poem": 0.03, guide: 0.65, "practice-hide-ui": 0.02 };

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  if (!ok || process.env.VERBOSE) console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
}

/* Measuring, in the page. An item is [label, selector, kind]:
     col      the page column (.site-main's content box)
     box      the element's border box
     content  its content box
     text     its first (or last) character
     icon     its first icon's box
     ink      its first icon's drawn strokes (a chevron's stroke starts
              well inside its box)
     span     two elements side by side, [first, last]: the left edge of
              the first and the right edge of the last (the selector is
              a pair)
   An item with a fourth element true is optional: skipped when it is
   not on the page or not shown. */
const MEASURE = () => {
  const shown = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.visibility === "hidden" || s.display === "none" || s.opacity === "0") return false;
    }
    return true;
  };
  const textRect = (el, last) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) if (n.textContent.trim() && shown(n.parentElement)) nodes.push(n);
    if (!nodes.length) return null;
    const n = last ? nodes[nodes.length - 1] : nodes[0];
    const t = n.textContent;
    const i = last ? t.trimEnd().length - 1 : t.length - t.trimStart().length;
    const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1);
    const rects = rg.getClientRects();
    return rects.length ? rects[0] : rg.getBoundingClientRect();
  };
  window.__alEdge = (sel, kind, side) => {
    if (kind === "col") {
      const m = document.querySelector(".site-main"), r = m.getBoundingClientRect(), s = getComputedStyle(m);
      const l = r.left + parseFloat(s.paddingLeft), rr = r.right - parseFloat(s.paddingRight);
      return side === "left" ? l : side === "right" ? rr : (l + rr) / 2;
    }
    if (kind === "span") {
      const a = document.querySelector(sel[0]), z = document.querySelector(sel[1]);
      if (!shown(a) || !shown(z)) return null;
      const l = a.getBoundingClientRect().left, rr = z.getBoundingClientRect().right;
      return side === "left" ? l : side === "right" ? rr : (l + rr) / 2;
    }
    const el = document.querySelector(sel);
    if (!shown(el)) return null;
    let r = el.getBoundingClientRect();
    if (kind === "content") {
      const s = getComputedStyle(el);
      r = { left: r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft), right: r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight) };
    } else if (kind === "text") {
      r = textRect(el, side === "right");
      if (!r) return null;
    } else if (kind === "icon" || kind === "ink") {
      const svg = el.tagName === "svg" ? el : Array.from(el.querySelectorAll("svg")).find(shown);
      if (!shown(svg)) return null;
      r = svg.getBoundingClientRect();
      if (kind === "ink") {
        let l = Infinity, rr = -Infinity;
        for (const g of svg.querySelectorAll("path,line,polyline,polygon,circle,ellipse,rect")) {
          const q = g.getBoundingClientRect();
          if (q.width || q.height) { l = Math.min(l, q.left); rr = Math.max(rr, q.right); }
        }
        if (l < Infinity) r = { left: l, right: rr };
      }
    }
    return side === "left" ? r.left : side === "right" ? r.right : (r.left + r.right) / 2;
  };
};

/* ---- The checks ---- */
const COL = ["the column", null, "col"];
const MARK = ["the header's mark", ".site-brand__mark", "box"];
/* You, the header's last icon from 768 px (the theme button was, before
   Settings and You moved into the header). */
const THEME = ["the header's last icon", "#section-button-you", "icon"];
const desk = (w) => w >= 768;
const pc = (w) => w >= 1024;

/* The practice page. The bar is in the page from 768 px; below it, in
   the header. A computer shows the prompt to start before a run. */
const TEXT = ["the first letter of the text", "#tt-text .tt-char", "box"];
const PROMPT = ["the prompt to start", ".tt-focus-prompt", "text", true];
const CAPTION = ["the caption", "#tt-caption", "text", true];
const CREDIT = ["the word list's credit", "#tt-list-credit", "text", true];
const BACK = ["the way back's chevron", "#tt-back-link", "ink"];
const TITLE = ["the title", ".tt-head__title", "text"];
/* Restart since release 200, when sound left the bar for your picture's menu. */
const MORE = ["the bar's last icon (Restart, since release 200)", "#tt-restart", "icon"];
const TEXT_RIGHT = ["the text's right edge", "#tt-text", "content"];
const MODE_FIRST = ["the mode bar's first choice", ".test-bar .mode-bar__opt", "box"];
const SUMMARY = ["the mode button", ".practice-page .test-bar__summary", "box"];

function practice(extraLeft = [], { bar = true, modes = false } = {}) {
  return (w) => {
    const left = [TEXT, ...extraLeft];
    if (desk(w)) left.push(PROMPT);
    if (desk(w) && modes) left.push(pc(w) ? MODE_FIRST : SUMMARY);
    left.push(COL);
    const right = [COL];
    if (desk(w) && bar) right.push(MORE);
    right.push(TEXT_RIGHT);
    return [{ side: "left", items: left }, { side: "right", items: right }];
  };
}

const PAGES = [
  { name: "home", url: "/", practice: true, checks: practice([CREDIT], { modes: true }) },
  { name: "practice-words", url: "/practice/", practice: true, checks: practice([CREDIT], { modes: true }) },
  { name: "practice-running", url: "/practice/?mode=time&duration=60", practice: true, state: "run",
    checks: (w) => [{ side: "left", items: [TEXT, COL, ["the first readout", "#tt-live .live-stats__value", "text"]] }] },
  { name: "practice-done", url: "/practice/?mode=words&words=10", practice: true, state: "done",
    checks: (w) => [
      { side: "left", items: [COL, ["the results card", "#tt-results", "box"], ...(desk(w) ? [pc(w) ? MODE_FIRST : SUMMARY] : [])] },
      { side: "right", items: [COL, ["the results card", "#tt-results", "box"], ...(desk(w) ? [MORE] : [])] },
    ] },
  { name: "practice-book", url: "/practice/?book=princess-of-mars&ch=0&page=0", practice: true,
    checks: (w) => practice([TITLE, CAPTION, ...(desk(w) ? [BACK] : [])])(w) },
  { name: "practice-book-done", url: "/practice/?book=princess-of-mars&ch=0&page=0", practice: true, state: "done",
    checks: (w) => [
      { side: "left", items: [COL, ["the results card", "#tt-results", "box"], TITLE, ...(desk(w) ? [BACK] : [])] },
    ] },
  ...[["practice-poem", "/practice/?mode=poem&pid=p-blake-tyger&from=poem"], ["practice-parable", "/practice/?mode=parable&pid=p-aesop-dog-and-the-wolf&from=parable"],
    ["practice-idiom", "/practice/?mode=idiom&iid=id-eager-beaver&from=idiom"]].map(([name, url]) => ({ name, url, practice: true,
    /* An idiom has no title line. */
    checks: (w) => practice([name === "practice-idiom" ? [...TITLE, true] : TITLE, CAPTION, ...(desk(w) ? [BACK] : [])])(w) })),
  /* A quote, with the mode bar or opened from the quotes: the text and
     the lines around it on the column's edges, as in a word test. */
  ...[["practice-quote", "/practice/?mode=quote&quote=daily", false], ["practice-quote-from", "/practice/?mode=quote&quote=id&qid=q-paine-times&from=quote", true]].map(([name, url, from]) => ({
    name, url, practice: true,
    checks: (w) => practice([CAPTION, ...(desk(w) && from ? [BACK] : [])], { modes: !from })(w) })),
  { name: "practice-lesson", url: "/practice/?lesson=1", practice: true, checks: (w) => practice([TITLE, CAPTION, ...(desk(w) ? [BACK] : [])])(w) },
  { name: "practice-lesson-text", url: "/practice/?lesson=150", practice: true, checks: (w) => practice([TITLE, CAPTION, ...(desk(w) ? [BACK] : [])])(w) },
  { name: "practice-challenge", url: "/practice/?challenge=sprint&mode=time&duration=60", practice: true, checks: (w) => practice([TITLE, CAPTION, ...(desk(w) ? [BACK] : [])])(w) },
  { name: "practice-drill", url: "/practice/?drill=home-row", practice: true, checks: (w) => practice([...(desk(w) ? [BACK] : [])])(w) },
  { name: "practice-tape", url: "/practice/?mode=tape&duration=30", practice: true,
    checks: (w) => [
      { side: "left", items: [COL, ["the tape", "#tt-text", "box"], ...(desk(w) ? [PROMPT, pc(w) ? MODE_FIRST : SUMMARY] : [])] },
      { side: "right", items: [COL, ["the tape", "#tt-text", "box"], ...(desk(w) ? [MORE] : [])] },
    ] },
  { name: "practice-zen", url: "/practice/?mode=zen", practice: true, checks: practice([], { modes: true }) },
  { name: "practice-adaptive", url: "/practice/?mode=adaptive", practice: true, checks: practice([], { modes: true }) },
  { name: "practice-keyboard", url: "/practice/?mode=words&words=25", practice: true, prefs: { showVirtualKeyboard: true },
    checks: (w) => [...practice([], { modes: true })(w),
      { side: "left", items: [COL, ["the on-screen keyboard", "#tt-live-keyboard", "box"]] },
      { side: "right", items: [COL, ["the on-screen keyboard", "#tt-live-keyboard", "box"]] }] },
  { name: "practice-hide-ui", url: "/practice/", practice: true, prefs: { hideUI: true }, checks: practice([], { bar: false }) },

  /* The library's lists, and since 8 November 2026 the lists of
     challenges, drills, lessons and word lists (one set of list
     controls): a narrow column, its head as wide. Since 13 November
     2026 the head is the page title block (.page-title), its title at
     the column's left edge. */
  ...["library", "stories", "poetry", "parables", "quotes", "idioms", "challenges", "drills", "lessons", "wordlists"].map((n) => ({
    name: n, url: `/${n}/`,
    checks: () => [
      { side: "left", items: [["the head", ".page-title", "box"], ["the title", ".page-title__heading", "text"], ["the tools", ".lib-tools", "box"], ["the count", ".lib-summary__count", "text"]] },
      { side: "right", items: [["the head", ".page-title", "box"], ["the tools", ".lib-tools", "box"]] },
      { side: "center", items: [COL, ["the head", ".page-title", "box"]] },
    ] })),
  { name: "contact", url: "/contact/", checks: () => [
    { side: "left", items: [["the head", ".page-title", "box"], ["the form", ".contact", "box"], ["the title", ".page-title__heading", "text"]] },
    { side: "right", items: [["the head", ".page-title", "box"], ["the form", ".contact", "box"]] },
    { side: "center", items: [COL, ["the head", ".page-title", "box"]] }] },
  { name: "search", url: "/search/", checks: () => [
    { side: "left", items: [["the head", ".page-title", "box"], ["the search", ".search-page", "box"], ["the field", ".search-page__field", "box"]] },
    { side: "right", items: [["the head", ".page-title", "box"], ["the search", ".search-page", "box"]] }] },
  /* Full-column pages: the head's hairline and the content on the column. */
  ...[["texts", ".texts-bar", "box"], ["texts/add", ".custom-form", "box"]].map(([n, sel, kind]) => ({
    name: n, url: `/${n}/`,
    checks: () => [{ side: "left", items: [COL, ["the head", ".page-title", "box"], ["the content", sel, kind]] },
      { side: "right", items: [COL, ["the head", ".page-title", "box"]] }] })),
  { name: "games", url: "/games/", checks: () => [{ side: "left", items: [COL, ["the head", ".page-title", "box"], ["the games", ".game-grid", "box"]] }, { side: "right", items: [COL, ["the head", ".page-title", "box"], ["the games", ".game-grid", "box"]] }] },
  { name: "wordlist", url: "/wordlists/capitals/", checks: () => [
    { side: "left", items: [COL, ["the head", ".page-title", "box"], ["the filter", ".wordlist-detail__bar", "box"]] },
    { side: "right", items: [COL, ["the head", ".page-title", "box"], ["the filter", ".wordlist-detail__bar", "box"]] }] },
  /* Stats, since the quiet redesign (plans/quiet.md, phase 6): a
     summary and six reports, one shown at a time, in a column at most
     58rem wide (stats-summary.css), with the list of reports beside it
     from 1024 px once there are runs. A new visitor has none, so the
     summary is its title, one line and one button. The head is as wide
     as the view it heads, the view starts on the column's left edge, and
     the line and the button are centered in the view. */
  { name: "stats", url: "/stats/", checks: (w) => [
    { side: "left", items: [COL, ["the head", "#summary > .page-title", "box"], ["the summary", "#summary", "box"]] },
    { side: "right", items: [["the head", "#summary > .page-title", "box"], ["the summary", "#summary", "box"], ...(pc(w) ? [] : [COL])] },
    { side: "center", items: [["the summary", "#summary", "box"], ["the first-run line", ".stats-first .ap-empty__line", "box"], ["the button to start", ".stats-cta", "box"]] }] },
  /* Settings, since release 128 (plans/menus.md, answer 3): the list
     of groups, its title, Find a setting and the rows, one column at
     most 42rem wide, centered on the column's axis at every width; and
     a group's page, the same column, its title on the group's edge.
     Measured as a visitor sees them (settingsAsBuilt). */
  { name: "settings", url: "/settings/", settings: true, checks: () => [
    { side: "left", items: [["the head", ".settings-hub__head", "box"], ["the search", ".settings-search", "box"], ["the list of groups", "#start-here", "box"]] },
    { side: "right", items: [["the head", ".settings-hub__head", "box"], ["the search", ".settings-search", "box"], ["the list of groups", "#start-here", "box"]] },
    { side: "center", items: [COL, ["the list", "#start-here", "box"]] }] },
  /* From 1024 px a group's page has every group in a sidebar beside it
     (release 155, plans/apple-sitewide.md, phase 6): the sidebar and the
     group together are centered on the column's axis, the sidebar on
     their left edge and the group on their right. */
  { name: "settings-group", url: "/settings/look/", settings: true, checks: (w) => [
    ...(pc(w) ? [
      { side: "center", items: [COL, ["the sidebar and the group", "#settings-shell", "box"]] },
      { side: "left", items: [["the sidebar and the group", "#settings-shell", "box"], ["the sidebar", "#settings-side", "box"]] },
      { side: "right", items: [["the sidebar and the group", "#settings-shell", "box"], ["the group", "#settings-main", "box"]] },
    ] : [{ side: "center", items: [COL, ["the group", "#settings-main", "box"]] }]),
    { side: "left", items: [["the group", "#settings-main", "box"], ["its title", "#settings-group-title", "box"]] }] },
  /* The whole guide, with its contents, lives at /guide/all/ since the
     guide became a wiki with a front page (release 425). */
  ...["guide"].map((n) => ({ name: n, url: "/guide/all/", checks: (w) => [
    { side: "left", items: [COL, ["the article layout", ".article-layout", "content"], pc(w) ? ["the contents", ".article-toc", "box"] : ["the article", ".article-body", "box"]] }] })),
  /* Item pages and the reader: centered on the column's axis (the
     reader's way back is the row it heads, the way back at its left and
     More at its right, since 22 November 2026). */
  ...[["library-item", "/library/princess-of-mars/", ".book-header"], ["poem", "/poetry/p-blake-tyger/", ".corpus-page"],
    ["reader-quote", "/read/?quote=q-paine-times", ".reader-page__back"], ["idiom", "/idioms/id-eager-beaver/", ".corpus-page"],
    ["reader", "/read/?book=princess-of-mars&ch=1", ".reader-page__back"], ["reader-poem", "/read/?poem=p-blake-tyger", ".reader-page__back"],
    ["share-missing", "/s/", ".notfound"]].map(([name, url, sel]) => ({
    name, url, checks: () => [{ side: "center", items: [COL, ["the page's centered column", sel, "box"]] }] })),
  { name: "library-item-text", url: "/library/princess-of-mars/", checks: () => [
    { side: "left", items: [["the chapter picker", ".book-reader__chapter-select", "box"], ["the chapter's title", ".book-reader__chapter-title", "text"], ["the reading column", ".book-reader", "box"]] }] },
  { name: "share-run", url: "/r/?v=1&wpm=62&raw=70&acc=96&con=88&dur=30&n=180&err=7&mode=words&lang=en-1k&lay=qwerty&d=2026-09-16#v=1&t=the%20quick%20brown%20fox%20jumps%20over%20it&o=3",
    checks: () => [{ side: "center", items: [COL, ["the shared card", "#tt-shared", "box"]] }] },
];

/* ---- Running ---- */
const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
/* Settings as a visitor sees it, one group at a time (gate-browser.mjs). */
settingsAsBuilt();
const browser = await chromium.launch();
const contexts = {};
async function context(w, prefs) {
  const key = w + JSON.stringify(prefs || {});
  if (contexts[key]) return contexts[key];
  const phone = w < 768;
  const ctx = await browser.newContext(phone
    ? { viewport: { width: w, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: PHONE_UA }
    : { viewport: { width: w, height: 1000 } });
  await ctx.addInitScript(MEASURE);
  await ctx.addInitScript(() => {
    window.__cls = 0; window.__clsWho = [];
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) {
      window.__cls += e.value;
      if (e.value > 0.001) window.__clsWho.push(e.value.toFixed(4) + " " + (e.sources || []).map((x) => x.node ? (x.node.id || String(x.node.className || x.node.nodeName)).slice(0, 40) : "?").join(" "));
    } }).observe({ type: "layout-shift", buffered: true }); } catch (e) {}
  });
  if (prefs) {
    const p = await ctx.newPage();
    await p.goto(B + "/practice/", { waitUntil: "load" });
    await p.evaluate(async (prefs) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((pr) => { pr.preferences = { ...(pr.preferences || {}), ...prefs }; return pr; });
    }, prefs);
    await p.close();
  }
  contexts[key] = ctx;
  return ctx;
}

async function settle(p, page) {
  if (page.practice) await p.waitForSelector('#tt-stage[data-state="ready"], #tt-stage[data-state="idle"]', { timeout: 20000 }).catch(() => {});
  if (page.settings) await p.waitForSelector("#start-here, #settings-shell:not([data-pending])", { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
  /* Still for at least as long as the fixed wait this replaced (700 ms
     on the practice page, 400 elsewhere), and longer while it moves. */
  await settled(p, { still: page.practice ? 700 : 400 });
}
/* Every edge a check needs is drawn: some are drawn by a script after
   the load (Settings' head, the shared card on /r/). Waited for, not
   assumed; one still missing is reported by the check as before. */
async function drawn(p, checks) {
  const need = checks.flatMap((c) => c.items.filter((i) => !i[3]).map(([, sel, kind]) => [sel, kind, c.side]));
  await p.waitForFunction((need) => need.every(([s, k, side]) => window.__alEdge(s, k, side) != null), need, { timeout: 10000 }).catch(() => {});
}

const fmt = (n) => (n == null ? "missing" : Math.round(n * 10) / 10);
for (const page of PAGES) {
  if (ONLY && !ONLY.has(page.name)) continue;
  console.log(`\n${page.name}  ${page.url}`);
  for (const w of WIDTHS) {
    const ctx = await context(w, page.prefs);
    const p = await ctx.newPage();
    try {
      await p.goto(B + page.url, { waitUntil: "load", timeout: 45000 });
      await settle(p, page);
      const [cls, who] = await p.evaluate(() => [window.__cls, window.__clsWho]);
      clsOut[`${page.name}@${w}`] = Math.round(cls * 10000) / 10000;
      const base = BASELINE && BASELINE[`${page.name}@${w}`];
      const limit = Math.max(base != null ? base + 0.005 : 0, page.practice ? 0.01 : 0.05, KNOWN[page.name] || 0);
      chk(cls <= limit, `${page.name} @${w}: the page does not move while it loads`, `CLS ${cls.toFixed(4)} (limit ${limit.toFixed(4)})${who.length ? "; " + who.join("; ") : ""}`);

      if (page.practice && w >= 768) {
        /* Before a run, without the keyboard: the prompt to start shows. */
        await p.evaluate(() => { const i = document.getElementById("tt-input"); if (i) i.blur(); document.body.focus(); });
        await settled(p, { still: 150 });
      }
      if (page.state === "run" || page.state === "done") {
        await p.click("#tt-text", { position: { x: 5, y: 5 } }).catch(() => {});
        await p.evaluate(() => document.getElementById("tt-input").focus());
        const word = await p.evaluate(() => Array.from(document.querySelectorAll("#tt-text .tt-char")).slice(0, 12).map((c) => c.textContent).join("").replace(/ /g, " "));
        await p.keyboard.type(word, { delay: 40 });
        await p.waitForSelector('#tt-stage[data-state="running"]', { timeout: 10000 }).catch(() => {});
        await settled(p, { still: 400 });
        if (page.state === "done") {
          await p.keyboard.press("Escape");
          await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
          await settled(p, { still: 500 });
        }
      }

      /* A: the frame. Below 361 px the practice page gives the header's
         padding to the test's controls (test-bar.css), so its mark is
         not measured there. */
      const frame = [];
      /* While a run goes from 768 px the header has faded (release 80,
         H.3), and the run's own line ends on the column's right edge
         with its last icon, sound. */
      const faded = page.state === "run" && desk(w);
      if (!(page.practice && w <= 360) && !page.prefs?.hideUI && !faded) frame.push({ side: "left", items: [COL, MARK] });
      if (desk(w) && !faded) frame.push({ side: "right", items: [COL, THEME] });
      /* Since release 163 the run's own buttons fade with the header on a
         computer while you type (pages/practice.css, "While you type"),
         so nothing at the right edge is drawn to measure then. */

      const checks = [...frame, ...page.checks(w)];
      await drawn(p, checks);
      for (const c of checks) {
        const got = [];
        let missing = [];
        for (const [label, sel, kind, opt] of c.items) {
          const x = await p.evaluate(([s, k, side]) => window.__alEdge(s, k, side), [sel, kind, c.side]);
          if (x == null) { if (!opt) missing.push(label); continue; }
          got.push([label, x]);
        }
        const xs = got.map((g) => g[1]);
        const spread = xs.length ? Math.max(...xs) - Math.min(...xs) : 0;
        const what = c.items.map((i) => i[0]).join(", ");
        chk(!missing.length && spread <= 1, `${page.name} @${w}${page.state ? " (" + page.state + ")" : ""}: ${c.side} edges agree (${what})`,
          (missing.length ? "missing: " + missing.join(", ") + "; " : "") + got.map(([l, x]) => `${l} ${fmt(x)}`).join(", "));
      }
    } catch (e) {
      chk(false, `${page.name} @${w}: loads and measures`, e.message.split("\n")[0]);
    }
    await p.close();
  }
}
await browser.close();
if (process.env.WRITE_CLS) writeFileSync(process.env.WRITE_CLS, JSON.stringify(clsOut, null, 1));
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
