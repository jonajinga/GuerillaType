#!/usr/bin/env node
/* The list pages' controls (partials/list-controls.njk,
   util/list-controls.js; the owner's request of 8 November 2026: "sort,
   search and filter on each mode page"): /challenges/, /drills/,
   /lessons/, /wordlists/, and the library's lists of books, quotes,
   poems, idioms, parables, stories and speeches.

     A. The data: each mode page's rows are its catalog, every one, and
        each filter value a row carries is one of the filter's options
        (engine/mode-lists.js, read here as the build reads it).
     B. Without JavaScript: the page is its whole list, every row shown,
        the controls hidden, and the count true to the data. The
        library's list is a hundred books to a page, with a pager to
        every page; with JavaScript, /library/ is every book, and a page
        past the first shows its own hundred until something is chosen.
     C. Search: as you type, capitals and accents aside; the rows shown
        are exactly the rows whose text holds every word, and the count
        says how many of how many.
     D. Every filter, every choice: the rows shown are exactly the rows
        the choice keeps (from their data, or from the person's record),
        the count says so, an empty result says so with a way to clear.
     E. Every sort: the rows come in the order it names.
     F. The address: each choice is in it; a page opened with one shows
        it; Back undoes a filter; a bare address brings back what this
        browser remembers; Clear filters clears it all.
     G. The person's record: a cleared challenge, a typed drill, a passed
        lesson and a practiced word list show their best, filter as done,
        and sort first by best and by recently played.
     H. A phone: one line on top, the search, Filters and Random (at
        every width since 14 November 2026, plans/quiet.md, section 7,
        answer 4), the sort and the fields in a sheet with their labels,
        the count on the sheet's button, Escape closes it and focus comes
        back; every control at least 44 px, and no field under 16 px (a
        phone zooms into a smaller one).
     I. Nothing moves while a page loads, with a filter in the address or
        without: the layout shifts add up to less than 0.01.
     J. 5,000 rows: the drills page with 5,000 drills is ready, and a
        search keystroke or a filter redraws it, in well under a frame
        budget a person notices (100 ms), and shows 200 at a time.
     K. A screen reader: the search and every field are named, the count
        is announced (a live region), and the Filters button says how
        many filters are chosen.
     M. The library's further pages: a page's own hundred and its pager
        until something is chosen, then every book, each cover from its
        own page's sheet.
     Q. The quotes: a page past the first keeps its own until something
        is chosen. The lists whose rows are in a file (util/file-list.js:
        the quotes, the first and last lines): the first page holds only
        the rows it shows and asks for no file until one is needed; Show
        more goes on through them all, in order; and Back returns to the
        row that was opened.
     N. A jump to the end of each list (the scroll bar, not a key) moves
        no row on screen: every row shown is laid out.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-mode-pages.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = process.env.BASE_URL || "http://localhost:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const imp = async (p) => (await import(pathToFileURL(join(ROOT, p)).href)).default;

/* ── A. the data ──────────────────────────────────────────────────── */
console.log("\nA. the data");
const modeLists = await imp("src/_data/modeLists.js");
const DATA = {
  /* The challenges are listed by ladder (engine/catalog.js). */
  challenges: new Set((await imp("src/_data/challenges.js")).map((c) => c.ladder)).size,
  drills: (await imp("src/_data/drills.js")).length,
  lessons: (await imp("src/_data/lessons.js")).length,
  wordlists: (await imp("src/_data/wordlistPages.js")).length,
  quotes: (await imp("src/_data/quotes.js")).length,
  /* The first poems and the shared ones (lib/poems-shared.js). */
  poetry: (await import(pathToFileURL(join(ROOT, "lib/poems-shared.js")).href)).sharedPoems().rows.length,
  idioms: (await imp("src/_data/idioms.js")).length,
  parables: (await imp("src/_data/parables.js")).length,
  stories: (await imp("src/_data/stories.js")).length,
  /* A language's drills, a page each (src/drills-language.njk). */
  drillsEn: ((await imp("src/_data/drillsByLanguage.js")).find((l) => l.code === "en") || { drills: [] }).drills.length,
  speeches: (await imp("src/_data/speeches.js")).length,
  /* Correspondence and Myths (release 262). */
  correspondence: (await imp("src/_data/correspondence.js")).items.length,
  myths: (await imp("src/_data/myths.js")).items.length,
};
/* The library's books, in the list's order, as the build wrote them
   (reading src/_data/books.js here would read every book). */
const LIBRARY = await fetch(`${B}/data/library-list.json`).then((r) => r.json()).catch(() => null);
DATA.library = LIBRARY ? LIBRARY.books.length : 0;
/* Each paged list's ids, in its order: the library's as the build wrote
   them, the quotes' as src/data/quotes.json keeps them. */
const LIST_IDS = {
  library: LIBRARY ? LIBRARY.books.map((b) => b[0]) : [],
  quotes: (await imp("src/_data/quotes.js")).map((q) => q.id),
};
for (const k of ["challenges", "drills", "lessons", "wordlists"]) {
  const L = modeLists[k];
  chk(L.rows.length === DATA[k], `A1 ${k}: one row per item in the catalog`, `${L.rows.length} of ${DATA[k]}`);
  const bad = [];
  for (const f of L.filters) {
    const vals = new Set(f.options.map((o) => o[0]));
    /* A value may be several, space-separated (a theme's languages). */
    for (const r of L.rows) for (const v of String(r[f.key] || "").split(" ").filter(Boolean)) if (!vals.has(v)) bad.push(`${r.id}.${f.key}=${v}`);
  }
  chk(bad.length === 0, `A2 ${k}: every value a row carries is one of its filter's choices`, bad.slice(0, 5).join(" "));
}
const { drillSuits } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/mode-lists.js")).href);
const { keyMap } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/layouts.js")).href);
const drillsData = await imp("src/_data/drills.js");
const suitsOn = (id) => new Set(drillsData.filter((d) => drillSuits(d, keyMap(id), keyMap("qwerty"))).map((d) => d.id));
chk(suitsOn("qwerty").size === drillsData.length, "A3 every drill suits QWERTY", `${suitsOn("qwerty").size} of ${drillsData.length}`);
chk(suitsOn("dvorak").has("home-row") && suitsOn("dvorak").has("short-3") && !suitsOn("russian").has("short-3"), "A4 on Dvorak, Home row suits (it follows the layout) and the words do; on Russian the Latin words do not");

