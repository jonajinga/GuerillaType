#!/usr/bin/env node
/* Star Shooter (release 110; games/stars.js, games/stars-rules.js): gate
   the game as it is played, in a real browser, not its markup.

     1. The rules, in Node: a big asteroid's word breaks between
        syllables near its middle, into pieces of three letters or more
        that start with different keys, keys no other asteroid on screen
        holds, and that the word filter passes; the pace builds with
        time alone; English 1k serves the game.
     2. The page: /practice/star-shooter/ is the game, in the games'
        shell, with Classic, Sprint and Survival, and no console errors;
        the games page, the site map and the guide list it.
     3. The libraries: anime.js is served from the site's own origin and
        loads; no script comes from anywhere else.
     4. Typing the word on an asteroid destroys that asteroid, and only
        it, and scores 10 points a letter; the ship turned and fired.
        A wrong key is counted, not typed, and scores nothing.
     5. A big asteroid destroyed splits into two pieces that carry its
        word, and each piece is shot down in turn.
     6. Classic: asteroids that reach the ship cost a life each; the
        third ends the round on the end screen, with the results.
     7. Sprint ends at 60 seconds of game time (Playwright's clock), and
        a better score than the last is saved, shown as a new personal
        best, and marked with fireworks served from the site.
     8. Survival: the power-ups come as special asteroids; shield takes a
        hit, slow halves the speed.
     9. Reduced motion: no turn, shot, burst or fireworks, and anime.js
        is not even asked for; the round still plays.
    10. The word filter: over a whole round, every word and every piece
        on screen passes it, a blocked word among the person's missed
        words never comes up, and neither does one in Spanish.
    11. A phone (390 by 844, touch): words at 16 px or more, at most
        three asteroids, every word's plate wholly on the stage, a 44 px
        Pause, and the site's typing keyboard plays it.
    12. The words can be seen: in Light and Dark, each plate on the
        canvas has ink at 3:1 or more from its paper.
    13. Screen readers hear the words, a hit, and the end.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-star-shooter.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { THIRD_PARTY_HOSTS } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { GUIDE_ALL, guideHrefAt } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const ORIGIN = new URL(B).origin;
const URL_ = "/practice/star-shooter/";
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);

globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const R = await mod("src/assets/js/games/stars-rules.js");
const WF = await mod("src/assets/js/engine/wordfilter.js");
const { BLOCKED_BY_LANG } = await mod("src/assets/js/engine/wordfilter-langs.js");
const G = await mod("src/assets/js/games/words.js");
const blocked = (w, lang = "en") => (lang === "en" ? WF.isBlocked(w) : WF.isBlocked(w, BLOCKED_BY_LANG[lang] || new Set()));
/* 10 points a letter, times the combo, written out again. */
const mult = (c) => (c >= 20 ? 3 : c >= 10 ? 2 : c >= 5 ? 1.5 : 1);
const pts = (w, c) => Math.round(10 * [...w].length * mult(c));

