/* The audit's single probes (notes/audit-2026-12-11.md):
     cursor    every cursor shape at the start of the text: is any of it cut?
     offline   with the service worker: pages visited and not visited, offline;
               a connection that never answers; scripts that fail
     scroll    long pages scrolled on a slowed phone: frames and long tasks
     coverage  how much of the scripts and styles a page downloads it uses
     chrome    the status bar's color and the home-screen app's tags, by theme
   node probes.mjs WHAT BASE OUT [STATES_DIR] */
import { chromium, devices } from "playwright";
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const [WHAT, BASE, OUT, STATES] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined, args: ["--ignore-certificate-errors"] });
const quiet = (page) => page.route(/umami|bunny\.net|cloudflareinsights|api\.guerillatype\.com|challenges\.cloudflare/, (r) => r.fulfill({ status: 204, body: "" }));
const ctxOf = (dev, extra = {}) => browser.newContext({ ...(dev === "390" ? { ...devices["iPhone 14"], deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 } }), ignoreHTTPSErrors: true, serviceWorkers: "block", ...extra });
const state = (name) => (STATES && existsSync(join(STATES, name + ".json")) ? JSON.parse(readFileSync(join(STATES, name + ".json"), "utf8")) : undefined);
const out = [];
const say = (o) => { out.push(o); console.log(JSON.stringify(o)); };

if (WHAT === "cursor") {
  for (const dev of ["390", "1440"]) for (const style of ["line", "thin", "thick", "ibeam", "double", "block", "half", "outline", "box", "bracket", "glow", "underline", "dot", "wedge", "spark"]) for (const path of ["/", "/practice/?mode=quote"]) {
    const ctx = await ctxOf(dev); const page = await ctx.newPage(); await quiet(page);
    await page.goto(BASE + "/settings/", { waitUntil: "load" });
    await page.evaluate(async (s) => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { p.settings = p.settings || {}; p.settings.caret = s; return p; }); }, style);
    await page.goto(BASE + path, { waitUntil: "load" }); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(1200);
    const r = await page.evaluate(() => {
      const c = document.querySelector(".tt-caret"); if (!c) return { none: true };
      const cs = getComputedStyle(c); const r = c.getBoundingClientRect();
      /* the cursor's ink: its box, plus an outline or a shadow drawn outside it */
      const ow = cs.outlineStyle !== "none" ? parseFloat(cs.outlineWidth) + parseFloat(cs.outlineOffset || 0) : 0;
      const sh = (cs.boxShadow && cs.boxShadow !== "none") ? Math.max(0, ...cs.boxShadow.split(/,(?![^(]*\))/).map((x) => { const n = x.replace(/rgba?\([^)]*\)|color\([^)]*\)/g, "").match(/-?[\d.]+px/g) || []; return /inset/.test(x) ? 0 : (parseFloat(n[2]) || 0) + (parseFloat(n[3]) || 0) + Math.abs(parseFloat(n[0]) || 0); })) : 0;
      const ink = { l: r.left - ow - sh, t: r.top - ow - sh, r: r.right + ow + sh, b: r.bottom + ow + sh };
      const cuts = [];
      for (let n = c.parentElement; n; n = n.parentElement) {
        const s = getComputedStyle(n); const b = n.getBoundingClientRect();
        const cx = /hidden|clip|auto|scroll/.test(s.overflowX), cy = /hidden|clip|auto|scroll/.test(s.overflowY);
        const m = s.overflowClipMargin ? parseFloat(s.overflowClipMargin) || 0 : 0;
        if (cx && (ink.l < b.left - m - 0.5 || ink.r > b.right + m + 0.5)) cuts.push(`${n.id || n.className} cuts x: ink ${ink.l.toFixed(1)}..${ink.r.toFixed(1)} box ${b.left.toFixed(1)}..${b.right.toFixed(1)}`);
        if (cy && (ink.t < b.top - m - 0.5 || ink.b > b.bottom + m + 0.5)) cuts.push(`${n.id || n.className} cuts y: ink ${ink.t.toFixed(1)}..${ink.b.toFixed(1)} box ${b.top.toFixed(1)}..${b.bottom.toFixed(1)}`);
      }
      if (ink.l < 0 || ink.r > innerWidth) cuts.push(`window cuts x: ${ink.l.toFixed(1)}..${ink.r.toFixed(1)}`);
      const txt = document.getElementById("tt-text").getBoundingClientRect(); if (ink.l < txt.left - 0.5) cuts.push(`left of the text by ${(txt.left - ink.l).toFixed(1)} px`);
      const ch = document.querySelector("#tt-text .tt-char"); const cr = ch ? ch.getBoundingClientRect() : null;
      return { rect: [r.left, r.top, r.width, r.height].map((v) => +v.toFixed(1)), char: cr ? [cr.left, cr.top, cr.width, cr.height].map((v) => +v.toFixed(1)) : null, cuts, cls: c.className, bg: cs.backgroundColor, outline: cs.outline, opacity: cs.opacity, anim: cs.animationName };
    });
    if (r.rect) await page.screenshot({ path: join(OUT, `cursor-${dev}-${style}-${path.replace(/[^a-z0-9]+/gi, "_")}.png`), clip: { x: Math.max(0, r.rect[0] - 24), y: Math.max(0, r.rect[1] - 16), width: 110, height: 60 } }).catch(() => {});
    say({ probe: "cursor", dev, style, path, ...r });
    await ctx.close();
  }
}

