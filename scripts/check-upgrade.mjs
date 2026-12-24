/* A returning visitor survives a deploy.

   The owner, 2026-10-08: after a push, a browser that had used the site had
   no working links and no working modes; a fresh browser had everything.
   Whatever a browser keeps between visits -- the HTTP cache, the service
   worker and its caches, localStorage -- outlived the deploy. A fresh
   browser cannot see that, so this gate is one browser that uses the
   site as it is deployed now and then meets this build, with nothing
   cleared in between.

   How: one local origin. Phase "old" proxies every request to the live
   site (UPGRADE_FROM, default https://guerillatype.com), headers and all,
   so the browser caches exactly what production tells it to. Phase "new"
   serves this build's _site with the Cache-Control that src/_headers
   gives it on Cloudflare Pages. The browser profile, HTTP cache and
   service worker carry over, because the origin does not change.

   What must hold, in the same browser, after the switch:
     A. The old site worked in it (sanity: menus and a typing run).
     B. The first page view is this build's page.
     C. The Learn menu opens and its All lessons link navigates (the old
        megamenu on the live site, the section panel on this build:
        the helper knows both, since the switch is the point).
     D. A typing run starts and finishes with the results card, and the
        card is the Standard layout: a profile from before the layout
        could be changed (util/results-layout.js) keeps the card it had.
     E. Every script and data file the new pages used is this build's:
        scripts carry this build's ?v=, and no data file came from a
        cache that predates the switch.
     F. After one more page view the service worker in control is this
        build's, and it kept no cache from the old one.
     G. The run typed on the old site is still in the profile, and the
        profile is moved to this build's schema: since schema 7 the old
        personal bests it holds are removed, and bests start fresh; since
        schema 8 the old XP is removed, and the profile has a skill
        object for the new XP and levels (engine/skill.js), which the
        run typed after the switch has fed.
     H. No page error or console error on the new site (Cloudflare's
        refused link prefetches, 503s, are not errors).
     I. Marks kept on a quote by its id before the quotes moved to one
        list (notes/quotes.md, 8 November 2026): its typed mark, read
        mark, favorite, rating and place in a collection, made on the old
        site, are all still there after the quotes list, the reader and
        the practice page have been opened on this build, and the quote
        opens in the reader and on the practice page by the same id.

   Needs the network (it reads the live site). Usage:
     npm run build            # or OG_SKIP=1 npm run build
     node scripts/check-upgrade.mjs
     UPGRADE_FROM=https://<deploy>.guerillatype.pages.dev node scripts/check-upgrade.mjs
*/
import { createServer } from "node:http";
import { readFile, stat, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { chromium } from "./lib/gate-browser.mjs";

const TASK = "upgrade";
const PORT = Number(process.env.PORT) || 8100 + ([...TASK].reduce((a, c) => a + c.charCodeAt(0), 0) % 600);
const ROOT = resolve("_site");
const FROM = (process.env.UPGRADE_FROM || "https://guerillatype.com").replace(/\/$/, "");
/* The live site out of reach (a sandbox with no route to it) is no
   finding about this build: say so and stop, as look does without its
   fonts (release 105). */
{
  let reached = false;
  try { const r = await fetch(FROM + "/", { method: "HEAD", signal: AbortSignal.timeout(15000) }); reached = r.status > 0; } catch { reached = false; }
  if (!reached) {
    console.log(`  SKIP  the live site (${FROM}) cannot be reached from here, so upgrade does not run`);
    console.log("\n0 passed, 0 failed (skipped)");
    process.exit(0);
  }
}

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  ok ? pass++ : fail++;
};
const finish = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err && err.message ? err.message : err}`);
  console.log("\nRUN ABORTED, the counts below are partial.");
  finish();
});

try { await stat(join(ROOT, "index.html")); } catch {
  console.log("  FAIL  _site/index.html is missing: build first");
  fail++; finish();
}
const NEW_VERSION = (await readFile(join(ROOT, ".build-version"), "utf8").catch(() => "")).trim();

// ------------------------------------------------ _headers, as Pages applies it
/* Each block is a path pattern (* matches anything) and its headers;
   every matching block applies, a later one winning on the same header.
   HTML with no rule gets Pages' default. */
const RULES = [];
{
  const txt = await readFile(join(ROOT, "_headers"), "utf8").catch(() => "");
  let cur = null;
  for (const raw of txt.split(/\r?\n/)) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    if (!/^\s/.test(raw)) {
      const pat = raw.trim();
      cur = { re: new RegExp("^" + pat.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$"), headers: {} };
      RULES.push(cur);
    } else if (cur) {
      const i = raw.indexOf(":");
      if (i > 0) cur.headers[raw.slice(0, i).trim().toLowerCase()] = raw.slice(i + 1).trim();
    }
  }
}
const headersFor = (pathname) => {
  const h = { "cache-control": "public, max-age=0, must-revalidate" };
  for (const r of RULES) if (r.re.test(pathname)) Object.assign(h, r.headers);
  return h;
};

// ----------------------------------------------------------------- server
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};
const FUNCTION_ROUTES = JSON.parse(await readFile(resolve("src", "_routes.json"), "utf8")).include
  .map((r) => new RegExp("^" + r.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$"));
let phase = "old";
const DROP = new Set(["content-encoding", "content-length", "transfer-encoding", "connection", "alt-svc", "nel", "report-to", "strict-transport-security", "set-cookie"]);
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (phase === "old") {
    try {
      const up = await fetch(FROM + url.pathname + url.search, {
        redirect: "manual",
        headers: { accept: req.headers.accept || "*/*", "user-agent": req.headers["user-agent"] || "check-upgrade" },
      });
      const h = {};
      up.headers.forEach((v, k) => { if (!DROP.has(k)) h[k] = v; });
      if (h.location) h.location = h.location.replace(FROM, "");
      res.writeHead(up.status, h);
      res.end(Buffer.from(await up.arrayBuffer()));
    } catch (e) { res.writeHead(502); res.end(String(e)); }
    return;
  }
  let p = decodeURIComponent(url.pathname);
  /* A path Cloudflare sends to a Pages Function (src/_routes.json) with
     no page in the build, such as /api/online (the people-online count):
     the Functions are not served here, so it answers as a refused
     request does (503, which section H passes over), not as a missing
     page, and before the slash is added, as Cloudflare would. */
  if (FUNCTION_ROUTES.some((re) => re.test(p)) && !(await stat(join(ROOT, p, "index.html")).catch(() => null))) { res.writeHead(503); return res.end(); }
  if (!p.endsWith("/") && !extname(p)) { res.writeHead(308, { location: p + "/" + url.search }); return res.end(); }
  if (p.endsWith("/")) p += "index.html";
  const file = normalize(join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream", ...headersFor(url.pathname) });
    res.end(body);
  } catch {
    const body = await readFile(join(ROOT, "404.html")).catch(() => "not found");
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    res.end(body);
  }
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));
const B = `http://127.0.0.1:${PORT}`;