const PAGES = [
  { key: "challenges", path: "/challenges/", many: "ladders" },
  { key: "drills", path: "/drills/", many: "drills" },
  { key: "drills-en", path: "/drills/en/", many: "drills", data: "drillsEn" },
  /* The lessons' stages are folded (release 224), so every lesson is
     drawn at once (`shows`), and a row in a closed stage counts as
     shown: the list holds it, one press away. The word lists' families
     are folds too, and their page asks for every row (wordlists.njk). */
  { key: "lessons", path: "/lessons/", many: "lessons", shows: Infinity },
  { key: "wordlists", path: "/wordlists/", many: "word lists", shows: Infinity },
  /* The quotes' page draws a row when it is first shown (`drawn`), so
     what each filter, sort and search must give is worked out from every
     page's HTML, which holds each quote once (wholeOf). */
  { key: "quotes", path: "/quotes/", many: "quotes", paged: 150, pager: "quotes", shows: 80, drawn: true },
  /* The poems are in files the page asks for (`files`), and its HTML
     holds only its front, the well-known ones. What needs every row in
     the page, each filter's choices, each sort and the count of a
     filter in the address, scripts/check-poems.mjs asks against the
     data (part E); the rest is asked here, as of any list. */
  { key: "poem", path: "/poetry/", many: "poems", data: "poetry", files: true },
  { key: "idiom", path: "/idioms/", many: "idioms", data: "idioms" },
  { key: "parable", path: "/parables/", many: "parables", data: "parables" },
  { key: "stories", path: "/stories/", many: "stories" },
  /* Every book, a hundred to a page. A page shows its own hundred until
     something is chosen (`rest`), and keeps no search for the next visit
     (`forgets`); the front, /library/, holds no row until it is asked
     (scripts/check-library-shelves.mjs, H). */
  { key: "library", path: "/library/page/1/", many: "books", paged: 100, pager: "library", rest: 100, forgets: true },
  { key: "speeches", path: "/speeches/", many: "speeches" },
  { key: "correspondence", path: "/correspondence/", many: "letters", data: "correspondence" },
  { key: "myth", path: "/myths/", many: "myths", data: "myths" },
];
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null;
const PHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const browser = await chromium.launch();
const CLS = () => {
  window.__cls = 0;
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch (e) {}
};
async function desk(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
  await ctx.addInitScript(CLS);
  return ctx;
}
const fmt = (n) => n.toLocaleString("en-US");

/* What the page shows, read in the page: every row's id, text, filter
   values and sort values, which rows are shown, in what order, and the
   count. */
const READ = (key) => {
  const results = document.querySelector("[data-lc-results]");
  const all = [...results.querySelectorAll(".lc-row:not([data-everyone])")];
  const fold = (s) => String(s || "").toLowerCase().replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, "\"").replace(/[‐-―−⸺⸻]/g, "-").replace(/-{2,}/g, "-").normalize("NFD").replace(/[̀-ͯ]/g, "");
  const visible = (el) => !el.hidden && (!!el.offsetParent || (!!el.closest("details:not([open])") && !el.closest("[hidden]")));
  return {
    rows: all.map((el) => ({ id: el.dataset.id, text: fold(`${(el.querySelector(".lib-item__main") || el).textContent} ${el.dataset.more || ""}`.replace(/\s+/g, " ")),
      f: Object.fromEntries(Object.entries(el.dataset).filter(([k]) => /^f[A-Z]/.test(k)).map(([k, v]) => [k.slice(1).toLowerCase(), v.split(" ").filter(Boolean)])),
      s: Object.fromEntries(Object.entries(el.dataset).filter(([k]) => /^s[A-Z]/.test(k)).map(([k, v]) => [k.slice(1).replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()).replace(/^-/, ""), v])),
      title: ((el.querySelector(".lib-item__title") || {}).textContent || "").trim() })),
    shown: [...results.querySelectorAll(".lc-row:not([data-everyone])")].filter(visible).map((el) => el.dataset.id),
    count: (document.querySelector(`[data-lc="${key}"] [data-lc-count]`) || {}).textContent || "",
    empty: !!document.querySelector("[data-lc-empty]:not([hidden])"),
    search: location.search,
  };
};
const fold = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

async function waitDrawn(p) {
  await p.waitForFunction(() => { const r = document.querySelector("[data-lc-results]"); return r && !r.hasAttribute("data-lc-wait") && document.querySelector("[data-lc][data-lc-ready]"); }, null, { timeout: 30000 }).catch(() => {});
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}
/* The sort and the filters are in the Filters sheet at every width:
   open it, choose, and close it as a person would. */
async function choose(p, sel, value) {
  const open = await p.evaluate(() => { const d = document.querySelector("[data-lc-sheet]"); return !!(d && d.open); });
  if (!open) {
    await p.click("[data-lc-open]");
    await p.waitForSelector("[data-lc-sheet][open]", { timeout: 3000 });
  }
  await p.selectOption(sel, value);
  await waitDrawn(p);
  await p.keyboard.press("Escape");
  await p.waitForFunction(() => !document.querySelector("[data-lc-sheet]").open, null, { timeout: 3000 }).catch(() => {});
}

/* Every row of a list that is in pages, as READ gives a row: from the
   HTML of each page, in order, with the passages' whole words, which the
   search reads too. */
async function wholeOf(p, pg, total) {
  const urls = [pg.path, ...Array.from({ length: Math.ceil(total / pg.paged) - 1 }, (_, i) => `${pg.path}page/${i + 2}/`)];
  await p.evaluate(async (urls) => {
    const host = document.createElement("div");
    host.setAttribute("data-lc-results", "");
    for (const u of urls) {
      const doc = new DOMParser().parseFromString(await (await fetch(u)).text(), "text/html");
      host.append(...doc.querySelectorAll("[data-lc-results] .lc-row"));
    }
    const words = await (await fetch("/data/quotes-passages.json")).json();
    for (const el of host.children) if (words[el.dataset.id]) el.dataset.more = `${el.dataset.more || ""} ${words[el.dataset.id]}`;
    document.body.replaceChildren(host);
  }, urls);
  return (await p.evaluate(READ, pg.key)).rows;
}

