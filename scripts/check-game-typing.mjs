#!/usr/bin/env node
/* Typing is put right the same way in every game (the owner, December 25,
   2026; games/shell.js, A SLIP). In each game, with real keys:

     1. a wrong key moves nothing on;
     2. Backspace straight after it takes out the wrong key, and no right
        letter, and the line's mark of a mistake goes;
     3. three wrong keys and three Backspaces leave every right letter;
     4. the right key straight after a wrong one goes on;
     5. the letter in the other case, a small one for a capital or a
        capital for a small one, is a wrong key; with Ignore
        capitalization on it is right (Ciphers, whose capitals are the
        cipher's own, takes either);
     6. with no slip, Backspace takes back the last letter, in the games
        where a letter can be taken back.

   The games of running text (`runs`) are typed as a test is: the wrong key
   is typed, in red, and the typing goes on; and Stop on error, Delete on
   error, and Backspace, as the person has set them, do there what they do
   in a test. The line they share (games/running-line.js) is held to the
   test's own reading by itself first.

   Boss raid and Tug of War, where the build has their page
   (accounts), are held to 2, 3, and 4, and to
   capitals whatever the setting says.

   On a phone 393 px wide, with the site's own keyboard up, a capital
   asks for its Shift: Shift is marked, the small letter is a wrong key,
   and Shift and then the letter goes on.

   There too, in each game of running text, a wrong letter in the middle of a
   word stands in red while the word goes on, and Backspace goes back to it
   and puts it right; and the site's keyboard stays under the text.

   A new game in scripts/check-games.mjs that is not here fails.

   Usage: BASE_URL=http://127.0.0.1:8765 npm run game-typing
          (ONLY=catch,race for those games alone) */
import { readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`); ok ? pass++ : fail++; };

/* What stands typed (`at`) and what is left of the text in hand (`rest`),
   from a round's snapshot; null while there is nothing to type. `back` is
   what Backspace takes with no slip. `onward`: the texts come one after
   another, so a short one is typed to reach the next. `marks`: a mistake
   is shown there, and not by the line's color. */
const word = (s, all) => { const w = all.filter((x) => x.text).sort((a, b) => [...b.text].length - [...a.text].length)[0], t = s.target ? all.find((x) => x.text === s.target) : w; return t ? { at: s.buffer.length, rest: t.text.slice(s.buffer.length) } : null; };
const inLine = (s) => (s.done ? null : { at: s.line * 1000 + s.at, rest: s.text.slice(s.at) });
const GAMES = [
  { id: "catch", url: "/practice/game/", back: 1, read: (s) => word(s, s.words.filter((w) => !w.power)) },
  { id: "race", url: "/practice/race/", back: 1, runs: true, read: (s) => ({ at: s.cursor, rest: s.text.slice(s.cursor) }) },
  { id: "boss", url: "/practice/boss/", back: 1, onward: true, read: (s) => (s.between || !s.word ? null : { at: s.typed, rest: s.word.slice(s.typed) }) },
  { id: "storm", url: "/practice/storm/?mode=prose", back: 1, read: (s) => { const f = s.fragments.filter((x) => x.text.startsWith(s.buffer)).sort((a, b) => b.text.length - a.text.length)[0]; return f ? { at: s.buffer.length, rest: f.text.slice(s.buffer.length) } : null; } },
  { id: "stars", url: "/practice/star-shooter/", back: 1, read: (s) => word(s, s.rocks) },
  { id: "golf", url: "/practice/typing-golf/", back: 1, read: (s) => (s.between ? null : { at: s.pos, rest: s.text.slice(s.pos) }) },
  { id: "skyline", url: "/practice/guard/", back: 1, read: (s) => word(s, s.words) },
  { id: "ciphers", url: "/practice/ciphers/", back: 0, letters: true, read: (s) => (s.between || !s.rest ? null : { at: s.pos, rest: s.rest }) },
  { id: "fireworks", url: "/practice/fireworks/", back: 1, runs: true, onward: true, read: (s) => (s.word ? { at: s.gap ? -1 : s.at, rest: (s.gap ? " " : "") + s.word.slice(s.gap ? 0 : s.at) } : null) },
  { id: "fire", url: "/practice/keep-the-fire/", back: 1, read: (s) => { const c = s.creatures.find((x) => x.id === s.target) || s.creatures.filter((x) => x.text && !x.gnats).sort((a, b) => b.text.length - a.text.length)[0]; return s.phase === "wave" && c ? { at: s.target === null ? 0 : c.done, rest: c.text.slice(c.done) } : null; } },
  { id: "starbystar", url: "/practice/star-by-star/", back: 1, runs: true, read: inLine },
  { id: "worldbyworld", url: "/practice/world-by-world/", back: 1, runs: true, read: inLine },
  { id: "offtheearth", url: "/practice/off-the-earth/", back: 1, runs: true, read: inLine },
  { id: "crew", url: "/practice/all-hands/", back: 1, marks: "the word", read: (s) => (s.order && (!s.hands || s.hands.landed) ? { at: s.order.typed, rest: s.order.text.slice(s.order.typed) } : null) },
  { id: "comingtolight", url: "/practice/coming-to-light/", back: 1, runs: true, read: inLine },
];
const plain = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
{
  const src = readFileSync(new URL("./check-games.mjs", import.meta.url), "utf8"), from = src.indexOf("const ALL_GAMES");
  const all = [...src.slice(from, src.indexOf("];", from)).matchAll(/^ {2}\{ id: "(\w+)"/gm)].map((m) => m[1]);
  const left = all.filter((id) => !GAMES.some((g) => g.id === id));
  chk(all.length >= 14 && !left.length, `every one of the ${all.length} games is here`, left.join());
}

/* The line by itself: where it stands, is it done, and what it counts. */
{
  const { runningLine, HELD } = await import("../src/assets/js/games/running-line.js");
  const T = "the cat sat", go = (keys, how) => { const l = runningLine(T, how); for (const k of keys) { if (k === "<") l.back(); else l.key(k); } return `${l.cursor},${l.done},${l.credit()}`; };
  const is = (name, keys, want, how) => chk(go(keys, how) === want, `the line: ${name}`, `${go(keys, how)}, not ${want}`);
  is("typed right", "the cat sat", "11,true,11");
  is("a wrong letter spoils its word, and its space", "txe cat sat", "11,true,7");
  is("a wrong letter put right costs nothing", "tx<he cat sat", "11,true,11");
  is("a letter missed spoils only its word", "the ct sat", "11,true,7");
  is("a letter too many spoils only its word", "thee cat sat", "11,true,7");
  is("a space missed spoils no word", "thecat sat", "11,true,10");
  is("Each word: the space waits until the word is right", "txe c", "3,false,1", { stop: "word" });
  is("Each letter: the cursor waits", "txhe cat sat", "11,true,11", { stop: "letter" });
  is("held, a Backspace takes nothing", "the<<", "3,false,3", HELD);
  is("Inside the word: Backspace stops at the word", "the ca<<<<", "4,false,4", { back: "on" });
  is("Delete on error, Word", "the cax", "4,false,4", { erase: "word" });
  is("a line that must be right waits at its end", "the cat sax", "11,false,10", { stop: "word", whole: true });
  is("and ends when it is put right", "the cat sax<t", "11,true,11", { stop: "word", whole: true });
}

/* No race is easier than it was before a mistake could be left: the same
   hand, by the old rule at its quickest (the right key straight after the
   wrong one) and by this one, with its slips put right and with them left. */
{
  const { raceText, cleanWords } = await import("../src/assets/js/games/word-pool.js"), { replayRace } = await import("../src/assets/js/games/game-check.js"), { seeded } = await import("../src/assets/js/games/ciphers-rules.js");
  const list = cleanWords(JSON.parse(readFileSync(new URL("../src/data/words/en-1k.json", import.meta.url), "utf8")));
  /* A list with few different words: the draw must end, on the page and in
     the service (December 26, 2026: with twelve or fewer it never did). */
  const few = [1, 2, 3, 12, 13].map((d) => raceText(Array.from({ length: 60 }, (_, i) => "ab" + String.fromCharCode(97 + i % d))).split(" "));
  chk(few.every((w, i) => w.length === 30 && (!i || w.every((x, j) => x !== w[j - 1]))), "a race's text is drawn whole from a list of a few words said many times, no word twice running", few.map((w) => w.length));
  const keys = (text, rate, seed, put) => { const rand = seeded(seed), out = []; for (const c of text) { if (c !== " " && rand() < rate) out.push(...put(c)); else out.push(c); } return out; };
  let over = 0, clean = 0, n = 0;
  for (let seed = 1; seed <= 300; seed++) for (const rate of [0, 1 / 100, 1 / 30, 1 / 12]) {
    const text = raceText(list, seeded(seed)), was = text.length / keys(text, rate, seed, (c) => ["#", c]).length;
    for (const put of [(c) => ["#", "\b", c], () => ["#"]]) {
      const ks = keys(text, rate, seed, put), rep = replayRace({ text, events: ks.map((k, i) => [i + 1, k]), how: {} }), now = rep.credit / rep.ms;
      n++; if (now > was + 1e-9) over++; if (!rate && Math.abs(now - was) > 1e-9) clean++;
    }
  }
  chk(!over && !clean, `a race: none of ${n} rounds is faster by the test's rule than by the old one, and a clean one is the same`, `${over} faster, ${clean} clean ones changed`);
}

