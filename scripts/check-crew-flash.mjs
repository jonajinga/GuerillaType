#!/usr/bin/env node
/* check-crew-flash: All Hands (games/crew.js, crew-scene.js, crew-ship.js,
   crew-places.js) at its fullest, counted for flashes by the one counter the
   fireworks have (scripts/lib/flash.mjs, WCAG 2.3.1).

   The whole screen is counted, the stage and the page over it, at 390, 768,
   1280 and 1440 px, in both themes, with a scripted person typing at 25, 60,
   130 and 180 wpm (the pace stops at 130, so 180 is at pace 130). The game
   runs on a clock of the gate's own: one frame to every sixtieth of a
   second, each one captured and counted, with the page's CSS animations
   stepped by the same clock. The moments are called up one after another:
   each leg, a streak, all hands, fog coming and going, a control carried
   off, orders that run out, a leg made, the storm's lightning, the night
   landing, the mail in, and the ship low and then lost. Every frame of each
   moment is counted, and each moment is counted on its own. The quiet
   flight between two moments is run and not counted.

   The rule: no more than two flashes in any one second over a quarter of a
   ten-degree part of the view, and three flashes cover at most a fifth of a
   part in any second (a quarter is the line).

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-crew-flash.mjs
   TABLE=file.md writes the table of the cases; WIDTHS=390 SPEEDS=60
   THEMES=dark run a part of them; CASES=1440:130:dark,1440:180:light
   runs those alone, and a case named twice runs twice; JOBS=4 sets how
   many run at once. */
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { chromium } from "./lib/gate-browser.mjs";
import { counter } from "./lib/flash.mjs";
import { HANDS } from "../src/assets/js/games/crew-words.js";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
if (!B) { console.log("0 passed, 0 failed   (needs BASE_URL)"); process.exit(0); }
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`); };
const list = (name, all) => (process.env[name] ? process.env[name].split(",") : all);
const HEIGHT = { 390: 844, 768: 1024, 1280: 800, 1440: 900 };
/* KEYS=1 counts the phone with its keyboard up, 390 by 400, where the
   stage frames the whole ship at another scale. */
if (process.env.KEYS === "1") HEIGHT[390] = 400;
const WIDTHS = list("WIDTHS", Object.keys(HEIGHT)).map(Number);
const SPEEDS = list("SPEEDS", [25, 60, 130, 180]).map(Number);
const THEMES = list("THEMES", ["light", "dark"]);
const JOBS = Number(process.env.JOBS) || 4;
const Z = 5, FPS = 60, MOST = 2, NEXT = 0.2;
const safe = (r) => r.most <= MOST && r.third <= NEXT;

const browser = await chromium.launch();

/* Run in the page once the round is up: the game's clock becomes the
   gate's, and the moments can be called up. */
async function take(p, speed) {
  await p.evaluate(async ({ speed, words }) => {
    const M = await import("/assets/js/games/crew-mates.js"), R = await import("/assets/js/util/rng.js");
    if (!window.__step) {
      let now = performance.now(), id = 0;
      const queue = new Map(), seen = new WeakSet();
      performance.now = () => now;
      window.requestAnimationFrame = (cb) => { queue.set(++id, cb); return id; };
      window.cancelAnimationFrame = (i) => queue.delete(i);
      window.__step = (ms) => {
        now += ms;
        const run = [...queue.values()];
        queue.clear();
        for (const cb of run) cb(now);
        for (const a of document.getAnimations()) {
          if (seen.has(a)) a.currentTime = Number(a.currentTime) + ms;
          else { seen.add(a); a.pause(); a.currentTime = 0; }
        }
      };
    }
    const hand = M.mate({ ...M.person(speed) }, { rand: R.mulberry32(speed + 7) });
    window.__play = (ms) => {
      const c = window.__ttCrew;
      if (c && !c.run.over) hand.step(ms / 1000, c.hand, 0);
      window.__step(ms);
    };
    /* The flight between two moments, afloat and with its leg not yet made. */
    window.__skip = (seconds) => {
      for (let i = 0; i < seconds * 20; i++) {
        const s = window.__ttCrew.run;
        s.height = Math.max(s.height, 80); s.worked = 0;
        window.__play(50);
      }
    };
    window.__moment = (name, arg) => {
      /* The crew may have brought the mail in of itself. */
      if (!window.__ttCrew || window.__ttCrew.run.over) return;
      const { run: s, tell } = window.__ttCrew;
      if (name === "streak") tell("streak", { n: 6 });
      else if (name === "hands") {
        const word = words[0];
        s.hands = { word, seats: s.tally.map(() => ({ typed: 0, landed: false, left: 7 })) };
        tell("hands-start", { word, cause: arg });
      } else if (name === "fog") { s.fog = 5; tell("fog-start", {}); }
      else if (name === "swap") tell("swap", { from: 1, to: 2 });
      else if (name === "out") tell("out", { order: { id: -arg, caller: 1, holder: 2, text: "stow the kettle", decoy: false, lost: new Set() } });
      else if (name === "leg") { s.orders = []; s.hands = null; s.fog = 0; s.rest = 4; s.targets = s.targets.map(() => null); tell("leg-made", { leg: s.leg }); }
      else if (name === "near") s.worked = s.need - 1;
      else if (name === "low") s.height = Math.max(8, s.height - 14);
      else if (name === "made") { s.over = "made"; s.hands = null; tell("made", { leg: s.leg }); }
      else if (name === "lost") { s.height = 0; s.over = "lost"; s.hands = null; tell("lost", { leg: s.leg }); }
    };
  }, { speed, words: HANDS.map((h) => h.word) });
}

async function oneCase({ width, speed, theme }) {
  const height = HEIGHT[width], mobile = width < 640;
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block", colorScheme: theme });
  /* The run's draws are seeded by the case, so that a count can be had
     again, and no two cases fly the same run. */
  await ctx.addInitScript(([t, seed]) => {
    localStorage.setItem("tt:theme", t);
    let a = seed >>> 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let x = Math.imul(a ^ (a >>> 15), a | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }, [theme, width * 1000 + speed * 2 + (theme === "dark" ? 1 : 0)]);
  const p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  await p.goto(`${B}/practice/all-hands/`, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 15000 });
  await p.evaluate((pace) => { const i = document.getElementById("gx-pace-in"); i.value = String(pace); i.dispatchEvent(new Event("input", { bubbles: true })); }, Math.min(speed, 130));
  const cdp = await ctx.newCDPSession(p);
  const cw = Math.round(width / Z), ch = Math.round(height / Z);
  const rows = [], wrong = [];
  let frames = 0;

  const start = async (selector) => {
    if (mobile) await p.tap(selector); else await p.click(selector);
    await p.waitForFunction(() => window.__ttGame.state === "play" && !!window.__ttCrew, null, { timeout: 20000, polling: 100 });
    await take(p, speed);
  };
  const skip = (seconds) => p.evaluate((s) => window.__skip(s), seconds);
  const moment = (name, arg) => p.evaluate(([n, a]) => window.__moment(n, a), [name, arg]);
  /* Count `seconds` of the game, every frame; `at` calls up more on the way:
     { second: [name, arg] }. */
  const count = async (label, seconds, at = {}) => {
    /* Afloat going in, so that no moment is lost to the run ending early. */
    if (!(await p.evaluate(() => { const c = window.__ttCrew; if (c) c.run.height = Math.max(c.run.height, 40); return !!c; }))) throw new Error(`no run left at "${label}"`);
    const c = counter(cw, ch, Z), total = Math.round(seconds * FPS);
    for (let f = 0; f < total; f++) {
      const call = at[f / FPS];
      if (call) await moment(...call);
      await p.evaluate((ms) => window.__play(ms), 1000 / FPS);
      const shot = await cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true, clip: { x: 0, y: 0, width, height, scale: 1 / Z } });
      const data = await sharp(Buffer.from(shot.data, "base64")).resize(cw, ch, { fit: "fill" }).ensureAlpha().raw().toBuffer();
      c.see(data, f / FPS);
    }
    frames += total;
    const r = c.sum(seconds);
    rows.push({ label, light: r.light, red: r.red });
  };
  const must = async (what, fn, arg) => { if (!(await p.evaluate(fn, arg))) wrong.push(what); };
  const onLeg = (leg) => must(`leg ${leg + 1} not reached`, (l) => window.__ttCrew.run.leg === l, leg);

  await start("#game-start");
  await count("leg 1, a streak", 7, { 1: ["streak"] });
  await count("all hands, geese", 6, { 0.5: ["hands", "geese"] });
  await count("leg 1 made", 7, { 0.5: ["leg"] });
  await onLeg(1);
  await skip(3);
  await count("fog coming and going", 9, { 0.5: ["fog"] });
  await count("leg 2 made", 7, { 0.5: ["leg"] });
  await onLeg(2);
  await skip(3);
  await count("goose weather, a control carried off, a gust", 7, { 0.5: ["swap"], 1.5: ["hands", "gust"] });
  await count("leg 3 made", 7, { 0.5: ["leg"] });
  await onLeg(3);
  await skip(3);
  await count("the long storm, lightning", 11);
  await count("orders run out", 6, { 0.5: ["out", 1], 1.5: ["out", 2], 2.5: ["out", 3], 3.5: ["out", 4] });
  await count("leg 4 made", 7, { 0.5: ["leg"] });
  await onLeg(4);
  await skip(3);
  await count("night, a pine, a streak", 7, { 0.5: ["hands", "pine"], 5: ["streak"] });
  /* The crew's own last order may land her; if not, she is landed. */
  await count("the night landing, the mail in, and the end card", 13, { 0.5: ["near"], 6: ["made"] });
  await must("no end card after the mail", () => window.__ttGame.state === "end");

  await p.waitForTimeout(1500);
  await start("#gx-again");
  await skip(5);
  /* Down as she goes down in play: a drop at a time, as orders run out. */
  await count("low over the trees", 8, { 0.5: ["low"], 1.5: ["low"], 2.5: ["low"], 3.5: ["low"], 4.5: ["low"] });
  await count("the ship lost, and the end card", 8, { 0.5: ["lost"] });
  await must("no end card after the ship is lost", () => window.__ttGame.state === "end");
  await ctx.close();

  const worst = (name) => {
    const most = Math.max(...rows.map((r) => r[name].most));
    const at = rows.filter((r) => r[name].most === most).sort((a, b) => b[name].next - a[name].next)[0];
    const third = rows.reduce((a, b) => (b[name].third > a[name].third ? b : a));
    return { most, next: at[name].next, third: third[name].third, label: at.label, thirdAt: third.label };
  };
  return { width, speed, theme, frames, rows, light: worst("light"), red: worst("red"), wrong: wrong.concat(errors) };
}

const cases = process.env.CASES
  ? process.env.CASES.split(",").map((one) => { const [width, speed, theme] = one.split(":"); return { width: Number(width), speed: Number(speed), theme }; })
  : WIDTHS.flatMap((width) => SPEEDS.flatMap((speed) => THEMES.map((theme) => ({ width, speed, theme }))));
const all = cases.length, done = [];
await Promise.all(Array.from({ length: JOBS }, async () => {
  let c;
  while ((c = cases.shift())) {
    let r;
    try { r = await oneCase(c); }
    catch (e) { r = { ...c, frames: 0, rows: [], light: { most: 99, next: 1, third: 1, label: "", thirdAt: "" }, red: { most: 99, next: 1, third: 1, label: "" }, wrong: [String(e.stack || e).slice(0, 300)] }; }
    done.push(r);
    const ok = safe(r.light) && safe(r.red) && !r.wrong.length;
    chk(ok, `${r.width} px, ${r.speed} wpm, ${r.theme}: ${r.frames} frames, ${r.light.most} in the worst second, ${r.light.third} of a part through three (${r.light.thirdAt}), red ${r.red.most} and ${r.red.third}`, r.wrong.join(" | "));
    if (!ok || process.env.CASES) for (const row of r.rows.filter((x) => process.env.CASES || !safe(x.light) || !safe(x.red))) console.log(`        ${row.label}: light ${row.light.most}, ${row.light.third} through three, at ${row.light.at} s from ${row.light.from}, red ${row.red.most}, ${row.red.third}`);
  }
}));
await browser.close();
chk(done.length === all, `${all} cases counted`);

if (process.env.TABLE) {
  done.sort((a, b) => a.width - b.width || a.speed - b.speed || a.theme.localeCompare(b.theme));
  const lines = ["| Width | Typing speed | Theme | Frames | Flashes in the worst second | Worst value (part going through three; the line is 0.25) | Where | Red: flashes, value |", "|---|---|---|---|---|---|---|---|",
    ...done.map((r) => `| ${r.width} px | ${r.speed} wpm | ${r.theme} | ${r.frames} | ${r.light.most} | ${r.light.third.toFixed(2)} | ${r.light.thirdAt} | ${r.red.most}, ${r.red.third.toFixed(2)} |`)];
  writeFileSync(process.env.TABLE, lines.join("\n") + "\n");
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
