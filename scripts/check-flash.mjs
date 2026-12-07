#!/usr/bin/env node
/* The flash guard and the keyboard under it (release 304;
   plans/keyboards.md, Lights, Flashing, and Gates).

   Nothing on the keyboard may change brightness sharply more than three
   times in any one second, and no saturated red may flash at all. That is
   the general flash threshold of the accessibility guidelines (WCAG
   2.3.1): a flash is a rise and a fall of a tenth of the brightest white
   or more, where the darker state is below 0.8.

     A. The guard (viz/flash-guard.js), in node. Pressed at 5, 10, 20 and
        50 a second, with steady and uneven gaps, it never starts a fourth
        flash in a second, and the brightness it allows, recorded the way
        the page's is, never counts more than three flashes in any second.
        A key that is already lit is held lit, not started again. A
        saturated red is refused every time, the site's warm mark is not,
        and a color it cannot read is refused. The counter itself is
        proved on recordings it should and should not count: a 5 a
        second square wave is five flashes, a 3 a second one is three, a
        fade, a change under a tenth, and a pair whose darker state is
        bright are none.
     B. Every light the stylesheet draws on the keyboard: no animation
        repeats faster than three times a second, and none is red.
     C. In a browser, the keyboard on, in both themes and in each of the
        modes it lights (the next key, the key just pressed, nothing):
        a run is typed at 20 keys a second for two seconds, once with
        every key wrong and once with every key right, and every key's
        fill and outline are read frame by frame. No key swings sharply
        more than three times in a second, and no key's color is a
        saturated red while it changes. In the first run the marks show
        (the key that was meant, the key pressed) in the modes that light
        keys, so the check is not passing on a keyboard that shows
        nothing. With the keyboard still, or reduced motion asked for, a
        mistake shows the same marks and nothing shakes.

     C2 (release K6, "Lights, all of them"). Ripple, Wave, Breathing, Color
        cycle, Finger zones and Heat, at their fastest and brightest with
        the underglow on, in both themes, at 20 keys a second right and
        wrong: every glow under the caps and the underglow, read frame by
        frame as the color it makes over the paper, never swings sharply
        more than three times in a second, is never a saturated red, and
        shows (and never above 45 percent). A Ripple draws nothing in the
        second after two seconds with no press; Wave draws at 30 frames a
        second or fewer; with motion reduced (the system, or the site's
        switch) Wave, Breathing, Color cycle and Ripple show one still
        frame, a Ripple press being a steady glow; and Calm rests the
        lights that are not calm on Steady during a run and gives them back
        after, where Effects lets them play.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-flash.mjs
          (npm run flash; needs _site served, an OG_SKIP=1 build is fine;
          without BASE_URL only the node half runs) */
import { readFileSync } from "node:fs";

const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
  return ok;
}
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const F = await import("../src/assets/js/viz/flash-guard.js");

/* A recording of a key lit by the guard: bright while a flash lasts. */
function record(flashes, ms, dt = 8, dark = 0.1, bright = 0.6) {
  const out = [];
  for (let t = 0; t <= ms; t += dt) out.push({ t, L: flashes.some((f) => t >= f.start && t < f.end) ? bright : dark });
  return out;
}

