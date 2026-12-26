#!/usr/bin/env node
/* A board built key by key, and one shaped to the hands (viz/free-board.js,
   keyboards/hand-form.js, keyboards/hand-measure.js, pages/keyboard-free.js;
   plans/keyboards-free.md, releases 3 and 4).

   BASE_URL=http://127.0.0.1:8765 node scripts/check-free-board.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";
import { BOARD_FORMS, boardCaps, lineFrom } from "../src/assets/js/viz/board-forms.js";
import { know, readPlaces, writePlaces, cover, cleanFree, isFreeId, FREE_MAX, LINE_MAX, UNIT } from "../src/assets/js/viz/free-board.js";
import { handPlaces, HAND_LIMITS } from "../src/assets/js/keyboards/hand-form.js";
import { readHand, together } from "../src/assets/js/keyboards/hand-measure.js";
import { LAYOUT_LIST, getLayout } from "../src/assets/js/engine/layouts.js";
import { cleanKeyboard } from "../src/assets/js/keyboards/build.js";
import { wornFor } from "../src/assets/js/keyboards/parts.js";

const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };
const covers = (ps) => { const out = []; for (let i = 0; i < ps.length; i++) for (let j = 0; j < i; j++) if (cover(ps[i], ps[j])) out.push(`${ps[i].key} and ${ps[j].key}`); return out; };

console.log("\nThe places");
{
  const bad = []; let longest = 0;
  for (const f of BOARD_FORMS) for (const l of ["qwerty", "qwertz", "dvorak", "russian", "abnt2"]) {
    const line = lineFrom(f, l), ps = readPlaces(line); longest = Math.max(longest, line.length);
    if (!ps || writePlaces(ps) !== line) { bad.push(`${f} in ${l} is not read back as it was written`); continue; }
    know("free-gate1", line);
    const a = boardCaps(f, l).caps, b = boardCaps("free-gate1", l).caps;
    if (a.length !== b.length) bad.push(`${f} in ${l} has ${b.length} keys for ${a.length}`);
    a.forEach((c, i) => { if (c.base !== b[i].base || Math.abs(c.y - b[i].y) > 0.02 || (!c.notch && Math.abs(c.x - b[i].x) > 0.02)) bad.push(`${f} in ${l}: ${c.id} is elsewhere`); });
    if (covers(ps).length) bad.push(`${f} in ${l}: ${covers(ps)[0]} cover one another`);
  }
  chk(!bad.length, "a board begun from any of the seven forms is that form, key for key, in five layouts", bad.slice(0, 5).join("; "));
  chk(longest < 2048 && LINE_MAX === 4096, `the longest of them is ${longest} letters long`);
  const ten = Array.from({ length: 10 }, (_, i) => `F${i + 1},${i * 64},0`).join(";");
  chk(!!readPlaces(ten) && ["", ten.replace("F1,", "F2,"), ten + ";<b>,0,0", ten + ";F11,x,0", ten + ";F11,99999,0", ten + ";F11,0,64,9000", ten + ";F11,0,64,64,64,200", ten + ";F11,0,64,64,64,5,1", ten.split(";").slice(1).join(";"), Array.from({ length: 121 }, (_, i) => `K${i},0,${i}`).join(";"), null, 7].every((x) => readPlaces(x) === null), "a line that is not a board is refused: a key twice, a word, a number out of reach, too few, too many");
  const many = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`free-abc${i}`, ten]));
  chk(Object.keys(cleanFree({ ...many, "keyboard-form-60": ten, __proto__: ten })).length === FREE_MAX && !isFreeId("free-<b>") && !isFreeId("keyboard-free-1"), "a profile keeps at most six");
  /* What an older page does to a build that wears one. */
  const kb = cleanKeyboard({ active: "b1", builds: [{ id: "b1", name: "Everyday", parts: ["free-abc1", "keyboard-caps-olive"], settings: {} }] });
  chk(kb.builds[0].parts.includes("free-abc1") && wornFor({ preferences: { keyboard: kb } }).form === "" && wornFor({ preferences: { keyboard: kb, freeBoards: many } }).form === "free-abc1", "a build keeps the id of a board the page does not know, and draws the plain one");
}

