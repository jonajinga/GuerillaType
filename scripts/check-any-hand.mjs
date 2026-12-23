#!/usr/bin/env node
/* The keys set to a person's hands (keyboards/any-hand.js, pages/hands-page.js;
   plans/keyboards-free.md, release 11), tried by a pretend typist for each kind of
   hand, on the test page and in the page's own line.

   BASE_URL=http://127.0.0.1:8765 node scripts/check-any-hand.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";
import { filterOf, cleanHands, anyHand, ACROSS } from "../src/assets/js/keyboards/any-hand.js";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };

/* Events [ms, "d" or "u", code], run against a clock of its own. */
function run(o, ev) {
  let out = "", q = [], now = 0; const f = filterOf(cleanHands(o), { later: (g, ms) => { const j = { at: now + ms, g }; q.push(j); return () => { q = q.filter((x) => x !== j); }; }, type: (c, s) => { out += `${s ? "^" : ""}${c.replace(/^Key/, "")} `; } });
  const until = (t) => { for (;;) { const j = q.filter((x) => x.at <= t).sort((a, b) => a.at - b.at)[0]; if (!j) return; now = j.at; q = q.filter((x) => x !== j); j.g(); } };
  for (const [at, w, c, rep] of ev) { until(at); now = at; if (w === "d") f.down(c, false, at, !!rep); else if (w === "u") f.up(c, at); else f.rest(); } until(1e6); return out.trim();
}
console.log("\nWhat counts as a press");
chk(run({ over: true }, [[0, "d", "Space"], [9, "d", "KeyF"], [20, "u", "KeyF"], [25, "d", "KeyA"], [27, "u", "KeyA"], [30, "u", "Space"], [40, "d", "Space"], [50, "u", "Space"], [60, "d", "KeyF"]]) === "J Semicolon Space F", "with Space held a key types the one across, and Space alone is a space");
chk(run({ hold: 200 }, [[0, "d", "KeyA"], [100, "u", "KeyA"], [200, "d", "KeyB"], [500, "u", "KeyB"], [600, "d", "KeyC"], [700, "d", "KeyD"]]) === "B C D", "a brush is no press, and two held at once both type");
chk(run({ quiet: 200 }, [[0, "d", "KeyA"], [50, "u", "KeyA"], [90, "d", "KeyA"], [120, "u", "KeyA"], [130, "d", "KeyB"], [160, "d", "KeyA"], [170, "u", "KeyA"], [200, "d", "KeyA"], [900, "d", "KeyA"]]) === "A B A A", "a finger that lands twice types once, and another key is free");
chk(run({ shift: true }, [[0, "d", "ShiftLeft"], [50, "u", "ShiftLeft"], [90, "d", "KeyA"], [99, "d", "KeyB"]]) === "^A B" && run({ shift: true }, [[0, "d", "ShiftLeft"], [10, "d", "KeyA"], [50, "u", "ShiftLeft"], [90, "d", "KeyB"]]) === "A B", "Shift let go makes one capital, and Shift held is as it was");
chk(run({ over: true, shift: true, hold: 100, quiet: 100 }, [[0, "d", "ShiftLeft"], [50, "u", "ShiftLeft"], [90, "d", "Space"], [99, "d", "KeyF"], [300, "u", "KeyF"], [310, "u", "Space"]]) === "^J", "all four together");
chk(run({ hold: 300, over: true }, [[0, "d", "KeyA"], [10, "x"], [400, "d", "KeyB"], [900, "u", "KeyB"]]) === "B" && run({ over: true }, [[0, "d", "Space"], [5, "d", "Space", 1], [9, "x"], [20, "d", "KeyF"]]) === "F", "a window that loses focus lets every key go");
chk(!anyHand(cleanHands(null)) && JSON.stringify(cleanHands({ over: 1, hold: 77, quiet: "200", shift: true })) === '{"over":false,"shift":true,"hold":0,"quiet":0}', "each is off until it is chosen, and only its own values are kept");
chk(Object.entries(ACROSS).every(([a, b]) => ACROSS[b] === a), "across and back is the same key");

