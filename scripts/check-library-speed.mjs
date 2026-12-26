/* check-library-speed: the Library's long lists open quickly on a phone
   (the owner, December 13, 2026: "The books page and other pages like
   it, stories etc load too slowly for my liking").

   What made them slow, measured that day at 390 px with the CPU slowed
   four times: every element of a list of a thousand rows was restyled
   whole, more than once, while the page loaded. A variable written on
   <html> after the first paint (the header's height, the typing font
   and its advance) restyles every element, and each time cost a quarter
   to half a second on Recipes, Proverbs and the Books list. And the
   Books list put its fifteen hundred other books in at once, a task of
   almost half a second. Now a row out of sight is skipped until it
   nears the screen (content-visibility, quotes.css), the header is
   measured before the list is in (base.njk), only a changed value is
   written (main.js, look.js), and the Books list puts its rows in a few
   hundred at a time (pages/library-list.js).

   The build (_site):
     A. The stylesheet of each list page skips the rows out of sight
        (.lib-list > .lib-item, content-visibility:auto, with a height
        to stand in), and base.njk measures the header just after it.
   Browser (BASE_URL), a first visit, the CPU slowed four times:
     B. Every row is still in the page: the Books page holds no row until
        its search is touched, and then every book of
        /data/library-list.json, and a book from far
        down the list is found by the search; on the other lists the
        rows in the page are the rows in the HTML.
     C. Each page at 390 px (and the Books list and Recipes at 1440 px),
        several samples, by the median: the largest paint within its
        limit, no task longer than its limit from the navigation until
        the page is quiet, the list controls ready within their limit,
        layout shift at most 0.02, and no error. The times are scaled by
        how busy the machine is (CALM_MS and CALM_FCP, below), up to five
        times.

   No network is slowed: the local server sends files uncompressed, so
   a slowed network would time the server, not the page.

   What it covers, so release-check chooses it when they change:
   src/library.njk, src/library-all.njk, src/stories.njk, src/speeches.njk, src/poetry.njk,
   src/shelf.njk, src/songs.njk, partials/corpus/list.njk,
   pages/library-boot.js, pages/library-front.js, pages/library-list.js, pages/corpus-boot.js, util/list-controls.js,
   main.js, look.js, quotes.css, base.njk, page-speed.mjs, and the
   pages /library/, /stories/, /speeches/, /poetry/, /songs/,
   /recipes/, /proverbs/, /idioms/, /parables/, /myths/ and
   /shelves/mysteries/.

   Run: node scripts/check-library-speed.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-library-speed.mjs
   LIBRARY_SPEED_SAMPLES sets the samples (default 3). A page that misses
   a limit is sampled once more before it fails. */

import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { probeInit, readProbe } from "./lib/page-speed.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const SAMPLES = Math.max(3, Number(process.env.LIBRARY_SPEED_SAMPLES) || 3);
let fails = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" && extra != null ? "  " + String(extra).slice(0, 500) : ""}`);
  if (!ok) fails++;
};

/* The pages, slowest first on the day, and their limits in ms from the
   navigation, at four times slower CPU: lcp for the largest paint, long
   for the longest task, ready for the list controls. On the container
   of December 13, 2026, by itself, with this gate's samples: after the
   change the longest tasks were 90 to 150 ms and the controls ready in
   0.7 to 1.15 seconds; before it, the longest tasks were 350 to 420 ms
   on Books, 570 to 750 ms on Recipes, 475 ms on Proverbs and 280 to
   290 ms on Songs and Idioms, and Recipes' controls took 2 to 2.2
   seconds. The largest paint is often a row redrawn when the site's own
   font arrives, so its limit is wide. */
const PAGES = [
  /* The front asks for no list until it is touched, so its controls are
     ready as soon as its own small script has run (`asks`). */
  { name: "Books", path: "/library/", widths: [390, 1440], lcp: 2000, long: 250, ready: 2000, asks: true },
  { name: "All books", path: "/library/page/1/", widths: [390, 1440], lcp: 2000, long: 250, ready: 2000 },
  { name: "Recipes", path: "/recipes/", widths: [390, 1440], lcp: 2000, long: 250, ready: 2000 },
  { name: "Proverbs", path: "/proverbs/", widths: [390], lcp: 2000, long: 250, ready: 2000 },
  { name: "Songs", path: "/songs/", widths: [390], lcp: 2000, long: 250, ready: 2000 },
  { name: "Stories", path: "/stories/", widths: [390], lcp: 2000, long: 250, ready: 2000 },
  { name: "Speeches", path: "/speeches/", widths: [390], lcp: 2000, long: 250, ready: 2000 },
  { name: "Idioms", path: "/idioms/", widths: [390], lcp: 2000, long: 250, ready: 2000 },
  { name: "Poetry", path: "/poetry/", widths: [390], lcp: 2000, long: 250, ready: 2000 },
];
/* The other list pages the build check reads. */
const MORE = ["/parables/", "/myths/", "/shelves/mysteries/"];
const CLS_MAX = 0.02;
const SLOW = 4;
/* How busy the machine is: a fixed piece of work, timed in the page once
   it is quiet with the CPU slowed, took this long on that container by
   itself. A sample that takes longer scales the time limits by as much,
   up to SLOW_MAX times, so a machine running other gates beside this one
   does not fail a page that is fast, and a page that restyles every row
   again still does. Layout shift is not scaled. */
