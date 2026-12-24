#!/usr/bin/env node
/* Boss Battle does not flash (plans/games-art.md: nothing flashes more than
   twice in a second). It plays the game itself (games/boss.js) with a
   scripted typist, one frame for each sixtieth of a second, however long the
   drawing takes, and counts with scripts/lib/flash.mjs. All five bosses are
   met in each round, by three typists:

     strong    guards, counters, and wins
     hasty     100 wpm, every 23rd key wrong
     struck    answers no wind-up, so every strike lands; its hearts are
               filled again, so that it too sees all five

     npm run boss-flash
     SHOW="struck 390 560 50 2 slow" npm run boss-flash
       (typist, width, height of the stage, wpm, seed, and one boss alone) */
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { build } from "esbuild";
import { chromium } from "./lib/gate-browser.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url)), SRC = process.env.SRC || at("../src/assets/js"), MOST = 2, OG = at("../lib/og/"); // the build puts lib/og beside the scripts
const shows = process.env.SHOW ? [process.env.SHOW] : ["strong 390 560 70 1", "strong 1440 640 90 2", "hasty 390 340 100 3", "hasty 1440 640 100 4", "struck 390 560 50 5", "struck 1440 640 60 6"];
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); ok ? pass++ : fail++; };
const { outputFiles } = await build({ stdin: { contents: `export { default as game } from ${JSON.stringify(SRC + "/games/boss.js")}; export { counter } from ${JSON.stringify(at("./lib/flash.mjs"))}; export { mulberry32 } from ${JSON.stringify(SRC + "/util/rng.js")};`, resolveDir: SRC }, plugins: [{ name: "og", setup(b) { b.onResolve({ filter: /\/og\/[a-z-]+\.js$/ }, (a) => ({ path: OG + a.path.split("/").pop() })); } }], bundle: true, format: "iife", globalName: "Bb", write: false, logLevel: "error" });
const css = readFileSync(at("../src/assets/css/partials/pages/game-boss.css"), "utf8"), words = readFileSync(at("../src/data/words/en-1k.json"), "utf8");
const browser = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});

