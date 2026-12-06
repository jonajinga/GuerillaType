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