if (WHAT === "offline") {
  for (const dev of ["390"]) {
    /* A. visited and not visited, offline */
    const ctx = await ctxOf(dev, { serviceWorkers: "allow" }); const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise((r) => setTimeout(r, 4000))));
    for (const p of ["/stats/", "/lessons/", "/library/"]) { await page.goto(BASE + p, { waitUntil: "load" }); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(800); }
    await ctx.setOffline(true);
    for (const p of ["/", "/practice/", "/stats/", "/lessons/", "/library/", "/settings/", "/games/", "/guide/", "/menu/you/", "/read/?book=the-moon-pool", "/practice/?mode=quote"]) {
      const errs = []; const on = (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 90)); }; page.on("console", on);
      let status = "?"; try { const r = await page.goto(BASE + p, { waitUntil: "load", timeout: 20000 }); status = r ? r.status() : "?"; } catch (e) { status = String(e).slice(0, 80); }
      await page.waitForTimeout(2500);
      const s = await page.evaluate(() => ({ title: document.title, h1: (document.querySelector("h1") || {}).textContent || "", text: document.body.innerText.replace(/\s+/g, " ").slice(0, 110), styled: getComputedStyle(document.body).fontFamily.slice(0, 30), chars: document.querySelectorAll("#tt-text .tt-char").length, offline: location.pathname })).catch((e) => ({ err: String(e).slice(0, 80) }));
      page.off("console", on);
      await page.screenshot({ path: join(OUT, `offline-${p.replace(/[^a-z0-9]+/gi, "_") || "home"}.png`) }).catch(() => {});
      say({ probe: "offline", path: p, status, errors: errs.length, firstError: errs[0] || "", ...s });
    }
    await ctx.setOffline(false);
    /* B. a connection that takes the request and never answers (the page is in the worker's cache) */
    await cdp.send("Network.enable");
    const sw = ctx.serviceWorkers()[0];
    for (const p of ["/", "/stats/"]) {
      await ctx.route("**/*", async (route) => { await new Promise((r) => setTimeout(r, 12000)); route.abort().catch(() => {}); });
      const t0 = Date.now(); let res = "";
      try { await page.goto(BASE + p, { waitUntil: "domcontentloaded", timeout: 9000 }); res = "shown"; } catch (e) { res = "nothing shown in 9 s: " + String(e).slice(0, 60); }
      say({ probe: "stalled connection, page kept by the worker", path: p, result: res, ms: Date.now() - t0, note: sw ? "worker present" : "no worker (route may bypass it)" });
      await ctx.unroute("**/*");
    }
    await ctx.close();
  }
  /* C. scripts that fail: one in ten script requests is refused, no worker */
  for (const p of ["/", "/stats/", "/lessons/", "/menu/you/", "/settings/"]) {
    const ctx = await ctxOf("390"); const page = await ctx.newPage(); await quiet(page);
    let n = 0, cut = 0; const errs = [];
    await page.route(/\/assets\/js\/.*\.js/, (r) => { n++; if (n % 10 === 5) { cut++; return r.abort("failed"); } return r.continue(); });
    page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 80)); }); page.on("pageerror", (e) => errs.push("pageerror " + String(e).slice(0, 80)));
    await page.goto(BASE + p, { waitUntil: "load" }).catch(() => {}); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(3000);
    const s = await page.evaluate(() => ({ says: [...document.querySelectorAll("[role=alert], .stats-part-error, [data-stats-failed], .toast:not([hidden])")].map((e) => e.textContent.trim().slice(0, 100)), drawing: document.documentElement.hasAttribute("data-stats-drawing"), chars: document.querySelectorAll("#tt-text .tt-char").length, mainText: (document.getElementById("main") || document.body).innerText.replace(/\s+/g, " ").slice(0, 100) }));
    await page.screenshot({ path: join(OUT, `flaky-${p.replace(/[^a-z0-9]+/gi, "_") || "home"}.png`) }).catch(() => {});
    say({ probe: "one script in ten fails", path: p, scripts: n, refused: cut, errors: errs.length, firstError: errs[0] || "", ...s });
    await ctx.close();
  }
}

