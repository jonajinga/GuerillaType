/* How often a painted stage flashes while somebody types, on the page itself:
   the place's canvases, and the words' plates over them, are drawn small in
   every frame and counted by scripts/lib/flash.mjs. __ttFullShow holds the
   scene at its fullest, so a slow machine does not make it look calm.
     watch(p)          begin, on a page whose game is up; full(p) comes before it
     type(p, secs, gap, by)  type whatever the game asks for, gap ms between keys,
                       or up to `by` ms more or less, the same each time
     flashes(p)        { light, red, next, from, second, frames, typed }
     fastest(browser, url)  all of it, at 35 ms between keys, 768 px wide
     lateness(browser, url)  how long a key takes to be seen, in a short window
     sharpness(browser, url)  the ratio of each sheet, and what a slow spell does */
import { counter } from "./flash.mjs";
import { rate, yardstick } from "./yardstick.mjs";

export const full = (p) => p.addInitScript(() => { window.__ttFullShow = true; });
export async function watch(p) {
  await p.addScriptTag({ content: "window.counter=" + counter.toString() });
  await p.evaluate(() => {
    const z = 8, st = document.getElementById("gx-stage"), c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }); window.N = 0; window.T = 0; c.width = Math.round(st.clientWidth / z); c.height = Math.round(st.clientHeight / z); window.C = counter(c.width, c.height, z); let t0 = 0;
    const f = (t) => { t0 ||= t; if (document.querySelector(".gx-place")) {
      for (const e of document.querySelector(".gx-place").children) {
        /* A layer of small pictures that the browser moves (word/cutouts.js):
           each where its own transform puts it, in its order, cut to the layer. */
        if (e.classList.contains("gx-place__cut")) { const x = e.offsetLeft, y = e.offsetTop, all = [...e.children].map((c) => ({ c, s: c.style })).filter((o) => !o.s.transform.startsWith("translate(-9999")).sort((a, b) => a.s.zIndex - b.s.zIndex); g.save(); g.beginPath(); g.rect(x / z, y / z, e.offsetWidth / z, e.offsetHeight / z); g.clip(); for (const { c, s } of all) { const m = new DOMMatrix(s.transform); g.setTransform(m.a / z, m.b / z, m.c / z, m.d / z, (x + m.e) / z, (y + m.f) / z); g.globalAlpha = +s.opacity; g.drawImage(c, 0, 0, parseFloat(s.width), parseFloat(s.height)); } g.restore(); continue; }
        const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none" || !e.width) continue; g.globalAlpha = +s.opacity; g.drawImage(e, e.offsetLeft / z, e.offsetTop / z, e.offsetWidth / z, e.offsetHeight / z); } g.globalAlpha = 1; const o = st.getBoundingClientRect();
      for (const e of st.querySelectorAll(".gx-fall,.gx-ciph__paper,.gx-storm__hint kbd")) { const r = e.getBoundingClientRect(); g.globalAlpha = +getComputedStyle(e).opacity; g.fillStyle = getComputedStyle(e).backgroundColor; g.fillRect((r.left - o.left) / z, (r.top - o.top) / z, r.width / z, r.height / z); } g.globalAlpha = 1;
      for (const e of st.querySelectorAll(".gx-ciph__win")) { const r = e.getBoundingClientRect(); g.fillStyle = e.parentElement.classList.contains("gx-ciph__pair") ? "#e8dcbc" : "#271a12"; g.fillRect((r.left - o.left) / z, (r.top - o.top) / z, r.width / z, r.height / z); }
      C.see(g.getImageData(0, 0, c.width, c.height).data, (t - t0) / 1000); N++; window.T = (t - t0) / 1000; } requestAnimationFrame(f); }; requestAnimationFrame(f);
  });
}
export async function type(p, secs, gap, by = 0) {
  let seed = 501; const off = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
  const next = () => { if (__ttGame.state !== "play") return ""; const s = __ttGame.snapshot(), B = s.buffer || ""; if (s.rest !== undefined) return s.rest[0] || ""; const l = (s.words || s.fragments).slice().sort((x, y) => y.p - x.p), m = l.find((o) => (s.target ? o.text === s.target : o.text.startsWith(B))); return m ? m.text[B.length] : ""; };
  for (const end = Date.now() + secs * 1000; Date.now() < end; ) { const ch = await p.evaluate(next); if (ch) await p.keyboard.press(ch === " " ? "Space" : ch).catch(() => p.keyboard.type(ch)); await p.waitForTimeout(gap + by * off()); }
}
export const flashes = (p) => p.evaluate(() => { const r = C.sum(T), s = __ttGame.snapshot(); return { light: r.light.most, red: r.red.most, next: r.light.next, from: r.light.from, second: r.light.at, frames: Math.round(N / T), typed: s.right, spare: s.spare ?? (s.scene || {}).spare }; });
export async function fastest(browser, url, { secs = 12, gap = 35, wide = 768, tall = 1024, dark = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: wide, height: tall }, deviceScaleFactor: 1, serviceWorkers: "block", colorScheme: dark ? "dark" : "light" }), p = await ctx.newPage();
  await full(p); await p.goto(url, { waitUntil: "load" }); await p.waitForFunction(() => window.__ttGame); await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 8000 });
  await watch(p); await type(p, secs, gap); const r = await flashes(p); await ctx.close(); return r;
}
/* How long a key takes to be seen, on a phone slowed four times with its
   keyboard up, which leaves a window 500 px high: { median, slow (its slowest
   twentieth), frame (the median gap between frames), keys }, in ms. A case
   over the limits is run twice more and judged by the middle of each.
   The gaps between keys are uneven, as a hand's are: at an even 110 ms a stage
   that draws in turns fell in step with the keys, and one measure of it was a
   matter of luck. The processor is slowed before the page loads, as a slow
   phone is, or the stage begins as on a quick one. `reads` holds the machine's
   own pace before and after (yardstick.mjs), for judging(). */
