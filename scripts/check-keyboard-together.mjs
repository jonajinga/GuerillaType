#!/usr/bin/env node
/* Keyboards among people (keyboards/public-build.js, try-on.js, live/
   lane-keys.js; plans/keyboards-free.md, release 9): a public page may carry a
   board its owner set out, a visitor may try it and keep it, and a race shows
   each typist's own.

   BASE_URL=http://127.0.0.1:8765 node scripts/check-keyboard-together.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pageModules } from "./lib/page-module.mjs";
import { cleanPublicBuild, publicBuildOf, publicLine, buildOfPublic, shownId, BUILD_MAX } from "../src/assets/js/keyboards/public-build.js";
import { pieceOf } from "../src/assets/js/keyboards/parts.js";
import { writePlaces, LINE_MAX, isFreeId, know } from "../src/assets/js/viz/free-board.js";
import { BOARD_FORMS, placesOf } from "../src/assets/js/viz/board-forms.js";
import { handPlaces } from "../src/assets/js/keyboards/hand-form.js";
const BASE = process.env.BASE_URL || "http://127.0.0.1:8765";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? "  " + String(detail).slice(0, 500) : ""}`); ok ? pass++ : fail++; };

console.log("\nWhat a page may carry");
const hands = writePlaces(handPlaces({})), good = { name: "Everyday", settings: {}, parts: ["keyboard-caps-olive"], free: hands };
const clean = cleanPublicBuild(good, pieceOf);
chk(clean && clean.free === hands && clean.parts.join() === "keyboard-caps-olive", "a board set out key by key goes with the build");
chk([...BOARD_FORMS.map((f) => placesOf(f)), handPlaces({ extra: true })].every((P) => publicLine(writePlaces(P))), "every key the site puts on a board may be shown");
chk(!publicLine(hands.replace("KeyQ", "Rude_words")) && !publicLine("<b>") && !publicLine(`${hands};`.repeat(40)) && cleanPublicBuild({ ...good, free: hands.replace("KeyQ", "Rude_words") }, pieceOf).free === undefined, "a key that is not a keyboard's own is refused, and so is a line too long");
chk(cleanPublicBuild({ ...good, parts: ["keyboard-form-75", "keyboard-caps-olive"] }, pieceOf).parts.join() === "keyboard-caps-olive", "it takes the place of a board of the Shop");
chk(hands.length < LINE_MAX && BUILD_MAX === 1024, "the line and the rest each keep to a limit", String(hands.length));
{ know("free-abcde", hands); const kb = { active: "b1", builds: [{ id: "b1", name: "Everyday", parts: ["free-abcde", "keyboard-caps-olive"], settings: {} }] }, p = publicBuildOf(kb, new Set(["keyboard-caps-olive"]), pieceOf, { "free-abcde": hands }); chk(p.free === hands && !JSON.stringify(p).includes("free-abcde") && publicBuildOf(kb, new Set(), pieceOf, {}).free === undefined, "a profile publishes the board it wears, and never its own name for it"); }
{ const b = buildOfPublic(clean); chk(isFreeId(b.parts[0]) && b.parts[0] === shownId(hands) && pieceOf(b.parts[0]).kind === "board", "the reader's browser draws it as a board"); }

const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH }), errors = [];
const ctx = await browser.newContext({ serviceWorkers: "block", viewport: { width: 1000, height: 800 } }), p = await ctx.newPage();
await pageModules(ctx);
p.on("pageerror", (e) => errors.push(e.message));
const prefs = () => p.evaluate(async () => (await import(__mod("/assets/js/profiles.js"))).getActive().preferences || {});
const open = async () => { await p.goto(`${BASE}/keyboard/`, { waitUntil: "load" }); await p.waitForFunction(() => document.querySelectorAll("#tt-live-keyboard-svg .live-kb__key").length > 20, null, { timeout: 20000 }); };
const lend = (b, by) => p.evaluate(async ([x, y]) => (await import(__mod("/assets/js/keyboards/try-on.js"))).lend(x, y), [b, by]);
const shown = () => p.evaluate(() => ({ line: document.getElementById("wb-trying").hidden ? "" : document.getElementById("wb-trying-line").textContent, keep: !document.getElementById("wb-keep").hidden, buy: !document.getElementById("wb-buy").hidden, places: document.querySelectorAll("#tt-live-keyboard-svg [data-place]").length }));

console.log("\nTrying somebody's keyboard");
await open(); chk((await shown()).line === "", "nothing is tried until a page lends it");
const was = JSON.stringify((await prefs()).keyboard || null);
await lend(good, "olive-otter-12"); await open();
let s = await shown();
chk(/^Trying olive-otter-12's keyboard\. One part is not yours: olive/i.test(s.line) && s.keep && !s.buy && s.places === handPlaces({}).length, "it is on the workbench whole, and what is not yours is named", JSON.stringify(s));
chk(JSON.stringify((await prefs()).keyboard || null) === was && !(await prefs()).freeBoards, "nothing is saved while it is tried");
await p.click("#wb-putback"); s = await shown(); chk(s.line === "" && s.places === 0, "Put back brings your own", JSON.stringify(s));
await open(); chk((await shown()).line === "", "a lent keyboard is taken once");
await lend(good, "<b>x</b>"); await open();
chk(/^Trying another person's keyboard/.test((await shown()).line), "a name that is not a codename is not shown");
await p.click("#wb-keep");
const k = await prefs(), made = k.keyboard.builds.find((b) => b.parts.some((x) => x.startsWith("free-")));
chk(k.keyboard.builds.length === 2 && made && !made.parts.includes("keyboard-caps-olive") && Object.values(k.freeBoards).join() === hands && !made.parts.includes(shownId(hands)), "Keep it makes a build of your own, with the board and without what you do not own", JSON.stringify(k.keyboard));
s = await shown(); chk(s.line === "" && s.places === handPlaces({}).length, "and it stays on the workbench", JSON.stringify(s));
await p.evaluate(() => sessionStorage.setItem("gt:try-keyboard", '{"pub":{"name":"<i>","parts":7}}')); await open();
chk((await shown()).line === "", "what is not a keyboard is let go");

console.log("\nIn a race");
await p.goto(`${BASE}/practice/`, { waitUntil: "load" });
const lane = await p.evaluate(async (line) => {
  const [{ createTrack }, L, { knowShown }] = await Promise.all([import(__mod("/assets/js/live/track.js")), import(__mod("/assets/js/live/lane-keys.js")), import(__mod("/assets/js/viz/free-board.js"))]);
  knowShown("free-lanes1", line);
  const racers = [{ n: 1, name: "a", mark: "circle", you: true }, { n: 2, name: "olive-otter-12", mark: "square" }], out = {};
  const make = (reduced) => { const t = createTrack({ id: `t${reduced}`, racers, form: "lanes", reduced }); t.el.style.width = "800px"; document.body.append(t.el); return t; };
  const t = make(false), mine = await L.myKeys(), theirs = L.laneKeys("free-lanes1", "dvorak");
  t.keys(1, mine); t.keys(2, theirs); t.keys(2, theirs);
  out.boards = t.el.querySelectorAll(".lane-keys").length;
  const down = (k) => [...k.el.querySelectorAll("[data-down]")].length, at = (k) => { const r = k.el.querySelector("[data-down]"); return r && `${r.getAttribute("x")},${r.getAttribute("y")}`; };
  t.typed(2, 0, "ab c"); out.none = down(theirs); t.typed(2, 1.4, "ab c"); out.one = down(theirs); const first = at(theirs); t.typed(2, 2, "ab c"); out.moved = at(theirs) !== first && down(theirs) === 1; t.typed(2, 3, "ab c"); out.space = down(theirs);
  t.finish(2, 9000); out.after = down(theirs); t.typed(2, 4, "ab c"); out.still = down(theirs);
  const rows = [...t.el.querySelectorAll(".race-track__who")].map((w) => w.getBoundingClientRect()); out.tall = Math.max(...rows.map((r) => r.height)); out.wide = t.el.scrollWidth <= t.el.clientWidth + 1;
  const q = make(true), k2 = L.laneKeys("60", "qwerty"); q.keys(1, k2); q.typed(1, 2, "ab"); out.reduced = down(k2);
  const t0 = performance.now(); for (let i = 0; i < 2000; i++) mine.at(i % 40, "the quick brown fox jumps over the lazy dog"); out.ms = (performance.now() - t0) / 2000;
  return out;
}, hands);
chk(lane.boards === 2 && lane.wide && lane.tall <= 34, "each lane holds its typist's keyboard, and is no taller for it", JSON.stringify(lane));
chk(lane.none === 0 && lane.one === 1 && lane.moved && lane.space === 1, "the key last typed is down, on their own layout, and only that one", JSON.stringify(lane));
chk(lane.after === 0 && lane.still === 0, "the keys rest at the flag");
chk(lane.reduced === 0, "with reduced motion they do not move");
chk(lane.ms < 0.05, "a key costs next to nothing", `${lane.ms} ms`);
chk(!errors.length, "no errors", errors.join(" "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