if (WHAT === "scroll") {
  for (const [name, st] of [["fresh", undefined], ["bg-dark", state("off-bg-dark")]]) for (const p of ["/library/", "/lessons/", "/changelog/", "/guide/", "/sitemap/", "/quotes/", "/stats/", "/settings/", "/read/?book=the-moon-pool"]) {
    const ctx = await ctxOf("390", st ? { storageState: st } : {}); const page = await ctx.newPage(); await quiet(page);
    const cdp = await ctx.newCDPSession(page);
    await page.goto(BASE + p, { waitUntil: "load" }); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(1500);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.evaluate(() => { window.__f = []; window.__l = []; let last = performance.now(); const t = (n) => { window.__f.push(n - last); last = n; requestAnimationFrame(t); }; requestAnimationFrame(t); new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__l.push(Math.round(e.duration)))).observe({ type: "longtask" }); });
    /* the page moved 30 px a frame for four seconds, as a steady drag does */
    await page.evaluate(() => new Promise((res) => { const t0 = performance.now(); const step = () => { window.scrollBy(0, 30); if (performance.now() - t0 < 4000) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); }));
    const r = await page.evaluate(() => { const f = window.__f.slice(2).sort((a, b) => a - b); return { frames: f.length, p50: +f[Math.floor(f.length * 0.5)].toFixed(1), p95: +f[Math.floor(f.length * 0.95)].toFixed(1), max: +f[f.length - 1].toFixed(1), over50: f.filter((x) => x > 50).length, over100: f.filter((x) => x > 100).length, long: window.__l.length, longMax: Math.max(0, ...window.__l), y: Math.round(scrollY), dom: document.getElementsByTagName("*").length }; });
    say({ probe: "scroll", state: name, path: p, ...r });
    await ctx.close();
  }
}

if (WHAT === "coverage") {
  for (const p of ["/", "/stats/", "/lessons/", "/library/", "/menu/you/", "/settings/", "/poetry/p-kipling-if/", "/about/", "/games/"]) {
    const ctx = await ctxOf("1440"); const page = await ctx.newPage(); await quiet(page);
    await page.coverage.startJSCoverage({ resetOnNavigation: false }); await page.coverage.startCSSCoverage({ resetOnNavigation: false });
    await page.goto(BASE + p, { waitUntil: "load" }); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(2500);
    const js = await page.coverage.stopJSCoverage(), css = await page.coverage.stopCSSCoverage();
    const used = (e) => { let u = 0; if (e.functions) { const marks = new Uint8Array(e.source ? e.source.length : 0); for (const f of e.functions) for (const r of f.ranges) { if (r.count > 0) marks.fill(1, r.startOffset, r.endOffset); } for (const f of e.functions) for (const r of f.ranges) { if (r.count === 0) marks.fill(0, r.startOffset, r.endOffset); } for (const m of marks) u += m; } else for (const r of e.ranges) u += r.end - r.start; return u; };
    const sum = (list) => { let total = 0, u = 0; const rows = []; for (const e of list) { if (!/^https?:/.test(e.url) || /umami|bunny/.test(e.url)) continue; const t = (e.source || e.text || "").length; const x = used(e); total += t; u += x; rows.push([e.url.replace(BASE, "").split("?")[0], t, t - x]); } return { files: rows.length, kB: Math.round(total / 1024), unusedKB: Math.round((total - u) / 1024), unusedPct: total ? Math.round(100 * (total - u) / total) : 0, worst: rows.sort((a, b) => b[2] - a[2]).slice(0, 5).map((r) => `${r[0]} ${Math.round(r[2] / 1024)} of ${Math.round(r[1] / 1024)} kB unused`) }; };
    say({ probe: "coverage", path: p, js: sum(js), css: sum(css) });
    await ctx.close();
  }
}

