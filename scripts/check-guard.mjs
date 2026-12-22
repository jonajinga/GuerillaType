#!/usr/bin/env node
/* Guard, a mode of Catch the Word (games/catch.js, games/catch-rules.js),
   and what it brought with it. Until December 22, 2026 it was a game with
   a page of its own, Skyline Guard (release 127), and this gate was
   check-skyline-guard.mjs. Played in a real browser, not read in markup.

     1. The rules, in Node, against the figures Skyline Guard was played
        with, written out again: six places, 8 words in the first wave and
        two more in each, the same falls, gaps, lengths and rebuilding. So
        a best from there and a best from here are the same feat.
     2. What was carried over, each with its own check: the old address,
        with and without its last slash; bests, in both lengths; the
        boards; the six achievements; and missions.
     3. The old page is linked from nowhere, and the guide tells of Guard.
     4. Typing a word catches that word, and only it, and scores 10 points
        a letter; a wrong key is counted, not typed; Enter lets go.
     5. A word that lands knocks down the tower under it. In Endless the
        sixth ends the round; the third wave cleared brings one back.
     6. 2 minutes: a tower rises after 10 seconds, the round ends at two
        minutes, and a new best is kept under the key it always had.
     7. Reduced motion: the words move in steps, and nothing is animated.
     8. The word filter, in English and in Spanish.
     9. A phone and a computer: words at 16 px or more and wholly on the
        stage, all six towers in view, at most three or five words.
    10. Each word is readable against its own paper in Light and Dark,
        one whose tower is down too.

   Run against both builds (release-check lists it in BOTH_BUILDS).
   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-guard.mjs */
import { chromium, THIRD_PARTY_HOSTS } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync } from "node:fs";
import { GUIDE_ALL, guideHrefAt } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const URL_ = "/practice/game/";
const OLD = "/practice/skyline-guard";
const SHOTS = process.env.SHOTS || "";
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);

globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const R = await mod("src/assets/js/games/catch-rules.js");
const WF = await mod("src/assets/js/engine/wordfilter.js");
const { BLOCKED_BY_LANG } = await mod("src/assets/js/engine/wordfilter-langs.js");
const G = await mod("src/assets/js/games/words.js");
const BO = await mod("src/assets/js/games/game-boards.js");
const ACH = await mod("src/assets/js/engine/achievements.js");
const MI = await mod("src/assets/js/engine/missions.js");
const blocked = (w, lang = "en") => (lang === "en" ? WF.isBlocked(w) : WF.isBlocked(w, BLOCKED_BY_LANG[lang] || new Set()));
/* 10 points a letter, times the combo, written out again. */
const mult = (c) => (c >= 20 ? 3 : c >= 10 ? 2 : c >= 5 ? 1.5 : 1);
const pts = (w, c) => Math.round(10 * [...w].length * mult(c));

console.log("\n## 1. The rules Skyline Guard was played with");
{
  const upTo = (f) => Array.from({ length: 12 }, (_, i) => f(i + 1)).join();
  chk(R.TOWERS === 6 && R.GUARD_MS === 120000 && R.REBUILD_MS === 10000 && R.BONUS_EVERY === 3 && R.WAVE_REST_MS === 2000, "six towers, two minutes, ten seconds to rise, a tower back every third wave, two seconds between waves");
  chk(upTo(R.waveSize) === "8,10,12,14,16,18,20,22,24,26,28,30", "the first wave is 8 words, and each brings two more", upTo(R.waveSize));
  chk(upTo(R.waveFallMs) === "12000,11100,10200,9300,8400,7500,6600,5700,5000,5000,5000,5000", "the falls are the same, wave by wave", upTo(R.waveFallMs));
  chk(upTo(R.waveGapMs) === "2200,2050,1900,1750,1600,1450,1300,1150,1000,850,700,700", "the gaps are the same, wave by wave", upTo(R.waveGapMs));
  chk(upTo((n) => R.waveLengths(n).join("-")) === "3-5,3-5,3-6,3-6,4-7,4-7,4-8,4-8,5-9,5-9,5-9,5-9", "the words are as long, wave by wave");
  chk(R.guardMost(390) === 3 && R.guardMost(800) === 4 && R.guardMost(1440) === 5, "as many fall at once: three on a phone, five on a computer");
  const standing = [false, true, true, false, true, true];
  const picks = Array.from({ length: 40 }, () => R.pickTower(standing, [1, 1, 2]));
  chk(picks.every((c) => standing[c]) && !picks.includes(1) && R.pickTower(Array(6).fill(false), []) >= 0, "a new word falls on a standing tower, and the one least aimed at", JSON.stringify([...new Set(picks)]));
  const xs = Array.from({ length: 6 }, (_, i) => R.towerX(i));
  chk(xs.every((x, i) => x > 0 && x < 1 && (!i || Math.abs(x - xs[i - 1] - 1 / 6) < 1e-9)), "the six stand evenly along the ground");
}

