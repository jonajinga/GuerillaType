#!/usr/bin/env node
/* Word Snake (release 122; games/snake.js, games/snake-rules.js): gate
   the game as it is played, in a real browser, not its markup.

     1. The rules, in Node: the snake's way to a letter is the shortest
        that crosses none of its body, and there is none when it is
        boxed in; a step off the grid is a wall in Classic and the other
        side in Calm; a word's letters are placed on free cells, apart,
        and away from the head; Classic speeds up with each word and
        Calm keeps one speed; the grid suits its stage; English 1k
        serves it.
     2. The page: /practice/word-snake/ is the game, in the games'
        shell, with Classic and Calm, and no console errors; the games
        page, the site map and the guide list it, and the old address
        leads to it.
     3. Typing, at 1440 and at 390: the snake waits for the first letter;
        each letter typed sends it to that letter, which it eats; the
        whole word grows it by a cell and scores 10 points a letter.
        A wrong key is counted, not typed, scores nothing and breaks the
        combo. Backspace takes back a letter not yet eaten.
     4. Classic: left to go straight, the snake hits a wall, loses a
        life, is cut back to three cells and waits; three hits end the
        round on the end screen with the results, and the live region
        says each hit and the end.
     5. Calm: no walls (the snake comes back on the other side) and one
        speed.
     6. A better score than the last is kept, shown as a new personal
        best, and on the mode's tab after a reload.
     7. Reduced motion: the snake steps from cell to cell, with no
        easing; the round still plays.
     8. The word filter: over a round, every word passes it, a blocked
        word among the person's missed words never comes up, and with
        Spanish chosen the words are Spanish and clean.
     9. A phone (390 by 844, touch): letters at 16 px or more, the grid
        inside the stage, a 44 px Pause, nothing sideways, and the
        site's typing keyboard steers the snake.
    10. The letters can be seen: in Light and Dark, the grid's letters
        and the word keep 4.5:1 against their background.
    Every browser part runs in the build it is served from; run it
    against both (GT_ACCOUNTS=1 and not).

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-word-snake.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const URL_ = "/practice/word-snake/";
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);

globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const R = await mod("src/assets/js/games/snake-rules.js");
const WF = await mod("src/assets/js/engine/wordfilter.js");
const { BLOCKED_BY_LANG } = await mod("src/assets/js/engine/wordfilter-langs.js");
const G = await mod("src/assets/js/games/words.js");
const blocked = (w, lang = "en") => (lang === "en" ? WF.isBlocked(w) : WF.isBlocked(w, BLOCKED_BY_LANG[lang] || new Set()));
const mult = (c) => (c >= 20 ? 3 : c >= 10 ? 2 : c >= 5 ? 1.5 : 1);
const pts = (w, c) => Math.round(10 * [...w].length * mult(c));

console.log("\n## 1. The rules");
{
  /* A snake along row 2, head at (4, 2), heading right; a letter just
     behind its body must be reached around it. */
  const body = [{ x: 4, y: 2 }, { x: 3, y: 2 }, { x: 2, y: 2 }, { x: 1, y: 2 }];
  const d = R.nextDir(body, { x: 2, y: 3 }, 10, 8, true);
  chk(!!d && !(d.dx === -1 && d.dy === 0), "the way to a letter behind the snake goes around its body, never back through its neck", JSON.stringify(d));
  chk(JSON.stringify(R.nextDir(body, { x: 7, y: 2 }, 10, 8, true)) === JSON.stringify({ dx: 1, dy: 0 }), "a letter straight ahead is reached straight on");
  /* Boxed in: the head in a corner with its body around it. */
  const boxed = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 2 }];
  chk(R.nextDir(boxed, { x: 5, y: 5 }, 10, 8, true) === null, "a snake boxed in by its body has no way");
  chk(R.stepFrom(9, 3, { dx: 1, dy: 0 }, 10, 8, true) === null && JSON.stringify(R.stepFrom(9, 3, { dx: 1, dy: 0 }, 10, 8, false)) === JSON.stringify({ x: 0, y: 3 }), "a step off the grid is a wall in Classic and the other side in Calm");
  chk(JSON.stringify(R.nextDir([{ x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 }], { x: 9, y: 3 }, 10, 8, false)) === JSON.stringify({ dx: -1, dy: 0 }), "without walls the shortest way can cross an edge");
  let apart = true;
  for (let i = 0; i < 200; i++) {
    const L = R.placeLetters("letter", body, 10, 8);
    const keys = L.map((c) => c.x + "," + c.y);
    if (new Set(keys).size !== L.length || L.some((c) => body.some((b) => b.x === c.x && b.y === c.y) || Math.abs(c.x - 4) + Math.abs(c.y - 2) < 3 || c.x < 0 || c.y < 0 || c.x >= 10 || c.y >= 8)) apart = false;
  }
  chk(apart, "a word's letters lie on free cells, one to a cell, three steps or more from the head (200 words placed)");
  chk(R.stepMs("classic", 0) > R.stepMs("classic", 10) && R.stepMs("classic", 100) === R.stepMs("classic", 200) && R.stepMs("calm", 0) === R.stepMs("calm", 30), "Classic speeds up with each word, to a floor; Calm keeps one speed", `${R.stepMs("classic", 0)} > ${R.stepMs("classic", 10)}; calm ${R.stepMs("calm", 0)}`);
  const g390 = R.gridFor(390, 560), g1440 = R.gridFor(1200, 640);
  chk(g390.cols >= 10 && R.cellFor(390, 560, g390.cols, g390.rows) >= 27 && g1440.cols <= 24 && g1440.rows >= 8, "the grid suits its stage, and a phone's cells hold a 16 px letter", JSON.stringify({ g390, cell: R.cellFor(390, 560, g390.cols, g390.rows), g1440 }));
  const en = JSON.parse(readFileSync(join(ROOT, "src/data/words/en-1k.json"), "utf8"));
  chk(G.fits(G.cleanWords(Array.isArray(en) ? en : en.words), "snake") && Array.isArray(G.WORD_NEEDS.snake), "English 1k serves Word Snake");
}

