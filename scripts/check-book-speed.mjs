/* check-book-speed: the Pay book, the Service book and Stats open
   quickly with a year of typing behind them (release 395; the owner,
   December 10, 2026: "pay book service book and stats pages load slow
   and isn't a good user experience").

   The profile (scripts/lib/heavy-profile.mjs): the 1,000 runs a profile
   keeps of 4,300 typed over a year, its key tables, a year of Service
   weeks and of coins, with what it has done banked.

   The build (_site):
     A. Each page lists its modules for preloading
        (src/_data/pageModules.js), with the build's ?v=, and every
        module listed is in the build. Since release 433 the list is in
        the head's script marked data-late-modules, which adds the
        <link rel="modulepreload"> tags once the first frame is drawn;
        no modulepreload link sits in the head ahead of that frame.
   Browser (BASE_URL), the heavy profile:
     B. The ledger is the same when the missions already banked are not
        worked out again (engine/depot.js ledgerOf, missionIdsDone's
        skip): with half the banked ids taken away, its balance,
        earned, fresh and totals equal those worked out from every
        mission.
     C. Each page at 390 and 1440 px, on a first visit (an empty cache),
        several samples, by the median: its content in within its limit
        of the navigation; layout shift at most 0.02; no task over
        200 ms before the content is in; no error. The two times are
        scaled by how busy the machine is (CALM_MS, below).

   What it covers, so release-check chooses it when they change:
   src/you-pay.njk, src/you-service.njk, src/stats.njk (/you/pay/,
   /you/service/, /stats/), pages/books-page.js, pages/stats-boot.js,
   stats/views.js, main.js, engine/depot.js, engine/missions.js,
   engine/books.js, share/share-handle.js, books.css,
   stats-summary.css, src/_data/pageModules.js, module-graph.mjs,
   heavy-profile.mjs and page-speed.mjs.

   Run: node scripts/check-book-speed.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-book-speed.mjs
   BOOK_SPEED_SAMPLES sets the samples (default 5). A page that misses a
   limit is sampled once more before it fails, so a machine busy for a
   moment does not fail it. */

import { existsSync, readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { probeInit, readProbe } from "./lib/page-speed.mjs";
import { heavySeedSource } from "./lib/heavy-profile.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const SAMPLES = Math.max(3, Number(process.env.BOOK_SPEED_SAMPLES) || 5);
let fails = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" && extra != null ? "  " + String(extra).slice(0, 500) : ""}`);
  if (!ok) fails++;
};

/* The pages, what shows that each one's content is in, and its limit
   for that, in ms from the navigation: about three times what it took
   on the container of December 10, 2026, by itself, so a loaded
   machine passes and a page that goes back to drawing everything first
   does not. */
const PAGES = [
  { name: "Pay book", path: "/you/pay/", list: "pay", ready: `() => !!document.querySelector("[data-book-list] .book-row")`, limit: 900 },
  { name: "Service book", path: "/you/service/", list: "books", ready: `() => !!document.querySelector("[data-book-list] .book-row") && !!document.querySelector("[data-svc-chart] svg")`, limit: 900 },
  { name: "Stats", path: "/stats/", list: "stats", ready: `() => /runs/.test((document.getElementById("stats-summary") || {}).textContent || "")`, limit: 1300 },
  { name: "Stats, Progress", path: "/stats/#progress", list: "stats", ready: `() => !!document.querySelector("#measured-svg *, #progress-svg *")`, limit: 1300 },
];
const CLS_MAX = 0.02;
const LONG_MAX = 200;
/* How busy the machine is: twenty parses of the stored profile, timed in
   the page once it is drawn, took 60 ms on that container by itself. A
   sample that takes longer scales the time limits by as much, up to five
   times, so a machine running other gates beside this one (release-check
   runs six at once) does not fail a page that is fast, and a page that
   draws everything first again still does. Layout shift is not scaled. */
const CALM_MS = 60;
/* And the first paint, which waits on none of the page's own scripts:
   110 ms on that container by itself. The slower of the two counts. */
const CALM_FCP = 110;
const SLOW_MAX = 5;