// ------------------------------------------------------------------ browser
const dir = await mkdtemp(join(tmpdir(), "gt-upgrade-"));
let ctx, page;
let errors = [];
const isPrefetch = (r) => /prefetch/.test(r.headers()["sec-purpose"] || r.headers()["purpose"] || "");
let used = [];
/* Each request is marked with the phase it was made in: a script the
   old page asked the live site for just before the switch can answer
   after it, and is not one the new pages ran. */
const phaseOf = new WeakMap();
/* The browser, with everything the last one kept, and what each page of it is watched for. */
async function openBrowser() {
  ctx = await chromium.launchPersistentContext(dir, { viewport: { width: 1280, height: 900 } });
  page = ctx.pages()[0] || await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${page.url().replace(B, "")} :: ${String(e.message || e).slice(0, 240)}`));
  page.on("console", (m) => { if (m.type() === "error" && !/status of 503/.test(m.text())) errors.push(`${page.url().replace(B, "")} :: console: ${m.text().slice(0, 240)}`); });
  page.on("request", (q) => phaseOf.set(q, phase));
  page.on("response", (r) => {
    const u = new URL(r.url());
    if (u.origin !== B || isPrefetch(r.request()) || phaseOf.get(r.request()) !== phase) return;
    if (u.pathname.startsWith("/assets/js/") || u.pathname.startsWith("/data/")) used.push({ url: u.pathname + u.search, fromCache: r.fromServiceWorker() ? "sw" : (r.status() === 200 && r.request().timing().responseStart <= 0 ? "http" : "net"), status: r.status() });
  });
}
await openBrowser();

/* page.evaluate, retried when the service worker handover reloads the
   page under it (pwa.js, controllerchange). */
const ev = async (fn, arg) => {
  for (let i = 0; i < 6; i++) {
    try { return await page.evaluate(fn, arg); }
    catch (e) {
      if (!/context was destroyed|navigation/i.test(String(e && e.message))) throw e;
      await page.waitForLoadState("load").catch(() => {});
      await page.waitForTimeout(500);
    }
  }
  return page.evaluate(fn, arg);
};

/* page.goto, tried again when the service worker's handover reloads the
   page under it and the navigation is aborted (seen once in three runs,
   1 November 2026). */
async function gotoSettled(url) {
  for (let i = 0; i < 3; i++) {
    try { return await page.goto(url, { waitUntil: "load" }); }
    catch (e) { if (!/ERR_ABORTED|interrupted|destroyed/i.test(String(e && e.message)) || i === 2) throw e; await page.waitForTimeout(800); }
  }
}

async function menuWorks() {
  await gotoSettled(B + "/");
  await page.waitForTimeout(1200);
  /* The live site may still have the megamenu (a "Learn" button over
     .mega__item links); this build has the section panels
     (#section-button-learn over .section-panel__link). */
  const panels = await page.$("#section-button-learn").then(Boolean).catch(() => false);
  const trig = panels
    ? page.locator("#section-button-learn")
    : page.locator(".mega__trigger, [aria-controls^='mega'], button, a").filter({ hasText: /^Learn/ }).first();
  await trig.click().catch(() => {});
  await page.waitForTimeout(500);
  const link = page.locator(panels ? "#section-panel-learn a[href='/lessons/']" : ".mega__item[href='/lessons/']").first();
  const opens = await link.isVisible().catch(() => false);
  let navigates = false;
  if (opens) {
    await link.click({ timeout: 5000 }).catch(() => {});
    await page.waitForURL(/\/lessons\/$/, { timeout: 8000 }).then(() => { navigates = true; }).catch(() => {});
  }
  return { opens, navigates };
}
async function runWorks() {
  await page.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
  const loaded = await page.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test((document.getElementById("tt-hint") || {}).textContent || ""), null, { timeout: 20000 }).then(() => true).catch(() => false);
  if (!loaded) return { loaded, finished: false };
  const target = await ev(() => window.__tt.target);
  await page.click(".tt-stage").catch(() => {});
  await page.keyboard.type(target, { delay: 6 });
  const finished = await page.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).then(() => true).catch(() => false);
  await page.waitForTimeout(800);
  return { loaded, finished };
}
const sessionCount = () => ev(() => {
  let n = 0;
  const walk = (v) => {
    if (!v || typeof v !== "object") return;
    if (Array.isArray(v.sessions)) n = Math.max(n, v.sessions.length);
    for (const k of Object.keys(v)) if (k !== "sessions") walk(v[k]);
  };
  try { walk(JSON.parse(localStorage.getItem("tt:profiles") || "null")); } catch {}
  return n;
});

// ----------------------------------------------------- phase old: live site
console.log(`  ....  old: ${FROM}; new: _site (build ${NEW_VERSION || "unknown"})`);
const oldMenu = await menuWorks();
const oldRun = await runWorks();
await page.goto(B + "/stats/", { waitUntil: "load" });
await page.goto(B + "/settings/", { waitUntil: "load" });
await page.waitForTimeout(1500); // let the old service worker settle and fill its caches
const oldSessions = await sessionCount();
const oldVersion = await ev(() => (document.querySelector("script[src*='main.js']") || {}).src || "").then((s) => (s.match(/v=(\d+)/) || [])[1] || "");
chk(oldMenu.opens && oldMenu.navigates && oldRun.finished && oldSessions > 0, "A. the old site worked in this browser (sanity)",
  `build ${oldVersion}; menu ${JSON.stringify(oldMenu)}; run ${JSON.stringify(oldRun)}; ${oldSessions} sessions saved`);
if (oldVersion && oldVersion === NEW_VERSION) console.log("  ....  note: the live site is this same build, so nothing changes at the switch");
/* Old personal bests, as a build before schema 7 keeps them. The run
   above was typed too fast to set one (a run over 285 wpm is flagged),
   so one is written the way that build writes it: a mode best and the
   lifetime best speed and accuracy. Only when the live site is from
   before schema 7: once it is at 7 itself, this build migrates nothing,
   and a visitor of that site has no old bests to plant. */
await ev(() => {
  const meta = JSON.parse(localStorage.getItem("tt:meta") || "null");
  if (meta && meta.version >= 7) return;
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  for (const p of ps) {
    if (!p || typeof p !== "object") continue;
    p.modeBests = { ...(p.modeBests || {}), "time:60": { wpm: 77, acc: 98, at: new Date().toISOString() } };
    p.lifetime = { ...(p.lifetime || {}), bestWpm: 77, bestAccuracy: 98 };
  }
  localStorage.setItem("tt:profiles", JSON.stringify(ps));
});
const oldSwCaches = await ev(async () => (await caches.keys()).join(" ")).catch(() => "");
/* I. Marks on a quote by its id, as any build keeps them. */
const QID = "q-paine-times";
await ev((id) => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  const at = new Date().toISOString();
  for (const p of ps) {
    if (!p || typeof p !== "object") continue;
    p.corpusProgress = { ...(p.corpusProgress || {}), quote: { ...((p.corpusProgress || {}).quote || {}), [id]: { wpm: 61, acc: 98, at } } };
    p.favorites = [...(Array.isArray(p.favorites) ? p.favorites : []), { id, at }];
    p.ratings = { ...(p.ratings || {}), [id]: { r: 4, at } };
    p.reading = { ...(p.reading || {}), [`quote:${id}`]: { at, done: at } };
    /* In the shape the old site keeps: quotes as `ids` before schema 9
       (release 44), entries as `items` from it. */
    const schema = ((() => { try { return JSON.parse(localStorage.getItem("tt:meta") || "null"); } catch { return null; } })() || {}).version || 0;
    const coll = schema >= 9 ? { id: "c_upgrd1", name: "Kept", createdAt: at, items: [{ kind: "quote", id }] } : { id: "c_upgrd1", name: "Kept", ids: [id], createdAt: at };
    p.collections = [...(Array.isArray(p.collections) ? p.collections : []), coll];
  }
  localStorage.setItem("tt:profiles", JSON.stringify(ps));
}, QID);

// ----------------------------------------------------- phase new: this build
phase = "new";
errors = [];
used = [];
const firstResp = await page.goto(B + "/", { waitUntil: "load" });
const firstHtml = firstResp ? await firstResp.text().catch(() => "") : "";
const firstVersion = (firstHtml.match(/main\.js\?v=(\d+)/) || [])[1] || "";
chk(firstVersion === NEW_VERSION, "B. the first page view after the deploy is this build's page", `page build ${firstVersion}, this build ${NEW_VERSION}`);
/* The owner, December 6, 2026: a test begun on the home page as it first
   loaded was replaced by a new one. The new worker's handover reloaded a
   page that was already this build's. Begin a test at once, let the
   handover happen, and the page must be the same page, its test going. */
const begun = await page.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 20000 }).then(() => true).catch(() => false);
if (begun) {
  await page.evaluate(() => { window.__upgradeMark = 1; }).catch(() => {});
  await page.click(".tt-stage").catch(() => {});
  const t = await page.evaluate(() => window.__tt.target).catch(() => "");
  await page.keyboard.type(String(t).slice(0, 3), { delay: 30 });
  for (let i = 0; i < 40; i++) {
    const s = await page.evaluate(async (v) => {
      const keys = await caches.keys();
      return !!navigator.serviceWorker.controller && keys.length > 0 && keys.every((k) => k.endsWith(v));
    }, NEW_VERSION).catch(() => false);
    if (s) break;
    await page.waitForTimeout(500);
  }
  await page.waitForTimeout(1500);
}
const testKept = begun && await page.evaluate(() => window.__upgradeMark === 1 && !!document.querySelector('[data-state="running"]')).catch(() => false);
chk(testKept, "B. a test begun on that first page view is not replaced when the new service worker takes over");
/* pwa.js reloads the page once when the new service worker takes over
   (controllerchange), which is how a returning tab gets onto the new
   build. Wait for that handover before testing, or a check lands in the
   middle of the reload. */
for (let i = 0; i < 40; i++) {
  const s = await ev(async (v) => {
    const keys = await caches.keys();
    return !!navigator.serviceWorker.controller && keys.length > 0 && keys.every((k) => k.endsWith(v));
  }, NEW_VERSION).catch(() => false);
  if (s) break;
  await page.waitForTimeout(500);
}
await page.waitForLoadState("load").catch(() => {});
await page.waitForTimeout(800);
/* The new worker may still be waiting here, and only in this gate: the
   test driver attaches a debugger to every worker, an old worker with
   one never goes idle, and the next page asked of it is lost as it goes
   (found December 23, 2026). A visitor's old worker is let go once it is
   idle, and check-handover presses links before, during and after that in
   a browser with no debugger. So here the person closes the browser and
   comes back: the same profile, with everything it kept. */
if (await ev(async () => !!(await navigator.serviceWorker.getRegistration())?.waiting)) {
  console.log("  ....  the new service worker was still waiting on the debugged old one: the browser is closed and opened again");
  await ctx.close();
  await openBrowser();
}

const newMenu = await menuWorks();
chk(newMenu.opens, "C. the Learn menu opens");
chk(newMenu.navigates, "C. its All lessons link navigates", JSON.stringify(newMenu));
const newRun = await runWorks();
chk(newRun.loaded, "D. a practice text loads");
chk(newRun.finished, "D. typing it to the end shows the results card");
const cardShape = await ev(() => {
  const c = document.getElementById("tt-results");
  return c ? { layout: c.dataset.layout || null, title: (c.querySelector(".results__head .results__title") || {}).dataset?.measure || null, side: [...c.querySelectorAll(".results__head .results__metric")].map((m) => m.dataset.measure).join(",") } : null;
});
chk(!!cardShape && cardShape.layout === "standard" && cardShape.title === "speed" && cardShape.side === "accuracy,raw,time", "D. and it is the Standard card, with the figures Standard puts beside the speed", JSON.stringify(cardShape));

const staleJs = [...new Set(used.filter((u) => u.url.startsWith("/assets/js/") && !u.url.includes(`v=${NEW_VERSION}`)).map((u) => u.url))];
chk(staleJs.length === 0, "E. every script the new pages ran carries this build's version", staleJs.slice(0, 6).join(" "));
const swData = [...new Set(used.filter((u) => u.url.startsWith("/data/") && u.fromCache === "sw").map((u) => u.url))];
const swDataFromOld = [];
for (const u of swData) {
  /* A data file the service worker answered: fine if it is the same
     bytes this build ships, stale if it is not. */
  const served = await ev(async (x) => { try { return await (await fetch(x)).text(); } catch { return null; } }, u);
  const ours = await readFile(join(ROOT, u.split("?")[0])).then((b) => b.toString("utf8")).catch(() => null);
  /* Compared as data, not bytes: a build on Windows and one on Linux
     differ by the final newline. */
  const same = (a, b) => { try { return JSON.stringify(JSON.parse(a)) === JSON.stringify(JSON.parse(b)); } catch { return a.trim() === b.trim(); } };
  if (served !== null && ours !== null && !same(served, ours)) swDataFromOld.push(u);
}
chk(swDataFromOld.length === 0, "E. no data file the new pages read was the old build's copy", swDataFromOld.slice(0, 6).join(" "));

await page.goto(B + "/", { waitUntil: "load" });
await page.waitForTimeout(1500);
const sw = await ev(async () => {
  const reg = await navigator.serviceWorker.getRegistration();
  return { controlled: !!navigator.serviceWorker.controller, caches: (await caches.keys()).join(" "), active: reg && reg.active ? reg.active.scriptURL : null };
}).catch((e) => ({ error: String(e) }));
const newKeys = (sw.caches || "").split(" ").filter(Boolean);
chk(sw.controlled && newKeys.length > 0 && newKeys.every((k) => k.endsWith(NEW_VERSION)), "F. the service worker in control is this build's and kept no old cache",
  `caches now: ${sw.caches || "none"}; before the switch: ${oldSwCaches || "none"}`);

const newSessions = await sessionCount();
chk(newSessions >= oldSessions && newSessions > 0, "G. the run typed on the old site is still in the profile", `${oldSessions} before, ${newSessions} after (one more run typed since)`);
const { SCHEMA_VERSION } = await import(new URL("../src/assets/js/storage.js", import.meta.url).href);
const moved = await ev(() => {
  const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]");
  const meta = JSON.parse(localStorage.getItem("tt:meta") || "null");
  return {
    meta: meta && meta.version,
    oldBests: ps.some((p) => p && ("modeBests" in p || (p.lifetime && ("bestWpm" in p.lifetime || "bestAccuracy" in p.lifetime)))),
    testBests: ps.length > 0 && ps.every((p) => !p || (p.testBests && typeof p.testBests === "object")),
    oldXp: ps.some((p) => p && ((p.lifetime && "xp" in p.lifetime) || Object.values(p.daily || {}).some((d) => d && "xp" in d))),
    skill: ps.length > 0 && ps.every((p) => !p || (p.skill && typeof p.skill === "object" && p.skill.tracks && typeof p.skill.tracks === "object")),
  };
});
chk(moved.meta === SCHEMA_VERSION && (SCHEMA_VERSION < 7 || (!moved.oldBests && moved.testBests)) && (SCHEMA_VERSION < 8 || (!moved.oldXp && moved.skill)),
  "G. and the profile is at this build's schema: the old site's personal bests and XP are removed, and the new XP has its place", JSON.stringify({ ...moved, want: SCHEMA_VERSION }));

/* I. The quote marks made on the old site, after the quotes list, the
   reader and the practice page have run on this build. */
/* Among the favorites: a row is drawn when it is first shown. */
await page.goto(B + "/quotes/?status=fav", { waitUntil: "load" });
const row = await page.waitForFunction((id) => {
  const r = document.querySelector(`#quotes-list .lib-item[data-id="${id}"]`);
  return r && r.querySelector(".lib-item__mark--done") ? { done: !!r.querySelector(".lib-item__mark--done"), fav: !!r.querySelector(".lib-item__mark--fav"), read: !!r.querySelector(".lib-item__mark--read"), href: r.querySelector(".lib-item__title").getAttribute("href"), readHref: (r.querySelector("a.lib-item__type") || { getAttribute: () => "" }).getAttribute("href") } : null;
}, QID, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
chk(!!row && row.done && row.fav && row.read && row.href === `/practice/?mode=quote&quote=id&qid=${QID}&from=quote`, "I. the quotes list shows the old typed, read and favorite marks on the quote, which opens ready to type", JSON.stringify(row));
await page.goto(B + `/read/?quote=${QID}`, { waitUntil: "load" });
/* The reader draws the favorite and the stars blank at once; marks-ui.js
   arrives after and marks the box with data-quote-id as it paints them. */
