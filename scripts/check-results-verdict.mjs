#!/usr/bin/env node
/* The one line under the speed on the results card
   (util/results-verdict.js; the owner, December 22, 2026):

     A. Its words, without a browser: a new best and what it beat; how far
        the run was under or over your usual; "About your usual" within two
        percent; and in every unit the gap is the difference of the two
        figures shown.
     B. On the card, at 390 and 1440 px: exactly one such line, right under
        the speed and over the other figures, or none before there are three
        runs to compare. A slower run is in neutral ink, never red, and the
        old chips of best and usual are gone.
     C. A run that sets no best has no verdict, and its reason stands under
        the figures; the setup is the only line over the speed.

   Usage: BASE_URL=http://127.0.0.1:PORT npm run results-verdict */
import { chromium } from "./lib/gate-browser.mjs";
import { againstUsual, gainOver, middleOf } from "../src/assets/js/util/results-verdict.js";
import { speedValue } from "../src/assets/js/util/speed-unit.js";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, label, detail = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail !== "" ? "\n        " + String(detail).slice(0, 400) : ""}`); };

console.log("A. the words");
{
  const say = (v) => (v ? [v.gap, v.rest].filter(Boolean).join(" ") : null);
  chk(say(againstUsual(62.44, 78.84, "wpm", 2)) === "16.40 wpm under your usual, 78.84 wpm", "a slower run", say(againstUsual(62.44, 78.84, "wpm", 2)));
  chk(say(againstUsual(80.04, 76.02, "wpm", 2)) === "4.02 wpm over your usual, 76.02 wpm", "a faster one", say(againstUsual(80.04, 76.02, "wpm", 2)));
  chk([98.0, 99, 100, 101, 102.0].every((x) => say(againstUsual(x, 100, "wpm", 2)) === "About your usual") && [97.9, 102.1].every((x) => /your usual, 100\.00 wpm$/.test(say(againstUsual(x, 100, "wpm", 2)))), "within two percent, About your usual, and not beyond");
  chk(say(againstUsual(10.4, 9.6, "wpm", 0)) === "About your usual", "two whole figures that read the same are about the same", say(againstUsual(10.4, 9.6, "wpm", 0)));
  chk(againstUsual(80, 0, "wpm", 2) === null && gainOver(80, 0, "wpm", 2) === null && gainOver(70, 80, "wpm", 2) === null, "with nothing to compare, nothing");
  let off = 0;
  for (const unit of ["wpm", "cpm", "wps", "cps", "wph"]) for (const places of [0, 2]) for (let i = 1; i < 200; i++) {
    const a = 20 + i * 1.237, b = 260 - i * 1.113, v = againstUsual(a, b, unit, places);
    if (!v.gap) continue;
    const n = (t) => Number((/[\d,.]*\d/.exec(t) || ["NaN"])[0].replace(/,/g, "")), shown = n(v.rest.split(", ")[1]);
    const now = n((v.side === "over" ? shown + n(v.gap) : shown - n(v.gap)).toFixed(places));
    const own = n(speedValue(a, unit, places));
    if (Math.abs(now - own) > 1e-6) off++;
  }
  chk(off === 0, "in every unit, whole or to two places, the figures shown add up", off);
  chk(middleOf([90, 10, 80]) === 80 && middleOf([1, 9, 3, 5]) === 4, "usual is the middle, so one bad day does not move it");
}

if (!B) { console.log("  SKIP  B and C need BASE_URL"); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); }

const browser = await chromium.launch();
async function type(p, delay = 60) {
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !window.__tt.finished);
  await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  await p.keyboard.type(t, { delay });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
}
const look = (p) => p.evaluate(() => {
  const q = (s) => document.querySelector(`#tt-results ${s}`), r = (e) => { const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right, h: b.height }; };
  const lines = [...document.querySelectorAll("#tt-results .results__lead--best")], v = q("#tt-verdict"), why = q("#tt-no-best"), title = q(".results__title"), side = q(".results__side");
  const color = (e) => getComputedStyle(e).color;
  return {
    n: lines.length, text: lines[0] ? lines[0].textContent.replace(/\s+/g, " ").trim() : "", side: v && v.dataset.side,
    under: lines[0] ? r(lines[0]).top >= r(title).bottom - 2 && r(lines[0]).bottom <= r(side).top + 1 : null,
    onCard: lines[0] ? [...lines[0].querySelectorAll("*")].every((e) => r(e).left >= r(q(".results__head")).left - 1 && r(e).right <= r(q(".results__head")).right + 1) : true,
    marks: lines[0] ? lines[0].querySelectorAll("svg").length : 0,
    ink: v ? [...new Set([v, ...v.querySelectorAll("*:not(svg *)")].map(color))].every((c) => { const m = c.match(/[\d.]+/g).map(Number); return /^rgb/.test(c) ? Math.max(...m.slice(0, 3)) - Math.min(...m.slice(0, 3)) <= 24 : true; }) : true,
    over: [...document.querySelectorAll("#tt-results .results__intro > *, #tt-results .results__head > *")].filter((e) => e.checkVisibility() && r(e).h > 2 && r(e).bottom <= r(title).top + 2).map((e) => e.textContent.trim()),
    why: why ? { after: r(why).top >= r(side).bottom - 1, text: why.textContent } : null,
    chips: /Your best here/.test(document.getElementById("tt-results").querySelector(".results__head").textContent),
  };
});
/* Three earlier runs at `wpm`, and a best no run here will beat. */
const seed = (p, wpm, best = 900) => p.evaluate(async ([wpm, best]) => {
  const m = await import("/assets/js/profiles.js?v=" + (window.__cssVersion || ""));
  m.updateActive((x) => {
    const base = x.sessions[0];
    const at = (w) => ({ ...base, wpm: w, raw: w, nc: undefined, pb: 0 });
    x.sessions = [wpm * 0.9, wpm, wpm * 1.4].map((w, i) => ({ ...at(w), id: `seed-${i}` }));
    for (const k of Object.keys(x.testBests || {})) x.testBests[k] = { ...x.testBests[k], wpm: best, nc: undefined, ms: undefined };
    return x;
  });
}, [wpm, best]);

