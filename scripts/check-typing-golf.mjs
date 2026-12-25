#!/usr/bin/env node
/* Typing Golf (release 123; games/golf.js, games/golf-rules.js,
   src/_data/golfHoles.js): gate the game as it is played, in a real
   browser, not its markup.

     1. The rules, in Node: par is a hole's characters; points are 3 at
        par, 2 one over, 1 two over and none past that; nine holes, none
        twice; a word's start for Backspace with a modifier.
     2. The holes: every hole of both courses is in the site's data (a
        proverb of Preston's dictionary, or a quote of the quote list)
        and can be typed on any keyboard; the short course is shorter.
     3. The page: /practice/typing-golf/ is the game, in the games'
        shell, with the short and long courses, and no console errors;
        the games page, the site map and the guide list it.
     4. Playing, at 1440 and at 390: a clean hole is par, in exactly as
        many strokes as it has characters. A wrong key is counted, shown,
        and holds the cursor until Backspace takes it out or the right key
        goes on, which is one stroke over par either way. Backspace over a
        right letter costs a stroke, and so does retyping it.
     5. Nine holes end the round with a scorecard: a row a hole with its
        par, strokes and result, and the totals; the score is the points.
     6. A better score than the last is kept, shown as a new personal
        best, and on the course's tab after a reload.
     7. Reduced motion changes nothing in the play, and nothing moves.
     8. A phone (390 by 844, touch): text at 16 px or more, a 44 px
        Pause, nothing sideways; the site's typing keyboard types a hole.
     9. Screen readers hear each hole and its text, a wrong key, each
        hole's result and the end.
    10. The text can be seen: in Light and Dark, the hole's text keeps
        4.5:1 against the stage.
    11. The daily course: nine proverbs of the short course's by the UTC
        date, the same for everyone, none twice in a run of ten days.
        The first round played to its end counts and names the day's
        result; one after it is practice and sets no best, and a course
        ended early counts nothing.
    12. The camp's card (an accounts-on build, with the service's answers
        given here): under the buttons once the round has posted, each
        member's strokes over par, "No card yet" for the rest, and a menu
        for someone in several camps. Signed out, nothing.
   The holes are literature, which the word filter never touches
   (CLAUDE.md); section 2 holds them to the site's own texts.
   Every browser part runs in the build it is served from; run it
   against both (GT_ACCOUNTS=1 and not).

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-typing-golf.mjs */
import { chromium } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync } from "node:fs";
import { GUIDE_ALL, guideHrefAt } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const URL_ = "/practice/typing-golf/";
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const R = await mod("src/assets/js/games/golf-rules.js");
/* What the plain key types for a character of a hole. */
const plain = (c) => ({ "‘": "'", "’": "'", "“": '"', "”": '"' }[c] || c);
const plainText = (t) => [...t].map(plain).join("");

console.log("\n## 1. The rules");
{
  chk(R.par("A stitch in time.") === 17 && R.par("Don’t") === 5, "par is a hole's characters");
  chk([0, 1, 2, 3, 7].map(R.pointsFor).join() === "3,2,1,0,0" && R.resultName(0) === "Par" && R.resultName(1) === "Bogey" && R.resultName(2) === "Double bogey" && R.overText(0) === "Even" && R.overText(4) === "+4", "3 points at par, 2 one over, 1 two over, none past; results named as in golf");
  const pool = Array.from({ length: 30 }, (_, i) => ({ text: "hole " + i }));
  const c = R.course(pool);
  chk(c.length === R.HOLES && new Set(c.map((h) => h.text)).size === R.HOLES, "a round is nine holes, none twice");
  chk(R.wordStart("one two three", 6) === 4 && R.wordStart("one two three", 8) === 4 && R.wordStart("one two", 4) === 0, "Backspace with a modifier goes back to the start of the word");
  /* The service's replay, under the page's rule and the one before it. */
  const play = (keys, held) => { const r = R.replayGolf({ holes: [{ text: "abcd" }], events: [...keys].map((k, i) => [i * 100, k]), held }); return `${r.strokes},${r.over},${r.wrongs},${r.flags.length}`; };
  chk(play("axbcd") === "5,1,1,0" && play("ax\bbcd") === "5,1,1,0", "the right key after a wrong one goes on, for the one stroke a Backspace costs", play("axbcd"));
  chk(play("abxyz\b\b\bcd") === "5,1,3,0" && play("abxyz\b\b\b\bbcd") === "7,3,3,0", "three wrong keys and three Backspaces cost one stroke and no right letter; a fourth takes one back", play("abxyz\b\b\b\bbcd"));
  chk(play("axb\bbcd", true) === "5,1,2,0" && play("abxy\b\bbcd", true) === "7,3,2,0", "a round from an older page is judged by the rule it was played under", play("abxy\b\bbcd", true));
}

