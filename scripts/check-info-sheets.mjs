#!/usr/bin/env node
/* check-info-sheets: help in place (release 41a; plans/boards.md, 41a.1
   and 41a.2, the owner's answers of 15 November 2026). Every information
   button opens a sheet on its page: a bottom sheet on a phone, the
   site's dialog on a wider screen, with a title, the opening paragraph
   of the guide's section, More in the guide and Close. With scripts off
   the button is a link to that section, at its article's address:
   /guide/<article>/ or /guide/<article>/#<id> (release 421; the words
   are those of the section on the whole guide, /guide/all/). The build writes the sheets
   (scripts/lib/guide-sheets.mjs, from eleventy.config.js); util/opens.js
   opens them.

   Node:
     A. The reader of the guide: a heading's opening paragraph, a closed
        section's, and a game's How to play under its heading make a
        sheet's words, with the links made plain words and the ids left
        out; a section that opens with a list, leads into one, or runs
        past three sentences is refused, and says so.
     B. The built site (SITE, or _site): on every page, every information
        button is a link to an article, /guide/<article>/ or
        /guide/<article>/#<id>, a built page that has the id (or, with no
        id, an article whose first heading is a section of the whole
        guide), and names a sheet on the same page (data-opens); each
        sheet is a .dialog.info-sheet labelled by its title, with words,
        More in the guide to the button's own address and Close, inside <main> (so the
        copy of Settings or Stats that opens over another page carries
        it), and no id is on a page twice. A sheet the build wrote holds
        its section's opening paragraph to the letter.
   Browser (BASE_URL; GT_ACCOUNTS=1 for a build with accounts):
     C. Every page with an information button, at 390 and 1440 px (each
        group of Settings and each report of Stats in turn; of a set of
        pages made from one template, such as the word lists, three):
        pressing
        each button that shows opens its sheet on the same page, at the
        same address, with a heading, words, and More in the guide to
        the button's address, and focus in the sheet. Under
        640 px it sits at the foot of the screen, the full width; wider,
        in the middle. More in the guide and Close are 44 px targets, and
        no text is under 12 px. Escape closes it, and so does Close, and
        focus is back on the button each time.
     D. The sheet's words are the opening paragraph of the section, as
        the whole guide page shows it.
     E. More in the guide opens the article at its section in the same
        tab, and Back returns to the page.
     F. Settings over another page: an information button opens its
        sheet over Settings, and Escape closes the sheet and leaves
        Settings open.
     G. Scripts off: every information button is a link, and pressing
        one opens the guide at its section.
     H. No page errors.

   Usage: node scripts/check-info-sheets.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-info-sheets.mjs
          SITE=<folder>  the build to read (default _site) */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { guideSection, sentences, MAX_SENTENCES } from "./lib/guide-sheets.mjs";
import { parse } from "./lib/command-index.mjs";
import { GUIDE_ALL, GUIDE_ALL_FILE, guideTable } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};
const few = (a, n = 4) => a.slice(0, n).join("; ") + (a.length > n ? `; and ${a.length - n} more` : "");