console.log("\n## 1. The rules");
{
  const words = ["important", "something", "mountain", "together", "children", "different", "question", "remember", "beautiful", "paragraph"];
  const pairs = words.map((w) => [w, R.splitWord(w)]);
  chk(pairs.every(([w, p]) => p && p.join("") === w && p.every((x) => x.length >= R.PIECE_MIN) && p[0][0] !== p[1][0]), "a long word breaks into two pieces that spell it, each of 3 letters or more, starting with different keys", JSON.stringify(pairs));
  chk(R.splitWord("window") === null && R.splitWord("cat") === null, "a word under seven letters does not split");
  chk(JSON.stringify(R.splitWord("paperboy")) === JSON.stringify(["paper", "boy"]) && JSON.stringify(R.splitWord("remember")) === JSON.stringify(["remem", "ber"]), "the break prefers one between syllables to the exact middle", JSON.stringify([R.splitWord("paperboy"), R.splitWord("remember")]));
  const taken = R.splitWord("important", { taken: new Set(["i"]) });
  chk(taken === null, "no split when a piece would start with a key another asteroid holds", JSON.stringify(taken));
  const ok = (w) => !blocked(w);
  const all = G.cleanWords(JSON.parse(readFileSync(join(ROOT, "src/data/words/en-1k.json"), "utf8")).words || JSON.parse(readFileSync(join(ROOT, "src/data/words/en-1k.json"), "utf8")));
  const pieces = all.map((w) => R.splitWord(w, { ok })).filter(Boolean).flat();
  chk(pieces.length > 100 && pieces.every(ok), `every piece of every English 1k word passes the word filter (${pieces.length} pieces)`);
  chk(R.splitWord("abcdefg", { ok: (w) => w !== "abc" && w !== "efg" }) === null && JSON.stringify(R.splitWord("abcdefg", { ok: (w) => w !== "abc" })) === JSON.stringify(["abcd", "efg"]), "a break whose pieces the filter refuses is passed over, and with none left the asteroid does not split");
  chk(R.travelMs(0) > R.travelMs(60) && R.travelMs(1000) === R.travelMs(2000) && R.gapMs(0) > R.gapMs(60) && R.gapMs(1000) === 1000, "asteroids come more often and move faster with time, to a floor", `${R.travelMs(0)} > ${R.travelMs(60)}; ${R.gapMs(0)} > ${R.gapMs(60)}`);
  chk(R.lengths(0)[1] < R.SPLIT_MIN && R.lengths(25)[1] >= R.SPLIT_MIN && R.maxOnScreen(390) === 3, "words are short at first and long enough to split after 20 seconds; three at once on a phone");
  chk(G.fits(G.cleanWords(JSON.parse(readFileSync(join(ROOT, "src/data/words/en-1k.json"), "utf8"))), "stars") && Array.isArray(G.WORD_NEEDS.stars), "English 1k serves Star Shooter");
}

const browser = await chromium.launch();
const snap = (p) => p.evaluate(() => (window.__ttGame ? window.__ttGame.snapshot() : null));
const stateOf = (p) => p.evaluate(() => (window.__ttGame ? window.__ttGame.state : null));
async function waitState(p, want, ms = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if ((await stateOf(p)) === want) return true; await p.waitForTimeout(40); }
  return false;
}
const until = async (p, fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await snap(p); if (s && fn(s)) return s; await p.waitForTimeout(40); } return null; };
const freshProfile = (p, extra = {}) => p.evaluate((extra) => {
  localStorage.clear();
  localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: extra.preferences || {}, settings: extra.settings || {}, sessions: [], missedWords: extra.missedWords || {}, gameStats: extra.gameStats || { rounds: 0, totalCaught: 0, byMode: {} }, achievements: [] }]));
  localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
}, extra);
const profile = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {});

async function game(mode = "classic", { view = { width: 1280, height: 800 }, mobile = false, reduced = false, scheme = "light", extra = {}, clock = false, start = true, rate = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", colorScheme: scheme });
  const p = await ctx.newPage();
  const errors = [], requests = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
  p.on("response", (r) => requests.push({ url: r.url(), status: r.status(), type: r.request().resourceType() }));
  if (clock) await p.clock.install();
  await p.goto(B + URL_, { waitUntil: "load" });
  await freshProfile(p, extra);
  const resp = await p.goto(B + URL_ + (mode === "classic" ? "" : "?mode=" + mode), { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  await p.evaluate(() => { window.__gtLive = []; const l = document.getElementById("gx-live"); /* Line by line: two lines said together are written one after the other. */ new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) if (n.textContent.trim()) window.__gtLive.push(n.textContent); }).observe(l, { childList: true, characterData: true, subtree: true }); });
  if (start) {
    await p.evaluate((r) => { window.__ttGameRate = r; }, rate);
    if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
    if (clock) { await p.clock.runFor(2500); }
    else await waitState(p, "play");
  }
  return { ctx, p, errors, requests, resp };
}
/* The asteroid nearest the ship, and the rest of what to type for it. */
const nextOf = (s) => {
  if (s.target) { const r = s.rocks.find((x) => x.text === s.target); return r ? r.text.slice(s.buffer.length) : ""; }
  const r = s.rocks.filter((x) => !x.power).sort((a, b) => b.p - a.p)[0];
  return r ? r.text : "";
};

