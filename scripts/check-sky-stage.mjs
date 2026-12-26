#!/usr/bin/env node
/* The painted stages of Skyline Guard (games/skyline-stage.js) and Star Shooter
   (games/stars-stage.js) keep to the standard of plans/games-art.md. Each game
   is played, in a page of its own, by a scripted typist, from where it is
   fullest: the eighth wave, or the 80th second.

     A. Flashing. Frame by frame at 60 a second, with a long streak, in every
        hour and ship, at four widths and at slow, middle, and fast typing: in
        Classic, with every fourth word let land, in a Sprint, with every word
        typed, and in the picture on the end card. No part of the view flashes
        more than twice in a second, by the one counter (scripts/lib/flash.mjs).
        The picture must be at its fullest, with no finery given up. Star
        Shooter's slow state, one sheet in every second frame, is counted too.
        A stage in layers is read as the browser lays it (lib/stage-picture.mjs).
     B. Speed. 390 px, the processor slowed four times, no graphics chip,
        110 wpm: a key reaches the paint in 40 ms at the median and 100 at the
        slowest twentieth, with 45 frames a second or more. Star Shooter is
        timed twice: slowed as the round begins, when it is in all its layers,
        and slowed before the page loads, when it knows and has one sheet. It times frames, so
        release-check runs this gate with nothing beside it (ALONE). The machine's
        own pace is read before and after each place (scripts/lib/yardstick.mjs):
        poor figures on a machine below the pace the limits were set on are NOT
        JUDGED, which is not a pass, and the gate then ends with 75.
     C. The words on their plates stand 4.5 to 1 or better, typed and untyped,
        in both themes, and nothing is drawn over the word being typed.
     D. An asteroid stands clear of what is behind it, over the bright planet as
        over the dark: its lit side is 3 to 1 or better on the edge round it.

   Usage: npm run sky-stage      (no build needed)
          SWEEP=1 ONLY=A npm run sky-stage     every speed, after a change to a stage
          ONLY=A PICKS=dawn,skiff npm run sky-stage */
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "./lib/gate-browser.mjs";
import { pictureOf } from "./lib/stage-picture.mjs";
import { OWED, judge, rate, say, yardstick } from "./lib/yardstick.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url)), SRC = at("../src/assets/js");
const only = (process.env.ONLY || "ABCD").split(""), wanted = (process.env.PICKS || "").split(",").filter(Boolean);
const PICKS = [...["dusk", "snow", "rain", "dawn"].map((v) => ["skyline", v]), ...["dart", "beetle", "skiff"].map((v) => ["stars", v])].filter(([, v]) => !wanted.length || wanted.includes(v));
let pass = 0, fail = 0, owed = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); ok ? pass++ : fail++; };
const { outputFiles } = await build({
  stdin: { contents: `export { default as skyline } from "${SRC}/games/skyline.js"; export { default as stars } from "${SRC}/games/stars.js"; export { layout } from "${SRC}/games/stars-place.js"; export { counter } from "${at("./lib/flash.mjs")}"; export { mulberry32 } from "${SRC}/util/rng.js";`, resolveDir: at("..") },
  bundle: true, write: false, format: "iife", globalName: "Sky", logLevel: "error", banner: { js: '"use strict";' }, // as the site's modules are
  plugins: [{ name: "og", setup(b) { b.onResolve({ filter: /^\.\.\/og\// }, (a) => ({ path: at("../lib/og/" + a.path.slice(6)) })); } }],
});
const THEMES = { light: "--bg-0:#fff;--fg-0:#111;--fg-2:#3a3a3f", dark: "--bg-0:#111;--fg-0:#ededed;--fg-2:#c8c8cc" };
const browser = await chromium.launch();

async function open(w, h, [id, hour], theme = "light", ctxOpts = {}, seed = 77, mode = "classic", full = true, early = false) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...ctxOpts }), p = await ctx.newPage(), errors = [];
  if (early) await (await ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: rate() });
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  await p.route("http://sky.test/**", (r) => (r.request().url() === "http://sky.test/" ? r.fulfill({ contentType: "text/html", body: `<!doctype html><title>Sky</title><style>:root{${THEMES[theme]};--font-typing:monospace}body{margin:0}#stage{position:relative;width:${w}px;height:${h}px;overflow:hidden}canvas{position:absolute;inset:0;width:100%;height:100%}.gx-place,.gx-place__cut{position:absolute;inset:0}.gx-place__cut{overflow:hidden;contain:strict}.gx-place .gx-place__bit{inset:0 auto auto 0;transform-origin:0 0;will-change:transform}</style><button data-gx-pick="${hour}"></button><div id="stage"></div>` }) : r.fulfill({ status: 404, body: "" })));
  await p.goto("http://sky.test/");
  await p.evaluate(() => { document.querySelector("button").style.display = "none"; });
  await p.addScriptTag({ content: `${outputFiles[0].text};window.pictureOf=${pictureOf};` });
  await p.evaluate(([full, slow]) => { if (slow) window.__ttSlowShow = 4; else if (full) window.__ttFullShow = true; }, [full, mode === "slow"]);
  await p.evaluate(async ({ w, h, id, seed, mode }) => {
    Math.random = Sky.mulberry32(seed);
    const api = { stage: document.getElementById("stage"), width: w, height: h, reduced: false, gameMs: 0, hud() {}, say() {}, sound() {}, soundBus: () => null, lost() {}, streak() {}, nextKey() {}, setBuffer(b) { buf = b; }, end() { window.over = true; } };
    let buf = "", skip = 0; const G = (window.G = await Sky[id].create(api, mode === "slow" ? "classic" : mode)); G.resize(w, h); G.start(); await new Promise((d) => setTimeout(d, 300));
    /* The next key of the word lowest in the sky; `leave`, one word in so many is left to fall. */
    const words = (v) => v.words || v.rocks;
    window.press = (leave = 0) => { const v = G.snapshot(), t = v.target; let c = null; if (buf && t) c = [...t][buf.length]; else { buf = ""; const q = words(v).filter((o) => !(leave && (o.text.charCodeAt(0) + o.text.length) % leave === 0 && (v.cities > 3 || v.lives > 1))).sort((a, b) => b.p - a.p)[0]; if (q && q.p > 0.03) c = [...q.text][0]; } if (!c) return false; const r = G.key(c, buf); buf = r === "ok" ? buf + c : ""; G.afterKey(buf); return true; };
    window.step = (dt, draw = true) => { api.gameMs += dt; G.frame(dt, api.gameMs, draw); };
    for (let i = 0; i < 60000 && !window.over && (mode === "sprint" ? api.gameMs < (id === "skyline" ? 60000 : 25000) : id === "skyline" ? G.snapshot().wave < 8 : api.gameMs < 80000); i++) { step(30, false); if (i % 2) press(); }
    for (let i = 0; i < 90; i++) step(1000 / 60);
  }, { w, h, id, seed, mode });
  return { ctx, p, errors };
}

if (only.includes("A")) {
  console.log("## A. Flashing");
  /* What is calm at one speed or one width may not be at another. A release
     tries three speeds at four widths, and a Sprint at the one that moved it most; SWEEP=1 tries eight, in two rounds each. */
  const SPEEDS = process.env.SWEEP ? [30, 60, 90, 120, 144, 180, 200, 240] : [60, 130, 200], ROUNDS = process.env.SWEEP ? [77, 19] : [77], jobs = [[1440, 806], [1280, 716], [768, 700], [390, 440]].flatMap(([w, h]) => PICKS.flatMap((pick) => ["classic", "sprint", ...(pick[0] === "stars" ? ["slow"] : [])].flatMap((mode) => (mode === "sprint" && !process.env.SWEEP ? [60] : SPEEDS).flatMap((wpm) => ROUNDS.map((seed) => [w, h, pick, wpm, seed, mode]))))), all = new Map();
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift()); ) {
    const [w, h, pick, wpm, seed, mode] = j, { ctx, p, errors } = await open(w, h, pick, "light", {}, seed, mode);
    const r = await p.evaluate(async ({ w, h, id, wpm, leave }) => {
      const z = 5, see = (box, cw, ch) => { const k = Sky.counter(cw, ch, z), x = Object.assign(document.createElement("canvas"), { width: cw, height: ch }).getContext("2d", { willReadFrequently: true }); return { k, look: (f) => { pictureOf(box, x, 1 / z); k.see(x.getImageData(0, 0, cw, ch).data, f / 60); } }; };
      const S = see(document.getElementById("stage"), Math.round(w / z), Math.round(h / z)), a = G.snapshot(), gap = 720 / wpm; let due = 0;
      for (let f = 0; f < 20 * 60 && !window.over; f++) { if (f >= due && press(leave)) due = Math.max(due, f - 1) + gap; step(1000 / 60); S.look(f); if (f % 120 === 0) await new Promise((d) => setTimeout(d)); }
      const b = G.snapshot(), out = { ...S.k.sum(20), broke: b.destroyed - a.destroyed, lost: (b.landed ?? b.missed) - (a.landed ?? a.missed), spare: b.spare || 0 };
      /* The picture on the end card, which moves for nine seconds more. */
      const root = document.createElement("div"); root.innerHTML = "<style>.gx-scene-end{position:fixed;inset:0;height:234px}</style>"; document.body.append(root);
      let now = performance.now(), due1 = null; performance.now = () => now; window.requestAnimationFrame = (f) => { due1 = f; }; G.summary({ title: "Round ended" }); Sky[id].afterEnd({ root });
      const box = root.querySelector(".gx-scene-end"), E = box && box.querySelector("canvas") && see(box, Math.round(box.clientWidth / z), Math.round(box.clientHeight / z)); let n = 0;
      for (; due1 && n < 600; n++) { now += 1000 / 60; const f = due1; due1 = null; f(now); if (E) E.look(n); }
      return { ...out, end: E ? E.k.sum(10) : null, n };
    }, { w, h, id: pick[0], wpm, leave: mode === "sprint" ? 0 : 4 }); // a Sprint sends the next word when one is gone, so there none is left
    const most = Math.max(r.light.most, r.red.most, r.end ? r.end.light.most : 9, r.end ? r.end.red.most : 9), key = `${pick[1]}, ${mode}, ${w} px`, o = all.get(key) || { most: 0, at: [], bad: [] };
    o.most = Math.max(o.most, most); o.at.push(`${wpm} wpm ${r.light.most}, end ${r.end ? r.end.light.most : "none"}`);
    if (errors.length || most > 2 || (mode === "slow" ? r.spare !== 4 && pick[0] === "stars" : r.spare) || r.broke < (mode === "sprint" ? Math.min(8, wpm / 20) : 2) /* Guard sends a word about every two seconds, however fast the typing */ || r.n < 300) o.bad.push(`${wpm} wpm, round ${seed}: ${JSON.stringify(r)} ${errors.join(" ")}`);
    all.set(key, o); await ctx.close();
  } }));
  for (const [key, o] of all) chk(!o.bad.length, `${key}: at most ${o.most} in a second`, o.bad.length ? o.bad.join(" | ") : o.at.sort().join("; "));
}