const CALM_MS = 60;
/* And the first paint, which waits on none of the list's work and none
   of the page's scripts: about 240 ms on that container by itself, with
   the CPU slowed. It catches a machine busy while the page loads, which
   the fixed work, timed once the page is quiet, can miss. The slower of
   the two counts. */
const CALM_FCP = 240;
const SLOW_MAX = 5;

/* ------------------------------------------------------------ A */
console.log("\n## A. The build: rows out of sight are skipped, the header measured early");
if (existsSync(join(SITE, "library", "index.html"))) {
  const cssOf = (html) => [...new Set([...html.matchAll(/\bhref=["']?(\/assets\/css\/[\w/-]+\.css)/g)].map((m) => m[1]))]
    .map((h) => join(SITE, h)).filter((f) => existsSync(f) && statSync(f).isFile()).map((f) => readFileSync(f, "utf8")).join("\n");
  for (const path of [...PAGES.map((p) => p.path), ...MORE]) {
    const file = join(SITE, path, "index.html");
    if (!existsSync(file)) { chk(false, `${path}: is built`); continue; }
    const html = readFileSync(file, "utf8");
    const css = cssOf(html).replace(/\s+/g, "");
    chk(/\.lib-list>\.lib-item\{[^}]*content-visibility:auto/.test(css) && /\.lib-list>\.lib-item\{[^}]*contain-intrinsic-size:auto[\d.]+(rem|px)/.test(css), `${path}: its stylesheet skips the rows out of sight, with a height to stand in`);
    const at = html.indexOf("</header>");
    const measured = html.indexOf('setProperty("--header-h"', at);
    chk(at > 0 && measured > at && measured < html.indexOf("<main"), `${path}: the header's height is measured just after the header, before the list`);
  }
} else console.log("  (no _site: A is skipped)");

if (!B) {
  console.log("\n(no BASE_URL: the browser checks B and C are skipped)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();

  async function open(path, width, extra) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block" });
    if (extra) await ctx.addInitScript(probeInit, extra);
    await ctx.addInitScript(() => {
      const L = (window.__lcp = { at: 0 });
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) L.at = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); } catch {}
    });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    page.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
    await page.goto(B + path, { waitUntil: "load" });
    return { ctx, page, cdp, errors };
  }

  /* ---------------------------------------------------------- B */
  console.log("\n## B. Every row is still in the page");
  {
    const data = JSON.parse(readFileSync(join(SITE, "data", "library-list.json"), "utf8"));
    const books = data.books || [];
    const { ctx, page } = await open("/library/", 390);
    await page.waitForSelector('[data-lc="library"][data-lc-asks]', { timeout: 30000 }).catch(() => {});
    chk(await page.evaluate(() => document.querySelectorAll("#library-list .lc-row").length) === 0, "Books: the front holds no row before its search is touched");
    await page.focus("#library-search");
    await page.waitForSelector('[data-lc="library"][data-lc-ready]', { timeout: 30000 }).catch(() => {});
    const got = await page.evaluate(() => [...document.querySelectorAll("#library-list .lc-row")].map((r) => r.dataset.id));
    const want = books.map((b) => b[0]);
    const ids = new Set(got);
    chk(got.length === want.length && ids.size === got.length && want.every((id) => ids.has(id)), "Books: every book of the list is in the page, once", `${got.length} rows of ${want.length}, ${ids.size} different`);
    const far = books[books.length - 1];
    await page.fill("#library-search", far[1]);
    const found = await page.waitForFunction((id) => { const r = document.querySelector(`#library-list .lc-row[data-id="${CSS.escape(id)}"]`); return r && !r.hidden && r.isConnected; }, far[0], { timeout: 10000 }).then(() => true, () => false);
    chk(found, `Books: the last book of the list, "${far[1]}", is found by the search`);
    await ctx.close();
    for (const pg of PAGES.filter((p) => !p.path.startsWith("/library/"))) {
      const html = readFileSync(join(SITE, pg.path, "index.html"), "utf8");
      const inHtml = (html.match(/<li class="?[^">]*\blc-row\b/g) || []).length;
      const { ctx: c2, page: p2 } = await open(pg.path, 390);
      await p2.waitForSelector("[data-lc][data-lc-ready]", { timeout: 30000 }).catch(() => {});
      const inPage = await p2.evaluate(() => document.querySelectorAll(".lc-row").length);
      /* Poetry's page holds its well-known poems; a search brings the rest. */
      chk(inHtml > (pg.path === "/poetry/" ? 20 : 100) && inPage === inHtml, `${pg.name}: every row of the HTML is in the page`, `${inPage} of ${inHtml}`);
      await c2.close();
    }
  }

  /* ---------------------------------------------------------- C */
  console.log(`\n## C. First visits, the CPU slowed ${SLOW} times, ${SAMPLES} samples each, by the median`);
  const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  async function sample(pg, width) {
    const { ctx, page, errors } = await open(pg.path, width, `() => !!document.querySelector("[data-lc][${pg.asks ? "data-lc-asks" : "data-lc-ready"}]")`);
    const r = await readProbe(page);
    r.lcp = Math.round(await page.evaluate(() => window.__lcp.at));
    r.busy = await page.evaluate(() => {
      const s = JSON.stringify(Array.from({ length: 2000 }, (_, i) => ({ i, t: "row " + i, v: [i, i * 2, i * 3] })));
      const t = performance.now();
      for (let i = 0; i < 40; i++) JSON.parse(s);
      return performance.now() - t;
    });
    r.longest = r.long.reduce((m, l) => Math.max(m, l.ms), 0);
    r.errors = errors;
    await ctx.close();
    return r;
  }
  async function measure(pg, width) {
    const runs = [];
    for (let i = 0; i < SAMPLES; i++) runs.push(await sample(pg, width));
    const slow = Math.min(SLOW_MAX, Math.max(1, median(runs.map((r) => r.busy)) / CALM_MS, median(runs.map((r) => r.fcp || 0)) / CALM_FCP));
    const ready = runs.some((r) => r.content == null) ? Infinity : median(runs.map((r) => r.content));
    return {
      runs, slow: +slow.toFixed(2), ready, lcp: median(runs.map((r) => r.lcp)), longest: median(runs.map((r) => r.longest)),
      cls: median(runs.map((r) => r.cls)), fcp: median(runs.map((r) => r.fcp || 0)), busy: Math.round(median(runs.map((r) => r.busy))),
      lim: { lcp: Math.round(pg.lcp * slow), long: Math.round(pg.long * slow), ready: Math.round(pg.ready * slow) },
    };
  }
  const ok = (m) => m.lcp <= m.lim.lcp && m.longest <= m.lim.long && m.ready <= m.lim.ready && m.cls <= CLS_MAX;
  for (const pg of PAGES) {
    for (const width of pg.widths) {
      let m = await measure(pg, width);
      if (!ok(m)) m = await measure(pg, width);
      const label = `${pg.name} at ${width} px`;
      const busy = (n, l) => (m.slow > 1 ? `, ${l} ms on this busy machine` : "");
      console.log(`  (${label}: first paint ${m.fcp} ms, largest paint ${m.lcp} ms, longest task ${m.longest} ms, controls ready ${m.ready} ms, layout shift ${m.cls}; the fixed work ${m.busy} ms, so with the first paint the machine ${m.slow} times slower than by itself)`);
      chk(m.lcp <= m.lim.lcp, `${label}: the largest paint within ${pg.lcp} ms${busy(pg.lcp, m.lim.lcp)}`, `${m.lcp} ms`);
      chk(m.longest <= m.lim.long, `${label}: no task over ${pg.long} ms while it loads${busy(pg.long, m.lim.long)}`, `${m.longest} ms`);
      chk(m.ready <= m.lim.ready, `${label}: the list's controls ready within ${pg.ready} ms${busy(pg.ready, m.lim.ready)}`, `${m.ready} ms`);
      const worst = m.runs.reduce((a, r) => (r.cls > a.cls ? r : a), m.runs[0]);
      chk(m.cls <= CLS_MAX, `${label}: layout shift at most ${CLS_MAX}`, `${m.cls}${worst.shifts.length ? " " + JSON.stringify(worst.shifts).slice(0, 300) : ""}`);
      const errs = [...new Set(m.runs.flatMap((r) => r.errors))];
      chk(!errs.length, `${label}: no error`, errs.join(" | "));
    }
  }
  await browser.close();
}

console.log(fails ? `\ncheck-library-speed: ${fails} failed` : "\ncheck-library-speed: all passed");
process.exit(fails ? 1 : 0);