/* ---------------------------------------------------------------- A */
console.log("\nA. the reader of the guide");
{
  const g = [
    `<h2 id=one>One</h2><p>The <a href=/one/ >one page</a> holds <span id=x>one</span> thing. It is small.<p>More.`,
    `<h3 id=two>Two</h3><details class=article-more><summary>How to play</summary><p>Words fall. Type them.<ul><li>A</ul></details>`,
    `<details class=article-more id=three><summary>Three things</summary><p>A closed section opens here.</details>`,
    `<h3 id=list>List</h3><ul><li>A list first</ul>`,
    `<h3 id=lead>Lead</h3><p>It takes three ways:<ul><li>A</ul>`,
    `<h3 id=long>Long</h3><p>One. Two. Three. Four.`,
    `<h3 id=icon>Icon</h3><p>Press <svg class=icon><path d=M0></path></svg> and go on. Then stop.</p>`,
  ].join("");
  const one = guideSection(g, "one");
  chk(one.title === "One" && one.text === "<p>The one page holds <span>one</span> thing. It is small.</p>", "a heading's opening paragraph, its link made words and its id left out", JSON.stringify(one));
  const two = guideSection(g, "two");
  chk(two.title === "Two" && two.text === "<p>Words fall. Type them.</p>", "a game's How to play, inside a closed section under its heading", JSON.stringify(two));
  const three = guideSection(g, "three");
  chk(three.title === "Three things" && three.text === "<p>A closed section opens here.</p>", "a closed section with an id: its summary is the title", JSON.stringify(three));
  chk(/opens with a <ul>/.test(guideSection(g, "list").problem || ""), "a section that opens with a list is refused", JSON.stringify(guideSection(g, "list")));
  chk(/leads into a list/.test(guideSection(g, "lead").problem || ""), "an opening that leads into a list is refused");
  chk(/4 sentences/.test(guideSection(g, "long").problem || "") && MAX_SENTENCES === 3, "an opening of four sentences is refused", JSON.stringify(guideSection(g, "long")));
  chk(guideSection(g, "icon").text === "<p>Press <svg class=icon><path d=M0></path></svg> and go on. Then stop.</p>", "a drawing inside a paragraph stays in it", JSON.stringify(guideSection(g, "icon")));
  chk(/no element/.test(guideSection(g, "nowhere").problem || ""), "an id the guide does not have is refused");
  chk(sentences("<p>One “two.” Three? Yes.</p>") === 3, "sentences are counted after quotes");
}

/* ---------------------------------------------------------------- B */
console.log("\nB. the built site: every button, every sheet");
const files = [];
(function walk(dir) {
  if (!existsSync(dir)) return;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!/^(og|data|assets|_)/.test(e.name) || dir !== SITE) walk(p); }
    else if (e.name.endsWith(".html")) files.push(p);
  }
})(SITE);
const urlOf = (f) => "/" + relative(SITE, f).replace(/\\/g, "/").replace(/index\.html$/, "");
const guideFile = join(SITE, GUIDE_ALL_FILE);
const guideHtml = existsSync(guideFile) ? readFileSync(guideFile, "utf8") : "";
chk(!!guideHtml, `the built whole guide is read (${SITE})`, "build the site first");
/* An article's address, and the section of the whole guide it names: the
   id after the #, or, for the article's own page, the id the front
   page's table (script#guide-moved) sends to it with no # of its own. */
const frontFile = join(SITE, "guide", "index.html");
const table = existsSync(frontFile) ? guideTable(readFileSync(frontFile, "utf8")) : {};
const ARTICLE = /^\/guide\/([\w-]+)\/(?:#([\w-]+))?$/;
const articleIds = new Map();
const idsOfArticle = (slug) => {
  if (!articleIds.has(slug)) {
    const f = join(SITE, "guide", slug, "index.html");
    articleIds.set(slug, existsSync(f) ? new Set([...readFileSync(f, "utf8").matchAll(/\sid=(?:"([^"]+)"|([^\s>"]+))/g)].map((m) => m[1] || m[2])) : null);
  }
  return articleIds.get(slug);
};
const guideIds = new Set([...guideHtml.matchAll(/\sid=(?:"([^"]+)"|([^\s>"]+))/g)].map((m) => m[1] || m[2]));
const firstOf = new Map();
for (const [id, v] of Object.entries(table)) if (typeof v === "string" && !v.includes("#") && guideIds.has(id)) firstOf.set(v, id);
const sectionOf = (href) => { const m = ARTICLE.exec(href); return m ? (m[2] || firstOf.get(m[1]) || null) : null; };
/* The minifier may write the attributes in either order. */
const builtAccounts = /<meta\b[^>]*\bname="?gt-api\b/.test(guideHtml);
chk(builtAccounts === ACCOUNTS, `the build is the one asked for (accounts ${ACCOUNTS ? "on" : "off"})`, `the built guide is from a build with accounts ${builtAccounts ? "on" : "off"}`);