/* ---- A. The guard ---- */
console.log("A. The guard");
{
  chk(F.MAX_FLASHES_PER_SECOND === 3 && F.WINDOW_MS === 1000 && F.FLASH_DELTA === 0.1, "A. the limit is three flashes in a second, a flash a swing of a tenth");
  for (const hz of [5, 10, 20, 50]) for (const [name, jitter] of [["steady", 0], ["uneven", 0.6]]) for (const hold of [60, 150, 400]) {
    const g = F.createFlashGuard();
    const gap = 1000 / hz;
    let seed = 7;
    const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
    const flashes = [], verdicts = { start: 0, extend: 0, refuse: 0 };
    for (let t = 0; t < 4000; t += gap * (1 + (rnd() - 0.5) * 2 * jitter)) {
      const v = g.light("k", t, hold);
      verdicts[v]++;
      if (v === "start") flashes.push({ start: t, end: t + hold });
      else if (v === "extend") flashes[flashes.length - 1].end = Math.max(flashes[flashes.length - 1].end, t + hold);
    }
    const worstStarts = Math.max(...flashes.map((f) => flashes.filter((o) => o.start >= f.start && o.start < f.start + 1000).length));
    const seen = F.worstFlashesPerSecond(record(flashes, 5000));
    chk(worstStarts <= 3 && seen <= 3 && verdicts.start > 0, `A. ${hz} presses a second, ${name} gaps, a ${hold} ms hold: at most ${worstStarts} flashes start in a second, ${seen} counted in the recording`, JSON.stringify(verdicts));
  }
  {
    const g = F.createFlashGuard();
    const a = g.light("k", 0, 400), b = g.light("k", 100, 400), c = g.light("other", 100, 400), d = g.light("k", 600, 400);
    chk(a === "start" && b === "extend" && c === "start" && d === "start", "A. a lit key is held lit (no second flash), another key has its own count, and a dark key may light again", [a, b, c, d].join(" "));
    const h = F.createFlashGuard();
    const seq = [0, 130, 260, 390].map((t) => h.light("k", t, 100));
    chk(seq.join() === "start,start,start,refuse", "A. a fourth flash in a second is refused, and the key is held as it is", seq.join());
    chk(h.light("k", 1300, 100) === "start", "A. it may light again once the second has passed");
  }
  chk(F.isSaturatedRed("#ff0000") && F.isSaturatedRed("rgb(255, 20, 20)") && F.isSaturatedRed([230, 10, 10]), "A. a saturated red is refused");
  chk(!F.isSaturatedRed("#8A6A1F") && !F.isSaturatedRed("#B3261E") && !F.isSaturatedRed("#ffffff") && !F.isSaturatedRed("#000000") && !F.isSaturatedRed("rgb(224, 160, 48)"), "A. the site's warm mark, its muted red, white and black are not saturated reds", "#8A6A1F #B3261E");
  const red = F.createFlashGuard();
  chk(red.light("k", 0, 400, "#ff0000") === "refuse" && red.light("k", 5000, 400, "not a color") === "refuse" && red.light("k", 9000, 400, "#8A6A1F") === "start", "A. a red is refused every time, and so is a color that cannot be read");
  const wave = (hz, lo, hi, ms = 3000) => { const o = []; for (let t = 0; t <= ms; t += 4) o.push({ t, L: Math.floor((t * hz * 2) / 1000) % 2 ? lo : hi }); return o; };
  chk(F.worstFlashesPerSecond(wave(5, 0.1, 0.6)) === 5 && F.worstFlashesPerSecond(wave(3, 0.1, 0.6)) === 3 && F.worstFlashesPerSecond(wave(1, 0.1, 0.6)) === 1,
    "A. the counter reads a 5, a 3 and a 1 a second square wave as 5, 3 and 1", [5, 3, 1].map((h) => F.worstFlashesPerSecond(wave(h, 0.1, 0.6))).join(" "));
  const fade = []; for (let t = 0; t <= 3000; t += 4) fade.push({ t, L: 0.1 + 0.5 * Math.abs(Math.sin((t / 1000) * Math.PI * 0.5)) });
  chk(F.worstFlashesPerSecond(fade) <= 1, "A. a slow fade is not a flash", F.worstFlashesPerSecond(fade));
  chk(F.worstFlashesPerSecond(wave(10, 0.1, 0.18)) === 0, "A. a swing under a tenth is not a flash");
  chk(F.worstFlashesPerSecond(wave(10, 0.85, 0.99)) === 0, "A. a pair whose darker state is at 0.8 or above is not a flash");
}

