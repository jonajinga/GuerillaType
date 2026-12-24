/* How often a painted stage flashes while somebody types, on the page itself:
   the place's canvases, and the words' plates over them, are drawn small in
   every frame and counted by scripts/lib/flash.mjs. __ttFullShow holds the
   scene at its fullest, so a slow machine does not make it look calm.
     watch(p)          begin, on a page whose game is up; full(p) comes before it
     type(p, secs, gap)  type whatever the game asks for, gap ms between keys
     flashes(p)        { light, red, next, from, second, frames, typed }
     fastest(browser, url)  all of it, at 35 ms between keys, 768 px wide */
import { counter } from "./flash.mjs";

export const full = (p) => p.addInitScript(() => { window.__ttFullShow = true; });
export async function watch(p) {
  await p.addScriptTag({ content: "window.counter=" + counter.toString() });
  await p.evaluate(() => {
    const z = 8, st = document.getElementById("gx-stage"), c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }); window.N = 0; window.T = 0; c.width = Math.round(st.clientWidth / z); c.height = Math.round(st.clientHeight / z); window.C = counter(c.width, c.height, z); let t0 = 0;
    const f = (t) => { t0 ||= t; if (document.querySelector(".gx-place")) {
      for (const e of st.querySelectorAll(".gx-place canvas")) { const s = getComputedStyle(e); if (s.visibility === "hidden") continue; g.globalAlpha = +s.opacity; g.drawImage(e, e.offsetLeft / z, e.offsetTop / z, e.offsetWidth / z, e.offsetHeight / z); } g.globalAlpha = 1; const o = st.getBoundingClientRect();
      for (const e of st.querySelectorAll(".gx-fall,.gx-ciph__paper,.gx-storm__hint kbd")) { const r = e.getBoundingClientRect(); g.globalAlpha = +getComputedStyle(e).opacity; g.fillStyle = getComputedStyle(e).backgroundColor; g.fillRect((r.left - o.left) / z, (r.top - o.top) / z, r.width / z, r.height / z); } g.globalAlpha = 1;
      for (const e of st.querySelectorAll(".gx-ciph__win")) { const r = e.getBoundingClientRect(); g.fillStyle = e.parentElement.classList.contains("gx-ciph__pair") ? "#e8dcbc" : "#271a12"; g.fillRect((r.left - o.left) / z, (r.top - o.top) / z, r.width / z, r.height / z); }
      C.see(g.getImageData(0, 0, c.width, c.height).data, (t - t0) / 1000); N++; window.T = (t - t0) / 1000; } requestAnimationFrame(f); }; requestAnimationFrame(f);
  });
}
export async function type(p, secs, gap) {
  const next = () => { if (__ttGame.state !== "play") return ""; const s = __ttGame.snapshot(), B = s.buffer || ""; if (s.rest !== undefined) return s.rest[0] || ""; const l = (s.words || s.fragments).slice().sort((x, y) => y.p - x.p), m = l.find((o) => (s.target ? o.text === s.target : o.text.startsWith(B))); return m ? m.text[B.length] : ""; };
  for (const end = Date.now() + secs * 1000; Date.now() < end; ) { const ch = await p.evaluate(next); if (ch) await p.keyboard.press(ch === " " ? "Space" : ch).catch(() => p.keyboard.type(ch)); await p.waitForTimeout(gap); }
}
export const flashes = (p) => p.evaluate(() => { const r = C.sum(T), s = __ttGame.snapshot(); return { light: r.light.most, red: r.red.most, next: r.light.next, from: r.light.from, second: r.light.at, frames: Math.round(N / T), typed: s.right, spare: s.spare ?? (s.scene || {}).spare }; });
export async function fastest(browser, url, { secs = 12, gap = 35, wide = 768, tall = 1024, dark = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: wide, height: tall }, deviceScaleFactor: 1, serviceWorkers: "block", colorScheme: dark ? "dark" : "light" }), p = await ctx.newPage();
  await full(p); await p.goto(url, { waitUntil: "load" }); await p.waitForFunction(() => window.__ttGame); await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 8000 });
  await watch(p); await type(p, secs, gap); const r = await flashes(p); await ctx.close(); return r;
}