const ONLY = (process.env.ONLY || "").split(",").filter(Boolean), mine = (id) => !ONLY.length || ONLY.includes(id);
const browser = await chromium.launch();
async function page(url, ready, prefs = null, view = { viewport: { width: 1280, height: 800 } }) {
  const ctx = await browser.newContext({ ...view, serviceWorkers: "block" }), p = await ctx.newPage(), errors = [];
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  /* Before the page's own scripts, a profile with the setting on. */
  if (prefs) await p.addInitScript((prefs) => {
    if (localStorage.getItem("tt:profiles")) return;
    localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: prefs, settings: {}, sessions: [], gameStats: { rounds: 0, byMode: {} }, achievements: [] }]));
    localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
  }, prefs);
  await p.goto(B + url, { waitUntil: "load" });
  await p.waitForFunction(ready, null, { timeout: 15000 });
  return { ctx, p, errors };
}
/* The slip, in the game open on `p`. `now()` reads { at, rest }. */
async function slips(p, name, { now, back, letters, marks, runs }) {
  const type = async (t) => { for (const c of plain(t)) await p.keyboard.press(c === " " ? "Space" : c); };
  const erase = async (n) => { for (let i = 0; i < n; i++) await p.keyboard.press("Backspace"); };
  const red = () => p.evaluate((runs) => (runs ? !!document.querySelector("#gx-line .is-wrong") : document.getElementById("gx-line").hasAttribute("data-bad")), !!runs);
  /* A key the text does not want: a letter, where only letters are keys. */
  const wrongFor = (rest) => (letters ? (plain(rest)[0].toLowerCase() === "x" ? "z" : "x") : "#");
  let s = await now(8);
  if (!s) { chk(false, `${name}: there is a text to type`); return; }
  await type(s.rest.slice(0, Math.min(3, s.rest.length - 2)));
  s = await now();
  /* At the end of a word a wrong key stands after it, as in the test, and the cursor's place is the same. */
  if (runs && s.rest[0] === " ") { await type(" "); s = await now(); }
  const at = s.at, w = wrongFor(s.rest);
  await p.keyboard.press(w);
  const a = await now(), aRed = await red();
  if (runs) chk(a.at === at + 1 && aRed, `${name}: a wrong key is typed, in red, and the cursor goes on`, JSON.stringify({ at, now: a.at, red: aRed }));
  else chk(a.at === at && (aRed || !!marks), `${name}: a wrong key moves nothing on${marks ? "" : ", and the line shows it"}`, JSON.stringify({ at, now: a.at, red: aRed }));
  await erase(1);
  const b = await now(), bRed = await red();
  chk(b.at === at && !bRed, `${name}: Backspace takes out the wrong key, and no right letter`, JSON.stringify({ at, now: b.at, red: bRed }));
  for (let i = 0; i < 3; i++) await p.keyboard.press(w);
  await erase(3);
  const c = await now();
  chk(c.at === at, `${name}: three wrong keys and three Backspaces leave every right letter`, JSON.stringify({ at, now: c.at }));
  if (!runs) await p.keyboard.press(w);
  const want = c.rest[0]; await type(want);
  const d = await now(), dRed = await red();
  chk(d.at === at + 1 && !dRed, `${name}: the right key ${runs ? "" : "after a wrong one "}goes on`, JSON.stringify({ at, now: d.at, want, red: dRed }));
  if (back === undefined) return;
  await erase(1);
  const e = await now();
  chk(e.at === at + 1 - back, `${name}: with no slip, Backspace ${back ? "takes back the last letter" : "takes back nothing"}`, JSON.stringify({ at: at + 1, now: e.at }));
}