const browser = await chromium.launch();
const snap = (p) => p.evaluate(() => (window.__ttGame ? window.__ttGame.snapshot() : null));
const stateOf = (p) => p.evaluate(() => (window.__ttGame ? window.__ttGame.state : null));
async function waitState(p, want, ms = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if ((await stateOf(p)) === want) return true; await p.waitForTimeout(40); }
  return false;
}
const until = async (p, fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await snap(p); if (s && fn(s)) return s; await p.waitForTimeout(30); } return null; };
const freshProfile = (p, extra = {}) => p.evaluate((extra) => {
  localStorage.clear();
  localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: extra.preferences || {}, settings: extra.settings || {}, sessions: [], missedWords: extra.missedWords || {}, gameStats: extra.gameStats || { rounds: 0, totalCaught: 0, byMode: {} }, achievements: [] }]));
  localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
}, extra);
const profile = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {});

async function game(mode = "classic", { view = { width: 1440, height: 900 }, mobile = false, reduced = false, scheme = "light", extra = {}, start = true, rate = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", colorScheme: scheme });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
  await p.goto(B + URL_, { waitUntil: "load" });
  await freshProfile(p, extra);
  const resp = await p.goto(B + URL_ + (mode === "classic" ? "" : "?mode=" + mode), { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  await p.evaluate(() => { window.__gtLive = []; const l = document.getElementById("gx-live"); new MutationObserver(() => { if (l.textContent) window.__gtLive.push(l.textContent); }).observe(l, { childList: true, characterData: true, subtree: true }); });
  if (start) {
    await p.evaluate((r) => { window.__ttGameRate = r; }, rate);
    if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
    await waitState(p, "play");
  }
  return { ctx, p, errors, resp };
}
/* Type a whole word and wait for the snake to eat it. */
async function eatWord(p, ms = 20000) {
  const s = await until(p, (x) => !!x.word && x.typed === 0, 5000);
  if (!s) return null;
  await p.keyboard.type(s.word, { delay: 10 });
  const done = await until(p, (x) => x.words > s.words || x.hits > s.hits || x.state !== "play", ms);
  return done && done.words > s.words ? s.word : null;
}

console.log("\n## 2. The page");
{
  const { ctx, p, errors, resp } = await game("classic", { start: false });
  const d = await p.evaluate(() => ({
    title: document.title, slug: document.body.dataset.page, game: window.__ttGame.id,
    modes: [...document.querySelectorAll("[data-gx-mode]")].map((b) => b.dataset.gxMode),
    howto: (document.querySelector('#gx-start .info-btn[href^="/guide/#"]') || {}).hash,
  }));
  chk(resp.status() === 200 && /Word Snake/.test(d.title) && d.slug === "practice-word-snake" && d.game === "snake", `${URL_} is Word Snake, in the games' shell`, JSON.stringify(d));
  chk(d.modes.join() === "classic,calm" && d.howto === "#word-snake", "two modes, Classic and Calm, and How to play in the guide", JSON.stringify(d));
  await p.goto(B + "/games/", { waitUntil: "load" });
  const g = await p.evaluate(() => ({ card: !!document.querySelector('.game-card[data-game-id="snake"] a[href="/practice/word-snake/"]'), rows: [...document.querySelectorAll('.game-card[data-game-id="snake"] .glist__row')].map((a) => a.getAttribute("href")) }));
  chk(g.card && g.rows.join() === "/practice/word-snake/,/practice/word-snake/?mode=calm", "the games page lists it, a row for each mode", JSON.stringify(g));
  await p.goto(B + "/guide/", { waitUntil: "load" });
  const gd = await p.evaluate(() => { const h = document.getElementById("word-snake"); return { h: !!h, d: !!(h && h.nextElementSibling && h.nextElementSibling.matches("details.article-more")), text: h && h.nextElementSibling ? h.nextElementSibling.textContent : "" }; });
  chk(gd.h && gd.d && /shortest free way/.test(gd.text) && /no walls/.test(gd.text), "the guide has its How to play", JSON.stringify({ h: gd.h, d: gd.d }));
  const html = await (await fetch(B + "/sitemap/")).text().catch(() => "");
  chk(/href="?\/practice\/word-snake\/"?[ >]/.test(html), "the site map links it");
  const redirects = readFileSync(join(ROOT, "src/_redirects"), "utf8");
  chk(/^\/practice\/snake\/ \/practice\/word-snake\/ 301$/m.test(redirects) && /^\/practice\/snake \/practice\/word-snake\/ 301$/m.test(redirects), "the old Word Snake address leads here");
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

for (const [label, view, mobile] of [["1440", { width: 1440, height: 900 }, false], ["390", { width: 390, height: 844 }, true]]) {
  console.log(`\n## 3. Typing (${label})`);
  const { ctx, p, errors } = await game("classic", { view, mobile, rate: 3 });
  const s0 = await until(p, (s) => !!s.word, 6000);
  await p.waitForTimeout(600);
  const s1 = await snap(p);
  chk(!!s0 && !s1.moving && s1.head.x === s0.head.x && s1.head.y === s0.head.y && s1.letters.length === s1.word.length, `${label}: the word's letters are on the grid, and the snake waits for the first letter`, JSON.stringify({ word: s1.word, head: s1.head, moving: s1.moving }));
  const w = s1.word;
  const bad = "zqxjv".split("").find((ch) => ch !== w[0]);
  await p.keyboard.type(bad);
  const s2 = await snap(p);
  chk(s2.wrong === 1 && s2.typed === 0 && s2.buffer === "" && !s2.moving && s2.score === 0, `${label}: a wrong key (${bad}) is counted, not typed, and scores nothing`, JSON.stringify({ wrong: s2.wrong, typed: s2.typed }));
  await p.keyboard.type(w[0]);
  const first = await until(p, (x) => x.eaten >= 1 || x.hits > 0, 15000);
  chk(!!first && first.eaten === 1 && first.hits === 0 && first.head.x === s1.letters[0].x && first.head.y === s1.letters[0].y, `${label}: the first letter, ${w[0]}, sends the snake to it, and it eats it`, JSON.stringify(first && { eaten: first.eaten, head: first.head, letter: s1.letters[0] }));
  /* Backspace takes back a letter the snake has not reached. */
  await p.keyboard.type(w[1]);
  await p.keyboard.press("Backspace");
  const s3 = await snap(p);
  chk(s3.typed === s3.eaten && s3.buffer.length === s3.eaten, `${label}: Backspace takes back a letter the snake has not eaten`, JSON.stringify({ typed: s3.typed, eaten: s3.eaten, buffer: s3.buffer }));
  const len0 = s3.length;
  await p.keyboard.type(w.slice(s3.typed), { delay: 10 });
  const s4 = await until(p, (x) => x.words >= 1 || x.hits > 0, 20000);
  await p.waitForTimeout(400);
  const s5 = await snap(p);
  chk(!!s4 && s4.words === 1 && s4.score === pts(w, 1) && s5.maxLen === len0 + 1, `${label}: the whole word, ${w}, grows the snake by a cell and scores ${pts(w, 1)}`, JSON.stringify(s4 && { words: s4.words, score: s4.score, len0, len: s5.maxLen, hits: s4.hits }));
  const s6 = await until(p, (x) => !!x.word && x.typed === 0 && x.word !== w, 4000);
  chk(!!s6 && s6.letters.length === s6.word.length, `${label}: the next word comes`, s6 && s6.word);
  chk(errors.length === 0, `${label}: no console errors`, errors.join(" | "));
  await ctx.close();
}

console.log("\n## 4. Classic: walls, lives, and the end");
{
  const { ctx, p, errors } = await game("classic", { rate: 4 });
  const ate = await eatWord(p);
  const a = await until(p, (x) => x.hits >= 1, 30000);
  await p.waitForTimeout(300);
  const b = await snap(p);
  chk(!!ate && !!a && a.lives === 2 && a.length === 3 && !b.moving && b.head.x === a.head.x && b.head.y === a.head.y, "left to go straight, the snake hits a wall, loses a life, is cut to three cells and waits", JSON.stringify(a && { lives: a.lives, length: a.length, moving: b.moving }));
  /* Two more hits: a letter each, then straight on into a wall. */
  for (let i = 0; i < 2 && (await stateOf(p)) === "play"; i++) {
    const s = await snap(p);
    await p.keyboard.type(s.word[s.typed]);
    await until(p, (x) => x.hits > s.hits || x.state !== "play", 30000);
  }
  const ended = await waitState(p, "end", 10000);
  await p.waitForTimeout(250);
  const e = await p.evaluate(() => ({
    title: document.getElementById("gx-end-title").textContent, stats: [...document.querySelectorAll("#gx-end-stats dt")].map((d) => d.textContent),
    focus: document.activeElement && document.activeElement.id, said: window.__gtLive.slice(),
  }));
  chk(ended && /Out of lives|New personal best/.test(e.title) && e.focus === "gx-again", "three hits end Classic on the end screen", JSON.stringify({ ended, title: e.title }));
  chk(["Accuracy", "Speed", "Words eaten", "Longest snake", "Hits", "Longest combo"].every((k) => e.stats.includes(k)), "the results show accuracy, speed, words eaten, the longest snake, hits and the longest combo", e.stats.join());
  chk(e.said.filter((t) => /The snake hit a wall\. \d (life|lives) left\./.test(t)).length === 2 && e.said.some((t) => /^Next word: [a-z]+\.$/.test(t)) && e.said.some((t) => /eaten\. The snake grows\./.test(t)) && e.said.some((t) => /^(Out of lives|New personal best)\./.test(t)), "the live region says each word, each word eaten, each hit with the lives left, and the end", JSON.stringify(e.said.slice(-4)));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 5. Calm: no walls, one speed");
{
  const { ctx, p, errors } = await game("calm", { rate: 4 });
  const s0 = await until(p, (x) => !!x.word, 5000);
  await eatWord(p); await eatWord(p);
  const s1 = await snap(p);
  /* Straight on after the word: the snake crosses an edge. */
  const s2 = await until(p, (x) => x.wraps > s1.wraps || x.hits > s1.hits, 20000);
  chk(!s0.walls && !!s2 && s2.wraps > s1.wraps && s2.hits === s1.hits, "the snake goes off one side and comes back on the other", JSON.stringify(s2 && { wraps: s2.wraps, hits: s2.hits }));
  chk(s1.words >= 2 && s1.stepMs === s0.stepMs, "Calm keeps one speed as words are eaten", `${s0.stepMs} then ${s1.stepMs} after ${s1.words} words`);
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 6. A new best");
{
  const { ctx, p, errors } = await game("classic", { rate: 4, extra: { gameStats: { rounds: 1, totalCaught: 0, byMode: { "snake-classic": { highScore: 20, rounds: 1, bestStreak: 1 } } } } });
  await eatWord(p); await eatWord(p); await eatWord(p);
  const s = await snap(p);
  await p.keyboard.press("Escape");
  await waitState(p, "pause");
  await p.click("#gx-quit");
  await waitState(p, "end");
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, best: document.getElementById("gx-end-best").textContent, score: document.getElementById("gx-end-score").textContent.trim() }));
  const m = ((await profile(p)).gameStats.byMode || {})["snake-classic"] || {};
  chk(s.words === 3 && /New personal best/.test(e.title) && e.best === "Your last best was 20." && m.highScore === s.score && m.rounds === 2 && m.bestCount === 3, "three words beat a best of 20: shown as a new personal best and kept under snake-classic", JSON.stringify({ e, m, words: s.words }));
  const back = await p.goto(B + URL_, { waitUntil: "load" }).then(() => p.evaluate(() => document.querySelector('[data-gx-mode="classic"] [data-gx-best]').textContent));
  chk(back.replace(/\s+/g, " ").includes(String(m.highScore)), "the Classic tab shows the best after a reload", back);
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 7. Reduced motion");
{
  const { ctx, p, errors } = await game("classic", { reduced: true, rate: 2 });
  const w = await eatWord(p);
  const h = await p.evaluate(() => ({ reduced: document.getElementById("gx").hasAttribute("data-reduced"), eased: [...document.querySelectorAll(".gx-snake__seg")].filter((e) => parseFloat(getComputedStyle(e).transitionDuration) > 0).length, segs: document.querySelectorAll(".gx-snake__seg").length }));
  chk(h.reduced && !!w && h.segs >= 3 && h.eased === 0, "the snake steps from cell to cell with no easing, and eats a word", JSON.stringify({ w, ...h }));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
  const n = await game("classic", { rate: 2 });
  await eatWord(n.p);
  const eased = await n.p.evaluate(() => [...document.querySelectorAll(".gx-snake__seg")].filter((e) => parseFloat(getComputedStyle(e).transitionDuration) > 0).length);
  chk(eased >= 2, "without it, the snake eases from cell to cell", String(eased));
  await n.ctx.close();
}

console.log("\n## 8. The word filter");
{
  const missedWords = { shit: { n: 99 }, fuck: { n: 98 } };
  for (const w of ["garden", "river", "letter", "number", "school", "people", "answer", "water", "house", "light"]) missedWords[w] = { n: 5 };
  const { ctx, p, errors } = await game("calm", { rate: 8, extra: { missedWords } });
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < 25000 && seen.size < 20 && (await stateOf(p)) === "play") {
    const s = await snap(p);
    if (s.word) seen.add(s.word);
    if (s.word && s.typed === 0) await p.keyboard.type(s.word, { delay: 3 }); else await p.waitForTimeout(30);
  }
  const all = [...seen];
  const bad = all.filter((w) => blocked(w));
  chk(all.length >= 10 && bad.length === 0, `every word passes the word filter (${all.length} seen)`, bad.join(","));
  chk(!seen.has("shit") && !seen.has("fuck") && all.some((w) => missedWords[w]), "blocked words among the missed words never come up; clean missed words do", all.filter((w) => missedWords[w]).join(","));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();

  const es = await game("calm", { rate: 8, extra: { settings: { language: "es-1k" } } });
  const seenEs = new Set();
  const t1 = Date.now();
  while (Date.now() - t1 < 15000 && seenEs.size < 6 && (await stateOf(es.p)) === "play") {
    const s = await snap(es.p);
    if (s.word) seenEs.add(s.word);
    if (s.word && s.typed === 0) await es.p.keyboard.type(s.word.normalize("NFD").replace(/[̀-ͯ]/g, ""), { delay: 3 }); else await es.p.waitForTimeout(30);
  }
  const line = await es.p.evaluate(() => (document.getElementById("gx-words") || {}).textContent || "");
  const list = new Set(await es.p.evaluate(async () => { const j = await (await fetch("/data/words/es-1k.json")).json(); return (Array.isArray(j) ? j : j.words).map((w) => w.normalize("NFC")); }));
  const esWords = [...seenEs];
  chk(esWords.length >= 4 && esWords.every((w) => list.has(w) && !blocked(w, "es")) && /Spanish/.test(line), `with Spanish chosen, the words are Spanish, clean, and the start screen says so (${esWords.length} seen)`, esWords.filter((w) => !list.has(w) || blocked(w, "es")).join(",") || line);
  chk(es.errors.length === 0, "no console errors in Spanish", es.errors.join(" | "));
  await es.ctx.close();
}

console.log("\n## 9. A phone");
{
  const { ctx, p, errors } = await game("classic", { view: { width: 390, height: 844 }, mobile: true });
  const s = await until(p, (x) => !!x.word, 6000);
  const ui = await p.evaluate(() => {
    const pause = document.getElementById("game-pause").getBoundingClientRect();
    const l = document.querySelector(".gx-snake__letter");
    return { pw: Math.round(pause.width), ph: Math.round(pause.height), font: l ? parseFloat(getComputedStyle(l).fontSize) : 0, overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  const inside = s.grid.x >= 0 && s.grid.y >= 0 && s.grid.x + s.grid.w <= s.grid.sw + 1 && s.grid.y + s.grid.h <= s.grid.sh + 1;
  chk(ui.font >= 16 && inside, "letters at 16 px or more, and the grid inside the stage", JSON.stringify({ font: ui.font, grid: s.grid, cols: s.cols, rows: s.rows }));
  chk(ui.pw >= 44 && ui.ph >= 44 && !ui.overflowX, "a 44 px Pause, and nothing sideways", JSON.stringify(ui));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();

  const k = await game("classic", { view: { width: 390, height: 844 }, mobile: true, rate: 3, extra: { preferences: { mobileKeyboard: true } } });
  const s0 = await until(k.p, (x) => !!x.word, 10000);
  const kb = await k.p.evaluate(() => {
    const vk = document.getElementById("tt-vkbd");
    return { on: !!vk, top: vk ? Math.round(vk.getBoundingClientRect().top) : 0, arena: Math.round(document.getElementById("gx-arena").getBoundingClientRect().bottom) };
  });
  for (const ch of s0.word) await k.p.tap(`#tt-vkbd [data-k="${ch}"]`);
  const s2 = await until(k.p, (x) => x.words >= 1 || x.hits > 0, 20000);
  chk(kb.on && kb.arena <= kb.top + 1 && !!s2 && s2.words === 1, "with the site's typing keyboard, the arena ends above it and its keys steer the snake to a whole word", JSON.stringify({ ...kb, word: s0.word, words: s2 && s2.words }));
  await k.ctx.close();
}

console.log("\n## 10. The letters can be seen");
const lumOf = (rgb) => { const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lumOf(a), lumOf(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const scheme of ["light", "dark"]) {
  const { ctx, p } = await game("classic", { scheme });
  await until(p, (x) => !!x.word, 5000);
  const r = await p.evaluate(() => {
    const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number).slice(0, 3);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = (getComputedStyle(e).backgroundColor.match(/[\d.]+/g) || []).map(Number); if (c.length >= 3 && (c.length < 4 || c[3] > 0.5)) return c.slice(0, 3); } return [255, 255, 255]; };
    const one = (sel) => { const e = document.querySelector(sel); return e ? { c: rgb(getComputedStyle(e).color), b: bgOf(e) } : null; };
    return { letter: one(".gx-snake__letter"), word: one(".gx-snake__wl") };
  });
  const ok = r.letter && r.word && ratio(r.letter.c, r.letter.b) >= 4.5 && ratio(r.word.c, r.word.b) >= 4.5;
  chk(ok, `${scheme}: the grid's letters and the word keep 4.5:1 against their background`, JSON.stringify(r && { letter: r.letter && +ratio(r.letter.c, r.letter.b).toFixed(1), word: r.word && +ratio(r.word.c, r.word.b).toFixed(1) }));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
