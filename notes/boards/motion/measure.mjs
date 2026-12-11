import { chromium, applyVariant } from "./lib.mjs";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
const RUNS = Number(process.env.RUNS || 9);
const FROM = process.env.FROM || "/lessons/", TAB = process.env.TAB || "library";
const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
const browser = await chromium.launch();
for (const rate of [1, 4]) for (const variant of (process.env.V || "today,a,b0,b,c").split(",")) {
  const rows = [];
  for (let i = 0; i < RUNS; i++) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, serviceWorkers: "block" });
    await applyVariant(ctx, variant);
    await ctx.addInitScript(() => {
      const M = (window.__m = { last: 0 });
      document.addEventListener("click", () => { try { sessionStorage.setItem("__t0", String(Date.now())); } catch {} }, true);
      addEventListener("pagereveal", (e) => { M.reveal = Date.now(); M.vt = !!e.viewTransition; });
      const busy = () => document.getAnimations().some((a) => { if (a.playState !== "running" || !a.effect) return false; const t = a.effect.target, p = a.effect.pseudoElement || ""; return p.startsWith("::view-transition") || (t && t.localName === "main"); });
      const tick = () => { if (M.raf1 == null) M.raf1 = Date.now(); try { if (busy()) M.last = Date.now(); } catch {} if (Date.now() - (M.raf1 || Date.now()) < 2500) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await page.goto(BASE + FROM, { waitUntil: "load" });
    await page.waitForTimeout(600);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate });
    const url0 = page.url();
    await page.tap(`.tab-bar [data-tab="${TAB}"]`);
    await page.waitForFunction((u) => location.href !== u && performance.getEntriesByName("first-contentful-paint").length > 0, url0);
    await page.waitForTimeout(1200);
    rows.push(await page.evaluate(() => { const t0 = Number(sessionStorage.getItem("__t0")), M = window.__m;
      const f = performance.timeOrigin + performance.getEntriesByName("first-contentful-paint")[0].startTime;
      const nav = performance.getEntriesByType("navigation")[0];
      return { fcp: f - t0, reveal: M.reveal - t0, raf1: M.raf1 - t0, still: Math.max(M.last, f) - t0, vt: M.vt, resp: Math.round(nav.responseEnd), dcl: Math.round(nav.domContentLoadedEventEnd), start: performance.timeOrigin - t0 }; }));
    await ctx.close();
  }
  const k = (n) => Math.round(med(rows.map((r) => r[n])));
  console.log(`x${rate} ${variant.padEnd(6)} navStart ${k("start")}  reveal ${k("reveal")}  fcp ${k("fcp")}  still ${k("still")}  vt ${rows[0].vt}  [fcp runs ${rows.map((r) => Math.round(r.fcp)).join(",")}]`);
}
await browser.close();
