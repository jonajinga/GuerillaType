#!/usr/bin/env node
/* Ciphers (plans/guerrilla-theme.md, item 9; games/ciphers.js,
   games/ciphers-rules.js, src/_data/cipherLines.js): gate the game as
   it is played, in a real browser, not its markup.

     1. The cipher maker, in Node: a key maps the alphabet onto itself
        with no letter its own; the same cipher letter always stands for
        the same plain letter and two plain letters never share one;
        every sentence encodes and decodes back to itself; the given
        letters stay within their share and leave four or more to find.
     2. The reveal, in Node: a right key where a letter is hidden decodes
        it and shows it in every place it stands; a wrong key moves
        nothing; punctuation is passed over and never asked for; Enter
        shows the hidden letter at the cursor, and nothing else.
     3. The daily choice, in Node: the day is the UTC date; the same day
        gives the same line, key and given letters, every time; the days
        of a month give many different lines; a Classic round is five
        lines, none twice, shortest first.
     4. The lines and the word filter, in Node: every line is a proverb
        of the site's or one of the game's own, typeable on any keyboard,
        with ten letters or more to decode and no word over twelve
        letters; none holds a word the filter blocks, and a proverb that
        does is left out.
   With BASE_URL, in a browser, in the build it is served from (run it
   against both, GT_ACCOUNTS=1 and not; release-check lists it in
   BOTH_BUILDS):
     5. The page: /practice/ciphers/ is the game, in the games' shell,
        with Classic, Sprint and Daily, and no console errors; the games
        page shows it, a tile like the rest, with a row for each mode;
        the guide and the site map list it, and Play's panel does
        (without accounts; with them Compete's panel keeps All games),
        and it is not a large place anywhere.
     6. Playing Classic at 1440 and at 390: the cipher on the stage is
        the sentence's; a wrong key costs 5 points and moves nothing; a
        hidden letter typed shows in every place and joins the key;
        Enter shows one for no points; five dispatches end the round with
        a card of them, and the round is kept with its points as the best.
     7. Sprint ends at 60 seconds of game time with the dispatches
        decoded; Daily is the day's dispatch, the one Node makes for that
        date, and a second round of it the same day counts for no best.
     8. Screen readers hear the cipher spelled out, each reveal, the word
        at the cursor on "?", and the end.
     9. Reduced motion: nothing on the stage animates; without it, a
        letter shown on the paper fades in by opacity alone, while its
        drum turns.
    10. A phone (390 by 844, touch): letters at 16 px or more, every cell
        wholly on the stage, no word broken across lines, a 44 px Pause,
        nothing sideways; the site's typing keyboard plays it and never
        lights a hidden letter.
    11. The letters can be seen: in Light and Dark, the plain letters
        and the cipher letters keep 4.5:1 against the stage.
    12. Achievements: a round in each of the three modes earns Every
        channel, in a group of its own.

   Usage: node scripts/check-ciphers.mjs                (Node only)
          BASE_URL=http://127.0.0.1:8765 node scripts/check-ciphers.mjs */
import { fastest, inTime, lateness, sharpLines } from "./lib/stage-flash.mjs";
import { judging, leave } from "./lib/yardstick.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync } from "node:fs";
import { GUIDE_ALL, guideHrefAt } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.env.BASE_URL || "").replace(/\/$/, "");
const URL_ = "/practice/ciphers/";
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const timed = judging(chk);
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const R = await mod("src/assets/js/games/ciphers-rules.js");
const WF = await mod("src/assets/js/engine/wordfilter.js");
const cwd = process.cwd();
process.chdir(ROOT);
const POOL = (await mod("src/_data/cipherLines.js")).default;
process.chdir(cwd);
const letters = (t) => [...t.toLowerCase()].filter((c) => /[a-z]/.test(c));

