#!/usr/bin/env node
/* The Fireworks game does not flash (the owner's safety rule, December 23,
   2026). WCAG 2.3.1 allows three flashes in a second over a quarter of any
   part of the view 10 degrees across; this allows two, so that a machine that
   draws unevenly stays within three. A third may not come near either: no
   more than NEAR of any part goes through three, where a quarter would be one.

   It plays the game itself (games/fireworks.js) in a page of its own, with
   a scripted typist, one frame for each sixtieth of a second, however long
   the drawing takes and with nothing left out, and counts with scripts/lib/flash.mjs. Each show is
   an act or more of typing, volleys set off, and the finale; Endless goes
   through a rest and into its next place. Nobody types as fast as the
   quickest of these for long, so what a person sees is calmer.

     npm run fireworks-flash
     npm run fireworks-pieces             each of the shells by itself
     SHOWS=all npm run fireworks-flash    every size, place and seed
     SHOW="square 1440 900 100 3" npm run fireworks-flash
       (place, width, height of the stage, wpm, seed); TOLD=1 lists what
       went up round the worst second, and TOLD=6 from six seconds before
     A sixth word, slow, plays it as the slowest device sees it: the shells in
     every second frame, half their sparks, and the ground five times a second.
     Or calm, plays it as a person who asked for less motion sees
     it: a still picture for each word, that fades. A last word, again,
     counts the show played back on the end card, in 18 seconds. */
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "./lib/gate-browser.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url)), SRC = process.env.SRC || at("../src/assets/js");
/* The hardest of the many that were played: quick hands on a middling stage. */
const FEW = ["square 390 560 60 1", "harbor 1440 640 120 2", "fair 768 760 130 33", "square 768 760 220 22", "endless 768 760 130 12", "moon 768 760 130 7", "village 768 760 300 33", "arches 768 760 300 33", "jupiter 1024 640 130 33", "square 1024 640 220 11 calm", "square 1024 640 300 33 again", "harbor 768 760 300 33 slow"];
const ALL = ["square", "rooftops", "castle", "harbor", "lanterns", "bend", "fair", "village", "moon", "mars", "arches", "reef", "polar", "storm", "jupiter", "rings", "volcano", "terraces", "jungle", "neptune", "comet", "nebula", "endless"].flatMap((p) => [[390, 560], [768, 760], [1024, 640], [1440, 640]].flatMap(([w, h]) => [1, 2, 3, 4, 5].map((s) => `${p} ${w} ${h} ${[50, 90, 130, 220, 300][s - 1]} ${s * 11}`)));
const shows = process.env.SHOW ? [process.env.SHOW] : process.env.SHOWS === "all" ? ALL : FEW;
const MOST = 2, NEAR = 0.2, TYPED_S = Number(process.env.TYPED) || 26;
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); ok ? pass++ : fail++; };

const { outputFiles } = await build({ stdin: { contents: `export { default as game } from ${JSON.stringify(SRC + "/games/fireworks.js")}; export { counter } from ${JSON.stringify(at("./lib/flash.mjs"))}; export { createShow } from ${JSON.stringify(SRC + "/games/fireworks-show.js")}; export { SHELLS } from ${JSON.stringify(SRC + "/games/fireworks-shells.js")}; export { default as square } from ${JSON.stringify(SRC + "/games/scenery/places/square.js")}; export { mulberry32 } from ${JSON.stringify(SRC + "/util/rng.js")};`, resolveDir: SRC }, bundle: true, format: "iife", globalName: "Fw", write: false, logLevel: "error" });
const browser = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});

