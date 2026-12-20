#!/usr/bin/env node
/* The contents component (partials/contents.njk, assets/js/contents.js,
   pages/contents.css; plans/options.md, section 11, item 1, the owner's
   decision of 1 November 2026). No page uses it now; both have left.

   Settings used this component until 13 November 2026. Its list of ten
   groups is now the page itself (plans/quiet.md, S1), with no Sections
   sheet, so nothing in it is deeper than two levels; check-settings-page
   tests that list. This gate holds Settings to having left: it includes
   no contents, and marks nothing for the list maker in the parts that
   have been rebuilt.

   Stats left the component on 13 November 2026 (plans/quiet.md, T1 and
   T6): it is a summary and reports, one shown at a time (ten reports in
   three groups since release 30, plans/boards.md, S1, and eleven with
   Endurance since release 33), and its
   list of reports is its own (stats.njk, stats/views.js). This gate
   still holds what the component gave Stats: every older address lands
   on its part (M, below).

   Node half (always):
     S. The source: both pages include the one partial and neither keeps
        another contents list, or a list of its own sections: the list is
        made from the page when it is built (lib/contents-list.js, the
        "contents-list" transform; notes/settings-stats-sections.md); the
        component's styles ride in those two pages' stylesheets and no
        other; npm run contents runs this gate.
     T. The list maker, on a page of its own: categories and their parts,
        nested, in page order, each named by its heading or its own
        shorter label, the first marked and named on the button; a mark
        with no id or no heading stops the build.
   Browser half (with BASE_URL), on /stats/ (with a few hundred runs, so
   every section is drawn) and on /settings/:
     A. Every heading of a category (h2) and of a part of one (h3) is
        listed, in page order, under the words of its heading (or a
        shorter label the page gives it), each part under its category;
        every link names a section of the page.
     B. A wide screen (1440x900): a sidebar, a navigation landmark with a
        name, no Sections button; the sidebar stays in view, just under
        the header, as the page scrolls.
     C. The section in view is the one marked (aria-current="true", one
        link at a time) as the page scrolls, or a part of it whose top is
        just under it; the button names the category; the last is marked
        at the bottom.
     D. A link moves focus to its section's heading, scrolls the section
        to just under the header, puts it in the address and marks it,
        by mouse and by keyboard; a last section too short to reach the
        top stays marked until the page is moved.
     E. A long list in a short window (1440x600, Stats) scrolls within
        itself, and the marked link stays in its view.
     F. A phone (390x844): a slim bar that stays under the header, a
        Sections button that names the section in view, no list beside
        the page.
     G. The phone's sheet: Sections opens a modal dialog named Sections
        holding the same links, the one in view marked and focused; it
        closes on Escape, a tap outside it, its Close button and a swipe
        down, each time with focus back on Sections and the list back
        beside the page; a link closes it, moves focus to its heading and
        lands clear of the bar.
     H. No layout shift: the component's room is there from the first
        paint. With its script held back, the bar or sidebar and the page
        beside it sit exactly where they sit with it, at 390 and 1440 px,
        and no shift as the page loads comes from the component.
     I. 320 px wide: nothing runs off the side, the sheet's rows fit. On
        a screen 256 px tall (400% zoom) nothing stays in view, and every
        row of the sheet can be scrolled to.
     J. Reduced motion: the sheet appears at once, and a link jumps
        without a smooth scroll.
     K. Paper: the component is not printed and the page takes the width.
     L. A section named in the address (Stats): it lands clear of the
        header on load and stays there while the charts fill in; a later
        change of address goes there too, with focus on its heading.

   Usage: node scripts/check-contents.mjs                 (node half)
          BASE_URL=http://127.0.0.1:8765 npm run contents  (both) */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { pageSource } from "./lib/page-source.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}
const read = (p) => readFileSync(join(ROOT, p), "utf8");