/* ---- B. The stylesheet ---- */
console.log("B. The stylesheet");
{
  const css = readFileSync(new URL("../src/assets/css/partials/pages/live-aids.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const names = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
  const kb = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*animation[^{}]*)\}/g)) {
    if (!/live-kb/.test(m[1])) continue;
    for (const a of m[2].matchAll(/animation\s*:\s*([^;]+)/g)) {
      const t = a[1].trim();
      if (t === "none") continue;
      const dur = /(?:^|\s)([\d.]+)(m?s)\b/.exec(t);
      kb.push({ rule: m[1].trim().slice(0, 60), anim: t, ms: dur ? Number(dur[1]) * (dur[2] === "s" ? 1000 : 1) : 0, loops: /infinite/.test(t) || /\s([2-9]|\d\d+)(\s|$)/.test(t.replace(/[\d.]+m?s/g, ""))  });
    }
  }
  chk(kb.length > 0 && names.includes("liveKbShake") && names.includes("liveKbPulse"), "B. the keyboard's animations are found in the stylesheet", kb.length);
  const bad = kb.filter((k) => k.loops && k.ms < 1000 / F.MAX_FLASHES_PER_SECOND);
  chk(bad.length === 0, "B. no animation on the keyboard repeats more than three times a second", bad.map((k) => `${k.rule}: ${k.anim}`).join("; "));
  const red = [...css.matchAll(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi)].map((m) => m[0]).filter((c) => F.isSaturatedRed(c));
  chk(red.length === 0, "B. the keyboard's stylesheet draws no saturated red", red.join(" "));
  const js = readFileSync(new URL("../src/assets/js/viz/live-keyboard.js", import.meta.url), "utf8");
  chk(/from "\.\/flash-guard\.js"/.test(js) && /guard\.start\(/.test(js) && /guard\.stop\(/.test(js), "B. the keyboard's marks ask the flash guard before they light, and tell it when they go out");
}

if (!BASE) {
  console.log(`\n(no BASE_URL: the browser half is skipped)\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

/* ---- C. The keyboard in a browser ---- */
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
const SAMPLER = () => {
  /* One reading of each cap's fill and outline at every frame. */
  const caps = [...document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key")].map((g) => ({ g, cap: g.querySelector(".live-kb__cap"), id: `${g.dataset.key}|${g.dataset.code || ""}|${g.dataset.hand || ""}` }));
  const rec = { frames: 0, series: {}, marks: { missed: 0, wrong: 0, shaking: 0 }, shakeMoved: 0, t0: performance.now() };
  const cvs = document.createElement("canvas"); cvs.width = cvs.height = 1;
  const cx = cvs.getContext("2d", { willReadFrequently: true }), seen = new Map();
  /* A computed color as sRGB, whatever its notation (a mix in oklab is computed as oklab()). */
  const rgb = (c) => {
    if (!c || c === "none") return null;
    if (seen.has(c)) return seen.get(c);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data, v = [d[0], d[1], d[2], d[3] / 255];
    seen.set(c, v);
    return v;
  };
  window.__flashRec = rec;
  const frame = (now) => {
    if (window.__flashStop) return;
    rec.frames++;
    for (const c of caps) {
      const cs = getComputedStyle(c.cap);
      const s = rec.series[c.id] || (rec.series[c.id] = { fill: [], stroke: [], colors: new Set() });
      const fill = rgb(cs.fill), stroke = rgb(cs.stroke);
      s.fill.push({ t: now, rgb: fill });
      s.stroke.push({ t: now, rgb: stroke, w: parseFloat(cs.strokeWidth) });
      if (fill) s.colors.add(fill.slice(0, 3).join());
      if (stroke) s.colors.add(stroke.slice(0, 3).join());
      if (c.g.classList.contains("is-missed")) rec.marks.missed++;
      if (c.g.classList.contains("is-wrong")) rec.marks.wrong++;
      if (c.g.classList.contains("is-shaking")) {
        rec.marks.shaking++;
        const tr = getComputedStyle(c.cap).transform;
        if (tr && tr !== "none" && !/matrix\(1, 0, 0, 1, 0, 0\)/.test(tr)) rec.shakeMoved++;
      }
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0
  && /^(ready|idle)$/.test((document.getElementById("tt-stage") || {}).dataset?.state || ""), null, { timeout: 15000 }).catch(() => {});
async function setPrefs(p, prefs) {
  if (!/\/practice\//.test(p.url())) await p.goto(BASE + "/practice/");
  await p.evaluate(async ({ prefs }) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => { pr.preferences = { ...(pr.preferences || {}), ...prefs }; return pr; });
  }, { prefs });
}

const lum = (rgb) => F.relativeLuminance(rgb[0], rgb[1], rgb[2]);
/* A color over the page's paper, for a stroke or fill with some alpha. */
async function analyze(p) {
  const raw = await p.evaluate(() => { window.__flashStop = true; const r = window.__flashRec; return { frames: r.frames, ms: performance.now() - r.t0, marks: r.marks, shakeMoved: r.shakeMoved, series: Object.fromEntries(Object.entries(r.series).map(([k, v]) => [k, { fill: v.fill, stroke: v.stroke, colors: [...v.colors] }])) }; });
  let worst = 0, worstKey = "", redKeys = [];
  for (const [id, s] of Object.entries(raw.series)) {
    const fill = s.fill.filter((x) => x.rgb).map((x) => ({ t: x.t, L: lum(x.rgb) }));
    /* An outline counts only while it is drawn: a width of nothing is no light. */
    const stroke = s.stroke.filter((x) => x.rgb).map((x) => ({ t: x.t, L: x.w > 0 ? lum(x.rgb) : 0 }));
    for (const [what, ser] of [["fill", fill], ["outline", stroke]]) {
      const n = F.worstFlashesPerSecond(ser);
      if (n > worst) { worst = n; worstKey = `${id} ${what}`; }
    }
    const changing = new Set(s.colors).size > 1;
    if (changing && s.colors.some((c) => F.isSaturatedRed(c.split(",").map(Number)))) redKeys.push(id);
  }
  return { ...raw, worst, worstKey, redKeys };
}
/* Type n characters at the rate given, each one wrong or each one right. */
async function typeRun(p, n, perSecond, wrong) {
  const gap = 1000 / perSecond;
  const sent = await p.evaluate(() => ({ cursor: window.__tt.cursor }));
  for (let i = 0; i < n; i++) {
    const ch = await p.evaluate((wrong) => {
      const e = window.__tt, want = e.targetArr[e.cursor] || "a";
      if (!wrong) return want;
      /* A wrong key that is never the one wanted, and uneven so one key is not the same each time. */
      const pool = "qzxjvk";
      const pick = pool[Math.floor(Math.random() * pool.length)];
      return pick === String(want).toLowerCase() ? "w" : pick;
    }, wrong);
    await p.keyboard.type(ch === " " ? " " : ch);
    await p.waitForTimeout(gap);
  }
  return sent;
}

console.log("C. The keyboard in a browser");
for (const theme of ["light", "dark"]) {
  for (const mode of ["next", "react", "static"]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: mode, keyboardFingerColors: true, keyboardStill: false });
    for (const wrong of [true, false]) {
      await p.goto(BASE + "/practice/?mode=words&words=60");
      await ready(p);
      await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await p.click("#tt-stage").catch(() => {});
      await p.waitForTimeout(300);
      await p.evaluate(SAMPLER);
      await typeRun(p, 40, 20, wrong);
      await p.waitForTimeout(600);
      const r = await analyze(p);
      const shows = !wrong || mode === "static" || (r.marks.missed > 0 && r.marks.wrong > 0);
      chk(r.worst <= F.MAX_FLASHES_PER_SECOND && r.redKeys.length === 0 && r.frames > 30 && shows,
        `C. ${theme}, lighting "${mode}", 20 keys a second, ${wrong ? "every key wrong" : "every key right"}: the busiest key flashes ${r.worst} a second (${r.worstKey || "none"}), ${r.redKeys.length} red, ${r.frames} frames${wrong ? `, marks: ${r.marks.missed} meant, ${r.marks.wrong} pressed` : ""}`,
        shows ? "" : "the marks never showed");
    }
    await ctx.close();
  }
}

/* ---- C2. The lights of release K6 ----
   Ripple, Wave, Breathing, Color cycle, Finger zones and Heat, at the
   fastest speed and the brightest, with the underglow on, in both themes:
   the same run at 20 keys a second, right and wrong, with every glow (the
   soft layer under each cap, and the underglow behind the board) read frame
   by frame as the color it makes over the page's paper. */
const NEW_MODES = ["ripple", "wave", "breathing", "cycle", "afterglow", "zones", "heat"];
/* Afterglow (release K8) is earned, not bought: the achievement that earns it is put in the profile. */
const SOLD = { ripple: "keyboard-lights-ripple", wave: "keyboard-lights-wave", cycle: "keyboard-lights-cycle", afterglow: "keyboard-lights-afterglow" };
const GLOW_SAMPLER = () => {
  const glows = [...document.querySelectorAll("#tt-live-keyboard-svg .live-kb__glow")];
  const under = document.querySelector("#tt-live-keyboard .live-kb__under");
  const layer = document.querySelector("#tt-live-keyboard-svg .live-kb__lights");
  const cvs = document.createElement("canvas"); cvs.width = cvs.height = 1;
  const cx = cvs.getContext("2d", { willReadFrequently: true }), seen = new Map();
  const rgb = (c) => {
    if (!c || c === "none") return null;
    if (seen.has(c)) return seen.get(c);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data, v = [d[0], d[1], d[2]];
    seen.set(c, v);
    return v;
  };
  const paper = rgb(getComputedStyle(document.body).backgroundColor) || [255, 255, 255];
  const rec = { frames: 0, paper, glow: glows.map(() => []), under: [], maxA: 0, maxUnder: 0, colors: new Set(), t0: performance.now() };
  window.__glowRec = rec;
  const over = (c, a) => [0, 1, 2].map((i) => c[i] * a + paper[i] * (1 - a));
  const frame = (now) => {
    if (window.__flashStop) return;
    rec.frames++;
    const shown = layer && getComputedStyle(layer).display !== "none";
    glows.forEach((g, i) => {
      const cs = getComputedStyle(g);
      const c = rgb(cs.fill), a = shown ? parseFloat(cs.fillOpacity) || 0 : 0;
      rec.glow[i].push({ t: now, rgb: c ? over(c, a) : paper, a });
      if (a > rec.maxA) rec.maxA = a;
      if (c && a > 0.02) rec.colors.add(c.join());
    });
    if (under) {
      const cs = getComputedStyle(under), c = rgb(cs.backgroundColor), a = cs.display === "none" ? 0 : parseFloat(cs.opacity) || 0;
      rec.under.push({ t: now, rgb: c ? over(c, a) : paper, a });
      if (a > rec.maxUnder) rec.maxUnder = a;
      if (c && a > 0.02) rec.colors.add(c.join());
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};
async function analyzeGlow(p) {
  const raw = await p.evaluate(() => { window.__flashStop = true; const r = window.__glowRec; return { frames: r.frames, maxA: r.maxA, maxUnder: r.maxUnder, glow: r.glow, under: r.under, colors: [...r.colors] }; });
  let worst = 0, worstKey = "";
  raw.glow.forEach((ser, i) => { const n = F.worstFlashesPerSecond(ser.map((x) => ({ t: x.t, L: lum(x.rgb) }))); if (n > worst) { worst = n; worstKey = `glow ${i}`; } });
  const nu = F.worstFlashesPerSecond(raw.under.map((x) => ({ t: x.t, L: lum(x.rgb) })));
  if (nu > worst) { worst = nu; worstKey = "underglow"; }
  const red = raw.colors.filter((c) => F.isSaturatedRed(c.split(",").map(Number)));
  return { ...raw, worst, worstKey, red };
}
const HEAT_STATS = { perCharDetail: Object.fromEntries("etaoinshrdlu".split("").map((c, i) => [c, { n: 120, errors: 4 + i, sumMs: 120 * 300 }])) };
async function setBuild(p, mode, extra = {}) {
  await p.evaluate(async ({ mode, sold, stats, extra }) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => {
      pr.depot = { ...(pr.depot || {}), bought: sold && sold !== "keyboard-lights-afterglow" ? { [sold]: { at: "2026-11-01T00:00:00Z", price: 150 } } : {} };
      pr.achievements = sold === "keyboard-lights-afterglow" ? ["clean-80-100"] : [];
      Object.assign(pr, stats);
      pr.preferences = { ...(pr.preferences || {}), showVirtualKeyboard: true, keyboardMode: "next", keyboardFingerColors: true, keyboardStill: false, keyboardEffects: "effects", ...extra.prefs,
        keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: sold ? [sold] : [], settings: { light: { mode, brightness: "bright", speed: "fast", color: "amber", color2: "blue" }, underglow: "green" } }] } };
      return pr;
    });
  }, { mode, sold: SOLD[mode] || "", stats: HEAT_STATS, extra });
}
for (const theme of ["light", "dark"]) {
  for (const mode of NEW_MODES) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(BASE + "/practice/");
    await setBuild(p, mode);
    for (const wrong of [false, true]) {
      await p.goto(BASE + "/practice/?mode=words&words=60");
      await ready(p);
      await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      await p.click("#tt-stage").catch(() => {});
      await p.waitForTimeout(500);
      await p.evaluate(GLOW_SAMPLER);
      await typeRun(p, 40, 20, wrong);
      await p.waitForTimeout(600);
      const r = await analyzeGlow(p);
      const shows = r.maxA > 0.05 && r.maxA <= 0.451 && r.maxUnder > 0.05 && r.maxUnder <= 0.451;
      chk(r.worst <= F.MAX_FLASHES_PER_SECOND && r.red.length === 0 && r.frames > 30 && shows,
        `C2. ${theme}, ${mode} (fast, brightest, underglow on), 20 keys a second, ${wrong ? "every key wrong" : "every key right"}: the busiest glow flashes ${r.worst} a second (${r.worstKey || "none"}), ${r.red.length} red, the strongest glow ${r.maxA.toFixed(2)}, the underglow ${r.maxUnder.toFixed(2)}, ${r.frames} frames`,
        shows ? "" : "the glow never showed, or was over 45 percent");
    }
    await ctx.close();
  }
}

/* The loop: a Ripple stops drawing once the rings fade (well within two seconds of the last press); Wave goes on, at 30 frames a second or fewer; a page with motion reduced draws one still frame and never again. */
{
  const writes = (p, ms) => p.evaluate((ms) => new Promise((done) => {
    const layer = document.querySelector("#tt-live-keyboard-svg .live-kb__lights");
    let n = 0; const stamps = new Set();
    const mo = new MutationObserver((list) => { n += list.length; stamps.add(Math.round(performance.now() / 8)); });
    mo.observe(layer, { subtree: true, attributes: true });
    setTimeout(() => { mo.disconnect(); done({ n, batches: stamps.size }); }, ms);
  }), ms);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "no-preference" });
  const p = await ctx.newPage();
  await p.goto(BASE + "/practice/");
  await setBuild(p, "ripple");
  await p.goto(BASE + "/practice/?mode=words&words=60");
  await ready(p);
  await p.click("#tt-stage").catch(() => {});
  await p.waitForTimeout(500);
  await typeRun(p, 6, 8, false);
  await p.waitForTimeout(2200);
  const idle = await writes(p, 1000);
  chk(idle.n === 0, `C2. Ripple draws nothing in the second after two seconds with no press (${idle.n} changes)`);
  await typeRun(p, 4, 8, false);
  const busy = await writes(p, 300);
  chk(busy.n > 0, `C2. and draws again at the next press (${busy.n} changes)`);
  await setBuild(p, "wave");
  await p.goto(BASE + "/practice/?mode=words&words=60");
  await ready(p);
  await p.waitForTimeout(500);
  const wave = await writes(p, 1000);
  chk(wave.batches > 5 && wave.batches <= 32, `C2. Wave draws at 30 frames a second or fewer (${wave.batches} frames in a second)`);
  await ctx.close();
  for (const how of ["the system", "the site's switch"]) {
    const c2 = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: how === "the system" ? "reduce" : "no-preference" });
    const q = await c2.newPage();
    await q.goto(BASE + "/practice/");
    for (const mode of ["wave", "breathing", "cycle", "ripple", "afterglow"]) {
      await setBuild(q, mode, { prefs: { keyboardStill: how !== "the system" } });
      await q.goto(BASE + "/practice/?mode=words&words=60");
      await ready(q);
      await q.click("#tt-stage").catch(() => {});
      await q.waitForTimeout(500);
      const still = await writes(q, 1100);
      let ok = still.n === 0;
      let detail = `${still.n} changes in a second`;
      if (mode === "ripple" || mode === "afterglow") {
        /* A press is a steady glow for a moment, and nothing spreads. */
        await q.keyboard.type("e");
        await q.waitForTimeout(60);
        const lit = await q.evaluate(() => [...document.querySelectorAll("#tt-live-keyboard-svg .live-kb__glow")].filter((g) => parseFloat(g.style.fillOpacity) > 0.05).length);
        await q.waitForTimeout(500);
        const after = await q.evaluate(() => [...document.querySelectorAll("#tt-live-keyboard-svg .live-kb__glow")].filter((g) => parseFloat(g.style.fillOpacity) > 0.05).length);
        ok = ok && lit === 1 && after === 0;
        detail += `, ${lit} key glowing at the press, ${after} after`;
      } else {
        const frame = await q.evaluate(() => [...document.querySelectorAll("#tt-live-keyboard-svg .live-kb__glow")].filter((g) => parseFloat(g.style.fillOpacity) > 0.05).length);
        ok = ok && frame > 10;
        detail += `, ${frame} keys in the one frame`;
      }
      chk(ok, `C2. with motion reduced (${how}), ${mode} shows one still frame and stays`, detail);
    }
    await c2.close();
  }
}

/* Calm or Effects: in Calm, a light that is not calm rests on Steady while a run is going and comes back when it ends; Effects lets every light play; the calm lights play in both. */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE + "/practice/");
  const lightOf = (p) => p.evaluate(() => { const h = document.getElementById("tt-live-keyboard"); return h ? h.dataset.light : null; });
  for (const [effects, mode, during] of [["calm", "ripple", "steady"], ["calm", "wave", "steady"], ["calm", "breathing", "steady"], ["calm", "cycle", "steady"], ["calm", "heat", "heat"], ["calm", "zones", "zones"], ["calm", "trail", "trail"], ["effects", "wave", "wave"], ["effects", "breathing", "breathing"], ["effects", "ripple", "ripple"], ["calm", "afterglow", "steady"], ["effects", "afterglow", "afterglow"]]) {
    await setBuild(p, mode, { prefs: { keyboardEffects: effects } });
    await p.goto(BASE + "/practice/?mode=words&words=5");
    await ready(p);
    await p.click("#tt-stage").catch(() => {});
    await p.waitForTimeout(300);
    const before = await lightOf(p);
    const text = await p.evaluate(() => window.__tt.targetArr.join(""));
    await p.keyboard.type(text.slice(0, 2), { delay: 40 });
    await p.waitForTimeout(150);
    const mid = await lightOf(p);
    await p.keyboard.type(text.slice(2), { delay: 40 });
    await p.waitForTimeout(800);
    const after = await lightOf(p);
    chk(before === mode && mid === during && after === mode, `C2. ${effects === "calm" ? "Calm" : "Effects"}, ${mode}: ${before} before the run, ${mid} during it (should be ${during}), ${after} after it`);
  }
  await ctx.close();
}

/* ---- C3. What is alive in a Unique keyboard (release K8) ----
   The three Unique keyboards, one on the desk at a time: daylight (the edge
   light follows the time of day on the person's own clock, slowly), the
   carriage typewriter (a carriage that steps along as keys print and
   returns at the end of a line, with a bell when Sound is on) and the rhythm
   board (an edge light that beats with the keys, never faster than a beat and
   a half a second). The same run at 20 keys a second, in both themes, with
   the edge light and the carriage read frame by frame; the quarters have
   a radio that plays nothing yet, so the third follows the rhythm of the
   keys, and this gate says so. */
const ALIVE_ID = { daylight: "keyboard-alive-daylight", carriage: "keyboard-alive-carriage", rhythm: "keyboard-alive-rhythm" };
/* The person's own clock, set before the page runs: `hour` o'clock today. */
const CLOCK = (hour) => `(() => { const R = Date, off = new R(2026, 11, 6, ${hour}, 0, 0).getTime() - R.now();
  window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; })();`;
const SOUNDS = `(() => { const f = (window.__freqs = []); const o = AudioParam.prototype.setValueAtTime; AudioParam.prototype.setValueAtTime = function (v, t) { f.push(Math.round(v)); return o.call(this, v, t); }; })();`;
async function setAlive(p, kind, extra = {}) {
  await p.evaluate(async ({ id, extra }) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => {
      pr.depot = { ...(pr.depot || {}), bought: { [id]: { at: "2026-11-01T00:00:00Z", price: 400 } } };
      pr.achievements = [];
      pr.preferences = { ...(pr.preferences || {}), showVirtualKeyboard: true, keyboardMode: "next", keyboardFingerColors: true, keyboardStill: false, keyboardEffects: "effects", soundTheme: "off", soundVolume: 0.5, ...extra,
        quarters: { ...((pr.preferences || {}).quarters || {}), places: { keyboard: id } } };
      return pr;
    });
  }, { id: ALIVE_ID[kind], extra });
}
const headX = (p) => p.evaluate(() => { const h = document.querySelector("#tt-live-keyboard-svg .live-kb__carriage-head"); const m = h && /translateX\(([-\d.]+)px\)/.exec(h.style.transform); return h ? (m ? parseFloat(m[1]) : 0) : null; });
const underNow = (p) => p.evaluate(() => { const u = document.querySelector("#tt-live-keyboard .live-kb__under--alive"); if (!u) return null; const cs = getComputedStyle(u); return { bg: cs.backgroundColor, op: parseFloat(cs.opacity), day: u.dataset.day || "" }; });
const typeLetters = async (p, n, perSecond) => { for (let i = 0; i < n; i++) { await p.keyboard.type("etaoinshrdlu"[i % 12]); await p.waitForTimeout(1000 / perSecond); } };
const bellsOf = (p) => p.evaluate(() => (window.__freqs || []).filter((f) => f === 1568).length);
for (const theme of ["light", "dark"]) {
  /* daylight, at four hours of the day: the color, the share, and nothing flashing at 20 keys a second */
  for (const [hour, name, test] of [[7, "dawn", (c) => c[2] > c[0] + 25], [12, "day", (c) => c[0] > 200 && c[1] > 170], [18, "dusk", (c) => c[0] > c[2] + 60], [23, "night", (c) => c[2] > c[0] + 40 && c[0] < 120]]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript(CLOCK(hour));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(BASE + "/keyboard/");
    await setAlive(p, "daylight");
    await p.goto(BASE + "/keyboard/");
    await p.waitForSelector("#tt-live-keyboard .live-kb__under--alive", { timeout: 10000 }).catch(() => {});
    await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    await p.waitForTimeout(400);
    const u = await underNow(p);
    const c = u ? (/rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(u.bg) || []).slice(1, 4).map(Number) : [];
    await p.evaluate(GLOW_SAMPLER);
    await p.focus("[data-kb-try]").catch(() => {});
    await typeLetters(p, 40, 20);
    await p.waitForTimeout(300);
    const r = await analyzeGlow(p);
    chk(!!u && c.length === 3 && test(c) && u.op > 0.1 && u.op <= 0.451 && u.day === name && r.worst === 0 && r.red.length === 0 && r.frames > 30,
      `C3. ${theme}, daylight at ${name}: the edge light is ${c.join(",")} at ${u ? u.op : "none"}, never above 45 percent, named ${u ? u.day : "none"}, flashes ${r.worst} a second at 20 keys a second, ${r.red.length} red`);
    await ctx.close();
  }
  /* the carriage, in the workbench: it steps with each key that prints, returns after a line, and rings only with Sound on */
  for (const sound of ["off", "on"]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript(SOUNDS);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(BASE + "/keyboard/");
    await setAlive(p, "carriage", { soundTheme: sound === "on" ? "keyboard" : "off" });
    await p.goto(BASE + "/keyboard/");
    await p.waitForSelector("#tt-live-keyboard-svg .live-kb__carriage-head", { timeout: 10000 }).catch(() => {});
    await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    await p.focus("[data-kb-try]").catch(() => {});
    await p.waitForTimeout(300);
    const x0 = await headX(p);
    await typeLetters(p, 10, 12);
    await p.waitForTimeout(200);
    const x1 = await headX(p);
    await p.keyboard.press("Backspace");
    await p.waitForTimeout(150);
    const x2 = await headX(p);
    /* keys to the end of the line: it returns, and the bell is the one sound that is not a key's */
    await typeLetters(p, 50, 25);
    await p.waitForTimeout(500);
    const x3 = await headX(p);
    const bells = await bellsOf(p);
    chk(x0 === 0 && x1 > x0 && x2 < x1 && x2 > x0 && x3 < x1, `C3. ${theme}, carriage typewriter, Sound ${sound}: the carriage is at ${x0}, steps to ${x1} after ten keys, back to ${x2} after Backspace, and has returned to ${x3} after a line`);
    chk(sound === "on" ? bells >= 1 && bells <= 2 : bells === 0, `C3. ${theme}, carriage typewriter, Sound ${sound}: the bell rang ${bells} time${bells === 1 ? "" : "s"} (${sound === "on" ? "once for each return" : "never, with Sound off"})`);
    await ctx.close();
  }
  /* the carriage and the edge light of the rhythm board, read frame by frame at 20 keys a second */
  for (const kind of ["carriage", "rhythm"]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(BASE + "/keyboard/");
    await setAlive(p, kind);
    await p.goto(BASE + "/keyboard/");
    await p.waitForSelector(kind === "rhythm" ? "#tt-live-keyboard .live-kb__under--alive" : "#tt-live-keyboard-svg .live-kb__carriage-head", { timeout: 10000 }).catch(() => {});
    await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
    await p.focus("[data-kb-try]").catch(() => {});
    await p.waitForTimeout(300);
    await p.evaluate(GLOW_SAMPLER);
    await p.evaluate(() => { const h = document.querySelector("#tt-live-keyboard-svg .live-kb__carriage-head rect:last-child"); window.__headFills = []; const t = () => { if (window.__flashStop) return; if (h) window.__headFills.push(getComputedStyle(h).fill + "|" + getComputedStyle(h).opacity); requestAnimationFrame(t); }; requestAnimationFrame(t); });
    await typeLetters(p, 60, 20);
    await p.waitForTimeout(400);
    const r = await analyzeGlow(p);
    const fills = await p.evaluate(() => [...new Set(window.__headFills)]);
    const range = kind === "rhythm" ? r.under.reduce((a, x) => [Math.min(a[0], x.a), Math.max(a[1], x.a)], [1, 0]) : [0, 0];
    const moved = kind === "carriage" ? (await headX(p)) !== null : true;
    chk(r.worst <= F.MAX_FLASHES_PER_SECOND && r.red.length === 0 && r.frames > 30 && moved && (kind === "carriage" ? fills.length === 1 : r.maxUnder > 0.05 && r.maxUnder <= 0.451 && range[1] - range[0] > 0.04),
      `C3. ${theme}, ${kind === "rhythm" ? "rhythm board (it follows the keys; the quarters' radio plays nothing yet)" : "carriage typewriter"}, 20 keys a second: ${kind === "rhythm" ? `the edge light flashes ${r.worst} a second, between ${range[0].toFixed(2)} and ${range[1].toFixed(2)}, never above 45 percent (${r.maxUnder.toFixed(2)})` : `the carriage keeps one color (${fills.length}) and nothing flashes (${r.worst})`}, ${r.red.length} red, ${r.frames} frames`);
    if (kind === "rhythm") {
      /* it settles: with no key for four seconds it stops drawing */
      await p.waitForTimeout(4300);
      const quiet = await p.evaluate(() => new Promise((done) => { const u = document.querySelector("#tt-live-keyboard .live-kb__under--alive"); let n = 0; const mo = new MutationObserver((l) => { n += l.length; }); mo.observe(u, { attributes: true }); setTimeout(() => { mo.disconnect(); done(n); }, 1000); }));
      chk(quiet === 0, `C3. ${theme}, rhythm board: four seconds after the last key it draws nothing (${quiet} changes in a second)`);
    }
    await ctx.close();
  }
}
/* Where it plays: Calm holds one frame during a test, Effects plays; reduced motion holds one frame everywhere. */
{
  for (const [how, ctxOpts, prefs] of [["Calm", {}, { keyboardEffects: "calm" }], ["Effects", {}, { keyboardEffects: "effects" }], ["motion reduced by the device", { reducedMotion: "reduce" }, { keyboardEffects: "effects" }], ["motion reduced by the switch", {}, { keyboardEffects: "effects", keyboardStill: true }]]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...ctxOpts });
    await ctx.addInitScript(SOUNDS);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(BASE + "/practice/");
    await setAlive(p, "carriage", { soundTheme: "keyboard", ...prefs });
    await p.goto(BASE + "/practice/?mode=words&words=60");
    await ready(p);
    await p.waitForSelector("#tt-live-keyboard-svg .live-kb__carriage-head", { timeout: 10000 }).catch(() => {});
    await p.click("#tt-stage").catch(() => {});
    await p.waitForTimeout(300);
    const a = await headX(p);
    await typeRun(p, 12, 10, false);
    await p.waitForTimeout(250);
    const b = await headX(p);
    const still = how === "Calm" || /reduced/.test(how);
    const moves = !still;
    chk(still ? b === a : b > a, `C3. ${how}, during a test: the carriage ${still ? "holds still" : "steps along"} (${a} then ${b})`);
    if (still) { const bells = await bellsOf(p); chk(bells === 0, `C3. ${how}: no bell rings, since the carriage never returns (${bells})`); }
    await ctx.close();
  }
  /* daylight: Calm keeps the edge light at the color of the moment through a test, and nothing eases */
  for (const [how, ctxOpts, prefs] of [["Calm", {}, { keyboardEffects: "calm" }], ["motion reduced", { reducedMotion: "reduce" }, { keyboardEffects: "effects" }]]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...ctxOpts });
    await ctx.addInitScript(CLOCK(12));
    const p = await ctx.newPage();
    await p.goto(BASE + "/practice/");
    await setAlive(p, "daylight", prefs);
    await p.goto(BASE + "/practice/?mode=words&words=60");
    await ready(p);
    await p.waitForSelector("#tt-live-keyboard .live-kb__under--alive", { timeout: 10000 }).catch(() => {});
    await p.click("#tt-stage").catch(() => {});
    await typeRun(p, 6, 8, false);
    const tr = await p.evaluate(() => getComputedStyle(document.querySelector("#tt-live-keyboard .live-kb__under--alive")).transitionDuration);
    chk(tr.split(",").every((x) => parseFloat(x) < 0.001), `C3. daylight, ${how}, during a test: the edge light does not ease (transition ${tr})`);
    await ctx.close();
  }
  /* reduced motion: the rhythm board holds one steady frame while keys are pressed */
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    await p.goto(BASE + "/keyboard/");
    await setAlive(p, "rhythm");
    await p.goto(BASE + "/keyboard/");
    await p.waitForSelector("#tt-live-keyboard .live-kb__under--alive", { timeout: 10000 }).catch(() => {});
    await p.focus("[data-kb-try]").catch(() => {});
    await p.evaluate(() => { const u = document.querySelector("#tt-live-keyboard .live-kb__under--alive"); window.__alN = 0; new MutationObserver((l) => { window.__alN += l.length; }).observe(u, { attributes: true }); });
    await typeLetters(p, 20, 10);
    await p.waitForTimeout(500);
    const n = await p.evaluate(() => window.__alN);
    chk(n === 0, `C3. with motion reduced, the rhythm board holds one still frame while keys are pressed (${n} changes)`);
    await ctx.close();
  }
}

/* Still: the marks show, nothing moves. */
for (const how of ["the switch in Settings", "the device asking for reduced motion"]) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: how === "the switch in Settings" ? "no-preference" : "reduce" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next", keyboardStill: how === "the switch in Settings" });
  await p.goto(BASE + "/practice/?mode=words&words=60");
  await ready(p);
  await p.click("#tt-stage").catch(() => {});
  await p.waitForTimeout(300);
  await p.evaluate(SAMPLER);
  await typeRun(p, 12, 4, true);
  await p.waitForTimeout(300);
  const r = await analyze(p);
  chk(r.marks.missed > 0 && r.marks.wrong > 0 && r.shakeMoved === 0, `C. with ${how}, a mistake shows its marks (${r.marks.missed} meant, ${r.marks.wrong} pressed) and no key moves (${r.shakeMoved} frames moved)`);
  await ctx.close();
}
{
  /* And, as a check on the check, with motion allowed the shake does move. */
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "no-preference" });
  const p = await ctx.newPage();
  await setPrefs(p, { showVirtualKeyboard: true, keyboardMode: "next", keyboardStill: false });
  await p.goto(BASE + "/practice/?mode=words&words=60");
  await ready(p);
  await p.click("#tt-stage").catch(() => {});
  await p.waitForTimeout(300);
  await p.evaluate(SAMPLER);
  await typeRun(p, 12, 4, true);
  await p.waitForTimeout(300);
  const r = await analyze(p);
  chk(r.shakeMoved > 0, `C. with motion allowed, the pressed key shakes (${r.shakeMoved} frames moved), so the still check above can fail`);
  await ctx.close();
}
chk(errors.length === 0, "C. no page error", errors.slice(0, 3).join(" | "));

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
