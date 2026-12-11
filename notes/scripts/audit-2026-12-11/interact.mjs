/* The common actions, timed (notes/audit-2026-12-11.md, part 3 and 6):
   opening your menu, search and the test's mode menu; typing a run and
   what each key costs; the end of a run, the results card and what moves
   when it arrives. On a phone (CPU four times slower) and a computer.
   node interact.mjs BASE OUT [state.json] [tag] */
import { chromium, devices } from "playwright";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
const [BASE, OUT, STATE, TAG = "off"] = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || undefined, args: ["--ignore-certificate-errors"] });
const results = [];
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : null; };

const PROBE = () => {
  const A = (window.__ix = { events: [], shifts: [], long: [], frames: [] });
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => A.events.push({ type: e.name, at: Math.round(e.startTime), dur: Math.round(e.duration), delay: Math.round(e.processingStart - e.startTime), proc: Math.round(e.processingEnd - e.processingStart), id: e.interactionId || 0 }))).observe({ type: "event", durationThreshold: 16, buffered: true }); } catch {}
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => A.shifts.push({ at: Math.round(e.startTime), v: e.value, input: e.hadRecentInput, src: (e.sources || []).slice(0, 3).map((s) => { const n = s.node && (s.node.nodeType === 1 ? s.node : s.node.parentElement); return (n ? n.tagName.toLowerCase() + (n.id ? "#" + n.id : "") + "." + String(n.className && n.className.baseVal === undefined ? n.className : "").split(" ")[0] : "?") + ` y${Math.round(s.previousRect.y)}>${Math.round(s.currentRect.y)} h${Math.round(s.previousRect.height)}>${Math.round(s.currentRect.height)}`; }) }))).observe({ type: "layout-shift", buffered: true }); } catch {}
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => A.long.push({ at: Math.round(e.startTime), ms: Math.round(e.duration) }))).observe({ type: "longtask", buffered: true }); } catch {}
  let last = performance.now();
  const tick = (t) => { A.frames.push(Math.round((t - last) * 10) / 10); if (A.frames.length > 6000) A.frames.shift(); last = t; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
};

async function open(dev, path, extra = {}) {
  const phone = dev === "390";
  const ctx = await browser.newContext({ ...(phone ? { ...devices["iPhone 14"], deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 } }), serviceWorkers: "block", ignoreHTTPSErrors: true, ...(STATE ? { storageState: JSON.parse(readFileSync(STATE, "utf8")) } : {}), ...extra });
  await ctx.addInitScript(PROBE);
  const page = await ctx.newPage();
  await page.route(/umami|bunny\.net|cloudflareinsights|api\.guerillatype\.com/, (r) => r.fulfill({ status: 204, body: "" }));
  const cdp = await ctx.newCDPSession(page);
  await page.goto(BASE + path, { waitUntil: "load" });
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(1200);
  if (phone) await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  return { ctx, page, cdp, phone };
}
const mark = (page) => page.evaluate(() => ({ e: window.__ix.events.length, s: window.__ix.shifts.length, l: window.__ix.long.length, f: window.__ix.frames.length, t: performance.now() }));
const since = (page, m) => page.evaluate((m) => { const A = window.__ix; return { events: A.events.slice(m.e), shifts: A.shifts.slice(m.s), long: A.long.slice(m.l), frames: A.frames.slice(m.f) }; }, m);
const sum = (d) => ({ inp: Math.max(0, ...d.events.filter((e) => e.id).map((e) => e.dur)), worstEvent: d.events.filter((e) => e.id).sort((a, b) => b.dur - a.dur)[0] || null, cls: +d.shifts.filter((s) => !s.input).reduce((n, s) => n + s.v, 0).toFixed(4), clsWithInput: +d.shifts.reduce((n, s) => n + s.v, 0).toFixed(4), moved: d.shifts.sort((a, b) => b.v - a.v).slice(0, 3).map((s) => `${s.v.toFixed(4)}${s.input ? " (after input)" : ""} ${s.src.join("; ")}`), longTasks: d.long.map((l) => l.ms), slowFrames: d.frames.filter((f) => f > 50).length, worstFrame: Math.max(0, ...d.frames) });

