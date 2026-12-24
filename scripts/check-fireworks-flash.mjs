#!/usr/bin/env node
/* The Fireworks game does not flash (the owner's safety rule, December 23,
   2026). WCAG 2.3.1 allows three flashes in a second over a quarter of any
   part of the view 10 degrees across; this fails at three with less than a
   little room before a fourth, or at more, and says where each show stands,
   two being the aim.

   It plays the game itself (games/fireworks.js) in a page of its own, with
   a scripted typist, one frame for each sixtieth of a second, however long
   the drawing takes and with nothing left out, and counts with scripts/lib/flash.mjs. Each show is
   an act or more of typing, volleys set off, and the finale; Endless goes
   through a rest and into its next place. Nobody types as fast as the
   quickest of these for long, so what a person sees is calmer.

     npm run fireworks-flash
     SHOWS=all npm run fireworks-flash    every size, place and seed
     SHOW="square 1440 900 100 3" npm run fireworks-flash
       (place, width, height of the stage, wpm, seed); TOLD=1 lists what
       went up round the worst second */
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "./lib/gate-browser.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url)), SRC = process.env.SRC || at("../src/assets/js");
const FEW = ["square 390 560 60 1", "harbor 1440 640 120 2", "fair 768 760 90 3", "square 1024 640 120 4", "endless 390 560 100 5", "endless 1440 640 60 6"];
const ALL = ["square", "harbor", "fair", "endless"].flatMap((p) => [[390, 560], [768, 760], [1024, 640], [1440, 640]].flatMap(([w, h]) => [1, 2, 3].map((s) => `${p} ${w} ${h} ${[50, 90, 130][s - 1]} ${s * 11}`)));
const shows = process.env.SHOW ? [process.env.SHOW] : process.env.SHOWS === "all" ? ALL : FEW;
const MOST = 3, ROOM = 0.24, TYPED_S = Number(process.env.TYPED) || 26;
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); ok ? pass++ : fail++; };

const { outputFiles } = await build({ stdin: { contents: `export { default as game } from ${JSON.stringify(SRC + "/games/fireworks.js")}; export { counter } from ${JSON.stringify(at("./lib/flash.mjs"))}; export { mulberry32 } from ${JSON.stringify(SRC + "/util/rng.js")};`, resolveDir: SRC }, bundle: true, format: "iife", globalName: "Fw", write: false, logLevel: "error" });
const browser = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});

const light0 = (o) => `${o.light.from} at ${o.light.at} s`;
async function play(what) {
  const [mode, w, h, wpm, seed] = what.split(" ").map((v, i) => (i ? Number(v) : v));
  const ctx = await browser.newContext({ viewport: { width: w, height: h + 200 } }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  await p.route("http://show.test/**", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><title>Show</title><style>body{margin:0;background:#fff}#stage{position:relative;width:${w}px;height:${h}px;overflow:hidden}.gx-fw__sky{position:absolute;inset:0}</style><div id="stage"></div><div id="line"><div id="gx-typed"></div></div>` }));
  await p.goto("http://show.test/");
  await p.addScriptTag({ content: outputFiles[0].text });
  const out = await p.evaluate(async ({ mode, w, h, wpm, seed, secs }) => {
    window.__ttFullShow = true;
    const $ = (id) => document.getElementById(id), rand = Fw.mulberry32(seed * 7717); let over = false;
    const api = { stage: $("stage"), line: $("line"), width: w, height: h, reduced: false, unit: "wpm", pace: Math.min(130, wpm), rand, hud() {}, say() {}, sound() {}, soundBus: () => null, lost() {}, streak() {}, nextKey() {}, hint() {}, end() { over = true; } };
    const g = await Fw.game.create(api, mode); g.resize(w, h); g.start();
    const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), small = Object.assign(document.createElement("canvas"), { width: cw, height: ch }), x = small.getContext("2d", { willReadFrequently: true }), k = Fw.counter(cw, ch, z);
    const gap = 12 / wpm, endless = mode === "endless"; let t = 0, due = 1, closed = false, n = 0;

    const key = () => {
      const s = g.snapshot(); if (!s.word) return;
      if (s.volley >= (seed % 2 ? 6 : 10)) { g.enter(); return; }
      g.key(s.gap ? " " : s.word[s.at]); g.afterKey();
    };
    const limit = endless ? 84 : 125, from = endless ? 44 : 46;
    while (!over && t < limit) {
      t += 1 / 60; if (t >= due) { key(); due += gap * (0.75 + rand() * 0.5); }
      /* The middle of a show is played and not counted, to save time. */
      const watch = t > from || t < secs / 2;
      g.frame(1000 / 60);
      if (g.snapshot().phase === "close") closed = true;
      if (!watch) continue;
      n++; for (const c of document.querySelectorAll("#stage canvas")) x.drawImage(c, 0, 0, cw, ch);
      k.see(x.getImageData(0, 0, cw, ch).data, t);
      if (n % 120 === 0) await new Promise((r) => setTimeout(r));
    }
    return { told: window.__ttTold, ...k.sum(t), t, closed, spare: g.snapshot().spare };
  }, { mode, w, h, wpm, seed, secs: TYPED_S });
  await ctx.close();
  if (process.env.TOLD) console.log(`  ${what}: worst from ${light0(out)}\n${out.told.filter(([v]) => v > out.light.at - 2 && v < out.light.at + 1).map((v) => "    " + v.join(" ")).join("\n")}`);
  const { light, red } = out, bad = light.most > MOST || (light.most === MOST && light.next >= ROOM) || red.most > MOST;
  chk(!bad && !errors.length && out.spare === 0 && (mode === "endless" || out.closed), `${mode}, ${w} by ${h}, ${wpm} wpm, seed ${seed}: ${light.most} at most in a second`, `at ${light.at} s, ${light.next} of a part goes through one more; red ${red.most}; ${out.t.toFixed(0)} s${errors.length ? "; " + errors[0] : ""}`);
  return light.most;
}

console.log("## The Fireworks game, played");
const left = shows.slice(), worst = [];
await Promise.all(Array.from({ length: Math.min(Number(process.env.JOBS) || 3, left.length) }, async () => { while (left.length) worst.push(await play(left.shift())); }));
console.log(`  ${worst.filter((n) => n <= 2).length} of ${worst.length} shows keep to two or fewer`);
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
