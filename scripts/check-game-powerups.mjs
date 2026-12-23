#!/usr/bin/env node
/* Power-ups in Catch the Word (games/catch.js): do the two effects
   actually happen?

   A power-up is a bonus word: a target in a dashed box whose text names
   its effect. Every eighth catch brings one, freeze and clear in turn,
   in Classic and Sprint. This gate reads the round itself
   (window.__ttGame.snapshot()), not the markup:

     A. freeze: typed, the words stop where they are and nothing new
        falls, for 5 seconds of game time; then they fall again.
     B. clear: typed, every other word on screen is caught, the score
        moves by exactly the bonus word's points plus half of each
        cleared word's, and the catch count by one for each word.
     C. A bonus word that falls costs nothing: no life, no miss.
     D. Defuse has none, however many words are caught.
     E. The box is drawn in the theme's ink, at 3:1 or more against the
        stage, in Light and in Dark.

   The scoring rule is written out here again on purpose: an oracle that
   imports the code it checks agrees with any change to it.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-game-powerups.mjs */
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const mult = (c) => (c >= 20 ? 3 : c >= 10 ? 2 : c >= 5 ? 1.5 : 1);
const points = (w, c) => Math.round(10 * w.length * mult(c));

const browser = await chromium.launch();
const snap = (p) => p.evaluate(() => window.__ttGame.snapshot());
async function open(mode, scheme = "light") {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block", colorScheme: scheme });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(B + "/practice/game/?mode=" + mode, { waitUntil: "load" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame);
  await p.click("#game-start");
  await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 8000 });
  return { ctx, p, errors };
}
/* Catch every ordinary word, oldest first; leave bonus words alone. */
async function catchOne(p) {
  const s = await snap(p);
  if (s.state !== "play") return false;
  const w = s.words.filter((x) => !x.power).sort((a, b) => b.p - a.p)[0];
  if (!w) { await p.waitForTimeout(50); return false; }
  await p.keyboard.type(w.text, { delay: 5 });
  return true;
}
async function untilPower(p, kind, ms = 40000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const s = await snap(p);
    const pw = s.words.find((x) => x.power === kind);
    if (pw) return s;
    await catchOne(p);
  }
  return null;
}

const consts = { EVERY: 8, FREEZE_MS: 5000, CLEAR_PAYOUT: 0.5 };
{
  console.log("\nA and B. freeze, then clear (Classic)");
  const { ctx, p, errors } = await open("classic-endless");
  const pc = await p.evaluate(() => window.__ttGame.consts.POWER);
  chk(pc && pc.EVERY === consts.EVERY && pc.FREEZE_MS === consts.FREEZE_MS && pc.CYCLE.join() === "freeze,clear" && pc.MODES.join() === "classic,sprint,classic-endless", "the rule as the page states it: every 8 catches, freeze then clear, in Classic and Sprint", JSON.stringify(pc));
  const s0 = await untilPower(p, "freeze");
  chk(!!s0 && s0.caught >= consts.EVERY, "A. a freeze word comes after 8 catches", s0 && s0.caught);
  if (s0) {
    /* Make sure something else is falling, then type freeze. */
    const t0 = Date.now();
    while (Date.now() - t0 < 8000 && (await snap(p)).words.filter((x) => !x.power).length === 0) await p.waitForTimeout(50);
    await p.keyboard.type("freeze", { delay: 5 });
    await p.waitForTimeout(50);
    const a = await snap(p);
    await p.waitForTimeout(1500);
    const b = await snap(p);
    const banner = await p.evaluate(() => { const e = document.querySelector(".gx-catch__banner"); return e && !e.hidden ? e.textContent : ""; });
    const same = a.words.length > 0 && a.words.length === b.words.length && a.words.every((w, i) => b.words[i] && b.words[i].text === w.text && b.words[i].p === w.p);
    chk(a.frozen && b.frozen && same && /Frozen/.test(banner), "A. typed, the words stop where they are, nothing new falls, and the stage says Frozen", JSON.stringify({ frozen: a.frozen, n: a.words.length, after: b.words.length, banner }));
    await p.waitForFunction(() => !window.__ttGame.snapshot().frozen, null, { timeout: 8000 }).catch(() => {});
    const c = await snap(p);
    const thawMs = c.gameMs - a.gameMs;
    await p.waitForTimeout(400);
    const d = await snap(p);
    const moved = c.words.some((w) => { const x = d.words.find((y) => y.text === w.text); return x && x.p > w.p; });
    chk(!c.frozen && thawMs >= consts.FREEZE_MS - 100 && thawMs <= consts.FREEZE_MS + 600 && moved, "A. after 5 seconds of game time they fall again", JSON.stringify({ thawMs, moved }));
  }
  const s1 = await untilPower(p, "clear");
  chk(!!s1, "B. a clear word comes next");
  if (s1) {
    const t0 = Date.now();
    while (Date.now() - t0 < 8000 && (await snap(p)).words.filter((x) => !x.power).length < 2) await p.waitForTimeout(50);
    const before = await snap(p);
    const others = before.words.filter((x) => !x.power).map((x) => x.text);
    await p.keyboard.type("clear", { delay: 5 });
    await p.waitForTimeout(80);
    const after = await snap(p);
    const comboAfter = before.combo + 1;
    const want = points("clear", comboAfter) + others.reduce((n, w) => n + Math.round(points(w, comboAfter) * consts.CLEAR_PAYOUT), 0);
    const gone = others.every((w) => !after.words.some((x) => x.text === w));
    chk(others.length >= 1 && gone, "B. typed, every other word on screen is caught", JSON.stringify({ others, left: after.words.map((x) => x.text) }));
    chk(after.score - before.score === want && after.caught - before.caught === others.length + 1, "B. the score moves by the bonus word's points and half of each cleared word's; the count by one for each", JSON.stringify({ got: after.score - before.score, want, caught: after.caught - before.caught }));
  }
  chk(errors.length === 0, "no page errors", errors.join(" | "));
  await ctx.close();
}