/* Press something and time until a selector shows. */
async function action(s, name, press, shown, shot) {
  const m = await mark(s.page);
  const t0 = Date.now();
  let ok = true;
  try { await press(); } catch (e) { ok = false; }
  const vis = await s.page.waitForFunction((sel) => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" ? performance.now() : false; }, shown, { timeout: ok ? 15000 : 500, polling: "raf" }).then((h) => h.jsonValue()).catch(() => { ok = false; return 0; });
  await s.page.waitForTimeout(900);
  const d = await since(s.page, m);
  if (shot) await s.page.screenshot({ path: join(OUT, shot) }).catch(() => {});
  const r = { name, ok, shownAfter: ok ? Math.round(vis - m.t) : null, wall: Date.now() - t0, ...sum(d) };
  results.push(r);
  console.log(JSON.stringify(r));
  return r;
}

for (const dev of ["390", "1440"]) {
  /* Menus and search, on the home page. */
  {
    const s = await open(dev, "/");
    const tag = `${TAG}-${dev}`;
    if (s.phone) await action(s, `${tag} open your menu (the bar's You)`, () => s.page.tap("#you-tab", { timeout: 4000 }), "#picture-menu[open]", `${tag}-menu.png`);
    else await action(s, `${tag} open your menu (the header's picture)`, () => s.page.click("[data-picture-open]", { timeout: 4000 }), "#picture-menu[open]", `${tag}-menu.png`);
    await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(500);
    await action(s, `${tag} open search`, () => (s.phone ? s.page.tap("[data-search-open]", { timeout: 4000 }) : s.page.keyboard.press("Control+k")), "dialog[open] input[type=search], dialog[open] input", `${tag}-search.png`);
    const m = await mark(s.page);
    await s.page.keyboard.type("quo", { delay: 90 });
    await s.page.waitForTimeout(1200);
    const d = await since(s.page, m);
    results.push({ name: `${tag} type three letters into search`, ...sum(d) }); console.log(JSON.stringify(results[results.length - 1]));
    await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(400);
    await action(s, `${tag} open the test's mode menu`, () => (s.phone ? s.page.tap("#tt-mode-summary", { timeout: 4000 }) : s.page.click("#tt-mode-summary", { timeout: 4000 })), "#tt-mode-bar, #tt-mode-slot [role=menu], dialog[open]", `${tag}-mode.png`);
    await s.ctx.close();
  }
  /* A run of ten words: every key, then the end. */
  for (const variant of ["plain", "aids"]) {
    const s = await open(dev, "/practice/?mode=words&words=10");
    const tag = `${TAG}-${dev}-${variant}`;
    if (variant === "aids") {
      await s.page.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((p) => { Object.assign(p.preferences, { liveKeyboard: true, showKeyboard: true, keyboardVisible: true, soundEnabled: true, sound: "click", keySound: "click", liveWpm: true }); return p; }); });
      await s.page.reload({ waitUntil: "load" }); await s.page.waitForLoadState("networkidle").catch(() => {}); await s.page.waitForTimeout(1200);
    }
    const text = await s.page.evaluate(() => [...document.querySelectorAll("#tt-text .tt-word")].map((w) => [...w.querySelectorAll(".tt-char")].map((c) => c.classList.contains("tt-char--space") ? " " : c.textContent).join("")).join(""));
    const kb = await s.page.evaluate(() => { const k = document.querySelector(".live-kb, #live-kb, [data-live-kb]"); return k ? k.getBoundingClientRect().height : 0; });
    if (s.phone) await s.page.tap("#tt-text", { timeout: 3000 }).catch(() => {}); else await s.page.click("#tt-text", { timeout: 3000 }).catch(() => {});
    await s.page.waitForTimeout(400);
    const m = await mark(s.page);
    const toType = text.replace(/\s+$/, "");
    let lag = [], off = 0;
    for (let i = 0; i < toType.length; i++) {
      await s.page.keyboard.type(toType[i]);
      if (i < toType.length - 1) {
        /* the cursor, one frame later: is it at the next character? */
        const where = await s.page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => { const c = document.querySelector(".tt-caret"); const n = document.querySelector(".tt-char.is-current, .tt-char--current, .tt-char[data-current]") ; res(c ? { cx: c.getBoundingClientRect().x, cy: c.getBoundingClientRect().y, typed: document.querySelectorAll(".tt-char--correct, .tt-char.is-correct, .tt-char--ok").length } : null); }))));
        if (where) lag.push(where);
      }
      await s.page.waitForTimeout(70);
    }
    const tEnd = Date.now();
    const res = await s.page.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden && r.getBoundingClientRect().height > 50 ? performance.now() : false; }, null, { timeout: 20000, polling: "raf" }).then((h) => h.jsonValue()).catch(() => 0);
    const shownWall = Date.now() - tEnd;
    await s.page.waitForTimeout(3500);
    const d = await since(s.page, m);
    const keys = d.events.filter((e) => e.type === "keydown" || e.type === "keypress" || e.type === "input" || e.type === "beforeinput");
    const kd = d.events.filter((e) => e.type === "keydown").map((e) => e.dur);
    await s.page.screenshot({ path: join(OUT, `${tag}-results.png`) }).catch(() => {});
    const state = await s.page.evaluate(() => ({ results: !!document.getElementById("tt-results") && !document.getElementById("tt-results").hidden, wpm: (document.querySelector("#tt-results [data-stat=wpm], #tt-results .results__wpm, #tt-results .stat__value") || {}).textContent || "", scrollY, docH: document.documentElement.scrollHeight }));
    const r = { name: `${tag} a run of ten words (${toType.length} keys), live keyboard ${kb ? "on" : "off"}`, keys: toType.length, resultsShown: !!res, resultsAfterLastKeyMs: shownWall, slowKeydowns: kd.length, keydownP50: pct(kd, 0.5), keydownP98: pct(kd, 0.98), keydownMax: Math.max(0, ...kd), ...sum(d), state };
    results.push(r); console.log(JSON.stringify(r));
    /* Next test from the results card. */
    await action(s, `${tag} next test from the results card (Tab, Enter)`, async () => { await s.page.keyboard.press("Tab"); await s.page.keyboard.press("Enter"); }, "#tt-text .tt-char", `${tag}-next.png`);
    await s.ctx.close();
  }
}
writeFileSync(join(OUT, `interact-${TAG}.json`), JSON.stringify(results, null, 1));
await browser.close();
