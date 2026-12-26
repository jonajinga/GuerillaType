#!/usr/bin/env node
/* The site's keyboard, typed by touch (plans/touch-keyboard.md):
   engine/touch-keys.js, engine/virtual-keyboard.js, and
   keyboards/touch-choice.js.

   A. Without a page: any order of fingers. Letters come in the order the
      fingers came, none is lost, and none is typed twice.
   B. In a page, with touches the browser itself makes: a game starts with it,
      Close is remembered, and a real keyboard makes it step aside.
   C. It is the person's own keyboard: each choice of the workbench is seen or
      heard on it, or stands in CANNOT, below.
   D. Its letters are timed and judged as a person's.
   E. The test and every mode have it, from the first paint.
   F. Speed, on a processor slowed four times.
   G. A round's keys have the letters of its words, in every language the games
      offer, and the card of a paused round stands whole over them.
   What each layout's keys are is onscreen-keyboard's to check.

   BASE_URL=http://127.0.0.1:8765 node scripts/check-touch-keyboard.mjs */
import { createTouchKeys, nearestKey, HOLD_MS } from "../src/assets/js/engine/touch-keys.js";
import { typingLayers, layoutFits, layoutFor } from "../src/assets/js/engine/keyboard-layers.js";
import { LAYOUT_LIST } from "../src/assets/js/engine/layouts.js";
import { readFileSync } from "node:fs";
import { keysForRound } from "../src/assets/js/keyboards/touch-choice.js";
import { cleanWords, fits, roundLetters } from "../src/assets/js/games/words.js";
import { typesLetter } from "../src/assets/js/games/letters.js";
import { BLOCKED_BY_LANG } from "../src/assets/js/engine/wordfilter-langs.js";
import LANGS from "../src/_data/gameLangs.js";