console.log("\n## 2. What was carried over, in the data");
{
  const lines = readFileSync(join(ROOT, "src/_redirects"), "utf8").split("\n").map((l) => l.trim().split(/\s+/));
  for (const from of [OLD, OLD + "/"]) {
    const l = lines.filter((x) => x[0] === from);
    chk(l.length === 1 && l[0][1] === URL_ + "?mode=guard" && l[0][2] === "301", `${from} leads for good to Catch the Word's Guard`, JSON.stringify(l));
  }
  const bs = ["skyline-classic", "skyline-sprint"].map((id) => BO.gameBoard(id));
  chk(bs.every((b) => b && b.check === "bounds" && b.perKey === 31 && b.windows.join() === "week,all" && !b.paced && !b.closed) && bs[1].timed === 120000 && !bs[0].timed, "both boards stand under the ids they had, with the bounds they had", JSON.stringify(bs));
  chk(BO.boardOfMode("catch", "guard") === "skyline-sprint" && BO.boardOfMode("catch", "guard-endless") === "skyline-classic", "a round of Guard goes to them");
  /* The achievements, from a profile that never saw the new page. */
  const by = (o) => ({ gameStats: { rounds: 9, totalCaught: 0, byMode: o }, sessions: [] });
  const done = (id, p) => { const a = ACH.ALL_ACHIEVEMENTS.find((x) => x.id === id); return !!a && !a.retired && a.test(p) === true; };
  const old = by({ "skyline-classic": { rounds: 5, bestCount: 80, bestStreak: 30, totalCaught: 940 }, "skyline-sprint": { rounds: 4, bestCount: 60, totalCaught: 60 } });
  const short = by({ "skyline-classic": { rounds: 5, bestCount: 19, bestStreak: 29, totalCaught: 999 }, "catch-sprint": { rounds: 5, bestCount: 90, bestStreak: 90, totalCaught: 5000 } });
  const six = ["skyline-20", "skyline-80", "skyline-sprint-60", "skyline-combo-30", "skyline-total-1000", "skyline-all-modes"];
  chk(six.every((id) => done(id, old)), "what was done in Skyline Guard earns all six of its achievements", six.filter((id) => !done(id, old)).join());
  chk(six.every((id) => !done(id, short)), "and nothing done in another mode earns one", six.filter((id) => done(id, short)).join());
  const said = ACH.ALL_ACHIEVEMENTS.filter((a) => six.includes(a.id)).map((a) => `${a.desc} ${a.group}`);
  chk(said.length === 6 && said.every((t) => /Guard in Catch the Word\. Catch the Word$/.test(t)), "each names Guard in Catch the Word", said.find((t) => !/Guard in Catch/.test(t)) || "");
  /* Missions: a day's rounds of Skyline Guard are rounds of Guard. */
  chk(MI.gameField("skyline") === "g_skyline" && MI.GAMES.skyline.href === URL_ + "?mode=guard" && MI.GAMES.skyline.of === "catch" && !MI.GAME_KINDS.includes("skyline"), "a mission of Skyline Guard goes on as one of Guard, and Guard is no game of its own", JSON.stringify(MI.GAMES.skyline));
  const day = "2026-12-22", at = new Date(2026, 11, 22, 12);
  const idx = MI.indexProfile({ sessions: [], daily: { [day]: { sessions: 0, games: 4, g_skyline: 3, g_catch: 1 } } });
  const run = (task) => MI.progressOf({ id: "x", kind: "daily", from: day, to: day, tasks: [task] }, idx, at).tasks[0].count;
  const got = { guard: run({ t: "game", n: 3, game: "skyline" }), caught: run({ t: "game", n: 3, game: "catch" }), kinds: run({ t: "gameKinds", n: 2 }) };
  chk(got.guard === 3 && got.caught === 4 && got.kinds === 1, "three rounds of Guard count for a mission of Guard, for one of Catch the Word, and as one game", JSON.stringify(got));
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
  localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: extra.preferences || {}, settings: extra.settings || {}, sessions: [], missedWords: extra.missedWords || {}, gameStats: extra.gameStats || { rounds: 0, totalCaught: 0, byMode: {} }, achievements: extra.achievements || [] }]));
  localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
}, extra);
const profile = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {});