for (const pg of PAGES) {
  if (ONLY && !ONLY.has(pg.key)) continue;
  const total = DATA[pg.data || pg.key];
  console.log(`\n${pg.path}`);

  /* ── B. without JavaScript ──────────────────────────────────────── */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto(B + pg.path, { waitUntil: "load" });
    const got = await p.evaluate((key) => ({
      rows: document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])").length,
      shown: [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => !!el.offsetParent || (!!el.closest("details:not([open])") && !el.closest("[hidden]"))).length,
      bar: getComputedStyle(document.querySelector(".lc-bar")).display,
      count: (document.querySelector(`[data-lc="${key}"] [data-lc-count]`) || {}).textContent || "",
      starts: [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone]) a[href]")].length,
      ids: [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].map((el) => el.dataset.id),
    }), pg.key);
    /* The page's own order, as the HTML has it: a draw moves the rows
       it shows, so the order in the page after it is not this. */
    pg.order = new Map(got.ids.map((id, i) => [id, i]));
    if (pg.paged) {
      /* A hundred to a page, in the list's order, and a pager to every
         page. */
      const ids = LIST_IDS[pg.key];
      pg.order = new Map(ids.map((id, i) => [id, i]));
      const want = ids.slice(0, pg.paged);
      const pages = Math.ceil(total / pg.paged);
      const pager = await p.$$eval(`#${pg.pager}-pager .lib-pager__list > li`, (els) => els.map((li) => li.textContent.trim()));
      /* The pager names a few pages (partials/list-pager.njk), and Next
         goes through them all, to the last. */
      const next = await (async () => {
        const seen = [];
        for (let u = pg.path; u && seen.length <= pages; ) {
          seen.push(u);
          const tag = ((await (await fetch(B + u)).text()).match(/<a\b[^>]*\brel="?next\b[^>]*>/) || [""])[0];
          u = (tag.match(/\bhref="?([^" >]+)/) || [])[1];
        }
        return seen;
      })();
      chk(got.rows === pg.paged && got.shown === pg.paged && same(got.ids, want), `B1 no JavaScript: the first ${pg.paged} rows, in the list's order, are there and shown`, `${got.shown} shown, ${got.rows} rows`);
      const few = pages <= 9 ? Array.from({ length: pages }, (_, k) => String(k + 1)) : ["1", "2", "3", "…", String(pages)];
      chk(new Set(next).size === pages && next.length === pages && same(pager, few), `B5 no JavaScript: the pager names a few pages and the last, and Next reaches every one of the ${pages}`, `${pager.join(" ")}; ${next.length} by Next`);
      chk(got.count.trim() === `${fmt(total)} ${pg.many}, 1 to ${pg.paged} on this page`, "B3 no JavaScript: the count is the data's", got.count);
      chk(got.starts >= pg.paged, "B4 every row links to its start", `${got.starts} links`);
    } else if (pg.files) {
      pg.front = got.rows;
      chk(got.rows >= 20 && got.rows < 50 && got.shown === got.rows, "B1 no JavaScript: the rows of its front are there and shown", `${got.shown} shown, ${got.rows} rows`);
      chk(got.count.trim() === `${fmt(total)} ${pg.many}`, "B3 no JavaScript: the count is the data's", got.count);
      chk(got.starts >= got.rows, "B4 every row links to its start", `${got.starts} links`);
    } else {
      chk(got.rows === total && got.shown === total, `B1 no JavaScript: every row is there and shown`, `${got.shown} shown, ${got.rows} rows, ${total} in the data`);
      chk(got.count.trim() === `${fmt(total)} ${pg.many}` || got.count.trim().startsWith(`${fmt(total)} ${pg.many} · `), "B3 no JavaScript: the count is the data's", got.count);
      chk(got.starts >= total, "B4 every row links to its start", `${got.starts} links`);
    }
    chk(got.bar === "none", "B2 no JavaScript: the controls are hidden", got.bar);
    await ctx.close();
  }

  const ctx = await desk();
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  let whole = null;
  if (pg.drawn) {
    await p.goto(B + "/404.html", { waitUntil: "load" });
    whole = await wholeOf(p, pg, total);
    chk(whole.length === total && new Set(whole.map((r) => r.id)).size === total && same(whole.map((r) => r.id), LIST_IDS[pg.key]), "B6 every row is in the HTML of one of the list's pages, once, in the list's order", `${whole.length} of ${total}`);
    pg.order = new Map(whole.map((r, i) => [r.id, i]));
  }
  await p.goto(B + pg.path, { waitUntil: "load" });
  await waitDrawn(p);
  let s = await p.evaluate(READ, pg.key);
  /* How many rows stand there with nothing chosen. */
  const atRest = pg.files ? pg.front : pg.rest || Math.min(total, pg.shows || 200);
  chk(s.count.startsWith(`${fmt(total)} ${pg.many}`) && s.shown.length === atRest, `C0 with JavaScript: the whole count, and ${pg.files ? "its front" : `up to ${pg.rest || (pg.shows === Infinity ? "every" : pg.shows || 200)} rows`} shown`, `${s.count}; ${s.shown.length} shown`);
  const cls0 = await p.evaluate(() => window.__cls);
  /* ── N. a jump to the end ───────────────────────────────────────── */
  {
    /* As the scroll bar does it (not a key, which a shift is excused
       for): every row shown is laid out, so the rows on screen at the
       end stay where they are. */
    const jump = await p.evaluate(async () => {
      const before = window.__cls;
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const at = () => [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => { if (el.hidden) return false; const b = el.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; }).map((el) => [el.dataset.id, Math.round(el.getBoundingClientRect().top)]);
      const first = at();
      await new Promise((r) => setTimeout(r, 700));
      const later = new Map(at());
      return { cls: window.__cls - before, rows: first.length, moved: first.filter(([id, y]) => later.get(id) !== y).length, y: Math.round(scrollY) };
    });
    chk(jump.cls < 0.01 && jump.moved === 0, "N1 a jump to the end of the list moves nothing", `layout shift ${jump.cls.toFixed(4)}, ${jump.moved} of ${jump.rows} rows on screen moved`);
    await p.evaluate(() => window.scrollTo(0, 0));
  }
  {
    const h = await p.evaluate(() => [...document.querySelectorAll(".lc-bar [data-lc-q], .lc-bar select, .lc-bar__row > .btn")].filter((el) => el.offsetParent).map((el) => {
      const r = el.getBoundingClientRect(); return [Math.round(r.height * 10) / 10, Math.round((r.top + r.height / 2) * 10) / 10];
    }));
    const row1 = await p.evaluate(() => [...document.querySelectorAll(".lc-bar__row > *")].filter((el) => el.offsetParent).map((el) => { const r = (el.querySelector("input,select") || el).getBoundingClientRect(); return Math.round(r.top + r.height / 2); }));
    chk(h.length > 1 && h.every(([x]) => Math.abs(x - h[0][0]) <= 1 && x >= 44 && x <= 52) && row1.every((y) => Math.abs(y - row1[0]) <= 1),
      "L1 the search, Filters and Random are one height, on one line", JSON.stringify({ h: h.map((x) => x[0]), row1 }));
  }
  const all = (whole || s.rows).slice().sort((a, b) => pg.order.get(a.id) - pg.order.get(b.id));
  const visibleOrder = (ids) => ids.slice(0, pg.shows || 200);
  const expectShown = (ids) => { const want = visibleOrder(ids); return same(s.shown, want); };

  /* ── C. search ───────────────────────────────────────────────────── */
  {
    const word = (all.find((r) => /\w{5,}/.test(r.title)) || all[0]).title.match(/[A-Za-zÀ-ÿ]{4,}/)[0];
    const q = word.toUpperCase();
    /* A list in files answers when the file with its rows has come. */
    const answered = () => pg.files || pg.drawn ? p.waitForFunction(() => /^[\d,]+ of /.test((document.querySelector("[data-lc-count]") || {}).textContent || ""), null, { timeout: 15000 }).catch(() => {}) : null;
    await p.fill("[data-lc-q]", q);
    await waitDrawn(p);
    await answered();
    /* The passages' whole words join a moment after the first search. */
    if (pg.drawn) { await p.waitForLoadState("networkidle"); await waitDrawn(p); }
    s = await p.evaluate(READ, pg.key);
    /* Read the rows' words again: a list may add words to search once
       the search is used (the speeches' words, /data/speeches-words.json). */
    const want = (whole || s.rows).slice().sort((a, b) => pg.order.get(a.id) - pg.order.get(b.id)).filter((r) => r.text.includes(fold(q))).map((r) => r.id);
    chk(want.length > 0 && same([...s.shown].sort(), visibleOrder(want).sort()), `C1 search "${q}": exactly the rows that hold it, whatever the case`, `${s.shown.length} shown, ${want.length} expected`);
    chk(s.count.startsWith(`${fmt(want.length)} of ${fmt(total)} ${pg.many}`), "C2 the count says how many of how many", s.count);
    chk(new URLSearchParams(s.search).get("q") === q, "C3 the search is in the address", s.search);
    const two = `${fold(word)} zzqxj`;
    await p.fill("[data-lc-q]", two);
    await waitDrawn(p);
    if (pg.files) await p.waitForFunction(() => /^0 of /.test((document.querySelector("[data-lc-count]") || {}).textContent || ""), null, { timeout: 15000 }).catch(() => {});
    s = await p.evaluate(READ, pg.key);
    chk(s.shown.length === 0 && s.empty && /^0 of /.test(s.count), "C4 every word must match; none, and the list says so", s.count);
    await p.click("[data-lc-empty] [data-lc-clear]");
    await waitDrawn(p);
    s = await p.evaluate(READ, pg.key);
    chk(s.shown.length === atRest && (await p.inputValue("[data-lc-q]")) === "" && s.search === "", "C5 Clear filters in the empty list brings the whole list back", s.search);
    chk(await p.evaluate(() => document.activeElement && document.activeElement.matches("[data-lc-q]")), "C6 and focus goes to the search");
  }

  /* ── D. every filter, every choice ──────────────────────────────── */
  const filters = await p.$$eval("[data-lc-filter]", (els) => els.map((el) => ({ key: el.dataset.lcFilter, values: [...el.options].map((o) => o.value).filter(Boolean) })));
  /* A language's drills type its own words: on QWERTY (the gate's
     layout) each English drill suits. */
  const suits = pg.key === "drills" ? suitsOn("qwerty") : pg.key.startsWith("drills-") ? new Set(all.map((r) => r.id)) : null;
  let dBad = [];
  let dn = 0;
  for (const f of pg.files ? [] : filters) {
    /* A filter with many choices (the library's 688 authors) is tried
       on 30 of them, spread from first to last. */
    const values = f.values.length > 40 ? Array.from({ length: 30 }, (_, i) => f.values[Math.round((i * (f.values.length - 1)) / 29)]) : f.values;
    for (const v of values) {
      await choose(p, `[data-lc-filter="${f.key}"]`, v);
      s = await p.evaluate(READ, pg.key);
      let want;
      if (f.key === "status") want = v === "todo" ? all.map((r) => r.id) : [];
      else if (f.key === "layout") want = all.filter((r) => suits.has(r.id)).map((r) => r.id);
      else want = all.filter((r) => (r.f[f.key] || []).includes(v)).map((r) => r.id);
      const ok = same([...s.shown].sort(), visibleOrder(want).sort())
        && (want.length === total ? s.count.startsWith(`${fmt(want.length)} of ${fmt(total)}`) || s.count.startsWith(`${fmt(total)} `) : s.count.startsWith(`${fmt(want.length)} of ${fmt(total)} ${pg.many}`))
        && s.empty === (want.length === 0)
        && new URLSearchParams(s.search).get(f.key) === v;
      dn++;
      if (!ok) dBad.push(`${f.key}=${v}: ${s.shown.length} shown, ${want.length} expected, "${s.count}"`);
    }
    await choose(p, `[data-lc-filter="${f.key}"]`, "");
  }
  if (!pg.files) chk(dBad.length === 0 && dn > 0, `D1 every filter choice (${dn}) shows exactly its rows, counts them, and is in the address`, dBad.slice(0, 3).join("; "));

  /* ── E. every sort ───────────────────────────────────────────────── */
  const sorts = await p.$$eval("[data-lc-sort] option", (els) => els.map((o) => ({ v: o.value, dir: Number(o.dataset.dir) || 1 })));
  const eBad = [];
  for (const so of pg.files ? [] : sorts) {
    await choose(p, "[data-lc-sort]", so.v);
    s = await p.evaluate(READ, pg.key);
    let want;
    if (!so.v || so.v === "best" || so.v === "recent") want = all.map((r) => r.id);
    else {
      const key = so.v.replace(/-(asc|desc)$/, "");
      const val = (r) => { const x = key === "name" && r.s.name == null ? r.title : r.s[key]; return x == null || x === "" ? null : /^-?\d+(\.\d+)?$/.test(x) ? Number(x) : fold(x); };
      want = all.map((r, i) => ({ r, i, x: val(r) })).sort((a, b) => {
        if (a.x == null || b.x == null) return a.x == null && b.x == null ? a.i - b.i : a.x == null ? 1 : -1;
        const c = typeof a.x === "number" && typeof b.x === "number" ? (a.x - b.x) * so.dir : String(a.x).localeCompare(String(b.x)) * so.dir;
        return c || a.i - b.i;
      }).map((o) => o.r.id);
    }
    if (!same(s.shown, so.v || !pg.rest ? visibleOrder(want) : want.slice(0, pg.rest))) eBad.push(`${so.v || "default"}: ${s.shown.slice(0, 3).join(",")} for ${want.slice(0, 3).join(",")}`);
    if (so.v && new URLSearchParams(s.search).get("sort") !== so.v) eBad.push(`${so.v} not in the address`);
  }
  if (!pg.files) chk(eBad.length === 0, `E1 every sort (${sorts.length}) puts the rows in its order, and is in the address`, eBad.slice(0, 3).join("; "));
  await choose(p, "[data-lc-sort]", "");

  /* ── F. the address, Back, memory ───────────────────────────────── */
  {
    const f1 = filters.find((f) => f.key !== "status" && f.values.length > 1) || filters[0];
    const sortTo = sorts[1] ? sorts[1].v : "";
    await choose(p, `[data-lc-filter="${f1.key}"]`, f1.values[0]);
    await choose(p, "[data-lc-sort]", sortTo);
    await p.goBack();
    await waitDrawn(p);
    s = await p.evaluate(READ, pg.key);
    const sortNow = await p.inputValue("[data-lc-sort]");
    const fNow = await p.inputValue(`[data-lc-filter="${f1.key}"]`);
    chk(sortNow === "" && fNow === f1.values[0] && new URLSearchParams(s.search).get(f1.key) === f1.values[0] && !new URLSearchParams(s.search).has("sort"), "F1 Back undoes the last choice and keeps the one before", `${s.search} sort=${sortNow}`);
    await p.goto(B + pg.path, { waitUntil: "load" });
    await waitDrawn(p);
    s = await p.evaluate(READ, pg.key);
    if (pg.forgets) {
      chk(s.search === "" && s.shown.length === atRest && (await p.inputValue(`[data-lc-filter="${f1.key}"]`)) === "", "F2 the bare address is the page's own rows: nothing is remembered here", s.search);
      await choose(p, `[data-lc-filter="${f1.key}"]`, f1.values[0]);
    } else chk(new URLSearchParams(s.search).get(f1.key) === f1.values[0] && (await p.inputValue(`[data-lc-filter="${f1.key}"]`)) === f1.values[0], "F2 the bare address brings back what this browser remembers, and shows it in the address", s.search);
    await p.click(".lc-summary [data-lc-clear]");
    await waitDrawn(p);
    s = await p.evaluate(READ, pg.key);
    chk(s.search === "" && s.shown.length === atRest, "F3 Clear filters beside the count clears them", s.search);
    await p.goto(B + pg.path, { waitUntil: "load" });
    await waitDrawn(p);
    s = await p.evaluate(READ, pg.key);
    chk(s.search === "" && s.shown.length === atRest, "F4 and the browser forgets them", s.search);
    const ctx2 = await desk();
    const p2 = await ctx2.newPage();
    const url = `${B}${pg.path}?${f1.key}=${encodeURIComponent(f1.values[0])}${sortTo ? `&sort=${sortTo}` : ""}`;
    await p2.goto(url, { waitUntil: "load" });
    await waitDrawn(p2);
    const s2 = await p2.evaluate(READ, pg.key);
    const want = all.filter((r) => (r.f[f1.key] || []).includes(f1.values[0])).length;
    chk((await p2.inputValue(`[data-lc-filter="${f1.key}"]`)) === f1.values[0] && (await p2.inputValue("[data-lc-sort]")) === sortTo
      && (pg.files ? new RegExp(`^[\\d,]+ of ${fmt(total)} `).test(s2.count) : s2.count.startsWith(`${fmt(want)} of ${fmt(total)}`)) || (want === total && s2.count.startsWith(fmt(total))), "F5 an address with a filter and a sort opens with them", s2.count);
    const cls = await p2.evaluate(() => window.__cls);
    chk(cls < 0.01, "I1 opened with a filter in the address, nothing moves", cls.toFixed(4));
    await ctx2.close();
  }
  chk(cls0 < 0.01, "I2 opened plainly, nothing moves", cls0.toFixed(4));

  /* ── K. names and the live count ────────────────────────────────── */
  {
    const k = await p.evaluate(() => {
      const named = (el) => !!(el.labels && el.labels.length && el.labels[0].textContent.trim()) || !!el.getAttribute("aria-label");
      return {
        search: named(document.querySelector("[data-lc-q]")),
        fields: [...document.querySelectorAll("[data-lc-filter],[data-lc-sort]")].every(named),
        live: document.querySelector("[data-lc-live]").getAttribute("aria-live"),
      };
    });
    await p.fill("[data-lc-q]", all[0].title.slice(0, 3));
    await p.waitForFunction(() => / of \d/.test(document.querySelector("[data-lc-live]").textContent), null, { timeout: 3000 }).catch(() => {});
    const live = await p.$eval("[data-lc-live]", (e) => e.textContent);
    chk(k.search && k.fields && k.live === "polite" && /\d+ of \d/.test(live), "K1 the search and every field are named, and the count is announced", live);
    await p.fill("[data-lc-q]", "");
  }
  chk(errors.length === 0, "no script error", errors.slice(0, 2).join(" | "));
  await ctx.close();

  /* ── H. a phone ──────────────────────────────────────────────────── */
  {
    const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: PHONE_UA });
    await pctx.addInitScript(CLS);
    const q = await pctx.newPage();
    await q.goto(B + pg.path, { waitUntil: "load" });
    await waitDrawn(q);
    const bar = await q.evaluate(() => {
      const box = (el) => el.getBoundingClientRect();
      const btn = document.querySelector("[data-lc-open]");
      const search = document.querySelector("[data-lc-q]");
      return {
        btn: btn.offsetParent ? Math.min(box(btn).height, box(btn).width) : 0,
        search: box(search).height, fontSize: parseFloat(getComputedStyle(search).fontSize),
        fields: !document.querySelector(".lc-bar select") && !!document.querySelector("[data-lc-sheet] [data-lc-fields]") && !!document.querySelector("[data-lc-sheet] [data-lc-sort]"),
        line: (() => { const ys = [...document.querySelectorAll(".lc-bar__row > *")].filter((el) => el.offsetParent).map((el) => Math.round(box(el).top + box(el).height / 2)); return ys.length > 1 && ys.every((y) => Math.abs(y - ys[0]) <= 1); })(),
        width: document.documentElement.scrollWidth,
      };
    });
    chk(bar.btn >= 44 && bar.search >= 44 && bar.fontSize >= 16 && bar.fields && bar.line && bar.width <= 390, "H1 one line on top: the search, Filters and Random, 44 px, 16 px text, the sort and the fields in the sheet, no sideways scroll", JSON.stringify(bar));
    /* A row is one target, 48 px tall at least on a touch screen: its
       Start where Start covers the row (lessons, drills, challenges),
       its title's link everywhere else, stretched over the row. A
       second action (Type, Practice) is on the page the row opens, so
       a phone's row shows none; where one stays (a first line leads to
       its book), it is 44 px. */
    const rowsAt = await q.evaluate(() => {
      const rows = [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone]):not([hidden])")].filter((r) => r.offsetParent).slice(0, 40);
      const covers = (a, row) => { if (!a) return false; const cs = getComputedStyle(a, "::after"); return cs.content !== "none" && cs.position === "absolute" && Math.abs(parseFloat(cs.height) - row.clientHeight) <= 1 && Math.abs(parseFloat(cs.width) - row.clientWidth) <= 1; };
      return rows.map((r) => {
        const start = r.querySelector(".lib-item__type");
        const shown = start && start.offsetParent ? start.getBoundingClientRect().height : null;
        return { h: r.getBoundingClientRect().height, whole: covers(r.querySelector("a.lib-item__title"), r) || covers(r.querySelector("a.lc-start"), r), shown };
      });
    });
    chk(rowsAt.length > 0 && rowsAt.every((r) => r.h >= 48 && r.whole && (r.shown === null || r.shown >= 44)), "H5 each row is one target, 48 px tall at least, and a Start that shows is 44 px", JSON.stringify(rowsAt.find((r) => !(r.h >= 48 && r.whole && (r.shown === null || r.shown >= 44))) || rowsAt[0]));
    await q.click("[data-lc-open]");
    await q.waitForSelector("[data-lc-sheet][open]", { timeout: 3000 }).catch(() => {});
    const sh = await q.evaluate(() => {
      const d = document.querySelector("[data-lc-sheet]");
      const sels = [...d.querySelectorAll("select")];
      return {
        open: d.open, modal: d.matches(":modal"), n: sels.length,
        labels: [...d.querySelectorAll(".lc-field__label")].every((l) => l.getBoundingClientRect().width > 1),
        tall: sels.every((s) => s.getBoundingClientRect().height >= 43.5 && parseFloat(getComputedStyle(s).fontSize) >= 16),
        sizes: sels.map((s) => Math.round(s.getBoundingClientRect().height * 10) / 10 + "/" + getComputedStyle(s).fontSize).join(" "),
        focus: document.activeElement && d.contains(document.activeElement),
      };
    });
    chk(sh.open && sh.modal && sh.n >= 1 && sh.labels && sh.tall && sh.focus, "H2 Filters opens a sheet with every field, labeled, 44 px, focus inside", JSON.stringify(sh));
    const f = await q.$eval("[data-lc-sheet] select", (el) => ({ v: [...el.options].map((o) => o.value).filter(Boolean)[0], filter: !!el.dataset.lcFilter }));
    if (f.v) {
      await q.selectOption("[data-lc-sheet] select", f.v);
      await waitDrawn(q);
      if (pg.files || pg.drawn) await q.waitForFunction(() => /^[\d,]+ of /.test((document.querySelector("[data-lc-count]") || {}).textContent || ""), null, { timeout: 15000 }).catch(() => {});
      const after = await q.evaluate((key) => ({ show: document.querySelector("[data-lc-show]").textContent, count: document.querySelector(`[data-lc="${key}"] [data-lc-count]`).textContent, badge: (document.querySelector("[data-lc-badge]") || {}).textContent || "" }), pg.key);
      const n = (after.count.match(/^([\d,]+)/) || [])[1];
      chk(n && after.show.startsWith(`Show ${n} `) && (!f.filter || /^1/.test(after.badge)), "H3 a choice in the sheet updates the count on its button, and the badge", JSON.stringify(after));
    }
    await q.keyboard.press("Escape");
    await q.waitForTimeout(200);
    const closed = await q.evaluate(() => ({ open: document.querySelector("[data-lc-sheet]").open, focus: document.activeElement && document.activeElement.matches("[data-lc-open]") }));
    chk(!closed.open && closed.focus, "H4 Escape closes the sheet, and focus returns to Filters", JSON.stringify(closed));
    await q.goto(B + pg.path + "?sort=name", { waitUntil: "load" });
    await waitDrawn(q);
    const cls = await q.evaluate(() => window.__cls);
    chk(cls < 0.01, "I3 a phone, opened with a sort in the address: nothing moves", cls.toFixed(4));
    await pctx.close();
  }
}

