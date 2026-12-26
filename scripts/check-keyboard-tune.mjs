#!/usr/bin/env node
/* The tune, the pad of knobs and the land (engine/tune.js, keyboards/knob-pad.js,
   stats/key-land.js; plans/keyboards-free.md, release 12).

   BASE_URL=http://127.0.0.1:8765 node scripts/check-keyboard-tune.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";
import { tuneOf } from "../src/assets/js/engine/tune.js";
import { readPad, cleanPad, taught, MOST } from "../src/assets/js/keyboards/knob-pad.js";
import { withMonth, monthsOf, heights, spots, field, speedsNow, cleanMonths, MONTHS } from "../src/assets/js/stats/key-land.js";
import { LAYOUT_LIST } from "../src/assets/js/engine/layouts.js";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };

console.log("\nThe tune");
const half = (f) => Math.round(12 * Math.log2(f / 261.63)), five = (f) => [0, 2, 4, 7, 9].includes(((half(f) % 12) + 12) % 12), letters = [..."abcdefghijklmnopqrstuvwxyz"];
chk(letters.every((c) => five(tuneOf(c).f)) && [..."éß0жא漢.?"].every((c) => five(tuneOf(c).f)), "every letter, figure and mark is a note of one scale, in any alphabet");
chk(letters.every((c) => tuneOf(c, 0).f === tuneOf(c, 3).f && tuneOf(c).f === tuneOf(c.toUpperCase()).f) && tuneOf("é").f === tuneOf("e").f, "a letter is always the same note");
chk(new Set(letters.map((c) => tuneOf(c).f)).size >= 10 && letters.every((c) => tuneOf(c).f >= 160 && tuneOf(c).f <= 2200), "the notes are many, and none too low or too high", letters.map((c) => half(tuneOf(c).f)).join());
chk([..."etaoin"].every((c) => Math.abs(half(tuneOf(c).f) - half(tuneOf("e").f)) <= 7), "the letters used most lie close together");
const low = [0, 1, 2, 3, 4].map((s) => tuneOf(" ", s)); chk(low.every((n) => n.low && n.f < 200) && low[0].f === low[4].f && new Set(low.map((n) => n.f)).size === 4, "a space is low, and four chords come home again");
chk([null, undefined, "", "Backspace"].every((k) => tuneOf(k).f > 0), "no key at all still has a note");

console.log("\nA pad of knobs");
chk(JSON.stringify([readPad([0xb2, 21, 127]), readPad([0x99, 36, 90]), readPad([0x90, 36, 0]), readPad([0xf8]), readPad([0xb0, 123, 0])]) === '[{"kind":"knob","at":"2:21","value":1},{"kind":"pad","at":"9:36","value":1},null,null,null]', "a turn and a press are read, and nothing else is");
let pad = taught(null, { kind: "knob", at: "0:21" }, "volume"); pad = taught(pad, { kind: "knob", at: "0:22" }, "volume"); pad = taught(pad, { kind: "pad", at: "9:36" }, "fresh");
chk(JSON.stringify(pad) === '{"knobs":{"0:22":"volume"},"pads":{"9:36":"fresh"}}', "one thing is turned by one knob", JSON.stringify(pad));
chk(JSON.stringify(cleanPad({ knobs: { "0:21": "rm", x: "volume", "16:1": "volume", "0:128": "bg" }, pads: { "0:1": "constructor", "0:2": 7 } })) === '{"knobs":{},"pads":{}}' && Object.keys(cleanPad({ knobs: Object.fromEntries(Array.from({ length: 99 }, (_, i) => [`0:${i}`, "bg"])) }).knobs).length === MOST, "what is not on the lists is let go");

console.log("\nThe land");
const K = (f) => Object.fromEntries(letters.map((c, i) => { const n = f.n || 100; return [c, { timedN: n, timedMs: n * (f.ms ? f.ms(c, i) : 200) }]; }));
const start = withMonth(null, K({ n: 100, ms: () => 300 }), "2026-11"), next = withMonth(start, K({ n: 200, ms: () => 250 }), "2026-12"), got = monthsOf(next, K({ n: 300, ms: () => 200 }));
chk(withMonth(next, K({}), "2026-12") === null && got.length === 2 && got[0].speeds.e === 200 && got[1].speeds.e === 100, "a month is what was typed in it, not the sum of all before", JSON.stringify(got.map((g) => [g.month, g.speeds.e])));
let many = {}; for (let i = 0; i < 30; i++) many = withMonth(many, K({}), `${2025 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`) || many; chk(Object.keys(many).length === MONTHS && Object.keys(cleanMonths({ x: 1, "2026-13": {}, "2026-01": { "<b>": [1, 1], e: ["a", 2], f: [5, 900] } })["2026-01"]).join() === "f", "thirteen months at most, and only letters and numbers");
const h = heights(speedsNow(K({ ms: (c) => (c === "z" ? 400 : c === "e" ? 120 : 200) }))); chk(h.z > h.a && h.a > h.e && Object.values(h).every((v) => v >= 0 && v <= 1), "a slow key is a hill and a quick one is low");
const bad = LAYOUT_LIST.filter((l) => l.id !== "numpad").filter((l) => { const s = spots(l.id); return s.length < 20 || s.some((p) => !(p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1) || !(field(s, Object.fromEntries(s.map((q) => [q.ch, 0.5])), p.x, p.y) > 0.3)); }); chk(!bad.length, "every layout has its ground", bad.map((l) => l.id).join());

const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH }), errors = [];
const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 390, height: 844 } }); await pageModules(ctx);
const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(e.message));
await p.addInitScript(() => { window.__midi = { onmidimessage: null, name: "Test pad" }; window.__asked = 0; navigator.requestMIDIAccess = async () => { window.__asked++; return { inputs: new Map([["1", window.__midi]]), onstatechange: null }; }; const q = navigator.permissions.query.bind(navigator.permissions); navigator.permissions.query = (d) => (d.name === "midi" ? Promise.resolve({ state: window.localStorage.__midiOk ? "granted" : "prompt" }) : q(d)); });
const prefs = () => p.evaluate(async () => (await import(__mod("/assets/js/profiles.js"))).getActive().preferences || {});
const say = (...d) => p.evaluate((x) => window.__midi.onmidimessage && window.__midi.onmidimessage({ data: new Uint8Array(x) }), d);
console.log("\nOn the pages");
await p.goto(`${BASE}/keyboard/`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20, null, { timeout: 20000 });
await p.click("#wb-part-keys > summary"); chk((await p.evaluate(() => window.__asked)) === 0, "nothing is asked before the button is pressed");
await p.click("#wb-pad"); await p.waitForSelector("#wb-pad-field"); await p.click('[data-pad="volume"]'); await say(0xb0, 21, 10); await p.waitForFunction(() => /knob 21/.test(document.querySelector('[data-pad="volume"]').textContent));
await p.selectOption("#wb-pad-job", "theme"); await say(0x99, 36, 99); await p.waitForSelector('[data-pad="theme"]');
chk(JSON.stringify((await prefs()).pad) === '{"knobs":{"0:21":"volume"},"pads":{"9:36":"theme"}}', "a knob and a button are taught", JSON.stringify((await prefs()).pad));
chk((await p.evaluate(() => [...document.querySelectorAll("#wb-pad-field button, #wb-pad-field select")].every((b) => { const r = b.getBoundingClientRect(); return r.height >= 44 && b.scrollWidth <= b.clientWidth + 1; }))), "its choices are 44 px tall and whole on a phone");
await p.evaluate(() => { localStorage.__midiOk = "1"; });
await p.goto(`${BASE}/about/`, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__midi.onmidimessage, null, { timeout: 10000 });
for (const v of [10, 60, 127]) await say(0xb0, 21, v); for (let i = 0; i < 50 && (await prefs()).soundVolume !== 1; i++) await p.waitForTimeout(200);
chk((await prefs()).soundVolume === 1, "on another page the knob turns the volume", String((await prefs()).soundVolume));
await p.evaluate(() => { localStorage.removeItem("__midiOk"); }); await p.reload({ waitUntil: "load" }); await p.waitForTimeout(900); chk((await p.evaluate(() => window.__asked)) === 0, "no page asks by itself");
/* The tune plays by letter, and a slip is silent. */
const heard = await p.evaluate(async () => { const S = await import(__mod("/assets/js/engine/sounds.js")), f = []; const o = OscillatorNode.prototype.start; OscillatorNode.prototype.start = function (...a) { f.push(Math.round(this.frequency.value)); return o.apply(this, a); }; S.setSoundPrefs({ theme: "tune", volume: 0.5, errorSound: "thud", errorAlone: false }); S.playKey("e"); await new Promise((r) => setTimeout(r, 80)); const one = f.length; S.playMistake(); await new Promise((r) => setTimeout(r, 80)); return { one, after: f.length }; });
chk(heard.one > 0 && heard.after === heard.one, "Tune plays a note for a key and a rest for a slip", JSON.stringify(heard));
await p.evaluate(async () => { const m = await import(__mod("/assets/js/profiles.js")); m.updateActive((q) => { q.perCharDetail = Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((c, i) => [c, { n: 300, errors: 3, sumMs: 300 * (150 + i * 9), t: 300, tMs: 300 * (150 + i * 9) }])); q.lifetime = { ...(q.lifetime || {}), sessions: 9, chars: 9000 }; q.preferences = { ...(q.preferences || {}), keyMonths: { "2026-10": Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((c) => [c, [50, 20000]])), "2026-11": Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((c, i) => [c, [150, 50000 + i * 500]])) } }; return q; }); });
await p.goto(`${BASE}/stats/#keys-and-fingers`, { waitUntil: "load" }); await p.waitForTimeout(1200);
await p.evaluate(() => { const d = document.getElementById("key-land"); d.open = true; }); await p.waitForSelector("#key-land-host svg .land__line", { state: "attached", timeout: 10000 });
const land = await p.evaluate(async () => { const s = document.querySelector("#key-land-host svg"), n = s.querySelectorAll(".land__ch").length, one = s.innerHTML, r = document.getElementById("land-when"), label = s.getAttribute("aria-label"); r.value = "0"; r.dispatchEvent(new Event("input")); await new Promise((x) => setTimeout(x, 900)); return { n, moved: s.innerHTML !== one, label, was: s.getAttribute("aria-label"), px: Math.min(...[...s.querySelectorAll(".land__ch")].map((t) => parseFloat(getComputedStyle(t).fontSize) * s.getBoundingClientRect().width / s.viewBox.baseVal.width)), wide: document.documentElement.scrollWidth <= innerWidth + 1, max: r.max }; });
chk(land.n === 26 && land.px >= 12 && land.wide && land.max === "2" && /highest hills are z, y, x\. The lowest ground is a, b, c/.test(land.label), "Stats draws the land with its letters, and says it in words", JSON.stringify(land));
chk(land.moved && /^October 2026/.test(land.was), "the slider goes back a month at a time", land.was);
/* Nothing of the land is cut off, and no hill covers a letter or runs one into
   another: every layout, with every row at its tallest, at five widths. */