console.log("\n## 1. The cipher maker");
{
  let deranged = true, bijective = true;
  for (let s = 1; s <= 500; s++) {
    const k = R.makeKey(R.seeded(s));
    const vals = Object.values(k);
    if (Object.entries(k).some(([p, c]) => p === c)) deranged = false;
    if (Object.keys(k).join("") !== R.ALPHABET || new Set(vals).size !== 26 || vals.some((c) => !R.ALPHABET.includes(c))) bijective = false;
  }
  chk(deranged && bijective, "500 keys: each maps a to z onto a to z, one to one, and no letter to itself");
  const bad = [];
  for (const line of POOL) {
    const d = R.dispatch(line, 0.5, R.seeded(R.hash(line.text)));
    const plain = [...d.text], ciph = [...d.cipher];
    const map = new Map(), back = new Map();
    let ok = plain.length === ciph.length;
    plain.forEach((p, i) => {
      if (!R.isLetter(p)) { if (ciph[i] !== p) ok = false; return; }
      const c = ciph[i], l = p.toLowerCase();
      if (c !== c.toUpperCase() || c.toLowerCase() === l) ok = false;
      if (map.has(c) && map.get(c) !== l) ok = false;
      if (back.has(l) && back.get(l) !== c) ok = false;
      map.set(c, l); back.set(l, c);
    });
    if (!ok || R.decode(d.cipher, d.key) !== d.text.toLowerCase()) bad.push(line.text);
  }
  chk(bad.length === 0, `every one of the ${POOL.length} sentences: the same cipher letter always stands for the same plain letter, no two for one, punctuation as it is, and it decodes back`, bad.slice(0, 3).join(" | "));
  const shares = [];
  let leftOk = true;
  for (const line of POOL) for (const share of [0.6, 0.45]) {
    const g = R.givenLetters(line.text, share, R.seeded(R.hash(line.text + share)));
    const ls = letters(line.text);
    const covered = ls.filter((l) => g.has(l)).length / ls.length;
    shares.push(covered);
    if (covered > share + 1e-9 || new Set(ls).size - g.size < 4) leftOk = false;
  }
  chk(leftOk, "the given letters never cover more than their share, and four letters or more are always left to find");
  chk(shares.reduce((a, b) => a + b, 0) / shares.length > 0.3, "and they give a real start: a third of the letters or more on average", (shares.reduce((a, b) => a + b, 0) / shares.length).toFixed(2));
}

console.log("\n## 2. The reveal");
{
  const key = R.makeKey(R.seeded(7));
  const d = { text: "Don't stop; go on.", key, cipher: R.encode("Don't stop; go on.", key), given: new Set(["d", "t"]) };
  const b = R.board(d);
  const o = "o";
  chk(b.want() === "d" && !b.hidden() && b.step("x") === "bad" && b.pos === 0, "a wrong key moves nothing");
  chk(b.step("D") === "ok" && b.want() === "o" && b.hidden(), "a given letter types as itself, either case, and the cursor moves on");
  chk(b.step(o) === "decode" && b.known.has("o") && b.found.has("o") && b.places("o") === 4, "a hidden letter typed is decoded, and known in all four of its places");
  chk(b.step("n") === "decode" && b.want() === "t" && b.pos === 4, "the apostrophe is passed over: the cursor goes from n to t");
  chk(b.step("'") === "ignore" && b.pos === 4, "a punctuation key is never asked for, and costs nothing");
  b.step("t");
  chk(b.want() === " " && b.step("s") === "bad" && b.step(" ") === "ok", "a space is typed as a space");
  chk(b.hidden() && b.hint() === "s" && b.hinted.has("s") && !b.found.has("s") && b.want() === "s" && b.hint() === null, "Enter shows the hidden letter at the cursor, as a hint and not a find, and the letter is still to type");
  for (const ch of b.rest()) b.step(ch);
  chk(b.done && b.rest() === "", "the semicolon and the period are passed over, and the dispatch is done");
  chk(R.typedKeys("Don't stop; go on.") === "dont stop go on", "the keys of a sentence: its letters, lower case, and its spaces");
  chk(R.speedPoints(0) === 100 && R.speedPoints(10000) === 80 && R.speedPoints(60000) === 0, "speed: 100 points less 2 a second, never below none");
  chk(R.spellCipher("AB, CD'E!") === "A B, C D E" && R.spellKnown("Don't", key, new Set(["d", "o"])) === `d, o, cipher ${key.n.toUpperCase()}, cipher ${key.t.toUpperCase()}`, "the spoken forms spell the cipher, and a word as far as it is known");
}

console.log("\n## 3. The daily choice");
{
  chk(R.utcDay(new Date("2026-11-24T23:30:00-05:00")) === "2026-11-25" && R.utcDay(new Date("2026-11-24T00:10:00Z")) === "2026-11-24", "the day is the UTC date");
  const a = R.dailyDispatch(POOL, "2026-11-24"), b = R.dailyDispatch(POOL, "2026-11-24");
  chk(a.text === b.text && a.cipher === b.cipher && [...a.given].join() === [...b.given].join(), "the same day, the same dispatch: its line, its cipher and its given letters", a.cipher);
  const month = Array.from({ length: 30 }, (_, i) => R.dailyDispatch(POOL, `2026-12-${String(i + 1).padStart(2, "0")}`));
  chk(new Set(month.map((x) => x.text)).size >= 20 && new Set(month.map((x) => x.cipher)).size >= 25, "thirty days give twenty different lines or more, each in its own cipher", new Set(month.map((x) => x.text)).size);
  const c = R.classicLines(POOL, R.seeded(3));
  chk(c.length === R.CLASSIC_DISPATCHES && new Set(c.map((l) => l.text)).size === 5 && c.every((l, i) => !i || l.text.length >= c[i - 1].text.length), "a Classic round: five lines, none twice, shortest first");
  chk(R.GIVEN.classic.every((s, i) => !i || s < R.GIVEN.classic[i - 1]), "and fewer letters given at each dispatch", R.GIVEN.classic.join());
}

