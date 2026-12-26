#!/usr/bin/env node
/* Boss Battle, Boss raid, and Tug of War do not flash (plans/games-art.md: nothing flashes more than
   twice in a second). It plays the game itself (games/boss.js) with a
   scripted typist, one frame for each sixtieth of a second, however long the
   drawing takes, and counts with scripts/lib/flash.mjs. All five bosses are
   met in each round, by three typists:

     strong    guards, counters, and wins
     hasty     100 wpm, every 23rd key wrong
     struck    answers no wind-up, so every strike lands; its hearts are
               filled again, so that it too sees all five

   A raid (raid, or raid-struck for one who guards nothing) is played as Play
   together plays it, by together/raid.js in a room in this browser, with
   seats the game plays, on the same clock as the frames. Tug of War (tug) is
   played so too, three a side, or four (tug4); its place is the seed's.

     npm run boss-flash
     SHOW="struck 390 560 50 2 slow" npm run boss-flash
       (typist, width, height of the stage, wpm, seed, and one boss alone;
        slow: before the typist holds what a slow device draws)
     MAP=file.png with a SHOW draws its worst second: six moments, and on the
       first the points that went through three or more */
import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import { chromium } from "./lib/gate-browser.mjs";
import { counter as plain } from "./lib/flash.mjs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url)), SRC = process.env.SRC || at("../src/assets/js"), MOST = 2, OG = at("../lib/og/"); // the build puts lib/og beside the scripts
const shows = process.env.SHOW ? [process.env.SHOW] : ["strong 390 560 70 1", "strong 1440 640 90 2", "hasty 390 340 100 3", "hasty 1440 640 100 4", "struck 390 560 50 5", "struck 1440 640 60 6", "raid 390 340 60 7", "raid 1440 560 90 8", "raid 1440 560 130 11", "raid-struck 1440 560 50 9", "tug 390 300 60 3", "tug 1440 560 130 1", "tug 1440 560 90 2", "tug4 1440 560 130 3", "slow:strong 390 560 70 1", "slow:strong 1440 640 130 2", "slow:hasty 390 340 100 3", "slow:struck 390 560 50 5", "slow:raid 390 340 60 7", "slow:raid 1440 560 130 11", "slow:raid-struck 1440 560 50 9", "slow:tug 390 300 60 3", "slow:tug 1440 560 130 1", "slow:tug4 1440 560 130 3"];
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); ok ? pass++ : fail++; };
const { outputFiles } = await build({ stdin: { contents: `export { default as game } from ${JSON.stringify(SRC + "/games/boss.js")}; export { default as raid } from ${JSON.stringify(SRC + "/together/raid.js")}; export { default as tug } from ${JSON.stringify(SRC + "/together/tug.js")}; export { localRoom } from ${JSON.stringify(SRC + "/together/local-room.js")}; export { counter } from ${JSON.stringify(at("./lib/flash.mjs"))}; export { mulberry32 } from ${JSON.stringify(SRC + "/util/rng.js")};`, resolveDir: SRC }, plugins: [{ name: "og", setup(b) { b.onResolve({ filter: /\/og\/[a-z-]+\.js$/ }, (a) => ({ path: OG + a.path.split("/").pop() })); } }], bundle: true, banner: { js: '"use strict";' }, format: "iife", globalName: "Bb", write: false, logLevel: "error" });
const css = readFileSync(at("../src/assets/css/partials/pages/game-boss.css"), "utf8"), words = readFileSync(at("../src/data/words/en-1k.json"), "utf8");
const browser = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});

