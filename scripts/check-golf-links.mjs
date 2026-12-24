#!/usr/bin/env node
/* Typing Golf's nine holes (games/course/links.js; plans/games-art.md): what
   the picture must hold, beside the rules that check-typing-golf.mjs keeps.

     A. Nothing flashes more than twice in a second, by the one counter
        (scripts/lib/flash.mjs), each hole typed at 100 wpm and struck, with
        no stroke over par on one screen and three on the other.
     B. A key reaches its paint in 40 ms at the median, and in under 100 at the
        slowest twentieth, on a phone's page slowed four times; the median
        frame is a 60 fps frame. A case over its limit is run twice more and judged by the middle one.
     C. The hole's words are as large as they were before there was a
        picture, 18 px on a phone and 26 on a computer, and the whole of the
        longest text shows, also with a phone's keyboard up.
     D. The course loads when a round starts, and not before.
     E. With less motion the ball is at once where it falls.

   Usage: BASE_URL=http://127.0.0.1:8765 npm run golf-links
   A sweep of the flashing alone, after a change to the scene:
     SWEEP=768x1024,1440x900 WPM=20,75,100,180 npm run golf-links   (DARK=1 for the dark theme) */
import { chromium } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const browser = await chromium.launch();
async function open({ width = 390, height = 844, dark = false, calm = false, mode = "short", phone = width < 700 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, colorScheme: dark ? "dark" : "light", reducedMotion: calm ? "reduce" : "no-preference", serviceWorkers: "block" }), p = await ctx.newPage(), errors = [], asked = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200))); p.on("request", (r) => asked.push(r.url()));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  await p.goto(`${B}/practice/typing-golf/?mode=${mode}`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame);
  return { ctx, p, errors, asked };
}
const go = async (p) => { await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 15000 }); };
const PLAIN = { " ": "Space", "\u2019": "'", "\u2018": "'", "\u201c": '"', "\u201d": '"' };
const next = (p) => p.evaluate(() => { const s = window.__ttGame.snapshot(); return { k: s.text && s.text[s.pos], between: s.between, state: window.__ttGame.state }; });