const inReader = await page.waitForFunction(() => { const f = document.querySelector(".reader__quote-marks[data-quote-id] [data-quote-fav]"); return f ? { fav: f.getAttribute("aria-pressed"), lit: document.querySelectorAll(".reader__quote-marks .quote-marks__star.is-lit").length } : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
chk(!!inReader && inReader.fav === "true" && inReader.lit === 4, "I. the reader shows the quote with its favorite and its rating", JSON.stringify(inReader));
await page.goto(B + `/practice/?mode=quote&quote=id&qid=${QID}&from=quote`, { waitUntil: "load" });
const typedText = await page.waitForFunction(() => (window.__tt && window.__tt.target ? String(window.__tt.target) : null), null, { timeout: 20000 }).then((h) => h.jsonValue()).catch(() => "");
const want = JSON.parse(await readFile(join(ROOT, "data", "quotes.json"), "utf8")).find((q) => q.id === QID);
chk(!!want && typedText.replace(/\s+/g, " ").startsWith(want.text.replace(/\s+/g, " ").slice(0, 30)), "I. the practice page types the quote by its id", typedText.slice(0, 50));
const kept = await ev((id) => {
  const p = JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {};
  return {
    typed: !!((p.corpusProgress || {}).quote || {})[id],
    fav: (p.favorites || []).some((f) => f && f.id === id),
    rating: ((p.ratings || {})[id] || {}).r || 0,
    read: !!(p.reading || {})[`quote:${id}`],
    /* Since schema 9 (release 44), the quote is an entry of the collection. */
    collection: (p.collections || []).some((c) => c && Array.isArray(c.items) && c.items.some((e) => e && e.kind === "quote" && e.id === id)),
  };
}, QID);
chk(kept.typed && kept.fav && kept.rating === 4 && kept.read && kept.collection, "I. the profile keeps every mark on it: typed, favorite, rating, read and its collection", JSON.stringify(kept));

chk(errors.length === 0, "H. no page errors or console errors on the new site", errors.slice(0, 4).join(" || "));

await ctx.close();
server.close();
await rm(dir, { recursive: true, force: true }).catch(() => {});
finish();