async function play(what) {
  const slow = what.startsWith("slow:"), [who, w, h, wpm, seed, only] = what.replace("slow:", "").split(" ").map((v, i) => (i && i < 5 ? Number(v) : v));
  const ctx = await browser.newContext({ viewport: { width: w, height: h + 200 } }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  await p.route("http://show.test/**", (r) => (/\.json/.test(r.request().url()) ? r.fulfill({ contentType: "application/json", body: words }) : r.fulfill({ contentType: "text/html", body: `<!doctype html><title>Boss</title><style>${css} body{margin:0} #gx-stage{position:relative;width:${w}px;height:${h}px;overflow:hidden}</style><div class="gx"><div class="gx-arena"><div id="gx-stage"></div><div id="gx-line"><div id="gx-typed"></div></div></div></div>` })));
  await p.goto("http://show.test/");
  await p.addScriptTag({ content: outputFiles[0].text });
  if (process.env.MAP) await p.evaluate((src) => { window.__counter = new Function(`return (${src})`)(); }, plain.toString().replace("sum(secs) {", "map(at) { return L.times.map((l) => l.filter((t) => t >= at && t < at + 1).length >> 1); }, sum(secs) {"));
  const out = await p.evaluate(async ({ who, w, h, wpm, seed, only, slow }) => {
    const $ = (id) => document.getElementById(id), rand = Bb.mulberry32(seed * 7717), later = window.setTimeout.bind(window), rest = () => new Promise((r) => later(r)), tug = who.startsWith("tug"), side = Number(who[3]) || 3, party = tug || who.startsWith("raid"); let over = false;
    /* The same seed gives the same round, spray and all. */
    if (slow) window.__ttSlowShow = 4; else window.__ttFullShow = true;
    Math.random = Bb.mulberry32(seed + 99);
    const api = { stage: $("gx-stage"), line: $("gx-line"), width: w, height: h, reduced: false, unit: "wpm", pace: Math.min(130, wpm), weight: 1, rand, hud() {}, say() {}, sound() {}, soundBus: () => null, lost() {}, streak() {}, nextKey() {}, hint() {}, end() { over = true; } };
    let clock = 0, due2 = [], live = null, room = null;
    if (party) { performance.now = () => clock; window.setTimeout = (f, ms = 0) => { due2.push([clock + Math.max(1, ms), f]); return due2.length; }; room = Bb.localRoom({ game: tug ? "tug" : "raid", size: tug ? side : 4, pace: api.pace, seed: seed * (tug ? 1 : 101) }); live = await Bb[tug ? "tug" : "raid"].start({ api, size: tug ? side : 4, room, who: String, say() {}, seatArt: (n) => ({ pic: null, mark: n, game: true }) }); }
    const g = live ? live.round : await Bb.game.create(api, "battle"), s = tug ? { phase: "pull" } : g.battle.s; g.resize(w, h); g.start(); if (room) room.begin(live.hear);
    const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), small = Object.assign(document.createElement("canvas"), { width: cw, height: ch }), x = small.getContext("2d", { willReadFrequently: true }), k = (window.__counter || Bb.counter)(cw, ch, z), gap = 12 / wpm, met = new Set(), lairs = new Set();
    /* Each point is the mean of the pixels it stands for, not one of them. */
    x.imageSmoothingQuality = "high";
    let t = 0, due = 1, n = 0, keys = 0, was = "", bit = 0; const log = [], shots = new Map();
    while (!over && t < (party ? 480 : 240)) {
      t += 1 / 60; n++;
      if (party) { clock = t * 1000; for (const q of due2.filter((x) => x[0] <= clock)) { due2.splice(due2.indexOf(q), 1); q[1](); } }
      if (who === "struck") s.hearts = 3;
      if (tug) { const q = live.snapshot(), now = `pull ${q.pull}, heave ${q.h}`; if (now !== was) log.push([t, (was = now)]); }
      const id = tug ? "" : g.battle.boss().id, now = tug ? was : `${id} ${s.phase}${s.wind ? " winds up" : ""}${s.stagger > 0 ? " dazed" : ""}, ${s.strikes} strikes, ${s.counters} counters, health ${Math.round(s.hp)}, ${s.bite > (bit || 0) || !s.bite ? "" : "bites, "}${s.word}`; bit = s.bite; if (now !== was) log.push([t, (was = now)]);
      /* The others are passed by with a word each. */
      if (only && id !== only && s.phase === "fight") { if (id === "dead") break; s.hp = Math.min(s.hp, 0.01); }
      if (t >= due) {
        due += gap * (0.75 + rand() * 0.5);
        if (tug) { const q = live.snapshot(); if (q.pair) { const long = q.mine ? q.mine === 2 : q.pair[1].length * gap * 1200 < q.left; if (g.key([...q.pair[long ? 1 : 0]][q.typed]) === "bad") g.paintLine(null, true); else g.afterKey(); } }
        else if (s.phase === "fight" && s.word && s.hearts > 0) {
          const guard = !who.endsWith("struck") && s.wind && s.guard && (s.target === "guard" || (!s.typed && s.word.length > 4)), want = guard ? [...s.guard][s.guarded] : [...s.word][s.typed];
          /* The one who is struck stands and waits while it winds up. */
          if (!(who.endsWith("struck") && s.wind)) { const bad = who === "hasty" && ++keys % 23 === 0; if (g.key(bad ? "#" : want) === "bad") g.paintLine(null, true); else g.afterKey(); }
        }
      }
      const change = s.phase; g.frame(1000 / 60, 0, true);
      const a = tug ? live.snapshot() : g.snapshot(); met.add(tug ? "tug" : a.bossId); if (a.art) lairs.add(tug ? a.art.place : a.art.lair);
      /* A lair is painted, and its players made ready, in their own time. */
      if (s.phase !== change || (s.phase === "arrive" && n % 20 === 0)) { await rest(); await rest(); }
      if (only && id !== only) continue;
      x.globalAlpha = 1; x.fillStyle = "#0c0f1a"; x.fillRect(0, 0, cw, ch);
      for (const el of document.querySelectorAll(tug ? ".gx-boss__lair" : ".gx-boss__lair > div")) {
        /* Each layer where it stands, in its order: a sheet, or a box of small
           pictures that the browser moves (games/word/cutouts.js). */
        const whole = Number(getComputedStyle(el).opacity), num = (v, or) => (/px$/.test(v) ? parseFloat(v) : or);
        for (const c of [...el.children].sort((a, b) => (Number(a.style.zIndex) || 0) - (Number(b.style.zIndex) || 0))) {
          if (c.tagName === "CANVAS") { if (c.style.visibility === "hidden" || !c.width) continue; x.globalAlpha = whole * (c.style.opacity === "" ? 1 : Number(c.style.opacity)); x.drawImage(c, num(c.style.left, 0) / z, num(c.style.top, 0) / z, num(c.style.width, w) / z, num(c.style.height, h) / z); continue; }
          for (const q of [...c.children].filter((q) => !q.style.transform.startsWith("translate(-9999") && q.style.display !== "none").sort((a, b) => a.style.zIndex - b.style.zIndex)) { const m = new DOMMatrix(q.style.transform); x.setTransform(m.a / z, m.b / z, m.c / z, m.d / z, m.e / z, m.f / z); x.globalAlpha = whole * Number(q.style.opacity); x.drawImage(q, 0, 0, parseFloat(q.style.width), parseFloat(q.style.height)); } x.setTransform(1, 0, 0, 1, 0, 0);
        }
        x.globalAlpha = 1;
      }
      const d = x.getImageData(0, 0, cw, ch); if (window.__counter && n % 6 === 0) shots.set(Math.round(t * 10), d);
      k.see(d.data, t);
      if (n % 60 === 0) await rest();
    }
    const sum = k.sum(t); let url = "";
    if (window.__counter) { const c = Object.assign(document.createElement("canvas"), { width: cw * 3, height: ch * 2 }), o = c.getContext("2d"); for (let i = 0; i < 6; i++) { const q = shots.get(Math.round((sum.light.at + i * 0.2) * 10)); if (q) o.putImageData(q, (i % 3) * cw, (i > 2) * ch); } k.map(sum.light.at).forEach((v, i) => { if (v > 2) { o.fillStyle = v > 3 ? "#f0f" : "#ff0"; o.fillRect(i % cw, Math.floor(i / cw), 1, 1); } }); url = c.toDataURL(); }
    return { ...sum, url, then: log.filter(([a]) => a > sum.light.at - 0.5 && a < sum.light.at + 1).map(([a, b]) => `${a.toFixed(2)} ${b}`), t, over, met: met.size, lairs: lairs.size, tier: ((tug ? live : g).snapshot().art || { tier: -1 }).tier };
  }, { who, w, h, wpm, seed, only, slow });
  if (out.url) writeFileSync(process.env.MAP, Buffer.from(out.url.split(",")[1], "base64"));
  await ctx.close();
  const { light, red } = out, five = only || (/^(raid|tug)/.test(who) ? out.over && out.met === out.lairs : out.over && out.met === 5 && out.lairs === 5);
  chk((slow ? out.tier === 4 : out.tier === 0) && light.most <= MOST && red.most <= MOST && !errors.length && five, `${slow ? "slow state: " : ""}${who}, ${w} by ${h}, ${wpm} wpm: ${light.most} at most in a second, ${who.startsWith("tug") ? "to its end" : `before ${who.startsWith("raid") ? out.met : "all five"}`}`, `at ${light.at} s, ${light.from}, ${light.next} of a part goes through one more; red ${red.most}; picture step ${out.tier}; ${out.met} met in ${out.lairs} lairs, ${out.t.toFixed(0)} s${errors.length ? "; " + errors[0] : ""}`);
  if (light.most > MOST) for (const l of out.then) console.log(`        ${l}`);
}
console.log("## Boss Battle, played");
const left = shows.slice();
await Promise.all(Array.from({ length: Math.min(Number(process.env.JOBS) || 3, left.length) }, async () => { while (left.length) await play(left.shift()); }));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