console.log("\nC, D. the words, and when the course loads");
await Promise.all([[390, 844, "short", 18], [390, 430, "long", 18], [320, 568, "long", 18], [1280, 800, "long", 26], [844, 390, "short", 18]].map(async ([width, height, mode, size]) => {
  const { ctx, p, errors, asked } = await open({ width, height, mode, phone: width < 900 }); await p.waitForTimeout(400);
  const early = asked.some((u) => /\/games\/course\//.test(u)); await go(p); await p.waitForTimeout(300);
  const s = await p.evaluate(() => {
    const t = document.querySelector(".gx-golf__text"), stage = document.getElementById("gx-stage"), all = [...t.childNodes], long = window.__ttGame.snapshot().holes.slice().sort((a, b) => b.length - a.length)[0];
    t.textContent = long; const a = t.getBoundingClientRect(), b = stage.getBoundingClientRect(), whole = a.top >= b.top - 1 && a.bottom <= b.bottom + 1 && t.scrollWidth <= t.clientWidth + 1; t.replaceChildren(...all);
    return { size: parseFloat(getComputedStyle(t).fontSize), whole, bare: stage.hasAttribute("data-bare"), scene: document.querySelector(".gx-golf__scene").offsetHeight, side: document.documentElement.scrollWidth <= innerWidth };
  });
  chk(!early && asked.some((u) => /\/games\/course\/links\.js/.test(u)), `${width} by ${height}: the course is asked for after Start, not before`);
  chk(s.size >= size - 0.1 && s.whole && s.side && (s.bare ? s.scene === 0 : s.scene >= 84), `${width} by ${height}, ${mode}: the words at ${size} px or more, and the longest text whole`, JSON.stringify(s));
  chk(!errors.length, `${width} by ${height}: no page error`, errors.join(" | ")); await ctx.close();
}));

console.log("\nA. flashing");
const flash = async (view, over, holes, wpm = 100) => {
  const { ctx, p, errors } = await open(view); await go(p);
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const all = await p.evaluate(async ({ src, over, holes, wpm }) => {
    const make = new Function(`return (${src})`)(), { createLinks } = await import("/assets/js/games/course/links.js"), { ownFigure } = await import("/assets/js/games/own-figure.js"), at = document.querySelector(".gx-golf__scene"), w = at.clientWidth, h = at.clientHeight, box = document.createElement("div"); box.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;visibility:hidden`; document.body.append(box);
    const links = createLinks(box, { own: { id: "gate", who: "gorilla", figureOf: await ownFigure() } }), N = 34, out = []; links.resize(w, h, 1);
    for (const i of holes) {
      links.hole(i, N); links.step(1 / 60); links.whole(1); await new Promise((r) => setTimeout(r, 200));
      const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), c = document.createElement("canvas"); c.width = cw; c.height = ch; const x = c.getContext("2d", { willReadFrequently: true }), n = make(cw, ch, z); let was = 0, hit = 0, f = 0;
      for (; f < 60 * 30 && hit < 80; f++) { const t = f / 60, pos = Math.min(N, Math.floor((t * wpm * 5) / 60)); if (pos > was) { was = pos; links.key(pos, 12 / wpm, pos % 6 === 0); if (over && pos % 11 === 0) { links.wrong(pos); links.back(pos, Math.floor(pos / 11)); } if (pos === N) links.strike(over); } if (was >= N) hit++; links.step(1 / 60); x.drawImage(links.whole(1), 0, 0, cw, ch); n.see(x.getImageData(0, 0, cw, ch).data, t); }
      const s = n.sum(f / 60); out.push([i + 1, s.light.most, s.red.most, s.light.next]);
    }
    return out;
  }, { src: counter.toString(), over, holes, wpm });
  for (const [i, light, red, next] of all) chk(light <= 2 && red <= 2, `hole ${i}, ${view.width} px, ${over} over par, ${wpm} wpm: at most two flashes in a second`, `light ${light}, red ${red}; room ${light < 2 ? "ample" : next}`);
  chk(!errors.length, `${view.width} px: no page error`, errors.join(" | ")); await ctx.close();
};
const SWEEP = (process.env.SWEEP || "").split(",").filter(Boolean).map((q) => q.split("x").map(Number));
if (SWEEP.length) {
  const jobs = SWEEP.flatMap(([width, height]) => (process.env.WPM || "100").split(",").flatMap((wpm) => [0, 1, 2, 3].map((over) => [{ width, height, dark: !!process.env.DARK }, over, [0, 1, 2, 3, 4, 5, 6, 7, 8], Number(wpm)])));
  await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) await flash(...j); }));
  await browser.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
}
await Promise.all([[0, 1, 2, 3, 4], [5, 6, 7, 8]].flatMap((h) => [flash({ width: 390, height: 844, dark: true }, 0, h), flash({ width: 1280, height: 800 }, 3, h)]));

console.log("\nB. a key and its paint");
const speed = async (mode) => {
  const { ctx, p } = await open({ mode }); await go(p); const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await p.evaluate(() => { window.__late = []; window.__gap = []; addEventListener("keydown", (e) => { const at = e.timeStamp; requestAnimationFrame(() => { const m = new MessageChannel(); m.port1.onmessage = () => window.__late.push(performance.now() - at); m.port2.postMessage(0); }); }, true); let l = 0; const f = (t) => { if (l) window.__gap.push(t - l); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  let due = Date.now(); for (let i = 0; i < 90; i++) { const s = await next(p); if (s.state !== "play") break; if (!s.between && s.k) { if (i % 21 === 20) { await p.keyboard.press("#"); await p.keyboard.press("Backspace"); } else await p.keyboard.press(PLAIN[s.k] || s.k); } due += 133; await p.waitForTimeout(Math.max(1, due - Date.now())); }
  const r = await p.evaluate(() => { const q = (a, k) => a.slice().sort((x, y) => x - y)[Math.floor((a.length - 1) * k)]; return { median: q(window.__late, 0.5), slow: q(window.__late, 0.95), frame: q(window.__gap, 0.5) }; }); await ctx.close(); return r;
};
for (const mode of ["short", "long"]) {
  const runs = [await speed(mode)]; const good = (r) => r.median <= 40 && r.slow < 100 && r.frame <= 17.5; if (!good(runs[0])) runs.push(await speed(mode), await speed(mode));
  const mid = (k) => runs.map((r) => r[k]).sort((a, b) => a - b)[runs.length >> 1], r = { median: mid("median"), slow: mid("slow"), frame: mid("frame") };
  chk(good(r), `${mode}: a key reaches its paint in time`, `median ${r.median.toFixed(1)}, slowest twentieth ${r.slow.toFixed(1)}, frame ${r.frame.toFixed(1)} ms; ${runs.length} run${runs.length > 1 ? "s" : ""}`);
}

console.log("\nE. less motion");
{
  const { ctx, p, errors } = await open({ calm: true }); await go(p);
  const s = await p.evaluate(async () => { const { createLinks } = await import("/assets/js/games/course/links.js"), { ownFigure } = await import("/assets/js/games/own-figure.js"), box = document.createElement("div"); box.style.cssText = "position:fixed;left:0;top:0;width:390px;height:400px"; document.body.append(box); const l = createLinks(box, { own: { id: "calm", who: "gorilla", figureOf: await ownFigure() }, reduced: true }); l.resize(390, 400, 1); l.hole(0, 4); for (let i = 1; i < 5; i++) { l.key(i, 0.1, false); l.step(1 / 60); } l.strike(0); for (let i = 0; i < 3; i++) l.step(1 / 60); return { flown: l.state.flown, rest: !!l.state.rest }; });
  chk(s.flown === 1 && s.rest && !errors.length, "three frames after the last key the ball lies where it fell", JSON.stringify(s) + errors.join(" ")); await ctx.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