let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok ? "  " + (typeof detail === "string" ? detail : JSON.stringify(detail)).slice(0, 600) : ""}`); ok ? pass++ : fail++; };
const done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };

console.log("A. What the fingers mean");
/* Keys on a line, one every twenty steps, and a clock that is turned by hand. */
const letter = (c, alts = []) => ({ action: "", base: c, shift: c.toUpperCase(), alts });
const rig = ({ next = () => null, free = false } = {}) => {
  const keys = [..."abcdefgh"].map((c) => letter(c, c === "e" ? ["é", "è"] : []));
  keys.push({ action: "shift" }, { action: "Backspace" }, { action: "layer", to: 0 }, { ...letter("1"), shift: "1" }, { ...letter("'"), shift: "'" }, { ...letter(" "), shift: " " });
  const at = Object.fromEntries(keys.map((k, i) => [k.action || k.base, i * 20]));
  let now = 0, n = 0; const due = new Map(), out = [], held = [], row = { list: null, at: null };
  const T = createTouchKeys({
    at: (x) => keys[Math.round(x / 20)] || null, altAt: () => row.at, over() {},
    press: (k) => out.push(k), release: (k) => held.push(k), changed() {}, lit() {}, peek() {},
    open: (k, list) => { row.list = list; }, close: () => { row.list = null; }, next: () => next(out), free: () => free,
  }, { after: (ms, f) => { due.set(++n, [now + ms, f]); return n; }, stop: (i) => due.delete(i) });
  const wait = (ms) => { const end = now + ms; for (;;) { const [i, d] = [...due].filter(([, d]) => d[0] <= end).sort((a, b) => a[1][0] - b[1][0])[0] || []; if (!d) break; due.delete(i); now = d[0]; d[1](); } now = end; };
  const down = (k, id = 1) => T.down(id, at[k], 0, now), up = (k, id = 1) => T.up(id, at[k], 0), tap = (k, id) => { down(k, id); up(k, id); };
  return { T, out, held, row, wait, down, up, tap, move: (k, id = 1) => T.move(id, at[k], 0), text: () => out.join("") };
};
{
  const r = rig(); r.down("a", 1); r.down("b", 2); r.up("a", 1); r.down("c", 3); r.up("c", 3); r.up("b", 2);
  chk(r.text() === "abc" && r.held.join("") === "acb", "thumbs that overlap type in the order they landed, and each key comes up as its own finger lifts", [r.out, r.held]);
  /* A thousand random hands: as many letters as landings, in their order. */
  let bad = 0, seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let run = 0; run < 1000; run++) {
    const q = rig({ next: () => (rnd() < .2 ? "é" : "a") }), want = [], on = [];
    for (let i = 0; i < 30; i++) {
      if (on.length && rnd() < .5) { const [k, id] = on.splice(Math.floor(rnd() * on.length), 1)[0]; q.up(k, id); }
      if (on.length < 5) { const k = "abcdefgh"[Math.floor(rnd() * 8)], id = 100 + i; q.down(k, id); want.push(k); on.push([k, id]); }
      if (rnd() < .3) q.wait(rnd() * 60);
    }
    for (const [k, id] of on) q.up(k, id);
    if (q.text() !== want.join("") || q.held.length !== want.length || q.T.touching) bad++;
  }
  chk(bad === 0, "a thousand runs of one to five fingers lose no letter, add none, and leave no key down", `${bad} went wrong`);
  const s = rig(); s.down("a"); s.move("c"); s.up("d");
  chk(s.text() === "a", "a finger that slides after it has landed types its letter once, and no other", s.out);
  const l = rig(); l.down("a"); l.T.cancel(1); chk(l.text() === "a" && l.held.length === 1, "a touch the browser takes away has still typed, and its key comes up");
}
{
  const r = rig(); r.tap("shift"); r.tap("a"); r.tap("b"); chk(r.text() === "Ab", "Shift tapped holds for one letter", r.text());
  const c = rig(); c.tap("shift"); c.wait(100); c.tap("shift"); c.tap("a"); c.tap("b"); c.tap("shift"); c.tap("c"); chk(c.text() === "ABc", "tapped twice quickly it stays until it is tapped again", c.text());
  const o = rig(); o.tap("shift"); o.wait(900); o.tap("shift"); o.tap("a"); chk(o.text() === "a", "and tapped twice slowly it is off again", o.text());
  const h = rig(); h.down("shift", 1); h.tap("a", 2); h.tap("b", 2); h.up("shift", 1); h.tap("c", 2); chk(h.text() === "ABc", "held, it lasts as long as the finger", h.text());
  const s = rig(); s.down("shift"); s.move("c"); s.up("c"); s.tap("d"); chk(s.text() === "Cd", "a finger may land on Shift, slide to a letter, and lift", s.text());
  const p = rig(); p.down("layer"); const was = p.T.state.layer; p.move("1"); p.up("1"); chk(was === 0 && p.text() === "1" && p.T.state.layer === "letters", "and the same from 123, which goes back to the letters", [p.out, p.T.state.layer]);
  const q = rig(); q.tap("layer"); q.tap("1"); chk(q.T.state.layer === 0, "123 tapped stays on the numbers");
  const back = ["'", " "].map((c) => { const x = rig(); x.tap("layer"); x.tap("1"); x.tap(c); return x.T.state.layer; }), n = rig(); n.T.reset(0); n.tap("1"); n.tap(" ");
  const w = rig(); w.down("layer", 1); w.tap("'", 2); const during = w.T.state.layer; w.tap("1", 2); w.up("layer", 1);
  chk(back.join() === "letters,letters" && n.T.state.layer === 0 && during === 0 && w.text() === "'1" && w.T.state.layer === "letters", "the letters come back after an apostrophe or a space, but not in a text of figures alone, nor while 123 is held", [back, n.T.state.layer, during, w.out, w.T.state.layer]);
}
{
  const e = rig({ next: () => "x" }); e.down("e"); const at = e.text(); e.wait(HOLD_MS + 50); e.up("e");
  chk(at === "e" && e.text() === "e" && !e.row.list, "a letter with accents under it types at once, however long it is held, where the text wants none of them", e.out);
  const w = rig({ next: () => "é" }); w.down("e"); const early = w.text(); w.wait(HOLD_MS + 20); const list = (w.row.list || []).join(""); w.row.at = "é"; w.up("e");
  chk(early === "" && list === "eéè" && w.text() === "é" && w.held.length === 1, "where the text wants one, a long press shows them, and the one under the finger is typed", [early, list, w.out]);
  const t = rig({ next: () => "é" }); t.tap("e"); chk(t.text() === "e", "and a tap types the plain letter, as it would anywhere", t.out);
  const o = rig({ next: () => "é" }); o.down("e", 1); o.tap("b", 2); o.up("e", 1); chk(o.text() === "eb", "a second finger does not overtake one that waits", o.out);
  const z = rig({ free: true }); z.down("e"); z.wait(HOLD_MS + 20); z.row.at = "è"; z.up("e"); chk(z.out.join() === "e,Backspace,è", "with no text to keep to, the accent takes the letter's place", z.out);
  const b = rig(); b.down("Backspace"); b.wait(1000); b.up("Backspace"); const n = b.out.length; b.wait(1000); chk(n > 6 && b.out.length === n, "Backspace held goes on until it is let go", n);
}
{
  const T = typingLayers("qwerty", ""), boxes = T.rows.flatMap((r, y) => r.map((k, x) => ({ k, l: x * 39 + (y ? 20 : 0), r: x * 39 + 39 + (y ? 20 : 0), t: y * 48, b: y * 48 + 48 })));
  let none = 0; for (let x = -5; x < 400; x += 3) for (let y = -5; y < 200; y += 3) if (!nearestKey(boxes, x, y)) none++;
  chk(none === 0 && nearestKey(boxes, 2, 70).k.base === "a" && nearestKey(boxes, 388, 70).k.base === "l", "every place on the keys belongs to the nearest one, the ends of a short row too", none);
  chk(!layoutFits("qwerty", "привет") && layoutFor("привет") === "russian" && layoutFits("qwerty", "café señor"), "a layout with no letters for a text is not offered, and one of its script is found");
  chk(layoutFor("aàáảãạăằắẳẵặâầấẩẫậ") === "" && layoutFor("한국어") === "" && layoutFor("नमस्ते") === "", "a text whose letters are too many or are put together keeps the device's keyboard");
  const alone = LAYOUT_LIST.filter((l) => l.id !== "numpad" && typingLayers(l.id, "").rows.some((r) => r.length < 3)).map((l) => l.id);
  chk(alone.length === 0, "no layout has a row of one or two keys", alone);
}

/* The languages a round may be in, and the alphabet of each. */
const RTL = ["ar", "he", "fa", "ur"], listOf = (l) => { const j = JSON.parse(readFileSync(new URL(`../src/data/words/${l}-1k.json`, import.meta.url), "utf8")); return Array.isArray(j) ? j : j.words; };
const PLAYED = Object.keys(LANGS).filter((l) => l !== "en" && !RTL.includes(l)).map((l) => ({ l, words: cleanWords(listOf(l), { lang: l, other: BLOCKED_BY_LANG[l] || null }) }));
{
  const lost = [];
  for (const { l, words } of PLAYED) for (const mine of ["qwerty", "dvorak", "russian", "hebrew"]) {
    const letters = roundLetters({ words }, ""), k = keysForRound(mine, letters, l), T = k && typingLayers(k.id, k.needed);
    /* Each letter is typed on the letters themselves, or by a press held there. */
    const none = !k ? ["no keys"] : [...letters].filter((c) => ![c, ...(typesLetter(c.normalize("NFD")[0], c) ? [c.normalize("NFD")[0]] : [])].some((x) => (T.reach(x) || {}).layer === "letters"));
    if (none.length) lost.push([l, mine, k && k.id, none.join("")]);
  }
  chk(PLAYED.length > 30 && lost.length === 0, `each letter of the words of ${PLAYED.length} languages is on the keys a round brings up, whatever layout the person has`, lost);
  const id = (mine, text, l) => (keysForRound(mine, text, l) || {}).id;
  chk(id("dvorak", "street", "en") === "dvorak" && id("russian", "groß", "de") === "qwertz" && id("dvorak", "мир", "ru") === "russian" && id("ukrainian", "мир", "ru") === "ukrainian", "the person's own layout first, then the one made for the language");
  const two = (mine) => { const k = keysForRound(mine, "мир freeze", "ru") || {}; return `${k.id}, ${(k.second || {}).layout}`; };
  chk(two("qwerty") === "russian, qwerty" && two("dvorak") === "russian, dvorak" && two("ukrainian") === "ukrainian, qwerty" && !keysForRound("qwerty", "한국어 freeze", "ko"), "a round in two alphabets has keys for each, the person's own first", [two("qwerty"), two("dvorak"), two("ukrainian")]);
  chk(!layoutFits("hebrew", "street") && layoutFits("hebrew", "STREET") && !layoutFits("hebrew", "Street"), "a layout with capitals alone does not type small letters");
}

const B = process.env.BASE_URL;
if (!B) { console.log("\nNo BASE_URL: the parts that open the site were left out."); done(); }
const { chromium, keyCardAsBuilt } = await import("./lib/gate-browser.mjs");
keyCardAsBuilt();
const { pageModules } = await import("./lib/page-module.mjs");
const browser = await chromium.launch(), errors = [];
const open = async ({ w = 390, h = 844, touch = true, prefs = null, settings = null, bought = [] } = {}) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch, serviceWorkers: "block" });
  await pageModules(ctx);
  const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(e.message));
  if (prefs || settings) { await p.goto(B + "/privacy/"); await p.evaluate(async ([a, b, ids]) => { const m = await import(__mod("/assets/js/profiles.js")); m.updateActive((q) => { q.preferences = { ...q.preferences, ...a }; q.settings = { ...q.settings, ...b }; q.depot = { ...q.depot, bought: Object.fromEntries(ids.map((id) => [id, { at: "2026-11-01T00:00:00Z", price: 50 }])) }; return q; }); }, [prefs, settings, bought]); }
  const cdp = await ctx.newCDPSession(p);
  const touchAt = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y, id = 0]) => ({ x, y, id })) });
  const box = (sel) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; }, sel);
  const key = (ch) => box(`#tt-vkbd .vkbd__row [data-k="${ch}"]`);
  return { p, ctx, cdp, touchAt, box, key, end: () => ctx.close() };
};
const kept = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles"))[0]);
const up = (p) => p.evaluate(() => { const k = document.getElementById("tt-vkbd"); return !!k && !k.hidden && k.getBoundingClientRect().height > 100; });
const play = async (o) => { await o.p.goto(B + "/practice/game/", { waitUntil: "load" }); await o.p.waitForFunction(() => window.__ttGame); if (o.touch !== false) await o.p.tap("#game-start"); else await o.p.click("#game-start"); await o.p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 20000 }); };
const testReady = async (p, url) => { await p.goto(B + url, { waitUntil: "load" }); await p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length && document.querySelector("#tt-vkbd [data-code]"), null, { timeout: 20000 }); };

