#!/usr/bin/env node
/* The bridge from one layout to another (engine/bridge.js; plans/
   keyboards-free.md, release 5). For every pair a person can cross: each step
   is a whole layout, no letter is lost or typed by two keys, a letter that is
   home stays home, at most four move at once, and the last step is the new
   layout. And a pretend typist goes the whole way on six pairs.

   Then the page (src/bridge.njk): a crossing is begun, practiced, taken a step
   further and back, stopped, and finished, and a run on a step is typed by the
   keys the step gives, without the computer's layout being changed.

   BASE_URL=http://127.0.0.1:8765 node scripts/check-layout-bridge.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";
import { bridgeOf, begin, noteRun, stepReady, standing, toStep, movedSoFar, kept } from "../src/assets/js/engine/bridge-progress.js";
import { LAYOUT_LIST, LAYOUTS, getLayout, layoutTitle, translateCode, keyCellFor } from "../src/assets/js/engine/layouts.js";
import { canCross, stepsBetween, stepId, readStep, isStep } from "../src/assets/js/engine/bridge.js";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };
const ids = LAYOUT_LIST.map((l) => l.id).filter((x) => getLayout(x));
const once = (l) => { const n = {}; for (const k of Object.values(l.codes)) if (/^\p{L}$/u.test(k.base)) n[k.base] = (n[k.base] || 0) + 1; return n; };
const at = (keys) => { const o = {}; for (const [c, v] of Object.entries(keys)) { const b = Array.isArray(v) ? v[0] : v.base; if (b && !(b in o)) o[b] = c; } return o; };
const bad = []; let pairs = 0, most = 0, longest = 0;
for (const a of ids) for (const b of ids) {
  const A = getLayout(a), B = getLayout(b);
  if (!canCross(A, B)) continue;
  pairs++;
  const S = stepsBetween(A, B), na = once(A), nb = once(B), both = Object.keys(na).filter((c) => na[c] === 1 && nb[c] === 1), goal = at(B.codes);
  let was = at(A.codes); const home = new Set(both.filter((c) => was[c] === goal[c]));
  longest = Math.max(longest, S.length);
  S.forEach((s, i) => {
    const now = at(s.keys), all = Object.values(s.keys).map((k) => k[0]);
    for (const c of both) if (all.filter((x) => x === c).length !== 1) bad.push(`${a} to ${b}, step ${i + 1}: ${c} is on ${all.filter((x) => x === c).length} keys`);
    const went = both.filter((c) => was[c] !== now[c]);
    most = Math.max(most, went.length);
    if (!s.marks) for (const c of went) if (home.has(c)) bad.push(`${a} to ${b}, step ${i + 1}: ${c} left its place`);
    for (const c of s.moved) { if (now[c] !== goal[c]) bad.push(`${a} to ${b}, step ${i + 1}: ${c} is said to be home and is not`); home.add(c); }
    was = now;
  });
  for (const c of both) if (!home.has(c) || was[c] !== goal[c]) bad.push(`${a} to ${b}: ${c} never got home`);
  const end = S[S.length - 1];
  for (const [c, k] of Object.entries(B.codes)) if (!end.keys[c] || end.keys[c][0] !== k.base) { bad.push(`${a} to ${b}: the last step is not ${b}`); break; }
}
chk(pairs > 1000 && !bad.length, `${pairs} pairs of layouts, step by step: every letter on one key, and home for good once it is home`, bad.slice(0, 6).join("; "));
chk(most <= 4 && longest <= 18, `at most ${most} letters move at once, and the longest way is ${longest} steps`);
chk(!canCross(getLayout("qwerty"), getLayout("russian")) && !canCross(getLayout("qwerty"), getLayout("qwerty")) && !stepsBetween(getLayout("qwerty"), getLayout("greek")).length, "there is no bridge to another alphabet, or to where you are");

console.log("\nA step is a layout");
const id = stepId("qwerty", "dvorak", 1), L = getLayout(id);
chk(!!L && L.id === id && layoutTitle(id) === "QWERTY to Dvorak, step 1" && Array.isArray(LAYOUTS[id]) && LAYOUTS[id].length === 4, "it is made from its address", JSON.stringify(L && L.name));
chk(!LAYOUT_LIST.some((l) => isStep(l.id)) && !Object.keys(LAYOUTS).some(isStep), "and is in none of the lists a person chooses from");
const H = keyCellFor("h", id), D = keyCellFor("h", "dvorak");
chk(H && D && H.code === D.code && translateCode(id, H.code, false) === "h" && translateCode(id, H.code, true) === "H", "its keys type what it says, capitals too");
chk(["qwerty~dvorak~0", "qwerty~dvorak~99", "qwerty~qwerty~1", "qwerty~none~1", "~~1", "qwerty~dvorak", "<b>~x~1"].every((x) => getLayout(x) === null && LAYOUTS[x] === undefined) && readStep("qwerty-uk~dvorak-uk~2").to === "dvorak-uk", "an address that names no step is no layout");

console.log("\nThe whole way");
for (const [a, b] of [["qwerty", "dvorak"], ["qwerty", "colemak"], ["qwerty", "workman"], ["azerty", "bepo"], ["qwertz", "neo"], ["dvorak", "qwerty"]]) {
  if (!getLayout(a) || !getLayout(b)) { chk(false, `${a} and ${b} are layouts`); continue; }
  const S = stepsBetween(getLayout(a), getLayout(b)); let wrong = "";
  /* A typist who looks at the drawing presses the key it shows. */
  for (let n = 1; n <= S.length; n++) for (const c of "the quick brown fox jumps over a lazy dog") { if (c === " ") continue; const s = stepId(a, b, n), cell = keyCellFor(c, s); if (!cell || translateCode(s, cell.code, false) !== c) wrong ||= `step ${n}, ${c}`; }
  chk(S.length > 1 && !wrong, `${getLayout(a).name} to ${getLayout(b).name}: ${S.length} steps, and every sentence can be typed on each`, wrong);
}
console.log("\nWhen a letter is ready");
{
  const b = () => bridgeOf({ bridge: begin("qwerty", "dvorak") }), run = (n, ms, ok = () => true, chs = "hd") => Array.from({ length: n }, (_, i) => [...chs].map((ch) => ({ ch, ok: ok(i), ms }))).flat();
  const rest = Array.from({ length: 60 }, () => ({ ch: "a", ok: true, ms: 200 }));
  chk(!stepReady(b()) && !stepReady(noteRun(b(), [...rest, ...run(19, 200)])) && stepReady(noteRun(b(), [...rest, ...run(20, 200)])), "after 20 presses, and no fewer");
  chk(!stepReady(noteRun(b(), [...rest, ...run(20, 200, (i) => i > 1)])), "not with two wrong in twenty");
  chk(!stepReady(noteRun(b(), [...rest, ...run(20, 300)])) && stepReady(noteRun(b(), [...rest, ...run(20, 260)])), "not while much slower than the letters that stayed, and no number of the site's comes into it");
  const on = bridgeOf({ bridge: toStep(noteRun(b(), run(30, 200, () => true, "hdjec")), 2) });
  chk(on.n === 2 && on.id === "qwerty~dvorak~2" && !on.keys.e && !on.keys.c && on.keys.h && movedSoFar(on).has("h"), "a letter that moves again starts again, and the others keep what they have", JSON.stringify(on.keys));
  chk(bridgeOf({ bridge: { from: "qwerty", to: "russian", n: 2 } }) === null && bridgeOf({ bridge: { from: "qwerty~dvorak~1", to: "dvorak" } }) === null && bridgeOf({}) === null && bridgeOf({ bridge: { from: "qwerty", to: "dvorak", n: 999, keys: { h: [1, 2], "<": [1, 0, 1, 1] } } }).n === 13, "what a profile holds is cleaned");
}