/* The other case of the next letter there is one of, typed. */
const other = (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
async function cases(p, name, { now, right, runs }) {
  let s = await now(1, true);
  while (s && /^[^a-z]$/i.test(plain(s.rest)[0])) { await p.keyboard.press(s.rest[0] === " " ? "Space" : plain(s.rest)[0]); s = await now(); }
  if (!s) { chk(false, `${name}: there is a letter to type`); return; }
  const c = plain(s.rest)[0];
  await p.keyboard.press(other(c));
  const a = await now();
  /* Running text goes on after a wrong key, which stands in red. */
  const moved = runs ? !(await p.evaluate(() => !!document.querySelector("#gx-line .is-wrong"))) : a.at !== s.at || a.rest !== s.rest;
  chk(moved === right, `${name}: ${other(c)} for ${c} is a ${right ? "right" : "wrong"} key${right ? " with Ignore capitalization on" : ""}`, JSON.stringify({ was: [s.at, s.rest.slice(0, 8)], now: [a.at, a.rest.slice(0, 8)] }));
}

const reader = (p, g) => {
  const read = async () => { const s = await p.evaluate(() => window.__ttGame.snapshot()); return s.state === "play" ? g.read(s) : null; };
  /* A text with `n` letters to go, and then the round's clock all but stopped. */
  return async (n = 1, run = n > 1) => {
    if (run) await p.evaluate(() => { window.__ttGameRate = 4; });
    for (const t0 = Date.now(); Date.now() - t0 < 25000;) {
      const s = await read();
      if (s && s.rest.length >= Math.min(n, 4)) { if (run) await p.evaluate(() => { window.__ttGameRate = 0.001; }); return s; }
      if (s && g.onward) for (const c of plain(s.rest)) await p.keyboard.press(c === " " ? "Space" : c);
      await p.waitForTimeout(30);
    }
    return null;
  };
};

for (const [g, ease] of GAMES.filter((x) => mine(x.id)).flatMap((g) => [[g, false], [g, true]])) {
  const { ctx, p, errors } = await page(g.url, () => !!window.__ttGame, ease ? { ignoreCapitalization: true } : null);
  await p.click("#game-start");
  await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 20000 });
  const now = reader(p, g);
  if (!ease) await slips(p, g.id, { ...g, now });
  await cases(p, g.id, { now, right: ease || !!g.letters, runs: g.runs });
  chk(!errors.length, `${g.id}: no page error`, errors.join(" | "));
  await ctx.close();
}