/* ── M. the library's further pages ───────────────────────────────── */
if (LIBRARY && (!ONLY || ONLY.has("library"))) {
  console.log("\nM. the library's further pages");
  const ctx = await desk();
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const sheets = new Set();
  p.on("request", (r) => { const u = new URL(r.url()); if (u.pathname.includes("/assets/img/covers/sheets/")) sheets.add(u.pathname); });
  await p.goto(`${B}/library/page/2/`, { waitUntil: "load" });
  await waitDrawn(p);
  const look = () => p.evaluate(() => ({
    shown: [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => !el.hidden && el.offsetParent).map((el) => el.dataset.id),
    count: document.querySelector("[data-lc-count]").textContent,
    pager: !!(document.getElementById("library-pager") || {}).offsetParent,
    /* The covers of the rows on the screen. */
    covers: [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => { if (el.hidden) return false; const b = el.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; })
      .map((el) => el.querySelector(".lib-item__cover")).filter((c) => !c.classList.contains("lib-item__cover--none")).map((c) => c.style.backgroundImage),
  }));
  let r = await look();
  const want = LIBRARY.books.slice(100, 200).map((b) => b[0]);
  chk(same(r.shown, want) && r.pager && r.count === `${fmt(LIBRARY.books.length)} books, 101 to 200 on this page`, "M1 /library/page/2/ with nothing chosen: its own hundred, its count and its pager", `${r.shown.length} shown; ${r.count}`);
  await p.fill("[data-lc-q]", "the");
  await waitDrawn(p);
  r = await look();
  const found = LIBRARY.books.filter((b) => fold(`${b[1]} ${b[2]}`).includes("the")).length;
  chk(!r.pager && r.shown.length === Math.min(200, found) && /^[\d,]+ of /.test(r.count) && r.count.includes(` of ${fmt(LIBRARY.books.length)} `), "M2 a search there looks through every book, without the pager", `${r.shown.length} shown; ${r.count}`);
  /* To the last rows found: the footer's directory (release 155) is
     taller than a screen's worth of rows, so the page's very bottom
     shows few of them. */
  await p.evaluate(() => { const rows = [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => !el.hidden); if (rows.length) rows[rows.length - 1].scrollIntoView({ block: "end" }); });
  await p.waitForTimeout(600);
  r = await look();
  const cells = new Set(r.covers.filter(Boolean)).size;
  chk(r.covers.length > 5 && r.covers.every(Boolean) && cells >= 1 && sheets.size >= 2, "M3 the books found on the screen draw their covers from their own pages' sheets", `${r.covers.length} covers from ${sheets.size} sheets`);
  await p.fill("[data-lc-q]", "");
  await waitDrawn(p);
  r = await look();
  chk(same(r.shown, want) && r.pager, "M4 cleared, the page is its own hundred again");
  chk(errors.length === 0, "M5 no script error", errors.slice(0, 2).join(" | "));
  await ctx.close();
}

