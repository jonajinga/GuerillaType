#!/usr/bin/env node
/* What a keyboard is made of, how it ages, and how it looks in depth
   (keyboards/wear.js, life.js, depth.js, engine/sounds.js; plans/
   keyboards-free.md, release 7).

   BASE_URL=http://127.0.0.1:8765 node scripts/check-keyboard-wear.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";
import { shineOf, cleanWear, addWear, wearNow, codesOf, capsKey, FRESH } from "../src/assets/js/keyboards/wear.js";
import { cleanLife, withToday, canPlay, LIFE_MAX } from "../src/assets/js/keyboards/life.js";
import { soundOf } from "../src/assets/js/engine/sounds.js";
import { keyCellFor } from "../src/assets/js/engine/layouts.js";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };

console.log("\nWear");
const plain = { ids: {} }, olive = { ids: { keycaps: "keyboard-caps-olive" } };
chk(shineOf(0) === 0 && shineOf(FRESH) === 0 && shineOf(6000) === 0.5 && shineOf(1e6) < 1 && [500, 2000, 9000, 40000].every((n, i, a) => !i || shineOf(n) > shineOf(a[i - 1])), "nothing at first, half by six thousand presses, and never quite the whole");
let pr = { capWear: addWear({}, plain, { KeyE: 4000, KeyZ: 10, Tab: 9, "<b>": 9 }) };
chk(JSON.stringify(pr.capWear) === '{"caps":"plain|low","n":{"KeyE":4000,"KeyZ":10}}' && Object.keys(wearNow(pr, plain)).join() === "KeyE", "a run's presses are added to the keys that typed them, and only a worn key shines", JSON.stringify(pr.capWear));
chk(wearNow(pr, olive) === null && addWear(pr, olive, { KeyA: 1 }).n.KeyE === undefined && wearNow({ ...pr, capWearOff: true }, plain) === null, "another set of caps starts clean, and the switch hides it");
chk(JSON.stringify(codesOf([{ ch: "e" }, { ch: "e" }, { ch: " " }, { ch: "ж" }, { ch: "E" }], (c) => keyCellFor(c, "dvorak"))) === '{"KeyD":3,"Space":1}', "by the physical key, on the layout it was typed on");
chk(Object.keys(cleanWear({ caps: 7, n: { KeyE: -1, KeyF: "x", KeyG: 5.7 } }).n).join() === "KeyG" && capsKey({ ids: { board: "keyboard-form-75", profile: "keyboard-profile-round" } }) === "of:keyboard-form-75|keyboard-profile-round", "what a profile holds is cleaned");

console.log("\nSound");
const S = (material, make) => soundOf({ material, make }), base = S("plastic", {});
chk(base.f === 1 && base.body === 1 && S("plastic", { profile: "low", form: "75" }).f === 1, "a plain keyboard sounds as it did");
chk(S("wood", { profile: "round" }).f < S("wood", { profile: "sculpted" }).f && S("wood", { profile: "sculpted" }).f < S("wood", {}).f && S("plastic", { mat: true }).air < base.air && S("plastic", { form: "full" }).f < S("plastic", { form: "60" }).f && S("metal", { mat: true }).ring.peak < S("metal", {}).ring.peak, "tall caps knock lower, a mat softens, and a large board sounds larger");

console.log("\nIts life");
{
  const kb = (parts, form) => ({ active: "b1", builds: [{ id: "b1", name: "Everyday", parts, settings: form ? { form } : {} }] });
  let l = withToday(null, kb([]), "qwerty", "2026-12-01"); l = withToday(l, kb(["keyboard-caps-olive"]), "qwerty", "2026-12-01"); l = withToday(l, kb(["keyboard-caps-olive"]), "qwerty", "2026-12-02");
  chk(l.length === 1 && l[0].parts[0] === "keyboard-caps-olive" && !canPlay(l), "one day is one keyboard, as it stood at the end, and a day without a change is not kept", JSON.stringify(l));
  l = withToday(l, kb(["keyboard-caps-olive"]), "dvorak", "2026-12-03"); chk(l.length === 2 && canPlay(l) && l[1].layout === "dvorak", "a new layout is a change");
  for (let i = 0; i < 400; i++) l = withToday(l, kb(i % 2 ? ["keyboard-caps-navy"] : []), "qwerty", new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
  chk(l.length <= LIFE_MAX && l[0].d === "2026-12-01" && cleanLife(l).length === l.length, "eighty at most, and the first day is always there", String(l.length));
  chk(cleanLife([{ d: "x" }, null, { d: "2026-01-02", parts: 4, form: "<b>" }, { d: "2026-01-01" }]).length === 1, "what is not a day is let go");
}

const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), errors = [];
const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1000, height: 800 } }), p = await ctx.newPage();
await pageModules(ctx);
p.on("pageerror", (e) => errors.push(e.message));
const change = (f, a) => p.evaluate(async ([src, x]) => { const m = await import(__mod("/assets/js/profiles.js")); m.updateActive((q) => { q.preferences = q.preferences || {}; new Function("q", "x", src)(q, x); return q; }); }, [f, a]);
const prefs = () => p.evaluate(async () => (await import(__mod("/assets/js/profiles.js"))).getActive().preferences || {});
const open = async () => { await p.goto(`${BASE}/keyboard/`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20, null, { timeout: 20000 }); await p.waitForTimeout(600); };
console.log("\nOn the pages");
await open();
await change("q.preferences.capWear = x.w; q.preferences.keyboardLife = x.l; q.preferences.showVirtualKeyboard = true;", { w: { caps: "plain|low", n: { KeyE: 20000, KeyT: 2000, KeyZ: 20 } }, l: [{ d: "2026-12-01", parts: [], form: "staggered", layout: "qwerty" }, { d: "2026-12-05", parts: [], form: "split", layout: "dvorak" }] });
await p.goto(`${BASE}/practice/?mode=words&words=10`, { waitUntil: "load" });
await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0 && document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20, null, { timeout: 20000 }); await p.waitForTimeout(400);
const shine = await p.evaluate(() => [...document.querySelectorAll("#tt-live-keyboard-svg .live-kb__shine")].map((s) => { const g = s.closest("[data-code]"), a = s.getBBox(), t = g.querySelector(".live-kb__lbl").getBBox(); return [g.dataset.code, Number(s.getAttribute("fill-opacity")), a.y + a.height <= t.y + t.height * 0.35]; }));
chk(shine.length === 2 && shine.find((s) => s[0] === "KeyE")[1] > shine.find((s) => s[0] === "KeyT")[1] && shine.every((s) => s[2]), "the most used keys shine, more or less, and clear of their letters", JSON.stringify(shine));
const before = (await prefs()).capWear.n.KeyE, text = await p.evaluate(() => window.__tt.targetArr.join(""));
for (const ch of text) await p.keyboard.type(ch);
for (let i = 0; i < 40 && (await prefs()).capWear.n.KeyE === before; i++) await p.waitForTimeout(150);
chk((await prefs()).capWear.n.KeyE === before + (text.match(/e/gi) || []).length, "a run is counted when it is over", `${before} ${(await prefs()).capWear.n.KeyE} ${text}`);
await open();
await p.click('details[data-part="keycaps"] > summary');
await p.click('label[for="wb-wear"]');
chk((await prefs()).capWearOff === true && !(await p.locator(".live-kb__shine").count()), "the switch takes it away");
await p.click('label[for="wb-wear"]'); await p.click("#wb-wear-new");
chk(!(await p.locator(".live-kb__shine").count()) && !(await p.locator("#wb-wear-new").count()), "and the caps can be new again");
await p.click('details[data-part="case"] > summary');
await p.click("#wb-life"); await p.waitForTimeout(1900);
const mid = await p.evaluate(() => ({ day: document.getElementById("wb-life-day").textContent, d: document.querySelector('#tt-live-keyboard-svg [data-code="KeyD"]').dataset.base }));
await p.waitForTimeout(2200);
chk(mid.day === "December 5, 2026" && mid.d === "e" && (await p.evaluate(() => document.querySelector('#tt-live-keyboard-svg [data-code="KeyD"]').dataset.base)) === "d" && (await prefs()).keyboardLife.length >= 2, "its life is played day by day, and ends as it is now", JSON.stringify(mid));
await p.click("#wb-depth-open");
const seen = async () => { await p.waitForTimeout(700); const b = await p.locator("#wb-depth-glass").screenshot(); return b.length; };
const a = await seen(); await p.focus("#wb-depth-glass"); for (let i = 0; i < 4; i++) await p.keyboard.press("ArrowLeft"); const b = await seen(); await p.click('[data-depth-view="above"]'); const c = await seen();
chk(a > 9000 && a !== b && b !== c, "it is drawn in depth, and turned by the arrows and the buttons", `${a} ${b} ${c}`);
await p.keyboard.press("Escape"); await p.waitForTimeout(200); await p.click("#wb-depth-open"); chk((await seen()) > 9000, "and opens again after it is closed");
chk(!errors.length, "no page error", errors.slice(0, 3).join(" | "));
await browser.close();
{
  const none = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH, args: ["--disable-gpu", "--disable-3d-apis"] }), q = await (await none.newContext({ serviceWorkers: "block" })).newPage();
  await q.goto(`${BASE}/keyboard/`, { waitUntil: "load" }); await q.waitForTimeout(1500); await q.click('details[data-part="case"] > summary'); await q.click("#wb-depth-open"); await q.waitForTimeout(900);
  chk(!(await q.locator("#wb-depth").evaluate((d) => d.open)) && /cannot draw it in depth/.test(await q.locator("#wb-status").textContent()), "a browser that cannot draw in depth says so", await q.locator("#wb-status").textContent());
  await none.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
