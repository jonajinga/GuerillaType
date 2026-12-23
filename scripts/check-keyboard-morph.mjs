#!/usr/bin/env node
/* The morph (viz/morph.js; plans/keyboards-free.md, release 1). For every
   layout and every form: when the keyboard is drawn again, each letter starts
   from the very place it had on the screen and ends in the place the new
   drawing gives it, no key is left over or lost, and nothing moves in a run or
   with less motion asked for.

   BASE_URL=http://127.0.0.1:8765 node scripts/check-keyboard-morph.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";

const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH });
const errors = [];
async function page(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", ...opts });
  await pageModules(ctx);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(`${BASE}/keyboard/`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20, null, { timeout: 20000 });
  await p.waitForTimeout(1500);
  return p;
}

/* Walk through layouts or forms in the page. Each step is drawn, looked at
   while it has not moved yet, ended, and looked at again. */
const walk = (p, steps) => p.evaluate(async (steps) => {
  const L = await import(__mod("/assets/js/viz/live-keyboard.js")), M = await import(__mod("/assets/js/viz/morph.js"));
  const svg = document.getElementById("tt-live-keyboard-svg"), bad = [];
  const letters = () => {
    const out = new Map(), twice = new Set();
    for (const g of svg.querySelectorAll(":scope > .live-kb__key--char")) {
      const r = g.querySelector(".live-kb__wall").getBoundingClientRect(), k = (g.dataset.base || "").toLowerCase();
      if (out.has(k)) twice.add(k);
      if (k) out.set(k, [r.x + r.width / 2, r.y + r.height / 2]);
    }
    /* A letter on two keys of a layout has no one place to follow. */
    for (const k of twice) out.delete(k);
    return out;
  };
  const off = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const stage = { round: null };
  let moved = 0;
  L.mountLiveKeyboard("qwerty", { shape: "staggered", labels: "lower", keys: "numbers", stage });
  for (const [layout, look] of steps) {
    M.finish();
    const was = letters();
    L.mountLiveKeyboard(layout, { labels: "lower", keys: "numbers", stage, ...look });
    const name = `${layout} ${look.board || look.shape}`;
    if (!M.morphing()) { bad.push(`${name}: did not move`); continue; }
    M.seek(0);
    const start = letters();
    for (const [k, at] of was) if (start.has(k) && off(at, start.get(k)) > 2) { bad.push(`${name}: ${k} starts ${Math.round(off(at, start.get(k)))} px away`); break; }
    M.seek(1);
    const end = letters();
    if (M.morphing() || svg.querySelector(".live-kb__ghosts") || svg.getAnimations({ subtree: true }).some((a) => !a.animationName)) bad.push(`${name}: something still moves`);
    for (const g of svg.querySelectorAll(":scope > .live-kb__key")) if (getComputedStyle(g).opacity !== "1") { bad.push(`${name}: a key is not shown`); break; }
    M.forget();
    L.mountLiveKeyboard(layout, { labels: "lower", keys: "numbers", stage, ...look });
    if (M.morphing()) bad.push(`${name}: the same drawing moved`);
    const plain = letters();
    if (plain.size !== end.size) bad.push(`${name}: ${end.size} letters, and ${plain.size} drawn afresh`);
    for (const [k, at] of plain) if (!end.has(k) || off(at, end.get(k)) > 0.5) { bad.push(`${name}: ${k} ends out of place`); break; }
    moved++;
  }
  return { bad, moved };
}, steps);