console.log("\nB. Where it comes up, and how it goes");
{
  const o = await open(); await play(o);
  const first = await o.p.evaluate(() => ({ im: document.getElementById("game-input").getAttribute("inputmode"), ro: document.getElementById("game-input").readOnly, arena: document.getElementById("gx-arena").getBoundingClientRect().bottom, top: document.getElementById("tt-vkbd").getBoundingClientRect().top, locked: document.querySelector(".vkbd__list").disabled }));
  chk((await up(o.p)) && first.im === "none" && first.ro && Math.abs(first.arena - first.top) <= 1, "a game on a phone starts with it, the phone's own kept closed, and the round ends where it begins", first);
  chk(first.locked, "during a round its layout cannot be changed");
  await o.p.tap("#game-pause"); await o.p.waitForFunction(() => !document.querySelector(".vkbd__list").disabled);
  await o.p.selectOption(".vkbd__list", "dvorak");
  const d = await o.p.evaluate(() => ({ layout: document.getElementById("tt-vkbd").dataset.layout, n: document.querySelectorAll(".vkbd__list option").length, families: document.querySelectorAll(".vkbd__list optgroup").length, ru: !!document.querySelector('.vkbd__list option[value="russian"]') }));
  chk(d.layout === "dvorak" && (await kept(o.p)).settings.layout === "dvorak" && d.n > 40 && d.families > 4 && !d.ru, "paused, its name opens the layouts by family, those that can type this round, and the one chosen is drawn and kept", d);
  await o.p.tap('[data-action="look"]'); const h0 = await o.p.evaluate(() => document.querySelector("#tt-vkbd .vkbd__keys").getBoundingClientRect().height);
  await o.p.evaluate(() => { const r = document.querySelector(".vkbd__size input"); r.value = "130"; r.dispatchEvent(new Event("input", { bubbles: true })); r.dispatchEvent(new Event("change", { bubbles: true })); });
  await o.p.tap('.vkbd__form[data-form="left"]');
  const big = await o.p.evaluate(() => { const k = document.querySelector("#tt-vkbd .vkbd__keys").getBoundingClientRect(), last = document.querySelector('#tt-vkbd [data-action="backspace"]').getBoundingClientRect(); return { h: k.height, right: innerWidth - last.right, arena: Math.round(document.getElementById("gx-arena").getBoundingClientRect().bottom - document.getElementById("tt-vkbd").getBoundingClientRect().top) }; });
  const look = (await kept(o.p)).preferences;
  chk(big.h > h0 * 1.2 && big.right > 40 && Math.abs(big.arena) <= 1 && look.touchKeysSize === 130 && look.touchKeysForm === "left", "its size and its side are set there and kept, and the round makes room", { h0, ...big });
  await o.p.tap("#tt-vkbd .vkbd__close"); const shut = await o.p.evaluate(() => ({ im: document.getElementById("game-input").getAttribute("inputmode"), ro: document.getElementById("game-input").readOnly, way: !document.querySelector("#gx-pause-menu [data-gx-keys]").hidden }));
  chk(!(await up(o.p)) && shut.im === "text" && !shut.ro && shut.way && (await kept(o.p)).preferences.mobileKeyboard === "off", "Close gives the phone's own back, and the way to return is in sight", shut);
  await play(o); chk(!(await up(o.p)), "and the next round remembers it");
  await o.p.tap("#game-pause"); await o.p.tap("#gx-pause-menu [data-gx-keys]"); chk(await up(o.p), "one press brings the site's back");
  await play(o); chk((await up(o.p)) && (await o.p.evaluate(() => document.querySelector("#gx-start [data-gx-keys]").hidden)), "and it is there for the round after, with nothing left to press");
  await o.end();
}
{
  const old = await open({ prefs: { mobileKeyboard: false } }); await play(old); chk(await up(old.p), "a profile from before, with a false nobody chose, starts with it too"); await old.end();
  const real = await open({ prefs: { physicalKeyboard: true } }); await play(real); chk(!(await up(real.p)), "a device said to have a real keyboard does not"); await real.end();
  /* A real key in a round: nothing is laid out again until the round rests. */
  const far = await open(), stage = () => far.p.evaluate(() => Math.round(document.getElementById("gx-arena").getBoundingClientRect().height)); await play(far); const tall = await stage();
  await far.p.keyboard.press("q"); await far.p.waitForTimeout(200); const kept1 = (await up(far.p)) && (await stage()) === tall;
  await far.p.tap("#game-pause"); await far.p.waitForTimeout(200); const went = !(await up(far.p)) && (await stage()) > tall;
  await play(far); const away = !(await up(far.p)); await far.p.touchscreen.tap(195, 300); await far.p.waitForTimeout(200);
  chk(kept1 && went && away && await up(far.p), "a real key in a round leaves the stage as it is; the keys go at the pause and stay away the next round, until a finger asks", { kept1, went, away }); await far.end();
  const pc = await open({ w: 1280, h: 900, touch: false }); pc.touch = false; await play(pc); chk(!(await up(pc.p)) && !(await pc.p.evaluate(() => performance.getEntriesByType("resource").some((r) => /tapped\.js/.test(r.name)))), "nor does a computer, which loads nothing more for it"); await pc.end();
}
{
  const o = await open(); await testReady(o.p, "/practice/?mode=words&words=50&vkbd=1");
  const size = await o.box("#tt-vkbd");
  /* Each thumb lands before the last has lifted. */
  const text = await o.p.evaluate(() => window.__tt.targetArr.slice(0, 60).join("")), at = {}; for (const c of new Set(text)) at[c] = await o.key(c);
  const on = []; let i = 0;
  for (const c of text) { const b = at[c], pt = [b.cx, b.cy, i++ % 4]; on.push(pt); await o.touchAt("touchStart", on); if (on.length > 2) await o.touchAt("touchEnd", [on.shift()]); }
  while (on.length) await o.touchAt("touchEnd", [on.shift()]);
  const got = await o.p.evaluate(() => ({ c: window.__tt.cursor, wrong: window.__tt.errors ?? 0, down: document.querySelectorAll("#tt-vkbd .is-down").length, peeks: [...document.querySelectorAll(".vkbd__peek")].filter((x) => !x.hidden).length }));
  chk(got.c === 60 && got.down === 0 && got.peeks === 0, "60 letters under three overlapping fingers are typed whole, and no key stays down", got);
  const after = await o.box("#tt-vkbd"); chk(size.h === after.h && size.y === after.y, "typing moves nothing of it");
  /* Between two keys, off the end of the short row, and under the space bar. */
  const n0 = await o.p.evaluate(() => { window.__sent = []; document.getElementById("tt-input").addEventListener("keydown", (e) => window.__sent.push(e.key), true); return 0; });
  const a = await o.key("a"), sp = await o.box("#tt-vkbd .vkbd__key--space"), hit = async (x, y) => { await o.touchAt("touchStart", [[x, y]]); await o.touchAt("touchEnd", [[x, y]]); };
  await hit(1, a.cy); await hit(sp.cx, sp.y + sp.h + 2); const near = await o.p.evaluate(() => window.__sent.splice(0)); chk(n0 === 0 && near.join() === "a, ", "a touch beside the A is an A, and one under the space bar is a space", near);
  await o.touchAt("touchStart", [[a.cx, a.cy]]); const peek = await o.p.evaluate(() => { const x = [...document.querySelectorAll(".vkbd__peek")].find((e) => !e.hidden), r = x && x.getBoundingClientRect(), k = document.getElementById("tt-vkbd").getBoundingClientRect(); return x && { t: x.textContent, top: r.top - k.top, left: r.left, right: innerWidth - r.right }; });
  await o.touchAt("touchEnd", [[a.cx, a.cy]]); const q = await o.key("q"); await o.touchAt("touchStart", [[q.cx, q.cy]]); const top = await o.p.evaluate(() => { const x = [...document.querySelectorAll(".vkbd__peek")].find((e) => !e.hidden).getBoundingClientRect(); return x.top - document.getElementById("tt-vkbd").getBoundingClientRect().top; }); await o.touchAt("touchEnd", [[q.cx, q.cy]]);
  chk(peek && peek.t === "a" && peek.left >= 0 && peek.right >= 0 && top >= -1, "the letter shows over the thumb, on the screen, and never over the text", { peek, top });
  await o.p.keyboard.press("k"); await o.p.waitForFunction(() => document.getElementById("tt-vkbd").hidden);
  const gone = await o.p.evaluate(() => ({ inset: window.__ttBottomInset, last: window.__sent.at(-1), ro: document.getElementById("tt-input").readOnly }));
  chk(gone.inset === 0 && gone.last === "k" && gone.ro, "a joined keyboard's first key is typed, and the site's steps aside", gone);
  await o.p.touchscreen.tap(195, 400); chk(await up(o.p), "a tap on the page brings it back"); await o.end();
}
{
  const o = await open({ settings: { language: "es-1k" }, prefs: { mobileKeyboard: "on" } }); await testReady(o.p, "/practice/?mode=words&words=25");
  chk((await o.p.evaluate(() => window.__ttBottomInset)) > 100 && (await o.p.evaluate(() => document.getElementById("tt-input").readOnly)), "chosen in Settings for everywhere, the test has it"); await o.end();
  const s = await open({ w: 1024, h: 768, prefs: { mobileKeyboard: "on", touchKeysForm: "split" } }); await testReady(s.p, "/practice/?mode=words&words=25");
  const halves = await s.p.evaluate(() => ({ t: document.querySelector('#tt-vkbd [data-k="t"]').getBoundingClientRect().right, y: document.querySelector('#tt-vkbd [data-k="y"]').getBoundingClientRect().left, spaces: document.querySelectorAll("#tt-vkbd .vkbd__key--space").length, over: document.documentElement.scrollWidth - innerWidth }));
  chk(halves.y - halves.t > 200 && halves.spaces === 2 && halves.over <= 0, "on a tablet it splits for two thumbs, a space bar for each", halves); await s.end();
  for (const [w, h] of [[320, 568], [844, 390], [820, 1180]]) {
    const v = await open({ w, h, prefs: { mobileKeyboard: "on" } }); await testReady(v.p, "/practice/?mode=words&words=25");
    const m = await v.p.evaluate(() => { const k = [...document.querySelectorAll("#tt-vkbd .vkbd__row [data-code]")].map((e) => e.getBoundingClientRect()), b = document.getElementById("tt-vkbd").getBoundingClientRect(); return { w: Math.min(...k.map((r) => r.width)), h: Math.min(...k.map((r) => r.height)), share: b.height / innerHeight, over: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll("#tt-vkbd .vkbd__cap")].filter((e) => e.scrollWidth > e.clientWidth + 1).length }; });
    chk(m.w >= 28 && m.h >= 28 && m.share <= .45 && m.over <= 0 && m.cut === 0, `${w} by ${h}: keys a thumb can hit, under half the screen, and no name cut`, m); await v.end();
  }
}