/* The settings, in the games that follow them. */
for (const g of GAMES.filter((x) => x.runs && mine(x.id))) {
  for (const [what, prefs, moves] of [["Stop on error, Each letter", { stopOnError: "letter" }, 0], ["Delete on error, Letter", { deleteOnError: "letter" }, 0], ["Backspace, Off", { confidenceMode: "max" }, 1]]) {
    const { ctx, p } = await page(g.url, () => !!window.__ttGame, prefs);
    await p.click("#game-start");
    await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 20000 });
    const now = async (n = 1) => { for (let i = 0; i < 400; i++) { const s = await p.evaluate(() => window.__ttGame.snapshot()), r = s.state === "play" ? g.read(s) : null; if (r && r.rest.length >= n) return r; await p.waitForTimeout(30); } return null; };
    /* A show's words come one at a time, and one wrong key ends a word of
       one letter: begin on a word of three or more. */
    if (g.onward) for (let i = 0; i < 20; i++) { const w = await now(); if (!w || (w.at === 0 && w.rest.length >= 3)) break; for (const c of plain(w.rest)) await p.keyboard.press(c === " " ? "Space" : c); }
    const s = await now(1);
    await p.keyboard.press("#");
    const a = await now(); await p.keyboard.press("Backspace"); const b = await now();
    await p.keyboard.press(plain((await now()).rest)[0]); const c = await now();
    chk(s && a.at === s.at + moves && b.at === s.at + moves && (c.at !== b.at || c.rest !== b.rest), `${g.id}: ${what}: ${moves ? "the wrong key stands, and Backspace takes nothing" : "the cursor waits, Backspace takes nothing right, and the right key goes on"}`, JSON.stringify([s.at, a.at, b.at, c.at]));
    await ctx.close();
  }
}

/* The site's own keyboard, on a phone. The games here have a capital in
   nearly every text. */
for (const g of GAMES.filter((x) => mine(x.id) && ["crew", "golf", "fireworks", "starbystar", "comingtolight"].includes(x.id))) {
  const { ctx, p, errors } = await page(g.url + "?vkbd=1", () => !!window.__ttGame, null, { viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true });
  await p.tap("#game-start");
  await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 20000 });
  const now = reader(p, g), up = /^[A-Z]$/, tap = (sel) => p.locator(`.vkbd ${sel}`).first().tap({ timeout: 5000 });
  /* Tapped, not pressed: a real key may put the keyboard away. */
  let s = await now(1, true);
  /* A mark before it ("'Tis") is on another page: the key that is marked, whichever it is. */
  for (let i = 0; s && i < 600 && s.rest && !up.test(plain(s.rest)[0]); i++) { const c = plain(s.rest)[0]; await tap(/^[a-z ]$/.test(c) ? `[data-k="${c}"]` : ".is-next"); s = await now(); }
  if (!s || !up.test(plain(s.rest)[0])) chk(false, `${g.id}, 393 px: there is a capital to type`, JSON.stringify({ s, state: await p.evaluate(() => window.__ttGame.snapshot()) }).slice(0, 900));
  else {
    /* In running text the small letter stands in red until Backspace. */
    const c = plain(s.rest)[0], same = (a) => a && a.at === s.at && a.rest === s.rest, red = () => p.evaluate(() => !!document.querySelector("#gx-line .is-wrong"));
    const marked = await p.waitForFunction(() => { const k = document.querySelector('.vkbd [data-action="shift"]'); return k && k.classList.contains("is-next"); }, null, { timeout: 3000 }).then(() => true, () => false);
    chk(marked, `${g.id}, 393 px: Shift is marked for ${c}`);
    await tap(`[data-k="${c.toLowerCase()}"]`);
    const a = await now();
    chk(g.runs ? await red() : same(a), `${g.id}, 393 px: ${c.toLowerCase()} tapped for ${c} is a wrong key`, JSON.stringify({ was: s.at, now: a && a.at }));
    if (g.runs) await tap('[data-action="backspace"]');
    await tap('[data-action="shift"]');
    await tap(`[data-k="${c}"]`);
    const b = await now();
    chk(!same(b) && !(g.runs && await red()), `${g.id}, 393 px: Shift and then the letter goes on`, JSON.stringify({ was: s.at, now: b && b.at }));
  }
  chk(!errors.length, `${g.id}, 393 px: no page error`, errors.join(" | "));
  await ctx.close();
}

