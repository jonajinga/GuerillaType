/* Slow-browser timing for the headquarters scene:  node art/quarters/iso/scene-hq/timing.mjs [--mem] [--runs=3] [--out=file.json]
   CPU throttling through CDP (Emulation.setCPUThrottlingRate 4 = a mid-range phone, 6 = a low-end phone) at 390x844 and 1280x900. Each measure is taken `runs` times and the
   median is kept. Times come from performance.now and requestAnimationFrame timestamps in the page. --mem runs five minutes of "Life of its own" and reads the JS heap. */
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || "").split("=")[1] ?? d;
const RUNS = +arg("runs", 3), MEM = process.argv.includes("--mem"), EXTRA = process.argv.includes("--extra"), HTML = process.env.HQ_HTML || "scene-hq.html", OUT = arg("out", ""), ONLY = arg("only", "");
const PROFILES = [{ rate: 4, w: 390, h: 844 }, { rate: 4, w: 1280, h: 900 }, { rate: 6, w: 390, h: 844 }, { rate: 6, w: 1280, h: 900 }].filter((p) => !ONLY || ONLY === `${p.rate}x${p.w}`);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const exe = process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium";

async function open(browser, p) {
  const page = await browser.newPage({ viewport: { width: p.w, height: p.h } });
  const cdp = await page.context().newCDPSession(page);
  await page.addInitScript(() => { window.__ready = null; const poll = () => { if (window.HQ && window.HQ.ready && document.querySelector("#house") && document.querySelector("#house").childElementCount) { if (window.__ready === null) window.__ready = performance.now(); } else requestAnimationFrame(poll); }; requestAnimationFrame(poll); });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: p.rate });
  await page.goto("file://" + path.join(here, HTML));
  await page.waitForFunction(() => window.__ready !== null, null, { timeout: 120000 });
  return { page, cdp };
}
const frames = (page, ms, act) => page.evaluate(async ({ ms, act }) => {
  const ts = []; let on = true; const tick = (t) => { ts.push(t); if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  const runs0 = HQ.see.runs(), t0 = performance.now();
  const p = act ? (0, eval)(`(async()=>{${act}})()`) : null;
  const end = p ? Promise.race([p, new Promise((r) => setTimeout(r, ms))]) : new Promise((r) => setTimeout(r, ms)); await end;
  if (p && performance.now() - t0 < 800) await new Promise((r) => setTimeout(r, 800 - (performance.now() - t0)));
  on = false; await new Promise((r) => requestAnimationFrame(r));
  const d = []; for (let i = 1; i < ts.length; i++) d.push(ts[i] - ts[i - 1]); d.sort((a, b) => a - b);
  const q = (f) => d[Math.min(d.length - 1, Math.floor(f * d.length))];
  return { n: d.length, median: q(0.5), p95: q(0.95), worst: d[d.length - 1], over17: d.filter((x) => x > 18).length / d.length, over33: d.filter((x) => x > 34).length / d.length, seePasses: HQ.see.runs() - runs0 };
}, { ms, act });
const once = (page, js) => page.evaluate(async (js) => { const t0 = performance.now(); await (0, eval)(`(async()=>{${js}})()`); await new Promise((r) => requestAnimationFrame(r)); await new Promise((r) => requestAnimationFrame(r)); return performance.now() - t0; }, js);
const reset = (page) => page.evaluate(async () => { HQ.st.reduce = false; HQ.st.life = false; HQ.st.quick = true; if (HQ.st.outside) HQ.setOutside(false); if (HQ.st.cel) await HQ.goUp(); await HQ.goInside(); HQ.setView(0); HQ.setTime("day"); document.querySelector('[data-focus="all"]').click(); for (const b of document.querySelectorAll("[data-sw].on, [data-sw][aria-pressed=true]")) b.click(); await HQ.goTo("main"); HQ.st.quick = false; await new Promise((r) => setTimeout(r, 300)); });

async function measure(browser, p) {
  const m = {};
  const add = (k, v) => (m[k] = m[k] || []).push(v);
  for (let r = 0; r < RUNS; r++) {
    const { page, cdp } = await open(browser, p);
    const sc = async (k, ms, act, pre) => { if (pre) await page.evaluate(pre); const f = await frames(page, ms, act); for (const [a, v] of Object.entries(f)) add(`${k}: ${a}`, v); };
    const ONE = `document.querySelector('[data-focus="one"]').click()`;
    if (EXTRA) { await reset(page); await sc("long walk, one room", 25000, `await HQ.goTo("deck")`, ONE); await reset(page); await sc("night, all lights, one room", 20000, `HQ.setTime("night"); for (const b of document.querySelectorAll("[data-sw]")) if (b.getAttribute("aria-pressed") !== "true") b.click(); await HQ.goTo("study"); await HQ.goTo("main")`, ONE); await cdp.detach(); await page.close(); continue; }
    add("first draw ms", await page.evaluate(() => window.__ready));
    await reset(page);
    for (const [k, js] of [["switch view", "HQ.setView(1)"]]) add(k + " ms", await once(page, js));
    add("switch view ms", await once(page, "HQ.setView(2)")); add("switch view ms", await once(page, "HQ.setView(3)")); await page.evaluate(() => HQ.setView(0));
    await page.evaluate(() => { document.querySelector('[data-focus="one"]').click(); HQ.st.quick = true; });
    for (const room of ["study", "workshop", "main"]) add("switch room ms", await once(page, `document.querySelector('[data-room="${room}"]').click()`));
    await page.evaluate(() => { HQ.st.quick = false; });
    add("whole house ms", await once(page, `document.querySelector('[data-focus="all"]').click()`));
    add("go outside ms", await once(page, "HQ.setOutside(true)")); add("back inside ms", await once(page, "HQ.setOutside(false)"));
    add("open cellar ms", await once(page, `document.querySelector('[data-cel="1"]').click()`));
    await page.waitForTimeout(1500); await reset(page);
    await sc("long walk", 25000, `await HQ.goTo("deck")`); await reset(page);
    await sc("dog fetch", 7000, `document.querySelector('[data-dog="throw"]').click(); await new Promise(r=>setTimeout(r,6500))`); await reset(page);
    await sc("walk behind walls", 20000, `HQ.setView(3); await HQ.goTo("workshop"); await HQ.goTo("bunk")`); await reset(page);
    await sc("night, all lights", 20000, `HQ.setTime("night"); for (const b of document.querySelectorAll("[data-sw]")) if (b.getAttribute("aria-pressed") !== "true") b.click(); await HQ.goTo("study"); await HQ.goTo("main")`); await reset(page);
    await sc("long walk, one room", 25000, `await HQ.goTo("deck")`, ONE); await reset(page);
    await sc("night, all lights, one room", 20000, `HQ.setTime("night"); for (const b of document.querySelectorAll("[data-sw]")) if (b.getAttribute("aria-pressed") !== "true") b.click(); await HQ.goTo("study"); await HQ.goTo("main")`, ONE);
    await cdp.detach(); await page.close();
  }
  return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, +(+med(v)).toFixed(3)]));
}
async function memory(browser, p) {
  const out = []; 
  for (let r = 0; r < RUNS; r++) {
    const { page, cdp } = await open(browser, p); await reset(page);
    const heap = async () => { await cdp.send("HeapProfiler.collectGarbage"); const { metrics } = await cdp.send("Performance.getMetrics"); return metrics.find((x) => x.name === "JSHeapUsedSize").value / 1048576; };
    await cdp.send("Performance.enable"); const h0 = await heap();
    await page.evaluate(() => { HQ.st.life = true; document.querySelector("#life").click(); }); await page.waitForTimeout(300000);
    const h1 = await heap(), dom = await page.evaluate(() => document.querySelectorAll("*").length); out.push([h0, h1, dom]);
    await cdp.detach(); await page.close();
  }
  return { "heap at start MB": +med(out.map((o) => o[0])).toFixed(1), "heap after 5 minutes MB": +med(out.map((o) => o[1])).toFixed(1), "DOM nodes after 5 minutes": med(out.map((o) => o[2])) };
}
const browser = await chromium.launch({ executablePath: exe });
const res = {};
for (const p of PROFILES) { const k = `${p.rate}x ${p.w}x${p.h}`; console.error("running", k); res[k] = MEM ? await memory(browser, p) : await measure(browser, p); console.log(k, JSON.stringify(res[k])); }
if (OUT) fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
await browser.close();