async function play(what) {
  const [who, w, h, wpm, seed, only] = what.split(" ").map((v, i) => (i && i < 5 ? Number(v) : v));
  const ctx = await browser.newContext({ viewport: { width: w, height: h + 200 } }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  await p.route("http://show.test/**", (r) => (/\.json/.test(r.request().url()) ? r.fulfill({ contentType: "application/json", body: words }) : r.fulfill({ contentType: "text/html", body: `<!doctype html><title>Boss</title><style>${css} body{margin:0} #gx-stage{position:relative;width:${w}px;height:${h}px;overflow:hidden}</style><div class="gx"><div class="gx-arena"><div id="gx-stage"></div><div id="gx-line"><div id="gx-typed"></div></div></div></div>` })));
  await p.goto("http://show.test/");
  await p.addScriptTag({ content: outputFiles[0].text });
  const out = await p.evaluate(async ({ who, w, h, wpm, seed, only }) => {
    const $ = (id) => document.getElementById(id), rand = Bb.mulberry32(seed * 7717), rest = () => new Promise((r) => setTimeout(r)); let over = false;
    /* The same seed gives the same round, spray and all. */
    window.__ttFullShow = true;
    Math.random = Bb.mulberry32(seed + 99);
    const api = { stage: $("gx-stage"), line: $("gx-line"), width: w, height: h, reduced: false, unit: "wpm", pace: Math.min(130, wpm), weight: 1, rand, hud() {}, say() {}, sound() {}, soundBus: () => null, lost() {}, streak() {}, nextKey() {}, hint() {}, end() { over = true; } };
    const g = await Bb.game.create(api, "battle"), s = g.battle.s; g.start();
    const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), small = Object.assign(document.createElement("canvas"), { width: cw, height: ch }), x = small.getContext("2d", { willReadFrequently: true }), k = Bb.counter(cw, ch, z), gap = 12 / wpm, met = new Set(), lairs = new Set();
    /* Each point is the mean of the pixels it stands for, not one of them. */
    x.imageSmoothingQuality = "high";
    let t = 0, due = 1, n = 0, keys = 0, was = "", bit = 0; const log = [];
    while (!over && t < 240) {
      t += 1 / 60; n++;
      if (who === "struck") s.hearts = 3;
      const id = g.battle.boss().id, now = `${id} ${s.phase}${s.wind ? " winds up" : ""}${s.stagger > 0 ? " dazed" : ""}, ${s.strikes} strikes, ${s.counters} counters, health ${Math.round(s.hp)}, ${s.bite > (bit || 0) || !s.bite ? "" : "bites, "}${s.word}`; bit = s.bite; if (now !== was) log.push([t, (was = now)]);
      /* The others are passed by with a word each. */
      if (only && id !== only && s.phase === "fight") { if (id === "dead") break; s.hp = Math.min(s.hp, 0.01); }
      if (t >= due) {
        due += gap * (0.75 + rand() * 0.5);
        if (s.phase === "fight" && s.word) {
          const guard = who !== "struck" && s.wind && s.guard && (s.target === "guard" || (!s.typed && s.word.length > 4)), want = guard ? [...s.guard][s.guarded] : [...s.word][s.typed];
          /* The one who is struck stands and waits while it winds up. */
          if (!(who === "struck" && s.wind)) { const bad = who === "hasty" && ++keys % 23 === 0; if (g.key(bad ? "#" : want) === "bad") g.paintLine(null, true); else g.afterKey(); }
        }
      }
      const change = s.phase; g.frame(1000 / 60, 0, true);
      const a = g.snapshot(); met.add(a.bossId); if (a.art) lairs.add(a.art.lair);
      /* A lair is painted, and its players made ready, in their own time. */
      if (s.phase !== change || (s.phase === "arrive" && n % 20 === 0)) { await rest(); await rest(); }
      if (only && id !== only) continue;
      x.globalAlpha = 1; x.fillStyle = "#0c0f1a"; x.fillRect(0, 0, cw, ch);
      for (const el of document.querySelectorAll(".gx-boss__lair > div")) { x.globalAlpha = Number(getComputedStyle(el).opacity); for (const c of el.querySelectorAll("canvas")) x.drawImage(c, 0, 0, cw, ch); }
      k.see(x.getImageData(0, 0, cw, ch).data, t);
      if (n % 60 === 0) await rest();
    }
    const sum = k.sum(t); return { ...sum, then: log.filter(([a]) => a > sum.light.at - 0.5 && a < sum.light.at + 1).map(([a, b]) => `${a.toFixed(2)} ${b}`), t, over, met: met.size, lairs: lairs.size, tier: g.snapshot().art ? g.snapshot().art.tier : -1 };
  }, { who, w, h, wpm, seed, only });
  await ctx.close();
  const { light, red } = out, five = only || (out.over && out.met === 5 && out.lairs === 5);
  chk(out.tier === 0 && light.most <= MOST && red.most <= MOST && !errors.length && five, `${who}, ${w} by ${h}, ${wpm} wpm: ${light.most} at most in a second, before all five`, `at ${light.at} s, ${light.from}, ${light.next} of a part goes through one more; red ${red.most}; picture step ${out.tier}; ${out.met} met in ${out.lairs} lairs, ${out.t.toFixed(0)} s${errors.length ? "; " + errors[0] : ""}`);
  if (light.most > MOST) for (const l of out.then) console.log(`        ${l}`);
}
console.log("## Boss Battle, played");
const left = shows.slice();
await Promise.all(Array.from({ length: Math.min(Number(process.env.JOBS) || 3, left.length) }, async () => { while (left.length) await play(left.shift()); }));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