if (only.includes("B")) {
  console.log("\n## B. Speed");
  const rod = await yardstick(browser); let before = await rod.read();
  for (const [pick, early] of PICKS.flatMap((v) => (v[0] === "stars" ? [[v, false], [v, true]] : [[v, false]]))) {
    const hour = `${pick[1]}${early ? ", slow from the start" : ""}`, { ctx, p, errors } = await open(390, 440, pick, "light", { deviceScaleFactor: 3, isMobile: true, hasTouch: true }, 77, "classic", false, early);
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: rate() });
    const r = await p.evaluate(() => new Promise((done) => {
      const keys = [], gaps = [], t0 = performance.now(); let last = t0, due = t0, run = 0;
      const loop = (now) => { const dt = Math.min(50, now - last); if (run++ && now - t0 > 3000) gaps.push(now - last); last = now; step(Math.max(0, dt)); if (now - t0 < 11000) requestAnimationFrame(loop); else done({ keys: keys.sort((a, b) => a - b), fps: 1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length), spare: G.snapshot().spare }); };
      const type = () => { const t = performance.now(); if (t - t0 > 11000) return; if (press() && t - t0 > 3000) requestAnimationFrame(() => { const m = new MessageChannel(); m.port1.onmessage = () => keys.push(performance.now() - t); m.port2.postMessage(0); }); due += 109; setTimeout(type, Math.max(0, due - performance.now())); };
      requestAnimationFrame(loop); type();
    }));
    const q = (k) => r.keys[Math.min(r.keys.length - 1, Math.floor(r.keys.length * k))];
    await ctx.close(); const after = await rod.read();
    const said = `${hour}: a key reaches the paint in ${q(0.5).toFixed(0)} ms at the median, ${q(0.95).toFixed(0)} at the slowest twentieth; ${r.fps.toFixed(0)} frames a second`, more = `${r.keys.length} keys${r.spare ? `; ${r.spare} of ${pick[0] === "stars" ? 4 : 3} steps given up` : ""} ${errors.join(" ")}`;
    const verdict = errors.length ? "fail" : judge(r.keys.length >= 30 && q(0.5) <= 40 && q(0.95) <= 100 && r.fps >= 45, before, after);
    if (verdict === "not judged") { owed++; console.log(`  NOT JUDGED  ${said}; ${say(before, after)}`); } else chk(verdict === "pass", said, verdict === "pass" ? more : `${more}; ${say(before, after)}`);
    before = after;
  }
  await rod.close();
}

