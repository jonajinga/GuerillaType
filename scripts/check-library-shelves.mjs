#!/usr/bin/env node
/* check-library-shelves: the front of /library/ (src/library.njk,
   src/_includes/partials/shelf.njk, src/_data/libraryWays.js,
   src/assets/js/pages/library-front.js, library-shelves.js,
   library-list.js, library-extras.css; plans/quiet.md, December 26,
   2026).

     A. The build: the title, the search, the front, then an empty list;
        the ways in, each to a page that is there; Continue reading,
        hidden; one shelf, its first three covers asked for before
        every other picture, each with its size. The page of kinds counts every book
        once and lists the themed shelves; the page of lengths counts
        every book once; the pages of all books hold every book once,
        and page 1 is where the front's last way leads.
     B. A new visitor: no Continue reading; Short books to start with
        has no See all; nothing moves while the page loads; no sideways
        scroll on the page, while a shelf scrolls sideways inside itself
        (computer and phone, light and dark).
     C. A book in progress: Continue reading is the first shelf, the
        latest book first, with how much is typed and See all to the list
        of books started and not finished; a book typed to its end is
        left out; filling it moves nothing. The next visit draws the
        same cards, their covers asked for, while neither list has come.
     D. The keyboard: Tab reaches each card of a shelf in turn, the
        focused card in view with a ring. On a computer with a mouse the
        arrows move a row, at least 44 px, and are off at its end.
     G. Whole covers (release 287): at 390, 768, 1280 and 1440 px every
        card in view of a row, its title and line included, sits wholly
        inside the row's visible box, and the arrows stop on a whole
        cover; a title wraps and is never cut.
     E. A search: the front steps aside and the list is under the search;
        cleared, the front is back. An address with a filter opens on the
        list.
     F. Every target on the front is at least 44 px, on a phone too.
     H. What is fetched, and when. A first visit asks for no data file. A
        touch of the search or of Filters asks for the list of books, and
        the letters typed and the choices made while it is on its way
        count, from the first letter, over every book. Someone who has
        books begun and has typed nothing since the last visit asks for
        none either. A list that does not come says so, and the next
        touch asks again.
     I. On a slow line the covers keep their room: with every picture held
        back, the page stands as it does with them.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-library-shelves.mjs
          (npm run library-shelves; needs _site served, an OG_SKIP=1 build is fine) */
import { chromium } from "./lib/gate-browser.mjs";
import { readFileSync, existsSync } from "node:fs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const ON = process.env.GT_ACCOUNTS === "1";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
};

