#!/usr/bin/env node
/* The painted stage of Skyline Guard (games/skyline-stage.js) keeps to the
   standard of plans/games-art.md. The game itself is played, in a page of its
   own, by a scripted typist, from its eighth wave on, where the sky is fullest.

     A. Flashing. Frame by frame at 60 a second, at 150 wpm with a long streak
        and every fourth word let land, in every hour, at 390 and 1440 px: no
        part of the view flashes more than twice in a second, by the one
        counter (scripts/lib/flash.mjs). A round's chances are its seed's.
     B. Speed. 390 px, the processor slowed four times, no graphics chip,
        110 wpm: a key reaches the paint in 40 ms at the median and 100 at the
        slowest twentieth, with 45 frames a second or more. It times frames, so
        release-check runs this gate with nothing beside it (ALONE).
     C. The words on their plates stand 4.5 to 1 or better, typed and untyped,
        in both themes, and nothing is drawn over the word being typed.

   Usage: npm run sky-stage      (no build needed)
          ONLY=A HOURS=dawn npm run sky-stage */
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "./lib/gate-browser.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url)), SRC = at("../src/assets/js");
const only = (process.env.ONLY || "ABC").split(""), hours = (process.env.HOURS || "dusk,snow,rain,dawn").split(",");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); ok ? pass++ : fail++; };
const { outputFiles } = await build({
  stdin: { contents: `export { default as game } from "${SRC}/games/skyline.js"; export { counter } from "${at("./lib/flash.mjs")}"; export { mulberry32 } from "${SRC}/util/rng.js";`, resolveDir: at("..") },
  bundle: true, write: false, format: "iife", globalName: "Sky", logLevel: "error",
  plugins: [{ name: "og", setup(b) { b.onResolve({ filter: /^\.\.\/og\// }, (a) => ({ path: at("../lib/og/" + a.path.slice(6)) })); } }],
});
const THEMES = { light: "--bg-0:#fff;--fg-0:#111;--fg-2:#3a3a3f", dark: "--bg-0:#111;--fg-0:#ededed;--fg-2:#c8c8cc" };
const browser = await chromium.launch();

async function open(w, h, hour, theme = "light", ctxOpts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...ctxOpts }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  await p.route("http://sky.test/**", (r) => (r.request().url() === "http://sky.test/" ? r.fulfill({ contentType: "text/html", body: `<!doctype html><title>Sky</title><style>:root{${THEMES[theme]};--font-typing:monospace}body{margin:0}#stage{position:relative;width:${w}px;height:${h}px;overflow:hidden}canvas{position:absolute;inset:0;width:100%;height:100%}</style><button data-gx-pick="${hour}"></button><div id="stage"></div>` }) : r.fulfill({ status: 404, body: "" })));
  await p.goto("http://sky.test/");
  await p.evaluate(() => { document.querySelector("button").style.display = "none"; });
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.evaluate(async ({ w, h }) => {
    let s = 77; Math.random = Sky.mulberry32(s);
    const api = { stage: document.getElementById("stage"), width: w, height: h, reduced: false, gameMs: 0, hud() {}, say() {}, sound() {}, soundBus: () => null, lost() {}, streak() {}, nextKey() {}, setBuffer(b) { buf = b; }, end() { window.over = true; } };
    let buf = "", skip = 0; const G = (window.G = await Sky.game.create(api, "classic")); G.resize(w, h); G.start(); await new Promise((d) => setTimeout(d, 300));
    /* The next key of the word lowest in the sky; `leave`, one word in so many is left to fall. */
    window.press = (leave = 0) => { const v = G.snapshot(), t = v.target; let c = null; if (buf && t) c = [...t][buf.length]; else { buf = ""; const q = v.words.filter((o) => !(leave && (o.text.charCodeAt(0) + o.text.length) % leave === 0 && v.cities > 3)).sort((a, b) => b.p - a.p)[0]; if (q && q.p > 0.03) c = [...q.text][0]; } if (!c) return false; const r = G.key(c, buf); buf = r === "ok" ? buf + c : ""; G.afterKey(buf); return true; };
    window.step = (dt, draw = true) => { api.gameMs += dt; G.frame(dt, api.gameMs, draw); };
    for (let i = 0; i < 60000 && G.snapshot().wave < 8; i++) { step(30, false); if (i % 2) press(); }
    for (let i = 0; i < 90; i++) step(1000 / 60);
  }, { w, h });
  return { ctx, p, errors };
}

if (only.includes("A")) {
  console.log("## A. Flashing");
  const jobs = [[1440, 700], [390, 440]].flatMap(([w, h]) => hours.map((hour) => [w, h, hour]));
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift()); ) {
    const [w, h, hour] = j, { ctx, p, errors } = await open(w, h, hour);
    const r = await p.evaluate(async ({ w, h }) => {
      const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), k = Sky.counter(cw, ch, z), x = Object.assign(document.createElement("canvas"), { width: cw, height: ch }).getContext("2d", { willReadFrequently: true }), cv = document.querySelector("#stage canvas"), a = G.snapshot(); let due = 0;
      for (let f = 0; f < 20 * 60; f++) { if (f >= due && press(4)) due = f + 5; step(1000 / 60); x.drawImage(cv, 0, 0, cw, ch); k.see(x.getImageData(0, 0, cw, ch).data, f / 60); if (f % 120 === 0) await new Promise((d) => setTimeout(d)); }
      const b = G.snapshot(); return { ...k.sum(20), wave: a.wave, broke: b.destroyed - a.destroyed, lost: b.lost - a.lost, over: !!window.over };
    }, { w, h });
    chk(!errors.length && r.light.most <= 2 && r.red.most <= 2 && r.broke >= 8 && r.lost >= 1, `${hour}, ${w} px: at most ${r.light.most} in a second`, `at ${r.light.at} s; ${r.light.next} of a part goes through one more; red ${r.red.most}; from wave ${r.wave}, ${r.broke} words broken, ${r.lost} towers lost ${errors.join(" ")}`);
    await ctx.close();
  } }));
}