if (only.includes("C")) {
  console.log("\n## C. The words");
  for (const pick of [["skyline", "dawn"], ["stars", "dart"]].filter((v) => PICKS.some(([id]) => id === v[0]))) for (const theme of ["light", "dark"]) {
    const { ctx, p } = await open(1440, 700, pick, theme);
    const r = await p.evaluate(async () => {
      for (let i = 0; i < 600 && !((G.snapshot().words || G.snapshot().rocks).length > 2); i++) step(16);
      const buf = () => G.snapshot().target; press(); press(); for (let i = 0; i < 12; i++) step(16);
      const v = G.snapshot(), k = 2, cv = Object.assign(document.createElement("canvas"), { width: v.width * k, height: v.height * k }), g = cv.getContext("2d"), lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), lum = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]), con = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      pictureOf(document.getElementById("stage"), g, k); return (v.words || v.rocks).filter((o) => o.p > 0.02).map((o) => { const b = o.label, d = g.getImageData((b.x + 5) * k, (b.y + 4) * k, (b.w - 10) * k, (b.h - 8) * k).data, n = d.length / 4, at = new Map(); for (let i = 0; i < d.length; i += 4) { const q = `${d[i]},${d[i + 1]},${d[i + 2]}`; at.set(q, (at.get(q) || 0) + 1); } const top = [...at].sort((a, b) => b[1] - a[1]).slice(0, o.text === buf() ? 4 : 2).map(([q]) => lum(q.split(",").map(Number), 0)); return { text: o.text, held: o.text === v.target, paper: +([...at.values()].sort((a, b) => b - a)[0] / n).toFixed(2), least: +Math.min(...top.slice(1, o.text === v.target ? 3 : 2).map((l) => con(l, top[0]))).toFixed(1) }; });
    });
    chk(r.length >= 2 && r.some((o) => o.held) && r.every((o) => o.least >= 4.5 && o.paper > 0.4), `${pick[0]}, ${theme}: every word 4.5 to 1 or better on a clean plate`, JSON.stringify(r));
    await ctx.close();
  }
}
if (only.includes("D") && PICKS.some(([id]) => id === "stars")) {
  console.log("\n## D. The asteroids");
  const { ctx, p } = await open(1440, 700, ["stars", "dart"]);
  const r = await p.evaluate(async () => {
    const cv = Object.assign(document.createElement("canvas"), { width: 1440, height: 700 }), g = cv.getContext("2d", { willReadFrequently: true }), lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4), lum = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]), L = Sky.layout(1440, 700), out = { planet: [], dark: [] }, seen = new Set(), fresh = new Map();
    for (let i = 0; i < 4000 && (out.planet.length < 5 || out.dark.length < 5); i++) {
      step(40); if (i % 5 === 0) press(); if (i % 6) continue; const v = G.snapshot(), k = 1; pictureOf(document.getElementById("stage"), g, k);
      for (const o of v.rocks) { if (o.p < 0.12 || o.p > 0.6 || o.text === v.target) continue; const place = Math.hypot(o.x - L.x, o.y - L.y) < L.R - o.r * 2 ? "planet" : Math.hypot(o.x - L.x, o.y - L.y) > L.out ? "dark" : null, key = place + o.text; if (place && !(fresh.get(key) >= 2)) { /* it grows as it comes */ fresh.set(key, (fresh.get(key) || 0) + 1); continue; } if (!place || seen.has(key) || out[place].length >= 5) continue; const q = o.r * 1.5, x0 = Math.round((o.x - q) * k), y0 = Math.round((o.y - q) * k), n = Math.round(q * 2 * k); if (x0 < 0 || y0 < 0 || x0 + n > cv.width || y0 + n > cv.height) continue; seen.add(key);
        const d = g.getImageData(x0, y0, n, n).data, body = [], edge = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const b = o.label, X = (x0 + x) / k, Y = (y0 + y) / k; if (X > b.x - 4 && X < b.x + b.w + 4 && Y > b.y - 4 && Y < b.y + b.h + 5) continue; const e = Math.hypot(X - o.x, Y - o.y) / o.r; if (e < 0.7) body.push(lum(d, (y * n + x) * 4)); else if (e > 1.18 && e < 1.3) edge.push(lum(d, (y * n + x) * 4)); }
        body.sort((a, b) => a - b); const lit = body[Math.floor(body.length * 0.85)], round = edge.reduce((a, b) => a + b, 0) / (edge.length || 1); out[place].push(+((Math.max(lit, round) + 0.05) / (Math.min(lit, round) + 0.05)).toFixed(1)); }
    }
    return out;
  });
  for (const [k, name] of [["planet", "over the planet"], ["dark", "over the dark"]]) chk(r[k].length >= 3 && r[k].every((v) => v >= 3), `${name}: 3 to 1 or better`, r[k].join(", "));
  await ctx.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed${owed ? `, ${owed} not judged: run this again on a quicker machine, or later` : ""}`);
process.exit(fail ? 1 : owed ? OWED : 0);
