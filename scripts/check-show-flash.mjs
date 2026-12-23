#!/usr/bin/env node
/* Fireworks that do not flash (the owner's safety rule, December 23, 2026).
   WCAG 2.3.1 allows three flashes in a second over a quarter of any part of
   the view 10 degrees across. This holds the site's shows to two, so that a
   machine that draws unevenly stays within three, and asks for room before a
   third: under a fifth of the part, where a quarter would count.

   A. The show for a new best (fx/best-show.js, fx/shell-sky.js), alone: all
      six steps at 390 and 1440 px on a dark and a light page, over SEEDS
      seeds, every frame at 60 in a second, crackle and glitter included.
   B. With BASE_URL: the longest show at each size, dark and light, behind the
      real results card. The page's own clock is stepped 1/30 s at a time and
      each frame is a picture of the whole view, so the card, its words and
      its number are in it as a visitor has them.

   The counting is scripts/lib/flash.mjs; section 0 tests it on pictures whose
   answer is known. The keyboard's lights have their own gate, check-flash.mjs.
   A show changes its look only through these files, so run
   this after any change to them.

     npm run show-flash
     SEEDS=8 STEPS=place,top VIEW=1440-dark SRC=<a folder of src/assets/js> npm run show-flash */
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "./lib/gate-browser.mjs";

const SRC = process.env.SRC || fileURLToPath(new URL("../src/assets/js", import.meta.url));
const SEEDS = Number(process.env.SEEDS) || 3, STEPS = (process.env.STEPS || "first,best,leap,top,round,place").split(",");
const MOST = 2, ROOM = 0.2;
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`); ok ? pass++ : fail++; };

const lib = fileURLToPath(new URL("./lib/flash.mjs", import.meta.url));
const { outputFiles } = await build({ stdin: { contents: `export * from ${JSON.stringify(SRC + "/fx/best-show.js")}; export { createShellSky } from ${JSON.stringify(SRC + "/fx/shell-sky.js")}; export { counter } from ${JSON.stringify(lib)};`, resolveDir: SRC }, bundle: true, format: "iife", globalName: "Flash", write: false, logLevel: "error" });
const browser = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});
const page = async () => { const p = await browser.newPage(); p.on("pageerror", (e) => chk(false, "no error on the page", String(e))); await p.setContent("<!doctype html><title>Flash</title>"); await p.addScriptTag({ content: outputFiles[0].text }); return p; };
/* Jobs shared by three pages, answers in order. */
async function each(jobs, run) { const out = [], pages = await Promise.all([page(), page(), page()]); let next = 0; await Promise.all(pages.map(async (p) => { while (next < jobs.length) { const i = next++; out[i] = await run(p, jobs[i]); } await p.close(); })); return out; }

console.log("## 0. The counting, on pictures whose answer is known");
{
  const p = await page();
  /* A square of `side` points in a view of 80 by 60, 5 px to a point, on and off `rate` times in a second. */
  const blink = (rate, side, to = 255, rgb = null) => p.evaluate(([rate, side, to, rgb]) => { const c = Flash.counter(80, 60, 5); for (let f = 0; f < 120; f++) { const d = new Uint8ClampedArray(80 * 60 * 4), on = Math.floor((f / 60) * rate * 2) % 2; for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) for (let q = 0; q < 3; q++) d[(y * 80 + x) * 4 + q] = on ? (rgb ? rgb[q] : to) : 0; c.see(d, f / 60); } return c.sum(2); }, [rate, side, to, rgb]);
  const a = await blink(5, 50), b = await blink(2, 50), small = await blink(5, 20), faint = await blink(5, 50, 70), red = await blink(5, 50, 255, [255, 0, 0]);
  chk(a.light.most >= 4 && a.light.most <= 5, "five in a second over half a part is counted", `${a.light.most}`);
  chk(b.light.most >= 1 && b.light.most <= 2, "two in a second is two", `${b.light.most}`);
  chk(small.light.most === 0, "a patch under a quarter of a part is not a flash", `${small.light.most}`);
  chk(faint.light.most === 0, "a change under a tenth of full light is not a flash", `${faint.light.most}`);
  chk(red.red.most >= 4, "saturated red is counted by itself", `${red.red.most}`);
  await p.close();
}

console.log(`\n## A. The show for a new best, ${SEEDS} seeds to a step`);
const jobs = [];
for (const [w, h] of [[1440, 900], [390, 844]]) for (const theme of ["dark", "light"]) if (!process.env.VIEW || process.env.VIEW === `${w}-${theme}`) for (const step of STEPS) for (let seed = 1; seed <= SEEDS; seed++) jobs.push({ w, h, theme, step, seed: seed * 7717 });
const got = await each(jobs, (p, job) => p.evaluate(({ w, h, theme, step, seed }) => {
  const { planShow, createShellSky, counter } = Flash, ground = theme === "dark" ? [16, 17, 20] : [255, 255, 255], phone = w < 600;
  const plan = planShow(step, { w, h, fig: { x: w / 2, y: h * 0.3 }, room: phone ? { x: w * 0.06, y: h * 0.5, w: w * 0.88, h: h * 0.16 } : { x: w * 0.7, y: h * 0.3, w: w * 0.24, h: h * 0.2 }, say: { leap: "+8.05", round: "100", place: "1st" }[step] || "", seed });
  const c = document.createElement("canvas"), sky = createShellSky(c, { ground });
  sky.resize(w, h); sky.load(plan, Array.from({ length: 60 }, (_, i) => [w / 2 - 90 + i * 3, h * 0.3 + (i % 3) * 14]));
  const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), small = Object.assign(document.createElement("canvas"), { width: cw, height: ch }), x = small.getContext("2d", { willReadFrequently: true }), k = counter(cw, ch, z);
  for (let f = 0; f < plan.lasts * 60; f++) { sky.draw(f / 60); x.fillStyle = `rgb(${ground})`; x.fillRect(0, 0, cw, ch); x.drawImage(c, 0, 0, cw, ch); k.see(x.getImageData(0, 0, cw, ch).data, f / 60); }
  return k.sum(plan.lasts);
}, job));
const judge = (all, name) => {
  const top = Math.max(...all.map((v) => v.light.most)), near = Math.max(...all.filter((v) => v.light.most === top).map((v) => v.light.next)), red = Math.max(...all.map((v) => v.red.most)), redNear = Math.max(...all.map((v) => v.red.next));
  chk(top <= MOST && (top < MOST || near < ROOM) && red <= MOST, `${name}: ${MOST} at most in a second, with room before one more`, `${top}, and ${near} of a part goes through one more; each seed ${all.map((v) => v.light.most).join("")}; at ${[...new Set(all.filter((v) => v.light.most === top).map((v) => v.light.at))].join(", ")} s; red ${red} (${redNear})`);
};
for (let i = 0; i < jobs.length; i += SEEDS) judge(got.slice(i, i + SEEDS), `${jobs[i].w} px, ${jobs[i].theme}, ${jobs[i].step}`);