/* What the workbench offers that these keys do not show, and why. Every other
   choice is held to a change that can be seen or heard. */
const CANNOT = {
  form: "the keys are placed for thumbs, and have a left, right, and split form of their own",
  "legend.shifted": "each of those marks has a key of its own, under 123",
  cable: "a cable runs behind the case, and there is nothing behind a phone's keys",
  rest: "a wrist rest lies under the keys, where the screen ends",
  mat: "a mat lies round the case, and the case is as wide as the screen",
  carriage: "a carriage needs a rail under the keys, where the screen ends",
};

console.log("\nC. It is the keyboard of the workbench");
{
  const B_ = await import("../src/assets/js/keyboards/build.js"), P = await import("../src/assets/js/keyboards/parts.js");
  const o = await open({ prefs: { mobileKeyboard: "on" } }); await testReady(o.p, "/practice/?mode=words&words=25"); await o.p.waitForFunction(() => document.getElementById("tt-vkbd").dataset.feel);
  /* Put a build on, and read all that can be seen of the keys, and heard of them. */
  const seen = (parts, settings, shift = false) => o.p.evaluate(async ({ parts, settings, shift }) => {
    const [m, t, v] = await Promise.all(["profiles.js", "keyboards/tapped.js", "keyboards/voice.js"].map((f) => import(__mod("/assets/js/" + f))));
    m.updateActive((q) => { q.preferences = { ...q.preferences, keyboardEffects: "effects", soundTheme: "keyboard", keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts, settings }] }, capWear: { caps: "plain|low", n: { KeyE: 9000 } } }; q.depot = { bought: Object.fromEntries(parts.filter((x) => /^keyboard-/.test(x)).map((id) => [id, { at: "2026-11-01T00:00:00Z", price: 50 }])) }; return q; });
    const h = document.getElementById("tt-vkbd"); t.dress(h, h.dataset.layout);
    const dyed = parts.some((x) => /-(caps|case|artisan)-/.test(x)), drawn = parts.some((x) => /-artisan-/.test(x)), until = performance.now() + 6000;
    while (performance.now() < until && ((dyed && !drawn && !h.dataset.skin) || (drawn && !h.querySelector(".vkbd__artisan")))) await new Promise((f) => setTimeout(f, 30));
    await new Promise((f) => setTimeout(f, 60));
    const s = (e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.backgroundImage, c.color, c.borderTopColor, c.borderRadius, c.boxShadow, c.outline, c.fontSize, c.alignItems, c.justifyContent, c.padding].join(); };
    const caps = ["[data-code=KeyQ]", "[data-code=KeyF]", "[data-code=KeyZ]", ".vkbd__key--space", "[data-action=shift]", "[data-action=return]"].map((q) => s(h.querySelector(`${q} .vkbd__cap`)));
    const art = h.querySelector(".vkbd__artisan"), ret = h.querySelector("[data-action=return]"), a = art && art.getBoundingClientRect(), c = ret.firstElementChild.getBoundingClientRect(), under = h.querySelector(".live-kb__under"), lights = h.querySelector(".vkbd__glow .live-kb__lights");
    const heard = v.voiceOf(m.getActive());
    return { look: JSON.stringify([getComputedStyle(h).backgroundColor, caps, art && art.outerHTML]), move: [...["--kb-travel", "--kb-down", "--kb-up", "--kb-ease-down", "--kb-ease-up", "--kb-light", "--kb-glow"].map((n) => h.style.getPropertyValue(n)), h.dataset.feel, h.dataset.light, h.dataset.legendAt, h.dataset.legendSize].join("|"),
      glow: `${lights ? lights.dataset.glow : ""}|${under ? under.style.background + under.dataset.alive : ""}`, heard: [heard.feel, heard.material, heard.tone].join(), art: a && { inside: a.left >= c.left - 1 && a.right <= c.right + 1 && a.top >= c.top - 1 && a.bottom <= c.bottom + 1, square: Math.abs(a.width - a.height) < 1.5, mark: !!ret.querySelector(".vkbd__cap > .icon"), name: ret.getAttribute("aria-label") } };
  }, { parts, settings, shift });
  const all = (r) => [r.look, r.move, r.glow, r.heard].join("~"), plain = await seen([], {}), same = [], arts = [];
  const lit = { mode: "steady", color: "accent", brightness: "medium", speed: "medium" };
  const choices = [
    ...B_.FEELS.slice(1).map((v) => ["feel " + v, [], { feel: v }]), ...B_.DEPTHS.filter((v) => v !== "normal").map((v) => ["depth " + v, [], { depth: v }]),
    ...B_.LEGEND_SIZES.filter((v) => v !== "medium").map((v) => ["legend size " + v, [], { legend: { size: v } }]), ...B_.LEGEND_POSITIONS.slice(1).map((v) => ["legend at " + v, [], { legend: { position: v } }]),
    ...B_.LIGHT_MODES.filter((v) => v !== "next" && !B_.PART_LIGHTS.includes(v)).map((v) => ["light " + v, [], { light: { ...lit, mode: v } }]), ...B_.SOLD_LIGHTS.map((v) => ["light " + v, [`keyboard-lights-${v}`], { light: { ...lit, mode: v } }]),
    ...B_.LIGHT_COLORS.slice(1).map((v) => ["light color " + v, [], { light: { ...lit, color: v } }, { light: lit }]), ...B_.BRIGHTNESS.filter((v) => v !== "medium").map((v) => ["brightness " + v, [], { light: { ...lit, brightness: v } }, { light: lit }]),
    ["underglow", [], { underglow: "green" }],
    ...P.PART_KINDS.filter((k) => !CANNOT[k]).flatMap((k) => P.partsOfKind(k).map((p) => [`${k} ${p.value}`, [p.id], {}])),
  ];
  for (const [name, parts, settings, from] of choices) { const r = await seen(parts, settings), was = from ? await seen([], from) : plain; if (all(r) === all(was)) same.push(name); if (/^artisan/.test(name)) arts.push([name, r.art]); }
  chk(choices.length > 40 && same.length === 0, `each of ${choices.length} choices of the workbench is seen or heard on these keys`, same);
  chk(arts.length >= 4 && arts.every(([, a]) => a && a.inside && a.square && a.mark && a.name === "Return"), "each artisan key stands whole on Enter, in its own proportions, with a small Return mark, and Enter keeps its name", arts);
  /* The list of what cannot match is short, and each has its reason. A new kind of part or choice must be seen, or join it. */
  const known = ["form", "keycaps", "legend.size", "legend.position", "legend.shifted", "feel", "depth", "light.mode", "light.color", "light.color2", "light.brightness", "light.speed", "underglow"];
  const full = B_.cleanSettings({ form: "split", keycaps: "ink", legend: { size: "large", position: "front", shifted: true }, feel: "clicky", depth: "deep", light: { mode: "wave", color: "amber", color2: "blue", brightness: "dim", speed: "fast" }, underglow: "green" });
  const has = Object.entries(full).flatMap(([k, v]) => (v && typeof v === "object" ? Object.keys(v).map((x) => `${k}.${x}`) : [k]));
  chk(has.length === known.length && has.every((x) => known.includes(x)) && Object.keys(CANNOT).join() === "form,legend.shifted,cable,rest,mat,carriage" && Object.values(CANNOT).every((x) => x.length > 20), "what cannot match is a short list, each with its reason, and the workbench has no choice this does not know", [has, CANNOT]);
  /* Nothing is lost with Shift, 123, a new layout, or another form. */
  const parts = ["keyboard-caps-olive", "keyboard-case-walnut", "keyboard-profile-round", "keyboard-artisan-banana"]; await seen(parts, { feel: "clicky", legend: { size: "large" } });
  const kept_ = () => o.p.evaluate(() => { const h = document.getElementById("tt-vkbd"), c = getComputedStyle(h.querySelector(".vkbd__row [data-k] .vkbd__cap")); return [h.dataset.skin, h.dataset.profile, h.dataset.legendSize, h.dataset.feel, c.backgroundColor, c.borderRadius, !!h.querySelector("[data-action=return] .vkbd__artisan")].join("|"); });
  const base = await kept_(), lost = [], step = async (name, f) => { await f(); await o.p.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)))); const now = await kept_(); if (now !== base) lost.push([name, now]); };
  await step("Shift", () => o.p.tap('#tt-vkbd [data-action="shift"]')); await step("123", () => o.p.tap('#tt-vkbd [data-action="layer"]')); await step("#+=", () => o.p.tap('#tt-vkbd [data-action="layer"]')); await step("ABC", () => o.p.tap('#tt-vkbd [data-to="letters"]'));
  await o.p.tap('[data-action="look"]'); for (const f of ["left", "right", "full"]) await step(f, () => o.p.tap(`.vkbd__form[data-form="${f}"]`));
  await o.p.selectOption(".vkbd__list", "dvorak"); await o.p.waitForFunction(() => document.getElementById("tt-vkbd").dataset.layout === "dvorak"); await o.p.waitForTimeout(400); await step("Dvorak", async () => {});
  chk(/olive/.test(base) && lost.length === 0, "none of it is lost with Shift, 123, another layout, or another form", [base, lost]); await o.end();
}