async function game(mode = "guard-endless", { view = { width: 1440, height: 900 }, mobile = false, reduced = false, scheme = "light", extra = {}, clock = false, start = true, rate = 1 } = {}) {
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", colorScheme: scheme });
  /* A stand-in for the account service's /totals/run. With accounts, a
     finished round posts its anonymous site totals there
     (engine/site-totals.js, release 158). The page catches a failed post,
     but Chromium still reports a refused connection in the console, and
     this gate starts no service. So the stand-in answers as the service
     would, and the console check stays whole. A route turns off the gate
     browser's quiet replies (scripts/lib/gate-browser.mjs), so this one
     gives the third-party hosts the same empty answers. */
  const OPEN = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET, POST, OPTIONS" };
  await ctx.route((u) => u.pathname === "/totals/run" || THIRD_PARTY_HOSTS.has(u.hostname), (r) => {
    const type = r.request().resourceType();
    const body = type === "script" ? { status: 200, contentType: "text/javascript" } : type === "stylesheet" ? { status: 200, contentType: "text/css" } : { status: 204 };
    return r.fulfill({ ...body, headers: OPEN, body: "" });
  });
  const p = await ctx.newPage();
  const errors = [], requests = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
  p.on("response", (r) => requests.push({ url: r.url(), status: r.status(), type: r.request().resourceType(), method: r.request().method() }));
  if (clock) await p.clock.install();
  await p.goto(B + URL_, { waitUntil: "load" });
  await freshProfile(p, extra);
  const resp = await p.goto(B + URL_ + "?mode=" + (mode === "guard" ? "guard&length=120" : mode), { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  await p.evaluate(() => { window.__gtLive = []; const l = document.getElementById("gx-live"); /* Line by line: two lines said together (a hit, then the next word) are written one after the other. */ new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) if (n.textContent.trim()) window.__gtLive.push(n.textContent); }).observe(l, { childList: true, characterData: true, subtree: true }); });
  if (start) {
    await p.evaluate((r) => { window.__ttGameRate = r; }, rate);
    if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
    if (clock) await p.clock.runFor(2500);
    else await waitState(p, "play");
  }
  return { ctx, p, errors, requests, resp };
}
/* The word nearest the ground, and the rest of what to type for it. */
const nextOf = (s) => {
  if (s.target) { const w = s.words.find((x) => x.text === s.target); return w ? w.text.slice(s.buffer.length) : ""; }
  const w = s.words.slice().sort((a, b) => b.p - a.p)[0];
  return w ? w.text : "";
};