console.log("\n## B. The show behind the real results card");
if (!process.env.BASE_URL) console.log("  SKIP  no BASE_URL");
else {
  const B = process.env.BASE_URL.replace(/\/$/, ""), RATE = 30, z = 5;
  const views = [[1440, 900, "dark"], [390, 844, "dark"], [1440, 900, "light"], [390, 844, "light"]].filter(([w, , t]) => !process.env.VIEW || process.env.VIEW === `${w}-${t}`);
  await Promise.all(views.map(async ([w, h, theme]) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, serviceWorkers: "block" }), p = await ctx.newPage(), eye = await page();
    await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" });
    await p.waitForSelector("#tt-text .tt-char", { timeout: 15000 });
    const text = await p.$$eval("#tt-text .tt-char", (e) => e.map((x) => (x.classList.contains("tt-char--space") ? " " : x.textContent)).join(""));
    await p.focus("#tt-input");
    await p.keyboard.type(text, { delay: 60 });
    await p.waitForSelector("#tt-results:not([hidden])", { timeout: 15000 });
    await p.waitForTimeout(2500);
    /* From here the page's frames come when this asks for them. */
    const lasts = await p.evaluate(async () => {
      const m = await import("/assets/js/fx/best-stage.js"), waiting = new Map(); let id = 0, now = performance.now();
      window.requestAnimationFrame = (f) => { waiting.set(++id, f); return id; };
      window.cancelAnimationFrame = (i) => { waiting.delete(i); };
      window.__step = (ms) => { now += ms; const go = [...waiting.values()]; waiting.clear(); for (const f of go) f(now); };
      window.__show = m.openStage({ host: document.getElementById("tt-results"), step: "place", say: "1st", seed: 7717 });
      __step(0);
      return __show.plan.lasts;
    });
    await eye.evaluate(([w, h, z]) => { const cw = Math.round(w / z), ch = Math.round(h / z), x = Object.assign(document.createElement("canvas"), { width: cw, height: ch }).getContext("2d", { willReadFrequently: true }), k = Flash.counter(cw, ch, z); window.see = async (b64, t) => { const i = new Image(); i.src = "data:image/jpeg;base64," + b64; await i.decode(); x.drawImage(i, 0, 0, cw, ch); k.see(x.getImageData(0, 0, cw, ch).data, t); }; window.sum = (s) => k.sum(s); }, [w, h, z]);
    let lit = 0;
    for (let f = 0; f < lasts * RATE; f++) {
      /* The show makes itself lighter when frames come late; 1/60 s steps keep it whole. */
      await p.evaluate((ms) => { __step(ms); __step(ms); }, 500 / RATE);
      if (await p.evaluate(() => !!document.querySelector(".tt-fireworks") && __show.sky.spare === 0)) lit++;
      await eye.evaluate(([b, t]) => see(b, t), [(await p.screenshot({ type: "jpeg", quality: 85 })).toString("base64"), f / RATE]);
    }
    chk(lit > lasts * RATE * 0.95, `${w} px, ${theme}: the whole show was seen on the card`, `${lit} frames of ${Math.ceil(lasts * RATE)}`);
    judge([await eye.evaluate((s) => sum(s), lasts)], `${w} px, ${theme}, place, on the card`);
    await ctx.close(); await eye.close();
  }));
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