export async function lateness(browser, url, { wide = 390, tall = 500, dots = 2, secs = 10, gap = 130, by = 60, runs = 1, dark = false } = {}) {
  const rod = await yardstick(browser), before = await rod.read();
  const one = async () => {
    const ctx = await browser.newContext({ viewport: { width: wide, height: tall }, deviceScaleFactor: dots, isMobile: wide < 600, hasTouch: wide < 600, serviceWorkers: "block", colorScheme: dark ? "dark" : "light" }), p = await ctx.newPage();
    await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: rate() });
    await p.goto(url, { waitUntil: "load" }); await p.waitForFunction(() => window.__ttGame);
    await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 40000 });
    await p.evaluate(() => { window.LATE = []; window.GAP = []; let last = 0; const f = (t) => { if (last) GAP.push(t - last); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); addEventListener("keydown", (e) => { const t = e.timeStamp; requestAnimationFrame(() => { const m = new MessageChannel(); m.port1.onmessage = () => LATE.push(performance.now() - t); m.port2.postMessage(0); }); }, true); });
    await type(p, secs, gap, by);
    const r = await p.evaluate(() => { const q = (a, k) => +a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) * k)].toFixed(1); return { median: q(LATE, 0.5), slow: q(LATE, 0.95), frame: q(GAP, 0.5), keys: LATE.length }; });
    await ctx.close(); return r;
  };
  const all = []; for (let i = 0; i < runs; i++) all.push(await one()); if (!inTime(all[0]) && runs < 3) while (all.length < 3) all.push(await one());
  const mid = (k) => all.map((r) => r[k]).sort((a, b) => a - b)[all.length >> 1]; const after = await rod.read(); await rod.close();
  return Object.defineProperty({ median: mid("median"), slow: mid("slow"), frame: mid("frame"), keys: mid("keys"), runs: all.length }, "reads", { value: [before, after] });
}
/* `most` is the longest middle time, in ms. Catch the Word has 50, three
   frames: it read 25 to 45 over about 30 runs on one machine (December 24, 2026),
   so 40 would fail it by chance. The rest is the same for all. */
