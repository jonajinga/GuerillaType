#!/usr/bin/env node
/* check-race-of-two: two people at one keyboard, each against their own
   usual speed (src/race-of-two.njk, pages/race-of-two-page.js,
   games/two/; plans/families.md, F7).

   Always (node):
     A. The halves: by the key, whatever the layout; words that each half can
        type, past the word filter; By turns where a half has too few.
     B. Fair: a road as long as each one's usual, a key the keyboard lost,
        and what is said at the end.
     C. The names: on this computer alone, for 90 days; nothing else is kept
        or sent, and the privacy page says so.
   Browser (BASE_URL):
     D. Together: two typists at once, from the start to the end.
     E. By turns, and the first one's car beside the second's.
     F. A keyboard that loses keys, a swap of sides, a pause, and Escape.
     G. Another layout: its own letters, or By turns; and a phone.
     H. All of it on one screen at five sizes, in a child's place too.
     I. Nothing flashes more than twice in a second, slow or quick.

   Usage: node scripts/check-race-of-two.mjs     (npm run race-of-two)
          BASE_URL=http://localhost:8765 node scripts/check-race-of-two.mjs */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import WORDS from "../src/assets/js/games/two/words.js";
import { ENOUGH, halvesOf, judge, loses, paceOf, picker, RACE, roadOf, said, sideOf, usualOf, wordsFor } from "../src/assets/js/games/two/rules.js";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";
import { LAYOUT_LIST } from "../src/assets/js/engine/layouts.js";
import { counter } from "./lib/flash.mjs";
import CHILD from "../src/_data/childAway.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(join(ROOT, f), "utf8"), bare = (f) => read(f).replace(/\/\*[\s\S]*?\*\//g, "");
/* FULL=1 counts the flashing at nine paces and not three. */
const FULL = process.env.FULL === "1";
const B = (process.env.BASE_URL || "").replace(/\/$/, ""), J = JSON.stringify;
let pass = 0, fail = 0;
const chk = (ok, what, x = "") => { if (ok) pass++; else fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${ok || !x ? "" : `  -- ${x}`}`); };

console.log("\n## A. The halves");
chk(sideOf("KeyT") === 0 && sideOf("KeyY") === 1 && sideOf("KeyB") === 0 && sideOf("KeyN") === 1 && sideOf("Space") === -1, "a key belongs to a side by where it is");
{
  const ids = LAYOUT_LIST.map((l) => l.id).filter((id) => id !== "numpad"), both = ids.filter((id) => wordsFor(id, WORDS));
  const wrong = both.filter((id) => { const sets = halvesOf(id).map((h) => new Set(h.flat().map((k) => k.ch))), w = wordsFor(id, WORDS); return w.some((l, i) => l.length < ENOUGH || l.some((x) => [...x].some((c) => !sets[i].has(c)))); });
  chk(!wrong.length && ["qwerty", "azerty", "qwertz", "colemak", "workman"].every((id) => both.includes(id)), `each half types its own words (${both.length} of ${ids.length} layouts race together)`, wrong.join());
  chk(!wordsFor("dvorak", WORDS) && !wordsFor("russian", WORDS), "a half with too few words makes it By turns");
}
chk(WORDS.length > 200 && WORDS.every((w) => /^[a-z]{2,8}$/.test(w) && !isBlocked(w)) && new Set(WORDS).size === WORDS.length, `the words are plain, short, each once, and pass the word filter (${WORDS.length})`, WORDS.filter((w) => !/^[a-z]{2,8}$/.test(w) || isBlocked(w)).join());
{ const pick = picker(["aa", "bb", "cc", "dd", "ee", "ff", "gg", "hh"]), l = Array.from({ length: 64 }, pick); chk(l.every((w, i) => !i || w !== l[i - 1]) && new Set(l.slice(0, 8)).size === 8, "no word comes twice together, and none again until all have come"); }

console.log("\n## B. Fair");
chk(Math.abs(roadOf(1.5) / 1.5 - RACE) < 1e-9 && Math.abs(roadOf(6) / 6 - RACE) < 1e-9, "at their usual, a child and a grown person take the same time as the train");
chk(paceOf(2, 9) === 0.6 && Math.abs(paceOf(21, 10) - 2) < 1e-9 && usualOf([1, 9, 2]) === 2, "a usual is the middle of what was typed, and one wild race does not move it");
{
  const is = (ch) => (w) => w === ch;
  chk(judge("cat", is("c"), true) === 1 && judge("cat", is("a"), false) === 0 && judge("cat", is("a"), true) === 2 && judge("cat", is("t"), true) === 0, "a letter skipped while the other has a key down is a lost key, and no mistake");
  chk(loses(4, 60) && !loses(3, 20) && !loses(4, 200), "only many of them offer By turns");
}
const ends = [said(["Mia", "Dad"], [true, true]), said(["Mia", "Dad"], [true, false]), said(["", ""], [false, true]), said(["Mia", "Dad"], [false, false])];
chk(J(ends) === J(["You both beat the train!", "Mia beat the train!", "The blue car beat the train!", "The train got there first."]), "the end speaks of the train, and never of who was slower", J(ends));

console.log("\n## C. What is kept");
{
  const page = bare("src/assets/js/pages/race-of-two-page.js"), rules = bare("src/assets/js/games/two/rules.js");
  chk(!/fetch\(|sendBeacon|updateActive|recordSession|reportService|localStorage/.test(page) && !/fetch\(|sendBeacon/.test(rules), "the page sends nothing, saves no run, and writes no profile");
  chk((rules.match(/setItem\(/g) || []).length === 1 && /JSON\.stringify\(\{ names: names\.map\(clean\), how, last: now \}\)/.test(rules), "the two names, the way of racing, and the day are all it keeps");
  chk(/"gt:two"/.test(bare("src/assets/js/room-move.js")) && /removeItem\("gt:two"\)/.test(bare("src/assets/js/pages/settings-boot.js")) && /gt:two/.test(bare("src/assets/js/main.js")) && !/gt:two/.test(["src/assets/js/sync/keep.js", "src/assets/js/sync/engine.js"].map(bare).join("")), "they stay on the computer, go with Delete everything, and sync knows nothing of them");
  chk(/The two names typed for \[a race of two\]/.test(read("src/privacy.md")), "and the privacy page says so");
  chk(!eval(CHILD.pattern).test("/games/race-of-two/"), "a child's place has it");
}

if (!B) console.log("\n(BASE_URL not set: the browser half was skipped)");
else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const { readUntil } = await import("./lib/settled.mjs");
  const browser = await chromium.launch(), errors = [], sent = [];
  const open = async ({ layout = "", before = null, keep = null, ...o } = {}) => {
    const c = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: "block", ...o }); if (before) await c.addInitScript(before);
    const p = await c.newPage(); p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    p.on("request", (r) => { if (r.method() !== "GET" || /zelda/i.test(decodeURIComponent(r.url()))) sent.push(`${r.method()} ${r.url()}`); });
    if (layout || keep) { await p.goto(`${B}/about/`); await p.evaluate(async ([l, k]) => { if (k) localStorage.setItem("gt:two", JSON.stringify(k)); if (!l) return; const { updateActive } = await import("/assets/js/profiles.js"); updateActive((x) => { x.settings = { ...(x.settings || {}), layout: l }; return x; }); }, [layout, keep]); }
    await p.goto(`${B}/games/race-of-two/`); await p.waitForSelector("#duo[data-ready]"); return { p, c };
  };
  const at = (p) => p.evaluate(() => { const d = document.getElementById("duo").dataset, h = document.getElementById("duo"); return { phase: d.phase, turn: d.turn, count: d.count || "", held: h.classList.contains("is-held"), want: [0, 1].map((i) => (document.querySelector(`#duo-p${i} .is-now`) || {}).textContent || ""), next: [0, 1].map((i) => { const n = document.querySelector(`#duo-p${i} .is-now`); return n ? (n.nextElementSibling || {}).textContent || document.querySelector(`#duo-p${i} .duo__next`).textContent[0] : ""; }) }; });
  /* Two typists, `rate` keys a second each, until `stop` says so. */
  const race = async (p, rate, { stop = (s) => s.phase === "end", miss = 0, touch = false, codes = null } = {}) => {
    const due = [0, 0], seen = []; let lost = 0; const t0 = Date.now();
    while (Date.now() - t0 < 150000) {
      const s = await at(p); if (seen[seen.length - 1] !== s.phase + s.turn) seen.push(s.phase + s.turn); if (stop(s)) return { seen, s, lost };
      if (s.phase === "hand") { await p.waitForTimeout(150); if (touch) await p.tap("#duo-stage"); else await p.keyboard.press("Space"); continue; }
      if (!s.count) for (const i of [0, 1]) if (s.want[i] && Date.now() >= due[i]) {
        due[i] = Date.now() + 1000 / rate[i]; let ch = s.want[i];
        if (miss && i === 0 && Math.random() < miss) { /* The keyboard loses it: the next one comes, while the other holds a key. */ lost++; await p.keyboard.down("p"); await p.keyboard.press(s.next[0]); await p.keyboard.up("p"); continue; }
        if (touch) await p.keyboard.insertText(ch); else await p.keyboard.press(codes ? codes[i][ch] : ch);
      }
      await p.waitForTimeout(15);
    }
    return { seen, s: await at(p), lost, late: true };
  };
  const names = async (p, a, b) => { await p.fill("#duo-n0", a); await p.fill("#duo-n1", b); };
  const everything = (p) => p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("tt:profiles") || "[]").map(({ preferences, ...x }) => x)));

  console.log("\n## D. Together");
  {
    const { p, c } = await open(), was = await everything(p); await names(p, "Zelda", "Dad");
    chk(await p.locator("#duo-p0 .duo__cap").count() === 15 && await p.locator("#duo-p1 .duo__cap").count() === 11, "each sees the letters of their own half");
    await p.click("#duo-go"); const r = await race(p, [2, 5]);
    chk(J(r.seen) === J(["warm", "race", "end"]), "a warm-up, then the race, then the end", J(r.seen));
    const told = await p.textContent("#duo-told"); chk(/^(You both|Zelda|Dad) beat the train!$|^The train got there first\.$/.test(told) && await p.evaluate(() => document.activeElement.id === "duo-told"), "the end is said, and has the focus", told);
    chk(await everything(p) === was && J(Object.keys(await p.evaluate(() => JSON.parse(localStorage.getItem("gt:two")))).sort()) === J(["how", "last", "names"]), "no run and no speed is kept, only the names");
    await p.click("#duo-again"); chk((await readUntil(() => at(p), (s) => s.phase === "race")).phase === "race", "Again goes straight to the race");
    const marks = () => p.evaluate(() => [document.documentElement.hasAttribute("data-typing-page"), document.body.hasAttribute("data-running")]);
    chk(J(await marks()) === "[true,true]", "while they race the page says so, as a test does, and the camp at its foot rests");
    await p.keyboard.press("Escape"); chk((await at(p)).phase === "start", "Escape goes back to the start"); chk(J(await marks()) === "[true,false]", "and no longer then");
    await p.reload(); await p.waitForSelector("#duo[data-ready]"); chk(await p.inputValue("#duo-n0") === "Zelda", "the names are there the next time");
    await p.click("#duo-swap"); chk(await p.inputValue("#duo-n0") === "Dad" && await p.inputValue("#duo-n1") === "Zelda", "F. and the two can change sides");
    await c.close();
  }
  console.log("\n## E. By turns");
  {
    const { p, c } = await open(); await names(p, "Zelda", ""); await p.click('[data-how="turns"]'); await p.click("#duo-go");
    chk((await p.textContent("#duo-who")) === "Zelda" && await p.locator("#duo-p0 .duo__cap").count() === 26, "the first is called by name, and has the whole keyboard");
    chk(await p.isVisible("#duo-press") && (await p.textContent("#duo-press")) === "Press any key", "and is told what to do");
    const r = await race(p, [3, 6]); chk(J(r.seen) === J(["hand0", "warm0", "hand1", "warm1", "hand0", "race0", "hand1", "race1", "end1"]) || r.seen.filter((x) => /^race/.test(x)).length === 2, "two warm-ups, then a race each", J(r.seen)); await c.close();
  }
  console.log("\n## F. A keyboard that loses keys, and a pause");
  {
    const { p, c } = await open(); await p.click("#duo-go"); const r = await race(p, [3, 0.001], { miss: 0.3, stop: (s) => s.phase === "race" && s.held === false && s.count === "" });
    chk(!(await p.locator("#duo-p0 .is-wrong").count()) && r.lost > 1, "a lost key is not shown as a mistake", String(r.lost));
    await p.keyboard.press("KeyB"); await p.evaluate(() => dispatchEvent(new Event("blur"))); chk((await at(p)).held, "with the window left, the race waits");
    await p.evaluate(() => { const b = document.getElementById("duo-sound"); if (b) b.focus(); }); await p.keyboard.press("KeyH"); chk(!(await at(p)).held, "and any letter goes on, with a button pressed last too");
    const e = await race(p, [3, 3], { miss: 0.35 }); chk(e.s.phase === "end" && await p.isVisible("#duo-lost") && await p.isVisible("#duo-turns"), "where many are lost, the end says so and offers By turns", J([e.lost, e.s.phase]));
    await p.click("#duo-turns"); chk((await at(p)).phase === "hand" && await p.getAttribute("#duo", "data-how") === "turns", "which begins it"); await c.close();
  }
  console.log("\n## G. Another layout, and a phone");
  {
    const a = await open({ layout: "colemak" }); chk(await a.p.isVisible("#duo-how") && (await a.p.locator("#duo-p1 .duo__cap").allTextContents()).join("").startsWith("JLUY"), "Colemak has its own letters on each half"); await a.c.close();
    const d = await open({ layout: "dvorak" }); chk(!(await d.p.isVisible("#duo-how")) && await d.p.getAttribute("#duo", "data-how") === "turns", "Dvorak, with every vowel on one side, races by turns"); await d.c.close();
    const t = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); chk(!(await t.p.isVisible("#duo-how")), "a phone races by turns"); await t.p.tap("#duo-go"); chk((await t.p.textContent("#duo-press")) === "Tap here" && await t.p.isVisible("#duo-press"), "and says to tap");
    const r = await race(t.p, [4, 4], { touch: true, stop: (s) => s.phase === "race" }); chk(r.s.phase === "race", "with its own keyboard", J(r.seen)); await t.c.close();
    const old = await open({ keep: { names: ["Zelda", "Dad"], how: "together", last: "2020-01-01T00:00:00.000Z" } }); chk(await old.p.inputValue("#duo-n0") === "" && !(await old.p.evaluate(() => localStorage.getItem("gt:two"))), "names 90 days old are gone"); await old.c.close();
  }
  console.log("\n## H. One screen");
  for (const [width, height, touch] of [[1440, 900], [1280, 720], [1024, 1366, 1], [390, 844, 1], [390, 480, 1]]) {
    const { p, c } = await open({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch, reducedMotion: "reduce" }); const go = await p.$eval("#duo-go", (e) => Math.round(e.getBoundingClientRect().bottom)); if (touch) await p.tap("#duo-go"); else await p.click("#duo-go");
    await race(p, [0.001, 0.001], { touch: !!touch, stop: (s) => s.phase === "warm" }); await p.waitForTimeout(300);
    const v = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth <= innerWidth, foot: Math.round(Math.max(...[...document.querySelectorAll(".duo__p")].filter((e) => e.getClientRects().length).map((e) => e.getBoundingClientRect().bottom))) }));
    chk(v.wide && v.foot <= height && (go <= height || height < 600), `${width} by ${height}: the road and the words are in view`, J([v, go])); await c.close();
  }
  for (const [width, height, touch, theme] of [[390, 844, 0, "light"], [390, 844, 1, "dark"], [360, 640, 0, "dark"], [360, 640, 1, "light"]]) {
    const { p, c } = await open({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch, reducedMotion: "reduce" }); await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme); await p.waitForTimeout(300);
    const v = await p.evaluate(() => { const at = (s) => document.querySelector(s).getBoundingClientRect(); return { start: Math.round(at("#duo-go").bottom), bar: Math.round(at(".tab-bar").top), road: Math.round(at("#duo-stage").height), y: scrollY }; });
    chk(v.y === 0 && v.bar > 0 && v.start <= v.bar - 8 && v.road >= 170, `${width} by ${height}, ${touch ? "a phone" : "a narrow window"}, ${theme}: Start is in view, clear of the bottom bar`, J(v)); await c.close();
  }
  if (existsSync(join(ROOT, "_site", "child", "index.html"))) {
    const child = () => { if (localStorage.getItem("gt:room")) return; localStorage.setItem("gt:room", JSON.stringify({ at: "child", kids: [{ id: "k1", name: "Mia" }] })); localStorage.setItem("gt:room-last", String(Date.now())); sessionStorage.setItem("gt:room-tab", "child"); localStorage.setItem("tt:profiles", JSON.stringify([{ id: "k1", name: "Mia", preferences: {}, settings: {} }])); localStorage.setItem("tt:active-profile", JSON.stringify("k1")); };
    const { p, c } = await open({ before: child }); chk(await p.inputValue("#duo-n0") === "Mia", "in a child's place it opens, with the child's own name"); await c.close();
  }
  console.log("\n## I. Nothing flashes");
  {
    /* Whole races at 60 frames a second, by the site's one counter: two in a
       second is the most this site allows. The land passes at the pace of each
       one's usual, so slow and quick are how long a race takes. A few large
       steps are a child's keys, and many small ones a quick typist's. */
    const { p, c } = await open({ viewport: { width: 1280, height: 800 } });
    const KINDS = [[1240, 420, 30, 30.6, [24, 150], 0, "a close finish at the usual pace"], [1240, 420, 48, 50, [18, 60], 3, "a slow race with wrong keys"], [1240, 420, 22, 36, [40, 140], 0, "one far ahead"], [390, 400, 30, 30.6, [30, 150], 0, "a close finish"], [390, 400, 48, 52, [18, 60], 3, "a slow race with wrong keys"],
      /* The worst of a sweep at 40 to 75 wpm: a window 768 px wide, 40 wpm. */ [736, 560, 22, 22, [73, 73], 0, "both level, to the finish"]];
    /* A fault once showed only at two widths, and only between two speeds. */
    for (const [w, h] of [[390, 400], [768, 460], [1240, 420], [1240, 560]]) for (const pace of FULL ? [16, 19, 22, 26, 30, 34, 40, 46, 54] : [19, 26, 34]) KINDS.push([w, h, pace, pace * 1.08, [pace, pace * 5], pace % 4 ? 0 : 2, `${pace} seconds`]);
    for (const [w, h, first, second, keys, wrong, what] of KINDS) {
      const n = await p.evaluate(async ({ w, h, first, second, keys, wrong, src }) => {
        const { createRoadForTwo } = await import("/assets/js/games/course/road-two.js"), counter = new Function(`return (${src})`)(), host = document.createElement("div"); host.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;overflow:hidden`; document.body.append(host);
        const { figureSvgWith } = await import("/assets/js/og/figure.js"), { outfitSvgLoaded } = await import("/assets/js/og/outfit-lazy.js"), of = (id) => ({ id, who: "gorilla", figureOf: (o) => figureSvgWith(outfitSvgLoaded, { who: "gorilla", ...o }) });
        const road = createRoadForTwo(host, { drivers: [of("f0"), of("f1")], paints: ["#e0a02a", "#2f6fae"] }); road.resize(w, h, 1); await new Promise((ok) => setTimeout(ok, 700));
        const z = 5, cw = Math.round(w / z), ch = Math.round(h / z), cv = document.createElement("canvas"); cv.width = cw; cv.height = ch; const g = cv.getContext("2d", { willReadFrequently: true }), count = counter(cw, ch, z), ends = [first, second], home = [0, 0], secs = second + 4; let place = 0;
        for (let f = 0; f < secs * 60; f++) {
          const t = f / 60, at = ends.map((e, i) => Math.min(1, Math.floor((t / e) * keys[i]) / keys[i])); at.forEach((v, i) => { if (v >= 1 && !home[i]) { home[i] = ++place; road.home(i, place); } });
          if (wrong && f % Math.round(60 * wrong) === 30) road.wrong(f % 2); if (f % 47 === 0) road.word(f % 2); road.step(1 / 60, { cars: at, train: t / 30 }); road.whole(g, 1 / z); count.see(g.getImageData(0, 0, cw, ch).data, t); if (f % 120 === 0) await new Promise((ok) => setTimeout(ok));
        }
        host.remove(); return count.sum(secs);
      }, { w, h, first, second, keys, wrong, src: counter.toString() });
      chk(n.light.most <= 2 && n.red.most <= 2, `${w} by ${h}, ${what}: ${n.light.most} in a second at most`, J(n));
    }
    await c.close();
  }
  chk(!sent.length, "nothing was sent, and no name was in an address", sent.slice(0, 4).join(" | "));
  chk(!errors.length, "no error in the console", errors.slice(0, 4).join(" | "));
  await browser.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