await Promise.all([[390, 844, true], [1440, 900, false]].map(async ([w, h, phone]) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await ctx.newPage(), errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 160)));
  const next = () => p.evaluate(() => window.ttRestart());
  await p.goto(B + "/practice/?mode=words&words=10");
  await type(p);
  const first = await look(p);
  chk(first.n === 1 && first.under && first.onCard && !first.side, `B. ${w}: a first best is said under the speed, in one line`, JSON.stringify(first));
  chk(first.over.length === 1 && /10 words/.test(first.over[0]), `C. ${w}: the setup is the only line over the speed`, JSON.stringify(first.over));
  await next();
  await type(p, 90);
  const two = await look(p);
  chk(two.n === 0 && !two.chips, `B. ${w}: with one run before it, no line`, JSON.stringify(two));
  await seed(p, 400);
  await next();
  await type(p);
  const slow = await look(p);
  chk(slow.n === 1 && slow.side === "under" && /^\d+\.\d\d wpm under your usual, 400\.00 wpm$/.test(slow.text) && slow.marks === 1, `B. ${w}: a slower run says how far under your usual, with a line that falls`, JSON.stringify(slow));
  chk(slow.under && slow.onCard && slow.ink && !slow.chips, `B. ${w}: under the speed, whole, in neutral ink`, JSON.stringify(slow));
  await seed(p, 20);
  await next();
  await type(p);
  const quick = await look(p);
  chk(quick.n === 1 && quick.side === "over" && /^\d+\.\d\d wpm over your usual, 20\.00 wpm$/.test(quick.text) && quick.under && quick.ink, `B. ${w}: a faster run says how far over it`, JSON.stringify(quick));
  await seed(p, 20, 21);
  await next();
  await type(p);
  const best = await look(p);
  chk(best.n === 1 && !best.side && /^New personal best ?\d+\.\d\d wpm faster than your old best, 21\.00 wpm$/.test(best.text) && best.under, `B. ${w}: a new best takes the line's place, with what it beat`, JSON.stringify(best));
  await p.evaluate(() => window.ttRepeat());
  await type(p);
  const again = await look(p);
  chk(again.n === 0 && again.why && again.why.after && /^Saved\. The same words again/.test(again.why.text), `C. ${w}: a repeat has no verdict, and its reason is under the figures`, JSON.stringify(again));
  chk(again.over.length === 1, `C. ${w}: and nothing but the setup stands over the speed`, JSON.stringify(again.over));
  chk(errs.length === 0, `${w}: no page errors`, errs.join("; "));
  await ctx.close();
}));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