console.log("\nShaped to the hands");
{
  const bad = [], tries = [];
  for (const angle of [0, 12, 30]) for (const gap of HAND_LIMITS.gap) for (const fan of [0, 0.5, 1]) for (const thumb of HAND_LIMITS.thumb) for (const heights of [undefined, [1.6, 0.5, 0, 0.5], [0, 0, 0, 0]]) for (const extra of [false, true]) tries.push({ angle, gap, fan, thumb, heights, extra });
  for (const t of tries) { const ps = readPlaces(writePlaces(handPlaces(t))); if (!ps) bad.push(`${JSON.stringify(t)} is no board`); else if (covers(ps).length) bad.push(`${JSON.stringify(t)}: ${covers(ps)[0]}`); }
  chk(!bad.length, `${tries.length} hands, from the least angle to the most: no key covers another`, `${bad.length}: ${bad.slice(0, 4).join("; ")}`);
  const lost = [];
  for (const l of LAYOUT_LIST) { const lay = getLayout(l.id); if (!lay) continue; const iso = !!(lay.codes.IntlBackslash && lay.codes.IntlBackslash.base), have = new Set(handPlaces({ extra: iso }).map((p) => p.key)); for (const [c, k] of Object.entries(lay.codes)) if (k.base && !have.has(c)) lost.push(`${l.id} ${c}`); }
  chk(!lost.length, "every key of every layout has a place on it", lost.slice(0, 6).join(", "));
  const L = [{ x: 100, y: 260 }, { x: 180, y: 215 }, { x: 255, y: 195 }, { x: 330, y: 220 }, { x: 420, y: 400 }], R = L.map((p) => ({ x: 800 - p.x, y: p.y })), a = readHand(L, 72), b = readHand(R, 72);
  chk(a && b && !a.right && b.right && JSON.stringify(a.heights) === JSON.stringify(b.heights) && a.heights[2] === 0 && a.heights[0] > a.heights[1] && JSON.stringify(readHand([L[3], L[0], L[4], L[2], L[1]], 72)) === JSON.stringify(a), "five touches are read as a hand, the left or the right, in any order", JSON.stringify([a, b]));
  chk(readHand(L.slice(1), 72) === null && readHand(L.map((p) => ({ x: p.x, y: 200 })), 72) === null && readHand(L.map((p) => ({ x: p.x / 9, y: p.y })), 72) === null && together(a, b).heights.length === 4 && !("right" in together(a, b)), "four touches, five in a line, or five in a heap are not");
}

const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH }), errors = [];
async function page(opts) {
  const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1280, height: 950 }, ...opts }), p = await ctx.newPage();
  await pageModules(ctx);
  p.on("pageerror", (e) => errors.push(e.message));
  return p;
}
const ready = async (p) => { await p.goto(`${BASE}/keyboard/`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20, null, { timeout: 20000 }); await p.waitForTimeout(500); await p.click('details[data-part="board"] > summary'); };
const prefs = (p) => p.evaluate(async () => (await import(__mod("/assets/js/profiles.js"))).getActive().preferences || {});
const said = (p) => p.locator("#wb-status").textContent();