/* A light page: a row is drawn when it is shown, and the file of every
   row is asked for only when it is needed. */
async function light({ name, box, file, ids, q, opens = 80 }, errors) {
  if (!ids) ids = (await fetch(`${B}/data/${file}.json`).then((r) => r.json())).rows.map((r) => r[0]);
  const c3 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const f = await c3.newPage();
  const asked = [];
  f.on("request", (r) => { if (/\/data\/(quotes-list|quotes-passages|first-lines|last-lines)\.json/.test(r.url())) asked.push(r.url()); });
  f.on("pageerror", (e) => errors.push(e.message));
  await f.goto(`${B}${name}`, { waitUntil: "load" });
  await waitDrawn(f);
  const rowsIn = () => f.evaluate((s) => document.querySelectorAll(`${s} .lc-row`).length, box);
  const atOpen = await f.evaluate(() => document.querySelectorAll("*").length);
  chk((await rowsIn()) === opens && atOpen < 4000 && !asked.length, `Q5 ${name} opened plainly it holds the ${opens} rows it shows, and asks for no file`, `${await rowsIn()} rows, ${atOpen} elements, ${asked.length} files`);
  const more = async (n) => { await f.click("[data-lc-more]"); await f.waitForFunction(([s, k]) => document.querySelectorAll(`${s} .lc-row`).length === k, [box, n], { timeout: 15000 }).catch(() => {}); await waitDrawn(f); };
  await more(opens * 2);
  const focus = await f.evaluate(() => { const r = document.activeElement.closest(".lc-row"); return r && r.dataset.id; });
  chk((await rowsIn()) === opens * 2 && focus === ids[opens], `Q6 ${name} Show more goes on past the page's own rows, and focus goes to the first new one`, `${await rowsIn()} rows, focus on ${focus}`);
  await more(opens * 3);
  const got = await f.evaluate((s) => [...document.querySelectorAll(`${s} .lc-row`)].map((r) => r.dataset.id), box);
  chk(same(got, ids.slice(0, opens * 3)), `Q7 ${name} and the rows stand in the list's order, as Tab and a screen reader meet them`);
  /* Back returns to the row that was opened, whatever Show more had shown,
     and in a search as in the plain list. */
  const backTo = async (n) => {
    const id = await f.evaluate(([s, n]) => { const r = document.querySelectorAll(`${s} .lc-row`)[n]; r.scrollIntoView({ block: "center" }); return r.dataset.id; }, [box, n]);
    const top = () => f.evaluate(([s, id]) => { const r = document.querySelector(`${s} .lc-row[data-id="${id}"]`); return r ? Math.round(r.getBoundingClientRect().top) : null; }, [box, id]);
    await f.waitForTimeout(300);
    const was = await top();
    await f.evaluate(([s, id]) => document.querySelector(`${s} .lc-row[data-id="${id}"] .lib-item__title`).click(), [box, id]);
    await f.waitForURL(/\/practice\//);
    await f.goBack();
    await waitDrawn(f);
    await f.waitForTimeout(800);
    return [was, await top()];
  };
  let at = await backTo(opens * 3 - 15);
  chk(at[1] !== null && Math.abs(at[0] - at[1]) <= 2, `Q8 ${name} Back from a row past Show more returns to its row`, at.join(" then "));
  await f.goto(`${B}${name}?q=${q}`, { waitUntil: "load" });
  await waitDrawn(f);
  await more(opens * 2);
  at = await backTo(140);
  chk(at[1] !== null && Math.abs(at[0] - at[1]) <= 2, `Q9 ${name} and so it does in a search`, at.join(" then "));
  await f.goto(`${B}${name}?fresh=1`, { waitUntil: "load" });
  await waitDrawn(f);
  await f.route(`**/data/${file}.json`, (r) => r.abort());
  await f.click("[data-lc-more]");
  await f.waitForTimeout(800);
  chk((await rowsIn()) === 150 && await f.isVisible("[data-lc-more]"), `Q10 ${name} with no connection, Show more shows what the page holds and stays, to be tried again`, `${await rowsIn()} rows`);
  await c3.close();
}

/* ── Q. the quotes' further pages ─────────────────────────────────── */
if (!ONLY || ONLY.has("quotes")) {
  console.log("\nQ. the quotes' further pages");
  const ctx = await desk();
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(`${B}/quotes/page/2/`, { waitUntil: "load" });
  await waitDrawn(p);
  const look = () => p.evaluate(() => ({
    shown: [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => !el.hidden && el.offsetParent).map((el) => el.dataset.id),
    count: document.querySelector("[data-lc-count]").textContent,
    pager: !!(document.getElementById("quotes-pager") || {}).offsetParent,
  }));
  const ids = LIST_IDS.quotes;
  const want = ids.slice(150, 300);
  let r = await look();
  chk(same(r.shown, want) && r.pager && r.count === `${fmt(ids.length)} quotes, 151 to 300 on this page`, "Q1 /quotes/page/2/ with nothing chosen: its own hundred and fifty, its count and its pager", `${r.shown.length} shown; ${r.count}`);
  await p.fill("[data-lc-q]", "liberty");
  /* The first search asks for the file of every quote. */
  await p.waitForFunction(() => / of /.test(document.querySelector("[data-lc-count]").textContent), null, { timeout: 15000 }).catch(() => {});
  await waitDrawn(p);
  r = await look();
  chk(!r.pager && r.shown.length > 0 && /^[\d,]+ of 3,|^[\d,]+ of [\d,]+ quotes/.test(r.count), "Q2 a search there looks through every quote, without the pager", `${r.shown.length} shown; ${r.count}`);
  await p.fill("[data-lc-q]", "");
  await waitDrawn(p);
  r = await look();
  chk(same(r.shown, want) && r.pager, "Q3 cleared, the page is its own hundred and fifty again");
  for (const l of [
    { name: "/quotes/", box: "#quotes-rows", file: "quotes-list", ids, q: "love" },
    { name: "/first-lines/", opens: 75, box: "#lines-list", file: "first-lines", q: "the" },
    { name: "/last-lines/", opens: 75, box: "#lines-list", file: "last-lines", q: "the" },
  ]) await light(l, errors);
  chk(errors.length === 0, "Q4 no script error", errors.slice(0, 2).join(" | "));
  await ctx.close();
}

/* ── G. the person's record ───────────────────────────────────────── */
if (!ONLY || ONLY.has("record")) {
  console.log("\nG. the person's record");
  const ctx = await desk();
  const p = await ctx.newPage();
  await p.goto(B + "/challenges/", { waitUntil: "load" });
  const now = Date.now();
  await p.evaluate(async (now) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => {
      const at = (ms) => new Date(ms).toISOString();
      pr.challengeBests = { "word-50": { wpm: 71, acc: 97, at: at(now - 86400000 * 3) }, sprint: { wpm: 64, acc: 96, at: at(now - 86400000 * 5) } };
      pr.lessonBests = { ...(pr.lessonBests || {}), "3": { wpm: 30, acc: 95, at: at(now - 3600000) } };
      pr.sessions = [
        { id: "s_a", at: at(now - 60000), mode: "drill", wpm: 48, acc: 97, chars: 120, link: { v: 1, drillId: "numbers" } },
        { id: "s_b", at: at(now - 120000), mode: "drill", wpm: 99, acc: 97, chars: 120, rule: "assisted", link: { v: 1, drillId: "numbers" } },
        { id: "s_c", at: at(now - 180000), mode: "drill", wpm: 40, acc: 97, chars: 120, link: { v: 1, drillId: "vowels" } },
        { id: "s_c2", at: at(now - 190000), mode: "drill", wpm: 70, acc: 90, chars: 120, link: { v: 1, drillId: "alpha" } },
        { id: "s_d", at: at(now - 240000), mode: "time", wpm: 55, acc: 96, link: { v: 1, challengeId: "blitz-30", challengeOk: false } },
        { id: "s_e", at: at(now - 300000), mode: "time", wpm: 61, acc: 96, link: { v: 1, lang: "fr-1k" } },
        ...(pr.sessions || []),
      ];
      return pr;
    });
  }, now);
  const look = async (path, sort, status) => {
    await p.goto(`${B}${path}?${sort ? `sort=${sort}` : ""}${status ? `&status=${status}` : ""}`, { waitUntil: "load" });
    await waitDrawn(p);
    return p.evaluate(() => [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => !el.hidden && el.offsetParent).map((el) => [el.dataset.id, (el.querySelector("[data-lc-progress]") || {}).textContent || ""]));
  };
  /* The old ids open their recipes (engine/catalog.js): word-50 is a
     tier of Distance, 50 words; sprint of Speed, 60 seconds; blitz-30 of
     Speed, 30 seconds. */
  let r = await look("/challenges/", "", "some");
  chk(r.length === 2 && r.some(([id, t]) => id === "ds-50" && /1 of 11/.test(t)) && r.some(([id, t]) => id === "sp-60" && /1 of 14/.test(t)), "G1 challenges: A tier cleared keeps the two ladders an old best clears a tier of, each with its count", JSON.stringify(r));
  r = await look("/challenges/", "", "tried");
  chk(r.length === 1 && r[0][0] === "sp-30" && /Tried/.test(r[0][1]), "G2 challenges: Tried keeps the ladder tried and not cleared", JSON.stringify(r));
  r = await look("/challenges/", "best");
  chk(r[0][0] === "ds-50" && r[1][0] === "sp-60", "G3 challenges: Your best first", r.slice(0, 3).map((x) => x[0]).join(","));
  r = await look("/challenges/", "recent");
  chk(r[0][0] === "sp-30" && r[1][0] === "ds-50" && r[2][0] === "sp-60", "G4 challenges: Recently played", r.slice(0, 3).map((x) => x[0]).join(","));
  r = await look("/drills/", "best", "done");
  chk(r.length === 2 && r[0][0] === "numbers" && /48/.test(r[0][1]) && !/99/.test(r[0][1]), "G5 drills: Done keeps the two done (95% over 20 keys); an assisted run sets no best", JSON.stringify(r));
  r = await look("/drills/", "", "tried");
  chk(r.length === 1 && r[0][0] === "alpha" && /Tried/.test(r[0][1]), "G5b drills: a drill typed at 90% is tried, not done", JSON.stringify(r));
  r = await look("/lessons/", "", "done");
  chk(r.length === 1 && r[0][0] === "3" && /30/.test(r[0][1]), "G6 lessons: Passed keeps the passed lesson, with its best", JSON.stringify(r));
  r = await look("/wordlists/", "recent", "done");
  chk(r.length === 1 && r[0][0] === "fr-1k", "G7 word lists: Practiced keeps the list a test was typed on", JSON.stringify(r));
  const count = await p.$eval('[data-lc="wordlists"] [data-lc-count]', (e) => e.textContent);
  chk(/· 1 practiced$/.test(count), "G8 the count says how many of those shown you practiced", count);
  /* On Dvorak, "Home row" is Dvorak's: the vowels drill is on it. */
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.settings = { ...(pr.settings || {}), layout: "dvorak" }; return pr; }); });
  r = await look("/drills/", "", "");
  await p.goto(`${B}/drills/?row=home`, { waitUntil: "load" });
  await waitDrawn(p);
  const home = await p.evaluate(() => [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => !el.hidden).map((el) => el.dataset.id));
  await p.goto(`${B}/drills/?layout=mine`, { waitUntil: "load" });
  await waitDrawn(p);
  const mine = await p.evaluate(() => ({ ids: [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => !el.hidden).map((el) => el.dataset.id), label: document.querySelector('[data-lc-filter="layout"] option[value="mine"]').textContent, count: document.querySelector('[data-lc="drills"] [data-lc-count]').textContent }));
  const want = suitsOn("dvorak");
  chk(home.includes("vowels") && home.includes("home-row") && !home.includes("top-row"), "G9 on Dvorak, the Home row filter means Dvorak's home row: the vowels are on it, and the Home row drill follows it", home.join(","));
  /* 200 shown at a time; the count says how many in all. */
  chk(mine.ids.length === Math.min(200, want.size) && mine.ids.every((id) => want.has(id)) && mine.count.startsWith(`${fmt(want.size)} of `) && /Dvorak/.test(mine.label), "G10 on Dvorak, Suits Dvorak keeps exactly the drills that suit it", `${mine.ids.length} shown, ${mine.count}, ${want.size} suit; ${mine.label}`);
  await ctx.close();
}

