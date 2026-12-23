#!/usr/bin/env node
/* check-library-shelves: the front of /library/, the Apple way
   (plans/apple-sitewide.md, phase 5; src/library.njk,
   src/_includes/partials/shelf.njk, src/_data/libraryShelves.js,
   src/assets/js/pages/library-shelves.js, library-extras.css).

     A. The build: the first page has the title, the search, the shelves
        and All books before the list, with no grid of the menu's links
        under the shelves (release 287); Continue reading is there,
        hidden; every themed shelf with a cover on it is a shelf, its See
        all its own page, each card a link to a real page and its cover a
        lazy picture with its size; a page past the first has no front.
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
        focused card is in view with a ring, and See all is a stop. On a
        computer with a mouse the arrows move a row, at least 44 px, and
        are off at its end.
     G. Whole covers (release 287): at 390, 768, 1280 and 1440 px every
        card in view of a row, its title and line included, sits wholly
        inside the row's visible box, and the arrows stop on a whole
        cover; a title wraps and is never cut.
     E. A search: the front steps aside and the list is under the search;
        cleared, the front is back. An address with a filter opens on the
        list.
     F. Every target on the front is at least 44 px, on a phone too.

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
  const sections = [...front.matchAll(/<section[^>]*id="?(library-shelf-[a-z0-9-]+)"?[^>]*>([\s\S]*?)<\/section>/g)];
  const lsh = (await import("../src/_data/libraryShelves.js")).default;
  chk(sections.length === lsh.shelves.length && lsh.shelves.length >= 4, `A3 ${lsh.shelves.length} themed shelves on the front`, sections.map((m) => m[1]).join(" "));
  const bad = [];
  for (const [, id, body] of sections) {
    const sh = lsh.shelves.find((s) => `library-shelf-${s.id}` === id);
    const all = (/class="?shelf__all"?[^>]*href="?([^" >]+)/.exec(body) || /href="?([^" >]+)"?[^>]*class="?shelf__all/.exec(body) || [])[1];
    if (!sh || all !== sh.href || !existsSync(`${SITE}${sh.href}index.html`)) bad.push(`${id}: See all ${all}`);
    const cards = [...body.matchAll(/<a[^>]*class="?author-book shelf__card"?[^>]*href="?([^" >]+)|<a[^>]*href="?([^" >]+)"?[^>]*class="?author-book shelf__card/g)].map((m) => m[1] || m[2]);
    const imgs = [...body.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
    if (!cards.length || cards.length !== sh.cards.length) bad.push(`${id}: ${cards.length} cards`);
    for (const h of cards) { const path = h.split("?")[0]; if (path.startsWith("/") && !path.startsWith("/practice/") && !existsSync(`${SITE}${path}index.html`)) bad.push(`${id}: ${h} is not a page`); }
    if (imgs.some((t) => !/loading="?lazy/.test(t) || !/width="?140/.test(t) || !/height="?210/.test(t))) bad.push(`${id}: a cover without its size or lazy loading`);
    if (new Set(imgs.map((t) => (/src="?([^" >]+)/.exec(t) || [])[1])).size !== imgs.length) bad.push(`${id}: a cover twice`);
  }
  /* The first shelf's covers go before every other picture, and the shelves'
     below go after: all asked for alike, the first came last on a slow
     line (December 23, 2026). */
  const recAt = html.indexOf("library-rec-title"), recImgs = [...html.slice(recAt, html.indexOf("</section>", recAt)).matchAll(/<img[^>]*>/g)].map((m) => m[0]);
  const late = sections.flatMap(([, , body]) => [...body.matchAll(/<img[^>]*>/g)].map((m) => m[0])).filter((t) => !/fetchpriority="?low/.test(t));
  chk(recAt > 0 && recImgs.length >= 4 && recImgs.every((t) => /loading="?eager/.test(t) && /fetchpriority="?high/.test(t)) && !late.length, "A5 the first shelf's covers are asked for at once and before every other, the shelves' below after them", `${recImgs.length} first, ${late.length} below not after them`);
  chk(bad.length === 0, "A4 each shelf's See all is its own page, each card a link to a real page, each cover lazy with its size, no cover twice", bad.slice(0, 4).join("; "));
  chk(!/library-parts|lib-parts|ap-links|More in the Library/.test(front), "A5 the menu's links are not repeated on the page (no grid of the Library's parts under the shelves)");
  chk(/id="?library-all"?/.test(front) && front.lastIndexOf("library-shelf-") < front.indexOf("library-all"), "A5b All books follows the last shelf");
  const p2 = readFileSync(`${SITE}/library/page/2/index.html`, "utf8");
  chk(!/library-front/.test(p2) && /id="?library-list/.test(p2), "A6 a page past the first is the list alone");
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
        const row = document.querySelector("#library-shelf-mysteries [data-shelf-row]");
        return {
          cls: window.__cls, side: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          reading: !document.getElementById("library-reading").hidden,
          rec: document.getElementById("library-rec-title").textContent, recAll: !!document.querySelector("#library-rec .shelf__all"),
          rowScrolls: row.scrollWidth > row.clientWidth + 10, snap: getComputedStyle(row).scrollSnapType,
          firstShelf: [...document.querySelectorAll("#library-front .shelf")].find((s) => !s.hidden).id,
        };
      });
      chk(!r.reading && r.firstShelf === "library-rec" && r.rec === "Short books to start with" && !r.recAll, `B1 ${name}, ${scheme}: no Continue reading; Short books to start with first, without See all`, JSON.stringify(r));
      chk(r.cls < 0.01 && r.side <= 0 && r.rowScrolls && /x/.test(r.snap), `B2 ${name}, ${scheme}: nothing moves (${r.cls.toFixed(4)}), the page does not scroll sideways, a shelf does, snapping to a cover`, JSON.stringify(r));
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
    await p.waitForFunction(() => document.querySelector(".lc-results:not([data-lc-wait])"), null, { timeout: 10000 }).catch(() => {});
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
    const ctx = await browser.newContext(DESK);
    const p = await ctx.newPage();
    await p.goto(`${B}/library/`, { waitUntil: "networkidle" });
    await p.focus("#library-shelf-horror .shelf__all");
    const stops = [];
    for (let i = 0; i < 14; i++) {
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
    const cards = stops.filter((s) => s.card && s.shelf === "library-shelf-horror");
    chk(cards.length === 12 && cards.every((s) => s.inView && s.ring), "D1 Tab reaches each card of a shelf in turn, each in view with a ring", JSON.stringify(stops.filter((x) => !x.inView)));
    chk(stops.some((s) => s.out && /shelf__all/.test(s.out)), "D2 and then the next shelf's See all", JSON.stringify(stops.slice(12)));
    const a = await p.evaluate(() => {
      const box = document.querySelector("#library-shelf-mysteries [data-shelf-arrows]");
      const [back, more] = box.querySelectorAll("button");
      const r = more.getBoundingClientRect();
      return { shown: !box.hidden && getComputedStyle(box).display !== "none", w: r.width, h: r.height, back: back.disabled, more: more.disabled, svg: !!more.querySelector("svg"), tab: more.tabIndex };
    });
    chk(a.shown && a.w >= 44 && a.h >= 44 && a.back && !a.more && a.svg && a.tab === -1, "D3 on a computer the arrows show, 44 px, with their icons; Back is off at the start", JSON.stringify(a));
    await p.click("#library-shelf-mysteries [data-shelf-step='1']");
    await p.waitForTimeout(900);
    const moved = await p.evaluate(() => { const row = document.querySelector("#library-shelf-mysteries [data-shelf-row]"); return { x: row.scrollLeft, back: document.querySelector("#library-shelf-mysteries [data-shelf-step='-1']").disabled }; });
    chk(moved.x > 200 && !moved.back, "D4 More moves the row on, and Back is on", JSON.stringify(moved));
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
      const row = document.querySelector("#library-shelf-mysteries [data-shelf-row]");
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