console.log("\n## 2. The page");
{
  const { ctx, p, errors, resp } = await game("classic", { start: false });
  const d = await p.evaluate(() => ({
    title: document.title, slug: document.body.dataset.page, game: window.__ttGame.id,
    modes: [...document.querySelectorAll("[data-gx-mode]")].map((b) => b.dataset.gxMode),
    howto: (document.querySelector('#gx-start .info-btn[href^="/guide/"]') || document.body).getAttribute("href"),
  }));
  chk(resp.status() === 200 && /Star Shooter/.test(d.title) && d.slug === "practice-star-shooter" && d.game === "stars", `${URL_} is Star Shooter, in the games' shell`, JSON.stringify(d));
  chk(d.modes.join() === "classic,sprint,survival" && d.howto === await guideHrefAt("star-shooter", B), "three modes, Classic, Sprint and Survival, and How to play in the guide", JSON.stringify(d));
  await p.goto(B + "/games/", { waitUntil: "load" });
  const g = await p.evaluate(() => ({ card: !!document.querySelector('.game-item[data-game-id="stars"] a[href="/practice/star-shooter/"]'), rows: [...document.querySelectorAll('.game-item[data-game-id="stars"] .game-mode')].map((a) => a.getAttribute("href")) }));
  chk(g.card && g.rows.join() === "/practice/star-shooter/,/practice/star-shooter/?mode=sprint,/practice/star-shooter/?mode=survival", "the games page lists it, a row for each mode", JSON.stringify(g));
  await p.goto(B + GUIDE_ALL, { waitUntil: "load" });
  const gd = await p.evaluate(() => { const article = (id) => { const h = document.getElementById(id); let t = "", n = h && h.nextElementSibling; while (n && n.tagName !== h.tagName) { t += " " + n.textContent; n = n.nextElementSibling; } return { h: !!h, text: t }; }; return article("star-shooter"); });
  chk(gd.h && gd.text.length > 200 && /shield/.test(gd.text) && /splits/.test(gd.text), "the guide explains it", JSON.stringify({ h: gd.h, n: gd.text.length }));
  /* The menus hold at most 49 links (check-menu-coverage.mjs), so Star
     Shooter, like Punctuation Storm, is reached through All games; the
     site map lists every game. */
  const html = await (await fetch(B + "/sitemap/")).text().catch(() => "");
  chk(/href="?\/practice\/star-shooter\/"?[ >]/.test(html), "the site map links it");
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 3, 4. The libraries; typing a word");
{
  const { ctx, p, errors, requests } = await game("classic");
  const s0 = await until(p, (s) => s.rocks.length >= 2 && s.anime, 15000);
  chk(!!s0, "two asteroids are on screen, and anime.js has loaded", JSON.stringify(s0 && { rocks: s0.rocks.length, anime: s0.anime }));
  const anime = requests.filter((r) => /\/assets\/vendor\/animejs-[\d.]+\/anime\.js/.test(r.url));
  chk(anime.length >= 1 && anime.every((r) => r.url.startsWith(ORIGIN + "/") && r.status === 200), "anime.js comes from the site's own origin", JSON.stringify(anime));
  const foreign = requests.filter((r) => ["script", "stylesheet", "fetch", "xhr"].includes(r.type) && !r.url.startsWith(ORIGIN + "/") && !THIRD_PARTY_HOSTS.has(new URL(r.url).hostname) && !r.url.startsWith("data:"));
  chk(foreign.length === 0, "no script or data from another server", JSON.stringify(foreign.map((r) => r.url)));
  if (s0) {
    const r0 = s0.rocks.slice().sort((a, b) => b.p - a.p)[0];
    const others = s0.rocks.filter((r) => r.text !== r0.text).map((r) => r.text);
    await p.keyboard.type(r0.text[0]);
    const s1 = await snap(p);
    chk(s1.target === r0.text && s1.buffer === r0.text[0], `the first letter, ${r0.text[0]}, picks ${r0.text}`, JSON.stringify({ target: s1.target, buffer: s1.buffer }));
    await p.keyboard.type(r0.text.slice(1), { delay: 15 });
    await p.waitForTimeout(80);
    const s2 = await snap(p);
    chk(s2.destroyed === 1 && s2.score === pts(r0.text, 1) && s2.combo === 1 && !s2.rocks.some((r) => r.text === r0.text) && s2.buffer === "", `typing ${r0.text} destroys it and scores ${pts(r0.text, 1)}`, JSON.stringify({ destroyed: s2.destroyed, score: s2.score, combo: s2.combo, buffer: s2.buffer }));
    chk(others.every((t) => s2.rocks.some((r) => r.text === t)), "the other asteroids stay", JSON.stringify(s2.rocks.map((r) => r.text)));
    chk(s2.fx.turns >= 1 && s2.fx.shots === r0.text.length && s2.fx.bursts >= 1, "the ship turned, fired once a right key, and the asteroid burst", JSON.stringify(s2.fx));
    const keys = new Set(s2.rocks.map((r) => r.text[0]));
    const bad = "zqxjkvwy".split("").find((c) => !keys.has(c)) || "z";
    const w0 = s2.wrong;
    await p.keyboard.type(bad);
    const s3 = await snap(p);
    chk(s3.wrong === w0 + 1 && s3.buffer === "" && s3.score === s2.score && s3.combo === 0 && s3.bad, `a wrong key (${bad}) is counted, not typed, scores nothing and breaks the combo`, JSON.stringify({ wrong: s3.wrong, buffer: s3.buffer, score: s3.score, combo: s3.combo }));
    const r1 = s3.rocks[0];
    if (r1) {
      await p.keyboard.type(r1.text.slice(0, 2));
      const wrongNext = "zqxj".split("").find((c) => c !== r1.text[2]) || "z";
      await p.keyboard.type(wrongNext);
      const s4 = await snap(p);
      chk(s4.buffer === r1.text.slice(0, 2) && s4.wrong === s3.wrong + 1 && s4.target === r1.text, "a wrong key mid-word keeps the target and what was typed", JSON.stringify({ buffer: s4.buffer, target: s4.target }));
      await p.keyboard.press("Enter");
      const s5 = await snap(p);
      chk(s5.buffer === "" && s5.target === null, "Enter lets go of the asteroid", JSON.stringify({ buffer: s5.buffer, target: s5.target }));
    }
  }
  chk(errors.length === 0, "no console errors in play", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 5. A big asteroid splits");
{
  const { ctx, p, errors } = await game("sprint", { rate: 3 });
  let split = null;
  const t0 = Date.now();
  while (!split && Date.now() - t0 < 30000 && (await stateOf(p)) === "play") {
    const s = await snap(p);
    const big = s.rocks.find((r) => r.big && !s.target);
    if (!big) {
      /* Keep the sky clear while the words grow. */
      const t = nextOf(s);
      if (t && !s.rocks.find((r) => r.text === (s.target || t)).big) await p.keyboard.type(t, { delay: 5 });
      else await p.waitForTimeout(60);
      continue;
    }
    const before = s.splits;
    await p.keyboard.type(big.text, { delay: 5 });
    await p.waitForTimeout(40);
    const a = await snap(p);
    if (a.splits > before) {
      const pieces = a.rocks.filter((r) => r.piece);
      split = { word: big.text, pieces: pieces.map((r) => r.text), fresh: pieces.map((r) => r.p), d: a.destroyed };
      /* Shoot each piece down. */
      for (const piece of pieces) await p.keyboard.type(piece.text, { delay: 5 });
      await p.waitForTimeout(60);
      const b = await snap(p);
      split.after = b.destroyed - a.destroyed;
      split.left = b.rocks.filter((r) => r.piece).map((r) => r.text);
    }
  }
  chk(!!split && split.pieces.length === 2 && split.pieces.join("") === split.word, "a big asteroid destroyed splits into two pieces that carry its word", JSON.stringify(split));
  chk(!!split && split.after === 2 && split.left.length === 0, "each piece is shot down in turn", JSON.stringify(split));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 6. Classic: losing every life");
{
  const { ctx, p, errors } = await game("classic", { rate: 6 });
  const ended = await waitState(p, "end", 40000);
  await p.waitForTimeout(250);
  const e = await p.evaluate(() => ({
    end: !document.getElementById("gx-end").hidden, title: document.getElementById("gx-end-title").textContent,
    stats: [...document.querySelectorAll("#gx-end-stats dt")].map((d) => d.textContent), focus: document.activeElement && document.activeElement.id,
    said: window.__gtLive.slice(),
  }));
  chk(ended && e.end && e.title === "Your ship is down" && e.focus === "gx-again", "three asteroids that reach the ship end Classic on the end screen", JSON.stringify({ ended, title: e.title, focus: e.focus }));
  chk(["Accuracy", "Speed", "Destroyed", "Hits taken", "Longest combo"].every((k) => e.stats.includes(k)), "the results show accuracy, speed, asteroids destroyed, hits taken and the longest combo", e.stats.join());
  console.log("\n## 13. Screen readers");
  const hits = e.said.filter((t) => /hit your ship\. \d (life|lives) left\./.test(t));
  chk(hits.length === 2 && e.said.some((t) => /^Your ship is down\./.test(t)) && e.said.filter((t) => /^[a-z]+$/.test(t)).length >= 3, "the live region says each new word, each hit with the lives left, and the end", JSON.stringify(e.said.slice(-6)));
  const prof = await profile(p);
  chk(!(prof.gameStats.byMode || {})["stars-classic"], "a round with no keys typed is not kept");
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 7. Sprint: 60 seconds, and a new best");
{
  const { ctx, p, errors, requests } = await game("sprint", { clock: true, extra: { gameStats: { rounds: 1, totalCaught: 2, byMode: { "stars-sprint": { highScore: 20, rounds: 1, bestStreak: 1 } } } } });
  await p.clock.runFor(1500);
  const s0 = await snap(p);
  chk(s0.state === "play" && s0.rocks.length >= 1, "the round plays under the gate's clock", JSON.stringify({ state: s0.state, rocks: s0.rocks.length, ms: s0.gameMs }));
  let typed = 0;
  for (let i = 0; i < 6 && typed < 14; i++) {
    const s = await snap(p);
    const t = nextOf(s);
    if (t) { await p.keyboard.type(t); typed += t.length; }
    await p.clock.runFor(1200);
  }
  const s1 = await snap(p);
  await p.clock.runFor(59000 - s1.gameMs);
  const s2 = await snap(p);
  chk(s2.state === "play" && s2.gameMs < 60000, "a second before the minute, Sprint is still on", JSON.stringify({ state: s2.state, ms: Math.round(s2.gameMs) }));
  await p.clock.runFor(1500);
  await p.waitForTimeout(50);
  const st = await stateOf(p);
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, best: document.getElementById("gx-end-best").textContent, score: document.getElementById("gx-end-score").textContent.trim() }));
  chk(st === "end" && /New personal best/.test(e.title) && /^Your last best was 20\.(?: (?:No service points[^.]*|\+[\d,]+ service points?, [\d,]+ this week)\.)?$/.test(e.best), "at 60 seconds Sprint ends, and the end screen shows the new personal best", JSON.stringify({ st, ...e }));
  const prof = await profile(p);
  const m = prof.gameStats.byMode["stars-sprint"] || {};
  chk(m.highScore === s2.score && m.highScore > 20 && m.rounds === 2 && e.score.startsWith(m.highScore.toLocaleString("en-US")), "the new best is saved under stars-sprint", JSON.stringify(m));
  await p.clock.runFor(500);
  await p.waitForTimeout(200);
  const fw = await p.evaluate(() => { const b = document.querySelector(".gx-fireworks"); return { box: !!b, canvas: !!(b && b.querySelector("canvas")), hidden: b && b.getAttribute("aria-hidden"), pe: b && getComputedStyle(b).pointerEvents }; });
  const fwReq = requests.filter((r) => /\/assets\/vendor\/fireworks-[\d.]+\/fireworks\.js/.test(r.url));
  chk(fw.box && fw.canvas && fw.hidden === "true" && fw.pe === "none", "fireworks mark it, hidden from screen readers and from clicks", JSON.stringify(fw));
  chk(fwReq.length === 1 && fwReq[0].url.startsWith(ORIGIN + "/") && fwReq[0].status === 200, "fireworks-js comes from the site's own origin", JSON.stringify(fwReq));
  await p.clock.runFor(6000);
  await p.waitForTimeout(100);
  chk(!(await p.evaluate(() => !!document.querySelector(".gx-fireworks"))), "and they go after a few seconds");
  const back = await p.goto(B + URL_ + "?mode=sprint", { waitUntil: "load" }).then(() => p.evaluate(() => document.querySelector('[data-gx-mode="sprint"] [data-gx-best]').textContent));
  chk(back.replace(/\s+/g, " ").includes(m.highScore.toLocaleString("en-US")), "the Sprint tab shows the best after a reload", back);
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 8. Survival: the power-ups");
{
  const { ctx, p, errors } = await game("survival", { rate: 2 });
  const seen = { shield: false, shieldHit: null, slow: false, slowRatio: null, powers: [] };
  const t0 = Date.now();
  while (Date.now() - t0 < 60000 && (await stateOf(p)) === "play" && !(seen.shieldHit !== null && seen.slowRatio !== null)) {
    const s = await snap(p);
    const pw = s.rocks.find((r) => r.power);
    if (pw && !s.target) {
      seen.powers.push(pw.text);
      await p.keyboard.type(pw.text, { delay: 5 });
      const a = await snap(p);
      if (pw.power === "slow" && a.slowMs > 0) {
        seen.slow = true;
        /* The same asteroid, over game time: half its own speed. The one
           furthest from the ground, so it is still in the air half a
           second later (the first could land, or be the next target). */
        /* Typing the power-up can leave the sky empty: wait, while the
           slow lasts, for the next asteroid, and time that one (the
           check gave up on an empty sky; November 28, 2026). */
        let a2 = a, r = null;
        for (let k = 0; k < 40 && !r && a2.slowMs > 1500; k++) {
          r = a2.rocks.filter((x) => !x.power).sort((x, y) => x.p - y.p)[0] || null;
          if (!r) { await p.waitForTimeout(100); a2 = await snap(p); }
        }
        if (r) {
          const a = a2;
          await p.waitForTimeout(500);
          const b = await snap(p);
          const r2 = b.rocks.find((x) => x.text === r.text);
          if (r2 && b.slowMs > 0) seen.slowRatio = +((r2.p - r.p) / (b.gameMs - a.gameMs) / r.rate).toFixed(2);
        }
      }
      if (pw.power === "shield" && a.shield) {
        seen.shield = true;
        /* Let the next asteroid in: the shield takes it, and no life goes. */
        const hit = await until(p, (x) => !x.shield || x.state !== "play", 30000);
        seen.shieldHit = !!hit && hit.lives === a.lives && hit.missed === a.missed;
      }
      continue;
    }
    const t = nextOf(s);
    if (t) await p.keyboard.type(t, { delay: 5 }); else await p.waitForTimeout(50);
  }
  chk(seen.powers[0] === "shield" && seen.shield && seen.shieldHit === true, "shield comes first, as an asteroid, and takes the next hit with no life lost", JSON.stringify(seen));
  chk(seen.slow && seen.slowRatio >= 0.4 && seen.slowRatio <= 0.6, "slow comes next, and moves the asteroids at half speed", JSON.stringify(seen));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 9. Reduced motion");
{
  const { ctx, p, errors, requests } = await game("classic", { reduced: true, extra: { gameStats: { rounds: 1, totalCaught: 1, byMode: { "stars-classic": { highScore: 1, rounds: 1 } } } } });
  const s0 = await until(p, (s) => s.rocks.length >= 1, 10000);
  let typed = 0;
  for (let i = 0; i < 8 && typed < 12; i++) {
    const s = await until(p, (x) => x.rocks.length >= 1, 8000);
    const t = s && nextOf(s);
    if (t) { await p.keyboard.type(t, { delay: 10 }); typed += t.length; }
  }
  const s1 = await snap(p);
  const h = await p.evaluate(() => ({ reduced: document.getElementById("gx").hasAttribute("data-reduced") }));
  chk(!!s0 && h.reduced && s1.destroyed >= 2 && s1.fx.turns === 0 && s1.fx.shots === 0 && s1.fx.bursts === 0 && s1.fx.live === 0, "asteroids are shot down with no turn, shot or burst drawn", JSON.stringify({ destroyed: s1.destroyed, fx: s1.fx }));
  chk(!requests.some((r) => /animejs/.test(r.url)) && !s1.anime, "anime.js is not even asked for");
  await p.keyboard.press("Escape");
  await waitState(p, "pause");
  await p.click("#gx-quit");
  await waitState(p, "end");
  await p.waitForTimeout(500);
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, fw: !!document.querySelector(".gx-fireworks") }));
  chk(/New personal best/.test(e.title) && !e.fw && !requests.some((r) => /fireworks/.test(r.url)), "a new personal best is shown with no fireworks", JSON.stringify(e));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 10. The word filter");
{
  const missedWords = { shit: { n: 99 }, fuck: { n: 98 } };
  for (const w of ["garden", "mountain", "together", "river", "letter", "picture", "number", "school", "people", "answer"]) missedWords[w] = { n: 5 };
  const { ctx, p, errors } = await game("sprint", { rate: 4, extra: { missedWords } });
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < 16000 && (await stateOf(p)) === "play") {
    const s = await snap(p);
    /* The round can end between reading its state and its snapshot. */
    if (!s || !Array.isArray(s.rocks)) break;
    for (const r of s.rocks) seen.add(r.text);
    const t = nextOf(s);
    if (t) await p.keyboard.type(t, { delay: 3 }); else await p.waitForTimeout(40);
  }
  const all = [...seen];
  const bad = all.filter((w) => blocked(w));
  chk(all.length >= 15 && bad.length === 0, `every word and piece on screen passes the word filter (${all.length} seen)`, bad.join(","));
  chk(!seen.has("shit") && !seen.has("fuck") && all.some((w) => Object.keys(missedWords).includes(w)), "blocked words among the missed words never come up; clean missed words do", all.filter((w) => missedWords[w]).join(","));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();

  const es = await game("sprint", { rate: 4, extra: { settings: { language: "es-1k" } } });
  const seenEs = new Set();
  const t1 = Date.now();
  while (Date.now() - t1 < 8000 && (await stateOf(es.p)) === "play") {
    const s = await snap(es.p);
    for (const r of s.rocks) seenEs.add(r.text);
    const t = nextOf(s);
    if (t) await es.p.keyboard.type(t.normalize("NFD").replace(/[̀-ͯ]/g, ""), { delay: 3 }); else await es.p.waitForTimeout(40);
  }
  const line = await es.p.evaluate(() => (document.getElementById("gx-words") || {}).textContent || "");
  const esWords = [...seenEs];
  /* Clean in Spanish: its own set and the short English one, as the
     word filter has it (an everyday Spanish word blocked only in English,
     such as "negro", black, stays). */
  const esBad = esWords.filter((w) => blocked(w, "es"));
  chk(esWords.length >= 6 && esBad.length === 0 && /Spanish/.test(line), `with Spanish chosen, the words are Spanish, clean, and the start screen says so (${esWords.length} seen)`, esBad.join(",") || line);
  await es.p.keyboard.press("Escape");
  chk(es.errors.length === 0, "no console errors in Spanish", es.errors.join(" | "));
  await es.ctx.close();
}

console.log("\n## 11. A phone");
{
  const { ctx, p, errors } = await game("classic", { view: { width: 390, height: 844 }, mobile: true, rate: 3 });
  let most = 0, offStage = [], minFont = 99;
  const t0 = Date.now();
  while (Date.now() - t0 < 5000 && (await stateOf(p)) === "play") {
    const s = await snap(p);
    most = Math.max(most, s.rocks.length);
    minFont = Math.min(minFont, s.fontPx);
    for (const r of s.rocks) { const l = r.label; if (l.x < 0 || l.y < 0 || l.x + l.w > s.width || l.y + l.h > s.height) offStage.push(r.text); }
    await p.waitForTimeout(100);
  }
  const ui = await p.evaluate(() => {
    const pause = document.getElementById("game-pause").getBoundingClientRect();
    const st = document.getElementById("gx-stage").getBoundingClientRect();
    const cv = document.querySelector("#gx-stage canvas");
    return { pw: Math.round(pause.width), ph: Math.round(pause.height), stageW: Math.round(st.width), canvasW: cv ? Math.round(cv.getBoundingClientRect().width) : 0, overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  chk(minFont >= 16 && most >= 1 && most <= 3, "words at 16 px or more, and at most three asteroids at once", JSON.stringify({ minFont, most }));
  chk(offStage.length === 0, "every word's plate is wholly on the stage", offStage.join(","));
  chk(ui.pw >= 44 && ui.ph >= 44 && ui.canvasW === ui.stageW && !ui.overflowX, "a 44 px Pause, the sky the stage's width, nothing sideways", JSON.stringify(ui));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();

  const k = await game("classic", { view: { width: 390, height: 844 }, mobile: true, extra: { preferences: { mobileKeyboard: true } } });
  const s = await until(k.p, (x) => x.rocks.length >= 1, 10000);
  const kb = await k.p.evaluate(() => {
    const vk = document.getElementById("tt-vkbd");
    return { on: !!vk, top: vk ? Math.round(vk.getBoundingClientRect().top) : 0, arena: Math.round(document.getElementById("gx-arena").getBoundingClientRect().bottom) };
  });
  const word = s ? nextOf(s) : "";
  for (const ch of word) await k.p.tap(`#tt-vkbd [data-k="${ch}"]`);
  await k.p.waitForTimeout(150);
  const s2 = await snap(k.p);
  chk(kb.on && kb.arena <= kb.top + 1 && s2.destroyed === 1, "with the site's typing keyboard, the arena ends above it and its keys shoot", JSON.stringify({ ...kb, word, destroyed: s2.destroyed }));
  await k.ctx.close();
}

console.log("\n## 12. The words can be seen");
const lumOf = (rgb) => { const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lumOf(a), lumOf(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const scheme of ["light", "dark"]) {
  const { ctx, p } = await game("classic", { scheme, rate: 2 });
  const s = await until(p, (x) => x.rocks.length >= 2, 15000);
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await p.waitForTimeout(100);
  const s1 = await snap(p);
  const stage = await p.evaluate(() => { const r = document.getElementById("gx-stage").getBoundingClientRect(); return { x: r.left, y: r.top }; });
  let inked = 0;
  const notes = [];
  for (const r of (s1 || s).rocks.slice(0, 2)) {
    const l = r.label;
    const buf = await p.screenshot({ clip: { x: stage.x + l.x + 2, y: stage.y + l.y + 2, width: Math.max(4, l.w - 4), height: Math.max(4, l.h - 4) } });
    const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
    /* The plate's paper is its most common color; ink is what stands 3:1 off it. */
    const counts = new Map();
    for (let k = 0; k < data.length; k += info.channels) { const key = `${data[k]},${data[k + 1]},${data[k + 2]}`; counts.set(key, (counts.get(key) || 0) + 1); }
    const paper = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0].split(",").map(Number);
    let n = 0;
    for (let k = 0; k < data.length; k += info.channels) if (ratio([data[k], data[k + 1], data[k + 2]], paper) >= 3) n++;
    notes.push({ t: r.text, n, paper });
    if (n >= 15) inked++;
  }
  chk(inked >= 2, `${scheme}: each word's plate holds ink at 3:1 or more`, JSON.stringify(notes));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