/* The pages are minified (attributes sorted and unquoted, optional end
   tags left out), so they are read as a tree (lib/command-index.mjs). */
function* walk(node) { for (const k of node.kids) { if (typeof k === "string") continue; yield k; yield* walk(k); } }
/* A page's own elements: what sits inside a <template> is not in the
   page until a script copies it out (the town's panels, release 431,
   partials/town/panels.njk), and is checked where it shows. */
function* walkPage(node) { for (const k of node.kids) { if (typeof k === "string" || k.tag === "template") continue; yield k; yield* walkPage(k); } }
const cls = (n, c) => (" " + (n.attrs.class || "") + " ").includes(" " + c + " ");
const textOf = (n) => n.kids.map((k) => (typeof k === "string" ? k : (k.tag === "script" || k.tag === "style" ? "" : textOf(k)))).join("");
const clean = (t) => String(t || "").replace(/\s+/g, " ").trim();
const inside = (n, tag) => { for (let x = n.parent; x; x = x.parent) if (x.tag === tag) return x; return null; };
const plainOf = (html) => clean(textOf(parse(html)));

const pages = [];            // [{ url, n }]
const bad = { link: [], target: [], sheet: [], shape: [], words: [], dup: [], main: [], tip: [] };
let buttons = 0, sheets = 0, built = 0, tips = 0;
for (const f of files) {
  const html = readFileSync(f, "utf8");
  if (!html.includes("info-btn")) continue;
  const url = urlOf(f);
  const root = parse(html);
  /* The page, and apart from it each sheet a town panel copies in from
     its <template> (release 431): checked as the old pages were. */
  const units = [{ url, all: [...walkPage(root)], page: true },
    ...[...walk(root)].filter((t) => t.tag === "template" && t.attrs["data-panel"])
      .map((t) => ({ url: `${url} (the panel ${t.attrs["data-panel"]})`, all: [...walk(t)], page: false }))];
  for (const { url, all, page } of units) {
  const ids = new Map();
  for (const n of all) if (n.attrs.id) ids.set(n.attrs.id, [...(ids.get(n.attrs.id) || []), n]);
  let n = 0;
  for (const a of all) {
    if (!cls(a, "info-btn")) continue;
    if (cls(a, "info-btn--tip")) {
      // A tip (release 354) is a button that shows a tooltip, not a link to a sheet: it needs a name and words.
      tips++;
      if (a.tag !== "button" || !(a.attrs["aria-label"] || "").trim() || !(a.attrs["data-tip"] || "").trim() || a.attrs.href) bad.tip.push(`${url} <${a.tag}> ${a.attrs["aria-label"] || "(no name)"}`);
      continue;
    }
    n++; buttons++;
    const href = a.attrs.href || "";
    const hm = ARTICLE.exec(href);
    if (a.tag !== "a" || !hm || ["topics", "a-z", "all"].includes(hm[1])) { bad.link.push(`${url} <${a.tag}> ${href || "(no href)"}`); continue; }
    const section = sectionOf(href);
    const there = idsOfArticle(hm[1]);
    if (!there || (hm[2] && !there.has(hm[2])) || !section || !guideIds.has(section)) bad.target.push(`${url} ${href}`);
    const opens = a.attrs["data-opens"];
    const d = opens && (ids.get(opens) || [])[0];
    if (!opens || !d || d.tag !== "dialog") { bad.sheet.push(`${url} ${href}: ${opens ? `no sheet #${opens}` : "names no sheet"}`); continue; }
    if (!inside(d, "main")) bad.main.push(`${url} #${opens}`);
    const guide = d.attrs["data-guide"];
    const parts = [...walk(d)];
    const title = parts.find((x) => x.tag === "h2" && x.attrs.id === `${opens}-title`);
    const text = parts.find((x) => cls(x, "info-sheet__text"));
    const more = parts.find((x) => x.tag === "a" && x.parent && cls(x.parent, "info-sheet__more"));
    const close = parts.find((x) => x.tag === "button" && cls(x, "info-sheet__close") && "data-closes" in x.attrs && clean(textOf(x)) === "Close");
    const shape = {
      dialog: cls(d, "dialog") && cls(d, "info-sheet"), label: d.attrs["aria-labelledby"] === `${opens}-title`,
      guide: !!guide && guideIds.has(guide), title: !!(title && clean(textOf(title))), text: !!(text && clean(textOf(text))),
      more: !!(more && more.attrs.href === href && clean(textOf(more)) === "More in the guide"), close: !!close,
    };
    if (Object.values(shape).some((v) => !v)) { bad.shape.push(`${url} #${opens} ${JSON.stringify(shape)}`); continue; }
    /* A sheet the build wrote: its section's title and opening paragraph,
       to the letter. */
    if (opens.endsWith(`-info-${guide}`)) {
      built++;
      const s = guideSection(guideHtml, guide);
      if (s.problem || plainOf(s.title) !== clean(textOf(title)) || plainOf(s.text) !== clean(textOf(text))) bad.words.push(`${url} #${guide}${s.problem ? ": " + s.problem : ""}`);
    }
    /* A sheet a page writes may hold openings of the guide (Settings' i
       box, release 222): each one filled, to the letter. */
    for (const o of parts.filter((x) => x.tag === "span" && x.attrs["data-guide-opening"])) {
      const gid = o.attrs["data-guide-opening"];
      const s = guideSection(guideHtml, gid);
      built++;
      if (s.problem || !clean(textOf(o)) || plainOf(s.text) !== clean(textOf(o))) bad.words.push(`${url} #${opens} holds #${gid}${s.problem ? ": " + s.problem : ""}`);
    }
  }
  sheets += all.filter((x) => x.tag === "dialog" && cls(x, "info-sheet")).length;
  const twice = [...ids].filter(([, v]) => v.length > 1).map(([id]) => id);
  if (twice.length) bad.dup.push(`${url}: ${few(twice, 3)}`);
  if (n && page) pages.push({ url, n });
  }
}
chk(pages.length >= (ACCOUNTS ? 150 : 140) && buttons >= pages.length, `information buttons are found (${buttons} on ${pages.length} pages)`, String(pages.length));
chk(!bad.link.length, "every information button is a link to a section of the guide", few(bad.link));
chk(!bad.target.length, "every one leads to an id the built guide has", few(bad.target));
chk(!bad.sheet.length, "every one names a sheet on its own page", few(bad.sheet));
chk(!bad.shape.length, `every sheet is the information sheet: a dialog labelled by its title, with words, More in the guide to its section, and Close (${sheets} sheets)`, few(bad.shape, 3));
chk(!bad.main.length, "every sheet is inside the page's <main>", few(bad.main));
chk(!bad.tip.length, `every tip button (${tips}) is a <button> with a name and its words, and no link`, few(bad.tip));
chk(built > 0 && !bad.words.length, `every sheet the build wrote holds its section's opening paragraph to the letter (${built})`, few(bad.words));
chk(!bad.dup.length, "no id is on a page twice", few(bad.dup));
const pageKinds = new Map();
for (const p of pages) { const k = p.url.split("/").filter(Boolean)[0] || "home"; if (!pageKinds.has(k)) pageKinds.set(k, p.url); }

/* ---------------------------------------------------------------- browser */
if (B && pages.length) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const SIZES = [{ width: 390, height: 844 }, { width: 1440, height: 900 }];
  const newPage = async (viewport, opts = {}) => {
    const ctx = await browser.newContext({ viewport, serviceWorkers: "block", hasTouch: viewport.width < 768, isMobile: false, reducedMotion: "reduce", ...opts });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${p.url().replace(B, "")}: ${e.message}`));
    return { ctx, p };
  };

  /* The guide's opening paragraphs, as the guide page shows them. */
  const shown = new Map();
  {
    const { ctx, p } = await newPage(SIZES[1]);
    await p.goto(B + GUIDE_ALL, { waitUntil: "load" });
    const all = [...new Set(guideIds)];
    const got = await p.evaluate((ids) => {
      const out = {};
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el || !/^(H2|H3|H4|DETAILS)$/.test(el.tagName)) continue;
        let n = el.tagName === "DETAILS" ? el.querySelector(":scope > summary") : el;
        let para = null;
        for (let k = n.nextElementSibling; k; k = k.nextElementSibling) {
          if (k.tagName === "DETAILS") { k = k.querySelector(":scope > summary"); if (!k) break; continue; }
          if (k.tagName === "P") para = k;
          break;
        }
        if (para) out[id] = para.textContent.replace(/\s+/g, " ").trim();
      }
      return out;
    }, all);
    for (const [k, v] of Object.entries(got)) shown.set(k, v);
    await ctx.close();
  }

  /* Press every information button that shows, and close its sheet
     with Escape, then with Close. */
  const C = { open: [], where: [], words: [], esc: [], close: [], seen: 0, d: [], none: [], size: [], look: [], waits: [] };
  async function pressAll(p, url, vw, scope = "") {
    const was = C.seen;
    const list = await p.$$eval("a.info-btn", (els) => els.map((a, i) => ({ i, shows: a.getClientRects().length > 0 && getComputedStyle(a).visibility !== "hidden" && !a.closest("[inert], [hidden]"), opens: a.dataset.opens || "", href: a.getAttribute("href") })));
    for (const b of list.filter((x) => x.shows)) {
      const tag = `${vw}px ${url}${scope} ${b.href}`;
      const el = (await p.$$("a.info-btn"))[b.i];
      for (const how of ["escape", "close"]) {
        const before = await p.evaluate(() => location.href);
        try { await el.click({ timeout: 15000 }); } catch (e) { C.open.push(`${tag}: ${e.message.split("\n")[0]}`); break; }
        const s = await p.waitForFunction((id) => { const d = document.getElementById(id); return d && d.open; }, b.opens, { timeout: 8000 }).then(() => true, () => false);
        const st = await p.evaluate(({ id, before }) => {
          const d = document.getElementById(id);
          if (!d) return { none: true };
          const r = d.getBoundingClientRect();
          const t = d.querySelector(".info-sheet__title"), w = d.querySelector(".info-sheet__text"), m = d.querySelector(".info-sheet__more a");
          return {
            same: location.href === before, open: d.open, modal: d.matches(":modal"),
            title: t ? t.textContent.trim() : "", label: d.getAttribute("aria-labelledby") === (t && t.id),
            words: w ? w.textContent.replace(/\s+/g, " ").trim() : "", more: m ? m.getAttribute("href") : "",
            focus: d.contains(document.activeElement), guide: d.dataset.guide,
            targets: [m, d.querySelector(".info-sheet__close")].every((e) => e && e.getBoundingClientRect().height >= 44 && e.getBoundingClientRect().width >= 44),
            small: [...d.querySelectorAll(".info-sheet__text *, .info-sheet__text, .info-sheet__title")].some((e) => parseFloat(getComputedStyle(e).fontSize) < 12),
            /* A sheet's list of terms is never plain text (the owner,
               December 9, 2026: "no information modal may look plainly
               formatted"): each term bold, its words under it, a hairline
               between items (components/info-button.css). */
            help: [...d.querySelectorAll("dl")].map((dl) => {
              const dts = [...dl.querySelectorAll("dt")].filter((e) => e.getClientRects().length), cls = dl.className || "dl";
              const dt = dts[0], dd = dt && dt.parentElement.querySelector("dd");
              const row = dt && dt.parentElement !== dl ? dt.parentElement : null;
              const second = dts[1] && dts[1].parentElement !== dl ? dts[1].parentElement : null;
              return {
                cls,
                bold: dts.every((e) => parseInt(getComputedStyle(e).fontWeight, 10) >= 600),
                stacked: !dd || dd.getBoundingClientRect().top >= dt.getBoundingClientRect().bottom - 1,
                apart: !second || parseFloat(getComputedStyle(second).borderTopWidth) >= 1,
                you: dl.classList.contains("you-help"),
              };
            }),
            ledeSize: (() => { const l = d.querySelector(".info-sheet__lede"); return l ? parseFloat(getComputedStyle(l).fontSize) : 0; })(),
            bodySize: parseFloat(getComputedStyle(d.querySelector(".info-sheet__text") || d).fontSize),
            left: Math.round(r.left), right: Math.round(innerWidth - r.right), bottom: Math.round(innerHeight - r.bottom), top: Math.round(r.top), width: Math.round(r.width), vw: innerWidth,
          };
        }, { id: b.opens, before });
        C.seen++;
        const moreId = sectionOf(st.more || "");
        if (!s || st.none || !st.open || !st.modal || !st.same || !st.title || !st.label || !st.words || st.more !== b.href || !moreId || !guideIds.has(moreId) || !st.focus) C.open.push(`${tag}: ${JSON.stringify(st)}`);
        const placed = vw < 640 ? (st.bottom <= 1 && st.left <= 1 && st.right <= 1) : (st.left > 40 && Math.abs(st.left - st.right) <= 2 && st.bottom > 0 && st.top > 0);
        if (!placed) C.where.push(`${tag}: ${JSON.stringify({ left: st.left, right: st.right, top: st.top, bottom: st.bottom })}`);
        for (const h of st.help || []) {
          if (!h.bold || !h.stacked || (h.you && !h.apart)) C.look.push(`${tag} dl.${h.cls}: ${JSON.stringify(h)}`);
        }
        if (st.ledeSize && st.ledeSize <= st.bodySize) C.look.push(`${tag}: the lede is no larger than the words (${st.ledeSize} px)`);
        if (!st.targets || st.small) C.size.push(`${tag}: ${JSON.stringify({ targets: st.targets, small: st.small })}`);
        if (how === "escape") {
          /* The words: the section's opening paragraph, as the guide shows it,
             for a sheet the build wrote. */
          if (b.opens.endsWith(`-info-${st.guide}`)) { C.d.push(st.guide); if (shown.get(st.guide) !== st.words) C.words.push(`${tag}: ${JSON.stringify([st.words.slice(0, 80), (shown.get(st.guide) || "(none)").slice(0, 80)])}`); }
          await p.keyboard.press("Escape");
        } else {
          await p.click(`#${b.opens} .info-sheet__close`);
        }
        /* Generous waits: the gate runs beside others on a busy machine. */
        const after = await p.waitForFunction((id) => !document.getElementById(id).open, b.opens, { timeout: 8000 }).then(() => true, () => false);
        const back = await p.waitForFunction((i) => document.activeElement === document.querySelectorAll("a.info-btn")[i], b.i, { timeout: 3000 }).then(() => true, () => false);
        if (!after || !back) (how === "escape" ? C.esc : C.close).push(`${tag}: ${JSON.stringify({ closed: after, focusBack: back })}`);
      }
    }
    return C.seen - was;
  }

  const visit = async (vw, url) => {
    const { ctx, p } = await newPage(vw);
    try {
      await p.goto(B + url, { waitUntil: "load" });
      await p.waitForTimeout(250);
      if (url === "/settings/") {
        /* Each group is a page of its own since release 128. */
        const groups = await p.evaluate(async () => (await (await fetch("/data/settings.json")).json()).where.groups);
        for (const g of groups) {
          await p.goto(`${B}/settings/${g}/`, { waitUntil: "load" });
          await p.waitForTimeout(250);
          await pressAll(p, `/settings/${g}/`, vw.width);
        }
      } else if (url === "/stats/") {
        const views = await p.$$eval("[data-stats-view]", (els) => els.map((e) => e.id));
        await pressAll(p, url, vw.width);
        for (const v of views.filter((x) => x !== "summary")) {
          await p.goto(B + url + "#" + v, { waitUntil: "load" });
          await p.waitForTimeout(250);
          await pressAll(p, url, vw.width, "#" + v);
        }
      } else if (!(await pressAll(p, url, vw.width))) {
        /* With accounts on, the board on /leaderboards/, the card on
           /u/ and the league head on /leagues/ (release 55) stay hidden until the account service answers, and this
           gate starts none: their buttons are read in B, not pressed. */
        const waits = (ACCOUNTS && await p.$$eval("a.info-btn", (els) => els.length > 0 && els.every((a) => a.closest("#lb-board[hidden], #u-card[hidden], #wl-head[hidden]"))))
          /* A book's details hold two (release 292): they show when the
             details open, which check-book-page G presses. */
          || await p.$$eval("a.info-btn", (els) => els.length > 0 && els.every((a) => a.closest("#book-details:not([open])")));
        (waits ? C.waits : C.none).push(`${vw.width}px ${url}`);
      }
    } catch (e) {
      C.open.push(`${vw.width}px ${url}: ${e.message.split("\n")[0]}`);
    }
    await ctx.close();
  };

  /* Pages made many times from one template (the word lists, the pages
     of a long list, the drills of each language, the shelves) are
     pressed three at a time, the first, the middle and the last; B has
     read every one. INFO_SHEETS_ALL=1 presses them all. */
  const sets = new Map();
  for (const x of pages) { const parts = x.url.split("/").filter(Boolean); const k = `${parts[0] || ""}/${parts.length}`; sets.set(k, [...(sets.get(k) || []), x.url]); }
  const visitList = process.env.INFO_SHEETS_ALL === "1" ? pages.map((x) => x.url)
    : [...sets.values()].flatMap((u) => (u.length > 4 ? [...new Set([u[0], u[Math.floor(u.length / 2)], u[u.length - 1]])] : u));
  console.log(`\nC and D. ${visitList.length} of the ${pages.length} pages with an information button, at 390 and 1440 px`);
  for (const vw of SIZES) {
    const queue = [...visitList];
    const workers = Array.from({ length: 3 }, async () => { while (queue.length) await visit(vw, queue.shift()); });
    await Promise.all(workers);
  }
  chk(C.seen >= visitList.length * 2 && !C.open.length, `pressing each one opens its sheet on the same page, at the same address, with a heading, words and More in the guide to a section the guide has, and focus in it (${C.seen} presses)`, few(C.open, 3));
  chk(!C.look.length, "every list of terms in a sheet is styled: each term bold, its words under it, a hairline between the items of a help list, and a lede larger than the words", few(C.look, 3));
  chk(!C.none.length, "on every page an information button shows", few(C.none));
  if (C.waits.length) console.log(`  note: not pressed, waiting on the account service: ${C.waits.join(", ")}`);
  chk(!C.where.length, "under 640 px the sheet sits at the foot of the screen, the full width; wider, in the middle", few(C.where, 3));
  chk(!C.size.length, "More in the guide and Close are 44 px targets, and no text in the sheet is under 12 px", few(C.size, 3));
  chk(!C.esc.length, "Escape closes it, and focus is back on the button", few(C.esc, 3));
  chk(!C.close.length, "Close closes it, and focus is back on the button", few(C.close, 3));
  chk(C.d.length > 0 && !C.words.length, `D. the words are the opening paragraph of the section, as the guide page shows it (${new Set(C.d).size} sections)`, few(C.words, 3));

  console.log("\nE. More in the guide");
  {
    const url = pageKinds.get("games") || pages[0].url;
    const { ctx, p } = await newPage(SIZES[0]);
    await p.goto(B + url, { waitUntil: "load" });
    const b = await p.$("a.info-btn");
    const id = await b.getAttribute("data-opens");
    await b.click();
    await p.waitForSelector(`#${id}[open]`);
    const href = await p.getAttribute(`#${id} .info-sheet__more a`, "href");
    await Promise.all([p.waitForNavigation({ waitUntil: "load" }), p.click(`#${id} .info-sheet__more a`)]);
    const at = await p.evaluate(() => ({ path: location.pathname, hash: location.hash, there: location.hash ? !!document.getElementById(location.hash.slice(1)) : !!document.querySelector("main h1") }));
    const tabs = ctx.pages().length;
    await p.goBack({ waitUntil: "load" });
    const backAt = await p.evaluate(() => location.pathname);
    chk(at.path + at.hash === href && ARTICLE.test(href) && at.there && tabs === 1, `it opens the article at the section, in the same tab (${url} to ${href})`, JSON.stringify({ ...at, tabs }));
    chk(backAt === url, "Back returns to the page", backAt);
    await ctx.close();
  }

  console.log("\nF. Settings over another page");
  for (const vw of SIZES) {
    const { ctx, p } = await newPage(vw);
    await p.goto(B + "/lessons/", { waitUntil: "load" });
    await p.waitForTimeout(300);
    await p.evaluate(() => { const a = document.createElement("a"); a.href = "/settings/#sound"; a.id = "gate-settings-link"; a.textContent = "Settings"; document.querySelector("main").prepend(a); });
    await p.click("#gate-settings-link");
    const ready = await p.waitForSelector('#gt-panel[open][data-panel="settings"][data-ready]', { timeout: 15000 }).then(() => true, () => false);
    await p.waitForTimeout(400);
    /* Since release 222 a group's page has one i button, beside its large title. */
    const btn = await p.$("#gt-panel .settings-group-head a.info-btn");
    let st = { ready };
    if (btn) {
      const id = await btn.getAttribute("data-opens");
      await btn.click();
      const open = await p.waitForSelector(`#gt-panel #${id}[open]`, { timeout: 3000 }).then(() => true, () => false);
      st = { ...st, id, open, path: await p.evaluate(() => location.pathname), dialogs: await p.evaluate(() => document.querySelectorAll("dialog[open]").length) };
      await p.keyboard.press("Escape");
      await p.waitForTimeout(300);
      st.after = await p.evaluate((i) => ({ sheet: document.getElementById(i).open, panel: document.getElementById("gt-panel").open }), id);
    }
    chk(st.open && st.dialogs === 2 && st.after && !st.after.sheet && st.after.panel, `${vw.width} px: Sound's information button opens its sheet over Settings, and Escape closes the sheet alone`, JSON.stringify(st));
    await ctx.close();
  }

  console.log("\nG. scripts off");
  {
    const { ctx, p } = await newPage(SIZES[1], { javaScriptEnabled: false });
    const wrong = [];
    for (const [, url] of pageKinds) {
      await p.goto(B + url, { waitUntil: "load" });
      const list = await p.$$eval("a.info-btn", (els) => els.map((a) => ({ tag: a.tagName, href: a.getAttribute("href"), shows: a.getClientRects().length > 0 })));
      if (!list.length || list.some((x) => x.tag !== "A" || !ARTICLE.test(x.href || ""))) { wrong.push(`${url}: ${JSON.stringify(list.slice(0, 2))}`); continue; }
      const first = list.findIndex((x) => x.shows);
      if (first < 0) continue;
      const href = list[first].href;
      await Promise.all([p.waitForNavigation({ waitUntil: "load" }), (await p.$$("a.info-btn"))[first].click()]);
      const at = await p.evaluate(() => location.pathname + location.hash);
      if (at !== href) wrong.push(`${url}: went to ${at}, not ${href}`);
    }
    chk(!wrong.length, `every information button is a link, and pressing one opens the guide at its section (${pageKinds.size} kinds of page)`, few(wrong, 3));
    await ctx.close();
  }

  chk(!errors.length, "H. no page errors", few([...new Set(errors)], 3));
  await browser.close();
} else if (!B) {
  console.log("\n(BASE_URL not set: the browser checks C to H are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
