#!/usr/bin/env node
/* Skyline Guard (release 127; games/skyline.js, games/skyline-rules.js).
   For two days, December 22 and 23, 2026, it was a mode of Catch the
   Word, and check-guard.mjs was its gate. This one gates the game
   as it is played, in a real browser, not its markup.

     1. The rules, in Node: six towers (`city` in the code), three each side of the launcher;
        the pace builds with the wave alone; a new word falls on a
        standing tower, the least aimed at; English 1k serves the game.
     2. The page: /practice/guard/ is the game, in the games'
        shell, with Classic and Sprint, and no console errors; the games
        page, the site map and the guide list it; Word Snake and Word
        Stack, retired, are on none of them.
     3. Typing a falling word destroys that word, and only it, and scores
        10 points a letter; the launcher turned and fired, and the word
        broke when the shot arrived. A wrong key is counted, not typed, and scores
        nothing; Enter lets go of a word.
     4. A word that lands brings down the tower under it; in Classic the
        sixth ends the round on the end screen, with the results.
     5. Sprint ends at two minutes of game time (Playwright's clock); a
        better score than the last is saved, shown as a new personal
        best, kept after a reload, and marked with the shell's fireworks.
     6. Reduced motion: no turn, shot or burst is drawn, the words fall in steps, and the round still plays.
     7. The word filter: over a whole round every word on screen passes
        it, a blocked word among the person's missed words never comes
        up, and with Spanish chosen the words are clean Spanish.
     8. At 390 by 844 (touch) and at 1440 by 900: words at 16 px or more,
        every word's plate wholly on the stage, the towers on it, a 44 px
        Pause, nothing sideways; at 390 the site's typing keyboard plays it.
     9. The words can be seen: in Light and Dark, each plate on the
        canvas has ink at 3:1 or more from its paper.
    10. Screen readers hear each new word, a tower hit with the towers
        left, a wave, and the end.

    11. What came back with it: the boards, missions and achievements by
        the keys they always had; the bests set in the days it was Guard;
        and every old link, to the first page and to the mode, leads here
        and never round in a circle.

   Run against both builds (release-check lists it in BOTH_BUILDS).
   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-skyline-guard.mjs */