/* ── A. the build ─────────────────────────────────────────────────── */
console.log("A. the build");
const nav = (await import("../src/_data/navigation.js")).default;
const lib = nav.sections.find((s) => s.id === "library");
const SITE = existsSync("_site/library/index.html") ? "_site" : null;
if (!SITE) {
  chk(false, "A. _site/library/index.html is built");
} else {
  const html = readFileSync(`${SITE}/library/index.html`, "utf8");
  const at = (re) => { const m = re.exec(html); return m ? m.index : -1; };
  /* The page is titled Books, as its menu link calls it, since the
     section pages' first part (plans/menu-overhaul.md, section 10);
     Library is the section's own page. */
  const iTitle = at(/<h1[^>]*>Books<\/h1>/), iSearch = at(/id="?library-search/), iFront = at(/id="?library-front/), iList = at(/id="?library-list/);
  chk(iTitle >= 0 && iTitle < iSearch && iSearch < iFront && iFront < iList, "A1 the title, the search, the front, then the list", [iTitle, iSearch, iFront, iList].join(" "));
  chk(/<section[^>]*id="?library-reading"?[^>]*\bhidden/.test(html) || /<section[^>]*\bhidden[^>]*id="?library-reading/.test(html), "A2 Continue reading is in the page, hidden until this browser has a book to continue");
  const front = html.slice(iFront, iList);
  const ways = [...front.slice(front.indexOf("lib-ways")).split("</nav>")[0].matchAll(/<a[^>]*href="?([^" >]+)[\s\S]*?glist__label"?>([^<]+)/g)].map((m) => [m[2], m[1]]);
  chk(JSON.stringify(ways.map((w) => w[0])) === JSON.stringify(["Kind", "Author", "Translated from", "Length", "All books"]) && ways.every(([, h]) => existsSync(`${SITE}${h}index.html`)), "A3 the ways in, each a page that is there", JSON.stringify(ways));
  chk(!/library-shelf-|lib-item__title/.test(front) && !/lc-row/.test(html.slice(iList).split("</ul>")[0]) && !/library-list\.json/.test(html), "A4 no themed shelf and no book's row on the front, and the page asks for no list by itself");
  /* The first shelf's covers go before every other picture: asked for
     with others, they came last on a slow line (December 23, 2026). */
  const recAt = html.indexOf("library-rec-title"), recImgs = [...html.slice(recAt, html.indexOf("</section>", recAt)).matchAll(/<img[^>]*>/g)].map((m) => m[0]);
  chk(recAt > 0 && recImgs.length >= 4 && recImgs.every((t, i) => (i < 3 ? /loading="?eager/.test(t) && /fetchpriority="?high/.test(t) : /loading="?lazy/.test(t) && /fetchpriority="?low/.test(t)) && /width="?140/.test(t) && /height="?210/.test(t)), "A5 the three covers a phone shows are asked for at once and before every other, the rest after them, each with its size", `${recImgs.length}`);
  const rowsOf = (u) => [...readFileSync(`${SITE}${u}index.html`, "utf8").split("<main")[1].split("</main>")[0].matchAll(/<a href="?([^" >]+)"? class="?glist__row[\s\S]*?glist__value"?>([\d,]+)</g)].map((m) => [m[1], Number(m[2].replace(/,/g, ""))]);
  const list = JSON.parse(readFileSync(`${SITE}/data/library-list.json`, "utf8")).books;
  const kinds = rowsOf("/library/kinds/"), lengths = rowsOf("/library/lengths/");
  const lsh = (await import("../src/_data/libraryShelves.js")).default;
  const sum = (rows) => rows.filter(([h]) => h.startsWith("/library/?")).reduce((n, [, c]) => n + c, 0);
  chk(sum(kinds) === list.length && lsh.shelves.length >= 4 && lsh.shelves.every((x) => kinds.some(([h]) => h === x.href) && existsSync(`${SITE}${x.href}index.html`)), `A6 the page of kinds counts every book once, and lists the ${lsh.shelves.length} themed shelves`, `${sum(kinds)} of ${list.length}`);
  chk(sum(lengths) === list.length && lengths.length === 4, "A7 the page of lengths counts every book once", `${sum(lengths)} of ${list.length}`);
  /* The languages: each book's own source says each, in words kept beside
     it. A few names stand for others the sources use. */
  const said = JSON.parse(readFileSync("src/_data/bookLanguages.json", "utf8"));
  const ALSO = { "Old English": "Anglo-Saxon", Icelandic: "Old Norse", Norwegian: "Norse|Norske", Romanian: "Roumanian", Gujarati: "Gujurati" };
  const slugs = new Set(list.map((b) => b[0])), unsaid = Object.entries(said).filter(([s, v]) => !slugs.has(s) || !v.where || !v.from.length || !v.from.every((l) => new RegExp(`${l}|${ALSO[l] || l}`, "i").test(v.says))).map(([s]) => s);
  const langs = rowsOf("/library/translated/");
  chk(unsaid.length === 0 && langs.length === new Set(Object.values(said).flatMap((v) => v.from)).size && langs.reduce((n, [, c]) => n + c, 0) === Object.values(said).reduce((n, v) => n + v.from.length, 0), `A9 the page of translations: ${Object.keys(said).length} books from ${langs.length} languages, each named in the words kept beside it`, unsaid.slice(0, 12).join(" "));
  const pages = Array.from({ length: Math.ceil(list.length / 100) }, (_, i) => `${SITE}/library/page/${i + 1}/index.html`);
  const held = pages.flatMap((f) => (existsSync(f) ? [...readFileSync(f, "utf8").matchAll(/library-row"? data-id="?([a-z0-9-]+)/g)].map((m) => m[1]) : []));
  chk(held.length === list.length && list.every((b, i) => held[i] === b[0]) && !/library-front/.test(readFileSync(pages[0], "utf8")), "A8 the pages of all books hold every book once, in the list's order, from page 1", `${held.length} of ${list.length} on ${pages.length} pages`);
}

if (!B) {
  console.log("\nBASE_URL is not set; the browser half is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const DESK = { viewport: { width: 1440, height: 900 }, serviceWorkers: "block" };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: "block" };
const OBSERVE = () => {
  window.__cls = 0;
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
};
const SEED = async (page, books) => page.evaluate(async (list) => {
  const m = await import("/assets/js/profiles.js");
  if (!m.hasStoredProfiles()) m.saveProfiles(m.getProfiles());
  const now = Date.now();
  const marks = (n, ago) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`0:p${i}`, { at: new Date(now - ago - i * 1000).toISOString() }]));
  m.updateActive((p) => { p.bookProgress = Object.fromEntries(list.map(([slug, n, ago]) => [slug, { typed: marks(n, ago) }])); return p; });
}, books);
const listData = await (await fetch(`${B}/data/library-list.json`)).json();
const parasOf = (slug) => Number((listData.books.find((b) => b[0] === slug) || [])[6]) || 0;

const browser = await chromium.launch();
try {
  /* ── B. a new visitor ─────────────────────────────────────────── */
  console.log("\nB. a new visitor");
  for (const [name, opts] of [["computer", DESK], ["phone", PHONE]]) {
    for (const scheme of ["light", "dark"]) {
      const ctx = await browser.newContext({ ...opts, colorScheme: scheme });
      await ctx.addInitScript(OBSERVE);
      const p = await ctx.newPage();
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(`${B}/library/`, { waitUntil: "networkidle" });
      await p.waitForTimeout(500);
      const r = await p.evaluate(() => {
        const row = document.querySelector("#library-rec [data-shelf-row]");
        return {
          cls: window.__cls, side: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          reading: !document.getElementById("library-reading").hidden,
          rec: document.getElementById("library-rec-title").textContent, recAll: !!document.querySelector("#library-rec .shelf__all"),
          rowScrolls: row.scrollWidth > row.clientWidth + 10, snap: getComputedStyle(row).scrollSnapType,
          firstShelf: [...document.querySelectorAll("#library-front .shelf")].find((s) => !s.hidden).id,
        };
      });
      chk(!r.reading && r.firstShelf === "library-rec" && r.rec === "Short books to start with" && !r.recAll, `B1 ${name}, ${scheme}: no Continue reading; Short books to start with first, without See all`, JSON.stringify(r));
      chk(r.cls < 0.01 && r.side <= 0 && (r.rowScrolls || name === "computer") && /x/.test(r.snap), `B2 ${name}, ${scheme}: nothing moves (${r.cls.toFixed(4)}), the page does not scroll sideways, a shelf wider than its row does, snapping to a cover`, JSON.stringify(r));
      chk(errors.length === 0, `B3 ${name}, ${scheme}: no page errors`, errors.join(" "));
      await ctx.close();
    }
  }

  /* ── C. a book in progress ─────────────────────────────────────── */
  console.log("\nC. a book in progress");
  for (const [name, opts] of [["computer", DESK], ["phone", PHONE]]) {
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript(OBSERVE);
    const p = await ctx.newPage();
    await p.goto(`${B}/library/`, { waitUntil: "load" });
    const done = parasOf("the-time-machine");
    await SEED(p, [["dracula", 40, 3600e3], ["pride-and-prejudice", 12, 0], ["the-time-machine", done, 60e3], ["a-case-of-identity", 3, 30e3]]);
    await p.goto(`${B}/library/`, { waitUntil: "networkidle" });
    await p.waitForFunction(() => document.querySelectorAll("#library-reading .shelf__item").length > 0, null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const sec = document.getElementById("library-reading");
      return {
        cls: window.__cls, shown: !sec.hidden, first: [...document.querySelectorAll("#library-front .shelf")].find((s) => !s.hidden).id,
        ids: [...sec.querySelectorAll(".shelf__item")].map((li) => li.dataset.id),
        lines: [...sec.querySelectorAll(".shelf__line")].map((l) => l.textContent),
        all: (sec.querySelector(".shelf__all") || {}).getAttribute?.("href"),
        italic: [...sec.querySelectorAll("cite.work")].every((c) => getComputedStyle(c).fontStyle === "italic"),
        covers: sec.querySelectorAll(".author-book__cover img").length,
      };
    });
    chk(r.shown && r.first === "library-reading", `C1 ${name}: Continue reading is the first shelf`, JSON.stringify(r));
    chk(JSON.stringify(r.ids) === JSON.stringify(["pride-and-prejudice", "dracula"]), `C2 ${name}: the latest first; a book typed to its end and a story are left out`, r.ids.join(" "));
    chk(r.lines.every((l) => /^\d{1,2}% typed$/.test(l)) && r.all === "/library/?status=started" && r.covers === 2 && r.italic, `C3 ${name}: each says how much is typed, with its cover and its title in italics; See all is the books started and not finished`, JSON.stringify(r));
    chk(r.cls < 0.01, `C4 ${name}: filling it moves nothing`, r.cls.toFixed(4));
    /* The second visit, with both lists held back. */
    const hold = [];
    await p.route(/\/data\/library-(list|covers)\.json/, (route) => { hold.push(route); });
    await p.goto(`${B}/library/`, { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => { const c = [...document.querySelectorAll("#library-reading .author-book__cover img")]; return c.length === 2 && c.every((i) => i.complete && i.naturalWidth > 0); }, null, { timeout: 8000 }).catch(() => {});
    const early = await p.evaluate(() => ({ ids: [...document.querySelectorAll("#library-reading .shelf__item")].map((li) => li.dataset.id), lines: [...document.querySelectorAll("#library-reading .shelf__line")].map((l) => l.textContent), covers: [...document.querySelectorAll("#library-reading .author-book__cover img")].filter((i) => i.naturalWidth > 0).length }));
    chk(JSON.stringify(early.ids) === JSON.stringify(r.ids) && JSON.stringify(early.lines) === JSON.stringify(r.lines) && early.covers === 2, `C6 ${name}: the next visit shows the same cards, covers and all, before either list has come`, JSON.stringify(early));
    await p.evaluate(() => { window.__first = document.querySelector("#library-reading .shelf__item"); });
    await p.unroute(/\/data\/library-(list|covers)\.json/);
    for (const route of hold) await route.continue().catch(() => {});
    await p.waitForTimeout(800);
    const late = await p.evaluate(() => ({ kept: window.__first === document.querySelector("#library-reading .shelf__item"), cls: window.__cls }));
    chk(late.kept && late.cls < 0.01, `C7 ${name}: when the lists come, the cards that are right stay as they are and nothing moves`, JSON.stringify(late));
    if (name === "computer") {
      await p.click("#library-reading .shelf__all");
      await p.waitForFunction(() => /^\d+ of /.test((document.querySelector("[data-lc-count]") || {}).textContent || ""), null, { timeout: 10000 }).catch(() => {});
      const l = await p.evaluate(() => ({ front: document.getElementById("library-front").hidden, rows: [...document.querySelectorAll("#library-list .lc-row")].filter((e) => !e.hidden).map((e) => e.dataset.id) }));
      chk(l.front && l.rows.length === 2 && l.rows.includes("dracula") && l.rows.includes("pride-and-prejudice"), "C5 See all opens the list of them, under the search", JSON.stringify(l));
      await p.evaluate(() => { try { localStorage.removeItem("tt:list:library"); } catch {} });
    }
    await ctx.close();
  }

  /* ── D. the keyboard and the arrows ────────────────────────────── */
  console.log("\nD. the keyboard and the arrows");
  {
    /* 800 px, where the six covers are wider than their row. */
    const ctx = await browser.newContext({ ...DESK, viewport: { width: 800, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(`${B}/library/`, { waitUntil: "networkidle" });
    await p.focus("#library-all");
    const stops = [];
    for (let i = 0; i < 7; i++) {
      await p.keyboard.press("Tab");
      /* The row scrolls smoothly where motion is allowed. */
      await p.waitForTimeout(700);
      stops.push(await p.evaluate(() => {
        const a = document.activeElement, row = a.closest("[data-shelf-row]");
        if (!row) return { out: a.className || a.tagName };
        const r = a.getBoundingClientRect(), b = row.getBoundingClientRect();
        const cs = getComputedStyle(a);
        return { card: a.classList.contains("shelf__card"), shelf: a.closest(".shelf").id, inView: r.left >= b.left - 2 && r.right <= b.right + 2, x: Math.round(r.left - b.left), xr: Math.round(b.right - r.right), ring: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2 };
      }));
    }
    const cards = stops.filter((s) => s.card && s.shelf === "library-rec");
    chk(cards.length === 6 && cards.every((s) => s.inView && s.ring), "D1 Tab goes from the ways in to each card of the shelf in turn, each in view with a ring", JSON.stringify(stops.filter((x) => !x.inView)));
    await p.reload({ waitUntil: "networkidle" });
    const a = await p.evaluate(() => {
      const box = document.querySelector("#library-rec [data-shelf-arrows]");
      const [back, more] = box.querySelectorAll("button");
      const r = more.getBoundingClientRect();
      return { shown: !box.hidden && getComputedStyle(box).display !== "none", w: r.width, h: r.height, back: back.disabled, more: more.disabled, svg: !!more.querySelector("svg"), tab: more.tabIndex };
    });
    chk(a.shown && a.w >= 44 && a.h >= 44 && a.back && !a.more && a.svg && a.tab === -1, "D3 on a computer the arrows show, 44 px, with their icons; Back is off at the start", JSON.stringify(a));
    await p.click("#library-rec [data-shelf-step='1']");
    await p.waitForTimeout(900);
    const moved = await p.evaluate(() => { const row = document.querySelector("#library-rec [data-shelf-row]"); return { x: row.scrollLeft, back: document.querySelector("#library-rec [data-shelf-step='-1']").disabled, more: document.querySelector("#library-rec [data-shelf-step='1']").disabled }; });
    chk(moved.x > 50 && !moved.back && moved.more, "D4 More moves the row on to its end: Back is on and More is off", JSON.stringify(moved));
    await ctx.close();
    const ph = await browser.newContext(PHONE);
    const q = await ph.newPage();
    await q.goto(`${B}/library/`, { waitUntil: "networkidle" });
    const shown = await q.evaluate(() => [...document.querySelectorAll("[data-shelf-arrows]")].some((b) => getComputedStyle(b).display !== "none"));
    chk(!shown, "D5 a touch screen has no arrows: a swipe moves the row");
    await ph.close();
  }

  /* ── G. whole covers (release 287) ─────────────────────────────── */
  console.log("\nG. whole covers");
  for (const w of [320, 390, 768, 1280, 1440, 1920]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    await p.goto(`${B}/library/`, { waitUntil: "networkidle" });
    const bad = [];
    for (const where of ["start", "middle", "end"]) {
      const r = await p.evaluate(async (where) => {
        const out = [];
        for (const row of document.querySelectorAll("#library-front .shelf:not([hidden]) [data-shelf-row]")) {
          const box = row.getBoundingClientRect();
          const room = row.scrollWidth - row.clientWidth;
          row.style.scrollBehavior = "auto";
          row.scrollLeft = where === "start" ? 0 : where === "end" ? room : Math.round(room / 2);
          await new Promise((res) => setTimeout(res, 150));
          const id = row.closest(".shelf").id;
          let whole = 0;
          for (const li of row.children) {
            const b = li.getBoundingClientRect();
            const seen = Math.min(b.right, box.right) - Math.max(b.left, box.left);
            if (seen <= 1) continue;
            const t = li.querySelector(".shelf__name"), tb = t.getBoundingClientRect();
            const fully = b.left >= box.left - 1 && b.right <= box.right + 1 && tb.left >= box.left - 1 && tb.right <= box.right + 1;
            if (fully) whole++;
            else if (where !== "middle") out.push(id + ": " + t.textContent.trim().slice(0, 30) + " is cut (" + Math.round(b.left - box.left) + ".." + Math.round(b.right - box.left) + " of " + Math.round(box.width) + ")");
            if (t.scrollWidth > t.clientWidth + 1) out.push(id + ": a title is clipped");
          }
          if (!whole) out.push(id + ": no whole card in view");
          if (where === "middle" && room > 0 && Math.abs(row.scrollLeft - Math.round(room / 2)) > 1) { /* snapping may settle on a cover */ }
        }
        return out;
      }, where);
      bad.push(...r.map((x) => `${where} ${x}`));
    }
    chk(bad.length === 0, `G1 ${w} px: every card in view of every row is whole, its title inside the row and never clipped (start and end of each row)`, bad.slice(0, 4).join("; "));
    const n = await p.evaluate(() => {
      const row = document.querySelector("#library-rec [data-shelf-row]");
      const cols = getComputedStyle(row).gridTemplateColumns.split(" ").length;
      return { cols, w: Math.round(row.querySelector(".shelf__item").getBoundingClientRect().width), snap: getComputedStyle(row).scrollSnapType };
    });
    chk(n.w >= 100 && n.w <= 180 && /mandatory/.test(n.snap), `G2 ${w} px: a cover is ${n.w} px wide (100 to 180), and the row snaps to a cover`, JSON.stringify(n));
    await ctx.close();
  }

  /* ── E. a search ───────────────────────────────────────────────── */
  console.log("\nE. a search");
  {
    const ctx = await browser.newContext(DESK);
    await ctx.addInitScript(OBSERVE);
    const p = await ctx.newPage();
    await p.goto(`${B}/library/`, { waitUntil: "networkidle" });
    await p.fill("#library-search", "dracula");
    await p.waitForFunction(() => /^\d+ of /.test(document.querySelector("[data-lc-count]").textContent), null, { timeout: 10000 }).catch(() => {});
    const r = await p.evaluate(() => {
      const first = [...document.querySelectorAll("#library-list .lc-row")].find((e) => !e.hidden);
      const s = document.querySelector(".lib-summary").getBoundingClientRect();
      return { front: document.getElementById("library-front").hidden, first: first && first.dataset.id, gap: first ? first.getBoundingClientRect().top - s.bottom : 999 };
    });
    chk(r.front && r.first === "dracula" && r.gap < 120, "E1 a search: the front steps aside, the list under the search", JSON.stringify(r));
    await p.fill("#library-search", "");
    await p.waitForTimeout(400);
    chk(await p.evaluate(() => !document.getElementById("library-front").hidden), "E2 cleared, the front is back");
    await ctx.close();
    const c2 = await browser.newContext(DESK);
    await c2.addInitScript(OBSERVE);
    const p2 = await c2.newPage();
    await p2.goto(`${B}/library/?genre=${encodeURIComponent((listData.books[0] || [])[4] || "")}`, { waitUntil: "networkidle" });
    await p2.waitForTimeout(400);
    const r2 = await p2.evaluate(() => ({ front: document.getElementById("library-front").hidden, cls: window.__cls }));
    chk(r2.front && r2.cls < 0.01, "E3 an address with a filter opens on the list, and nothing moves", JSON.stringify(r2));
    await c2.close();
  }

  /* ── F. targets ────────────────────────────────────────────────── */
  console.log("\nF. targets");
  for (const [name, opts] of [["computer", DESK], ["phone", PHONE]]) {
    const ctx = await browser.newContext(opts);
    const p = await ctx.newPage();
    await p.goto(`${B}/library/`, { waitUntil: "networkidle" });
    const small = await p.evaluate(() => [...document.querySelectorAll("#library-front a, #library-front button")].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [e.className, Math.round(r.width), Math.round(r.height)]; }).filter(([, w, h]) => w < 44 || h < 44));
    chk(small.length === 0, `F1 ${name}: every target on the front is at least 44 px`, JSON.stringify(small.slice(0, 4)));
    await ctx.close();
  }

  /* ── H. what is fetched, and when ──────────────────────────────── */
  console.log("\nH. what is fetched, and when");
  const watch = (p) => { const got = []; p.on("request", (r) => { const u = new URL(r.url()).pathname; if (/\/data\/library-/.test(u) || /pages\/library-(list|rec)/.test(u)) got.push(u.replace(/.*\//, "").replace(/\.[0-9a-f]{6,}\./, ".")); }); return got; };
  const lists = (got) => got.filter((u) => u === "library-list.json").length;
  const state = (p) => p.evaluate(() => ({ front: !document.getElementById("library-front").hidden, rows: [...document.querySelectorAll("#library-list .lc-row")].filter((e) => e.getClientRects().length).map((e) => e.dataset.id), count: document.querySelector("[data-lc-count]").textContent, says: !!document.querySelector("[data-lc-count]").getClientRects().length, bar: !!document.querySelector(".lc-bar").getClientRects().length }));
  const foundSome = (p) => p.waitForFunction(() => /^[\d,]+ of /.test(document.querySelector("[data-lc-count]").textContent), null, { timeout: 15000 }).catch(() => {});
  for (const [name, opts] of [["computer", DESK], ["phone", PHONE]]) {
    const ctx = await browser.newContext(opts);
    const p = await ctx.newPage();
    const got = watch(p);
    await p.goto(`${B}/library/`, { waitUntil: "networkidle" });
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await p.waitForTimeout(600);
    chk(!got.length, `H1 ${name}: a first visit, scrolled to its end, asks for no list and no script of it`, got.join(" "));
    /* The list held back while a letter is typed and more follow. */
    let let_go; const gate = new Promise((ok) => { let_go = ok; });
    await p.route(/\/data\/library-list\.json/, async (route) => { await gate; await route.continue(); });
    await p.locator("#library-search").click();
    await p.waitForTimeout(300);
    chk(lists(got) === 1, `H2 ${name}: a touch of the search asks for the list, once`, got.join(" "));
    await p.keyboard.type("d");
    await p.waitForTimeout(200);
    const one = await state(p);
    await p.keyboard.type("racul");
    let_go();
    await foundSome(p);
    await p.keyboard.type("a");
    await p.waitForTimeout(500);
    const all = await state(p);
    const value = await p.inputValue("#library-search");
    chk(!one.front && value === "dracula" && all.rows.includes("dracula") && !all.front && lists(got) === 1, `H3 ${name}: the front steps aside at the first letter, and the letters typed before the list came are searched, over every book`, JSON.stringify({ one: one.front, value, rows: all.rows.slice(0, 4), count: all.count }));
    await p.fill("#library-search", "z");
    await p.waitForTimeout(500);
    const want = listData.books.filter((b) => /z/i.test(`${b[1]} ${b[2]}`)).length, z = await state(p);
    chk(Number((z.count.match(/^[\d,]+/) || ["0"])[0].replace(/,/g, "")) >= want && want > 20, `H4 ${name}: one letter searches every book`, `${z.count}; ${want} with z in the title or the author`);
    await ctx.close();
    /* Filters, pressed first, on a slow line. */
    const c2 = await browser.newContext(opts);
    const q = await c2.newPage();
    const got2 = watch(q);
    let go2; const gate2 = new Promise((ok) => { go2 = ok; });
    await q.route(/\/data\/library-list\.json/, async (route) => { await gate2; await route.continue(); });
    await q.goto(`${B}/library/`, { waitUntil: "load" });
    await q.waitForSelector("[data-lc-asks]", { state: "attached" });
    await q.click("[data-lc-open]");
    await q.waitForSelector("[data-lc-sheet][open]", { timeout: 2000 }).catch(() => {});
    const opened = await q.evaluate(() => document.querySelector("[data-lc-sheet]").open);
    await q.selectOption('[data-lc-filter="genre"]', "poetry");
    go2();
    await foundSome(q);
    const authors = await q.evaluate(() => document.querySelector('[data-lc-filter="by"]').options.length);
    await q.click("[data-lc-show]");
    await q.waitForTimeout(300);
    const f = await state(q), poems = listData.books.filter((b) => b[4] === "poetry").length;
    chk(opened && lists(got2) === 1 && f.count.startsWith(`${poems.toLocaleString("en-US")} of `) && !f.front && f.rows.length === Math.min(200, poems) && authors > 100 && /genre=poetry/.test(q.url()) && !(await q.evaluate(() => document.querySelector("[data-lc-sheet]").open)), `H5 ${name}: Filters opens at once, a choice made before the list came is kept, and the authors are there when it has`, JSON.stringify({ opened, count: f.count, rows: f.rows.length, poems, authors, url: q.url() }));
    await c2.close();
  }
  {
    /* Books begun: the list once, to set the shelves right, and none on a
       visit with nothing new. */
    const ctx = await browser.newContext(DESK);
    const p = await ctx.newPage();
    const got = watch(p);
    await p.goto(`${B}/library/`, { waitUntil: "load" });
    await SEED(p, [["dracula", 40, 3600e3]]);
    await p.goto(`${B}/library/`, { waitUntil: "networkidle" });
    await p.waitForFunction(() => document.getElementById("library-rec").dataset.personal === "true", null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(300);
    const first = [...got], ids = () => p.evaluate(() => [...document.querySelectorAll("#library-front .shelf__item")].map((e) => e.dataset.id).join(" "));
    const was = await ids();
    got.length = 0;
    await p.goto(`${B}/library/`, { waitUntil: "networkidle" });
    await p.waitForFunction(() => document.getElementById("library-rec").dataset.personal === "true", null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(300);
    chk(lists(first) === 1 && !got.some((u) => /json/.test(u)) && (await ids()) === was && was.startsWith("dracula "), "H6 with a book begun the shelves are set right once; the next visit shows the same and asks for no data file", `${first.join(" ")} | ${got.join(" ")}`);
    await ctx.close();
    /* A list that does not come. */
    const c2 = await browser.newContext(PHONE);
    const q = await c2.newPage();
    await q.route(/\/data\/library-list\.json/, (route) => route.abort());
    await q.goto(`${B}/library/`, { waitUntil: "load" });
    await q.fill("#library-search", "dracula");
    await q.waitForSelector("[data-list-failed]", { timeout: 10000 }).catch(() => {});
    const lost = await state(q);
    await q.unroute(/\/data\/library-list\.json/);
    await q.evaluate(() => document.activeElement.blur());
    await q.locator("#library-search").tap();
    await foundSome(q);
    const back = await state(q);
    chk(lost.front && lost.says && lost.bar && /did not load/.test(lost.count) && back.rows.includes("dracula") && !back.front, "H7 a list that does not come says so and leaves the front; the next touch asks again, and the search is answered", JSON.stringify({ lost, back: back.rows.slice(0, 3) }));
    await c2.close();
  }

  /* ── I. covers on a slow line ──────────────────────────────────── */
  console.log("\nI. covers on a slow line");
  for (const [name, opts] of [["computer", DESK], ["phone", PHONE]]) for (const begun of [false, true]) {
    const ctx = await browser.newContext(opts);
    await ctx.addInitScript(OBSERVE);
    const p = await ctx.newPage();
    if (begun) { await p.goto(`${B}/library/`, { waitUntil: "load" }); await SEED(p, [["dracula", 40, 3600e3], ["pride-and-prejudice", 12, 0]]); await p.goto(`${B}/library/`, { waitUntil: "networkidle" }); await p.waitForTimeout(500); }
    const hold = [];
    await p.route(/\/assets\/img\/(covers|shelf)\//, (route) => { hold.push(route); });
    await p.goto(`${B}/library/`, { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(1200);
    const at = () => p.evaluate(() => [document.documentElement.scrollHeight, ...[...document.querySelectorAll("#library-front .shelf__item, #library-front .shelf, .lib-ways")].filter((e) => e.getClientRects().length).map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.top)} ${Math.round(r.height)}`; })].join("|"));
    const before = await at();
    await p.unroute(/\/assets\/img\/(covers|shelf)\//);
    const n = hold.length;
    for (const route of hold) await route.continue().catch(() => {});
    await p.waitForFunction(() => [...document.querySelectorAll("#library-front img")].filter((i) => i.loading === "eager").every((i) => i.complete && i.naturalWidth), null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(400);
    const after = await at(), cls = await p.evaluate(() => window.__cls);
    chk(n >= 3 && before === after && cls < 0.01, `I1 ${name}${begun ? ", with books begun" : ""}: ${n} covers held back keep their room, and nothing moves when they come`, `${cls.toFixed(4)} ${before === after ? "" : `${before} then ${after}`}`);
    await ctx.close();
  }

  /* Continue, on the Library's page (/menu/library/; the section pages,
     third part; plans/menu-overhaul.md, section 10): one row naming the
     book typed in last and not typed to its end, from this browser
     alone, drawn before the first paint from what was kept the last
     time, so nothing moves. */
  console.log("\n## Continue, on the Library's page");
  {
    const ctx = await browser.newContext(PHONE);
    const p = await ctx.newPage();
    await p.addInitScript(OBSERVE);
    const asked = [];
    p.on("request", (r) => { if (/\/data\/library-list\.json/.test(r.url())) asked.push(r.url()); });
    const look = () => p.evaluate(() => {
      const a = document.querySelector("[data-library-continue]"), main = document.querySelector("main");
      const shown = !!a && a.getClientRects().length > 0;
      const r = shown ? a.getBoundingClientRect() : null;
      const firstLink = [...main.querySelectorAll("a[href]")].filter((x) => x.getClientRects().length)[0];
      const title = a && a.querySelector("[data-continue-title]");
      return { there: !!a, shown, href: a && a.getAttribute("href"), kicker: a ? a.querySelector(".section-continue__kicker").textContent.trim() : "", title: title ? title.textContent : "", h: r ? Math.round(r.height) : 0, first: shown && firstLink === a,
        whole: !!title && title.scrollWidth <= title.clientWidth + 1 && getComputedStyle(title).textOverflow !== "ellipsis", icons: a ? a.querySelectorAll("svg").length : 0,
        kept: localStorage.getItem("tt:library-continue"), cls: Math.round((window.__cls || 0) * 1000) / 1000, sideways: document.documentElement.scrollWidth - innerWidth };
    });
    await p.goto(B + "/menu/library/", { waitUntil: "load" });
    await p.waitForTimeout(700);
    const fresh = await look();
    chk(fresh.there && !fresh.shown && !fresh.kept && asked.length === 0, "a new visitor sees no Continue row, nothing is kept, and the list of books is not asked for", JSON.stringify({ ...fresh, asked: asked.length }));
    const [older, latest, done] = listData.books.filter((b) => Number(b[6]) > 5 && Number(b[6]) < 400).slice(0, 3).map((b) => b[0]);
    const titleOf = (slug) => listData.books.find((b) => b[0] === slug)[1];
    /* Two books begun, the second typed in more lately, and a third typed
       to its end most lately of all. */
    await SEED(p, [[older, 3, 2 * 864e5], [latest, 2, 36e5], [done, parasOf(done), 6e4]]);
    await p.reload({ waitUntil: "load" });
    await p.waitForFunction(() => !!localStorage.getItem("tt:library-continue"), null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
    const first = await look();
    const keptFirst = JSON.parse(first.kept || "null");
    chk(!first.shown && !!keptFirst && keptFirst.href === `/library/${latest}/` && keptFirst.title === titleOf(latest) && first.cls <= 0.02 && asked.length === 1,
      "the visit after a book is begun: the book typed in last and not finished is worked out and kept, the row is not drawn yet, and nothing moves", JSON.stringify({ ...first, asked: asked.length }));
    await p.reload({ waitUntil: "load" });
    const early = await look();
    await p.waitForTimeout(700);
    const next = await look();
    chk(early.shown && next.shown && next.href === `/library/${latest}/` && next.kicker === "Continue" && next.title === titleOf(latest) && next.h >= 44 && next.first && next.whole && next.icons === 2 && next.sideways <= 0,
      "the next visit: the row is there when the page loads, Continue and the book's title, whole, a 44 px link with its two icons, the first link of the page", JSON.stringify({ early: early.shown, ...next }));
    chk(next.cls <= 0.02, "and it is drawn before the first paint: nothing on the page moves", String(next.cls));
    await Promise.all([p.waitForURL((u) => u.pathname === `/library/${latest}/`, { timeout: 10000 }).catch(() => {}), p.tap("[data-library-continue]")]);
    chk(new URL(p.url()).pathname === `/library/${latest}/`, "a press opens that book", p.url());
    /* Nothing left to continue: the row is taken away, and what was kept
       with it. */
    await p.goto(B + "/menu/library/", { waitUntil: "load" });
    await SEED(p, [[done, parasOf(done), 6e4]]);
    await p.reload({ waitUntil: "load" });
    await p.waitForFunction(() => !localStorage.getItem("tt:library-continue"), null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
    const none = await look();
    chk(!none.shown && !none.kept, "with every book begun typed to its end, the row goes and nothing is kept", JSON.stringify(none));
    /* What was kept is read as data, never trusted: an address that is
       not a book's draws no row. */
    await p.evaluate(() => localStorage.setItem("tt:library-continue", JSON.stringify({ href: "https://example.com/", title: "Elsewhere" })));
    await p.reload({ waitUntil: "load" });
    const bad = await p.evaluate(() => document.querySelector("[data-library-continue]").getClientRects().length > 0);
    chk(!bad, "a kept address that is not a book's own page draws no row");
    await ctx.close();
    const dctx = await browser.newContext(DESK);
    const d = await dctx.newPage();
    await d.goto(B + "/menu/library/", { waitUntil: "load" });
    await SEED(d, [[latest, 2, 36e5]]);
    await d.reload({ waitUntil: "load" });
    await d.waitForFunction(() => !!localStorage.getItem("tt:library-continue"), null, { timeout: 8000 }).catch(() => {});
    await d.reload({ waitUntil: "load" });
    await d.waitForTimeout(600);
    /* The row is shown with the book's own title; a far longer one is
       then written into it, to see the row's own measure and wrapping. */
    const wide = await d.evaluate(() => { const a = document.querySelector("[data-library-continue]"), t = a.querySelector("[data-continue-title]"); const shown = a.getClientRects().length > 0; t.textContent = "A Title Long Enough to Need a Second Line in a Narrow Row, and Then Some More Words After It"; const r = a.getBoundingClientRect(); return { shown, w: Math.round(r.width), whole: t.scrollWidth <= t.clientWidth + 1 && getComputedStyle(t).overflow !== "hidden" && getComputedStyle(t).textOverflow !== "ellipsis", lines: Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight)) }; });
    chk(wide.shown && wide.w <= 420 && wide.whole && wide.lines >= 2, "at 1440 px the row keeps a narrow measure, and a long title wraps and is never cut", JSON.stringify(wide));
    await dctx.close();
  }
} finally {
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