console.log("\n## 2b. Bests, in the browser");
let build = "";
const mark = (o) => ({ gameStats: { rounds: 3, totalCaught: 9, byMode: Object.fromEntries(Object.entries(o).map(([k, n]) => [k, { highScore: n, rounds: 1, bestStreak: 1 }])) } });
const startOf = (p) => p.evaluate(() => {
  const on = document.querySelector('[data-gx-mode][aria-pressed="true"]'), len = document.getElementById("gx-length-in");
  return { mode: on.dataset.gxMode, best: (on.querySelector("[data-gx-best]").textContent.match(/[\d,]+$/) || [""])[0], length: len.value, name: len.selectedOptions[0].textContent, shown: !document.getElementById("gx-length").hidden, pace: !document.getElementById("gx-pace").hidden };
});
{
  const { ctx, p, errors, resp } = await game("guard", { start: false, extra: mark({ "skyline-classic": 900, "skyline-sprint": 400 }) });
  build = (await p.evaluate(() => !!document.querySelector('meta[name="gt-api"]'))) ? "with accounts" : "without accounts";
  console.log(`  (the build ${build})`);
  const open = async (q) => { await p.goto(B + URL_ + q, { waitUntil: "load" }); await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 }); return startOf(p); };
  const both = await open("?mode=guard");
  chk(resp.status() === 200 && both.mode === "guard" && both.best === "400" && both.name === "2 minutes" && both.shown && !both.pace, "Skyline Guard's Sprint best is Guard's, at 2 minutes", JSON.stringify(both));
  await p.selectOption("#gx-length-in", "endless");
  const long = await startOf(p);
  chk(long.best === "900" && long.name === "Endless", "its Classic best is Guard's in Endless", JSON.stringify(long));
  const again = await open("?mode=guard");
  chk(again.name === "Endless", "the length chosen is remembered", JSON.stringify(again));
  await p.goto(B + "/games/", { waitUntil: "load" });
  const g = await p.evaluate(() => ({ tile: (document.querySelector('.game-tile[data-game-id="catch"] [data-game-top]') || document.body).textContent, card: !!document.querySelector('[data-game-id="skyline"], a[href*="skyline-guard"]') }));
  chk(g.tile === "Best 900" && !g.card, "the games page counts Skyline Guard's bests as Catch the Word's, and has no tile of the old game", JSON.stringify(g));
  const found = await p.evaluate(async () => { const t = await (await fetch("/data/search-pages.json").catch(() => ({ text: () => "" }))).text(); return t; });
  if (found.length > 100) { const pages = JSON.parse(found).pages; chk(pages.some((e) => e.url === "/practice/game/?mode=guard") && !pages.some((e) => /skyline-guard/.test(e.url)) && pages.some((e) => /^\/practice\/game\//.test(e.url) && /skyline guard/i.test(`${e.title} ${e.keywords || ""}`)), "the search finds Guard, and finds it by its old name"); }
  else chk(false, "the search's list of pages can be read");
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}
{
  const { ctx, p } = await game("guard", { start: false, extra: mark({ "skyline-classic": 900, "catch-sprint": 50 }) });
  await p.goto(B + URL_ + "?mode=guard", { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  const only = await startOf(p);
  chk(only.name === "Endless" && only.best === "900", "whoever has only a Classic best opens on Endless, with it in view", JSON.stringify(only));
  await p.click('[data-gx-mode="classic"]');
  const cl = await startOf(p);
  chk(cl.name === "90 seconds" && cl.pace, "and Catch the Word's Classic, never played, on 90 seconds with a pace", JSON.stringify(cl));
  await ctx.close();
}

console.log("\n## 3. The old page is linked from nowhere");
{
  const { ctx, p } = await game("guard", { start: false });
  for (const at of ["/", "/games/", "/sitemap/", "/guide/", GUIDE_ALL, URL_]) {
    const html = await (await fetch(B + at)).text().catch(() => "");
    chk(html.length > 2000 && !/href="?[^"> ]*skyline-guard/.test(html), `${at} has no link to it`);
  }
  const how = await p.evaluate(() => document.querySelector('#gx-start .info-btn[href^="/guide/"]').getAttribute("href"));
  chk(how === await guideHrefAt("catch-the-word", B), "How to play is Catch the Word's article", how);
  await p.goto(B + how, { waitUntil: "load" });
  const text = await p.evaluate(() => document.querySelector("main").textContent.replace(/\s+/g, " "));
  chk(/Six towers stand along the ground/.test(text) && /every third wave you clear brings one tower back/.test(text) && /Skyline Guard, until December 22, 2026/.test(text) && !/cit(y|ies)\b/.test(text), "the guide tells of the towers and the waves, and where Skyline Guard went");
  await ctx.close();
}

console.log("\n## 4. Typing a word");
{
  const { ctx, p, errors } = await game("guard-endless", { rate: 2 });
  const s0 = await until(p, (s) => s.words.length >= 2, 15000);
  chk(!!s0 && s0.words.every((w) => w.tower >= 0 && w.tower < 6), "two words are falling, each toward a tower", JSON.stringify(s0 && s0.words));
  if (s0) {
    const keys = s0.words.map((w) => G.firstKey(w.text));
    chk(new Set(keys).size === keys.length, "no two falling words start with the same key", keys.join(","));
    await p.evaluate(() => { window.__ttGameRate = 0.25; });
    const w0 = s0.words.slice().sort((a, b) => b.p - a.p)[0];
    const others = s0.words.filter((w) => w.text !== w0.text).map((w) => w.text);
    await p.keyboard.type(w0.text[0]);
    const s1 = await snap(p);
    chk(s1.target === w0.text && s1.buffer === w0.text[0], `the first letter, ${w0.text[0]}, picks ${w0.text}`, JSON.stringify({ target: s1.target, buffer: s1.buffer }));
    await p.keyboard.type(w0.text.slice(1), { delay: 15 });
    await p.waitForTimeout(60);
    const s2 = await snap(p);
    chk(s2.caught === 1 && s2.score === pts(w0.text, 1) && s2.combo === 1 && !s2.words.some((w) => w.text === w0.text) && s2.buffer === "", `typing ${w0.text} catches it and scores ${pts(w0.text, 1)}`, JSON.stringify({ caught: s2.caught, score: s2.score }));
    chk(others.every((t) => s2.words.some((w) => w.text === t)), "the other words keep falling", JSON.stringify(s2.words.map((w) => w.text)));
    const taken = new Set(s2.words.map((w) => w.text[0]));
    const bad = "zqxjkvwy".split("").find((c) => !taken.has(c)) || "z";
    await p.keyboard.type(bad);
    const s3 = await snap(p);
    chk(s3.wrong === s2.wrong + 1 && s3.buffer === "" && s3.score === s2.score && s3.combo === 0 && s3.bad, `a wrong key (${bad}) is counted, not typed, scores nothing and breaks the combo`, JSON.stringify({ wrong: s3.wrong, buffer: s3.buffer, combo: s3.combo }));
    const w1 = (await until(p, (x) => x.words.some((w) => w.text.length >= 3), 8000) || s3).words.find((w) => w.text.length >= 3);
    if (w1) {
      await p.keyboard.type(w1.text.slice(0, 2));
      await p.keyboard.type("zqxj".split("").find((c) => c !== w1.text[2]) || "z");
      const s4 = await snap(p);
      chk(s4.buffer === w1.text.slice(0, 2) && s4.target === w1.text, "a wrong key mid-word keeps the word and what was typed", JSON.stringify({ buffer: s4.buffer, target: s4.target }));
      await p.keyboard.press("Enter");
      const s5 = await snap(p);
      chk(s5.buffer === "" && s5.target === null, "Enter lets go of the word", JSON.stringify({ buffer: s5.buffer, target: s5.target }));
    }
  }
  chk(errors.length === 0, "no console errors in play", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 5. A word that lands, and every tower down");
{
  const { ctx, p, errors } = await game("guard-endless", { rate: 6 });
  const hit = await until(p, (s) => s.missed >= 1, 30000);
  const drawn = await p.evaluate(() => document.querySelectorAll(".gx-tower.is-down").length);
  chk(!!hit && hit.towers === 5 && hit.fallen === 1 && drawn >= 1, "a word that lands knocks down the tower under it, and it is drawn down", JSON.stringify(hit && { missed: hit.missed, standing: hit.standing, drawn }));
  const ended = await waitState(p, "end", 60000);
  await p.waitForTimeout(250);
  const e = await p.evaluate(() => ({
    end: !document.getElementById("gx-end").hidden, title: document.getElementById("gx-end-title").textContent,
    stats: [...document.querySelectorAll("#gx-end-stats dt")].map((d) => d.textContent), focus: document.activeElement && document.activeElement.id,
    said: window.__gtLive.slice(),
  }));
  chk(ended && e.end && e.title === "Every tower is down" && e.focus === "gx-again", "when the sixth tower falls, Endless ends on the end screen", JSON.stringify({ ended, title: e.title, focus: e.focus }));
  chk(["Accuracy", "Speed", "Caught", "Missed", "Longest combo", "Towers lost", "Waves"].every((k) => e.stats.includes(k)), "the results show accuracy, speed, words caught and missed, the longest combo, towers lost and the waves", e.stats.join());
  const hits = e.said.filter((t) => /hit a tower\. \d (tower|towers) left\./.test(t));
  chk(hits.length >= 2 && e.said.some((t) => /^Every tower is down\./.test(t)) && e.said.filter((t) => /^[a-z]+$/.test(t)).length >= 6, "a screen reader hears each new word, each tower hit with the towers left, and the end", JSON.stringify(e.said.slice(-6)));
  const prof = await profile(p);
  chk(!(prof.gameStats.byMode || {})["skyline-classic"], "a round with no keys typed is not kept");
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}
{
  const { ctx, p, errors } = await game("guard-endless", { rate: 4 });
  /* Clear three waves while letting one word land, and a tower comes back. */
  let dropped = false;
  const saw = { waves: [], risen: 0 };
  const t0 = Date.now();
  while (Date.now() - t0 < 90000 && (await stateOf(p)) === "play") {
    const s = await snap(p);
    if (s.wave > 3) { saw.risen = s.risen; saw.towers = s.towers; break; }
    if (!saw.waves.includes(s.wave)) saw.waves.push(s.wave);
    if (!dropped) { if (s.missed >= 1) dropped = true; await p.waitForTimeout(50); continue; }
    const t = nextOf(s);
    if (t) await p.keyboard.type(t, { delay: 4 }); else await p.waitForTimeout(40);
  }
  /* A line waits a moment behind the one before it. */
  await p.waitForFunction(() => window.__gtLive.some((t) => /Wave 4\.$/.test(t)), null, { timeout: 2000 }).catch(() => {});
  const said = await p.evaluate(() => window.__gtLive.slice());
  chk(saw.waves.join() === "1,2,3" && said.some((t) => /Wave 2\.$/.test(t)) && said.some((t) => /Wave 3\.$/.test(t)), "the words come in waves, each one said", JSON.stringify(saw.waves));
  chk(saw.risen === 1 && said.some((t) => /^A bonus tower is rebuilt\. \d towers standing\. Wave 4\.$/.test(t)), "the third wave cleared brings back a tower that fell", JSON.stringify(saw));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 6. Two minutes, and a new best under the old key");
{
  const { ctx, p, errors } = await game("guard", { clock: true, extra: mark({ "skyline-sprint": 20 }) });
  await p.clock.runFor(1500);
  const s0 = await snap(p);
  chk(s0.state === "play" && s0.words.length >= 1, "the round plays under the gate's clock", JSON.stringify({ state: s0.state, words: s0.words.length }));
  let typed = 0;
  for (let i = 0; i < 8 && typed < 16; i++) {
    const t = nextOf(await snap(p));
    if (t) { await p.keyboard.type(t); typed += t.length; }
    await p.clock.runFor(1500);
  }
  const down = await (async () => { for (let i = 0; i < 40; i++) { const s = await snap(p); if (s.towers < 6) return s; await p.clock.runFor(1000); } return null; })();
  let back = null;
  if (down) for (let i = 0; i < 14; i++) { await p.clock.runFor(1000); const s = await snap(p); if (s.risen >= 1) { back = Math.round((s.gameMs - down.gameMs) / 1000); break; } }
  chk(!!down && back !== null && back <= 11, "a tower that falls rises by itself after 10 seconds", JSON.stringify({ down: down && down.towers, back }));
  await p.clock.runFor(119000 - (await snap(p)).gameMs);
  const s2 = await snap(p);
  chk(s2.state === "play" && s2.gameMs < 120000, "a second before two minutes the round is still on", JSON.stringify({ state: s2.state, ms: Math.round(s2.gameMs) }));
  await p.clock.runFor(1500);
  await p.waitForTimeout(50);
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, best: document.getElementById("gx-end-best").textContent }));
  const prof = await profile(p), m = prof.gameStats.byMode["skyline-sprint"] || {};
  chk((await stateOf(p)) === "end" && /New personal best/.test(e.title) && /^Your last best was 20\./.test(e.best), "at two minutes it ends, with a new personal best over Skyline Guard's", JSON.stringify(e));
  chk(m.highScore === s2.score && m.highScore > 20 && m.rounds === 2 && Object.keys(prof.gameStats.byMode).join() === "skyline-sprint", "the new best is saved where the old one was", JSON.stringify(prof.gameStats.byMode));
  const field = Object.values(prof.daily || {}).map((d) => [d.g_skyline, d.g_catch]);
  chk(field.length === 1 && field[0][0] === 1 && !field[0][1], "and the round is counted where a mission of Skyline Guard looks", JSON.stringify(field));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 7. Reduced motion");
{
  const { ctx, p, errors } = await game("guard-endless", { reduced: true });
  const s0 = await until(p, (s) => s.words.length >= 1, 10000);
  /* Watch one word for a while: where it is drawn takes few places,
     each a step, while where it is goes on smoothly. */
  const drawnAt = new Set(), trueAt = new Set();
  for (let i = 0; i < 25; i++) {
    const s = await snap(p), w = s && s.words[0];
    if (w && s0 && w.text === s0.words[0].text) {
      trueAt.add(w.p.toFixed(4));
      drawnAt.add(await p.evaluate(() => document.querySelector(".gx-fall").style.transform));
    }
    await p.waitForTimeout(60);
  }
  chk(trueAt.size >= 8 && drawnAt.size <= 3, "a word is drawn in steps", JSON.stringify({ places: trueAt.size, drawn: drawnAt.size }));
  const hit = await (async () => { await p.evaluate(() => { window.__ttGameRate = 8; }); return until(p, (s) => s.missed >= 1, 20000); })();
  const moving = await p.evaluate(() => document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.closest("#gx-stage")).length);
  chk(!!hit && moving === 0, "a tower falls with nothing on the stage animated", JSON.stringify({ moving }));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 8. The word filter");
{
  const missedWords = { shit: { n: 99 }, fuck: { n: 98 } };
  for (const w of ["garden", "mountain", "together", "river", "letter", "picture", "number", "school", "people", "answer"]) missedWords[w] = { n: 5 };
  const { ctx, p, errors } = await game("guard", { rate: 4, extra: { missedWords } });
  const seen = new Set();
  const t0 = Date.now();
  while (Date.now() - t0 < 16000 && (await stateOf(p)) === "play") {
    const s = await snap(p);
    for (const w of s.words) seen.add(w.text);
    const t = nextOf(s);
    if (t) await p.keyboard.type(t, { delay: 3 }); else await p.waitForTimeout(40);
  }
  const all = [...seen];
  const bad = all.filter((w) => blocked(w));
  chk(all.length >= 15 && bad.length === 0, `every word on screen passes the word filter (${all.length} seen)`, bad.join(","));
  chk(!seen.has("shit") && !seen.has("fuck") && all.some((w) => Object.keys(missedWords).includes(w)), "blocked words among the missed words never come up; clean missed words do", all.filter((w) => missedWords[w]).join(","));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();

  const es = await game("guard", { rate: 4, extra: { settings: { language: "es-1k" } } });
  const seenEs = new Set();
  const t1 = Date.now();
  while (Date.now() - t1 < 8000 && (await stateOf(es.p)) === "play") {
    const s = await snap(es.p);
    for (const w of s.words) seenEs.add(w.text);
    const t = nextOf(s);
    if (t) await es.p.keyboard.type(t.normalize("NFD").replace(/[̀-ͯ]/g, ""), { delay: 3 }); else await es.p.waitForTimeout(40);
  }
  const line = await es.p.evaluate(() => (document.getElementById("gx-words") || {}).textContent || "");
  const esWords = [...seenEs];
  const esBad = esWords.filter((w) => blocked(w, "es"));
  chk(esWords.length >= 6 && esBad.length === 0 && /Spanish/.test(line), `with Spanish chosen, the words are Spanish, clean, and the start screen says so (${esWords.length} seen)`, esBad.join(",") || line);
  chk(es.errors.length === 0, "no console errors in Spanish", es.errors.join(" | "));
  await es.ctx.close();
}

console.log("\n## 9. A phone and a computer");
for (const [w, h, mobile] of [[390, 844, true], [1440, 900, false]]) {
  const { ctx, p, errors } = await game("guard-endless", { view: { width: w, height: h }, mobile, rate: 3 });
  let most = 0, minFont = 99, towersIn = true, shot = false;
  const off = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 6000 && (await stateOf(p)) === "play") {
    const s = await snap(p);
    most = Math.max(most, s.words.length);
    const d = await p.evaluate(() => {
      const st = document.getElementById("gx-stage").getBoundingClientRect(), out = [];
      const fall = [...document.querySelectorAll(".gx-fall:not(.is-missed):not(.is-caught)")].map((e) => { const r = e.getBoundingClientRect(); if (r.left < st.left - 1 || r.right > st.right + 1 || r.top < st.top - 1 || r.bottom > st.bottom + 1) out.push(e.textContent); return parseFloat(getComputedStyle(e).fontSize); });
      const tw = [...document.querySelectorAll(".gx-tower")].map((e) => e.getBoundingClientRect());
      return { out, font: Math.min(99, ...fall), towers: tw.length === 6 && tw.every((r) => r.left >= st.left - 1 && r.right <= st.right + 1 && r.bottom <= st.bottom + 1 && r.top > st.top + st.height * 0.6) };
    });
    off.push(...d.out);
    minFont = Math.min(minFont, d.font);
    towersIn = towersIn && d.towers;
    if (SHOTS && !shot && s.words.length >= 2 && s.words.some((x) => x.p > 0.3)) { await p.screenshot({ path: join(SHOTS, `guard-${w}.png`) }); shot = true; }
    await p.waitForTimeout(100);
  }
  const ui = await p.evaluate(() => { const b = document.getElementById("game-pause").getBoundingClientRect(); return { pw: Math.round(b.width), ph: Math.round(b.height), overflowX: document.documentElement.scrollWidth > innerWidth }; });
  const tag = `${w} px`;
  chk(minFont >= 16 && most >= 1 && most <= (w < 480 ? 3 : 5), `${tag}: words at 16 px or more, and at most ${w < 480 ? "three" : "five"} at once`, JSON.stringify({ minFont, most }));
  chk(off.length === 0 && towersIn, `${tag}: every word and all six towers are on the stage`, off.join(","));
  chk(ui.pw >= 44 && ui.ph >= 44 && !ui.overflowX, `${tag}: a 44 px Pause, and nothing sideways`, JSON.stringify(ui));
  chk(errors.length === 0, `${tag}: no console errors`, errors.join(" | "));
  await ctx.close();
}
{
  const k = await game("guard-endless", { view: { width: 390, height: 844 }, mobile: true, extra: { preferences: { mobileKeyboard: true } } });
  const s = await until(k.p, (x) => x.words.length >= 1, 10000);
  const kb = await k.p.evaluate(() => { const vk = document.getElementById("tt-vkbd"); return { on: !!vk, top: vk ? Math.round(vk.getBoundingClientRect().top) : 0, arena: Math.round(document.getElementById("gx-arena").getBoundingClientRect().bottom) }; });
  const word = s ? nextOf(s) : "";
  for (const ch of word) await k.p.tap(`#tt-vkbd [data-k="${ch}"]`);
  await k.p.waitForTimeout(150);
  const s2 = await snap(k.p);
  chk(kb.on && kb.arena <= kb.top + 1 && s2.caught === 1, "390 px, with the site's typing keyboard: the arena ends above it and its keys catch", JSON.stringify({ ...kb, word, caught: s2.caught }));
  chk(k.errors.length === 0, "no console errors with the typing keyboard", k.errors.join(" | "));
  await k.ctx.close();
}

console.log("\n## 10. The words can be read");
for (const scheme of ["light", "dark"]) {
  const { ctx, p } = await game("guard-endless", { scheme, rate: 2 });
  await until(p, (x) => x.words.length >= 2, 15000);
  const r = await p.evaluate(() => {
    const px = (c) => { const cv = document.createElement("canvas"); cv.width = cv.height = 1; const g = cv.getContext("2d"); g.fillStyle = c; g.fillRect(0, 0, 1, 1); return [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const lum = (rgb) => { const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    const [a, b] = document.querySelectorAll(".gx-fall");
    b.classList.add("is-spent");
    const of = (e) => { const c = getComputedStyle(e); return +ratio(px(c.color), px(c.backgroundColor)).toFixed(2); };
    const t = document.querySelector(".gx-tower span");
    return { word: of(a), spent: of(b), tower: +ratio(px(getComputedStyle(t).backgroundColor), px(getComputedStyle(a).backgroundColor)).toFixed(2) };
  });
  chk(r.word >= 4.5 && r.spent >= 4.5 && r.tower >= 3, `${scheme}: a word at 4.5 to 1 or more, one that can be let go too, and a tower at 3`, JSON.stringify(r));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed (${build})`);
process.exit(fail ? 1 : 0);