if (only.includes("B")) {
  console.log("\n## B. Speed");
  for (const hour of hours) {
    const { ctx, p, errors } = await open(390, 440, hour, "light", { deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const r = await p.evaluate(() => new Promise((done) => {
      const keys = [], gaps = [], t0 = performance.now(); let last = t0, due = t0, run = 0;
      const loop = (now) => { const dt = Math.min(50, now - last); if (run++ && now - t0 > 3000) gaps.push(now - last); last = now; step(Math.max(0, dt)); if (now - t0 < 11000) requestAnimationFrame(loop); else done({ keys: keys.sort((a, b) => a - b), fps: 1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length), spare: G.snapshot().spare }); };
      const type = () => { const t = performance.now(); if (t - t0 > 11000) return; if (press() && t - t0 > 3000) requestAnimationFrame(() => { const m = new MessageChannel(); m.port1.onmessage = () => keys.push(performance.now() - t); m.port2.postMessage(0); }); due += 109; setTimeout(type, Math.max(0, due - performance.now())); };
      requestAnimationFrame(loop); type();
    }));
    const q = (k) => r.keys[Math.min(r.keys.length - 1, Math.floor(r.keys.length * k))];
    chk(!errors.length && r.keys.length >= 30 && q(0.5) <= 40 && q(0.95) <= 100 && r.fps >= 45, `${hour}: a key reaches the paint in ${q(0.5).toFixed(0)} ms at the median, ${q(0.95).toFixed(0)} at the slowest twentieth; ${r.fps.toFixed(0)} frames a second`, `${r.keys.length} keys; ${r.spare} of 3 steps of finery given up ${errors.join(" ")}`);
    await ctx.close();
  }
}

if (only.includes("C")) {
  console.log("\n## C. The words");
  for (const theme of ["light", "dark"]) {
    const { ctx, p } = await open(1440, 700, "dawn", theme);
    const r = await p.evaluate(async () => {
      for (let i = 0; i < 600 && !(G.snapshot().words.length > 2); i++) step(16);
      const buf = () => G.snapshot().target; press(); press(); for (let i = 0; i < 12; i++) step(16);
      const v = G.snapshot(), cv = document.querySelector("#stage canvas"), k = cv.width / v.width, g = cv.getContext("2d"), lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), lum = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]), con = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      return v.words.filter((o) => o.p > 0.02).map((o) => { const b = o.label, d = g.getImageData((b.x + 5) * k, (b.y + 4) * k, (b.w - 10) * k, (b.h - 8) * k).data, n = d.length / 4, at = new Map(); for (let i = 0; i < d.length; i += 4) { const q = `${d[i]},${d[i + 1]},${d[i + 2]}`; at.set(q, (at.get(q) || 0) + 1); } const top = [...at].sort((a, b) => b[1] - a[1]).slice(0, o.text === buf() ? 4 : 2).map(([q]) => lum(q.split(",").map(Number), 0)); return { text: o.text, held: o.text === v.target, paper: +([...at.values()].sort((a, b) => b - a)[0] / n).toFixed(2), least: +Math.min(...top.slice(1, o.text === v.target ? 3 : 2).map((l) => con(l, top[0]))).toFixed(1) }; });
    });
    chk(r.length >= 2 && r.some((o) => o.held) && r.every((o) => o.least >= 4.5 && o.paper > 0.4), `${theme}: every word 4.5 to 1 or better on a clean plate`, JSON.stringify(r));
    await ctx.close();
  }
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