{
  console.log("\nC. a bonus word that falls costs nothing (Sprint)");
  const { ctx, p, errors } = await open("sprint");
  const s0 = await untilPower(p, "freeze");
  if (s0) {
    /* This one word: another bonus word may come before it has fallen. */
    const missed0 = s0.missed, it = s0.words.find((x) => x.power === "freeze").text;
    const t0 = Date.now();
    let gone = false;
    while (Date.now() - t0 < 15000) {
      const s = await snap(p);
      if (!s.words.some((x) => x.power && x.text === it)) { gone = true; break; }
      await catchOne(p);
    }
    const s = await snap(p);
    chk(gone && s.missed === missed0 && !s.frozen, "C. it falls, and no miss is counted and nothing is frozen", JSON.stringify({ it, gone, missed0, missed: s.missed, state: s.state, words: s.words.filter((x) => x.power) }));
  } else chk(false, "C. a bonus word came in Sprint");
  chk(errors.length === 0, "no page errors", errors.join(" | "));
  await ctx.close();
}

{
  console.log("\nD. Defuse has none");
  const { ctx, p } = await open("defuse-endless");
  let seen = false;
  const t0 = Date.now();
  while (Date.now() - t0 < 25000) {
    const s = await snap(p);
    if (s.words.some((x) => x.power)) seen = true;
    if (s.caught >= 12 || s.state !== "play") break;
    const w = s.words[0];
    if (w) await p.keyboard.type(w.text, { delay: 5 }); else await p.waitForTimeout(60);
  }
  const s = await snap(p);
  chk(!seen && s.caught >= 12, "D. twelve words defused, and no bonus word among them", JSON.stringify({ caught: s.caught }));
  await ctx.close();
}

for (const scheme of ["light", "dark"]) {
  console.log(`\nE. the box, ${scheme}`);
  const { ctx, p } = await open("classic-endless", scheme);
  const s0 = await untilPower(p, "freeze");
  const e = s0 && await p.evaluate(() => {
    const el = document.querySelector(".gx-fall--power");
    if (!el) return null;
    const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
    const border = getComputedStyle(el).borderTopColor, bg = getComputedStyle(document.body).backgroundColor;
    const [a, b] = [lum(border), lum(bg)].sort((x, y) => y - x);
    return { border, bg, ratio: +((a + 0.05) / (b + 0.05)).toFixed(2), style: getComputedStyle(el).borderTopStyle, text: el.textContent };
  });
  chk(!!e && e.style === "dashed" && e.ratio >= 3 && /freeze/.test(e.text), `E. a dashed box at 3:1 or more in ${scheme}`, JSON.stringify(e));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