console.log("\nOn the workbench");
{
  const p = await page();
  await ready(p);
  await p.click("#wb-free-new");
  await p.selectOption("#wb-free-from", "60");
  /* While the keys go to their places, each piece of the case is a whole piece, near its own key. */
  const thin = await p.evaluate(async () => {
    const svg = document.getElementById("tt-live-keyboard-svg"); document.getElementById("wb-free-make").click(); let least = Infinity, far = 0, frames = 0; const t0 = performance.now();
    while (performance.now() - t0 < 800) {
      await new Promise(requestAnimationFrame); const caps = [...svg.querySelectorAll("[data-place] .live-kb__cap")].map((c) => c.getBoundingClientRect()), shells = [...svg.querySelectorAll(".live-kb__shell")].map((c) => c.getBoundingClientRect()); if (!shells.length || !caps.length) continue; frames++;
      const key = Math.min(...caps.map((c) => c.height)); for (const r of shells) { least = Math.min(least, Math.min(r.width, r.height) / key); const x = r.x + r.width / 2, y = r.y + r.height / 2; far = Math.max(far, Math.min(...caps.map((c) => Math.hypot(c.x + c.width / 2 - x, c.y + c.height / 2 - y))) / key); }
    }
    return { least: Math.round(least * 100) / 100, far: Math.round(far * 100) / 100, frames };
  });
  chk(thin.frames > 5 && thin.least >= 0.95 && thin.far < 0.9, "the case is never cut into strips: each piece rides with its key", JSON.stringify(thin));
  await p.waitForTimeout(300);
  let q = await prefs(p); const id = Object.keys(q.freeBoards || {})[0];
  chk(isFreeId(id) && q.keyboard.builds[0].parts.includes(id) && (await p.locator("#tt-live-keyboard-svg [data-place]").count()) === 61, "Make a board begins from a form, and the build wears it");
  const at = async (k) => p.evaluate(async ([i, key]) => { const f = await import(__mod("/assets/js/viz/free-board.js")); return f.readPlaces(f.lineOf(i)).find((x) => x.key === key); }, [id, k]);
  const g0 = await at("KeyG"), box = await p.locator('[data-place="KeyG"] .live-kb__cap').boundingBox(), per = await p.evaluate(() => document.getElementById("tt-live-keyboard-svg").getScreenCTM().a * 70);
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); await p.mouse.move(box.x + box.width / 2 + per * 0.55, box.y + box.height / 2, { steps: 4 }); await p.mouse.up();
  const g1 = await at("KeyG");
  chk(g1.x - g0.x === UNIT / 2 && g1.y === g0.y, "a drag moves a key, a quarter of a key at a time", JSON.stringify([g0, g1]));
  chk((await p.locator(".is-covered").count()) === 2 && /2 keys cover one another/.test(await p.locator("#wb-free-bad").textContent()), "and two keys that cover one another are outlined");
  await p.click("#wb-undo");
  chk((await at("KeyG")).x === g0.x, "Undo puts it back");
  await p.locator('[aria-label="A press chooses"] [data-v="row"]').click();
  await p.locator('[data-place="KeyD"]').click();
  chk((await p.locator(".is-chosen").count()) === 6, "a press can choose a row, on its own hand", String(await p.locator(".is-chosen").count()));
  await p.locator('[aria-label="A press chooses"] [data-v="hand"]').click();
  const h0 = await at("KeyA"); await p.click("#wb-free-cw");
  const h1 = await at("KeyA"), y1 = await at("KeyY");
  chk(h1.r === 5 && y1.r === 0 && (h1.x !== h0.x || h1.y !== h0.y), "or a hand, which turns as one", JSON.stringify([h1, y1]));
  await p.locator('[aria-label="A press chooses"] [data-v="key"]').click();
  await p.selectOption("#wb-free-key", "KeyP");
  const p0 = await at("KeyP"); await p.focus("#tt-live-keyboard-svg"); await p.keyboard.press("ArrowUp"); await p.keyboard.press("]");
  const p1 = await at("KeyP");
  chk(p1.y === p0.y - UNIT / 4 && p1.r === 5, "by keyboard alone: chosen by name, moved by the arrows, turned by the brackets", JSON.stringify([p0, p1]));
  await p.click("#wb-free-wide"); await p.click("#wb-free-tall");
  const p2 = await at("KeyP"); chk(p2.w === 80 && p2.h === 80, "made wider and taller", JSON.stringify(p2));
  await p.click("#wb-free-off"); chk(!(await at("KeyP")), "taken off");
  await p.selectOption("#wb-free-add", "F13"); chk(!!(await at("F13")) && /at the top left/.test(await said(p)), "and a spare key added");
  await p.selectOption("#wb-layout", "dvorak");
  chk((await p.locator('[data-place="KeyG"]').getAttribute("data-base")) === "i", "another layout puts its letters on the same places");
  const inside = await p.evaluate(() => { const b = document.getElementById("tt-live-keyboard-svg").getBoundingClientRect(); return [...document.querySelectorAll(".live-kb__shell")].every((e) => { const r = e.getBoundingClientRect(); return r.x >= b.x - 1 && r.y >= b.y - 1 && r.right <= b.right + 1 && r.bottom <= b.bottom + 1; }); });
  chk(inside, "its case is drawn whole");
  await p.evaluate(async () => { const m = await import(__mod("/assets/js/profiles.js")); m.updateActive((x) => { x.preferences = { ...x.preferences, showVirtualKeyboard: true }; return x; }); });
  await p.goto(`${BASE}/practice/`, { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg [data-place]").length > 40, null, { timeout: 15000 }).catch(() => {});
  chk((await p.locator("#tt-live-keyboard-svg [data-place]").count()) === 61, "it stands under the typing text", String(await p.locator("#tt-live-keyboard-svg [data-place]").count()));
  await ready(p);
  await p.click("#wb-free-delete"); q = await prefs(p);
  chk(!Object.keys(q.freeBoards || {}).length && !(await p.locator("#tt-live-keyboard-svg > [data-place]").count()), "deleted, it is off the build and gone");
  await p.click("#wb-undo"); q = await prefs(p);
  chk(Object.keys(q.freeBoards || {}).length === 1 && (await p.locator("#tt-live-keyboard-svg [data-place]").count()) === 61, "and Undo brings it back");
  await p.context().close();
}

console.log("\nOn a screen that feels five fingers");
{
  const p = await page({ viewport: { width: 1024, height: 1366 }, hasTouch: true }), cdp = await p.context().newCDPSession(p);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await ready(p);
  await p.click("#wb-free-new"); await p.click("#wb-free-make"); await p.waitForTimeout(900);
  const before = Object.values((await prefs(p)).freeBoards)[0];
  await p.click("#wb-hand-measure");
  const b = await p.locator("[data-hand-glass]").boundingBox(), L = [[60, 330], [130, 230], [205, 180], [280, 250], [350, 400]], lay = async (pts) => { await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pts.map(([x, y], id) => ({ x: b.x + x, y: b.y + y, id })) }); await p.waitForTimeout(950); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); };
  await lay(L);
  chk(/Now lay your right hand/.test(await p.locator("[data-hand-line]").textContent()), "one hand laid down is read, and the other asked for", await p.locator("[data-hand-line]").textContent());
  await lay(L.map(([x, y]) => [b.width - x, y])); await p.waitForTimeout(300);
  const after = await prefs(p);
  chk(!(await p.locator("#wb-hands").evaluate((d) => d.open)) && Object.values(after.freeBoards)[0] !== before, "both hands set the board again");
  /* The touch keyboard's size and form are settings every profile has
     (release 980), and hold nothing of a hand. */
  const { touchKeysSize, touchKeysForm, ...rest } = after;
  chk(!/touch|pointer|heights/i.test(JSON.stringify(rest)), "and only the shape is kept");
  const small = await p.evaluate(() => [...document.querySelectorAll("#wb-part-board button, #wb-part-board select, #wb-part-board input")].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.height < 43.9; }).map((e) => e.id || e.textContent));
  chk(!small.length, "every control there is 44 px tall", small.join());
  await p.setViewportSize({ width: 390, height: 844 });
  chk(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "nothing runs off the side of a phone");
  await p.context().close();
}
chk(!errors.length, "no page error", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