console.log("\n## 4. The lines and the word filter");
{
  const proverbs = JSON.parse(readFileSync(join(ROOT, "src/data/proverbs.json"), "utf8")).proverbs.map((p) => p.text.replace(/’/g, "'"));
  const pset = new Set(proverbs);
  const own = POOL.filter((l) => l.by === "A dispatch"), prov = POOL.filter((l) => l.by === "A proverb");
  chk(prov.length >= 100 && prov.every((l) => pset.has(l.text)) && own.length >= 20 && own.length + prov.length === POOL.length, `${prov.length} proverbs of the site's and ${own.length} lines of the game's own`);
  const shape = POOL.filter((l) => !/^[A-Za-z ,.;!?']+$/.test(l.text) || new Set(letters(l.text)).size < 10 || l.text.split(" ").some((w) => w.replace(/[^A-Za-z]/g, "").length > 12) || /\s\s/.test(l.text));
  chk(shape.length === 0, "every line types on any keyboard, has ten letters or more to decode, and no word over twelve letters", shape.map((l) => l.text).join(" | "));
  const dirty = POOL.filter((l) => WF.blockedIn(l.text).length);
  chk(dirty.length === 0, "no line holds a word the word filter blocks", dirty.map((l) => l.text).join(" | "));
  /* The filter is applied, not merely passed: a proverb that would
     otherwise qualify and holds a blocked word is not in the pool. */
  /* Since the game boards (plans/boards.md, "Game boards") the rules
     that build the pool are games/pools.js, which the account service
     shares; cipherLines.js reads the file and hands it over. */
  const src = readFileSync(join(ROOT, "src/_data/cipherLines.js"), "utf8") + readFileSync(join(ROOT, "src/assets/js/games/pools.js"), "utf8");
  const would = proverbs.filter((t) => /^[A-Za-z ,.;!?']+$/.test(t) && t.length >= 24 && t.length <= 60 && WF.blockedIn(t).length);
  chk(/blockedIn\(t\)\.length === 0/.test(src) && would.every((t) => !POOL.some((l) => l.text === t)), `the pool is built through the filter (${would.length} proverb${would.length === 1 ? "" : "s"} of the right shape left out for it)`);
  const strings = (readFileSync(join(ROOT, "src/assets/js/games/ciphers.js"), "utf8") + readFileSync(join(ROOT, "src/assets/js/games/ciphers-rules.js"), "utf8")).match(/"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g) || [];
  chk(WF.blockedIn(strings.join(" ")).length === 0, "the game's own words pass it too");
}

if (!BASE) {
  console.log("\n(The browser sections, 5 to 12, need a built site: serve _site and set BASE_URL.)");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const B = BASE;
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

async function game(mode = "classic", { view = { width: 1440, height: 900 }, mobile = false, reduced = false, scheme = "light", extra = {}, start = true, rate = 4, keep = false } = {}) {
  const ctx = await browser.newContext({ viewport: view, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: reduced ? "reduce" : "no-preference", colorScheme: scheme });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 300)));
  /* In the build with accounts every finished round posts to the account
     service's /totals/run (engine/site-totals.js, release 158). This gate
     starts no service, so with none of another gate's up the post is
     refused and the console says so. That one refused post is not the
     game's error. (A route would answer it, but a route turns off the
     gates' quiet third-party hosts, scripts/lib/gate-browser.mjs.) */
  p.on("console", (m) => { if (m.type() === "error" && !(/ERR_CONNECTION_REFUSED/.test(m.text()) && /\/totals\/run$/.test(m.location().url || ""))) errors.push(m.text().slice(0, 200)); });
  await p.goto(B + URL_, { waitUntil: "load" });
  if (!keep) await freshProfile(p, extra);
  const resp = await p.goto(B + URL_ + (mode === "classic" ? "" : "?mode=" + mode), { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  await p.evaluate(() => { window.__gtLive = []; const l = document.getElementById("gx-live"); /* Every record, not the region's last text: two lines said in one
     task (a dispatch, then its first reveal) arrive as one callback. */
  new MutationObserver((recs) => { for (const r of recs) { const t = r.type === "characterData" ? r.target.data : [...r.addedNodes].map((n) => n.textContent).join(""); if (t) window.__gtLive.push(t); } }).observe(l, { childList: true, characterData: true, subtree: true }); });
  if (start) {
    await p.evaluate((r) => { window.__ttGameRate = r; }, rate);
    if (mobile) await p.tap("#game-start"); else await p.click("#game-start");
    await waitState(p, "play");
  }
  return { ctx, p, errors, resp };
}
/* Type the rest of the dispatch, and wait for it to be decoded. */
async function finishDispatch(p) {
  const s = await until(p, (x) => !x.between && x.index >= 0 && x.rest, 8000);
  if (!s) return null;
  await p.keyboard.type(s.rest, { delay: 2 });
  return until(p, (x) => x.card.length > s.card.length, 4000);
}
const wrongFor = (c) => "qzxj".split("").find((x) => x !== c);

console.log("\n## 5. The page");
{
  const { ctx, p, errors, resp } = await game("classic", { start: false });
  const d = await p.evaluate(() => ({
    title: document.title, slug: document.body.dataset.page, game: window.__ttGame.id,
    modes: [...document.querySelectorAll("[data-gx-mode]")].map((b) => b.dataset.gxMode),
    howto: (document.querySelector('#gx-start .info-btn[href^="/guide/"]') || document.body).getAttribute("href"),
    lines: JSON.parse(document.getElementById("gx-ciphers").textContent),
  }));
  chk(resp.status() === 200 && /Ciphers/.test(d.title) && d.slug === "practice-ciphers" && d.game === "ciphers", `${URL_} is Ciphers, in the games' shell`, JSON.stringify({ ...d, lines: undefined }));
  chk(d.modes.join() === "classic,sprint,daily" && d.howto === await guideHrefAt("ciphers", B), "three modes, Classic, Sprint and Daily, and How to play in the guide", JSON.stringify(d.modes));
  chk(JSON.stringify(d.lines) === JSON.stringify(POOL), "the page carries the game's lines, the ones Node made");
  await p.goto(B + "/games/", { waitUntil: "load" });
  const g = await p.evaluate(() => ({ feature: document.querySelectorAll(".game-feature").length, tile: !!document.querySelector('.game-grid > .game-tile[data-game-id="ciphers"]'), href: document.querySelector('.game-item[data-game-id="ciphers"]').getAttribute("href") }));
  chk(g.feature === 0 && g.tile && g.href === "/practice/ciphers/", "the games page shows it as a tile like the rest, never large, that opens it", JSON.stringify(g));
  await p.goto(B + GUIDE_ALL, { waitUntil: "load" });
  const gd = await p.evaluate(() => { const article = (id) => { const h = document.getElementById(id); let t = "", n = h && h.nextElementSibling; while (n && n.tagName !== h.tagName) { t += " " + n.textContent; n = n.nextElementSibling; } return { h: !!h, text: t }; }; return article("ciphers"); });
  chk(gd.h && gd.text.length > 200 && /cipher letter/.test(gd.text) && /Enter/.test(gd.text) && /midnight UTC/.test(gd.text), "the guide explains it", JSON.stringify({ h: gd.h, n: gd.text.length }));
  const html = await (await fetch(B + "/sitemap/")).text().catch(() => "");
  chk(/href="?\/practice\/ciphers\/"?[ >]/.test(html), "the site map links it");
  /* Play's page is Games itself since release 375, checked above, and
     /menu/play/ is a redirect. Without accounts Play's panel in the
     header lists the game as a row of its Games group, not among large
     places (the panels have had none since release 188). With accounts
     the games are Compete's last group (release 385): its panel names
     the first two and All games, which holds this one, so the panel
     lists Ciphers nowhere and All games once, and there is no Play. */
  const m = await p.evaluate(() => {
    const play = document.getElementById("section-panel-play");
    const a = [...document.querySelectorAll('#section-panel-play a[href="/practice/ciphers/"]')];
    const group = (x) => { const l = x.closest("ul").getAttribute("aria-labelledby"); const h = l && document.getElementById(l); return h ? h.textContent.trim() : ""; };
    return { play: !!play, n: a.length, big: a.some((x) => x.closest("[class*='lead'], [class*='big']")), group: a.map(group),
      inCompete: document.querySelectorAll('#section-panel-compete a[href="/practice/ciphers/"]').length,
      all: [...document.querySelectorAll('#section-panel-compete a[href="/games/"]')].map(group) };
  });
  /* The menus' contents (the owner, December 10, 2026; src/_data/
     navigation.js, GAME_PLACE): Play's panel is two groups of games,
     Arcade and Race and puzzle, and Ciphers is a row of the second. */
  if (m.play) chk(m.n === 1 && !m.big && m.group.join() === "Race and puzzle", "Play's panel lists it once, a row of its Race and puzzle group, not among large places", JSON.stringify(m));
  else chk(m.inCompete === 0 && m.all.join() === "Games", "with accounts there is no Play: Compete's panel keeps All games, which holds it, in its Games group, and does not name it", JSON.stringify(m));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

for (const [label, view, mobile] of [["1440", { width: 1440, height: 900 }, false], ["390", { width: 390, height: 844 }, true]]) {
  console.log(`\n## 6. Playing Classic (${label})`);
  const { ctx, p, errors } = await game("classic", { view, mobile });
  const s0 = await until(p, (x) => x.index === 0 && !x.between, 6000);
  const shown = await p.evaluate(() => [...document.querySelectorAll(".gx-ciph__cell:not(.is-space):not(.is-mark) .gx-ciph__c")].map((e) => e.textContent).join(""));
  chk(!!s0 && s0.total === 5 && s0.lines.length === 5 && shown === s0.cipher.replace(/[^A-Z]/g, ""), `${label}: dispatch 1 of 5, its cipher on the stage under its letters`, JSON.stringify(s0 && { text: s0.text, cipher: s0.cipher }));
  /* Two right keys, then a wrong one. */
  await p.keyboard.type(s0.rest.slice(0, 2));
  const a = await snap(p);
  const w = wrongFor(a.rest[0]);
  await p.keyboard.type(w);
  const b = await snap(p);
  chk(b.wrong === a.wrong + 1 && b.pos === a.pos && b.points === Math.max(0, a.points - 5) && b.rest === a.rest, `${label}: a wrong key (${w}) is counted, costs 5 points and moves nothing`, JSON.stringify({ before: a.points, after: b.points, pos: b.pos }));
  /* Type on to the first hidden letter, then decode it. */
  let s = await snap(p);
  while (s && !s.hidden && s.rest) { await p.keyboard.type(s.rest[0]); s = await snap(p); }
  const want = s.rest[0];
  const places = [...s.text.toLowerCase()].filter((c) => c === want).length;
  await p.keyboard.type(want);
  const r = await snap(p);
  const dom = await p.evaluate((want) => {
    const cells = [...document.querySelectorAll(".gx-ciph__cell:not(.is-space):not(.is-mark)")];
    return { shown: cells.filter((c) => c.querySelector(".gx-ciph__p").textContent.toLowerCase() === want).length, key: [...document.querySelectorAll(".gx-ciph__pair")].map((x) => x.textContent) };
  }, want);
  chk(r.found === s.found + 1 && r.points === s.points + 10 + 25 && dom.shown === places && dom.key.includes(s.key[want].toUpperCase() + want), `${label}: a hidden letter typed (${want}) shows in all its ${places} places, joins the key, and scores 10 and 25`, JSON.stringify({ dom, pts: [s.points, r.points] }));
  /* Enter on the next hidden letter, if this dispatch has one. */
  s = await snap(p);
  while (s && !s.hidden && s.rest) { await p.keyboard.type(s.rest[0]); s = await snap(p); }
  if (s && s.hidden) {
    const h = s.rest[0];
    await p.keyboard.press("Enter");
    const e = await snap(p);
    chk(e.hints === s.hints + 1 && e.points === s.points && e.known.includes(h) && e.pos === s.pos && !e.hidden, `${label}: Enter shows the hidden letter (${h}) for no points, and it is still to type`, JSON.stringify({ hints: e.hints, points: e.points }));
  }
  if (label === "1440") {
    await p.keyboard.type("?");
    await p.waitForTimeout(80);
  }
  for (let i = 0; i < 6 && (((await snap(p)) || {}).card || []).length < 5; i++) await finishDispatch(p);
  const ended = await waitState(p, "end", 10000);
  await p.waitForTimeout(200);
  const last = await snap(p);
  const e = await p.evaluate(() => ({
    title: document.getElementById("gx-end-title").textContent, score: document.getElementById("gx-end-score").textContent.trim(),
    stats: Object.fromEntries([...document.querySelectorAll("#gx-end-stats .gx-end__stat")].map((x) => [x.querySelector("dt").textContent, x.querySelector("dd").textContent])),
    caption: (document.querySelector("#gx-end-card caption") || {}).textContent,
    head: [...document.querySelectorAll("#gx-end-card thead th")].map((x) => x.textContent),
    rows: [...document.querySelectorAll("#gx-end-card tbody tr")].map((tr) => [...tr.children].map((x) => x.textContent)),
    focus: document.activeElement && document.activeElement.id, said: window.__gtLive.slice(),
  }));
  chk(ended && e.focus === "gx-again" && e.stats.Dispatches === "5 of 5" && e.stats["Wrong keys"] === "1" && e.caption === "Dispatches decoded" && e.head.join() === "Dispatch,Time,Wrong keys,Points" && e.rows.length === 5, `${label}: five dispatches end the round, with a card of them`, JSON.stringify({ title: e.title, stats: e.stats, rows: e.rows.length }));
  const m = ((await profile(p)).gameStats.byMode || {})["ciphers-classic"] || {};
  chk(m.rounds === 1 && m.bestCount === 5 && m.highScore > 0 && e.score.replace(/\D/g, "") === String(m.highScore), `${label}: the round is kept, its points the best`, JSON.stringify(m));
  if (label === "1440") {
    console.log("\n## 8. Screen readers");
    chk(e.said.some((t) => /^Dispatch 1 of 5\. \d+ words, \d+ letters to find\. In cipher: [A-Z](?: [A-Z])*(?:, [A-Z](?: [A-Z])*)*\.$/.test(t)), "each dispatch is said, with its cipher spelled out", e.said.find((t) => /^Dispatch 1/.test(t)));
    chk(e.said.some((t) => /^[A-Z] is [a-z]: \d+ places?\.$/.test(t)), "each reveal is said: the cipher letter, the plain letter and its places");
    /* None is lost to the line after it, however fast the keys come: one
       for each dispatch, one for each letter found or shown, one for each
       sentence decoded. */
    const count = (re) => e.said.filter((t) => re.test(t)).length;
    const got = { dispatches: count(/^Dispatch \d of 5\. /), found: count(/^[A-Z] is [a-z]: \d+ places?\.$/), shown: count(/^[A-Z] is [a-z]: \d+ places?\. Shown, for no points\.$/), decoded: count(/^Decoded: /) };
    chk(got.dispatches === 5 && got.found === Number(e.stats["Letters decoded"]) && got.shown === Number(e.stats.Hints) && got.decoded === 5, "every line is said, none lost to the one after it", JSON.stringify({ got, stats: e.stats }));
    chk(e.said.some((t) => /^Word \d+ of \d+: /.test(t)), "\"?\" reads the word at the cursor, as far as it is known");
    chk(e.said.some((t) => /^Decoded: /.test(t)) && /^(Round over|New personal best)\./.test(e.said[e.said.length - 1]), "each decoded sentence is read, and the end", e.said[e.said.length - 1]);
  }
  chk(errors.length === 0, `${label}: no console errors`, errors.join(" | "));
  await ctx.close();
}

console.log("\n## 7. Sprint and Daily");
{
  const { ctx, p, errors } = await game("sprint", { rate: 8 });
  await finishDispatch(p);
  /* The game's own clock, read while it still runs: at the end the
     shell's card takes the stage, and the game's snapshot goes with it. */
  let left = 60000;
  for (let i = 0; i < 60; i++) { const x = await snap(p); if (!x || x.sprintLeft == null) break; left = Math.min(left, x.sprintLeft); if (left <= 0) break; await p.waitForTimeout(250); }
  const ended = await waitState(p, "end", 15000);
  const s = { sprintLeft: left };
  const m = ((await profile(p)).gameStats.byMode || {})["ciphers-sprint"] || {};
  /* The clock is read every 250 ms at eight times game speed, so its
     last reading may be up to 2 seconds of game time before the end. */
  const ms = (await snap(p)).gameMs;
  chk(ms >= 60000 && ms <= 60401, "Sprint lasts 60 seconds, the pause after a dispatch among them", Math.round(ms));
  chk(ended && s.sprintLeft <= 2500 && m.bestCount >= 1 && m.rounds === 1, "Sprint ends at 60 seconds of game time, with the dispatches decoded kept", JSON.stringify({ left: s.sprintLeft, m }));
  chk(errors.length === 0, "Sprint: no console errors", errors.join(" | "));
  await ctx.close();
}
{
  const { ctx, p, errors } = await game("daily", { extra: { gameStats: { rounds: 2, totalCaught: 0, byMode: { "ciphers-classic": { rounds: 1 }, "ciphers-sprint": { rounds: 1 } } } } });
  const s0 = await until(p, (x) => x.index === 0 && !x.between, 6000);
  const want = R.dailyDispatch(POOL, R.utcDay());
  chk(!!s0 && s0.text === want.text && s0.cipher === want.cipher && s0.given.slice().sort().join() === [...want.given].sort().join() && s0.day === R.utcDay(), "Daily is the day's dispatch: the line, the cipher and the given letters Node makes for the UTC date", JSON.stringify({ text: s0 && s0.text, want: want.text }));
  await finishDispatch(p);
  await waitState(p, "end", 8000);
  const prof = await profile(p);
  const m1 = (prof.gameStats.byMode || {})["ciphers-daily"] || {};
  chk(m1.highScore > 0 && m1.bestCount === 1, "the first round of the day sets the best", JSON.stringify(m1));
  console.log("\n## 12. Achievements");
  chk((prof.achievements || []).includes("ciphers-all-modes"), "a round in each of the three modes earns Every channel", JSON.stringify(prof.achievements));
  await p.evaluate(() => { window.__ttGameRate = 4; });
  await p.click("#gx-again");
  await waitState(p, "play");
  const s1 = await until(p, (x) => x.index === 0 && !x.between, 6000);
  /* Typed slowly this time, so a better score would be no surprise. */
  await finishDispatch(p);
  await waitState(p, "end", 8000);
  const e = await p.evaluate(() => document.getElementById("gx-end-title").textContent);
  const m2 = ((await profile(p)).gameStats.byMode || {})["ciphers-daily"] || {};
  chk(s1.replay && s1.text === s0.text && e === "Today's dispatch, played again" && m2.highScore === m1.highScore && m2.rounds === 2, "a second round the same day is the same dispatch, for practice: it sets no best", JSON.stringify({ e, m2 }));
  chk(errors.length === 0, "Daily: no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 9. Reduced motion");
for (const reduced of [true, false]) {
  const { ctx, p, errors } = await game("classic", { reduced });
  let s = await until(p, (x) => x.index === 0 && !x.between, 6000);
  while (s && !s.hidden && s.rest) { await p.keyboard.type(s.rest[0]); s = await snap(p); }
  await p.keyboard.type(s.rest[0]);
  /* With less motion nothing on the stage moves, the machine included. With
     it, a drum turns and the paper's letters only fade. */
  const a = await p.evaluate((where) => {
    const on = document.getAnimations().filter((x) => x.effect && x.effect.target && x.effect.target.closest && x.effect.target.closest(where));
    return { reduced: document.getElementById("gx").hasAttribute("data-reduced"), n: on.length, props: [...new Set(on.flatMap((x) => x.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((q) => !["offset", "computedOffset", "easing", "composite"].includes(q)))))] };
  }, reduced ? "#gx-stage" : ".gx-ciph__paper");
  if (reduced) chk(a.reduced && a.n === 0, "with reduced motion, a reveal moves and fades nothing on the stage", JSON.stringify(a));
  else chk(a.n >= 1 && a.props.join() === "opacity", "without it, a revealed letter fades in, by opacity alone", JSON.stringify(a));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 10. A phone");
{
  const { ctx, p, errors } = await game("classic", { view: { width: 390, height: 844 }, mobile: true });
  /* The longest line of the round, to test the wrapping. */
  for (let i = 0; i < 4; i++) await finishDispatch(p);
  await until(p, (x) => x.index === 4 && !x.between, 6000);
  const ui = await p.evaluate(() => {
    const pause = document.getElementById("game-pause").getBoundingClientRect();
    const st = document.getElementById("gx-stage").getBoundingClientRect();
    const cells = [...document.querySelectorAll(".gx-ciph__cell")];
    const words = [...document.querySelectorAll(".gx-ciph__w")];
    return {
      pw: Math.round(pause.width), ph: Math.round(pause.height),
      font: parseFloat(getComputedStyle(document.querySelector(".gx-ciph__text")).fontSize),
      inside: cells.every((c) => { const r = c.getBoundingClientRect(); return r.left >= st.left - 1 && r.right <= st.right + 1; }),
      whole: words.every((w) => new Set([...w.querySelectorAll(".gx-ciph__cell:not(.is-space)")].map((c) => Math.round(c.getBoundingClientRect().top))).size === 1),
      lines: new Set(words.map((w) => Math.round(w.getBoundingClientRect().top))).size,
      overflowX: document.documentElement.scrollWidth > innerWidth,
    };
  });
  chk(ui.font >= 16 && ui.inside && ui.whole, "letters at 16 px or more, every cell on the stage, no word broken across lines", JSON.stringify(ui));
  chk(ui.pw >= 44 && ui.ph >= 44 && !ui.overflowX, "a 44 px Pause, and nothing sideways", JSON.stringify(ui));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();

  const k = await game("classic", { view: { width: 390, height: 844 }, mobile: true, extra: { preferences: { mobileKeyboard: true } } });
  let s = await until(k.p, (x) => x.index === 0 && !x.between, 6000);
  const lit = async () => k.p.evaluate(() => [...document.querySelectorAll("#tt-vkbd .is-next[data-k]")].map((x) => x.dataset.k));
  const kb = await k.p.evaluate(() => { const vk = document.getElementById("tt-vkbd"); return { on: !!vk, top: vk ? Math.round(vk.getBoundingClientRect().top) : 0, arena: Math.round(document.getElementById("gx-arena").getBoundingClientRect().bottom) }; });
  let typed = 0, litHidden = [];
  for (let i = 0; i < 40 && s && s.rest && !s.between; i++) {
    const ch = s.rest[0];
    if (s.hidden) { const l = await lit(); if (l.includes(ch)) litHidden.push(ch); }
    const sel = ch === " " ? '#tt-vkbd [data-k=" "], #tt-vkbd [data-k="space"]' : `#tt-vkbd [data-k="${ch}"]`;
    if (!(await k.p.$(sel))) break;
    await k.p.tap(sel);
    typed++;
    s = await snap(k.p);
  }
  chk(kb.on && kb.arena <= kb.top + 1 && typed >= 10 && s.wrong === 0, "with the site's typing keyboard, the arena ends above it and its keys type the dispatch", JSON.stringify({ ...kb, typed, wrong: s && s.wrong }));
  chk(litHidden.length === 0, "and it never lights the answer to a hidden letter", litHidden.join());
  await k.ctx.close();
}

console.log("\n## 11. The letters can be seen");
const lumOf = (rgb) => { const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lumOf(a), lumOf(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const scheme of ["light", "dark"]) {
  const { ctx, p } = await game("classic", { scheme, reduced: true });
  let s = await until(p, (x) => x.index === 0 && !x.between, 6000);
  while (s && !s.hidden && s.rest) { await p.keyboard.type(s.rest[0]); s = await snap(p); }
  await p.keyboard.type(s.rest[0]);
  const r = await p.evaluate(() => {
    const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number).slice(0, 3);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = (getComputedStyle(e).backgroundColor.match(/[\d.]+/g) || []).map(Number); if (c.length >= 3 && (c.length < 4 || c[3] > 0.5)) return c.slice(0, 3); } return [255, 255, 255]; };
    const one = (sel) => { const e = document.querySelector(sel); return e ? { c: rgb(getComputedStyle(e).color), b: bgOf(e) } : null; };
    return { given: one(".gx-ciph__cell.is-given:not(.is-cur) .gx-ciph__p"), found: one(".gx-ciph__cell.is-found .gx-ciph__p"), cipher: one(".gx-ciph__cell:not(.is-cur):not(.is-space):not(.is-mark) .gx-ciph__c"), cur: one(".gx-ciph__cell.is-cur .gx-ciph__c"), key: one(".gx-ciph__kc") };
  });
  const each = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ? +ratio(v.c, v.b).toFixed(1) : null]));
  chk(Object.values(each).every((v) => v !== null && v >= 4.5), `${scheme}: the given, found and cipher letters, and the key, keep 4.5:1 against the stage`, JSON.stringify(each));
  await ctx.close();
}

/* The fastest typing, 35 ms between keys, with everything at its fullest: nothing
   may flash more than twice in a second. */
{
  const r = await fastest(browser, B + "/practice/ciphers/");
  chk(r.typed > 30 && r.frames >= 20 && r.light <= 2 && r.red <= 2, "typed as fast as can be, nothing flashes more than twice in a second", JSON.stringify(r));
  const s = await fastest(browser, B + "/practice/ciphers/", { wide: 390, tall: 844 });
  chk(s.typed > 30 && s.frames >= 20 && s.light <= 2 && s.red <= 2, "nor on a phone, where small pictures move", JSON.stringify(s));
}
/* A phone with its keyboard up, slowed four times: the median key is seen in
   40 ms, and the slowest twentieth in under 100. */
{
  const r = await lateness(browser, B + "/practice/ciphers/");
  timed(r.keys > 15 && inTime(r), "at 390 by 500, slowed four times, a key is seen in time", JSON.stringify(r), r.reads);
  for (const [ok, what, r2] of await sharpLines(browser, B + "/practice/ciphers/")) chk(ok, what, JSON.stringify(r2));
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
leave(fail, timed.owed);