export const inTime = (r, most = 40) => r.median <= most && r.slow < 100 && r.frame <= 17.5;

/* How sharp a phone's stage is, at `dots` pixels to the point: the least ratio
   among its still sheets, its one large moving sheet, and the player's own
   gorilla. A sheet that is never shown whole at once (a light that flashes) is
   counted too. Then the same when its frames have been slow for `slow` seconds,
   and when they have been quick again. count: only the countdown is slow. */
export async function sharpness(browser, url, { dots = 3, slow = 14, count = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: dots, isMobile: true, hasTouch: true, serviceWorkers: "block" }), p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort()); await p.goto(url, { waitUntil: "load" }); await p.waitForFunction(() => window.__ttGame);
  await p.evaluate(() => { window.DRAG = 0; const f = () => { const end = performance.now() + window.DRAG; while (performance.now() < end) { /* a slow device */ } requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const read = () => p.evaluate(() => { const s = __ttGame.snapshot(), least = (q) => { const all = [...document.querySelectorAll(q)].filter((c) => c.width > 1 && c.offsetWidth).map((c) => c.width / (parseFloat(c.style.width) || c.offsetWidth)); return all.length ? +Math.min(...all).toFixed(2) : null; }; return { still: least(".gx-place__pic"), own: least('.gx-place__bit[data-is="own"]'), wide: least(".gx-place__live"), spare: s.spare ?? (s.scene || {}).spare }; });
  const settle = async (ms) => { const end = Date.now() + ms; let r; do { await type(p, 1.5, 200); r = await read(); } while (Date.now() < end && r.spare > 0); return r; };
  await p.click("#game-start"); if (count) { await p.waitForTimeout(500); await p.evaluate(() => { window.DRAG = 70; }); }
  await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 20000 }); await p.evaluate(() => { window.DRAG = 0; });
  if (count) { await type(p, 5, 200); const r = await read(); await ctx.close(); return { first: r }; }
  const first = await settle(20000); if (!slow) { await ctx.close(); return { first }; }
  await p.evaluate(() => { window.DRAG = 45; }); let worst = first; for (const end = Date.now() + slow * 1000; Date.now() < end; ) { await type(p, 1, 200); const r = await read(); if (r.spare >= worst.spare) worst = r; }
  await p.evaluate(() => { window.DRAG = 0; }); const after = await settle(24000); await ctx.close(); return { first, worst, after };
}
/* What sharpness() must show, for a place whose far ground is held at `far`:
   a list of [holds, what, the reading]. */
export async function sharpLines(browser, url, { far = 3, wide = false } = {}) {
  const out = [], near = (a, b) => a !== null && a >= b - 0.04, ok = (r, d) => near(r.still, Math.min(d, far)) && near(r.own, d) && (wide ? near(r.wide, 1.5) : r.wide === null);
  for (const d of [2, 3]) {
    const r = await sharpness(browser, url, { dots: d, slow: d === 3 ? 14 : 0 });
    out.push([r.first.spare === 0 && ok(r.first, d), `sharp at ${d} pixels to the point: the still ground, and the gorilla`, r.first]);
    if (d === 3) { out.push([r.worst.spare > 0 && near(r.worst.still, 1.5) && near(r.worst.own, 1.5) && (!wide || near(r.worst.wide, 1.5)), "frames that stay slow lower it to no less than 1.5", r.worst]); out.push([r.after.spare === 0 && ok(r.after, d), "and it comes back when they are quick again", r.after]); }
  }
  const c = (await sharpness(browser, url, { count: true })).first; out.push([ok(c, 3), "a slow countdown does not lower the round", c]); return out;
}