for (const width of [320, 390, 768, 1024, 1440]) {
  await p.setViewportSize({ width, height: 900 });
  const lost = await p.evaluate(async (ids) => {
    const m = await import(__mod("/assets/js/stats/key-land.js")), s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), out = []; let drawn = 0;
    s.setAttribute("class", "land"); document.querySelector("main").append(s);
    const hills = { "every key": () => 1, "the top row": (q) => (q.y < 0.3 ? 1 : 0.04), "the middle rows": (q) => (q.y > 0.3 && q.y < 0.7 ? 1 : 0.04), "the bottom row": (q) => (q.y > 0.7 ? 1 : 0.04), "every other key": (q, i) => (i % 2 ? 1 : 0.04), "a mixture": (q, i) => [0.3, 0.6, 0.15, 0.45, 0.9][(i * 7) % 5], "no key": () => 0.04 };
    for (const id of ids) for (const [name, f] of Object.entries(hills)) {
      const at = m.spots(id); m.drawLand(s, id, Object.fromEntries(at.map((q, i) => [q.ch, f(q, i)])));
      const v = s.viewBox.baseVal, all = [...s.children], text = [...s.querySelectorAll("text")], box = text.map((t) => t.getBBox()), bad = (what) => out.push(`${id}, ${name}: ${what}`);
      drawn += text.length;
      if (!v.width || text.length !== new Set(at.map((q) => q.ch)).size) bad(`${text.length} letters`);
      const past = (b) => b.x < v.x - 0.5 || b.y < v.y - 0.5 || b.x + b.width > v.x + v.width + 0.5 || b.y + b.height > v.y + v.height + 0.5;
      text.forEach((t, i) => {
        const b = box[i], y0 = b.y + b.height * 0.25, y1 = b.y + b.height * 0.8;
        if (past(b)) bad(`${t.textContent} is cut off`);
        const spots = [0.35, 0.5, 0.65].map((g) => { const q = s.createSVGPoint(); q.x = b.x + b.width * g; q.y = b.y + b.height * 0.55; return q; });
        if (all.slice(all.indexOf(t)).some((e) => e.classList.contains("land__fill") && spots.some((q) => e.isPointInFill(q)))) bad(`${t.textContent} is behind a hill`);
        for (let j = 0; j < i; j++) { const o = box[j]; if (Math.min(b.x + b.width, o.x + o.width) - Math.max(b.x, o.x) > 1 && Math.min(y1, o.y + o.height * 0.8) - Math.max(y0, o.y + o.height * 0.25) > 1) bad(`${t.textContent} lies over ${text[j].textContent}`); }
      });
      if ([...s.querySelectorAll(".land__line")].some((l) => past(l.getBBox()))) bad("the ground is cut off");
    }
    s.remove(); return { out, drawn };
  }, LAYOUT_LIST.filter((l) => l.id !== "numpad").map((l) => l.id));
  chk(lost.drawn > 10000 && !lost.out.length, `the land is whole at ${width} px, in every layout and with any hill at its tallest`, `${lost.out.length} faults: ${lost.out.slice(0, 5).join("; ")}`);
}
chk(!errors.length, "no errors", errors.join(" "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
