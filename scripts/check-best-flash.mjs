#!/usr/bin/env node
/* check-best-flash: no show for a new best (fx/best-show.js) flashes more
   than three times in a second (WCAG 2.3.1), counted by the one counter both
   fireworks have (scripts/lib/flash.mjs).

     A. Every step, at six sizes, on a dark ground and a light one, frame by
        frame at 60 a second. The greater shows on a dark ground, which come
        nearest, have more seeds. The rule is broken when four flashes in
        one second cover a quarter of a ten-degree part of the view; the
        gate stops at a fifth, since each show has a seed of its own.
     B. One step at each size on the real results card, where the figure, the
        room for writing, and the clearing round the words are the page's own.

   SEEDS=8 gives every step, size and ground that many seeds (some minutes);
   run it so after any change to the shells. FULL=1 prints every row.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-best-flash.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";
import { STEPS } from "../src/assets/js/fx/best-show.js";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("0 passed, 0 failed   (needs BASE_URL)"); process.exit(0); }
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); };
const SIZES = [[390, 844], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const GROUNDS = { dark: [27, 27, 27], light: [244, 244, 243] };
const SEEDS = Number(process.env.SEEDS) || 0, MOST = 3, NEXT = 0.2;
const say = { leap: "+8.05", round: "100", place: "1st" };
const count = counter.toString();
const safe = (r) => r.light.most <= MOST && (r.light.most < MOST || r.light.next <= NEXT) && r.red.most <= MOST && (r.red.most < MOST || r.red.next <= NEXT);
const words = (r) => `${r.at}: ${r.light.most}, and ${r.light.next} of a part at one more`;
const worst = (rows) => rows.sort((a, b) => b.light.most - a.light.most || b.light.next - a.light.next);

const browser = await chromium.launch();

console.log("\nA. every step, size and ground");
{
  const jobs = [];
  for (const [w, h] of SIZES) for (const step of STEPS) for (const ground of ["dark", "light"]) {
    const n = SEEDS || (ground === "dark" && ["top", "round", "place"].includes(step) ? 2 : 1);
    for (let s = 1; s <= n; s++) jobs.push({ w, h, step, ground, seed: s * 101 + w });
  }
  const all = jobs.length, rows = [];
  await Promise.all([0, 1, 2, 3].map(async () => {
    const p = await browser.newPage({ serviceWorkers: "block" });
    await p.goto(B + "/404.html", { waitUntil: "load" });
    let j;
    while ((j = jobs.shift())) {
      const r = await p.evaluate(async ({ w, h, step, ground, seed, say, count }) => {
        const A = await import("/assets/js/fx/best-show.js"), K = await import("/assets/js/fx/shell-sky.js");
        const wide = w >= 900, fig = { x: w / 2, y: wide ? 253 : 152 };
        const room = wide ? { x: w / 2 + 242, y: 176, w: Math.min(270, w / 2 - 260), h: 170 } : { x: 14, y: 595, w: w - 28, h: 163 };
        const plan = A.planShow(step, { w, h, fig, room, say, seed });
        const canvas = document.createElement("canvas"), sky = K.createShellSky(canvas, { ground }), edge = [];
        for (let i = 0; i < 150; i++) edge.push([fig.x + ((i % 25) / 25 - 0.5) * (wide ? 350 : 260), fig.y + (Math.floor(i / 25) / 5 - 0.5) * 70]);
        sky.resize(w, h); sky.load(plan, edge);
        const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), c = (0, eval)(`(${count})`)(cw, ch, z);
        const small = document.createElement("canvas"); small.width = cw; small.height = ch;
        const x = small.getContext("2d", { willReadFrequently: true });
        for (let f = 0; f <= plan.lasts * 60; f++) { sky.draw(f / 60); x.fillStyle = `rgb(${ground})`; x.fillRect(0, 0, cw, ch); x.drawImage(canvas, 0, 0, cw, ch); c.see(x.getImageData(0, 0, cw, ch).data, f / 60); }
        return c.sum(plan.lasts);
      }, { ...j, ground: GROUNDS[j.ground], say: say[j.step] || "", count });
      rows.push({ at: `${j.w} ${j.ground} ${j.step} seed ${j.seed}`, ...j, ...r });
    }
    await p.close();
  }));
  worst(rows);
  if (process.env.FULL) for (const [w] of SIZES) for (const g of ["dark", "light"]) console.log(`    ${w} ${g}  ` + STEPS.map((s) => { const r = rows.find((v) => v.w === w && v.ground === g && v.step === s); return `${s} ${r.light.most}+${r.light.next}`; }).join("  "));
  const bad = rows.filter((r) => !safe(r));
  chk(rows.length === all && rows[0].light.most > 0 && !bad.length, `${all} shows: none flashes more than three times in a second, nor nearly`, (bad.length ? bad : rows).slice(0, 3).map(words).join("; "));
}

console.log("\nB. on the real card");
{
  const list = SIZES.map(([w, h], i) => ({ w, h, theme: "dark", step: ["round", "place", "place", "top", "place", "place"][i] })), rows = [];
  await Promise.all([0, 1, 2].map(async () => {
    let j;
    while ((j = list.shift())) {
      const ctx = await browser.newContext({ viewport: { width: j.w, height: j.h }, serviceWorkers: "block" });
      await ctx.addInitScript((t) => localStorage.setItem("tt:theme", t), j.theme);
      const p = await ctx.newPage();
      await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
      await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
      const t = await p.$$eval("#tt-text .tt-char", (e) => e.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join(""));
      await p.focus("#tt-input");
      await p.keyboard.type(t, { delay: 60 });
      await p.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
      /* The card at rest: its arrival over and its page placed. */
      await p.waitForFunction(() => document.getElementById("tt-results").getAnimations().every((a) => a.playState === "finished"), null, { timeout: 5000 }).catch(() => {});
      const r = await p.evaluate(async ({ step, say, seed, count }) => {
        const S = await import("/assets/js/fx/best-stage.js"), host = document.getElementById("tt-results"), raf = window.requestAnimationFrame;
        /* Held still: this draws each moment itself. */
        window.requestAnimationFrame = () => 0;
        const s = S.openStage({ host, step, say, seed });
        window.requestAnimationFrame = raf;
        const canvas = document.querySelector("canvas.tt-fireworks"), box = canvas.getBoundingClientRect(), card = host.getBoundingClientRect();
        const w = Math.round(box.width), h = Math.round(box.height), z = 5, cw = Math.round(w / z), ch = Math.round(h / z), c = (0, eval)(`(${count})`)(cw, ch, z);
        const small = document.createElement("canvas"); small.width = cw; small.height = ch;
        const x = small.getContext("2d", { willReadFrequently: true });
        const page = getComputedStyle(document.body).backgroundColor, ground = getComputedStyle(host).backgroundColor;
        for (let f = 0; f <= s.plan.lasts * 60; f++) {
          s.sky.draw(f / 60);
          x.fillStyle = page; x.fillRect(0, 0, cw, ch);
          x.fillStyle = ground; x.fillRect((card.left - box.left) / z, (card.top - box.top) / z, card.width / z, card.height / z);
          x.drawImage(canvas, 0, 0, cw, ch); c.see(x.getImageData(0, 0, cw, ch).data, f / 60);
        }
        s.stop();
        return c.sum(s.plan.lasts);
      }, { step: j.step, say: say[j.step] || "", seed: j.w, count });
      rows.push({ at: `${j.w} ${j.theme} ${j.step}`, ...r });
      await ctx.close();
    }
  }));
  worst(rows);
  chk(rows.length === SIZES.length && rows[0].light.most > 0 && rows.every(safe), "one show at each size, behind the page's own words", rows.map(words).join("; "));
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