const light0 = (o) => `${o.light.from} at ${o.light.at} s`;
async function play(what) {
  const [mode, w, h, wpm, seed] = what.split(" ").map((v, i) => (i ? Number(v) : v)), calm = / calm/.test(what), again = / again/.test(what), slow = / slow/.test(what);
  const ctx = await browser.newContext({ viewport: { width: w, height: h + 200 }, reducedMotion: calm ? "reduce" : "no-preference" }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  await p.route("http://show.test/**", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><title>Show</title><style>body{margin:0;background:#fff}#stage{position:relative;width:${w}px;height:${h}px;overflow:hidden}.gx-fw__sky{position:absolute;inset:0}</style><div id="stage"></div><div id="line"><div id="gx-typed"></div></div>` }));
  await p.goto("http://show.test/");
  await p.addScriptTag({ content: outputFiles[0].text });
  const out = await p.evaluate(async ({ mode, w, h, wpm, seed, secs, calm, again, slow }) => {
    window.__ttFullShow = slow ? "slow" : true;
    /* The same show every time: the page's own chance is from the seed too. */
    Math.random = Fw.mulberry32(seed * 101 + 9);
    const $ = (id) => document.getElementById(id), rand = Fw.mulberry32(seed * 7717); let over = false;
    const api = { place: mode === "endless" ? "square" : mode, stage: $("stage"), line: $("line"), width: w, height: h, reduced: calm, unit: "wpm", pace: Math.min(130, wpm), rand, hud() {}, say() {}, sound() {}, soundBus: () => null, score: { chord: () => null }, lost() {}, streak() {}, nextKey() {}, hint() {}, end() { over = true; } };
    const frames = []; window.requestAnimationFrame = (f) => frames.push(f);
    const g = await Fw.game.create(api, mode === "endless" ? "endless" : "show"); g.resize(w, h);
    const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), small = Object.assign(document.createElement("canvas"), { width: cw, height: ch }), x = small.getContext("2d", { willReadFrequently: true });
    /* A count for each stretch that is watched, or the first frame after the
       middle would be held against the last one before it. */
    const counts = []; let watched = false;
    /* A still picture leaves by the page's own timer and a fade in CSS. Both
       go by the show's clock here, and not by how fast this machine draws. */
    const waits = new Map(), seen = new WeakMap(); let ids = 1e6;
    const real = window.setTimeout.bind(window), stop = window.clearTimeout.bind(window);
    if (calm) { window.setTimeout = (f, ms = 0) => { waits.set(++ids, { f, at: t + ms / 1000 }); return ids; }; window.clearTimeout = (id) => { if (!waits.delete(id)) stop(id); }; }
    const shown = (c) => { const to = c.style.opacity === "" ? 1 : Number(c.style.opacity), fades = /opacity/.test(c.style.transition), was = seen.get(c) ?? to, v = calm && fades ? was + Math.sign(to - was) * Math.min(Math.abs(to - was), 1 / 60 / 0.8) : to; seen.set(c, v); return v; };
    const gap = 12 / wpm, endless = mode === "endless"; let t = 0, due = 1, closed = false, n = 0, before = 0, last = 0, firstAt = -1, late = 0, latest = 0;

    const key = () => {
      const s = g.snapshot(); if (!s.word) return;
      if (s.volley >= (seed % 2 ? 6 : 10)) { g.enter(); return; }
      g.key(s.gap ? " " : s.word[s.at]); g.afterKey();
    };
    /* The place is alive behind the count down, for three seconds. */
    counts.push(Fw.counter(cw, ch, z));
    for (; t < 3; ) {
      t += 1 / 60; for (const f of frames.splice(0)) f(t * 1000);
      if (again) continue;
      for (const c of document.querySelectorAll("#stage canvas")) if (c.style.visibility !== "hidden") x.drawImage(c, 0, 0, cw, ch);
      counts[0].see(x.getImageData(0, 0, cw, ch).data, t);
    }
    t = 0; counts.length = again ? 0 : 1; frames.length = 0; g.start();
    const limit = endless ? 84 : 125, from = endless ? 44 : 46;
    while (!over && t < limit) {
      t += 1 / 60; if (t >= due) { key(); due += gap * (0.75 + rand() * 0.5); }
      /* The middle of a show is played and not counted, to save time. */
      const watch = !again && (calm || t > from || t < secs / 2);
      for (const [id, v] of waits) if (v.at <= t) { waits.delete(id); v.f(); }
      g.frame(1000 / 60);
      const s = g.snapshot(); if (s.phase === "close") closed = true;
      /* Endless is left in the middle of a line, so a picture may be on its
         way then; a show has to end with none. */
      if (calm) {
        const { put, waiting } = s.pictures; if (put !== last) late = 0; if (!closed) before = put; last = put;
        if (s.stills && firstAt < 0) firstAt = put ? 0 : 1;
        late = waiting ? late + 1 / 60 : 0; if (late > latest) latest = late;
      }
      if (!watch) { watched = false; continue; }
      if (!watched) { watched = true; counts.push(Fw.counter(cw, ch, z)); }
      n++; for (const c of document.querySelectorAll("#stage canvas")) if (c.style.visibility !== "hidden") { x.globalAlpha = calm ? shown(c) : 1; x.drawImage(c, 0, 0, cw, ch); } x.globalAlpha = 1;
      counts.at(-1).see(x.getImageData(0, 0, cw, ch).data, t);
      if (n % 120 === 0) await new Promise((r) => real(r));
    }
    /* The show again, on the end card at the card's own size: its frames are
       asked for by hand, a sixtieth of a second apart. */
    if (again) {
      g.summary({}); const root = Object.assign(document.createElement("div"), { style: `width:${Math.min(512, w - 32)}px` }); document.body.append(root);
      Fw.game.afterEnd({ root });
      const sky = root.querySelector("[data-fw-sky]"); sky.style.cssText = "position:relative;height:min(46vh,20rem)"; root.querySelector("[data-fw-replay]").click();
      for (let i = 0; i < 200 && !frames.length; i++) await new Promise((r) => real(r, 20));
      const zero = performance.now(), W = Math.round(sky.clientWidth / z), H = Math.round(sky.clientHeight / z), kept = Object.assign(document.createElement("canvas"), { width: W, height: H }), y = kept.getContext("2d", { willReadFrequently: true });
      counts.push(Fw.counter(W, H, z)); t = 0;
      while (frames.length) {
        t += 1 / 60; for (const [id, v] of waits) if (v.at <= t) { waits.delete(id); v.f(); }
        for (const f of frames.splice(0)) f(zero + t * 1000);
        for (const c of sky.querySelectorAll("canvas")) { y.globalAlpha = calm ? shown(c) : 1; y.drawImage(c, 0, 0, W, H); } y.globalAlpha = 1;
        counts[0].see(y.getImageData(0, 0, W, H).data, t); if (++n % 120 === 0) await new Promise((r) => real(r));
      }
    }
    const sums = counts.map((k) => k.sum(t)), worst = (f) => sums.map((v) => v[f]).sort((a, b) => b.most - a.most || b.next - a.next)[0];
    return { told: window.__ttTold, light: worst("light"), red: worst("red"), t, closed, spare: g.snapshot().spare, latest, stands: !calm || (firstAt === 0 && latest < 0.75 && (endless || (late === 0 && last > before))) };
  }, { mode, w, h, wpm, seed, secs: TYPED_S, calm, again, slow });
  await ctx.close();
  if (process.env.TOLD) console.log(`  ${what}: worst from ${light0(out)}\n${out.told.filter(([v]) => v > out.light.at - 2 && v < out.light.at + 1).map((v) => "    " + v.join(" ")).join("\n")}`);
  const { light, red } = out, bad = light.most > MOST || red.most > MOST || Math.max(light.third, red.third) > NEAR;
  chk(!bad && !errors.length && out.stands && out.spare === (slow ? 3 : 0) && (mode === "endless" || out.closed), `${mode}, ${w} by ${h}, ${wpm} wpm, seed ${seed}${calm ? ", less motion" : ""}${again ? ", played again" : ""}${slow ? ", on a slow device" : ""}: ${light.most} at most in a second`, `at ${light.at} s, ${light.next} of a part goes through one more, ${light.third} through three; red ${red.most}; ${out.t.toFixed(0)} s${calm ? `; the longest wait for a picture ${out.latest.toFixed(2)} s${out.stands ? ", and the first and the finale's came" : ", or one never came"}` : ""}${errors.length ? "; " + errors[0] : ""}`);
}

/* Every shell and ground piece by itself: one flash at most, as it opens
   and goes. */
async function alone() {
  console.log("## Each piece alone");
  const pages = await Promise.all((process.env.SHOWS === "all" ? [[390, 560], [1024, 640]] : [[1024, 640]]).flatMap(([w, h]) => [0, 1, 2].map(async (odd) => {
    const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
    await p.setContent(`<!doctype html><title>Pieces</title><style>body{margin:0}#s{position:relative;width:${w}px;height:${h}px}</style><div id="s"></div>`); await p.addScriptTag({ content: outputFiles[0].text });
    return p.evaluate(async ([w, h, odd]) => {
      window.__ttFullShow = true; const out = [], z = 5, cw = Math.round(w / z), ch = Math.round(h / z), small = Object.assign(document.createElement("canvas"), { width: cw, height: ch }), x = small.getContext("2d", { willReadFrequently: true });
      const show = Fw.createShow(document.getElementById("s"), { place: Fw.square }); show.resize(w, h);
      for (const [i, s] of Fw.SHELLS.entries()) {
        if (i % 3 !== odd) continue;
        show.clear(); for (let f = 0; f < 40; f++) show.step(1 / 60, f % 10 === 0);
        const k = Fw.counter(cw, ch, z); show.tell("throw", { id: s.id, x: 0.5, y: 0.34, size: 1, seed: 5 + i, colors: [i % 11, 4, (i + 3) % 11], letter: "g", word: "lantern", lead: 0.4 });
        for (let f = 0; f < 240; f++) { show.step(1 / 60); for (const c of document.querySelectorAll("#s canvas")) if (c.style.visibility !== "hidden") x.drawImage(c, 0, 0, cw, ch); k.see(x.getImageData(0, 0, cw, ch).data, f / 60); }
        const v = k.sum(4); out.push([s.id, v.light.most, v.light.next, v.red.most]);
        await new Promise((r) => setTimeout(r));
      }
      return out;
    }, [w, h, odd]);
  })));
  const all = pages.flat(), bad = all.filter((v) => v[1] > 1 || v[3] > 1);
  chk(!bad.length && all.length >= 77, "none of them flashes more than once in a second by itself", bad.map((v) => v.join(" ")).join("; "));
}
if (process.env.ALONE) { await alone(); await browser.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

console.log("## The Fireworks game, played");
const left = shows.slice();
await Promise.all(Array.from({ length: Math.min(Number(process.env.JOBS) || 3, left.length) }, async () => { while (left.length) await play(left.shift()); }));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
