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
        and holds the cursor (nothing more types) until Backspace takes
        it out, which is one stroke over par. Backspace over a right
        letter costs a stroke, and so does retyping it.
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
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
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
  chk(d.modes.join() === "short,long" && d.howto === await guideHrefAt("typing-golf", B), "two courses, short and long, and How to play in the guide", JSON.stringify(d.modes));
  chk(JSON.stringify(d.holes) === JSON.stringify(pagesHoles), "the page carries the courses' holes");
  await p.goto(B + "/games/", { waitUntil: "load" });
  const g = await p.evaluate(() => ({ card: !!document.querySelector('.game-item[data-game-id="golf"] a[href="/practice/typing-golf/"]'), rows: [...document.querySelectorAll('.game-item[data-game-id="golf"] .game-mode')].map((a) => a.getAttribute("href")) }));
  chk(g.card && g.rows.join() === "/practice/typing-golf/,/practice/typing-golf/?mode=long", "the games page lists it, a row for each course", JSON.stringify(g));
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
  await p.keyboard.type(plainText(a.text.slice(3, 5)));
  const c = await snap(p);
  chk(b.error === w && b.pos === 3 && b.wrong === a.wrong + 1 && b.strokes === 3, `${label}: a wrong key (${w}) is counted, shown, and is no stroke`, JSON.stringify({ error: b.error, pos: b.pos, wrong: b.wrong }));
  const shown = await p.evaluate(() => { const e = document.querySelector(".gx-golf__c.is-bad"); return e ? { text: e.textContent, dash: getComputedStyle(e).textDecorationLine } : null; });
  chk(!!shown && shown.text.replace(/ /, " ") === w && /line-through/.test(shown.dash) && c.pos === 3 && c.wrong === b.wrong + 2 && c.error === w, `${label}: it stands in the text, struck through, and nothing more types until it is out`, JSON.stringify({ shown, pos: c.pos, wrong: c.wrong }));
  await p.keyboard.press("Backspace");
  const d = await snap(p);
  chk(d.error === null && d.pos === 3 && d.strokes === 4 && d.over === 1, `${label}: Backspace takes it out, one stroke over par`, JSON.stringify({ error: d.error, strokes: d.strokes, over: d.over }));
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
    foot: [...document.querySelectorAll("#gx-end-card tfoot tr > *")].map((x) => x.textContent),
    focus: document.activeElement && document.activeElement.id, said: window.__gtLive.slice(),
  }));
  chk(ended && r.focus === "gx-again" && r.score.startsWith("24") && r.stats["Over par"] === "+3" && r.stats["Holes at par"] === "8 of 9", `${label}: nine holes end the round: 24 points, +3, 8 holes of 9 at par`, JSON.stringify({ title: r.title, score: r.score, stats: r.stats }));
  chk(r.caption === "Scorecard, 9 of 9 holes" && r.head.join() === "Hole,Par,Strokes,Result" && r.rows.length === 9 && r.rows[1][3] === "Triple bogey" && r.rows[0][3] === "Par" && r.foot[0] === "Total" && r.foot[3] === "+3" && Number(r.foot[2]) === Number(r.foot[1]) + 3, `${label}: the scorecard has a row a hole, with par, strokes and result, and the totals`, JSON.stringify({ rows: r.rows.slice(0, 2), foot: r.foot }));
  if (label === "1440") {
    console.log("\n## 9. Screen readers");
    chk(r.said.some((t) => /^Hole 1 of 9, par \d+\. /.test(t)) && r.said.some((t) => t === "Wrong key. Backspace takes it out.") && r.said.some((t) => /^Triple bogey: \d+ strokes on a par \d+\. Next hole\.$/.test(t)) && r.said.some((t) => /^(Round over|New personal best)\./.test(t)), "the live region says each hole and its text, a wrong key, each result, and the end", JSON.stringify(r.said.slice(-3)));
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

  const k = await game("short", { view: { width: 390, height: 844 }, mobile: true, extra: { preferences: { mobileKeyboard: true } } });
  const s0 = await until(k.p, (x) => x.hole === 0 && !x.between, 6000);
  const kb = await k.p.evaluate(() => {
    const vk = document.getElementById("tt-vkbd");
    return { on: !!vk, top: vk ? Math.round(vk.getBoundingClientRect().top) : 0, arena: Math.round(document.getElementById("gx-arena").getBoundingClientRect().bottom) };
  });
  /* The first word, by its keys: a capital through the shift key. */
  const first = plainText(s0.text).split(" ")[0].replace(/[^A-Za-z]/g, "");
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