const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH }), errors = [];
const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1100, height: 850 } }); await pageModules(ctx);
const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(e.message));
const put = (hands) => p.evaluate(async (h) => { const m = await import(__mod("/assets/js/profiles.js")); m.updateActive((q) => { q.preferences = { ...(q.preferences || {}), hands: h, showVirtualKeyboard: true }; return q; }); }, hands);
const codeOf = (ch) => (/[a-z]/i.test(ch) ? `Key${ch.toUpperCase()}` : ch === " " ? "Space" : { ",": "Comma", ".": "Period", "'": "Quote", ";": "Semicolon", "-": "Minus", "?": "Slash" }[ch]);
const LEFT = new Set(["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "Backquote"]);
const text = async () => { await p.goto(`${BASE}/practice/?mode=words&words=10`, { waitUntil: "load" }); await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0, null, { timeout: 20000 }); await p.waitForTimeout(500); await p.click("#tt-stage, .tt-stage").catch(() => {}); return p.evaluate(() => window.__tt.targetArr.join("")); };
const score = () => p.evaluate(() => { const e = window.__tt, s = e.snapshot ? e.snapshot() : null; return { done: e.targetArr.length <= e.cursor, wrong: document.querySelectorAll("#tt-text .is-wrong, #tt-text [data-state='wrong']").length, acc: s && (s.accuracy ?? s.acc) }; });
const typed = [];
/* The four pretend typists. Each types every letter in its own way. */
const TYPISTS = {
  "one hand": [{ over: true }, async (ch) => { const c = codeOf(ch); if (c === "Space") { await p.keyboard.press("Space"); return; } if (LEFT.has(c)) { await p.keyboard.press(c); return; } await p.keyboard.down("Space"); await p.keyboard.press(ACROSS[c]); await p.keyboard.up("Space"); }],
  "a hand that brushes the keys beside it": [{ hold: 100 }, async (ch, i) => { if (i % 3 === 0) { await p.keyboard.down("KeyQ"); await p.keyboard.up("KeyQ"); } await p.keyboard.down(codeOf(ch)); await p.waitForTimeout(135); await p.keyboard.up(codeOf(ch)); }],
  "a finger that lands twice": [{ quiet: 300 }, async (ch, i, all) => { if (all[i - 1] === ch) await p.waitForTimeout(340); await p.keyboard.press(codeOf(ch)); await p.keyboard.press(codeOf(ch)); }],
};
console.log("\nPretend typists");
for (const [name, [hands, key]] of Object.entries(TYPISTS)) {
  await p.goto(`${BASE}/about/`, { waitUntil: "load" }); await put(hands);
  const t = await text(), slow = t.slice(0, name.startsWith("one") ? 60 : 24);
  if (![...t].every((ch) => codeOf(ch))) { chk(false, `${name}: the text can be typed`, t); continue; }
  for (let i = 0; i < slow.length; i++) await key(slow[i], i, slow);
  await p.waitForTimeout(120);
  const got = await p.evaluate(() => { const e = window.__tt; return { cursor: e.cursor, errors: e.errors ?? e.errorCount ?? null, typed: "" }; });
  typed.push(got); const want = Math.min(slow.length, t.length);
  chk(got.cursor >= want - (want === t.length ? 1 : 0) && !(got.errors > 0), `${name} types the text with no slip`, JSON.stringify([slow, got]));
}
await p.goto(`${BASE}/about/`, { waitUntil: "load" }); await put({ over: true }); await text();
if (await p.evaluate(() => !!document.querySelector('#tt-live-keyboard-svg [data-code="KeyF"] .live-kb__lbl'))) {
  const label = () => p.evaluate(() => document.querySelector('#tt-live-keyboard-svg [data-code="KeyF"] .live-kb__lbl').textContent.trim().toLowerCase());
  await p.focus("#tt-input"); await p.keyboard.down("Space"); const held = await label(); await p.keyboard.up("Space"); chk(held === "j" && (await label()) === "f", "the keyboard on the page turns its letters over while Space is held", held);
} else chk(false, "the keyboard shows on the test page");

console.log("\nIts page");
await put(undefined); await p.goto(`${BASE}/keyboard/your-hands/`, { waitUntil: "load" });
await p.click('label:has(#hands-shift)'); await p.click('label:has(#hands-over)'); await p.focus("#hands-try");
await p.keyboard.press("ShiftLeft");
for (const ch of "The quick brown fox can type.") { const c = codeOf(ch); if (c === "Space" || LEFT.has(c)) await p.keyboard.press(c); else { await p.keyboard.down("Space"); await p.keyboard.press(ACROSS[c]); await p.keyboard.up("Space"); } }
chk(/^Done, with no slips/.test(await p.textContent("#hands-status")), "the line is typed with the left hand alone, its capital by Shift pressed once", `${await p.textContent("#hands-status")} | ${await p.evaluate(() => document.querySelector("#hands-line .is-done").textContent)}`);
await p.selectOption("#hands-hold", "300"); chk(JSON.stringify(await p.evaluate(async () => (await import(__mod("/assets/js/profiles.js"))).getActive().preferences.hands)) === '{"over":true,"shift":true,"hold":300,"quiet":0}', "each choice is kept");
await p.setViewportSize({ width: 390, height: 844 });
chk(await p.evaluate(() => document.documentElement.scrollWidth <= 391 && [...document.querySelectorAll(".hands-page .glist__row, .hands-page select, #hands-try")].every((e) => e.getBoundingClientRect().height >= 44)), "it fits a phone, and everything to press is 44 px tall");
/* Nothing is loaded for a person who chose none of it. */
await put(undefined); const loaded = []; p.on("request", (r) => { if (/any-hand/.test(r.url())) loaded.push(r.url()); }); await text(); chk(!loaded.length, "a person who chose none of it loads none of it", loaded.join());
chk(!errors.length, "no errors", errors.join(" "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