console.log("\nEvery layout, and every form");
{
  const p = await page();
  const { ids, boards, shapes } = await p.evaluate(async () => {
    const [A, B, G] = await Promise.all([import(__mod("/assets/js/engine/layouts.js")), import(__mod("/assets/js/viz/board-forms.js")), import(__mod("/assets/js/viz/keyboard-geometry.js"))]);
    return { ids: A.LAYOUT_LIST.map((l) => l.id).filter((x) => x !== "numpad"), boards: B.BOARD_FORMS, shapes: G.KB_SHAPES };
  });
  const from = ids.filter((x) => x !== "qwerty");
  const a = await walk(p, [...from.map((id) => [id, { shape: "staggered" }]), ["qwerty", { shape: "staggered" }]]);
  chk(!a.bad.length && a.moved === ids.length, `${ids.length} layouts, one after another: each letter starts where it was and ends where it belongs`, a.bad.slice(0, 6).join("; "));
  for (const id of ["dvorak", "qwertz", "russian"]) {
    const look = [...shapes.slice(1).map((shape) => ({ shape })), ...boards.map((board) => ({ shape: "staggered", board })), { shape: "staggered" }];
    const f = await walk(p, [[id, { shape: "staggered" }], ...look.map((l) => [id, l])]);
    chk(!f.bad.length && f.moved === look.length + 1, `${id} through all ${shapes.length} shapes and ${boards.length} boards`, f.bad.slice(0, 6).join("; "));
  }
  await p.context().close();
}

console.log("\nOn the workbench");
{
  const p = await page();
  await p.click('details[data-part="board"] > summary');
  await p.selectOption("#wb-layout", "dvorak");
  await p.waitForTimeout(250);
  const mid = await p.evaluate(async () => (await import(__mod("/assets/js/viz/morph.js"))).morphing());
  await p.waitForTimeout(900);
  const end = await p.evaluate(async () => ({ on: (await import(__mod("/assets/js/viz/morph.js"))).morphing(), said: document.getElementById("wb-status").textContent, marks: document.querySelectorAll(".live-kb__key.is-moved").length, fn: (() => { const g = document.querySelector(".live-kb__fn .live-kb__cap"), r = g.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && !!t.closest(".live-kb__fn"); })(), kept: (await import(__mod("/assets/js/profiles.js"))).getActive().settings.layout }));
  chk(mid && !end.on, "a new layout moves the keys, and they come to rest");
  chk(end.said === "Layout: Dvorak. 33 keys moved, and 14 stayed." && end.marks === 33 && end.kept === "dvorak", "it says how many moved and how many stayed, marks those that moved, and keeps the layout", JSON.stringify(end));
  chk(end.fn, "the Fn key is still on top of the case afterwards");
  await p.locator("#wb-change").evaluate((i) => { i.value = 50; i.dispatchEvent(new Event("input")); });
  chk(await p.evaluate(async () => (await import(__mod("/assets/js/viz/morph.js"))).morphing()), "the slider holds the keyboard halfway");
  await p.focus("#wb-try-input");
  await p.keyboard.press("p");
  await p.waitForTimeout(120);
  chk(await p.evaluate(async () => !(await import(__mod("/assets/js/viz/morph.js"))).morphing() && !document.querySelector(".is-moved")), "the next key puts every key in its place and takes the marks off");
  await p.context().close();
}

console.log("\nStill where it should be");
{
  const p = await page({ reducedMotion: "reduce" });
  await p.click('details[data-part="board"] > summary');
  await p.selectOption("#wb-layout", "colemak");
  const r = await p.evaluate(async () => ({ on: (await import(__mod("/assets/js/viz/morph.js"))).morphing(), e: document.querySelector('.live-kb__key[data-base="e"]').dataset.code }));
  chk(!r.on && r.e === "KeyK", "with less motion the keys are simply in their new places", JSON.stringify(r));
  await p.context().close();
  const q = await page();
  const run = await q.evaluate(async () => {
    const L = await import(__mod("/assets/js/viz/live-keyboard.js")), M = await import(__mod("/assets/js/viz/morph.js"));
    document.body.setAttribute("data-running", "");
    L.mountLiveKeyboard("dvorak", { shape: "staggered", labels: "lower", keys: "numbers" });
    return M.morphing();
  });
  chk(!run, "during a run nothing moves");
  await q.context().close();
}
chk(!errors.length, "no page error", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