/* ------------------------------------------------------------ A */
console.log("\n## A. The build: each page's modules, preloaded");
const built = existsSync(join(SITE, "stats/index.html"));
if (built) {
  /* A build that bundles (release 452) lists its entries and chunks,
     read from the manifest it keeps beside it. */
  if (existsSync(join(SITE, ".js-bundle.json"))) process.env.GT_BUNDLE_MANIFEST = join(SITE, ".js-bundle.json");
  const lists = (await import("../src/_data/pageModules.js")).default;
  const bundled = !!process.env.GT_BUNDLE_MANIFEST;
  for (const pg of PAGES.filter((p, i, a) => a.findIndex((q) => q.path.split("#")[0] === p.path.split("#")[0]) === i)) {
    const file = join(SITE, pg.path.split("#")[0], "index.html");
    const html = readFileSync(file, "utf8");
    const head = html.split("</head>")[0];
    const late = (head.match(/<script data-late-modules>([\s\S]*?)<\/script>/) || [])[1] || "";
    const list = JSON.parse((late.match(/var m=(\[[^\]]*\])/) || [])[1] || "[]");
    const v = (late.match(/v="(\?v=[\w.-]+)"/) || [])[1] || "";
    const pre = list.map((m) => m + v);
    const want = lists[pg.list] || [];
    chk(want.length > (bundled ? 0 : 10) && want.every((m) => pre.some((h) => h.split("?")[0] === m)), `${pg.name}: every module of "${pg.list}" is preloaded`, `${pre.length} listed, ${want.length} modules`);
    chk(pre.length > 0 && pre.every((h) => /\?v=[\w.-]+$/.test(h)), `${pg.name}: each carries the build's ?v=`);
    chk(!/<link\b[^>]*\brel=["']?modulepreload\b/.test(head), `${pg.name}: no module is preloaded ahead of the first frame (it would share the connection with the stylesheet)`);
    const missing = want.filter((m) => !existsSync(join(SITE, m)));
    chk(!missing.length, `${pg.name}: every module listed is in the build`, missing.join(", "));
  }
} else console.log("  (no _site: A is skipped)");

if (!B) {
  console.log("\n(no BASE_URL: the browser checks B and C are skipped)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const index = existsSync(join(SITE, "index.html")) ? readFileSync(join(SITE, "index.html"), "utf8") : "";
  const tag = (index.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const API = tag ? ((tag.match(/\bcontent=["']?([^"'\s>]+)/i) || [])[1] || "").replace(/\/$/, "") || null : null;
  const ME = "QuietOtter";
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  /* The account service, signed in, answering after a quarter second,
     as a real one might: the pages must not wait for it to draw. */
  async function routeApi(ctx) {
    if (!API) return;
    await ctx.route(`${API}/**`, async (r) => {
      await new Promise((ok) => setTimeout(ok, 250));
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
      const json = (body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
      const u = new URL(req.url());
      if (u.pathname === "/auth/me") return json({ user: { id: "u-1", handle: ME }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
      if (u.pathname === "/inbox/count") return json({ unseen: 0, groups: 0 });
      if (req.method() !== "GET") return json({ ok: true });
      return json({ error: "not_found" }, 404);
    }).catch(() => {});
  }

  /* The heavy profile, once, as the browser stores it. */
  const seedCtx = await browser.newContext({ serviceWorkers: "block" });
  await routeApi(seedCtx);
  const sp = await seedCtx.newPage();
  await sp.goto(`${B}/privacy/`, { waitUntil: "load" });
  const info = await sp.evaluate(async (src) => (new Function(`return (${src})`)())(), heavySeedSource);
  console.log(`\n(the profile: ${info.runs} runs kept of ${info.typed}, ${info.weeks} Service weeks, ${info.banked} ids banked, ${Math.round(info.bytes / 1024)} KB)`);

  /* ---------------------------------------------------------- B */
  console.log("\n## B. The ledger, with the banked missions skipped");
  const same = await sp.evaluate(async () => {
    const D = await import("/assets/js/engine/depot.js");
    const S = await import("/assets/js/engine/service.js");
    const F = await import("/assets/js/util/format.js");
    const { getActive } = await import("/assets/js/profiles.js");
    const p = getActive();
    const now = new Date();
    const banked = Object.keys(p.depot.banked);
    /* Half the banked ids taken away: those must be worked out again. */
    const half = { ...p, depot: { ...p.depot, banked: Object.fromEntries(banked.filter((_, i) => i % 2).map((k) => [k, p.depot.banked[k]])) } };
    const out = [];
    for (const [name, q] of [["all banked", p], ["half banked", half]]) {
      const l = D.ledgerOf(q, now);
      /* The reference: every mission worked out, nothing skipped. */
      const full = D.missionIdsDone(q, now);
      for (const id of D.achievementIdsEarned(q)) full.add(id);
      for (const id of S.serviceIdsEarned(q)) full.add(id);
      const bk = D.depotOf(q).banked;
      const today = F.localDayIso(now);
      const want = [...new Set([...full, ...Object.keys(bk)])].filter((id) => D.idKind(id, today)).sort();
      const got = l.earned.map((e) => e.id).sort();
      const fresh = [...full].filter((id) => !bk[id] && D.idKind(id, today)).sort();
      out.push({ name, earned: JSON.stringify(got) === JSON.stringify(want), fresh: JSON.stringify([...l.fresh].sort()) === JSON.stringify(fresh), n: got.length, f: fresh.length, missing: banked.length - Object.keys(bk).length });
    }
    return out;
  });
  for (const r of same) chk(r.earned && r.fresh, `${r.name}: the coins earned and the ids still to bank are those of every mission worked out`, `${r.n} earned, ${r.f} fresh`);
  chk(same[1] && same[1].f > 0, "half banked leaves missions to work out again, so the skip is tested");
  if (API) await sp.evaluate((me) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })), ME);
  const store = await sp.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  await seedCtx.close();

  /* ---------------------------------------------------------- C */
  console.log(`\n## C. First visits, ${SAMPLES} samples each, by the median (accounts ${API ? "on" : "off"})`);
  const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  async function sample(pg, width) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block" });
    await routeApi(ctx);
    await ctx.addInitScript((s) => {
      try { if (!sessionStorage.getItem("__seeded")) { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); sessionStorage.setItem("__seeded", "1"); } } catch {}
    }, store);
    await ctx.addInitScript(probeInit, pg.ready);
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });
    await p.goto(B + pg.path, { waitUntil: "load" });
    const r = await readProbe(p);
    r.busy = await p.evaluate(() => { const s = localStorage.getItem("tt:profiles") || "[]"; const t = performance.now(); for (let i = 0; i < 20; i++) JSON.parse(s); return performance.now() - t; });
    await ctx.close();
    r.errors = errors;
    r.longBefore = r.long.filter((l) => r.content == null || l.at < r.content).reduce((m, l) => Math.max(m, l.ms), 0);
    return r;
  }
  async function measure(pg, width) {
    const runs = [];
    for (let i = 0; i < SAMPLES; i++) runs.push(await sample(pg, width));
    const content = runs.some((r) => r.content == null) ? Infinity : median(runs.map((r) => r.content));
    const slow = Math.min(SLOW_MAX, Math.max(1, median(runs.map((r) => r.busy)) / CALM_MS, median(runs.map((r) => r.fcp || 0)) / CALM_FCP));
    return { runs, content, slow: +slow.toFixed(2), limit: Math.round(pg.limit * slow), longMax: Math.round(LONG_MAX * slow), cls: median(runs.map((r) => r.cls)), longBefore: median(runs.map((r) => r.longBefore)), drawn: median(runs.map((r) => r.drawn)), fcp: median(runs.map((r) => r.fcp || 0)) };
  }
  const ok = (m) => m.content <= m.limit && m.cls <= CLS_MAX && m.longBefore <= m.longMax;
  for (const width of [390, 1440]) {
    for (const pg of PAGES) {
      let m = await measure(pg, width);
      if (!ok(m)) m = await measure(pg, width);
      const label = `${pg.name} at ${width} px`;
      console.log(`  (${label}: first paint ${m.fcp} ms, content ${m.content} ms, drawn ${m.drawn} ms, layout shift ${m.cls}, longest task before content ${m.longBefore} ms; the machine ${m.slow} times slower than by itself)`);
      chk(m.content <= m.limit, `${label}: content in within ${pg.limit} ms${m.slow > 1 ? `, ${m.limit} ms on this busy machine` : ""}`, `${m.content} ms`);
      const worst = m.runs.reduce((a, r) => (r.cls > a.cls ? r : a), m.runs[0]);
      chk(m.cls <= CLS_MAX, `${label}: layout shift at most ${CLS_MAX}`, `${m.cls}${worst.shifts.length ? " " + JSON.stringify(worst.shifts).slice(0, 300) : ""}`);
      chk(m.longBefore <= m.longMax, `${label}: no task over ${LONG_MAX} ms before the content${m.slow > 1 ? `, ${m.longMax} ms on this busy machine` : ""}`, `${m.longBefore} ms`);
      const errs = [...new Set(m.runs.flatMap((r) => r.errors))];
      chk(!errs.length, `${label}: no error`, errs.join(" | "));
    }
  }
  await browser.close();
}

console.log(fails ? `\ncheck-book-speed: ${fails} failed` : "\ncheck-book-speed: all passed");
process.exit(fails ? 1 : 0);