console.log("\nD. The numbers are a person's");
{
  /* The service judges a run by the gaps between its letters (engine/verify.js), and by nothing that tells a drawn key from a real one. */
  const { timingFlags } = await import("../src/assets/js/engine/verify.js");
  const o = await open(); await testReady(o.p, "/practice/?mode=words&words=50&vkbd=1");
  await o.p.evaluate(() => { window.__at = []; const e = window.__tt, was = e.onChar.bind(e); e.onChar = (c, t, k) => { window.__at.push(t); return was(c, t, k); }; });
  const text = await o.p.evaluate(() => window.__tt.targetArr.slice(0, 90).join("")), at = {}; for (const c of new Set(text)) at[c] = await o.key(c);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, on = [];
  for (const [i, c] of [...text].entries()) { on.push([at[c].cx, at[c].cy, i % 4]); await o.touchAt("touchStart", on); if (on.length > 1) await o.touchAt("touchEnd", [on.shift()]); await o.p.waitForTimeout(30 + 90 * rnd() ** 2 + (c === " " ? 60 : 0)); }
  while (on.length) await o.touchAt("touchEnd", [on.shift()]);
  const ts = await o.p.evaluate(() => window.__at), flags = timingFlags(ts.map((t, i) => ["a", i ? t - ts[i - 1] : 0]));
  chk(ts.length === 90 && flags.length === 0, "a run under overlapping thumbs is judged as a person's", { n: ts.length, flags });
  /* A page that stalls for 400 ms, with four touches held back in it. */
  await o.p.evaluate(() => { window.__at = []; });
  const rest = await o.p.evaluate(() => window.__tt.targetArr.slice(90, 94).join("")), pts = []; for (const c of rest) { const b = await o.key(c); pts.push([b.cx, b.cy]); }
  const stall = o.p.evaluate(() => { const t = performance.now(); while (performance.now() - t < 500); }); await new Promise((f) => setTimeout(f, 60));
  const sent = []; for (const [x, y] of pts) { sent.push(o.touchAt("touchStart", [[x, y]]), o.touchAt("touchEnd", [[x, y]])); await new Promise((f) => setTimeout(f, 80)); }
  await Promise.all([stall, ...sent]); await o.p.waitForFunction(() => window.__at.length >= 4, null, { timeout: 5000 }).catch(() => {});
  const late = await o.p.evaluate(() => window.__at), gaps = late.slice(1).map((t, i) => Math.round(t - late[i]));
  chk(late.length === 4 && gaps.every((g) => g > 40), "touches that a stalled page held back keep the times they landed at", gaps); await o.end();
}