/* ── S. the source ──────────────────────────────────────────────────── */
console.log("\nS. the source");
{
  const stats = read("src/stats.njk");
  const settings = pageSource("src/settings.njk");
  chk(!/partials\/contents\.njk"\s*%\}|data-contents-level/.test(stats), "Stats no longer uses the component: its reports are its own list (plans/quiet.md, T1)");
  chk((stats.match(/data-stats-view/g) || []).length >= 13 && /class="stats-nav"/.test(stats) && ["progress", "endurance-report", "training-report", "habits", "by-kind", "keys-and-fingers", "errors", "letters-and-words", "runs-and-bests", "library-stats", "by-work", "games", "achievements"].every((id) => new RegExp(`id: "${id}"`).test(stats) && new RegExp(`<section class="stats-view[^"]*" id="${id}"`).test(stats)), "Stats is a summary and thirteen reports, each a view, listed in one navigation");
  chk(!/\{%\s*include\s+"partials\/contents\.njk"\s*%\}/.test(settings) && !/data-contents-list|settings-sections-toggle/.test(settings) && /id="start-here"/.test(settings),
    "Settings includes no contents and has no Sections sheet: its list of groups is the page");
  const cfg = read("eleventy.config.js");
  const bundles = cfg.split("const PAGE_BUNDLES = {")[1].split("};")[0];
  const holders = [...bundles.matchAll(/(\w+):\s*\[([^\]]*)\]/g)].filter((m) => m[2].includes("pages/contents.css")).map((m) => m[1]);
  chk(holders.sort().join() === "settings,stats", "the component's styles ride in the stats and settings stylesheets only", holders.join(", "));
  chk(/"contents":\s*"node scripts\/check-contents\.mjs"/.test(read("package.json")), "npm run contents runs this gate");
  chk(/data-contents-list><\/ul>/.test(read("src/_includes/partials/contents.njk")) && !/contents\.items/.test(read("src/_includes/partials/contents.njk")), "the partial leaves the list for the page to fill");
  chk(/addTransform\("contents-list"[\s\S]{0,300}fillContents\(content\)/.test(cfg) && cfg.indexOf('addTransform("contents-list"') < cfg.indexOf('addTransform("curly-copy"'), "the build fills it, before the quotes are curled");
}

/* ── T. the list maker ──────────────────────────────────────────────── */
console.log("\nT. the list maker");
{
  const { fillContents, contentsEntries } = await import(join(ROOT, "lib/contents-list.js"));
  const page = `<div data-contents><button><span class="contents__now" data-contents-now></span></button><nav><ul class="contents__list" data-contents-list></ul></nav></div>
    <main><section id="one" data-contents-level="1"><h2 id="one-h">One &amp; <span class="x">only</span></h2>
      <div id="a" data-contents-level="2"><h3>Part A</h3><h4>not listed</h4></div>
      <div id="b" data-contents-level="2" data-contents-label="Short B"><div><h3>A much longer part B</h3></div></div></section>
    <section id="two" data-contents-level="1"><header><h2>Two</h2></header><h3>A heading that is not marked</h3></section></main>`;
  const out = fillContents(page);
  const links = [...out.matchAll(/<a class="([^"]+)" href="#([^"]+)"( aria-current="true")?>([^<]*)<\/a>/g)].map((m) => `${m[1].includes("--sub") ? "  " : ""}${m[2]}=${m[4]}${m[3] ? "*" : ""}`);
  chk(JSON.stringify(links) === JSON.stringify(["one=One &amp; only*", "  a=Part A", "  b=Short B", "two=Two"]), "categories and parts, in page order, named by their headings or their own label, the first marked", JSON.stringify(links));
  chk(/<li><a[^>]*#one[^>]*>[^<]*<\/a><ul class="contents__sub"><li>[\s\S]*?<\/ul><\/li><li><a[^>]*#two/.test(out), "each category's parts are a list inside its item");
  chk(/data-contents-now>One &amp; only<\/span>/.test(out), "the button names the first category");
  chk(fillContents("<p>no contents here</p>") === "<p>no contents here</p>", "a page without contents is left as it was");
  let threw = 0;
  for (const bad of ['<ul data-contents-list></ul><div data-contents-level="1"><h2>No id</h2></div>', '<ul data-contents-list></ul><div id="x" data-contents-level="1"><p>no heading</p></div>']) {
    try { fillContents(bad); } catch { threw++; }
  }
  chk(threw === 2, "a mark with no id, or with no heading to name it, stops the build");
  chk(contentsEntries(page).length === 4, "only what is marked is listed");
}

if (!B) {
  console.log("\nBASE_URL is not set: the browser half (A to L) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

/* Runs enough to draw every section of the stats page. */
function runs(n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const wpm = 40 + ((i * 37) % 60);
    out.push({ id: `s_c${i}`, at: new Date(Date.UTC(2026, 5, 1) + i * 5 * 3600e3).toISOString(), mode: i % 3 ? "time" : "words",
      duration: i % 3 ? 30 : undefined, wpm, raw: wpm + 4, acc: 92 + (i % 8), cons: 70, chars: 200, correctChars: 190, errors: 10,
      lang: "en-1k", layout: "qwerty", ms: 30000 });
  }
  return out.reverse();
}
const SEED = runs(240);

/* The two pages, and what counts as a section heading on each: every h2
   of the page's own column (a category, and Settings' Start here), and
   the h3 of every part of one (a report on Stats, a group on Settings). */
const PAGES = [
];

async function open(pg, { viewport = DESK, mobile = false, reducedMotion = "no-preference", path = pg.path, block = false, init = null } = {}) {
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block", reducedMotion });
  /* Only this server: the optional fonts and analytics are elsewhere. */
  await ctx.route("**/*", (r) => {
    const u = r.request().url();
    if (!u.startsWith(B)) return r.abort();
    if (block && /\/assets\/js\/contents\.js/.test(u)) return r.abort();
    return r.continue();
  });
  if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage();
  if (!block) p.on("pageerror", (e) => errors.push(`${pg.name} ${viewport.width}: ${String(e.message || e).slice(0, 160)}`));
  if (pg.seed) {
    await p.goto(B + "/privacy/", { waitUntil: "load" });
    await p.evaluate(async (rows) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => { x.sessions = rows; x.lifetime = Object.assign(x.lifetime || {}, { sessions: rows.length, bestWpm: 99 });
      /* A best and a missed word: Personal bests and Missed words are left out of Stats until there is one (December 9, 2026), and these links need the parts to exist. */
      x.testBests = { "time:30|en-1k|-|standard|qwerty": { wpm: 70, acc: 98, at: new Date().toISOString() } };
      x.missedWords = { their: { n: 3, last: Date.now(), since: Date.now() } };
      return x; });
    }, SEED);
  }
  await p.goto(B + path, { waitUntil: "load" });
  await p.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
  await p.waitForTimeout(400);
  return { ctx, p };
}
/* Wait for a scroll (smooth, unless reduced motion) to come to rest. */
async function settle(p) {
  let last = -1;
  for (let i = 0; i < 30; i++) {
    const y = await p.evaluate(() => window.scrollY);
    if (y === last) return;
    last = y;
    await p.waitForTimeout(150);
  }
}
const frames = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
/* The words of the category a link sits under (itself, for a category):
   what the Sections button names. */
const categoryOf = (p, id, href) => p.evaluate(([id, href]) => {
  const a = document.querySelector(`#${id}-bar .contents__link[href="${href}"]`);
  const sub = a.closest(".contents__sub");
  return (sub ? sub.closest("li").querySelector(":scope > .contents__link") : a).textContent.trim();
}, [id, href]);
const marked = (p, id) => p.evaluate((id) => [...document.querySelectorAll(`#${id}-bar .contents__link[aria-current]`)].map((a) => a.getAttribute("href") + "=" + a.getAttribute("aria-current")), id);
/* The heading, the bar and the header, as the page stands. */
const where = (p, pg, hash) => p.evaluate(([id, hash]) => {
  const el = document.getElementById(hash.slice(1));
  const a = document.activeElement;
  const bar = document.getElementById(`${id}-bar`);
  const sticky = getComputedStyle(bar).position === "sticky" && getComputedStyle(document.querySelector(`#${id}-bar .contents__toggle`)).display !== "none";
  return {
    /* The heading is what the list puts under the header: a group of
       Settings is a card with room above its heading, and its edge may
       sit a little under the header. */
    top: Math.round((/^H[1-6]$/.test(el.tagName) ? el : (el.querySelector("h2, h3") || el)).getBoundingClientRect().top),
    header: Math.round(document.getElementById("site-header").getBoundingClientRect().bottom),
    bar: sticky ? Math.round(bar.getBoundingClientRect().bottom) : null,
    focusInSection: el.contains(a) && /^H[23]$/.test(a.tagName),
    focus: a.tagName + (a.id ? "#" + a.id : "") + " " + (a.textContent || "").trim().slice(0, 30),
    hash: location.hash,
  };
}, [pg.id, hash]);

try {
  for (const pg of PAGES) {
    console.log(`\n========== ${pg.name} (${pg.path}) ==========`);

    /* ── A. every section is listed ───────────────────────────────── */
    console.log("\nA. every section heading is listed, in order");
    {
      const { ctx, p } = await open(pg);
      const r = await p.evaluate(([id, headSel, skip]) => {
        const words = (el) => el.textContent.replace(/\s+/g, " ").trim();
        const links = [...document.querySelectorAll(`#${id}-bar .contents__link`)];
        const targets = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
        const heads = [...document.querySelectorAll(headSel)].filter((h) => h.getClientRects().length && h.textContent.trim() && !(skip && h.closest(skip)) && !h.closest("dialog, [aria-hidden='true']"));
        /* A heading's link: the last in the list whose section holds it (a part comes after its category). */
        const owner = heads.map((h) => { let o = -1; targets.forEach((t, i) => { if (t && t.contains(h)) o = i; }); return o; });
        /* Each link's words: its section's own heading (the first h2 or h3 in it), or the shorter label it gives. */
        const misnamed = links.filter((a, i) => {
          const t = targets[i];
          if (!t) return false;
          const h = t.querySelector("h2, h3");
          const want = t.dataset.contentsLabel || (h ? words(h) : "");
          return words(a) !== want;
        }).map((a) => a.getAttribute("href") + "=" + words(a));
        /* A part sits in the list under the category that holds it. */
        const misplaced = links.filter((a, i) => {
          if (!a.classList.contains("contents__link--sub")) return !!a.closest(".contents__sub");
          const cat = a.closest(".contents__sub").closest("li").querySelector(":scope > .contents__link");
          const ct = cat && document.getElementById(cat.hash.slice(1));
          return !(ct && targets[i] && ct.contains(targets[i]) && ct !== targets[i]);
        }).map((a) => a.getAttribute("href"));
        return {
          links: links.map((a) => a.getAttribute("href")),
          cats: links.filter((a) => !a.classList.contains("contents__link--sub")).length,
          missingTargets: links.filter((a, i) => !targets[i]).map((a) => a.getAttribute("href")),
          unlisted: heads.filter((h, i) => owner[i] < 0 || targets[owner[i]].querySelector("h2, h3") !== h).map((h) => h.textContent.trim()),
          ordered: owner.every((o, i) => i === 0 || o >= owner[i - 1]),
          everyLinkUsed: targets.every((t, i) => owner.includes(i) || (t && !t.getClientRects().length)),
          misnamed, misplaced,
          heads: heads.length,
        };
      }, [pg.id, pg.heads, pg.skip]);
      chk(r.links.length >= 15 && r.cats >= 6 && r.missingTargets.length === 0, `every link names a section of the page (${r.links.length} links, ${r.cats} categories)`, r.missingTargets.join(" "));
      chk(r.unlisted.length === 0, `every heading of a category or a part is listed (${r.heads} headings)`, r.unlisted.join(" | "));
      chk(r.ordered && r.everyLinkUsed, "in page order, and no link without a heading", JSON.stringify(r.links));
      chk(r.misnamed.length === 0, "each link says its heading's words, or the shorter label its section gives", r.misnamed.join(" | "));
      chk(r.misplaced.length === 0, "each part is listed under the category that holds it", r.misplaced.join(" "));
      await ctx.close();
    }

    /* ── B. a wide screen: the sidebar ────────────────────────────── */
    console.log("\nB. a wide screen: the sidebar");
    {
      const { ctx, p } = await open(pg);
      const r = await p.evaluate(([id]) => {
        const bar = document.getElementById(`${id}-bar`);
        const nav = bar.querySelector("nav.contents__nav");
        const cs = getComputedStyle(bar);
        const main = document.querySelector(".contents-main").getBoundingClientRect();
        const box = bar.getBoundingClientRect();
        return {
          position: cs.position, toggle: getComputedStyle(document.getElementById(`${id}-sections-toggle`)).display,
          label: nav && nav.getAttribute("aria-label"), links: bar.querySelectorAll(".contents__link").length,
          visible: [...bar.querySelectorAll(".contents__link")].every((a) => a.getClientRects().length > 0),
          beside: box.right <= main.left && box.width > 150,
        };
      }, [pg.id]);
      chk(r.position === "sticky" && r.toggle === "none" && r.visible, "a sidebar of every link, sticky, with no Sections button", JSON.stringify(r));
      chk(r.label === pg.label, `a navigation landmark named "${pg.label}"`, r.label);
      chk(r.beside, "beside the page, to its left", JSON.stringify(r));
      await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.5));
      await frames(p);
      const s = await p.evaluate(([id]) => {
        const b = document.getElementById(`${id}-bar`).getBoundingClientRect();
        return { top: Math.round(b.top), header: Math.round(document.getElementById("site-header").getBoundingClientRect().bottom), bottom: Math.round(b.bottom), vh: innerHeight };
      }, [pg.id]);
      chk(s.top >= s.header && s.top <= s.header + 40 && s.bottom <= s.vh, "halfway down the page it is still in view, just under the header", JSON.stringify(s));
      await ctx.close();
    }

    /* ── C. the section in view is marked ─────────────────────────── */
    console.log("\nC. the section in view is marked as the page scrolls");
    {
      const { ctx, p } = await open(pg);
      const hrefs = await p.evaluate(([id]) => [...document.querySelectorAll(`#${id}-bar .contents__link`)].map((a) => a.getAttribute("href")), [pg.id]);
      chk(JSON.stringify(await marked(p, pg.id)) === JSON.stringify([`${hrefs[0]}=true`]), "at the top the first section is marked", JSON.stringify(await marked(p, pg.id)));
      const wrong = [];
      let tried = 0;
      for (const h of hrefs) {
        const y = await p.evaluate((h) => {
          const el = document.getElementById(h.slice(1));
          const top = document.getElementById("site-header").getBoundingClientRect().bottom;
          const target = Math.round(el.getBoundingClientRect().top + scrollY - top - 4);
          const max = document.documentElement.scrollHeight - innerHeight;
          if (target > max - 8) return null;
          window.scrollTo(0, target);
          return target;
        }, h);
        if (y == null) continue;
        tried++;
        await frames(p);
        const m = await marked(p, pg.id);
        /* That one, or a part of it that starts just under its heading;
           the button names its category. */
        const ok = await p.evaluate(([id, h, m]) => {
          if (m.length !== 1) return false;
          const got = m[0].replace(/=true$/, "");
          const link = document.querySelector(`#${id}-bar .contents__link[aria-current="true"]`);
          const li = link.closest(".contents__sub") ? link.closest(".contents__sub").closest("li") : link.closest("li");
          const cat = li.querySelector(":scope > .contents__link").textContent.trim();
          const named = document.querySelector(`#${id}-bar [data-contents-now]`).textContent.trim() === cat;
          if (got === h) return named;
          const outer = document.getElementById(h.slice(1)), inner = document.getElementById(got.slice(1));
          /* A part of it, or a short neighbor, that starts just under its heading. */
          return named && inner.getBoundingClientRect().top - outer.getBoundingClientRect().top < 200;
        }, [pg.id, h, m]);
        if (!ok) wrong.push(`${h} -> ${m.join(",")}`);
      }
      chk(tried >= 6 && wrong.length === 0, `scrolled to each section in turn (${tried}), that one alone is marked, or a part just under its heading, and the button names its category`, wrong.join(" | "));
      await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await frames(p);
      chk(JSON.stringify(await marked(p, pg.id)) === JSON.stringify([`${hrefs[hrefs.length - 1]}=true`]), "at the bottom the last section is marked", JSON.stringify(await marked(p, pg.id)));
      await ctx.close();
    }

    /* ── D. a link goes to its section ────────────────────────────── */
    console.log("\nD. a link moves focus and scroll");
    {
      const { ctx, p } = await open(pg);
      const hrefs = await p.evaluate(([id]) => [...document.querySelectorAll(`#${id}-bar .contents__link`)].map((a) => a.getAttribute("href")), [pg.id]);
      const mid = hrefs[Math.floor(hrefs.length / 2)];
      await p.click(`#${pg.id}-bar .contents__link[href="${mid}"]`);
      await settle(p);
      let w = await where(p, pg, mid);
      chk(w.focusInSection, "a click puts focus on the section's heading", w.focus);
      chk(w.top >= w.header && w.top < w.header + 80, "and scrolls the section to just under the header", JSON.stringify(w));
      chk(w.hash === mid && JSON.stringify(await marked(p, pg.id)) === JSON.stringify([`${mid}=true`]), "the address names it, and it alone is marked", JSON.stringify({ hash: w.hash, marked: await marked(p, pg.id) }));
      /* The keyboard: Tab to a link, Enter. */
      const second = hrefs[1];
      await p.focus(`#${pg.id}-bar .contents__link[href="${second}"]`);
      await p.keyboard.press("Enter");
      await settle(p);
      w = await where(p, pg, second);
      chk(w.focusInSection && w.top >= w.header && w.top < w.header + 80 && w.hash === second, "Enter on a link does the same", JSON.stringify(w));
      /* A last section too short to reach the top. */
      const last = hrefs[hrefs.length - 1], before = hrefs[hrefs.length - 2];
      await p.click(`#${pg.id}-bar .contents__link[href="${before}"]`);
      await settle(p);
      await p.waitForTimeout(250);
      const mb = await marked(p, pg.id);
      chk(JSON.stringify(mb) === JSON.stringify([`${before}=true`]), "the next to last section, chosen, is the one marked, even near the bottom", JSON.stringify(mb));
      await p.click(`#${pg.id}-bar .contents__link[href="${last}"]`);
      await settle(p);
      await p.waitForTimeout(250);
      chk(JSON.stringify(await marked(p, pg.id)) === JSON.stringify([`${last}=true`]), "the last section, chosen, is marked");
      /* Moving the page lets the list follow it again. */
      await p.mouse.move(900, 500);
      await p.mouse.wheel(0, -2400);
      await settle(p);
      await frames(p);
      const after = await marked(p, pg.id);
      chk(after.length === 1 && after[0] !== `${last}=true`, "once the page is moved, the list follows the page again", JSON.stringify(after));
      await ctx.close();
    }

    /* ── E. a long list in a short window ─────────────────────────── */
    if (pg.name === "Stats") {
      console.log("\nE. a long list in a short window scrolls within itself");
      const { ctx, p } = await open(pg, { viewport: { width: 1440, height: 600 } });
      const r = await p.evaluate(([id]) => {
        const bar = document.getElementById(`${id}-bar`);
        const cs = getComputedStyle(bar);
        return { max: bar.getBoundingClientRect().height, vh: innerHeight, header: document.getElementById("site-header").getBoundingClientRect().bottom, overflow: cs.overflowY, scrolls: bar.scrollHeight > bar.clientHeight + 1 };
      }, [pg.id]);
      chk(r.max <= r.vh - r.header && /auto|scroll/.test(r.overflow) && r.scrolls, "the sidebar keeps inside the window and scrolls within itself", JSON.stringify(r));
      await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await frames(p); await frames(p);
      const v = await p.evaluate(([id]) => {
        const bar = document.getElementById(`${id}-bar`).getBoundingClientRect();
        const a = document.querySelector(`#${id}-bar .contents__link[aria-current="true"]`).getBoundingClientRect();
        return { inView: a.top >= bar.top - 1 && a.bottom <= bar.bottom + 1, a: Math.round(a.top), bar: [Math.round(bar.top), Math.round(bar.bottom)] };
      }, [pg.id]);
      chk(v.inView, "at the bottom of the page the marked link is in the sidebar's view", JSON.stringify(v));
      await ctx.close();
    }

    /* ── F. a phone: the bar ──────────────────────────────────────── */
    console.log("\nF. a phone: the bar under the header");
    {
      const { ctx, p } = await open(pg, { viewport: PHONE, mobile: true });
      const r = await p.evaluate(([id]) => {
        const bar = document.getElementById(`${id}-bar`);
        const t = document.getElementById(`${id}-sections-toggle`);
        const tr = t.getBoundingClientRect();
        return {
          position: getComputedStyle(bar).position, toggle: getComputedStyle(t).display !== "none" && tr.height >= 44,
          text: t.textContent.replace(/\s+/g, " ").trim(), name: t.querySelector("[data-contents-now]").textContent.trim(),
          marked: (document.querySelector(`#${id}-bar .contents__link[aria-current="true"]`) || {}).textContent,
          list: [...bar.querySelectorAll(".contents__link")].some((a) => a.getClientRects().length > 0),
          popup: t.getAttribute("aria-haspopup"), controls: t.getAttribute("aria-controls"), expanded: t.getAttribute("aria-expanded"),
        };
      }, [pg.id]);
      chk(r.position === "sticky" && r.toggle && !r.list, "a sticky bar with a Sections button at least 44 px tall, and no list beside the page", JSON.stringify(r));
      chk(/^Sections\b/.test(r.text) && r.name === r.marked.trim(), "the button says Sections and names the section in view", JSON.stringify(r));
      chk(r.popup === "dialog" && r.controls === `${pg.id}-sheet` && r.expanded === "false", "it says it opens a dialog, names it, and is not expanded", JSON.stringify(r));
      const hrefs = await p.evaluate(([id]) => [...document.querySelectorAll(`#${id}-bar .contents__link`)].map((a) => [a.getAttribute("href"), a.textContent.trim()]), [pg.id]);
      const [h, label] = hrefs[Math.floor(hrefs.length / 2)];
      await p.evaluate(([id, h]) => {
        const el = document.getElementById(h.slice(1));
        const bar = document.getElementById(`${id}-bar`);
        window.scrollTo(0, el.getBoundingClientRect().top + scrollY - document.getElementById("site-header").offsetHeight - bar.offsetHeight - 4);
      }, [pg.id, h]);
      await frames(p);
      const s = await p.evaluate(([id]) => ({
        name: document.querySelector(`#${id}-bar [data-contents-now]`).textContent.trim(),
        top: Math.round(document.getElementById(`${id}-bar`).getBoundingClientRect().top),
        header: Math.round(document.getElementById("site-header").getBoundingClientRect().bottom),
      }), [pg.id]);
      const want = await categoryOf(p, pg.id, h);
      chk(s.name === want, "scrolled down, the button names the category now in view", JSON.stringify({ ...s, want, part: label }));
      chk(Math.abs(s.top - s.header) <= 1, "and the bar stays right under the header", JSON.stringify(s));
      await ctx.close();
    }

    /* ── G. the phone's sheet ─────────────────────────────────────── */
    console.log("\nG. the phone's sheet");
    {
      const { ctx, p } = await open(pg, { viewport: PHONE, mobile: true });
      const T = `#${pg.id}-sections-toggle`;
      const state = () => p.evaluate(([id]) => {
        const d = document.getElementById(`${id}-sheet`);
        const t = document.getElementById(`${id}-sections-toggle`);
        return { open: d.open, expanded: t.getAttribute("aria-expanded"), focusToggle: document.activeElement === t,
          home: !!document.querySelector(`#${id}-bar [data-contents-home] .contents__nav`) };
      }, [pg.id]);
      const wide = await p.evaluate(([id]) => [...document.querySelectorAll(`#${id}-bar .contents__link`)].map((a) => a.getAttribute("href")), [pg.id]);
      await p.tap(T);
      await p.waitForTimeout(300);
      const o = await p.evaluate(([id]) => {
        const d = document.getElementById(`${id}-sheet`);
        const links = [...d.querySelectorAll(".contents__link")];
        const a = document.activeElement;
        return {
          open: d.open, modal: d.matches(":modal"), name: (document.getElementById(d.getAttribute("aria-labelledby")) || {}).textContent,
          links: links.map((l) => l.getAttribute("href")), heights: links.map((l) => (l.classList.contains("contents__link--sub") ? "p" : "c") + Math.round(l.getBoundingClientRect().height)),
          focus: d.contains(a) && a.classList.contains("contents__link") && a.getAttribute("aria-current") === "true",
          marked: links.filter((l) => l.getAttribute("aria-current") === "true").length,
          expanded: document.getElementById(`${id}-sections-toggle`).getAttribute("aria-expanded"),
          close: !!d.querySelector("[data-contents-close]"),
          tabBar: (() => { const b = document.getElementById("tab-bar"); return b ? getComputedStyle(b).display : "none"; })(),
        };
      }, [pg.id]);
      chk(o.open && o.modal && o.name === "Sections" && o.expanded === "true", "Sections opens a modal sheet named Sections, and says it is expanded", JSON.stringify(o));
      chk(JSON.stringify(o.links) === JSON.stringify(wide), "it holds the same links, in the same order", JSON.stringify(o.links));
      chk(o.focus && o.marked === 1, "focus moves into it, to the section in view, which is marked", JSON.stringify(o));
      chk(o.heights.every((h) => +h.slice(1) >= (h[0] === "c" ? 48 : 44)) && o.close, "each category's row is at least 48 px tall and each part's 44, and there is a Close button", o.heights.join(" "));
      chk(o.tabBar === "none", "the bottom bar steps aside under it", o.tabBar);

      await p.keyboard.press("Escape");
      await p.waitForTimeout(200);
      let s = await state();
      chk(!s.open && s.expanded === "false" && s.focusToggle && s.home, "Escape closes it, focus back on Sections, the list back beside the page", JSON.stringify(s));

      await p.tap(T);
      await p.waitForTimeout(300);
      await p.touchscreen.tap(195, 12);
      await p.waitForTimeout(250);
      s = await state();
      chk(!s.open && s.focusToggle && s.home, "a tap outside it closes it, focus back on Sections", JSON.stringify(s));

      await p.tap(T);
      await p.waitForTimeout(300);
      await p.tap(`#${pg.id}-sheet [data-contents-close]`);
      await p.waitForTimeout(250);
      s = await state();
      chk(!s.open && s.focusToggle && s.home, "its Close button closes it", JSON.stringify(s));

      await p.tap(T);
      await p.waitForTimeout(300);
      await p.evaluate(async (id) => {
        const el = document.querySelector(`#${id}-sheet .tab-sheet__inner`);
        el.scrollTop = 0;
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + 20;
        const t = (yy) => new Touch({ identifier: 1, target: el, clientX: x, clientY: yy });
        el.dispatchEvent(new TouchEvent("touchstart", { touches: [t(y)], changedTouches: [t(y)], bubbles: true }));
        for (let i = 1; i <= 8; i++) {
          el.dispatchEvent(new TouchEvent("touchmove", { touches: [t(y + 20 * i)], changedTouches: [t(y + 20 * i)], bubbles: true }));
          await new Promise((r) => setTimeout(r, 40));
        }
        el.dispatchEvent(new TouchEvent("touchend", { touches: [], changedTouches: [t(y + 160)], bubbles: true }));
      }, pg.id);
      await p.waitForTimeout(450);
      s = await state();
      chk(!s.open && s.focusToggle && s.home, "a swipe down closes it", JSON.stringify(s));

      /* A link: closes the sheet, focus on the heading, clear of the bar. */
      const target = wide[Math.max(2, wide.length - 4)];
      await p.tap(T);
      await p.waitForTimeout(300);
      await p.tap(`#${pg.id}-sheet .contents__link[href="${target}"]`);
      await settle(p);
      const w = await where(p, pg, target);
      s = await state();
      const name = await p.evaluate(([id]) => document.querySelector(`#${id}-bar [data-contents-now]`).textContent.trim(), [pg.id]);
      const label = await categoryOf(p, pg.id, target);
      chk(!s.open && s.home && w.focusInSection, "a link closes it and puts focus on its section's heading", JSON.stringify({ ...s, focus: w.focus }));
      chk(w.bar != null && w.top >= w.bar && w.top < w.bar + 80, "the section lands just under the bar that stays under the header", JSON.stringify(w));
      chk(w.hash === target && name === label, "the address names it, and so does the button", JSON.stringify({ hash: w.hash, name }));
      await ctx.close();
    }

    /* ── H. no layout shift ───────────────────────────────────────── */
    console.log("\nH. no layout shift: the room is there from the first paint");
    for (const [label, viewport, mobile] of [["phone", PHONE, true], ["desktop", DESK, false]]) {
      const box = (p) => p.evaluate(([id]) => {
        const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top + scrollY), Math.round(b.width), Math.round(b.height)].join(","); };
        const bar = document.getElementById(`${id}-bar`);
        const t = bar.querySelector(".contents__toggle");
        const first = t.getClientRects().length ? t : bar.querySelector(".contents__link");
        return { bar: r(bar), main: r(document.querySelector(".contents-main")).split(",").slice(0, 3).join(","), first: r(first) };
      }, [pg.id]);
      const without = await open(pg, { viewport, mobile, block: true });
      await without.p.evaluate(() => window.scrollTo(0, 0));
      const a = await box(without.p);
      await without.ctx.close();
      const init = () => {
        window.__shifts = [];
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) window.__shifts.push({ v: e.value, inside: (e.sources || []).some((s) => s.node && s.node.closest && s.node.closest("[data-contents]")) });
        }).observe({ type: "layout-shift", buffered: true });
      };
      const withIt = await open(pg, { viewport, mobile, init });
      await withIt.p.waitForTimeout(1200);
      await withIt.p.evaluate(() => window.scrollTo(0, 0));
      const b = await box(withIt.p);
      const shifts = await withIt.p.evaluate(() => window.__shifts);
      await withIt.ctx.close();
      chk(JSON.stringify(a) === JSON.stringify(b), `${label}: with or without its script, the component and the page beside it sit in the same place`, JSON.stringify({ without: a, with: b }));
      const inside = shifts.filter((s) => s.inside).reduce((n, s) => n + s.v, 0);
      chk(inside === 0, `${label}: no shift as the page loads comes from the component`, inside.toFixed(4));
    }

    /* ── I. 320 px and 400% zoom ──────────────────────────────────── */
    console.log("\nI. 320 px and 400% zoom");
    {
      const { ctx, p } = await open(pg, { viewport: { width: 320, height: 640 }, mobile: true });
      const r = await p.evaluate(([id]) => {
        const bar = document.getElementById(`${id}-bar`);
        const over = [...bar.querySelectorAll("*")].filter((el) => { const b = el.getBoundingClientRect(); return b.width && (b.right > document.documentElement.clientWidth + 1 || b.left < -1) && !el.closest(".visually-hidden, dialog"); });
        const t = document.getElementById(`${id}-sections-toggle`);
        return { sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, over: over.map((el) => el.className || el.tagName).slice(0, 4), toggle: Math.round(t.getBoundingClientRect().width) };
      }, [pg.id]);
      chk(r.sw <= r.cw && r.over.length === 0 && r.toggle >= 100, "at 320 px nothing runs off the side, and Sections keeps its room", JSON.stringify(r));
      await p.tap(`#${pg.id}-sections-toggle`);
      await p.waitForTimeout(300);
      const s = await p.evaluate(([id]) => [...document.querySelectorAll(`#${id}-sheet .contents__link`)].every((a) => { const b = a.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && a.scrollWidth <= a.clientWidth; }), [pg.id]);
      chk(s, "every row of the sheet fits, its name whole");
      await ctx.close();
    }
    {
      const { ctx, p } = await open(pg, { viewport: { width: 320, height: 256 }, mobile: true });
      chk(await p.evaluate(([id]) => getComputedStyle(document.getElementById(`${id}-bar`)).position, [pg.id]) === "static", "on a screen 256 px tall (400% zoom) the bar does not stay in view");
      await p.tap(`#${pg.id}-sections-toggle`);
      await p.waitForTimeout(300);
      const r = await p.evaluate(([id]) => {
        const inner = document.querySelector(`#${id}-sheet .tab-sheet__inner`);
        inner.scrollTop = inner.scrollHeight;
        const links = [...inner.querySelectorAll(".contents__link")];
        const last = links[links.length - 1].getBoundingClientRect();
        const box = inner.getBoundingClientRect();
        return { open: document.getElementById(`${id}-sheet`).open, fits: box.top >= 0 && box.bottom <= innerHeight + 1, lastInView: last.bottom <= box.bottom + 1 && last.top >= box.top - 1 };
      }, [pg.id]);
      chk(r.open && r.fits && r.lastInView, "the sheet fits the screen and its last row can be scrolled to", JSON.stringify(r));
      await ctx.close();
    }

    /* ── J. reduced motion ────────────────────────────────────────── */
    console.log("\nJ. reduced motion");
    {
      const { ctx, p } = await open(pg, { viewport: PHONE, mobile: true, reducedMotion: "reduce" });
      await p.tap(`#${pg.id}-sections-toggle`);
      await p.waitForTimeout(40);
      const anim = await p.evaluate(([id]) => getComputedStyle(document.querySelector(`#${id}-sheet .tab-sheet__inner`)).animationName, [pg.id]);
      chk(anim === "none", "the sheet appears at once", anim);
      await ctx.close();
    }
    {
      const { ctx, p } = await open(pg, { reducedMotion: "reduce" });
      const hrefs = await p.evaluate(([id]) => [...document.querySelectorAll(`#${id}-bar .contents__link`)].map((a) => a.getAttribute("href")), [pg.id]);
      const h = hrefs[Math.floor(hrefs.length / 2)];
      await p.click(`#${pg.id}-bar .contents__link[href="${h}"]`);
      await p.waitForTimeout(30);
      const w = await where(p, pg, h);
      chk(w.top >= w.header && w.top < w.header + 80, "a link jumps to its section without a smooth scroll", JSON.stringify(w));
      await ctx.close();
    }

    /* ── K. paper ─────────────────────────────────────────────────── */
    console.log("\nK. paper");
    {
      const { ctx, p } = await open(pg);
      await p.emulateMedia({ media: "print" });
      const r = await p.evaluate(([id]) => ({ bar: getComputedStyle(document.getElementById(`${id}-bar`)).display, layout: getComputedStyle(document.querySelector(".contents-layout")).display }), [pg.id]);
      chk(r.bar === "none" && r.layout === "block", "the component is not printed, and the page takes the width", JSON.stringify(r));
      await ctx.close();
    }

  }

  /* ── M. Stats: the address names the report ───────────────────── */
  console.log("\nM. Stats: the address names what is shown, and every older address lands");
  {
    const pg = { name: "Stats", path: "/stats/", seed: true };
    const state = (p, id) => p.evaluate((id) => {
      const app = document.getElementById("stats-main");
      /* An old address is an alias (data-alias) of the part that took its
         place: the chord's svg (release 256) and the lessons' chart
         (release 255) are gone. */
      const el = id ? (document.getElementById(id) || document.querySelector(`[data-alias~="${CSS.escape(id)}"]`)) : null;
      const shown = [...app.querySelectorAll("[data-stats-view]")].filter((v) => !v.hasAttribute("data-off") && getComputedStyle(v).visibility === "visible" && v.getBoundingClientRect().height > 0).map((v) => v.id);
      const nav = document.getElementById("stats-nav");
      return {
        view: app.dataset.view, shown,
        current: [...nav.querySelectorAll('a[aria-current="page"]')].map((a) => a.getAttribute("href")),
        nav: getComputedStyle(nav).display !== "none", sticky: getComputedStyle(nav).position === "sticky",
        top: el ? Math.round((el.closest(".stats-section") || el).getBoundingClientRect().top) : null,
        /* A part with nothing to show stays out: Lessons with no lesson run (the quiet redesign, December 9, 2026), the only part this fresh browser may find hidden. */
        gone: !!(el && (el.closest(".stats-section") || el).hidden),
        header: Math.round(document.getElementById("site-header").getBoundingClientRect().bottom),
        focusIn: !!(el && (el.closest(".stats-section") || el).contains(document.activeElement)),
        sideways: document.documentElement.scrollWidth - innerWidth,
        /* A last part of a short report cannot reach the top. */
        bottom: scrollY + innerHeight >= document.documentElement.scrollHeight - 2,
      };
    }, id);
    {
      const { ctx, p } = await open(pg);
      await p.waitForTimeout(800);
      let r = await state(p);
      chk(r.view === "summary" && r.shown.join() === "summary" && r.current.join() === "#summary", "/stats/ opens on the summary, and nothing else is shown", JSON.stringify(r));
      chk(r.nav && r.sticky, "on a wide screen the reports are a sidebar that stays in view");
      const rows = await p.evaluate(() => [...document.querySelectorAll("#stats-nav a.glist__row")].map((a) => a.getAttribute("href") + "=" + (a.querySelector(".glist__value") || { textContent: "" }).textContent.trim()));
      /* People like you is a fourteenth report in the build with accounts,
         which also adds a link out to the progress page (/you/...), no
         report of this page. */
      const reports = await p.evaluate(() => document.querySelectorAll("[data-stats-view]").length);
      const want = await p.evaluate(() => (document.getElementById("people-like-you") ? 15 : 14));
      const own = rows.filter((x) => x.startsWith("#"));
      chk(own.length === want && reports === want && own.slice(1).filter((x) => /=.+/.test(x)).length >= 1, "the thirteen reports (Endurance since release 33, Training since release 40, By work since 23 November 2026) are listed after the summary, with a figure where there is one", rows.join(" | "));
      await p.click('#stats-nav a[href="#progress"]');
      await p.waitForTimeout(300);
      r = await state(p);
      chk(r.view === "progress" && r.shown.join() === "progress" && r.current.join() === "#progress" && (await p.evaluate(() => location.hash)) === "#progress", "a report's row shows the report alone, marks it and puts it in the address", JSON.stringify(r));
      chk(await p.evaluate(() => document.activeElement && document.activeElement.id === "progress-title"), "and focus goes to the report's heading");
      await p.goBack();
      await p.waitForTimeout(300);
      r = await state(p);
      chk(r.view === "summary" && r.shown.join() === "summary", "Back returns to the summary", JSON.stringify(r));
      await ctx.close();
    }
    for (const [hash, view] of [["#achievements-grid", "achievements"], ["#mode-bests", "runs-and-bests"], ["#contribution", "progress"], ["#trend", "progress"], ["#level", "progress"], ["#heatmap", "keys-and-fingers"], ["#perfinger-svg", "keys-and-fingers"], ["#char-table-host", "keys-and-fingers"], ["#bigram-chord-svg", "letters-and-words"], ["#slow-pairs", "letters-and-words"], ["#missed-words-section", "letters-and-words"], ["#lesson-trends-svg", "progress"], ["#keys-and-fingers", "keys-and-fingers"], ["#letters-and-words", "letters-and-words"], ["#runs-and-bests", "runs-and-bests"], ["#progress", "progress"], ["#game-stats", "games"], ["#totals", "runs-and-bests"], ["#accuracy", "progress"], ["#errors", "errors"], ["#error-kinds", "errors"], ["#habits", "habits"], ["#by-kind", "by-kind"], ["#library-stats", "library-stats"], ["#by-work", "by-work"]]) {
      const { ctx, p } = await open(pg, { path: "/stats/" + hash });
      await p.waitForTimeout(3000);
      const r = await state(p, hash.slice(1));
      const part = hash.slice(1) !== view;
      chk(r.view === view && r.shown.join() === view && (!part || (r.gone && /^#lesson-trends/.test(hash)) || (r.top >= r.header - 2 && (r.top < r.header + 140 || r.bottom))) && r.sideways <= 0, `/stats/${hash} shows ${view}${part ? ", at that part" : ""}`, JSON.stringify(r));
      await ctx.close();
    }
    {
      const { ctx, p } = await open(pg, { path: "/stats/#achievements" });
      await p.waitForTimeout(800);
      await p.evaluate(() => { location.hash = "#trend"; });
      await p.waitForTimeout(400);
      const t = await state(p, "trend");
      chk(t.view === "progress" && t.top >= t.header - 2 && t.top < t.header + 140, "a later change of address goes there", JSON.stringify(t));
      await p.emulateMedia({ media: "print" });
      const printed = await p.evaluate(() => [...document.querySelectorAll("[data-stats-view]")].filter((v) => getComputedStyle(v).visibility === "visible" && v.getBoundingClientRect().height > 40).length + ":" + getComputedStyle(document.getElementById("stats-nav")).display);
      /* The summary and thirteen reports in this build: By work joined
         in release 154; People like you shows only with accounts, the
         fifteenth there. */
      const views = await p.evaluate(() => (document.getElementById("people-like-you") ? 15 : 14));
      chk(printed === `${views}:none`, "on paper the summary and every report (By work since release 154) are printed, and the list of reports is not", printed);
      await ctx.close();
    }
    {
      const { ctx, p } = await open(pg, { path: "/stats/#mode-bests", viewport: PHONE, mobile: true });
      await p.waitForTimeout(1200);
      let r = await state(p, "mode-bests");
      chk(r.view === "runs-and-bests" && r.top >= r.header - 2 && r.top < r.header + 140 && !r.nav && r.sideways <= 0, "on a phone, a part of a report (the You menu's Personal bests) lands under the header, and the list of reports is not shown in a report", JSON.stringify(r));
      await p.click("#runs-and-bests .page-title__back");
      await p.waitForTimeout(300);
      r = await state(p);
      chk(r.view === "summary" && r.nav && !r.sticky && r.sideways <= 0, "Stats, at the top of a report, goes back to the summary, where the reports are listed under it", JSON.stringify(r));
      await ctx.close();
    }
  }

  chk(errors.length === 0, "no page raised an uncaught error", errors.slice(0, 3).join(" | "));
} catch (e) {
  chk(false, "the browser half ran to the end", String(e && e.stack || e).split("\n").slice(0, 3).join(" "));
} finally {
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
