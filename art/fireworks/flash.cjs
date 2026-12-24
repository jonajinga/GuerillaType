/* Flashes of the whole picture, by the rule of WCAG 2.3.1: a flash is a pair of opposed changes in relative
   luminance of a tenth or more, the darker under 0.8, or of saturated red. Every frame at 60 a second, drawn
   small (each point an average), and in every 341 by 256 px part the most pairs that a quarter of it had
   within any one second, whether or not at the same moment, which is stricter than the rule.
   So the figure is the rule's own: how many times in a second a quarter of a part flashes, each point counted
   where it is. "largest share by pairs" says how near the next number is.
     node art/fireworks/flash.cjs <the built page> <width> <height> finale|harbor|endless [seed]
   Exits 1 at more than three. */
const { chromium } = require("playwright");
const [W, H, what, seed] = [Number(process.argv[3]), Number(process.argv[4]), process.argv[5], Number(process.argv[6] || 1)];
(async () => { const b = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {}); const p = await b.newPage({ viewport: { width: W, height: H } }); p.on("pageerror", (e) => console.log(String(e.stack).slice(0, 300)));
 await p.addInitScript((seed) => { let a = seed * 7919; Math.random = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; window.__fwHold = window.__ttFullShow = true; }, seed);
 await p.goto("file://" + require("path").resolve(process.argv[2]));
 const r = await p.evaluate(async ({ what, only, secsIn }) => {
  document.getElementById("sky").style.height = innerHeight + "px"; __fw.stage.resize(document.getElementById("sky").clientWidth, innerHeight);
  const place = what === "finale" ? "square" : what; __fw.place(place); await new Promise((v) => setTimeout(v, 2200)); if (document.querySelectorAll("#sky canvas").length !== 3) throw new Error("something lies over the stage"); if (what === "endless" ) __fw.stage.crowd(90);
  const words = "The baker sets out nine quiet lanterns while everybody on the bridge looks up at once and grandmother remembers every small firework by name because jazz bands play beside the great fountain until midnight".split(" ");
  const st = __fw.stage, { w, h } = st.size, z = 5, cw = Math.round(w / z), ch = Math.round(h / z), c = document.createElement("canvas"); c.width = cw; c.height = ch; const x = c.getContext("2d", { willReadFrequently: true });
  const n = cw * ch, lin = Float32Array.from({ length: 256 }, (_, v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  /* each point: the last turn's value, the way it was going, and the times of its changes */
  const track = () => ({ ext: new Float32Array(n).fill(-1), dir: new Int8Array(n), times: Array.from({ length: n }, () => [])}), L = track(), R = track();
  const see = (T, i, v, step, t, ok) => { const e = T.ext[i]; if (e < 0) { T.ext[i] = v; return; } const d = v - e; if (T.dir[i] >= 0 && v > e || T.dir[i] <= 0 && v < e) { if (T.dir[i] !== 0) { T.ext[i] = v; return; } } if (Math.abs(d) >= step && ok(Math.min(v, e))) { const way = d > 0 ? 1 : -1; if (way !== T.dir[i]) { T.times[i].push(t); T.dir[i] = way; } T.ext[i] = v; } };
  const secs = secsIn || 24, F = secs * 60; let sent = 0; if (what !== "endless") { for (const v of words.slice(0, 14)) __fw.word(v, 0); for (let f = 0; f < 240; f++) __fw.stage.step(1 / 60); __fw.finale(); }
  for (let f = 0; f < F; f++) { if (what === "endless" && f % 19 === 0) __fw.word(words[sent++ % words.length], sent);   // a word each 0.32 s: 150 wpm and more
    __fw.stage.step(1 / 60); for (const [q, v] of [...document.querySelectorAll("#sky canvas")].entries()) if (!only || only.includes(String(q))) { if (only && !only.includes("0") && String(q) === only[0]) { x.fillStyle = "#0c1220"; x.fillRect(0, 0, cw, ch); } x.drawImage(v, 0, 0, cw, ch); }
    const d = x.getImageData(0, 0, cw, ch).data, t = f / 60;
    for (let i = 0; i < n; i++) { const r = lin[d[i * 4]], g = lin[d[i * 4 + 1]], bl = lin[d[i * 4 + 2]]; see(L, i, 0.2126 * r + 0.7152 * g + 0.0722 * bl, 0.1, t, (lo) => lo < 0.8); const sum = r + g + bl; see(R, i, sum > 0.02 && r / sum >= 0.8 ? Math.max(0, r - g - bl) * 320 : 0, 20, t, () => true); } }
  const bw = Math.min(cw, Math.round(341 / z)), bh = Math.min(ch, Math.round(256 / z)), out = {};
  for (const [name, T] of [["light", L], ["red", R]]) { let place = null; const shares = {}; let top = 0, share = 0, when = 0, most = 0;
    for (let s = 0; s + 1 <= secs; s += 0.25) { const pairs = new Uint8Array(n); for (let i = 0; i < n; i++) { let k = 0; for (const t of T.times[i]) if (t >= s && t < s + 1) k++; pairs[i] = k >> 1; if (pairs[i] > most) most = pairs[i]; }
      for (let q = 1; q <= 6; q++) { const sat = new Uint32Array((cw + 1) * (ch + 1)); for (let y = 0; y < ch; y++) { let row = 0; for (let xx = 0; xx < cw; xx++) { row += pairs[y * cw + xx] >= q ? 1 : 0; sat[(y + 1) * (cw + 1) + xx + 1] = sat[y * (cw + 1) + xx + 1] + row; } }
        let best = 0, spot = null; for (let y = 0; y + bh <= ch; y += 4) for (let xx = 0; xx + bw <= cw; xx += 4) { const a = (cw + 1); const v = sat[(y + bh) * a + xx + bw] - sat[y * a + xx + bw] - sat[(y + bh) * a + xx] + sat[y * a + xx]; if (v > best) { best = v; spot = [xx * z, y * z]; } }
        const sh = best / (bw * bh); if (sh >= 0.25 && q > top) { top = q; when = s; place = spot; } if (q > 1) shares[q] = Math.max(shares[q] || 0, +sh.toFixed(2)); if (q === 1) share = Math.max(share, sh); } }
    out[name] = {  "most pairs over a quarter of a part": top, at: when, from: place, "largest share by pairs": shares, "largest share with one pair or more": +share.toFixed(3), "most pairs at one point": most }; }
  return out; }, { what, only: process.env.ONLY || "", secsIn: Number(process.env.SECS) || 0 });
 console.log(`${W}x${H} ${what} seed ${seed}`, JSON.stringify(r)); await b.close(); if (Object.values(r).some((v) => v["most pairs over a quarter of a part"] > 3)) process.exit(1); })();