{
  const pool = Array.from({ length: 90 }, (_, i) => ({ text: "hole " + i }));
  const dayOf = (i) => new Date(Date.UTC(2026, 11, 22) + i * 86400000).toISOString().slice(0, 10);
  const key = (d) => R.dailyCourse(pool, d).map((h) => h.text).join("|");
  chk(key(dayOf(0)) === key(dayOf(0)) && new Set(Array.from({ length: 400 }, (_, i) => key(dayOf(i)))).size === 400, "the daily course is its date's, and 400 days give 400 courses");
  const epoch = Math.floor(Date.UTC(2026, 11, 22) / 86400000);
  const start = 10 - (epoch % 10);
  const run = Array.from({ length: 10 }, (_, i) => R.dailyCourse(pool, dayOf(start + i))).flat().map((h) => h.text);
  chk(run.length === 90 && new Set(run).size === 90, "a run of ten days deals all ninety proverbs, none twice");
  chk(R.dailyCourse(pool.slice(0, 5), dayOf(0)).length === 0 && R.dailyCourse(pool, "").length === 0, "with too few proverbs, or no date, there is no course");
  chk([0, 2, 40].every((o) => R.dailyOver(R.dailyScore(o)) === o) && R.dailyScore(1) > R.dailyScore(2) && R.overWords(0) === "even par" && R.overWords(2) === "2 over par" && R.overShort(0) === "E" && R.overShort(3) === "+3", "its board counts strokes over par, the fewer the higher");
}

console.log("\n## 2. The holes");
const pagesHoles = {};
{
  globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
  const cwd = process.cwd();
  process.chdir(ROOT);
  const H = (await mod("src/_data/golfHoles.js")).default;
  process.chdir(cwd);
  Object.assign(pagesHoles, H);
  const proverbs = new Set(JSON.parse(readFileSync(join(ROOT, "src/data/proverbs.json"), "utf8")).proverbs.map((p) => p.text));
  const quotes = new Set(JSON.parse(readFileSync(join(ROOT, "src/data/quotes.json"), "utf8")).map((q) => q.text));
  const typeable = (t) => /^[A-Za-z0-9 ,.;:!?'"-]+$/.test(plainText(t));
  chk(H.short.length >= 50 && H.short.every((h) => proverbs.has(h.text) && typeable(h.text)), `the short course's ${H.short.length} holes are proverbs of the site's, typeable on any keyboard`);
  chk(H.long.length >= 50 && H.long.every((h) => quotes.has(h.text) && typeable(h.text) && h.by), `the long course's ${H.long.length} holes are quotes of the site's, typeable, each with its author`);
  const avg = (l) => l.reduce((n, h) => n + h.text.length, 0) / l.length;
  chk(avg(H.short) < avg(H.long) && Math.max(...H.long.map((h) => h.text.length)) <= 110, "the short course is shorter", `${avg(H.short).toFixed(0)} and ${avg(H.long).toFixed(0)} characters a hole`);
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
  localStorage.setItem("tt:profiles", JSON.stringify([{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: extra.preferences || {}, settings: extra.settings || {}, sessions: [], gameStats: extra.gameStats || { rounds: 0, totalCaught: 0, byMode: {} }, achievements: [] }]));
  localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
}, extra);
const profile = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {});