console.log("\nE. Everywhere a person types");
/* A lesson that brings in keys, on the site's own: the card first, then the keys, and
   the one wanted in its finger's color. */
{
  const o = await open(); await o.p.goto(B + "/practice/?lesson=81", { waitUntil: "load" });
  await o.p.waitForSelector("#tt-key-card[open]", { timeout: 15000 }).catch(() => {}); await o.p.waitForTimeout(500);
  const look = () => o.p.evaluate(() => { const k = document.getElementById("tt-vkbd"), n = k && k.querySelector(".is-next"), cap = n && getComputedStyle(n.querySelector(".vkbd__cap")).backgroundColor, other = k && getComputedStyle(k.querySelector('[data-k="p"] .vkbd__cap')).backgroundColor; return { card: !!document.querySelector("#tt-key-card[open]"), top: k && Math.round(k.getBoundingClientRect().top), finger: n && n.dataset.finger, want: window.__tt && window.__tt.targetArr[0], lit: !!cap && cap !== other }; });
  const a = await look(); await o.p.tap("#tt-key-card .key-card__start"); await o.p.waitForTimeout(500); const b = await look();
  const k = await o.key(b.want); await o.p.touchscreen.tap(k.cx, k.cy); await o.p.waitForTimeout(150); const typed = await o.p.evaluate(() => window.__tt.cursor), space = (await look()).finger;
  chk(a.card && a.top >= 844 && !b.card && b.top < 700 && b.lit && b.finger === (b.want === "f" ? "L_index" : "R_index") && typed === 1 && space === "R_thumb", "a lesson's card for new keys stands first; the keys rise when it is put away, the one wanted in its finger's color, and take a tap at once", { a, b, typed }); await o.end();
}
/* The bar at a phone's foot is the way to the rest of the site: it stands on the keys
   until a run begins, clear of the text and of what is under it, and no key moves. */
{
  const bad = [];
  for (const [w, h] of [[390, 844], [390, 664], [360, 640], [320, 568]]) for (const url of ["/", "/practice/?lesson=1", "/practice/?mode=book&book=meditations"]) {
    const o = await open({ w, h }); await testReady(o.p, url); await o.p.waitForTimeout(400);
    const look = () => o.p.evaluate(() => { const r = (q) => { const e = document.querySelector(q), x = e && e.getClientRects().length && e.getBoundingClientRect(); return x ? { t: Math.round(x.top), b: Math.round(x.bottom) } : null; }; return { bar: r("#tab-bar"), keys: r("#tt-vkbd"), text: r("#tt-text"), under: r(".tt-caption:not([hidden])"), search: r(".header-search") }; });
    const a = await look(); const k = await o.key("f"); await o.p.touchscreen.tap(k.cx, k.cy); await o.p.waitForTimeout(250); const b = await look();
    const roomy = h > 600;
    if (!a.bar || !a.search || a.bar.b > a.keys.t || (roomy && (a.text.b > a.bar.t || (a.under && a.under.t + 24 > a.bar.t))) || b.bar || !b.keys || b.keys.t !== a.keys.t) bad.push([w, h, url, a, b]);
    await o.end();
  }
  chk(!bad.length, "before a run the bar at the foot stands on the keys, over no text, and with the first letter it goes and no key moves", bad.slice(0, 3));
}
{
  const pc = await open({ w: 1280, h: 900, touch: false }); await pc.p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "load" }); await pc.p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length, null, { timeout: 20000 }); await pc.p.waitForTimeout(1500);
  chk(await pc.p.evaluate(() => !document.getElementById("tt-vkbd") && !performance.getEntriesByType("resource").some((r) => /virtual-keyboard\.js|touch-keys\.js/.test(r.name))), "a computer's test shows no keys to tap, and never asks for their files"); await pc.end();
}
{
  const o = await open(), first = async (url) => { await o.p.goto(B + url, { waitUntil: "load" }); await o.p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length, null, { timeout: 20000 }); };
  const at = () => o.p.evaluate(() => { const k = document.getElementById("tt-vkbd"), i = document.getElementById("tt-input"), c = document.querySelector("#tt-text .tt-caret"); return { up: !!k && !k.hidden && k.getBoundingClientRect().height > 100, focus: document.activeElement === i, ro: i.readOnly, over: c && k ? k.getBoundingClientRect().top - c.getBoundingClientRect().bottom : -1, wait: document.getElementById("tt-stage").dataset.mobileWaiting || "" }; });
  const bad = [];
  for (const url of ["/", "/practice/?mode=time&duration=30", "/practice/?mode=quote&quote=daily", "/practice/?lesson=1", "/practice/?mode=book&book=meditations", "/practice/?mode=zen", "/practice/?mode=code"]) { await first(url); const r = await at(); if (!r.up || !r.focus || !r.ro || r.over < 0 || r.wait) bad.push([url, r]); }
  const again = await o.p.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}").tk); chk(again === undefined, "and what is kept for the next first paint does not put them away", again);
  chk(bad.length === 0, "the front page, a test, a quote, a lesson, a book, Zen, and code start with it, ready to type with no tap first", bad);
  await first("/practice/?mode=numpad"); chk(await o.p.waitForFunction(() => document.getElementById("tt-vkbd")?.dataset.layer === "0", null, { timeout: 8000 }).then(() => true, () => false), "a text of figures starts on the figures");
  /* Close holds everywhere at once, a game's too, and the way back is under the text. */
  await play(o); await o.p.tap("#game-pause"); await o.p.tap("#tt-vkbd .vkbd__close"); await first("/practice/?mode=words&words=10");
  const off = await o.p.evaluate(() => ({ up: !!document.getElementById("tt-vkbd"), im: document.getElementById("tt-input").getAttribute("inputmode"), way: !document.getElementById("tt-use-keys").hidden }));
  chk(!off.up && off.im === "text" && off.way, "Close in a game holds for the test, and the way back is under its text", off);
  await o.p.tap("#tt-use-keys"); await o.p.waitForFunction(() => document.getElementById("tt-vkbd"), null, { timeout: 5000 }).catch(() => {}); chk((await at()).up, "one press brings the site's back there"); await o.end();
}
{
  /* The first tap, before the page's scripts have come. */
  const o = await open(); await o.ctx.route(/practice-boot|\/main\.js/, async (r) => { await new Promise((f) => setTimeout(f, 1500)); await r.continue(); });
  o.p.goto(B + "/practice/?mode=words&words=25").catch(() => {});
  await o.p.waitForSelector("#tt-vkbd [data-k]", { timeout: 10000 }); await o.p.waitForFunction(() => window.__ttEarlyStop);
  const early = await o.p.evaluate(() => { const r = document.querySelector("#tt-vkbd").getBoundingClientRect(), q = document.querySelector('#tt-vkbd [data-k="q"]').getBoundingClientRect(); return { h: r.height, x: q.x, y: q.y, w: q.width, text: [...document.querySelectorAll("#tt-text .tt-char:not(.tt-char--before)")].slice(0, 4).map((c) => (c.classList.contains("tt-char--space") ? " " : c.textContent)).join("") }; });
  for (const c of early.text) { const k = await o.key(c); await o.touchAt("touchStart", [[k.cx, k.cy]]); await o.touchAt("touchEnd", [[k.cx, k.cy]]); await o.p.waitForTimeout(90); }
  const marked = await o.p.evaluate(() => ({ boot: !!window.__tt, right: document.querySelectorAll("#tt-text .tt-char--correct").length }));
  await o.p.waitForFunction(() => window.__tt && window.__tt.cursor >= 4 && document.getElementById("tt-vkbd").dataset.layout, null, { timeout: 15000 }).catch(() => {});
  const late = await o.p.evaluate(() => { const r = document.querySelector("#tt-vkbd").getBoundingClientRect(), q = document.querySelector('#tt-vkbd [data-k="q"]').getBoundingClientRect(); return { h: r.height, x: q.x, y: q.y, w: q.width, cursor: window.__tt && window.__tt.cursor, n: document.querySelectorAll("#tt-vkbd").length }; });
  chk(!marked.boot && marked.right === 4 && late.cursor === 4, "taps before the scripts have loaded are shown at once, and typed into the test", { marked, late });
  chk(late.n === 1 && ["h", "x", "y", "w"].every((k) => Math.abs(late[k] - early[k]) < .6), "the keys of the first paint and the engine's stand in the same places", { early, late }); await o.end();
}
{
  const v = await open({ settings: { language: "vi-1k" } }); await v.p.goto(B + "/practice/?mode=words&words=10"); await v.p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length);
  const r = await v.p.evaluate(() => ({ up: !!document.getElementById("tt-vkbd"), im: document.getElementById("tt-input").getAttribute("inputmode"), ro: document.getElementById("tt-input").readOnly })); chk(!r.up && r.im === "text" && !r.ro, "a language these keys cannot type keeps the phone's", r); await v.end();
  const short = []; for (const [w, h] of [[320, 568], [844, 390]]) { const o = await open({ w, h }); await testReady(o.p, "/practice/?mode=book&book=meditations"); const c = await o.p.evaluate(() => { const t = window.__tt.targetArr.slice(0, 150); return t; }); for (const x of c) { const k = await o.p.evaluate((x) => { const e = document.querySelector(`#tt-vkbd .vkbd__row [data-k="${x}"]`); return !!e; }, x === "\n" ? " " : x); if (k) await o.p.evaluate((x) => document.getElementById("tt-input").dispatchEvent(new KeyboardEvent("keydown", { key: x, bubbles: true, cancelable: true })), x); else await o.p.evaluate((x) => document.getElementById("tt-input").dispatchEvent(new KeyboardEvent("keydown", { key: x, bubbles: true, cancelable: true })), x); } await o.p.waitForTimeout(700); const m = await o.p.evaluate(() => { const c = document.querySelector("#tt-text .tt-caret").getBoundingClientRect(), k = document.getElementById("tt-vkbd").getBoundingClientRect(); return { top: c.top, room: k.top - c.bottom }; }); if (m.top < 0 || m.room < 0) short.push([w, h, m]); await o.end(); }
  chk(short.length === 0, "150 letters into a book, the line stays in view above the keys at 320 by 568 and sideways", short);
  const e = await open(); await e.p.goto(B + "/practice/?mode=pi"); await e.p.waitForFunction(() => { const k = document.getElementById("tt-vkbd"); return k && k.dataset.layout && document.activeElement.id === "tt-endless-input"; }, null, { timeout: 10000 }).catch(() => {}); const pi = [], shown = await e.p.evaluate(() => document.getElementById("tt-endless-input") === document.activeElement); if (!shown) pi.push("not ready"); for (const c of "3.14") { const k = await e.key(c).catch(() => null); if (!k) { pi.push(c); break; } await e.touchAt("touchStart", [[k.cx, k.cy]]); await e.touchAt("touchEnd", [[k.cx, k.cy]]); }
  chk(pi.length === 0 && (await up(e.p)), "an endless run has it, and takes its taps", pi); await e.end();
}

{
  /* The letters come back by themselves, in a page: each tap is the key that is marked. */
  const taps = async (url, words, n) => {
    const o = await open(words ? { settings: { language: "uk-1k" } } : {}); if (words) await o.ctx.route("**/data/words/uk-1k.json*", (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify(words) }));
    await o.p.goto(B + url, { waitUntil: "load" }); await o.p.waitForFunction(() => document.getElementById("tt-vkbd")?.dataset.layout && document.querySelector("#tt-vkbd .is-next") && document.activeElement.id === "tt-input", null, { timeout: 20000 }); await o.p.waitForTimeout(300); const seen = [];
    for (let i = 0; i < n; i++) {
      const at = await o.p.evaluate(() => { const e = document.querySelector("#tt-vkbd .is-next"); if (!e) return null; const r = e.getBoundingClientRect(); return { k: e.dataset.k || e.dataset.action, x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      if (!at) break; seen.push(at.k); await o.touchAt("touchStart", [[at.x, at.y]]); await o.touchAt("touchEnd", []); await o.p.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))));
    }
    const r = await o.p.evaluate(() => ({ at: window.__tt.cursor, text: window.__tt.targetArr.slice(0, 40).join(""), wrong: document.querySelectorAll("#tt-text .tt-char--incorrect").length })); await o.end(); return { seen, ...r };
  };
  const word = await taps("/practice/?mode=words&words=10", Array(30).fill("м'ясо"), 7), figures = await taps("/practice/?mode=numpad", null, 14);
  chk(word.seen.join(" ") === "м layer ' я с о  " && word.at === 6 && !word.wrong, "a word with an apostrophe takes one turn of the page: the letters come back after it", word);
  chk(!figures.seen.includes("layer") && figures.at === 14 && !figures.wrong, "a text of figures alone never turns the page, at a space or anywhere", figures);
}