/* ── J. 5,000 rows ────────────────────────────────────────────────── */
if (!ONLY || ONLY.has("big")) {
  console.log("\nJ. 5,000 rows");
  const ctx = await desk();
  const p = await ctx.newPage();
  await p.route(`${B}/drills/`, async (route) => {
    const res = await route.fetch();
    let html = await res.text();
    /* The built page is minified: attributes may be unquoted and in
       any order, and a row's </li> left out. */
    /* The first ordinary row: with accounts, "Words everyone misses"
       comes first, hidden until its words load, and is not copied. */
    const m = [...html.matchAll(/<li class="?[^">]*\blc-row\b[^>]*>[\s\S]*?(?=<li |<\/li>|<\/ul>)/g)].find((x) => !/data-everyone/.test(x[0].slice(0, x[0].indexOf(">"))));
    const A = (name) => new RegExp(`${name}=("[^"]*"|[^\\s>]+)`);
    const kinds = ["rows", "fingers", "letters", "pairs", "words", "shift", "numbers", "numpad", "punctuation", "code", "real"];
    const rows = [];
    for (let i = 0; i < 5000; i++) {
      rows.push(m[0].replace(A("data-id"), `data-id="gen-${i}"`).replace(A("data-f-kind"), `data-f-kind="${kinds[i % kinds.length]}"`)
        .replace(A("data-s-newest"), `data-s-newest="${i}"`).replace(A(" id"), ` id="d-gen-${i}"`).replace(A("aria-describedby"), `aria-describedby="d-gen-${i}"`)
        .replace(/(class="?lib-item__title"?[^>]*>)[^<]*/, `$1Generated drill ${i} ${["alpha", "bravo", "charlie", "delta", "echo"][i % 5]}`));
    }
    html = html.replace(/(<ul class="?[^">]*\blc-list\b[^>]*>)[\s\S]*?(<\/ul>)/, `$1${rows.join("")}$2`);
    await route.fulfill({ response: res, body: html, headers: { ...res.headers(), "content-length": String(Buffer.byteLength(html)) } });
  });
  await p.goto(B + "/drills/", { waitUntil: "load", timeout: 60000 });
  await waitDrawn(p);
  await p.waitForFunction(() => /^5,000 drills/.test(document.querySelector("[data-lc-count]").textContent), null, { timeout: 30000 }).catch(() => {});
  /* From the end of the HTML to the first draw: what the controls cost
     (reading 4.5 MB of HTML is the browser's, and the expansion's
     page will not be one HTML file of that size). */
  const ready = await p.evaluate(() => Math.round(window.__lcDrawnAt - performance.getEntriesByType("navigation")[0].domInteractive));
  const n = await p.evaluate(() => ({ rows: document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])").length, shown: [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => !el.hidden).length, count: document.querySelector("[data-lc-count]").textContent }));
  chk(n.rows === 5000 && n.shown === 200 && /^5,000 drills/.test(n.count), "J1 5,000 rows: the count is 5,000 and 200 are shown", JSON.stringify(n));
  chk(ready >= 0 && ready < 2500, "J2 with 5,000 rows, the controls are ready within 2.5 seconds of the HTML (about 1 on a quiet machine)", `${ready} ms`);
  /* A keystroke and a choice, timed in the page from the event to the
     frame after the redraw. */
  const timeIt = (action) => p.evaluate(async (action) => {
    const t = performance.now();
    if (action.type === "q") { const el = document.querySelector("[data-lc-q]"); el.value = action.v; el.dispatchEvent(new Event("input", { bubbles: true })); }
    else { const el = document.querySelector(action.sel); el.value = action.v; el.dispatchEvent(new Event("change", { bubbles: true })); }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return performance.now() - t;
  }, action);
  /* Each step five times, the fastest kept: the machine running the
     gates is often busy with other work, which is not the page's. */
  const best3 = async (a, undo) => { let m = Infinity; for (let i = 0; i < 5; i++) { m = Math.min(m, await timeIt(a)); if (undo) await timeIt(undo); } return m; };
  const times = [];
  for (const v of ["g", "ge", "gen", "generated d", "generated drill 4", "echo"]) times.push(["q:" + v, await best3({ type: "q", v }, { type: "q", v: "" })]);
  times.push(["q:", await best3({ type: "q", v: "" })]);
  times.push(["kind", await best3({ sel: '[data-lc-filter="kind"]', v: "code" }, { sel: '[data-lc-filter="kind"]', v: "" })]);
  await timeIt({ sel: '[data-lc-filter="kind"]', v: "code" });
  times.push(["sort", await best3({ sel: "[data-lc-sort]", v: "name" }, { sel: "[data-lc-sort]", v: "" })]);
  times.push(["sort newest", await best3({ sel: "[data-lc-sort]", v: "newest" })]);
  const worst = times.reduce((m, t) => (t[1] > m[1] ? t : m), ["", 0]);
  chk(worst[1] < 100, "J3 every keystroke, filter and sort redraws in under 100 ms", times.map(([k, t]) => `${k} ${Math.round(t)}`).join(", "));
  const after = await p.evaluate(() => ({ shown: [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => !el.hidden).length, count: document.querySelector("[data-lc-count]").textContent, more: !document.querySelector(".lc-more").hidden }));
  chk(after.shown === 200 && /^454 of 5,000/.test(after.count) && after.more, "J4 454 code drills of 5,000, 200 shown, with Show more", JSON.stringify(after));
  await p.click("[data-lc-more]");
  await waitDrawn(p);
  const more = await p.evaluate(() => ({ shown: [...document.querySelectorAll("[data-lc-results] .lc-row:not([data-everyone])")].filter((el) => !el.hidden).length, focus: document.activeElement && document.activeElement.closest(".lc-row:not([data-everyone])") ? document.activeElement.closest(".lc-row:not([data-everyone])").dataset.id : null }));
  chk(more.shown === 400 && more.focus, "J5 Show more shows 200 more and moves focus to the first of them", JSON.stringify(more));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