async function game(mode = "short", { view = { width: 1440, height: 900 }, mobile = false, reduced = false, scheme = "light", extra = {}, start = true, rate = 4 } = {}) {
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", colorScheme: scheme });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  /* With accounts, a finished round posts to the service's /totals/run.
     This gate starts no service, so that one post is refused and the
     console says so; it is not the game's error (as in check-ciphers). */
  p.on("console", (m) => { if (m.type() === "error" && !(/ERR_CONNECTION_REFUSED/.test(m.text()) && /\/totals\/run$/.test(m.location().url || ""))) errors.push(`${m.text().slice(0, 160)} ${(m.location() || {}).url || ""}`.trim().slice(0, 260)); });
  await p.goto(B + URL_, { waitUntil: "load" });
  await freshProfile(p, extra);
  const resp = await p.goto(B + URL_ + (mode === "short" ? "" : "?mode=" + mode), { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  await p.evaluate(() => { window.__gtLive = []; const l = document.getElementById("gx-live"); /* Line by line: two lines said together are written one after the other. */ new MutationObserver((recs) => { for (const r of recs) for (const n of r.addedNodes) if (n.textContent.trim()) window.__gtLive.push(n.textContent); }).observe(l, { childList: true, characterData: true, subtree: true }); });
  if (start) {
    await p.evaluate((r) => { window.__ttGameRate = r; }, rate);
    if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
    await waitState(p, "play");
  }
  return { ctx, p, errors, resp };
}
/* Type the rest of the hole clean, and wait for the next one. */
async function finishHole(p) {
  const s = await until(p, (x) => !x.between && x.hole >= 0, 8000);
  if (!s) return null;
  await p.keyboard.type(plainText(s.text.slice(s.pos)), { delay: 2 });
  return until(p, (x) => x.card.length > s.card.length, 4000);
}
const wrongFor = (c) => "qzxjQ#".split("").find((x) => x !== plain(c));

console.log("\n## 3. The page");
{
  const { ctx, p, errors, resp } = await game("short", { start: false });
  const d = await p.evaluate(() => ({
    title: document.title, slug: document.body.dataset.page, game: window.__ttGame.id,
    modes: [...document.querySelectorAll("[data-gx-mode]")].map((b) => b.dataset.gxMode),
    howto: (document.querySelector('#gx-start .info-btn[href^="/guide/"]') || document.body).getAttribute("href"),
    holes: JSON.parse(document.getElementById("gx-holes").textContent),
  }));
  chk(resp.status() === 200 && /Typing Golf/.test(d.title) && d.slug === "practice-typing-golf" && d.game === "golf", `${URL_} is Typing Golf, in the games' shell`, JSON.stringify({ ...d, holes: undefined }));
  chk(d.modes.join() === "short,long,daily" && d.howto === await guideHrefAt("typing-golf", B), "three courses, short, long and daily, and How to play in the guide", JSON.stringify(d.modes));
  chk(JSON.stringify(d.holes) === JSON.stringify(pagesHoles), "the page carries the courses' holes");
  await p.goto(B + "/games/", { waitUntil: "load" });
  const g = await p.evaluate(() => (document.querySelector('.game-item[data-game-id="golf"]') || document.body).getAttribute("href"));
  chk(g === "/practice/typing-golf/", "the games page lists it, and its tile opens it", g);
  await p.goto(B + GUIDE_ALL, { waitUntil: "load" });
  const gd = await p.evaluate(() => { const article = (id) => { const h = document.getElementById(id); let t = "", n = h && h.nextElementSibling; while (n && n.tagName !== h.tagName) { t += " " + n.textContent; n = n.nextElementSibling; } return { h: !!h, text: t }; }; return article("typing-golf"); });
  chk(gd.h && gd.text.length > 200 && /par/.test(gd.text) && /Backspace/.test(gd.text) && /scorecard/.test(gd.text), "the guide explains it", JSON.stringify({ h: gd.h, n: gd.text.length }));
  const html = await (await fetch(B + "/sitemap/")).text().catch(() => "");
  chk(/href="?\/practice\/typing-golf\/"?[ >]/.test(html), "the site map links it");
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

for (const [label, view, mobile] of [["1440", { width: 1440, height: 900 }, false], ["390", { width: 390, height: 844 }, true]]) {
  console.log(`\n## 4, 5. Playing nine holes (${label})`);
  const { ctx, p, errors } = await game(label === "1440" ? "long" : "short", { view, mobile });
  const s0 = await until(p, (x) => x.hole === 0 && !x.between, 6000);
  chk(!!s0 && s0.holes.length === 9 && s0.par === [...s0.text].length && s0.strokes === 0, `${label}: hole 1 of 9, its par its characters`, JSON.stringify(s0 && { text: s0.text, par: s0.par }));
  /* Hole 1 clean: par. */
  const h1 = await finishHole(p);
  chk(!!h1 && h1.card[0].strokes === h1.card[0].par && h1.card[0].over === 0 && h1.points === 3, `${label}: typed clean, a hole takes exactly par and scores 3`, JSON.stringify(h1 && h1.card[0]));
  /* Hole 2: a wrong key, two more keys while it stands, then Backspace. */
  const a = await until(p, (x) => x.hole === 1 && !x.between, 6000);
  await p.keyboard.type(plainText(a.text.slice(0, 3)));
  const w = wrongFor(a.text[3]);
  await p.keyboard.type(w);
  const b = await snap(p);
  await p.keyboard.type(w + w);
  const c = await snap(p);
  chk(b.error === w && b.pos === 3 && b.wrong === a.wrong + 1 && b.strokes === 3, `${label}: a wrong key (${w}) is counted, shown, and is no stroke`, JSON.stringify({ error: b.error, pos: b.pos, wrong: b.wrong }));
  const shown = await p.evaluate(() => { const e = document.querySelector(".gx-golf__c.is-bad"); return e ? { text: e.textContent, dash: getComputedStyle(e).textDecorationLine } : null; });
  chk(!!shown && shown.text.replace(/ /, " ") === w && /line-through/.test(shown.dash) && c.pos === 3 && c.wrong === b.wrong + 2 && c.error === w, `${label}: it stands in the text, struck through,, and more wrong keys add nothing to it`, JSON.stringify({ shown, pos: c.pos, wrong: c.wrong }));
  await p.keyboard.press("Backspace");
  const d = await snap(p);
  chk(d.error === null && d.pos === 3 && d.strokes === 4 && d.over === 1, `${label}: Backspace takes it out, one stroke over par`, JSON.stringify({ error: d.error, strokes: d.strokes, over: d.over }));
  /* The other two wrong keys are taken out for nothing. */
  await p.keyboard.press("Backspace"); await p.keyboard.press("Backspace");
  const d2 = await snap(p);
  chk(d2.pos === 3 && d2.strokes === 4, `${label}: Backspace for the other wrong keys takes no right letter and no stroke`, JSON.stringify({ pos: d2.pos, strokes: d2.strokes }));
  /* And Backspace over a right letter: a stroke, and one to retype it. */
  await p.keyboard.press("Backspace");
  const e = await snap(p);
  chk(e.pos === 2 && e.strokes === 5 && e.over === 3, `${label}: Backspace over a right letter costs a stroke, and retyping it another`, JSON.stringify({ pos: e.pos, strokes: e.strokes, over: e.over }));
  const h2 = await finishHole(p);
  chk(!!h2 && h2.card[1].over === 3 && h2.card[1].strokes === h2.card[1].par + 3 && h2.points === 3 + 0, `${label}: three over par scores nothing`, JSON.stringify(h2 && h2.card[1]));
  for (let i = 2; i < 9; i++) await finishHole(p);
  const ended = await waitState(p, "end", 10000);
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => ({
    title: document.getElementById("gx-end-title").textContent, score: document.getElementById("gx-end-score").textContent.trim(),
    stats: Object.fromEntries([...document.querySelectorAll("#gx-end-stats .gx-end__stat")].map((x) => [x.querySelector("dt").textContent, x.querySelector("dd").textContent])),
    caption: (document.querySelector("#gx-end-card caption") || {}).textContent,
    head: [...document.querySelectorAll("#gx-end-card thead th")].map((x) => x.textContent),
    rows: [...document.querySelectorAll("#gx-end-card tbody tr")].map((tr) => [...tr.children].map((x) => x.textContent)),
    fit: (() => { const c = document.getElementById("gx-end-card"); return c.scrollWidth <= c.clientWidth + 1 && [...c.querySelectorAll("th,td")].every((x) => x.scrollWidth <= x.clientWidth + 1); })(),
    focus: document.activeElement && document.activeElement.id, said: window.__gtLive.slice(),
  }));
  chk(ended && r.focus === "gx-again" && r.score.startsWith("24") && r.stats["Over par"] === "+3" && r.stats["Holes at par"] === "8 of 9", `${label}: nine holes end the round: 24 points, +3, 8 holes of 9 at par`, JSON.stringify({ title: r.title, score: r.score, stats: r.stats }));
  const [parRow, strokeRow, resultRow] = r.rows;
  chk(r.caption === "Scorecard, 9 of 9 holes. E is even with par." && r.head.join() === "Hole,1,2,3,4,5,6,7,8,9,Total" && r.rows.map((x) => x[0]).join() === "Par,Strokes,Result" && r.rows.every((x) => x.length === 11)
    && resultRow.slice(1).join() === "E,+3,E,E,E,E,E,E,E,+3" && Number(strokeRow[10]) === Number(parRow[10]) + 3 && Number(parRow[10]) === parRow.slice(1, 10).reduce((n, x) => n + Number(x), 0), `${label}: the scorecard has a column a hole, with par, strokes and result, and the totals`, JSON.stringify(r.rows));
  chk(r.fit, `${label}: the scorecard fits its box, every figure whole`);
  if (label === "1440") {
    console.log("\n## 9. Screen readers");
    chk(r.said.some((t) => /^Hole 1 of 9, par \d+\. /.test(t)) && r.said.some((t) => t === "Wrong key.") && r.said.some((t) => /^Triple bogey: \d+ strokes on a par \d+\. Next hole\.$/.test(t)) && r.said.some((t) => /^(Round over|New personal best)\./.test(t)), "the live region says each hole and its text, a wrong key, each result, and the end", JSON.stringify(r.said.slice(-3)));
  }
  const m = ((await profile(p)).gameStats.byMode || {})[label === "1440" ? "golf-long" : "golf-short"] || {};
  chk(m.highScore === 24 && m.bestCount === 8 && m.rounds === 1, `${label}: the round is kept, its points the best`, JSON.stringify(m));
  chk(errors.length === 0, `${label}: no console errors`, errors.join(" | "));
  await ctx.close();
}

console.log("\n## 6. A new best");
{
  const { ctx, p, errors } = await game("short", { extra: { gameStats: { rounds: 1, totalCaught: 0, byMode: { "golf-short": { highScore: 20, rounds: 1, bestCount: 4 } } } } });
  for (let i = 0; i < 9; i++) await finishHole(p);
  await waitState(p, "end", 8000);
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, best: document.getElementById("gx-end-best").textContent }));
  const m = ((await profile(p)).gameStats.byMode || {})["golf-short"] || {};
  chk(/New personal best/.test(e.title) && /^Your last best was 20\.(?: (?:No service points[^.]*|\+[\d,]+ service points?, [\d,]+ this week)\.)?$/.test(e.best) && m.highScore === 27 && m.bestCount === 9, "a clean card, 27 points, beats a best of 20 and is kept", JSON.stringify({ e, m }));
  const ach = (await profile(p)).achievements || [];
  chk(ach.includes("game-golf-clean"), "a clean card earns Clean card", JSON.stringify(ach));
  const back = await p.goto(B + URL_, { waitUntil: "load" }).then(() => p.evaluate(() => document.querySelector('[data-gx-mode="short"] [data-gx-best]').textContent));
  chk(back.replace(/\s+/g, " ").includes("27"), "the short course's tab shows the best after a reload", back);
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 7. Reduced motion");
{
  const { ctx, p, errors } = await game("short", { reduced: true });
  const h = await finishHole(p);
  const anim = await p.evaluate(() => ({ reduced: document.getElementById("gx").hasAttribute("data-reduced"), moving: document.getAnimations().filter((a) => a.playState === "running" && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#gx-stage")).length }));
  chk(anim.reduced && !!h && h.card[0].over === 0 && anim.moving === 0, "a hole plays the same, and nothing on the stage moves", JSON.stringify(anim));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 8. A phone");
{
  const { ctx, p, errors } = await game("long", { view: { width: 390, height: 844 }, mobile: true });
  await until(p, (x) => x.hole === 0, 6000);
  const ui = await p.evaluate(() => {
    const pause = document.getElementById("game-pause").getBoundingClientRect();
    const t = document.querySelector(".gx-golf__text");
    const r = t.getBoundingClientRect(), st = document.getElementById("gx-stage").getBoundingClientRect();
    return { pw: Math.round(pause.width), ph: Math.round(pause.height), font: parseFloat(getComputedStyle(t).fontSize), inside: r.left >= st.left - 1 && r.right <= st.right + 1 && r.top >= st.top - 1 && r.bottom <= st.bottom + 1, overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  chk(ui.font >= 16 && ui.inside, "the text at 16 px or more, inside the stage", JSON.stringify(ui));
  chk(ui.pw >= 44 && ui.ph >= 44 && !ui.overflowX, "a 44 px Pause, and nothing sideways", JSON.stringify(ui));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();

  /* A hole that opens with a letter: a few open with a quotation mark. */
  let k = null, s0 = null;
  for (let i = 0; i < 8 && !/^[A-Za-z]/.test(s0 ? plainText(s0.text) : ""); i++) {
    if (k) await k.ctx.close();
    k = await game("short", { view: { width: 390, height: 844 }, mobile: true, extra: { preferences: { mobileKeyboard: true } } });
    s0 = await until(k.p, (x) => x.hole === 0 && !x.between, 6000);
  }
  const kb = await k.p.evaluate(() => {
    const vk = document.getElementById("tt-vkbd");
    return { on: !!vk, top: vk ? Math.round(vk.getBoundingClientRect().top) : 0, arena: Math.round(document.getElementById("gx-arena").getBoundingClientRect().bottom) };
  });
  /* The first letters, up to an apostrophe or a space, by their keys: a
     capital through the shift key. */
  const first = plainText(s0.text).match(/^[A-Za-z]+/)[0];
  let typed = 0;
  for (const ch of first) {
    const sel = `#tt-vkbd [data-k="${ch}"]`;
    if (await k.p.$(sel)) { await k.p.tap(sel); typed++; }
    else {
      const shift = await k.p.$('#tt-vkbd [data-k="shift"], #tt-vkbd [data-action="shift"]');
      if (shift) { await shift.tap(); const lower = await k.p.$(`#tt-vkbd [data-k="${ch}"], #tt-vkbd [data-k="${ch.toLowerCase()}"]`); if (lower) { await lower.tap(); typed++; } }
    }
  }
  await k.p.waitForTimeout(150);
  const s1 = await snap(k.p);
  chk(kb.on && kb.arena <= kb.top + 1 && s1.pos === first.length && s1.error === null, "with the site's typing keyboard, the arena ends above it and its keys type the hole", JSON.stringify({ ...kb, first, typed, pos: s1.pos, error: s1.error }));
  await k.ctx.close();
}

console.log("\n## 11. The daily course");
for (const [label, view, mobile] of [["1440", { width: 1440, height: 900 }, false], ["390", { width: 390, height: 844 }, true]]) {
  const { ctx, p, errors } = await game("daily", { view, mobile, rate: 8 });
  const today = await p.evaluate(() => new Date().toISOString().slice(0, 10));
  const s0 = await until(p, (x) => x.hole === 0 && !x.between, 6000);
  chk(!!s0 && s0.holes.join("|") === R.dailyCourse(pagesHoles.short, today).map((h) => h.text).join("|"), `${label}: today's nine holes are the date's`, s0 && s0.holes[0]);
  /* One slip, on the first hole. */
  await p.keyboard.type(wrongFor(s0.text[0]));
  await p.keyboard.press("Backspace");
  for (let i = 0; i < 9; i++) await finishHole(p);
  await waitState(p, "end", 10000);
  const card = () => p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, again: document.getElementById("gx-again").textContent.trim(), over: [...document.querySelectorAll("#gx-end-stats .gx-end__stat")].map((x) => x.textContent).join(";"), slots: [...document.querySelectorAll(".gx-camp")].length, wide: document.documentElement.scrollWidth > innerWidth }));
  const c1 = await card();
  const m1 = ((await profile(p)).gameStats.byMode || {})["golf-daily"] || {};
  chk(c1.title === "Today's course: 1 over par" && /Over par\+1/.test(c1.over) && !c1.wide, `${label}: its end card names the day's result`, JSON.stringify(c1));
  chk(m1.highScore === 26 && m1.rounds === 1, `${label}: the first round counts toward the best`, JSON.stringify(m1));
  chk(c1.slots === 0, `${label}: signed out, there is no camp's card`);
  if (label === "1440") {
    await p.click("#gx-again");
    await waitState(p, "play");
    const again = await until(p, (x) => x.hole === 0 && !x.between, 6000);
    chk(again.holes.join("|") === s0.holes.join("|"), "played again, it is the same nine holes");
    for (let i = 0; i < 9; i++) await finishHole(p);
    await waitState(p, "end", 10000);
    const c2 = await card();
    const m2 = ((await profile(p)).gameStats.byMode || {})["golf-daily"] || {};
    chk(c2.title === "Today's course again: even par" && m2.highScore === 26, "and a better score is practice: no new best", JSON.stringify({ c2, m2 }));
  }
  chk(errors.length === 0, `${label}: no console errors`, errors.join(" | "));
  await ctx.close();
}
{
  const { ctx, p } = await game("daily");
  await finishHole(p);
  await until(p, (x) => x.hole === 1 && !x.between, 6000);
  await p.click("#game-pause");
  await p.click("#gx-quit");
  await waitState(p, "end", 8000);
  const m = ((await profile(p)).gameStats.byMode || {})["golf-daily"] || {};
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, day: localStorage.getItem("gt:golf-daily"), again: document.getElementById("gx-again").textContent.trim() }));
  chk(e.title === "Round ended" && !m.highScore && !e.day, "ended after one hole, it sets no best and leaves the day's course to be played", JSON.stringify({ e, m }));
  await ctx.close();
}

console.log("\n## 12. The camp's card");
{
  const probe = await browser.newPage();
  await probe.goto(B + URL_, { waitUntil: "load" });
  const api = await probe.evaluate(() => (document.querySelector('meta[name="gt-api"]') || {}).content || "");
  await probe.close();
  if (!api) console.log("  (skipped: this build has no accounts)");
  else {
    const CAMP = { name: "Copper Ridge", color: "teal", members: [{ handle: "QuietHeron214", me: false, over: 0 }, { handle: "BraveOtter42", me: true, over: 0 }, { handle: "AmberFern7", me: false, over: 3 }, { handle: "BriskJuniper88", me: false, over: null }] };
    const TWO = { name: "Slow River", color: "red", members: [{ handle: "BraveOtter42", me: true, over: 0 }, { handle: "PlainWren5", me: false, over: 12 }] };
    const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    for (const [label, view, mobile, camps] of [["1440", { width: 1440, height: 900 }, false, [CAMP]], ["390", { width: 390, height: 844 }, true, [CAMP, TWO]]]) {
      const order = [];
      const { ctx, p, errors } = await game("daily", { view, mobile, start: false });
      /* A route of its own turns off the gates' quiet third-party hosts
         (scripts/lib/gate-browser.mjs), so analytics is answered here. */
      await p.route("https://cloud.umami.is/**", (rt) => rt.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
      await p.route(`${api.replace(/\/$/, "")}/**`, async (rt) => {
        const req = rt.request();
        if (req.method() === "OPTIONS") return rt.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        const j = (b) => rt.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(b) });
        if (u.pathname === "/auth/me") return j({ user: { id: "u-1", handle: "BraveOtter42" }, expiresAt: new Date(Date.now() + 864e5).toISOString() });
        if (u.pathname === "/lb/posting") return j({ on: true });
        if (u.pathname === "/lb/games/ticket") return j({ ticket: "T", seed: 7, board: "golf-daily", day: new Date().toISOString().slice(0, 10), posting: true });
        if (u.pathname === "/lb/games/submit") { order.push("submit"); return j({ accepted: true, board: "golf-daily", rank: 2, windows: [{ window: "day", improved: true, rank: 2, total: 5 }] }); }
        if (u.pathname === "/lb/games/golf-daily/camps") { order.push("camps"); return j({ day: "", version: 1, camps }); }
        return j({});
      });
      await p.evaluate(() => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: "BraveOtter42" }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })));
      await p.reload({ waitUntil: "load" });
      await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
      await p.evaluate(() => { window.__ttGameRate = 8; });
      if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
      await waitState(p, "play", 10000);
      for (let i = 0; i < 9; i++) await finishHole(p);
      await waitState(p, "end", 10000);
      await p.waitForSelector(".gx-camp", { timeout: 6000 }).catch(() => {});
      const read = () => p.evaluate(() => {
        const c = document.querySelector(".gx-camp");
        return c && {
          rows: [...c.querySelectorAll(".gx-camp__row")].map((li) => [li.children[0].textContent.trim(), li.children[1].textContent]),
          me: c.querySelectorAll(".is-me").length, pick: [...c.querySelectorAll("select option")].map((o) => o.textContent), pickH: Math.round((c.querySelector("select") || { getBoundingClientRect: () => ({ height: 44 }) }).getBoundingClientRect().height),
          below: c.getBoundingClientRect().top >= document.getElementById("gx-again").getBoundingClientRect().bottom,
          cut: [...c.querySelectorAll("*")].some((x) => x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).overflow !== "visible"), wide: document.documentElement.scrollWidth > innerWidth,
          board: document.getElementById("gx-end-board").textContent,
        };
      });
      const r = await read();
      chk(!!r && r.rows.length === 4 && r.rows.map((x) => x[1]).join() === "Even,Even,+3,No card yet" && r.rows[1][0] === "You" && r.me === 1 && /QuietHeron214/.test(r.rows[0][0]), `${label}: each member's strokes over par, you marked, and No card yet for the rest`, JSON.stringify(r));
      chk(order.join() === "submit,camps" && !!r && r.below && !r.cut && !r.wide, `${label}: read once the round has posted, under the buttons, nothing cut off`, JSON.stringify({ order, below: r && r.below }));
      chk(!!r && r.board === "Posted to Typing Golf, Daily: 2nd today.", `${label}: the line says where the round went`, r && r.board);
      if (camps.length > 1) {
        await p.selectOption(".gx-camp select", "1");
        const r2 = await read();
        chk(r.pick.join() === "Copper Ridge,Slow River" && r.pickH >= 44 && r2.rows.map((x) => x[1]).join() === "Even,+12", `${label}: in two camps, a menu chooses which`, JSON.stringify(r2));
      } else chk(!!r && !r.pick.length, `${label}: in one camp, there is nothing to choose`);
      chk(errors.length === 0, `${label}: no console errors`, errors.join(" | "));
      await ctx.close();
    }
  }
}