console.log("\nF. How soon a key is on the screen");
{
  /* The text is painted before the keys are drawn, and the room kept for them until then is the
     room they take, at each size of screen and for keys of another size or with a row more. */
  const early = [];
  for (const [name, o_] of [["phone", {}], ["small phone", { w: 320, h: 568 }], ["sideways", { w: 844, h: 390 }], ["tablet", { w: 820, h: 1180 }], ["large keys, four rows", { prefs: { touchKeysSize: 130 }, settings: { layout: "dvorak-l" } }]]) {
    const o = await open(o_); await testReady(o.p, "/practice/?mode=words&words=25"); await o.p.waitForFunction(() => document.getElementById("tt-vkbd")?.dataset.layout);
    await o.p.addInitScript(() => { const m = window.__seen = { room: [] }, f = () => { const c = document.querySelector("#tt-text .tt-char"), k = document.getElementById("tt-vkbd"), g = document.querySelector(".practice-page"); if (c && !m.text) { m.text = 1; m.first = !k; } if (c && g) { const r = parseFloat(getComputedStyle(g).paddingBottom); if (!m.room.some((x) => Math.abs(x - r) <= 1)) m.room.push(r); } if (!k || !k.dataset.layout) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await o.p.reload({ waitUntil: "load" }); await o.p.waitForFunction(() => document.getElementById("tt-vkbd")?.dataset.layout); await o.p.waitForTimeout(200);
    const m = await o.p.evaluate(() => ({ ...window.__seen, end: parseFloat(getComputedStyle(document.querySelector(".practice-page")).paddingBottom), keys: document.getElementById("tt-vkbd").getBoundingClientRect().height }));
    if (!m.first || m.room.length !== 1 || Math.abs(m.end - m.room[0]) > 1) early.push([name, m]); await o.end();
  }
  chk(early.length === 0, "the text is painted before the keys are drawn, and their room does not change when they come", early);
  /* Plain, and a build with every light it can have. */
  for (const [name, parts, settings] of [["plain", [], {}], ["lit", ["keyboard-caps-carbon", "keyboard-case-graphite", "keyboard-lights-ripple", "keyboard-artisan-gorilla"], { light: { mode: "ripple", color: "green", brightness: "bright", speed: "fast" }, underglow: "violet" }]]) {
  const o = await open({ prefs: { keyboard: { active: "b1", builds: [{ id: "b1", name: "Everyday", parts, settings }] } }, bought: parts }); await testReady(o.p, "/practice/?mode=words&words=50&vkbd=1"); await o.p.waitForTimeout(600); await o.cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  /* What the page does with a touch, first listener to last, and the first frame after it. The browser's own
     delivery of the touch comes before that and is the machine's, so it is told and not judged. */
  await o.p.evaluate(() => {
    window.__took = []; let x = null;
    addEventListener("pointerdown", (e) => { x = { came: performance.now() - e.timeStamp, at: performance.now(), c: window.__tt.cursor }; }, true);
    addEventListener("pointerdown", (e) => { const y = x; y.work = performance.now() - y.at; requestAnimationFrame(() => { y.typed = window.__tt.cursor - y.c; y.all = performance.now() - e.timeStamp; window.__took.push(y); }); });
  });
  const text = await o.p.evaluate(() => window.__tt.targetArr.slice(0, 40).join(""));
  for (const c of text) { const b = await o.key(c); await o.touchAt("touchStart", [[b.cx, b.cy]]); await o.p.waitForTimeout(40); await o.touchAt("touchEnd", [[b.cx, b.cy]]); await o.p.waitForTimeout(60); }
  const t = (await o.p.evaluate(() => window.__took)), mid = (k) => { const a = t.slice(4).map((x) => x[k]).sort((a, b) => a - b); return a[Math.floor(a.length / 2)]; };
  chk(t.length === 40 && t.every((x) => x.typed === 1) && mid("work") < 8, `${name}: on a phone slowed four times every letter is in the very next frame, and the page takes half a frame for it at most (${mid("work").toFixed(1)} ms; ${mid("all").toFixed(0)} ms from the touch, the browser's part included)`, t.map((x) => [x.typed, Math.round(x.work), Math.round(x.all)]));
  /* Nothing on the keys but their place moves over time: what fades is painted at the next letter's expense. */
  const fades = await o.p.evaluate(() => [...document.querySelectorAll("#tt-vkbd .vkbd__cap")].map((e) => getComputedStyle(e).transitionProperty).filter((x) => !/^(transform|all)$/.test(x) || x === "all"));
  chk(fades.length === 0, "only a key's place moves over time", fades.slice(0, 3)); await o.end();
  }
}
console.log("\nG. The letters of the round, and its Paused card");
{
  /* A word typed by the marks on the keys: a tap, or a press held until the letter shows. */
  const round = async (url, { language, mode = "", letters = 0, only = null, layout = "qwerty" }) => {
    const o = await open({ settings: { language, layout } }), l = language.slice(0, 2);
    if (only) await o.ctx.route(`**/data/words/${language}.json*`, (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify([...only, ...only, ...only]) }));
    await o.p.goto(`${B}${url}${mode ? "?mode=" + mode : ""}`, { waitUntil: "load" }); await o.p.waitForFunction(() => window.__ttGame);
    await o.p.tap("#game-start"); await o.p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 25000 });
    const is = await o.p.evaluate(() => ({ id: (document.getElementById("tt-vkbd") || { dataset: {} }).dataset.layout || "", ro: document.getElementById("game-input").readOnly, list: [...document.querySelectorAll(".vkbd__list option")].map((x) => x.value) }));
    let held = 0;
    for (let i = 0, n = 0; i < letters && n < letters * 4; i++, n++) {
      const at = await o.p.evaluate(() => { const c = window.__ttGame.snapshot().next, k = document.querySelector("#tt-vkbd .is-hold"), e = k || document.querySelector("#tt-vkbd .is-next"); if (!e) return null; const r = e.getBoundingClientRect(); return { c, hold: !!k, again: /^(shift|layer)$/.test(e.dataset.action || ""), x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      if (!at) break; if (at.again) i--;
      await o.touchAt("touchStart", [[at.x, at.y]]);
      if (at.hold) { held++; await o.p.waitForSelector(".vkbd__pop:not([hidden]) .vkbd__alt", { timeout: 2000 }).catch(() => {}); const b = await o.box(`.vkbd__pop .vkbd__alt[data-k="${at.c}"]`).catch(() => null); if (b) await o.touchAt("touchMove", [[b.cx, b.cy]]); }
      await o.touchAt("touchEnd", at.hold ? [] : [[at.x, at.y]]); await o.p.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))));
    }
    const s = await o.p.evaluate(() => { const s = window.__ttGame.snapshot(); return { right: s.right, wrong: s.wrong }; });
    await o.end(); return { l, ...is, ...s, held };
  };
  const many = async (jobs) => { const out = []; let at = 0; await Promise.all([0, 1, 2].map(async () => { while (at < jobs.length) { const i = at++; out[i] = await jobs[i]().catch((e) => ({ error: e.message.slice(0, 120) })); } })); return out; };
  const raced = PLAYED.filter(({ words }) => fits(words, "race")), typed = await many(raced.map(({ l }) => () => round("/practice/race/", { language: `${l}-1k`, letters: 8 })));
  const bad = typed.map((r, i) => ({ of: raced[i].l, ...r, list: (r.list || []).length })).filter((r) => r.error || !r.id || r.right !== 8 || r.wrong);
  chk(typed.length > 30 && bad.length === 0, `the first letters of a race in each of ${typed.length} languages are typed on the site's keys`, bad);
  const HARD = { de: "ß", pl: "ł", cs: "ř", es: "ñ", fr: "œ", tr: "ı", da: "æ", mk: "ќ" }, SYL = { mk: [..."абгдзклмнпрст"].flatMap((c) => [c + "а", c + "о"]) }, LATIN = [..."bdgklmnprst"].flatMap((c) => [c + "a", c + "o"]);
  const marks = await many(Object.entries(HARD).map(([l, ch]) => () => round("/practice/race/", { language: `${l}-1k`, letters: 16, only: (SYL[l] || LATIN).map((x) => x + ch) })));
  const off = marks.filter((r) => r.error || r.right !== 16 || r.wrong), need = ["de", "pl", "fr", "tr", "da"];
  chk(off.length === 0 && marks.filter((r) => need.includes(r.l)).every((r) => r.held > 0), "a letter with no key, and no plain one to stand for it, is there under a press held on its base letter (ß, ł, œ, ı, æ)", marks.map((r) => ({ ...r, list: 0 })));
  const other = await many([["skyline", "/practice/guard/", "uk-1k", "", "ukrainian"], ["stars", "/practice/star-shooter/", "el-1k", "", "greek"], ["boss", "/practice/boss/", "ru-1k", "", "russian"], ["catch, one word at a time", "/practice/game/", "ru-1k", "defuse", "russian"], ["catch, with its English bonus words", "/practice/game/", "ru-1k", "", "russian"], ["fire, with its English cards", "/practice/keep-the-fire/", "el-1k", "", "greek"], ["fire, in German", "/practice/keep-the-fire/", "de-1k", "", "qwerty"]].map(([name, url, language, mode, want]) => async () => ({ name, want, ...(await round(url, { language, mode })) })));
  chk(other.every((r) => r.id === r.want && (r.want ? r.ro && r.list.includes(r.want) && (r.want === "qwerty" || !r.list.includes("qwerty")) : !r.ro)), "the other games bring up, and list, the layouts of their words", other);

  /* Two alphabets: the key beside 123 goes between them, and the keys turn by
     themselves to the letter that is next, and back when its word is done. */
  {
    const o = await open({ settings: { language: "ru-1k" } }); await o.p.goto(B + "/practice/keep-the-fire/", { waitUntil: "load" }); await o.p.waitForFunction(() => window.__ttGame); await o.p.tap("#game-start"); await o.p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 25000 });
    const now = () => o.p.evaluate(() => { const h = document.getElementById("tt-vkbd"), k = h.querySelector('[data-action="alphabet"]'); return { id: h.dataset.layout, says: k && k.textContent, name: k && k.getAttribute("aria-label"), h: Math.round(h.getBoundingClientRect().height), w: k && Math.round(k.getBoundingClientRect().width) }; });
    const ru = await now(); await o.p.tap('#tt-vkbd [data-action="alphabet"]'); const en = await now(); await o.p.tap('#tt-vkbd [data-action="alphabet"]'); const back = await now();
    const mod = (f, ...a) => o.p.evaluate(async ([f, a]) => { const m = await import(__mod("/assets/js/engine/virtual-keyboard.js")); m[f](...a); }, [f, a]);
    await o.p.evaluate(() => document.getElementById("game-pause").click());
    await mod("highlightNextKey", null, "k"); const cards = await now(); await mod("highlightNextKey", "м"); const word = await now(); await mod("highlightNextKey", "f"); const flare = await now(); await mod("highlightNextKey", null); const rest = await now();
    chk(ru.id === "russian" && ru.says === "ABC" && en.id === "qwerty" && en.says === "АБВ" && back.id === "russian" && ru.h === en.h && ru.w >= 29, "one key goes from the words' alphabet to English and back, and the keyboard keeps its height", { ru, en, back });
    chk(cards.id === "qwerty" && word.id === "russian" && flare.id === "qwerty" && rest.id === "russian", "and they turn by themselves: to English for the cards and for flare, and back", { cards, word, flare, rest }); await o.end();
  }
  /* A test in each language, by the marks on the keys, its accents under a press held. Twelve letters: Shift
     and the page keys come between them, as for the apostrophe of a Ukrainian word, and are not counted. */
  const LISTS = Object.keys(LANGS).filter((l) => l !== "en" && l !== "vi"), tested = await many(LISTS.map((l) => async () => {
    const o = await open({ settings: { language: `${l}-1k` } }); await testReady(o.p, "/practice/?mode=words&words=10"); let held = 0;
    for (let i = 0, n = 0; i < 12 && n < 48; i++, n++) {
      const at = await o.p.evaluate(() => { const c = window.__tt.targetArr[window.__tt.cursor], k = document.querySelector("#tt-vkbd .is-hold"), all = [...document.querySelectorAll("#tt-vkbd .is-next")], e = k || all.find((x) => x.dataset.action === "shift") || all[0]; if (!e) return { c }; const r = e.getBoundingClientRect(); return { c, hold: !!k, again: /^(shift|layer)$/.test(e.dataset.action || ""), x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      if (!at.x) break; if (at.again) i--;
      await o.touchAt("touchStart", [[at.x, at.y]]);
      if (at.hold) { held++; await o.p.waitForSelector(".vkbd__pop:not([hidden]) .vkbd__alt", { timeout: 2000 }).catch(() => {}); const b = await o.box(`.vkbd__pop .vkbd__alt[data-k="${at.c}"]`).catch(() => null); if (b) await o.touchAt("touchMove", [[b.cx, b.cy]]); }
      await o.touchAt("touchEnd", at.hold ? [] : [[at.x, at.y]]); await o.p.evaluate(() => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))));
    }
    const r = await o.p.evaluate(() => ({ at: window.__tt.cursor, wrong: document.querySelectorAll("#tt-text .tt-char--incorrect").length, id: document.getElementById("tt-vkbd").dataset.layout })); await o.end(); return { l, held, ...r };
  }));
  const missed = tested.map((r, i) => ({ of: LISTS[i], ...r })).filter((r) => r.error || r.at !== 12 || r.wrong);
  chk(tested.length > 35 && missed.length === 0, `the first letters of a test in each of ${tested.length} languages are typed on the site's keys, the accents by a press held`, missed);

  /* Paused: the card is whole, over the keys, and each button can be pressed. */
  const cards = [];
  for (const [w, h] of [[320, 568], [667, 375], [844, 390], [390, 664], [768, 1024]]) for (const size of [100, 140]) {
    const o = await open({ w, h, prefs: { touchKeysSize: size } }); await play(o); await o.p.evaluate(() => document.getElementById("game-pause").click()); await o.p.waitForTimeout(150);
    cards.push(await o.p.evaluate(({ w, h, size }) => {
      const m = document.getElementById("gx-pause-menu"), c = m.firstElementChild, keys = document.getElementById("tt-vkbd").getBoundingClientRect().top, bad = []; m.scrollTop = 0;
      const top = c.getBoundingClientRect().top, first = c.querySelector("h2").getBoundingClientRect().top;
      for (const b of m.querySelectorAll(".btn")) { if (!b.offsetParent) continue; b.scrollIntoView({ block: "nearest" }); const r = b.getBoundingClientRect(), on = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (r.top < -1 || r.bottom > keys + 1 || !b.contains(on) || b.scrollWidth > b.clientWidth + 1) bad.push(b.id); }
      return { at: `${w}x${h}, ${size}`, top, first, bad, scrolls: m.scrollHeight - m.clientHeight, close: document.querySelector(".vkbd__close").contains(document.elementFromPoint(...(([r]) => [r.x + r.width / 2, r.y + r.height / 2])([document.querySelector(".vkbd__close").getBoundingClientRect()]))) };
    }, { w, h, size })); await o.end();
  }
  chk(cards.every((c) => c.top >= 0 && c.first >= 0 && !c.bad.length && c.close && (c.scrolls <= 0 || /140/.test(c.at))), "paused on a small phone, the card's top and every button are in view over the keys, and the keyboard's Close is clear of it", cards);
}
chk(errors.length === 0, "no page threw an error", errors.slice(0, 4));
await browser.close();
done();