const BASE = process.env.BASE_URL;
if (!BASE) console.log("\nBASE_URL is not given, so the page is not looked at.");
else {
  console.log("\nThe page");
  const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH }), errors = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), p = await ctx.newPage();
  await pageModules(ctx);
  p.on("pageerror", (e) => errors.push(e.message));
  const line = () => p.locator("#br-line").textContent();
  const me = () => p.evaluate(async () => { const q = (await import(__mod("/assets/js/profiles.js"))).getActive(); return { layout: q.settings.layout, b: q.preferences.bridge || null, last: (q.sessions || []).at(-1) || null }; });
  const open = async () => { await p.goto(`${BASE}/lessons/layout/`, { waitUntil: "load" }); await p.waitForSelector("#br-room button, #br-room a", { timeout: 15000 }); };
  await open();
  await p.selectOption("#br-to", "dvorak");
  await p.locator("#br-steps").evaluate((s) => { s.value = 4; s.dispatchEvent(new Event("input")); });
  chk((await line()) === "Step 4 of 13: G and U reach their new places." && (await me()).layout === "qwerty", "the slider shows a step and changes nothing", await line());
  const small = await p.evaluate(() => [...document.querySelectorAll("#br-room button, #br-room a, #br-room select, #br-room input")].filter((e) => e.getBoundingClientRect().height < 43.9).map((e) => e.id));
  chk(!small.length && (await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)), "on a phone every control is 44 px tall and nothing runs off the side", small.join());
  await p.click("#br-start");
  let m = await me();
  chk(m.layout === "qwerty~dvorak~1" && m.b.n === 1 && (await line()) === "Step 1 of 13. H and D moved. J waits where you see it, and will move again.", "Start moves the first letters, and says which", await line());
  chk((await p.locator(".is-moved").count()) === 2, "and marks them on the keyboard", String(await p.locator(".is-moved").count()));
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.goto(BASE + (await p.getAttribute("#br-practice", "href")), { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0, null, { timeout: 20000 });
  await p.waitForTimeout(400);
  const text = await p.evaluate(() => window.__tt.targetArr.join(""));
  chk((text.match(/[hdj]/g) || []).length > text.length / 12, "Practice gives words with the letters that moved");
  for (const ch of text) await p.keyboard.press(ch === " " ? "Space" : /[a-z]/i.test(ch) ? keyCellFor(ch.toLowerCase(), id).code : ch);
  for (let i = 0; i < 40 && !(((await me()).b || {}).keys || {}).h; i++) await p.waitForTimeout(150);
  m = await me();
  chk(m.last && m.last.layout === id && m.last.acc === 100 && m.b.keys.h && m.b.keys.h[0] > 0 && m.b.rest[0] > 0, "typed by the keys the step gives, the run is all right, is marked with the step, and its letters are counted", JSON.stringify([m.last && [m.last.layout, m.last.acc], m.b]));
  await open();
  await p.click("#br-next");
  chk((await me()).layout === "qwerty~dvorak~2" && /^Step 2 of 13\. E and J moved\./.test(await line()), "the next step moves the next letters", await line());
  await p.click("#br-back");
  chk((await me()).layout === id, "Back a step goes back");
  await p.evaluate(async () => { const x = await import(__mod("/assets/js/profiles.js")); x.updateActive((q) => { q.settings.layout = "colemak"; return q; }); });
  await open();
  chk(/you type on Colemak now/.test(await line()) && (await p.locator("#br-practice").textContent()) === "Go back to step 1", "a layout chosen elsewhere is told, with the way back", await line());
  await p.click("#br-practice");
  chk((await me()).layout === id, "which puts the step back");
  await p.click("#br-stop");
  m = await me();
  chk(m.layout === "qwerty" && !m.b, "Stop puts the person back on their own layout");
  await p.evaluate(async () => { const x = await import(__mod("/assets/js/profiles.js")); x.updateActive((q) => { q.settings.layout = "qwerty~dvorak~13"; q.preferences = { ...q.preferences, bridge: { from: "qwerty", to: "dvorak", n: 13, keys: {}, rest: [0, 0, 0, 0] } }; return q; }); });
  await open();
  chk((await p.locator("#br-next").textContent()) === "Finish: Dvorak", "the last step has an end");
  await p.click("#br-next");
  m = await me();
  chk(m.layout === "dvorak" && !m.b && /^You have crossed\. You type on Dvorak now\.$/.test(await line()), "and past it the person has the new layout itself", await line());
  chk(!errors.length, "no page error", errors.slice(0, 3).join(" | "));
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
