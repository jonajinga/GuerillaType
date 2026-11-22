#!/usr/bin/env node
/* Word Tetris (release 121; games/tetris.js, games/tetris-rules.js):
   gate the game as it is played, in a real browser, not its markup.

     1. The rules, in Node: each letter falls to the bottom of its own
        column; a row with a letter in every column clears and the cells
        above move down; a blank (a word that landed untyped) keeps its
        row from clearing; a short word falls sooner than a long one,
        and every fall gets shorter with time; a block turns at the
        walls; the well's rows suit its stage; English 1k serves it.
     2. The page: /practice/word-tetris/ is the game, in the games'
        shell, with Classic and Sprint, and no console errors; the games
        page, the site map and the guide list it, and the old address
        leads to it.
     3. Typing, at 1440 and at 390: the first right letter holds the
        block where it is; the last drops it, each letter to the bottom
        of its column, for 10 points a letter. A wrong key is counted,
        not typed, scores nothing and breaks the combo. Enter lets go.
     4. Aimed at the low columns, words fill a row, and it clears for
        100 points.
     5. A word left to land scores nothing and lands as blanks.
     6. Classic: left alone, the well fills and the round ends on the end
        screen with the results; the live region says so.
     7. Sprint ends at two minutes of game time (Playwright's clock), and
        a better score than the last is kept, shown as a new personal
        best, and on the mode's tab after a reload.
     8. Reduced motion: the block steps a whole row at a time, and no
        cell is drawn moving in; the round still plays.
     9. The word filter: over a round, every word passes it, a blocked
        word among the person's missed words never comes up, and with
        Spanish chosen the words are Spanish and clean.
    10. A phone (390 by 844, touch): letters at 16 px or more, the well
        inside the stage, a 44 px Pause, nothing sideways, and the site's
        typing keyboard drops a word.
    11. The letters can be seen: in Light and Dark, the block's letters
        and the stack's keep 4.5:1 against their cells.
    Every browser part runs in the build it is served from; run it
    against both (GT_ACCOUNTS=1 and not).

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-word-tetris.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync } from "node:fs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const URL_ = "/practice/word-tetris/";
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);

globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const R = await mod("src/assets/js/games/tetris-rules.js");
const WF = await mod("src/assets/js/engine/wordfilter.js");
const { BLOCKED_BY_LANG } = await mod("src/assets/js/engine/wordfilter-langs.js");
const G = await mod("src/assets/js/games/words.js");
const blocked = (w, lang = "en") => (lang === "en" ? WF.isBlocked(w) : WF.isBlocked(w, BLOCKED_BY_LANG[lang] || new Set()));
/* 10 points a letter, times the combo, written out again. */
const mult = (c) => (c >= 20 ? 3 : c >= 10 ? 2 : c >= 5 ? 1.5 : 1);
const pts = (w, c) => Math.round(10 * [...w].length * mult(c));