/* A mistake in the middle of a word, put right by taps. */
for (const g of GAMES.filter((x) => x.runs && mine(x.id))) {
  const { ctx, p, errors } = await page(g.url + "?vkbd=1", () => !!window.__ttGame, null, { viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true });
  await p.tap("#game-start");
  await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 20000 });
  const now = reader(p, g), key = (sel) => p.locator(`.vkbd ${sel}`).first().tap({ timeout: 5000 });
  /* A capital asks for Shift, and a mark for the page of numbers and marks. */
  const there = (c) => p.locator(`.vkbd [data-k="${c.replace(/"/g, '\\"')}"]`).count();
  const tap = async (c) => {
    if (/[A-Z]/.test(c)) await key('[data-action="shift"]');
    for (let i = 0; i < 3 && !(await there(c)); i++) await key(/[a-z ]/i.test(c) ? '[data-action="layer"][aria-label="Letters"]' : '[data-action="layer"]');
    await key(`[data-k="${c.replace(/"/g, '\\"')}"]`);
  };
  const wrongs = () => p.evaluate(() => document.querySelectorAll("#gx-line .is-wrong").length);
  let s = await now(1, true);
  /* To the start of a word of six small letters or more. */
  for (let i = 0, fresh = true; s && i < 200 && !(fresh && /^[a-z]{6}/.test(plain(s.rest))); i++) { const c = plain(s.rest)[0]; await tap(c); fresh = c === " "; s = await now(); }
  if (!s || !/^[a-z]{6}/.test(plain(s.rest))) chk(false, `${g.id}, 393 px: there is a word to slip in`);
  else {
    const w = plain(s.rest).match(/^[a-z]+/)[0], bad = w[2] === "x" ? "z" : "x";
    for (const c of w.slice(0, 2) + bad + w.slice(3, 5)) await tap(c);
    const a = await now(), aw = await wrongs(), under = await p.evaluate(() => { const l = document.getElementById("gx-line").getBoundingClientRect(), k = document.querySelector(".vkbd").getBoundingClientRect(); return k.height > 0 && l.top >= 0 && l.bottom <= k.top + 1; });
    chk(a.at === s.at + 5 && aw === 1 && under, `${g.id}, 393 px: a wrong letter in a word stands in red, the word goes on, and the text stays over the keyboard`, JSON.stringify({ was: s.at, now: a.at, red: aw, under }));
    for (let i = 0; i < 3; i++) await key('[data-action="backspace"]');
    const b = await now(), bw = await wrongs();
    chk(b.at === s.at + 2 && !bw, `${g.id}, 393 px: Backspace goes back to it`, JSON.stringify({ was: s.at, now: b.at, red: bw }));
    for (const c of w.slice(2)) await tap(c);
    const c = await now(), cw = await wrongs();
    chk(!cw && (g.id === "fireworks" ? c.rest !== b.rest : c.at === s.at + w.length), `${g.id}, 393 px: and the word is right when it is typed again`, JSON.stringify({ was: s.at, now: c && c.at, red: cw }));
  }
  chk(!errors.length, `${g.id}, 393 px: no page error after a correction`, errors.join(" | "));
  await ctx.close();
}

/* Boss raid and Tug of War, alone with seats the game plays. */
if ((await fetch(`${B}/games/together/`, { method: "HEAD" })).ok) for (const [id, read] of [
  ["raid", (s) => (s.phase === "fight" && s.word && s.hearts > 0 && !s.wind ? { at: s.typed, rest: s.word.slice(s.typed) } : null)],
  ["tug", (s) => (s.pair && s.left > 2500 ? { at: s.typed, rest: s.pair[s.mine ? s.mine - 1 : 1].slice(s.typed) } : null)],
].filter(([id]) => mine(id))) {
  const { ctx, p, errors } = await page(`/games/together/?game=${id}`, () => !!window.__ttRaid, { ignoreCapitalization: true });
  await p.click('[data-tg-seats="2"]');
  await p.click("#tg-go");
  const now = async (n = 1) => {
    for (const t0 = Date.now(); Date.now() - t0 < 40000;) { const s = await p.evaluate(() => window.__ttRaid.snapshot()), r = s.state === "play" ? read(s) : null; if (r && r.rest.length >= (n > 1 ? 4 : 1)) return r;
      /* The raid keeps a word until it is typed: a short one is typed, for the next. */
      if (r && id === "raid") for (const c of r.rest) await p.keyboard.press(c);
      await p.waitForTimeout(20); }
    return null;
  };
  await slips(p, id, { now });
  await cases(p, id, { now, right: false });
  chk(!errors.length, `${id}: no page error`, errors.join(" | "));
  await ctx.close();
} else console.log("  (Boss raid and Tug of War have no page in this build)");
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