import { chromium, THIRD_PARTY_HOSTS } from "./lib/gate-browser.mjs";
import { pathToFileURL, fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { GUIDE_ALL, guideHrefAt } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const ORIGIN = new URL(B).origin;
const URL_ = "/practice/guard/";
const SHOTS = process.env.SHOTS || "";
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" ? "  " + String(extra).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const mod = (p) => import(pathToFileURL(resolve(ROOT, p)).href);

globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const R = await mod("src/assets/js/games/skyline-rules.js");
const WF = await mod("src/assets/js/engine/wordfilter.js");
const { BLOCKED_BY_LANG } = await mod("src/assets/js/engine/wordfilter-langs.js");
const G = await mod("src/assets/js/games/words.js");
const blocked = (w, lang = "en") => (lang === "en" ? WF.isBlocked(w) : WF.isBlocked(w, BLOCKED_BY_LANG[lang] || new Set()));
/* 10 points a letter, times the combo, written out again. */
const mult = (c) => (c >= 20 ? 3 : c >= 10 ? 2 : c >= 5 ? 1.5 : 1);
const pts = (w, c) => Math.round(10 * [...w].length * mult(c));

console.log("\n## 1. The rules");
{
  const xs = Array.from({ length: R.CITIES }, (_, i) => R.slotX(i));
  chk(R.CITIES === 6 && xs.every((x, i) => i === 0 || x > xs[i - 1]) && xs.filter((x) => x < R.launcherX()).length === 3 && xs.every((x) => x > 0 && x < 1), "six cities in a row, three each side of the launcher", JSON.stringify(xs.map((x) => +x.toFixed(3))));
  chk(R.fallMs(1) > R.fallMs(5) && R.fallMs(50) === R.fallMs(60) && R.gapMs(1) > R.gapMs(5) && R.gapMs(50) === 700 && R.waveSize(1) === 8 && R.waveSize(2) === 10, "each wave is two words longer, falls faster and comes closer together, to a floor", `${R.fallMs(1)} > ${R.fallMs(5)}; ${R.gapMs(1)} > ${R.gapMs(5)}`);
  chk(R.lengths(1)[1] < R.lengths(3)[1] && R.lengths(99)[1] === 9 && R.maxOnScreen(390) === 3 && R.maxOnScreen(1440) === 5, "words get longer every two waves; three at once on a phone, five on a computer");
  const standing = [false, true, true, false, true, true];
  const picks = Array.from({ length: 40 }, () => R.pickCity(standing, [1, 1, 2]));
  chk(picks.every((c) => standing[c]) && !picks.includes(1) && R.pickCity([false, false, false, false, false, false], []) >= 0, "a new word falls on a standing city, and the one least aimed at", JSON.stringify([...new Set(picks)]));
  chk(R.stepped(0.26) === 3 / 12 && R.stepped(1.4) === 1, "with reduced motion a word's place moves in twelve steps");
  const en = JSON.parse(readFileSync(join(ROOT, "src/data/words/en-1k.json"), "utf8"));
  chk(G.fits(G.cleanWords(Array.isArray(en) ? en : en.words), "skyline") && Array.isArray(G.WORD_NEEDS.skyline), "English 1k serves Skyline Guard");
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

async function game(mode = "classic", { view = { width: 1440, height: 900 }, mobile = false, reduced = false, scheme = "light", extra = {}, clock = false, start = true, rate = 1 } = {}) {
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
  const resp = await p.goto(B + URL_ + (mode === "classic" ? "" : "?mode=" + mode), { waitUntil: "load" });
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
const accounts = async (p) => p.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));

console.log("\n## 2. The page");
let build = "";
{
  const { ctx, p, errors, resp } = await game("classic", { start: false });
  build = (await accounts(p)) ? "with accounts" : "without accounts";
  console.log(`  (the build ${build})`);
  const d = await p.evaluate(() => ({
    title: document.title, slug: document.body.dataset.page, game: window.__ttGame.id,
    modes: [...document.querySelectorAll("[data-gx-mode]")].map((b) => b.dataset.gxMode),
    howto: (document.querySelector('#gx-start .info-btn[href^="/guide/"]') || document.body).getAttribute("href"),
  }));
  chk(resp.status() === 200 && /Skyline Guard/.test(d.title) && d.slug === "practice-guard" && d.game === "skyline", `${URL_} is Skyline Guard, in the games' shell`, JSON.stringify(d));
  chk(d.modes.join() === "classic,sprint" && d.howto === await guideHrefAt("skyline-guard", B), "two modes, Classic and Sprint, and How to play in the guide", JSON.stringify(d));
  await p.goto(B + "/games/", { waitUntil: "load" });
  const g = await p.evaluate(() => ({
    rows: [...document.querySelectorAll('.game-tile[data-game-id="skyline"]')].map((t) => (t.matches("a") ? t : t.querySelector("a")).getAttribute("href")),
    retired: /Word Snake|Word Stack/.test(document.querySelector("main").textContent) || !!document.querySelector('a[href*="word-snake"], a[href*="word-stack"]'),
  }));
  chk(g.rows.join() === URL_ && !g.retired, "the games page has its tile, and not the retired games", JSON.stringify(g));
  await p.goto(B + GUIDE_ALL, { waitUntil: "load" });
  const gd = await p.evaluate(() => { const article = (id) => { const h = document.getElementById(id); let t = "", n = h && h.nextElementSibling; while (n && n.tagName !== h.tagName) { t += " " + n.textContent; n = n.nextElementSibling; } return { h: !!h, text: t }; }; return { ...article("skyline-guard"), retired: /Word Snake|Word Stack/.test(document.querySelector("main").textContent) }; });
  chk(gd.h && gd.text.length > 200 && /tower/.test(gd.text) && /wave/.test(gd.text) && !gd.retired, "the guide explains it, and no word of the retired games", JSON.stringify({ h: gd.h, n: gd.text.length, retired: gd.retired }));
  const html = await (await fetch(B + "/sitemap/")).text().catch(() => "");
  chk(/href="?\/practice\/guard\/"?[ >]/.test(html) && !/word-snake|word-stack/.test(html), "the site map links it, and not the retired games");
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 3. Typing a word");
{
  const { ctx, p, errors, requests } = await game("classic", { rate: 2 });
  const s0 = await until(p, (s) => s.words.length >= 2, 15000);
  chk(!!s0, "two words are falling", JSON.stringify(s0 && { words: s0.words.length }));
  /* Every page loads the tooltips' library; the stage loads none of its own. */
  chk(!requests.some((r) => /\/assets\/vendor\/(?!tippy-)/.test(r.url)), "the stage is all our own, with no library");
  /* A round's anonymous totals, posted to the account service and answered
     by the stand-in above, send a record and load nothing. */
  const foreign = requests.filter((r) => ["script", "stylesheet", "fetch", "xhr"].includes(r.type) && !r.url.startsWith(ORIGIN + "/") && !THIRD_PARTY_HOSTS.has(new URL(r.url).hostname) && !r.url.startsWith("data:") && !(r.method === "POST" && new URL(r.url).pathname === "/totals/run"));
  chk(foreign.length === 0, "no script or data from another server", JSON.stringify(foreign.map((r) => r.url)));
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
    chk(s2.destroyed === 1 && s2.score === pts(w0.text, 1) && s2.combo === 1 && !s2.words.some((w) => w.text === w0.text) && s2.buffer === "", `typing ${w0.text} destroys it and scores ${pts(w0.text, 1)}`, JSON.stringify({ destroyed: s2.destroyed, score: s2.score, combo: s2.combo, buffer: s2.buffer }));
    chk(others.every((t) => s2.words.some((w) => w.text === t)), "the other words keep falling", JSON.stringify(s2.words.map((w) => w.text)));
    /* The owner, 22 November 2026: the word stays in the air, still
       falling, until the shot reaches it, and bursts only then. */
    chk(s2.fx.doomed === 1 && s2.fx.bursts === 0, "the word stays in the air until the shot reaches it", JSON.stringify(s2.fx));
    const s2b = (await until(p, (s) => s.fx.bursts >= 1, 4000)) || (await snap(p));
    chk(s2b.fx.turns >= 1 && s2b.fx.missiles === 1 && s2b.fx.bursts === 1 && s2b.fx.doomed === 0, "the launcher turned and fired one missile, and the word burst when it was hit", JSON.stringify(s2b.fx));
    const taken = new Set(s2b.words.map((w) => w.text[0]));
    const bad = "zqxjkvwy".split("").find((c) => !taken.has(c)) || "z";
    const wr = s2b.wrong;
    await p.keyboard.type(bad);
    const s3 = await snap(p);
    chk(s3.wrong === wr + 1 && s3.buffer === "" && s3.score === s2.score && s3.combo === 0 && s3.bad, `a wrong key (${bad}) is counted, not typed, scores nothing and breaks the combo`, JSON.stringify({ wrong: s3.wrong, buffer: s3.buffer, score: s3.score, combo: s3.combo }));
    const w1 = (await until(p, (x) => x.words.some((w) => w.text.length >= 3), 8000) || s3).words.find((w) => w.text.length >= 3);
    if (w1) {
      await p.keyboard.type(w1.text.slice(0, 2));
      const wrongNext = "zqxj".split("").find((c) => c !== w1.text[2]) || "z";
      await p.keyboard.type(wrongNext);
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

console.log("\n## 4. Classic: a word that lands, and every city down");
{
  const { ctx, p, errors } = await game("classic", { rate: 6 });
  const before = await until(p, (s) => s.words.length >= 1, 8000);
  const hit = await until(p, (s) => s.landed >= 1, 30000);
  let under = null;
  if (hit && before) under = hit.standing.filter((x) => !x).length === 1 && hit.cities === 5;
  chk(!!hit && under && hit.lost === 1, "a word that lands brings down the tower under it", JSON.stringify(hit && { landed: hit.landed, standing: hit.standing }));
  /* The top edge of each plate, read across: a dash and its gap are 7 px, so a
     broken edge turns from dark to light about twice in every 7 px, and a whole
     one hardly ever. Given as turns for each dash there would be. */
  /* The sheet is read where the game says a word is, so it must be the present
     one: on a busy machine the stage rests it for a frame or two, in which a
     word at six times its speed has moved on. This holds the stage in full. */
  await p.evaluate(() => { window.__ttFullShow = true; });
  const edges = { spent: [], live: [] };
  for (const t0 = Date.now(); Date.now() - t0 < 15000 && (await stateOf(p)) === "play" && !(edges.spent.length >= 3 && edges.live.length >= 3); ) {
    const seen = await p.evaluate(() => {
      const c = document.querySelector(".gx-sky__canvas"), x = c.getContext("2d"), k = c.width / c.clientWidth;
      return window.__ttGame.snapshot().words.filter((w) => w.p > 0.05 && w.p < 0.8).map((w) => {
        let most = 0;
        for (let dy = -4; dy <= 4; dy++) {
          const d = x.getImageData(Math.round((w.label.x + 6) * k), Math.round((w.label.y + dy) * k), Math.round((w.label.w - 12) * k), 1).data; let turns = 0, side = 0;
          for (let i = 8; i < d.length; i += 4) if (Math.abs(d[i] - d[i - 8]) > 40 && Math.sign(d[i] - d[i - 8]) !== side) { side = Math.sign(d[i] - d[i - 8]); turns++; }
          most = Math.max(most, turns / (d.length / 4 / k / 7));
        }
        return [w.spent, most];
      });
    });
    for (const [spent, ink] of seen) edges[spent ? "spent" : "live"].push(ink);
    await p.waitForTimeout(60);
  }
  chk(edges.spent.length >= 1 && edges.spent.every((v) => v > 1.4) && edges.live.length >= 1 && edges.live.every((v) => v < 0.7), "a word on its way to a city already down has a dashed edge, and no other has", JSON.stringify({ spent: edges.spent.slice(0, 5), live: edges.live.slice(0, 5) }));
  const ended = await waitState(p, "end", 60000);
  await p.waitForTimeout(250);
  const e = await p.evaluate(() => ({
    end: !document.getElementById("gx-end").hidden, title: document.getElementById("gx-end-title").textContent,
    stats: [...document.querySelectorAll("#gx-end-stats dt")].map((d) => d.textContent), focus: document.activeElement && document.activeElement.id,
    said: window.__gtLive.slice(),
  }));
  chk(ended && e.end && e.title === "Every tower is down" && e.focus === "gx-again", "when the sixth tower falls, Classic ends on the end screen", JSON.stringify({ ended, title: e.title, focus: e.focus }));
  chk(["Accuracy", "Speed", "Destroyed", "Towers lost", "Longest combo", "Waves"].every((k) => e.stats.includes(k)), "the results show accuracy, speed, words destroyed, towers lost, the longest combo and the waves", e.stats.join());
  console.log("\n## 10. Screen readers");
  const hits = e.said.filter((t) => /hit a tower\. \d (tower|towers) left\./.test(t));
  chk(hits.length >= 2 && e.said.some((t) => /^Every tower is down\./.test(t)) && e.said.filter((t) => /^[a-z]+$/.test(t)).length >= 6, "the live region says each new word, each tower hit with the towers left, and the end", JSON.stringify(e.said.slice(-6)));
  const prof = await profile(p);
  chk(!(prof.gameStats.byMode || {})["skyline-classic"], "a round with no keys typed is not kept");
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 4b. Waves, and a bonus city");
{
  const { ctx, p, errors } = await game("classic", { rate: 4 });
  /* Clear three waves while letting one word land, and a city comes back. */
  let dropped = false, saw = { waves: [], said: false, rebuilt: 0 };
  const t0 = Date.now();
  while (Date.now() - t0 < 90000 && (await stateOf(p)) === "play") {
    const s = await snap(p);
    if (s.wave > 3) { saw.rebuilt = s.rebuilt; saw.cities = s.cities; break; }
    if (!saw.waves.includes(s.wave)) saw.waves.push(s.wave);
    if (!dropped) { if (s.landed >= 1) dropped = true; await p.waitForTimeout(50); continue; }
    const t = nextOf(s);
    if (t) await p.keyboard.type(t, { delay: 4 }); else await p.waitForTimeout(40);
  }
  await p.waitForTimeout(120);
  /* A line waits a moment behind the one before it, so the last one is
     waited for, a second at most; the check below asks for it whole. */
  await p.waitForFunction(() => window.__gtLive.some((t) => /Wave 4\.$/.test(t)), null, { timeout: 1000 }).catch(() => {});
  const said = await p.evaluate(() => window.__gtLive.slice());
  chk(saw.waves.join() === "1,2,3" && said.some((t) => /Wave 2\.$/.test(t)) && said.some((t) => /Wave 3\.$/.test(t)), "the words come in waves, each one said", JSON.stringify(saw.waves));
  chk(saw.rebuilt === 1 && said.some((t) => /^A bonus tower is rebuilt\. \d towers standing\. Wave 4\.$/.test(t)), "the third wave cleared brings back a tower that fell", JSON.stringify(saw));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 5. Sprint: two minutes, and a new best");
{
  const { ctx, p, errors, requests } = await game("sprint", { clock: true, extra: { gameStats: { rounds: 1, totalCaught: 2, byMode: { "skyline-sprint": { highScore: 20, rounds: 1, bestStreak: 1 } } } } });
  await p.clock.runFor(1500);
  const s0 = await snap(p);
  chk(s0.state === "play" && s0.words.length >= 1, "the round plays under the gate's clock", JSON.stringify({ state: s0.state, words: s0.words.length, ms: s0.gameMs }));
  let typed = 0;
  for (let i = 0; i < 8 && typed < 16; i++) {
    const s = await snap(p);
    const t = nextOf(s);
    if (t) { await p.keyboard.type(t); typed += t.length; }
    await p.clock.runFor(1500);
  }
  const s1 = await snap(p);
  /* A city that falls comes back after ten seconds. */
  const down = await (async () => { for (let i = 0; i < 40; i++) { const s = await snap(p); if (s.cities < 6) return s; await p.clock.runFor(1000); } return null; })();
  let back = null;
  if (down) { const at = down.gameMs; for (let i = 0; i < 14; i++) { await p.clock.runFor(1000); const s = await snap(p); if (s.rebuilt >= 1) { back = Math.round((s.gameMs - at) / 1000); break; } } }
  chk(!!down && back !== null && back <= 11, "in Sprint a tower that falls comes back by itself after 10 seconds", JSON.stringify({ down: down && down.cities, back }));
  const s1b = await snap(p);
  /* Fireworks are off under a test browser unless the gate asks. */
  await p.evaluate(() => { window.__ttFireworks = true; });
  await p.clock.runFor(119000 - s1b.gameMs);
  const s2 = await snap(p);
  chk(s2.state === "play" && s2.gameMs < 120000, "a second before two minutes, Sprint is still on", JSON.stringify({ state: s2.state, ms: Math.round(s2.gameMs), s1: s1.score }));
  await p.clock.runFor(1500);
  await p.waitForTimeout(50);
  const st = await stateOf(p);
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, best: document.getElementById("gx-end-best").textContent, score: document.getElementById("gx-end-score").textContent.trim() }));
  chk(st === "end" && /New personal best/.test(e.title) && /^Your last best was 20\.(?: (?:No service points[^.]*|\+[\d,]+ service points?, [\d,]+ this week)\.)?$/.test(e.best), "at two minutes Sprint ends, and the end screen shows the new personal best", JSON.stringify({ st, ...e }));
  const prof = await profile(p);
  const m = prof.gameStats.byMode["skyline-sprint"] || {};
  chk(m.highScore === s2.score && m.highScore > 20 && m.rounds === 2 && e.score.startsWith(m.highScore.toLocaleString("en-US")), "the new best is saved under skyline-sprint", JSON.stringify(m));
  await p.clock.runFor(500);
  /* The show every game has (fx/best-fireworks.js; check-best-fireworks
     holds the rest of it). Its scripts come over the network, so it is
     waited for. */
  for (let i = 0; i < 40 && !(await p.evaluate(() => !!document.querySelector("#gx-end .tt-fireworks"))); i++) { await p.waitForTimeout(100); await p.clock.runFor(50); }
  const fw = await p.evaluate(() => { const b = document.querySelector("#gx-end .tt-fireworks"); return b ? { canvas: b.localName, hidden: b.getAttribute("aria-hidden"), pe: getComputedStyle(b).pointerEvents } : null; });
  chk(!!fw && fw.canvas === "canvas" && fw.hidden === "true" && fw.pe === "none", "the show every game has marks it, hidden from screen readers and from clicks", JSON.stringify(fw));
  const others = requests.filter((r) => /fireworks|\/fx\/(best|shell)-/.test(r.url) && !(r.url.startsWith(ORIGIN + "/assets/js/") && r.status === 200));
  chk(others.length === 0, "all of it our own, with no library", JSON.stringify(others));
  const tab = await p.goto(B + URL_ + "?mode=sprint", { waitUntil: "load" }).then(() => p.evaluate(() => document.querySelector('[data-gx-mode="sprint"] [data-gx-best]').textContent));
  chk(tab.replace(/\s+/g, " ").includes(m.highScore.toLocaleString("en-US")), "the Sprint tab shows the best after a reload", tab);
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 6. Reduced motion");
{
  const { ctx, p, errors, requests } = await game("classic", { reduced: true, extra: { gameStats: { rounds: 1, totalCaught: 1, byMode: { "skyline-classic": { highScore: 1, rounds: 1 } } } } });
  await p.evaluate(() => { window.__ttFireworks = true; });
  const s0 = await until(p, (s) => s.words.length >= 1, 10000);
  /* Watch one word for a while: where it is drawn takes few places,
     each a step, while where it is goes on smoothly. */
  const drawnAt = new Set(), trueAt = new Set();
  for (let i = 0; i < 25; i++) {
    const s = await snap(p);
    const w = s && s.words[0];
    if (w && s0 && w.text === s0.words[0].text) { drawnAt.add(Math.round(w.drawn.y)); trueAt.add(Math.round(w.y)); }
    await p.waitForTimeout(60);
  }
  const stepOk = trueAt.size >= 8 && drawnAt.size <= 3;
  let typed = 0;
  for (let i = 0; i < 8 && typed < 14; i++) {
    const s = await until(p, (x) => x.words.length >= 1, 8000);
    const t = s && nextOf(s);
    if (t) { await p.keyboard.type(t, { delay: 10 }); typed += t.length; }
  }
  /* The last key's shot is held until the next frame's step: let two go by. */
  const atOnce = (await snap(p)).fx.live; await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const s1 = await snap(p);
  const h = await p.evaluate(() => ({ reduced: document.getElementById("gx").hasAttribute("data-reduced") }));
  chk(!!s0 && stepOk && h.reduced && s1.destroyed >= 2 && s1.fx.turns === 0 && s1.fx.missiles === 0 && s1.fx.bursts === 0 && s1.fx.live === 0, "words are shot down with no turn, missile or burst drawn, and drawn in steps", JSON.stringify({ destroyed: s1.destroyed, fx: s1.fx, drawn: drawnAt.size, moved: trueAt.size, atOnce }));
  await p.keyboard.press("Escape");
  await waitState(p, "pause");
  await p.click("#gx-quit");
  await waitState(p, "end");
  await p.waitForTimeout(500);
  const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, mark: document.querySelectorAll("#gx-end .tt-fireworks").length }));
  const sound = requests.some((r) => /shell-sound/.test(r.url));
  chk(/New personal best/.test(e.title) && e.mark === 1 && !sound, "a new personal best is shown with a still mark, and no show or sound", JSON.stringify(e));
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

console.log("\n## 7. The word filter");
{
  const missedWords = { shit: { n: 99 }, fuck: { n: 98 } };
  for (const w of ["garden", "mountain", "together", "river", "letter", "picture", "number", "school", "people", "answer"]) missedWords[w] = { n: 5 };
  const { ctx, p, errors } = await game("sprint", { rate: 4, extra: { missedWords } });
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

  const es = await game("sprint", { rate: 4, extra: { settings: { language: "es-1k" } } });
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

console.log("\n## 8. A phone and a computer");
for (const [w, h, mobile] of [[390, 844, true], [1440, 900, false]]) {
  const { ctx, p, errors } = await game("classic", { view: { width: w, height: h }, mobile, rate: 3 });
  let most = 0, offStage = [], minFont = 99, citiesOff = false;
  const t0 = Date.now();
  let shot = false;
  while (Date.now() - t0 < 5000 && (await stateOf(p)) === "play") {
    const s = await snap(p);
    most = Math.max(most, s.words.length);
    minFont = Math.min(minFont, s.fontPx);
    if (s.ground > s.height || s.cityTop < s.height * 0.4) citiesOff = true;
    for (const x of s.words) { const l = x.label; if (l.x < 0 || l.y < 0 || l.x + l.w > s.width || l.y + l.h > s.height) offStage.push(x.text); }
    if (SHOTS && !shot && s.words.length >= 2 && s.words.some((x) => x.p > 0.3)) {
      const t = nextOf(s);
      if (t.length > 2) await p.keyboard.type(t.slice(0, 2));
      await p.screenshot({ path: join(SHOTS, `defense-${w}.png`) });
      if (t.length > 2) await p.keyboard.press("Enter");
      shot = true;
    }
    await p.waitForTimeout(100);
  }
  const ui = await p.evaluate(() => {
    const pause = document.getElementById("game-pause").getBoundingClientRect();
    const st = document.getElementById("gx-stage").getBoundingClientRect();
    const cv = document.querySelector("#gx-stage canvas");
    return { pw: Math.round(pause.width), ph: Math.round(pause.height), stageW: Math.round(st.width), canvasW: cv ? Math.round(cv.getBoundingClientRect().width) : 0, overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  const tag = `${w} px`;
  chk(minFont >= 16 && most >= 1 && most <= (w < 480 ? 3 : 5), `${tag}: words at 16 px or more, and at most ${w < 480 ? "three" : "five"} at once`, JSON.stringify({ minFont, most }));
  chk(offStage.length === 0 && !citiesOff, `${tag}: every word's plate and every tower is on the stage, the towers in its lower part`, offStage.join(","));
  chk(ui.pw >= 44 && ui.ph >= 44 && ui.canvasW === ui.stageW && !ui.overflowX, `${tag}: a 44 px Pause, the sky the stage's width, nothing sideways`, JSON.stringify(ui));
  chk(errors.length === 0, `${tag}: no console errors`, errors.join(" | "));
  await ctx.close();
}
{
  const k = await game("classic", { view: { width: 390, height: 844 }, mobile: true, extra: { preferences: { mobileKeyboard: true } } });
  const s = await until(k.p, (x) => x.words.length >= 1, 10000);
  const kb = await k.p.evaluate(() => {
    const vk = document.getElementById("tt-vkbd");
    return { on: !!vk, top: vk ? Math.round(vk.getBoundingClientRect().top) : 0, arena: Math.round(document.getElementById("gx-arena").getBoundingClientRect().bottom) };
  });
  const word = s ? nextOf(s) : "";
  for (const ch of word) await k.p.tap(`#tt-vkbd [data-k="${ch}"]`);
  await k.p.waitForTimeout(150);
  const s2 = await snap(k.p);
  chk(kb.on && kb.arena <= kb.top + 1 && s2.destroyed === 1, "390 px, with the site's typing keyboard: the arena ends above it and its keys shoot", JSON.stringify({ ...kb, word, destroyed: s2.destroyed }));
  chk(k.errors.length === 0, "no console errors with the typing keyboard", k.errors.join(" | "));
  await k.ctx.close();
}

console.log("\n## 9. The words can be seen");
const lumOf = (rgb) => { const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lumOf(a), lumOf(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const scheme of ["light", "dark"]) {
  const { ctx, p } = await game("classic", { scheme, rate: 2 });
  const s = await until(p, (x) => x.words.length >= 2, 15000);
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await p.waitForTimeout(100);
  const s1 = await snap(p);
  const stage = await p.evaluate(() => { const r = document.getElementById("gx-stage").getBoundingClientRect(); return { x: r.left, y: r.top }; });
  let inked = 0;
  const notes = [];
  for (const w of ((s1 || s) ? (s1 || s).words.slice(0, 2) : [])) {
    const l = w.label;
    const buf = await p.screenshot({ clip: { x: stage.x + l.x + 2, y: stage.y + l.y + 2, width: Math.max(4, l.w - 4), height: Math.max(4, l.h - 4) } });
    const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
    const counts = new Map();
    for (let k = 0; k < data.length; k += info.channels) { const key = `${data[k]},${data[k + 1]},${data[k + 2]}`; counts.set(key, (counts.get(key) || 0) + 1); }
    const paper = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0].split(",").map(Number);
    let n = 0;
    for (let k = 0; k < data.length; k += info.channels) if (ratio([data[k], data[k + 1], data[k + 2]], paper) >= 3) n++;
    notes.push({ t: w.text, n, paper });
    if (n >= 15) inked++;
  }
  chk(inked >= 2, `${scheme}: each word's plate holds ink at 3:1 or more`, JSON.stringify(notes));
  await ctx.close();
}

console.log("\n## 11. What came back with it");
{
  const BO = await mod("src/assets/js/games/game-boards.js"), MI = await mod("src/assets/js/engine/missions.js"), ACH = await mod("src/assets/js/engine/achievements.js");
  const bs = ["skyline-classic", "skyline-sprint"].map((id) => BO.gameBoard(id));
  chk(bs.every((b) => b && b.game === "skyline" && b.check === "bounds" && b.perKey === 31 && !b.closed) && bs[1].timed === 120000 && !bs[0].timed && BO.boardOfMode("skyline", "sprint") === "skyline-sprint" && BO.boardOfMode("skyline", "classic") === "skyline-classic", "both boards stand under the ids they had, and its rounds go to them", JSON.stringify(bs));
  const by = (o) => ({ gameStats: { rounds: 9, totalCaught: 0, byMode: o }, sessions: [] });
  const done = (id, p) => { const a = ACH.ALL_ACHIEVEMENTS.find((x) => x.id === id); return !!a && !a.retired && a.group === "Skyline Guard" && a.test(p) === true; };
  const six = ["skyline-20", "skyline-80", "skyline-sprint-60", "skyline-combo-30", "skyline-total-1000", "skyline-all-modes"];
  const kept = by({ "skyline-classic": { rounds: 5, bestCount: 80, bestStreak: 30, totalCaught: 940 }, "skyline-sprint": { rounds: 4, bestCount: 60, totalCaught: 60 } });
  const other = by({ "catch-sprint": { rounds: 5, bestCount: 90, bestStreak: 90, totalCaught: 5000 } });
  chk(six.every((id) => done(id, kept) && !done(id, other)), "its six achievements are its own again, and nothing done in Catch the Word earns one");
  const day = "2026-12-22", idx = MI.indexProfile({ sessions: [], daily: { [day]: { sessions: 0, games: 4, g_skyline: 3, g_catch: 1 } } });
  const run = (task) => MI.progressOf({ id: "x", kind: "daily", from: day, to: day, tasks: [task] }, idx, new Date(2026, 11, 22, 12)).tasks[0].count;
  chk(MI.GAMES.skyline.href === URL_ && run({ t: "game", n: 3, game: "skyline" }) === 3 && run({ t: "game", n: 3, game: "catch" }) === 1 && run({ t: "gameKinds", n: 2 }) === 2, "a mission of it opens it, and counts the rounds of the days it was Guard");
  const lines = readFileSync(join(ROOT, "src/_redirects"), "utf8").split("\n").map((l) => l.trim().split(/\s+/));
  chk(["/practice/skyline-guard", "/practice/skyline-guard/"].every((from) => { const l = lines.filter((x) => x[0] === from); return l.length === 1 && l[0][1] === URL_ && l[0][2] === "301"; }) && !lines.some((x) => /^\/(practice|guide)\/(guard|skyline-guard)\/?$/.test(x[0]) && !/^\/practice\/skyline-guard/.test(x[0])), "the first page's address leads here, and nothing leads away from here or from its article");
  const { ctx, p, errors } = await game("classic", { start: false, extra: { gameStats: { rounds: 2, byMode: { "skyline-classic": { highScore: 900, rounds: 1 }, "skyline-sprint": { highScore: 400, rounds: 1 } } } } });
  const best = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-gx-mode]")].map((b) => [b.dataset.gxMode, (b.querySelector("[data-gx-best]").textContent.match(/[\d,]+$/) || [""])[0]])));
  chk(best.classic === "900" && best.sprint === "400", "the bests set while it was Guard are its bests", JSON.stringify(best));
  const at = [];
  for (const q of ["?mode=guard", "?mode=guard&length=120", "?mode=guard-endless"]) {
    await p.goto(`${B}/practice/game/${q}`, { waitUntil: "load" });
    await p.waitForFunction(() => window.__ttGame && window.__ttGame.id === "skyline", null, { timeout: 8000 }).catch(() => {});
    at.push(new URL(p.url()).pathname + new URL(p.url()).search);
  }
  chk(at.join() === `${URL_},${URL_}?mode=sprint,${URL_}`, "a link or a pin to Guard in Catch the Word opens it, in the form it named", at.join());
  await p.goto(`${B}/practice/game/`, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  const modes = await p.evaluate(() => [window.__ttGame.id, ...[...document.querySelectorAll("[data-gx-mode]")].map((b) => b.dataset.gxMode)].join());
  chk(modes === "catch,classic,sprint,defuse", "Catch the Word is its three modes again", modes);
  chk(errors.length === 0, "no console errors", errors.join(" | "));
  await ctx.close();
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed (${build})`);
process.exit(fail ? 1 : 0);