console.log("\n## 1. The rules");
{
  const empty = () => Array.from({ length: R.COLS }, () => []);
  const st = empty();
  R.settle(st, "cat", 2, 8);
  R.settle(st, "dog", 3, 8);
  chk(JSON.stringify(st.map((c) => c.join(""))) === JSON.stringify(["", "", "c", "ad", "to", "g", "", "", "", ""]), "each letter falls to the bottom of its own column", JSON.stringify(st));
  const full = empty();
  R.settle(full, "abcde", 0, 8); R.settle(full, "fghij", 5, 8); R.settle(full, "xy", 0, 8);
  const n = R.clearRows(full);
  chk(n === 1 && full[0].join("") === "x" && full[1].join("") === "y" && full[2].length === 0, "a row with a letter in every column clears, and the cells above move down", JSON.stringify({ n, full }));
  const blank = empty();
  R.settle(blank, "abcde", 0, 8, true); R.settle(blank, "fghij", 5, 8);
  chk(R.clearRows(blank) === 0 && !R.rowFull(blank, 0) && blank[0][0] === null, "a blank keeps its row from clearing");
  const tall = empty();
  for (let i = 0; i < 8; i++) R.settle(tall, "ab", 0, 8);
  chk(R.settle(tall, "ab", 0, 8) === false, "a letter with no room in its column fills the well");
  chk(R.fallMs(0, 2) < R.fallMs(0, 6) && R.fallMs(60, 4) < R.fallMs(0, 4) && R.fallMs(1000, 4) === R.fallMs(2000, 4), "a short word falls sooner than a long one, and every fall gets shorter with time, to a floor", `${R.fallMs(0, 2)} < ${R.fallMs(0, 6)}; ${R.fallMs(60, 4)} < ${R.fallMs(0, 4)}`);
  chk(JSON.stringify(R.slide(6, 1, 4)) === JSON.stringify({ col: 5, dir: -1 }) && JSON.stringify(R.slide(0, -1, 3)) === JSON.stringify({ col: 1, dir: 1 }) && R.slide(3, 1, 3).col === 4, "a block slides a column at a time and turns at the walls");
  chk(R.rowsFor(390, 600) >= R.MIN_ROWS && R.rowsFor(390, 200) === R.MIN_ROWS && R.rowsFor(1100, 2000) === R.MAX_ROWS && R.cellFor(390, 600, R.rowsFor(390, 600)) >= 27, "the well's rows suit its stage, and a phone's cells hold a 16 px letter", `${R.rowsFor(390, 600)} rows, ${R.cellFor(390, 600, R.rowsFor(390, 600))} px`);
  chk(R.lengths(0)[1] <= 4 && R.lengths(80)[1] <= R.COLS && R.lengths(80)[1] > R.lengths(0)[1], "words are short at first and longer later, never wider than the well");
  const en = JSON.parse(readFileSync(join(ROOT, "src/data/words/en-1k.json"), "utf8"));
  chk(G.fits(G.cleanWords(Array.isArray(en) ? en : en.words), "tetris") && Array.isArray(G.WORD_NEEDS.tetris), "English 1k serves Word Tetris");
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

async function game(mode = "classic", { view = { width: 1440, height: 900 }, mobile = false, reduced = false, scheme = "light", extra = {}, clock = false, start = true, rate = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", colorScheme: scheme });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
  if (clock) await p.clock.install();
  await p.goto(B + URL_, { waitUntil: "load" });
  await freshProfile(p, extra);
  const resp = await p.goto(B + URL_ + (mode === "classic" ? "" : "?mode=" + mode), { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  await p.evaluate(() => { window.__gtLive = []; const l = document.getElementById("gx-live"); new MutationObserver(() => { if (l.textContent) window.__gtLive.push(l.textContent); }).observe(l, { childList: true, characterData: true, subtree: true }); });
  if (start) {
    await p.evaluate((r) => { window.__ttGameRate = r; }, rate);
    if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
    if (clock) await p.clock.runFor(2500);
    else await waitState(p, "play");
  }
  return { ctx, p, errors, resp };
}
/* The column a player would aim the block at: where its letters land
   lowest, the fewest letters under it first. */
function bestCol(s) {
  const len = [...s.block.text].length;
  let best = 0, key = Infinity;
  for (let c = 0; c + len <= s.COLS; c++) {
    const span = s.heights.slice(c, c + len);
    const k = Math.max(...span) * 100 + span.reduce((a, b) => a + b, 0);
    if (k < key) { key = k; best = c; }
  }
  return best;
}
/* Wait for the block to slide over the best columns, then type it.
   Returns the word dropped, or null. */
async function dropAimed(p, ms = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const s = await until(p, (x) => !!x.block || x.state !== "play", 5000);
    if (!s || s.state !== "play" || !s.block) return null;
    const want = bestCol(s);
    if (s.block.col !== want) { await p.waitForTimeout(15); continue; }
    await p.keyboard.type(s.block.text[0]);
    const a = await snap(p);
    if (!a.block || a.block.text !== s.block.text) continue;
    if (a.block.col !== want) { await p.keyboard.press("Enter"); continue; }
    await p.keyboard.type(s.block.text.slice(1), { delay: 5 });
    return s.block.text;
  }
  return null;
}

console.log("\n## 2. The page");
{
  const { ctx, p, errors, resp } = await game("classic", { start: false });
  const d = await p.evaluate(() => ({
    title: document.title, slug: document.body.dataset.page, game: window.__ttGame.id,
    modes: [...document.querySelectorAll("[data-gx-mode]")].map((b) => b.dataset.gxMode),
    howto: (document.querySelector('#gx-start .info-btn[href^="/guide/#"]') || {}).hash,
  }));
  chk(resp.status() === 200 && /Word Tetris/.test(d.title) && d.slug === "practice-word-tetris" && d.game === "tetris", `${URL_} is Word Tetris, in the games' shell`, JSON.stringify(d));
  chk(d.modes.join() === "classic,sprint" && d.howto === "#word-tetris", "two modes, Classic and Sprint, and How to play in the guide", JSON.stringify(d));
  await p.goto(B + "/games/", { waitUntil: "load" });
  const g = await p.evaluate(() => ({ card: !!document.querySelector('.game-card[data-game-id="tetris"] a[href="/practice/word-tetris/"]'), rows: [...document.querySelectorAll('.game-card[data-game-id="tetris"] .glist__row')].map((a) => a.getAttribute("href")) }));
  chk(g.card && g.rows.join() === "/practice/word-tetris/,/practice/word-tetris/?mode=sprint", "the games page lists it, a row for each mode", JSON.stringify(g));
  await p.goto(B + "/guide/", { waitUntil: "load" });
  const gd = await p.evaluate(() => { const h = document.getElementById("word-tetris"); return { h: !!h, d: !!(h && h.nextElementSibling && h.nextElementSibling.matches("details.article-more")), text: h && h.nextElementSibling ? h.nextElementSibling.textContent : "" }; });
  chk(gd.h && gd.d && /blank/.test(gd.text) && /own column/.test(gd.text), "the guide has its How to play", JSON.stringify({ h: gd.h, d: gd.d }));
  const html = await (await fetch(B + "/sitemap/")).text().catch(() => "");
  chk(/href="?\/practice\/word-tetris\/"?[ >]/.test(html), "the site map links it");
  const redirects = readFileSync(join(ROOT, "src/_redirects"), "utf8");
  chk(/^\/practice\/tetris\/ \/practice\/word-tetris\/ 301$/m.test(redirects) && /^\/practice\/tetris \/practice\/word-tetris\/ 301$/m.test(redirects), "the old Word Tetris address leads here");
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

for (const [label, view, mobile] of [["1440", { width: 1440, height: 900 }, false], ["390", { width: 390, height: 844 }, true]]) {
  console.log(`\n## 3, 4, 5. Typing, a row, and a word let go (${label})`);
  const { ctx, p, errors } = await game("sprint", { view, mobile, rate: 3 });
  const s0 = await until(p, (s) => !!s.block, 8000);
  chk(!!s0, `${label}: a block falls`, JSON.stringify(s0 && s0.block));
  if (s0) {
    const w = s0.block.text;
    await p.keyboard.type(w[0]);
    const a = await snap(p);
    await p.waitForTimeout(700);
    const b = await snap(p);
    chk(a.block && a.block.aimed && b.block && b.block.col === a.block.col && b.block.drop > a.block.drop && a.buffer === w[0], `${label}: the first letter, ${w[0]}, holds ${w} over its columns while it falls`, JSON.stringify({ a: a.block, b: b.block }));
    const col = b.block.col, before = b.heights.slice();
    await p.keyboard.type(w.slice(1), { delay: 10 });
    const c = await snap(p);
    const grew = [...w].every((_, i) => c.heights[col + i] === before[col + i] + 1) && c.heights.reduce((x, y) => x + y, 0) === before.reduce((x, y) => x + y, 0) + w.length;
    chk(c.locked === 1 && c.score === pts(w, 1) && c.combo === 1 && grew && (!c.block || c.block.text !== w), `${label}: its last letter drops it, each letter to the bottom of its column, for ${pts(w, 1)} points`, JSON.stringify({ locked: c.locked, score: c.score, before, after: c.heights, col }));
    const s1 = await until(p, (x) => !!x.block, 5000);
    const bad = "zqxjv".split("").find((ch) => ch !== s1.block.text[0]);
    await p.keyboard.type(bad);
    const s2 = await snap(p);
    chk(s2.wrong === s1.wrong + 1 && s2.buffer === "" && s2.score === s1.score && s2.combo === 0 && s2.bad && !s2.block.aimed, `${label}: a wrong key (${bad}) is counted, not typed, scores nothing and breaks the combo`, JSON.stringify({ wrong: s2.wrong, buffer: s2.buffer, combo: s2.combo }));
    await p.keyboard.type(s2.block.text[0]);
    await p.keyboard.press("Enter");
    const s3 = await snap(p);
    chk(s3.buffer === "" && s3.block && !s3.block.aimed && s3.block.typed === 0, `${label}: Enter lets go, and the block slides again`, JSON.stringify(s3.block));
    /* A row: aim at the low columns until one clears. */
    let words = 0;
    while (words < 14) {
      const s = await snap(p);
      if (s.rows >= 1 || s.state !== "play") break;
      const dropped = await dropAimed(p);
      if (!dropped) break;
      words++;
    }
    await p.waitForTimeout(60);
    const r = await snap(p);
    chk(r.rows >= 1 && r.score >= R.ROW_POINTS + r.locked * 20, `${label}: words aimed at the low columns fill a row, and it clears for ${R.ROW_POINTS} points`, JSON.stringify({ rows: r.rows, words, score: r.score, heights: r.heights }));
    /* A word let go lands as blanks, for nothing. */
    const l0 = await until(p, (x) => !!x.block && !x.block.typed, 5000);
    const t = await until(p, (x) => x.landed > l0.landed, 20000);
    chk(!!t && t.score === l0.score && t.blanks >= l0.blanks + [...l0.block.text].length - 0 && t.combo === 0, `${label}: a word left to land scores nothing and lands as blanks`, JSON.stringify(t && { landed: t.landed, blanks: t.blanks, score: t.score }));
    await p.waitForTimeout(120);
    const said = await p.evaluate(() => window.__gtLive.slice());
    chk(said.some((x) => /dropped\./.test(x)) && said.some((x) => /row(s)? cleared/.test(x)) && said.some((x) => /landed untyped/.test(x)) && said.some((x) => /^[a-z]+$/.test(x)), `${label}: the live region says each word, each drop, a row cleared and a word that landed`, JSON.stringify(said.slice(-5)));
  }
  chk(errors.length === 0, `${label}: no console errors`, errors.join(" | "));
  await ctx.close();
}

console.log("\n## 6. Classic: the well fills");
{
  const { ctx, p, errors } = await game("classic", { rate: 12 });
  /* Ten right keys first, so the round is kept. */
  await dropAimed(p); await dropAimed(p); await dropAimed(p); await dropAimed(p);
  const ended = await waitState(p, "end", 60000);
  await p.waitForTimeout(250);
  const e = await p.evaluate(() => ({
    end: !document.getElementById("gx-end").hidden, title: document.getElementById("gx-end-title").textContent,
    stats: [...document.querySelectorAll("#gx-end-stats dt")].map((d) => d.textContent), focus: document.activeElement && document.activeElement.id,
    said: window.__gtLive.slice(),
  }));
  chk(ended && e.end && /The well is full|New personal best/.test(e.title) && e.focus === "gx-again", "left alone, the well fills and Classic ends on the end screen", JSON.stringify({ ended, title: e.title, focus: e.focus }));
  chk(["Accuracy", "Speed", "Rows cleared", "Words dropped", "Landed untyped", "Longest combo"].every((k) => e.stats.includes(k)), "the results show accuracy, speed, rows cleared, words dropped, words that landed untyped and the longest combo", e.stats.join());
  chk(e.said.some((t) => /^(The well is full|New personal best)\./.test(t)), "the live region says the round is over", JSON.stringify(e.said.slice(-2)));
  const prof = await profile(p);
  chk(((prof.gameStats.byMode || {})["tetris-classic"] || {}).rounds === 1, "the round is kept under tetris-classic", JSON.stringify(prof.gameStats.byMode));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 7. Sprint: two minutes, and a new best");
{
  const { ctx, p, errors } = await game("sprint", { clock: true, extra: { gameStats: { rounds: 1, totalCaught: 0, byMode: { "tetris-sprint": { highScore: 20, rounds: 1, bestStreak: 1 } } } } });
  await p.clock.runFor(800);
  let typed = 0;
  for (let i = 0; i < 8 && typed < 14; i++) {
    const s = await snap(p);
    if (s.block) { const t = s.block.text.slice(s.buffer.length); await p.keyboard.type(t); typed += t.length; }
    await p.clock.runFor(700);
  }
  const s1 = await snap(p);
  chk(s1.state === "play" && s1.locked >= 3, "the round plays under the gate's clock", JSON.stringify({ state: s1.state, locked: s1.locked, ms: s1.gameMs }));
  for (let ms = s1.gameMs; ms < 118000; ms += 4000) await p.clock.runFor(Math.min(4000, 118500 - ms));
  const s2 = await snap(p);
  chk(s2.state === "play" && s2.gameMs < R.SPRINT_MS, "two seconds before two minutes, Sprint is still on (a full well only empties)", JSON.stringify({ state: s2.state, ms: Math.round(s2.gameMs), emptied: s2.emptied }));
  await p.clock.runFor(3000);
  await p.waitForTimeout(50);
  const st = await stateOf(p);
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, best: document.getElementById("gx-end-best").textContent, score: document.getElementById("gx-end-score").textContent.trim() }));
  chk(st === "end" && /New personal best/.test(e.title) && e.best === "Your last best was 20.", "at two minutes Sprint ends, and the end screen shows the new personal best", JSON.stringify({ st, ...e }));
  const prof = await profile(p);
  const m = prof.gameStats.byMode["tetris-sprint"] || {};
  chk(m.highScore > 20 && m.rounds === 2 && e.score.startsWith(m.highScore.toLocaleString("en-US")), "the new best is kept under tetris-sprint", JSON.stringify(m));
  const back = await p.goto(B + URL_ + "?mode=sprint", { waitUntil: "load" }).then(() => p.evaluate(() => document.querySelector('[data-gx-mode="sprint"] [data-gx-best]').textContent));
  chk(back.replace(/\s+/g, " ").includes(m.highScore.toLocaleString("en-US")), "the Sprint tab shows the best after a reload", back);
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 8. Reduced motion");
{
  const { ctx, p, errors } = await game("sprint", { reduced: true, rate: 2 });
  const shown = [];
  for (let i = 0; i < 12; i++) { const s = await snap(p); if (s.block) shown.push(s.block.shown); await p.waitForTimeout(80); }
  const w = await dropAimed(p);
  const h = await p.evaluate(() => ({ reduced: document.getElementById("gx").hasAttribute("data-reduced"), moving: document.querySelectorAll(".gx-tet__cell.is-new").length }));
  const s = await snap(p);
  chk(h.reduced && shown.length >= 6 && shown.every((y) => Number.isInteger(y)), "the block steps a whole row at a time", JSON.stringify(shown));
  chk(!!w && s.locked >= 1 && h.moving === 0, "a word dropped lands at once, with no cell drawn moving in", JSON.stringify({ w, locked: s.locked, moving: h.moving }));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 9. The word filter");
{
  const missedWords = { shit: { n: 99 }, fuck: { n: 98 } };
  for (const w of ["garden", "river", "letter", "number", "school", "people", "answer", "water", "house", "light"]) missedWords[w] = { n: 5 };
  const { ctx, p, errors } = await game("sprint", { rate: 6, extra: { missedWords } });
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < 16000 && (await stateOf(p)) === "play") {
    const s = await snap(p);
    if (s.block) seen.add(s.block.text);
    if (s.next) seen.add(s.next);
    if (s.block) await p.keyboard.type(s.block.text.slice(s.buffer.length), { delay: 3 }); else await p.waitForTimeout(30);
  }
  const all = [...seen];
  const bad = all.filter((w) => blocked(w));
  chk(all.length >= 15 && bad.length === 0, `every word that falls passes the word filter (${all.length} seen)`, bad.join(","));
  chk(!seen.has("shit") && !seen.has("fuck") && all.some((w) => missedWords[w]), "blocked words among the missed words never come up; clean missed words do", all.filter((w) => missedWords[w]).join(","));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();

  const es = await game("sprint", { rate: 6, extra: { settings: { language: "es-1k" } } });
  const seenEs = new Set();
  const t1 = Date.now();
  while (Date.now() - t1 < 8000 && (await stateOf(es.p)) === "play") {
    const s = await snap(es.p);
    if (s.block) { seenEs.add(s.block.text); await es.p.keyboard.type(s.block.text.slice(s.buffer.length).normalize("NFD").replace(/[̀-ͯ]/g, ""), { delay: 3 }); }
    else await es.p.waitForTimeout(30);
  }
  const line = await es.p.evaluate(() => (document.getElementById("gx-words") || {}).textContent || "");
  const list = new Set(await es.p.evaluate(async () => { const j = await (await fetch("/data/words/es-1k.json")).json(); return (Array.isArray(j) ? j : j.words).map((w) => w.normalize("NFC")); }));
  const esWords = [...seenEs];
  chk(esWords.length >= 6 && esWords.every((w) => list.has(w) && !blocked(w, "es")) && /Spanish/.test(line), `with Spanish chosen, the words are Spanish, clean, and the start screen says so (${esWords.length} seen)`, esWords.filter((w) => !list.has(w) || blocked(w, "es")).join(",") || line);
  chk(es.errors.length === 0, "no console errors in Spanish", es.errors.join(" | "));
  await es.ctx.close();
}

console.log("\n## 10. A phone");
{
  const { ctx, p, errors } = await game("classic", { view: { width: 390, height: 844 }, mobile: true, rate: 2 });
  await until(p, (s) => !!s.block, 8000);
  const s = await snap(p);
  const ui = await p.evaluate(() => {
    const pause = document.getElementById("game-pause").getBoundingClientRect();
    const cell = document.querySelector(".gx-tet__bcell");
    return { pw: Math.round(pause.width), ph: Math.round(pause.height), font: cell ? parseFloat(getComputedStyle(cell).fontSize) : 0, overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  const inside = s.well.x >= 0 && s.well.y >= 0 && s.well.x + s.well.w <= s.well.sw + 1 && s.well.y + s.well.h <= s.well.sh + 1;
  chk(ui.font >= 16 && inside, "letters at 16 px or more, and the well inside the stage", JSON.stringify({ font: ui.font, well: s.well, rows: s.ROWS, cell: s.cell }));
  chk(ui.pw >= 44 && ui.ph >= 44 && !ui.overflowX, "a 44 px Pause, and nothing sideways", JSON.stringify(ui));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();

  const k = await game("classic", { view: { width: 390, height: 844 }, mobile: true, extra: { preferences: { mobileKeyboard: true } } });
  const s0 = await until(k.p, (x) => !!x.block, 10000);
  const kb = await k.p.evaluate(() => {
    const vk = document.getElementById("tt-vkbd");
    return { on: !!vk, top: vk ? Math.round(vk.getBoundingClientRect().top) : 0, arena: Math.round(document.getElementById("gx-arena").getBoundingClientRect().bottom) };
  });
  const word = s0 ? s0.block.text : "";
  for (const ch of word) await k.p.tap(`#tt-vkbd [data-k="${ch}"]`);
  await k.p.waitForTimeout(150);
  const s2 = await snap(k.p);
  chk(kb.on && kb.arena <= kb.top + 1 && s2.locked === 1, "with the site's typing keyboard, the arena ends above it and its keys drop a word", JSON.stringify({ ...kb, word, locked: s2.locked }));
  await k.ctx.close();
}

console.log("\n## 11. The letters can be seen");
const lumOf = (rgb) => { const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lumOf(a), lumOf(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const scheme of ["light", "dark"]) {
  const { ctx, p } = await game("sprint", { scheme, rate: 3 });
  await dropAimed(p);
  await until(p, (x) => !!x.block, 5000);
  const r = await p.evaluate(() => {
    const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number).slice(0, 3);
    const one = (sel) => { const e = document.querySelector(sel); if (!e) return null; const cs = getComputedStyle(e); return { c: rgb(cs.color), b: rgb(cs.backgroundColor) }; };
    return { block: one(".gx-tet__bcell:not(.is-done)"), cell: one(".gx-tet__cell:not(.is-blank)") };
  });
  const ok = r.block && r.cell && ratio(r.block.c, r.block.b) >= 4.5 && ratio(r.cell.c, r.cell.b) >= 4.5;
  chk(ok, `${scheme}: the block's letters and the stack's keep 4.5:1 against their cells`, JSON.stringify(r && { block: r.block && +ratio(r.block.c, r.block.b).toFixed(1), cell: r.cell && +ratio(r.cell.c, r.cell.b).toFixed(1) }));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