if (WHAT === "chrome") {
  for (const [name, st, scheme] of [["fresh light", undefined, "light"], ["fresh, system dark", undefined, "dark"], ["dark chosen", state("off-dark"), "light"], ["nord", state("off-nord"), "light"], ["built theme", state("off-custom"), "light"], ["picture, dark", state("off-bg-dark"), "light"]]) {
    const ctx = await ctxOf("390", { colorScheme: scheme, ...(st ? { storageState: st } : {}) }); const page = await ctx.newPage(); await quiet(page);
    await page.goto(BASE + "/", { waitUntil: "load" }); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(1500);
    say({ probe: "chrome", state: name, ...(await page.evaluate(() => ({ theme: document.documentElement.getAttribute("data-theme"), pageColor: getComputedStyle(document.body).backgroundColor, rootColor: getComputedStyle(document.documentElement).backgroundColor, themeColor: [...document.querySelectorAll('meta[name="theme-color"]')].map((m) => m.content + (m.media ? " @" + m.media : "")).join(" | "), appleCapable: !!document.querySelector('meta[name="apple-mobile-web-app-capable"], meta[name="mobile-web-app-capable"]'), appleBar: (document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]') || {}).content || "none", appleTitle: (document.querySelector('meta[name="apple-mobile-web-app-title"]') || {}).content || "none", startup: document.querySelectorAll('link[rel="apple-touch-startup-image"]').length, viewport: document.querySelector('meta[name="viewport"]').content, safeBottom: getComputedStyle(document.getElementById("tab-bar")).bottom }))) });
    await ctx.close();
  }
}

if (WHAT === "trace") {
  /* Where the main thread's time goes on a slowed phone, with everything already in the browser's cache (the second load), until the first paint with content and until the page is quiet. */
  for (const [name, st] of [["fresh", undefined], ["returning", state(BASE.includes("8811") ? "on-in" : "off-ret")]]) for (const p of ["/", "/stats/", "/menu/you/", "/about/", "/lessons/", "/you/depot/"]) {
    const ctx = await ctxOf("390", st ? { storageState: st } : {}); const page = await ctx.newPage(); await quiet(page);
    const cdp = await ctx.newCDPSession(page);
    await page.goto(BASE + p, { waitUntil: "load" }); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(800);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const events = []; cdp.on("Tracing.dataCollected", (d) => events.push(...d.value));
    await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "loading", "blink.user_timing", "v8.execute"], recordMode: "recordUntilFull" } });
    await page.goto(BASE + p, { waitUntil: "load" }); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(2000);
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await done;
    const fcp = await page.evaluate(() => { const e = performance.getEntriesByName("first-contentful-paint")[0]; return e ? e.startTime : 0; });
    const nav = events.filter((e) => e.name === "navigationStart" && e.args && e.args.data && e.args.data.isOutermostMainFrame !== false).pop();
    const t0 = nav ? nav.ts : Math.min(...events.map((e) => e.ts).filter(Boolean));
    const main = nav ? nav.tid : null;
    const NAMES = { ParseHTML: "parse HTML", ParseAuthorStyleSheet: "parse CSS", UpdateLayoutTree: "style", RecalculateStyles: "style", Layout: "layout", Paint: "paint", PrePaint: "paint", Layerize: "paint", EvaluateScript: "run scripts", "v8.evaluateModule": "run scripts", FunctionCall: "run scripts", "v8.compile": "compile scripts", "v8.compileModule": "compile scripts", CompileScript: "compile scripts", EventDispatch: "run scripts", TimerFire: "run scripts", FireAnimationFrame: "run scripts", RunMicrotasks: "run scripts", MinorGC: "garbage", MajorGC: "garbage" };
    /* self time by kind: a stack of complete events on the main thread */
    const xs = events.filter((e) => e.ph === "X" && e.tid === main && e.dur && NAMES[e.name]).sort((a, b) => a.ts - b.ts || b.dur - a.dur);
    const add = (acc, k, v) => { acc[k] = (acc[k] || 0) + v; };
    const before = {}, total = {}; const stack = [];
    const close = (e, self) => { const k = NAMES[e.name]; add(total, k, self / 1000 / 4 * 4); if (e.ts - t0 < fcp * 1000) add(before, k, Math.min(self, Math.max(0, fcp * 1000 - (e.ts - t0))) / 1000); };
    for (const e of xs) { while (stack.length && stack[stack.length - 1].e.ts + stack[stack.length - 1].e.dur <= e.ts) { const t = stack.pop(); close(t.e, t.self); } if (stack.length) stack[stack.length - 1].self -= Math.min(e.dur, stack[stack.length - 1].e.ts + stack[stack.length - 1].e.dur - e.ts); stack.push({ e, self: e.dur }); }
    while (stack.length) { const t = stack.pop(); close(t.e, t.self); }
    const r = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v)]).sort((a, b) => b[1] - a[1]));
    say({ probe: "trace (second load, CPU four times slower, no network delay)", state: name, path: p, fcp: Math.round(fcp), beforeFirstContent: r(before), untilQuiet: r(total), sumBefore: Math.round(Object.values(before).reduce((a, b) => a + b, 0)), sumTotal: Math.round(Object.values(total).reduce((a, b) => a + b, 0)) });
    await ctx.close();
  }
}
writeFileSync(join(OUT, `probe-${WHAT}.json`), JSON.stringify(out, null, 1));
await browser.close();