console.log("\n## 10. The text can be seen");
const lumOf = (rgb) => { const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lumOf(a), lumOf(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const scheme of ["light", "dark"]) {
  const { ctx, p } = await game("short", { scheme });
  await until(p, (x) => x.hole === 0, 6000);
  await p.keyboard.type("q");
  const r = await p.evaluate(() => {
    const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number).slice(0, 3);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = (getComputedStyle(e).backgroundColor.match(/[\d.]+/g) || []).map(Number); if (c.length >= 3 && (c.length < 4 || c[3] > 0.5)) return c.slice(0, 3); } return [255, 255, 255]; };
    const one = (sel) => { const e = document.querySelector(sel); return e ? { c: rgb(getComputedStyle(e).color), b: bgOf(e) } : null; };
    return { rest: one(".gx-golf__c:not(.is-done):not(.is-bad):not(.is-cur)"), cur: one(".gx-golf__c.is-cur, .gx-golf__c.is-bad + .gx-golf__c") };
  });
  const ok = r.rest && r.cur && ratio(r.rest.c, r.rest.b) >= 4.5 && ratio(r.cur.c, r.cur.b) >= 4.5;
  chk(ok, `${scheme}: the hole's text keeps 4.5:1 against the stage`, JSON.stringify({ rest: r.rest && +ratio(r.rest.c, r.rest.b).toFixed(1), cur: r.cur && +ratio(r.cur.c, r.cur.b).toFixed(1) }));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
