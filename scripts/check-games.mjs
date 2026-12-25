#!/usr/bin/env node
/* The games (notes/games-review.md): every game and every mode, on a
   phone (390x844, touch) and a computer (1280x800), played the way a
   person plays them, through the shared shell (assets/js/games/shell.js).

     A. The start screen: the title, one Start, the modes as one
        segmented control (aria-pressed), each tab carrying its mode's
        personal best (the quiet sweep: no line for the mode or the best),
        How to play in the guide behind the information button, and no
        control under 44 px. No console errors on any page.
     B. Start: a countdown, then play. The arena is fixed to the screen
        and inside it; the page is locked (no scroll, and a swipe moves
        nothing); the input is 16 px or more, so iOS does not zoom.
     C. Play: typing the game's targets scores, a wrong key is counted
        and not typed, and the round plays to its end (by typing, by the
        clock or by letting targets go); the end screen shows the score,
        accuracy and speed, and Play again has focus.
        The card's speed is the round's: right keys, five to a word, over
        the round's time, and it is said once (Typing Race's score is its
        speed). A Sprint lasts its length and no longer. "New personal
        best" heads a first round only when it was won. On a phone the
        three buttons are on the first screen and clear of the tab bar.
     D. Pause: Escape pauses (game time stops), the pause menu has focus,
        Resume counts down and play goes on; leaving the tab pauses.
     E. Results: a round with 10 right keys or more is kept in
        gameStats.byMode under the mode's key, with its count and wins,
        and judged for achievements (First round); a shorter one is not.
     F. Screen readers: the arena, the input, Pause and the end screen
        have names, and the live region speaks during play.
     G. Room: with the site's typing keyboard up the arena ends above it,
        and its keys type into the game; with the window cut to 500 px
        tall (a phone's keyboard) the line being typed stays on screen.
     H. Reduced motion: the shell knows, and a caught word goes at once.
     I. Frame time: with the CPU slowed four times, the median frame of
        Catch the Word and Punctuation Storm, typed while they fall,
        stays at 60 frames a second, and the game's own work in a frame
     stays under 4 ms at the 95th percentile.
     J. The games page: a tile for each game, one link, its best computed
        from the profile, and the retired games gone from it.
     L. The words' language (games/words.js): with Spanish chosen, Catch
        the Word, Typing Race and Boss Battle draw from Spanish 1k, say
        so on the start screen, and take a plain letter for an accented
        one (e for é) with no wrong key; with English, the start screen
        says nothing about it; with Vietnamese, Catch the Word is in
        English and says why, and Typing Race and Boss Battle are in
        Vietnamese.
     K. The targets can be seen: mid-round, with nothing typed, each
        game's targets (two or more falling words or fragments, the
        boss's word, the race's next letters) lie inside the arena's
        visible box, have size and full opacity, keep 4.5:1 against the
        arena in Light and Dark, and their pixels show it: the
        screenshot of each holds ink at that contrast.

     M. The round's end: keys still being typed as a round ends, and a
        key held down through it, start nothing and leave the card up;
        a key pressed afterward plays again. A lost first round is not
        headed as a best, and one that beats a best is. Ten right keys
        with no word finished still have a speed. On a short phone Play
        again is in view.
     P. Pace and the end card's line and strip (games/pace.js,
        games/end-lines.js): where a person starts, the stepper by keys
        and presses, the choice kept for each mode, a round that reads it,
        a win that keeps the highest and offers the next; a tip that
        follows from the round; the strip's bars and marks.
     N. Typing Race's line cuts no letter in half at either end.

   window.__ttGameRate runs game time faster here, so a 60-second Sprint
   ends in 12; nothing else about the round changes.

   One gate until December 22, 2026, when it took 14 minutes alone and more
   than 15 beside others; now its parts are shared out among gates that run
   side by side. Each sets GAMES_PARTS and imports this file:

     check-games          catch and boss (with E, G, H, M, P and V)
     check-games-words    race (with M and N), words (L, in three games)
                          and pages (J, and How to play in the guide)
     check-games-sky      storm, stars and skyline
     check-games-more     golf, ciphers, fireworks, fire, starbystar,
                          worldbyworld, crew and comingtolight
     check-games-frames   frames (I), which times frames and runs alone

   A game's part is A to F and K for that game, in every mode and view.
   Before anything is played, the names in those files are read and
   compared with PARTS below: a part no gate takes, one that two take, or
   a name that is no part fails every one of them. A new game is a new
   part, so it fails until a gate takes it.

   Usage: BASE_URL=http://127.0.0.1:8765 npm run games
          (and games-words, games-sky, games-more, games-frames;
          GAMES=catch,race on any of them runs those games only) */
import { fastest, inTime, lateness } from "./lib/stage-flash.mjs";
import { readFileSync, readdirSync } from "node:fs";
import { chromium, THIRD_PARTY_HOSTS } from "./lib/gate-browser.mjs";
import sharp from "sharp";
import { GUIDE_ALL, guideHrefAt } from "./lib/guide/addresses.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
/* The games whose score is a speed, so the card has no second one. */
const bySpeed = (g, mode) => g.id === "race" || (g.id === "starbystar" && ["figure", "daily"].includes(mode)) || g.id === "worldbyworld" || g.id === "comingtolight";
/* The guide's ids, for the information button on each start screen. */
/* A game's article. One written since the guide was split into pages is
   in no table of old addresses: its address is its own page. */
const NEW_ARTICLES = new Set(["fireworks", "keep-the-fire", "star-by-star", "world-by-world", "all-hands", "coming-to-light"]);
const articleOf = async (id) => (NEW_ARTICLES.has(id) ? `/guide/${id}/` : guideHrefAt(id, B));
const guideIds = new Set([...(await (await fetch(B + GUIDE_ALL)).text()).matchAll(/\sid="?([\w-]+)/g)].map((m) => m[1]));
/* The parts this gate takes, when no other gate has named its own. */
process.env.GAMES_PARTS ||= "catch, boss";
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`); ok ? pass++ : fail++; };

const ALL_GAMES = [
  { id: "catch", url: "/practice/game/", modes: [["classic", "catch-classic-90"], ["sprint", "catch-sprint"], ["defuse", "catch-defuse-90"], ["classic-endless", "catch-classic"], ["defuse-endless", "catch-defuse"]] },
  { id: "race", url: "/practice/race/", modes: [["easy", "race-easy"], ["medium", "race-medium"], ["hard", "race-hard"], ["pro", "race-pro"], ["best", "race-best"]] },
  { id: "boss", url: "/practice/boss/", modes: [["battle", "boss-battle"], ["calm", "boss-calm"]] },
  { id: "storm", url: "/practice/storm/", modes: [["mixed", "storm-mixed-90"], ["prose", "storm-prose-90"], ["code", "storm-code-90"], ["numbers", "storm-numbers"], ["mixed-endless", "storm"]], rate: 8 },
  /* Release 110; its own gate is check-star-shooter.mjs. */
  { id: "stars", url: "/practice/star-shooter/", modes: [["classic", "stars-classic"], ["sprint", "stars-sprint"]] },
  /* Release 123; its own gate is check-typing-golf.mjs. Nine holes take
     longer than the other games' rounds, so it is ended from the pause
     menu too. */
  { id: "golf", url: "/practice/typing-golf/", modes: [["short", "golf-short"], ["long", "golf-long"], ["daily", "golf-daily"]], quit: true },
  /* Release 127; its own gate is check-skyline-guard.mjs. Classic ends
     when six words have landed, and Sprint lasts two minutes, so game
     time runs faster here. */
  { id: "skyline", url: "/practice/guard/", modes: [["classic", "skyline-classic"], ["sprint", "skyline-sprint"]], rate: 8 },
  /* Ciphers (plans/guerrilla-theme.md, item 9); its own gate is
     check-ciphers.mjs. Five dispatches take a while, so Classic is ended
     from the pause menu too; Daily is one dispatch. */
  { id: "ciphers", url: "/practice/ciphers/", modes: [["classic", "ciphers-classic"], ["sprint", "ciphers-sprint"], ["daily", "ciphers-daily"]], quit: true },
  /* Fireworks (plans/games.md, section 6); its own gate is
     check-fireworks.mjs. A show runs about 90 seconds. Endless, which
     has two bests and no end of its own, is check-fireworks-endless.mjs. */
  { id: "fireworks", url: "/practice/fireworks/", modes: [["show", "fireworks-show"]], quit: true, rate: 8 },
  /* Keep the Fire (plans/games.md, section 6); its own gate is
     check-keep-the-fire.mjs. A night runs four minutes or more. */
  { id: "fire", url: "/practice/keep-the-fire/", modes: [["short", "fire-short"], ["long", "fire-long"], ["calm", "fire-calm"], ["tonight", "fire-tonight"], ["watch", "fire-watch"]], quit: true, rate: 8 },
  /* Star by Star (plans/constellations.md); its own gate is
     check-star-by-star.mjs. */
  { id: "starbystar", url: "/practice/star-by-star/", modes: [["figure", "starbystar-figure"], ["daily", "starbystar-daily"], ["north", "starbystar-north"], ["south", "starbystar-south"]], quit: true },
  /* World by World (plans/worlds.md); its own gate is
     check-world-by-world.mjs. */
  { id: "worldbyworld", url: "/practice/world-by-world/", modes: [["world", "worldbyworld-world"]], quit: true },
  /* All Hands (plans/crew-game.md); its own gate is check-crew.mjs. A run
     of five legs takes six minutes. */
  { id: "crew", url: "/practice/all-hands/", modes: [["mail", "crew-mail"]], quit: true, rate: 4 },
  /* Coming to Light (plans/coming-to-light.md); its own gate is
     check-coming-to-light.mjs. */
  { id: "comingtolight", url: "/practice/coming-to-light/", modes: [["picture", "comingtolight-picture"], ["daily", "comingtolight-daily"]], quit: true, play: 800 },
];
/* Every part, once: each game, and the three that are no one game's.
   Part I times frames, so it runs by itself, with nothing beside it on the
   machine (check-games-frames.mjs, and ALONE in release-check): in the
   pool with other gates it timed them too, and failed for their work. */
const PARTS = [...ALL_GAMES.map((g) => g.id), "words", "pages", "frames"];
const partsIn = (text) => ((/^process\.env\.GAMES_PARTS (?:\|\|)?= "([^"]*)"/m.exec(text) || [])[1] || "").split(",").map((t) => t.trim()).filter(Boolean);
{
  const dir = new URL("./", import.meta.url);
  const taken = readdirSync(dir).filter((f) => /^check-games(-[a-z]+)?\.mjs$/.test(f)).flatMap((f) => partsIn(readFileSync(new URL(f, dir), "utf8")));
  const wrong = [...PARTS.filter((x) => taken.filter((t) => t === x).length !== 1), ...taken.filter((t) => !PARTS.includes(t))];
  chk(wrong.length === 0, `the games' gates take each of the ${PARTS.length} parts once`, [...new Set(wrong)].join(", "));
}
/* GAMES=catch,race: those games alone, with the words in them. */
const ONLY = (process.env.GAMES || "").split(",").map((t) => t.trim()).filter(Boolean);
const MINE = new Set(ONLY.length ? ONLY : process.env.GAMES_PARTS.split(",").map((t) => t.trim()).filter(Boolean));
const has = (part) => MINE.has(part);
const GAMES = ALL_GAMES.filter((g) => has(g.id));
const gameOf = (id) => GAMES.find((x) => x.id === id);
/* The games whose words part L reads. */
const WORDS = ["catch", "race", "boss"].filter((id) => has("words") || (ONLY.length && has(id)));
const VIEWS = [
  { name: "phone", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { name: "computer", viewport: { width: 1280, height: 800 } },
];

const browser = await chromium.launch();
/* A stand-in for the account service's /totals/run, as in check-
   guard. With accounts, a finished round posts its anonymous totals there
   (engine/site-totals.js); this gate starts no service, and Chromium
   reports a refused connection in the console. The one address is answered
   and no other, so the console check stays whole. A route turns off the
   gate browser's quiet replies, so this one gives them too. */
const OPEN = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET, POST, OPTIONS" };
async function newContext(opts) {
  const ctx = await browser.newContext(opts);
  await ctx.route((u) => u.pathname === "/totals/run" || THIRD_PARTY_HOSTS.has(u.hostname), (r) => {
    const type = r.request().resourceType();
    const body = type === "script" ? { status: 200, contentType: "text/javascript" } : type === "stylesheet" ? { status: 200, contentType: "text/css" } : { status: 204 };
    return r.fulfill({ ...body, headers: OPEN, body: "" });
  });
  return ctx;
}
const snap = (p) => p.evaluate(() => (window.__ttGame ? window.__ttGame.snapshot() : null));
const stateOf = (p) => p.evaluate(() => (window.__ttGame ? window.__ttGame.state : null));
async function waitState(p, want, ms = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if ((await stateOf(p)) === want) return true; await p.waitForTimeout(40); }
  return false;
}
/* A choice folded behind its picture (games/folds.js) is opened first, as a person would. */
async function press(p, sel, touch) {
  const fold = await p.evaluate((sel) => { const row = document.querySelector(sel)?.closest("[id][hidden]"); return row && document.querySelector(`[data-gx-fold="${row.id}"]`) ? `[data-gx-fold="${row.id}"]` : ""; }, sel);
  if (fold) { if (touch) await p.tap(fold); else await p.click(fold); }
  if (touch) await p.tap(sel); else await p.click(sel);
}

/* What a person would type next, read from the round. */
function nextText(s) {
  if (!s) return "";
  if (s.game === "race") return (s.text || "").slice(s.cursor, s.cursor + 24);
  /* The guard word once it is begun, else the word in hand; none as the
     round ends. */
  if (s.game === "boss") return s.between || s.word == null ? "" : s.target === "guard" ? s.guard.slice(s.guarded) : s.word.slice(s.typed);
  if (s.game === "catch") {
    if (s.target) { const w = s.words.find((x) => x.text === s.target); return w ? w.text.slice(s.buffer.length) : ""; }
    const w = s.words.filter((x) => !x.power).sort((a, b) => b.p - a.p)[0] || s.words[0];
    return w ? w.text : "";
  }
  if (s.game === "stars") {
    if (s.target) { const r = s.rocks.find((x) => x.text === s.target); return r ? r.text.slice(s.buffer.length) : ""; }
    const r = s.rocks.slice().sort((a, b) => b.p - a.p)[0];
    return r ? r.text : "";
  }
  if (s.game === "skyline") {
    if (s.target) { const w = s.words.find((x) => x.text === s.target); return w ? w.text.slice(s.buffer.length) : ""; }
    const w = s.words.slice().sort((a, b) => b.p - a.p)[0];
    return w ? w.text : "";
  }
  /* Ciphers: the keys left in the dispatch, hidden letters too. */
  if (s.game === "ciphers") return s.between ? "" : (s.rest || "").slice(0, 12);   // no rest once the round is over
  if (s.game === "golf") return s.between || s.error !== null ? "" : s.text.slice(s.pos, s.pos + 12).replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"');
  if (s.game === "fireworks") return s.word ? (s.gap ? " " : "") + s.word.slice(s.gap ? 0 : s.at) : "";
  if (s.game === "fire") {
    if (s.phase === "rest") return s.card ? s.card.slice(s.cardAt) : s.cards[0];
    const c = s.creatures.find((x) => x.id === s.target) || s.creatures.slice().sort((a, b) => a.p - b.p)[0];
    return !c ? "" : c.gnats ? c.gnats[0] : c.text.slice(c.done);
  }
  /* A little at a time: a day's story can be short, and once it is whole there is no round left to quit. */
  if (s.game === "comingtolight") return s.done ? "" : s.text.slice(s.at, s.at + 30).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (s.game === "starbystar" || s.game === "worldbyworld") return s.done ? "" : s.text.slice(s.at).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  /* All Hands: the word for all hands, or the order in hand, called. */
  if (s.game === "crew") {
    if (s.hands && !s.hands.landed) return s.hands.word.slice(s.hands.typed);
    if (s.target && s.target.kind === "control") return "";
    return s.order ? s.order.text.slice(s.order.typed, s.order.typed + 12) : "";
  }
  if (s.game === "storm") {
    const f = s.fragments.slice().sort((a, b) => b.p - a.p)[0];
    return f ? f.text.slice(s.buffer && f.text.startsWith(s.buffer) ? s.buffer.length : 0) : "";
  }
  return "";
}
async function typeFor(p, ms, { stopWhen } = {}) {
  const t0 = Date.now();
  let typed = 0;
  while (Date.now() - t0 < ms) {
    const st = await stateOf(p);
    if (st !== "play") { if (st === "end" || st === "ending") return typed; await p.waitForTimeout(40); continue; }
    const s = await snap(p);
    if (stopWhen && stopWhen(s)) return typed;
    /* Typing Golf and Fireworks hold the cursor on a wrong key until Backspace. */
    if ((s.game === "golf" && s.error !== null) || (s.game === "fireworks" && s.err != null)) { await p.keyboard.press("Backspace"); continue; }
    const t = nextText(s);
    if (!t) { await p.waitForTimeout(60); continue; }
    await p.keyboard.type(t, { delay: 8 });
    typed += t.length;
  }
  return typed;
}
/* The end card as a person reads it, once its numbers have counted up. */
async function readCard(p) {
  const read = () => p.evaluate(() => {
    const s = window.__ttGame.snapshot();
    const box = (id) => { const r = document.querySelector(id).getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: r.left, right: r.right }; };
    const bar = document.querySelector(".tab-bar");
    const br = bar && getComputedStyle(bar).display !== "none" ? bar.getBoundingClientRect() : null;
    return {
      title: document.getElementById("gx-end-title").textContent, score: document.getElementById("gx-end-score").textContent.trim(),
      stats: Object.fromEntries([...document.querySelectorAll("#gx-end-stats .gx-end__stat")].map((x) => [x.querySelector("dt").textContent, x.querySelector("dd").textContent])),
      best: document.getElementById("gx-end-best").textContent, gold: !!document.querySelector("#gx-end-best .is-new"),
      right: s.speedKeys, ms: s.speedMs || s.gameMs, floor: br && br.height ? Math.round(br.top) : innerHeight,
      buttons: [box("#gx-again"), box("#gx-change"), box(".gx-end__actions a")],
    };
  });
  let last = "", c = await read();
  for (let i = 0; i < 30; i++) { const t = JSON.stringify([c.score, c.stats]); if (t === last) break; last = t; await p.waitForTimeout(250); c = await read(); }
  return c;
}
const speedOf = (t) => Number(String(t || "").replace(/[^\d.]/g, ""));
const roundSpeed = (c) => (c.ms > 0 ? (c.right / 5) / (c.ms / 60000) : 0);
const SPRINTS = { "catch-sprint": 60000, "stars-sprint": 60000, "skyline-sprint": 120000, "ciphers-sprint": 60000 };
const freshProfile = async (p, extra = {}) => {
  await p.evaluate((extra) => {
    localStorage.clear();
    const ps = [{ id: "p_gate", name: "Default", createdAt: "2020-01-01T00:00:00.000Z", lifetime: {}, preferences: { ...(extra.preferences || {}) }, settings: { ...(extra.settings || {}) }, sessions: [], gameStats: extra.gameStats || { rounds: 0, totalCaught: 0, highScore: 0, bestStreak: 0, byMode: {} }, achievements: [] }];
    localStorage.setItem("tt:profiles", JSON.stringify(ps));
    localStorage.setItem("tt:active-profile", JSON.stringify("p_gate"));
  }, extra);
};
const profile = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("tt:profiles") || "[]")[0] || {});

async function newPage(view, opts = {}) {
  const ctx = await newContext({ viewport: view.viewport, isMobile: !!view.isMobile, hasTouch: !!view.hasTouch, deviceScaleFactor: 1, serviceWorkers: "block", reducedMotion: opts.reduced ? "reduce" : "no-preference" });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 400)));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
  p.errors = errors;
  return { ctx, p };
}
async function openGame(p, g, mode, extra) {
  await p.goto(B + g.url, { waitUntil: "load" });
  await freshProfile(p, extra);
  await p.goto(B + g.url + (mode ? "?mode=" + mode : ""), { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 8000 });
  await p.evaluate(() => { window.__gtLive = []; const l = document.getElementById("gx-live"); new MutationObserver(() => { if (l.textContent) window.__gtLive.push(l.textContent); }).observe(l, { childList: true, characterData: true, subtree: true }); });
}

const GAME_DATA = (await import("../src/_data/games.js")).default;
const GOALS = new Map(GAME_DATA.map((x) => [x.title, x.goal]));
const RULES = new Map(GAME_DATA.map((x) => [x.title, x.rule]));
for (const view of VIEWS) {
  const touch = !!view.hasTouch;
  for (const g of GAMES) {
    console.log(`\n${g.id}, ${view.name}`);
    for (const [mode, key] of g.modes) {
      const { ctx, p } = await newPage(view);
      const extra = mode === "best" ? { gameStats: { byMode: { "race-easy": { highScore: 30, rounds: 1, wins: 1 } } } } : {};
      await openGame(p, g, mode, extra);
      const tag = `${g.id} ${mode} (${view.name})`;

      /* A */
      const a = await p.evaluate((mode) => {
        const btns = [...document.querySelectorAll("[data-gx-mode]")];
        const small = [...document.querySelectorAll("#gx-start button, #gx-start a, #gx-start summary")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 44; }).map((e) => e.textContent.trim().slice(0, 20));
        return {
          title: (document.getElementById("gx-title") || {}).textContent,
          pressed: btns.filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.gxMode),
          bests: Object.fromEntries(btns.map((b) => [b.dataset.gxMode, (b.querySelector("[data-gx-best]") || {}).textContent || ""])),
          line: !document.getElementById("gx-mode-line").hidden,
          howto: (document.querySelector('#gx-start .info-btn[href^="/guide/"]') || document.body).getAttribute("href") || "",
          rule: [...document.querySelectorAll("#gx-start > .gx-start__rule")].map((e) => { const r = e.getBoundingClientRect(); const h = document.querySelector("#gx-start .page-title").getBoundingClientRect(); return { text: e.textContent.trim(), under: r.top >= h.bottom - 1, aboveStart: r.bottom <= document.getElementById("game-start").getBoundingClientRect().top, seen: r.height > 0 && r.bottom <= innerHeight }; }),
          about: [(document.querySelector("#gx-start .info-btn") || {}).dataset.opens || "", ((document.querySelector("#page-about .info-sheet__lede") || {}).textContent || "").trim()],
          start: !!document.getElementById("game-start") && !document.getElementById("game-start").disabled,
          small, startInView: document.getElementById("game-start").getBoundingClientRect().bottom <= innerHeight,
        };
      }, mode);
      chk(a.title && a.pressed.length === 1 && a.pressed[0] === mode.replace("-endless", "") && a.start, `A. ${tag}: start screen, the mode pressed, Start ready`, JSON.stringify(a));
      if (mode === g.modes[0][0]) chk(a.small.length === 0 && a.startInView, `A. ${tag}: no control under 44 px, Start on the first screen`, JSON.stringify(a.small));
      /* Release 379: the game's goal is the first line of the
         information window. Under the title is the one rule line (the
         owner, December 22, 2026; plans/games.md, section 9, rule 4). */
      if (mode === g.modes[0][0]) chk(a.rule.length === 1 && a.rule[0].text.replace(/\u2019/g, "'") === RULES.get(String(a.title)) && a.rule[0].text.split(/\s+/).length <= 14 && a.rule[0].under && a.rule[0].aboveStart && a.rule[0].seen && a.about[0] === "page-about" && a.about[1] === GOALS.get(String(a.title)), `A. ${tag}: one rule line under the title, of 14 words or fewer, as the data has it; the goal is the first line of the information window`, JSON.stringify([a.rule, a.about]));
      if (mode === g.modes[0][0]) chk(!a.line && Object.values(a.bests).every((t) => t === "") && a.howto === await articleOf(String(a.title).toLowerCase().replace(/ /g, "-")) && guideIds.has(String(a.title).toLowerCase().replace(/ /g, "-")), `A. ${tag}: no mode line, no best on a tab before a round, How to play in the guide`, JSON.stringify(a));
      if (mode === "best") chk(!a.line && a.bests.easy === ", personal best 30 wpm" && a.bests.best === "", `A. ${tag}: a tab carries its mode's best, and only its own`, JSON.stringify(a.bests));

      /* B */
      await p.evaluate((r) => { window.__ttGameRate = r; }, g.rate || 4);
      /* What stands over the stage as the count begins, and as play does. */
      await p.evaluate(() => {
        const root = document.getElementById("gx"), at = (window.__hudAt = {});
        new MutationObserver(() => { const s = root.dataset.state; if (s === "count" ? !at.count : s === "play" && at.count && !at.play) at[s] = [...document.querySelectorAll("[data-hud]")].map((e) => `${e.dataset.hud} ${e.querySelector("[data-hud-value]").textContent.trim()}`).join(", "); }).observe(root, { attributeFilter: ["data-state"] });
      });
      await press(p, "#game-start", touch);
      const counting = await stateOf(p);
      const playing = await waitState(p, "play");
      const b = await p.evaluate(() => {
        const ar = document.getElementById("gx-arena").getBoundingClientRect();
        const cs = getComputedStyle(document.getElementById("gx-arena"));
        return {
          fixed: cs.position === "fixed", inside: ar.top >= -1 && ar.bottom <= innerHeight + 1 && ar.height > 200,
          lock: document.documentElement.classList.contains("gx-lock") && getComputedStyle(document.documentElement).overflow === "hidden",
          font: parseFloat(getComputedStyle(document.getElementById("game-input")).fontSize),
          focus: document.activeElement && document.activeElement.id, running: document.body.hasAttribute("data-running"),
          y: scrollY, scale: visualViewport ? visualViewport.scale : 1,
        };
      });
      chk(["loading", "count", "play"].includes(counting) && playing, `B. ${tag}: a countdown, then play`, counting);
      const hudAt = await p.evaluate(() => window.__hudAt);
      chk(hudAt.count && hudAt.count === hudAt.play, `B. ${tag}: the numbers over the stage are filled in before the count`, JSON.stringify(hudAt));
      if (g.id === "ciphers" && mode !== "daily") {
        const cut = await p.evaluate(() => { const t = document.getElementById("gx-typed"), n = t.querySelector(".gx-ciph__pts"), was = n.textContent; n.textContent = "12,015 points"; const o = t.scrollWidth - t.clientWidth, h = t.scrollHeight - t.clientHeight; n.textContent = was; return [o, h]; });
        chk(cut[0] <= 0 && cut[1] <= 0, `B. ${tag}: a long score and the question both stand in the line whole`, cut.join());
      }
      const count = await p.evaluate(() => { const c = getComputedStyle(document.getElementById("gx-count")); return [c.color, c.webkitTextStrokeColor, parseFloat(c.webkitTextStrokeWidth) > 4]; });
      chk(count.join() === "rgb(255, 246, 226),rgb(28, 23, 18),true", `B. ${tag}: the count is light with a dark edge`, count.join());
      chk(b.fixed && b.inside && b.lock && b.font >= 16 && b.focus === "game-input" && b.running, `B. ${tag}: the arena is fixed and on screen, the page locked, the input focused at 16 px or more`, JSON.stringify(b));
      if (touch && mode === g.modes[0][0]) {
        const cdp = await ctx.newCDPSession(p);
        const pt = (y) => [{ x: 200, y }];
        await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(600) });
        for (let y = 580; y >= 300; y -= 40) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(y) });
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        await p.waitForTimeout(200);
        const after = await p.evaluate(() => ({ y: scrollY, scale: visualViewport ? visualViewport.scale : 1, top: document.getElementById("gx-arena").getBoundingClientRect().top }));
        chk(after.y === b.y && after.scale === 1, `B. ${tag}: a swipe during play scrolls and zooms nothing`, JSON.stringify(after));
      }

      /* D: pause and resume (first mode of each game) */
      if (mode === g.modes[0][0]) {
        await p.waitForTimeout(300);
        await p.keyboard.press("Escape");
        const paused = await waitState(p, "pause", 2000);
        const t1 = (await snap(p)).gameMs;
        await p.waitForTimeout(500);
        const d = await p.evaluate(() => ({ menu: !document.getElementById("gx-pause-menu").hidden, focus: document.activeElement && document.activeElement.id, ms: window.__ttGame.snapshot().gameMs }));
        chk(paused && d.menu && d.focus === "gx-resume" && d.ms === t1, `D. ${tag}: Escape pauses, time stops, Resume has focus`, JSON.stringify({ paused, ...d, t1 }));
        await press(p, "#gx-resume", touch);
        const back = await waitState(p, "play", 4000);
        const focusBack = await p.evaluate(() => document.activeElement && document.activeElement.id);
        chk(back && focusBack === "game-input", `D. ${tag}: Resume counts down and play goes on, typing again`, focusBack);
        await p.evaluate(() => { Object.defineProperty(document, "hidden", { value: true, configurable: true }); Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
        const hid = await waitState(p, "pause", 1500);
        await p.evaluate(() => { Object.defineProperty(document, "hidden", { value: false, configurable: true }); Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true }); });
        chk(hid, `D. ${tag}: leaving the tab pauses`);
        await press(p, "#gx-resume", touch);
        await waitState(p, "play", 4000);
      }

      /* C: play. A wrong key first. */
      if (g.id === "boss") await p.waitForFunction(() => window.__ttGame.snapshot().phase === "fight");
      /* Keep the Fire counts no key before its first creature has come. */
      if (g.id === "fire") await p.waitForFunction(() => { const s = window.__ttGame.snapshot(); return s.phase === "wave" && s.creatures.length > 0; }, null, { timeout: 10000 });
      /* All Hands counts no key until a target is in hand: the order is
         picked first. */
      if (g.id === "crew") {
        await p.waitForFunction(() => !!window.__ttGame.snapshot().order, null, { timeout: 10000 });
        await p.keyboard.press((await snap(p)).order.text[0]);
      }
      const s0 = await snap(p);
      /* A key the round cannot want next: Ciphers might want a q. */
      const free = g.id !== "fire" ? "Q" : [..."QZXJ"].find((c) => !s0.creatures.some((x) => (x.gnats || [x.text[0]]).includes(c.toLowerCase())));
      await p.keyboard.press(g.id === "fire" ? free : g.id === "crew" ? "7" : g.id === "storm" || (g.id === "ciphers" && /^q/.test(s0.rest || "")) ? "Z" : "Q");
      const s1 = await snap(p);
      /* In Typing Golf it is typed, and held until Backspace (its own gate). */
      chk(s1.wrong === s0.wrong + 1 && s1.buffer === s0.buffer && (g.id !== "golf" || s1.error === "Q"), `C. ${tag}: a wrong key is counted${g.id === "golf" ? ", and held until Backspace" : " and not typed"}`, JSON.stringify({ w0: s0.wrong, w1: s1.wrong, b: s1.buffer }));
      /* A day's round waits until the word is right, as the test does with
         Stop on error at each word: the wrong key is taken out. */
      if (mode === "daily" && (g.id === "starbystar" || g.id === "comingtolight")) await p.keyboard.press("Backspace");
      /* Then type: to the end where typing ends it, else for a while
         and then let it run out. */
      const longPlay = (g.id === "race" && mode !== "pro") || (g.id === "boss");
      await typeFor(p, longPlay ? 25000 : g.id === "race" ? 1000 : g.play || 3500);
      const s2 = await snap(p);
      chk(s2.right >= 10, `C. ${tag}: typing the targets counts right keys`, `${s2.right} right, score ${s2.score}`);
      if (g.quit && !SPRINTS[key] && (await stateOf(p)) === "play") {
        await p.keyboard.press("Escape");
        await waitState(p, "pause", 2000);
        await press(p, "#gx-quit", touch);
      }
      const ended = await waitState(p, "end", g.id === "race" ? 25000 : 40000);
      const c = await p.evaluate(() => ({
        end: !document.getElementById("gx-end").hidden, arena: document.getElementById("gx-arena").hidden,
        title: document.getElementById("gx-end-title").textContent, score: document.getElementById("gx-end-score").textContent.trim(),
        stats: [...document.querySelectorAll("#gx-end-stats dt")].map((d) => d.textContent),
        focus: document.activeElement && document.activeElement.id, lock: document.documentElement.classList.contains("gx-lock"),
        running: document.body.hasAttribute("data-running"),
      }));
      chk(ended && c.end && c.arena && c.stats.includes("Accuracy") && (bySpeed(g, mode) ? !c.stats.includes("Speed") : c.stats.includes("Speed")) && c.focus === "gx-again" && !c.lock && !c.running, `C. ${tag}: the round ends on the end screen; Play again has focus`, JSON.stringify(c));
      if (g.id === "race" && longPlay) chk(/You won|New personal best/.test(c.title), `C. ${tag}: typing the whole text beats the ghost`, c.title);
      if (g.id === "race" && mode === "pro") chk(/The fox won/.test(c.title), `C. ${tag}: the 100 wpm ghost wins a race typed for 3 seconds`, c.title);
      if (g.id === "boss") chk(/You won|New personal best/.test(c.title), `C. ${tag}: five bosses defeated wins the round`, c.title);

      const card = await readCard(p);
      const shown = speedOf(bySpeed(g, mode) ? card.score : card.stats.Speed);
      chk(card.right > 0 && Math.abs(shown - roundSpeed(card)) <= 0.011, `C. ${tag}: the card's speed is the right keys over the round's time`, JSON.stringify({ shown, is: +roundSpeed(card).toFixed(3), right: card.right, ms: Math.round(card.ms) }));
      /* What stands over the buttons stands in the card's middle. */
      const off = await p.evaluate(() => { const m = (e) => { const r = e.getBoundingClientRect(); return (r.left + r.right) / 2; }, mid = m(document.getElementById("gx-end")); return [...document.querySelectorAll("#gx-end > p")].filter((e) => e.getClientRects().length && Math.abs(m(e) - mid) > 1).map((e) => e.id); });
      chk(!off.length, `C. ${tag}: every line of the card is centered`, off.join());
      /* The last frame may run past the end by a frame: 50 ms, at the gate's rate. */
      if (SPRINTS[key]) chk(card.ms >= SPRINTS[key] && card.ms <= SPRINTS[key] + 50 * (g.rate || 4) + 1, `C. ${tag}: the Sprint lasts ${SPRINTS[key] / 1000} seconds of the round's time`, Math.round(card.ms));
      if (touch) chk(card.buttons.every((b) => b.top >= 0 && b.bottom <= card.floor && b.left >= 0 && b.right <= 390), `C. ${tag}: Play again, Change mode and All games are on the first screen, clear of the tab bar`, JSON.stringify({ floor: card.floor, buttons: card.buttons }));
      /* The lines over the buttons vary with the round (the service points
         a fast robot is refused, a week's total), so the longest a race can
         have are put in, and the row is measured again. A race lost has one
         line there and no more. */
      if (touch && g.id === "race") {
        const lines = await p.evaluate((said) => {
          const chips = [...document.querySelectorAll("#gx-end-best .results__chip")], was = chips.map((c) => c.innerHTML);
          chips.forEach((c, i) => { c.textContent = said[i]; });
          const bottom = Math.max(...["#gx-again", "#gx-change", ".gx-end__actions a"].map((q) => Math.round(document.querySelector(q).getBoundingClientRect().bottom)));
          chips.forEach((c, i) => { c.innerHTML = was[i]; });
          return { chips: chips.length, bottom };
        }, ["Level with your personal best, to the whole wpm.", "No service points: the timing was not a person's typing."]);
        chk(lines.chips > 0 && lines.bottom <= card.floor, `C. ${tag}: with the longest lines over them, the buttons are still clear of the tab bar`, JSON.stringify({ ...lines, floor: card.floor }));
      }

      /* E */
      const prof = await profile(p);
      const m = ((prof.gameStats || {}).byMode || {})[key] || {};
      chk((c.title === "New personal best") === (m.wins === 1) && card.gold === (m.wins === 1), `C. ${tag}: a first round is headed "New personal best" only when it was won`, JSON.stringify({ title: c.title, wins: m.wins || 0, gold: card.gold }));
      chk(m.rounds === 1 && typeof m.lastPlayedAt === "string" && m.bestCount != null, `E. ${tag}: the round is kept under ${key}`, JSON.stringify(m));
      chk(typeof m.bestAcc === "number" && m.bestAcc > 0 && m.bestAcc <= 100, `E. ${tag}: with its accuracy, the best so far, for Stats`, JSON.stringify(m));
      /* The cars roll on past the line; the card's speed leaves that out, as the kept one does. */
      if (g.id === "race" && longPlay) chk(Math.abs(shown - m.highScore) <= 0.51, `E. ${tag}: the card shows the speed that is kept`, JSON.stringify({ shown, kept: m.highScore }));
      if (g.id === "race" && longPlay) chk(m.wins === 1 && m.highScore > 0, `E. ${tag}: a win counts, and its speed is the personal best`, JSON.stringify(m));
      if (g.id === "race" && mode === "pro") chk(!m.highScore && !m.wins, `E. ${tag}: a lost race sets no personal best`, JSON.stringify(m));
      chk((prof.achievements || []).includes("game-first-round"), `E. ${tag}: First round is earned`, JSON.stringify(prof.achievements));

      /* F */
      const f = await p.evaluate(() => ({
        arena: document.getElementById("gx-arena").getAttribute("aria-label"),
        input: document.getElementById("game-input").getAttribute("aria-label"),
        pause: document.getElementById("game-pause").getAttribute("aria-label"),
        end: document.getElementById("gx-end").getAttribute("aria-labelledby"),
        said: window.__gtLive.length, last: window.__gtLive[window.__gtLive.length - 1],
      }));
      chk(f.arena && f.input && f.pause === "Pause" && f.end && f.said >= 3, `F. ${tag}: names, and the live region spoke during play`, JSON.stringify(f));
      chk(p.errors.length === 0, `A. ${tag}: no console errors`, p.errors.join(" | "));
      await ctx.close();
    }
  }
}

/* E: a short round is not kept. */
if (has("catch")) {
  console.log("\nshort rounds");
  const { ctx, p } = await newPage(VIEWS[1]);
  await openGame(p, gameOf("catch"), "classic");
  await p.click("#game-start");
  await waitState(p, "play");
  await p.keyboard.press("Escape");
  await waitState(p, "pause");
  await p.click("#gx-quit");
  await waitState(p, "end");
  const prof = await profile(p);
  const note = await p.evaluate(() => document.getElementById("gx-end-note").textContent);
  chk(!((prof.gameStats || {}).byMode || {})["catch-classic"] && /not kept/.test(note), "E. a round ended with no keys is not kept, and the end screen says so", note);
  await ctx.close();
}

/* G: room for the keyboard. */
if (has("catch")) {
  console.log("\nkeyboards");
  const { ctx, p } = await newPage(VIEWS[0]);
  await openGame(p, gameOf("catch"), "defuse", { preferences: { mobileKeyboard: true } });
  await p.tap("#game-start");
  await waitState(p, "play");
  await p.waitForTimeout(300);
  const g1 = await p.evaluate(() => {
    const k = document.getElementById("tt-vkbd");
    const ar = document.getElementById("gx-arena").getBoundingClientRect();
    const line = document.getElementById("gx-line").getBoundingClientRect();
    return { k: !!k, kTop: k ? Math.round(k.getBoundingClientRect().top) : null, arBottom: Math.round(ar.bottom), lineBottom: Math.round(line.bottom), inputmode: document.getElementById("game-input").getAttribute("inputmode") };
  });
  chk(g1.k && g1.arBottom <= g1.kTop + 1 && g1.lineBottom <= g1.kTop + 1 && g1.inputmode === "none", "G. with the site's typing keyboard on, the arena and its line end above it, and the phone's keyboard stays closed", JSON.stringify(g1));
  const word = (await snap(p)).words[0].text;
  for (const ch of word) await p.tap(`#tt-vkbd [data-k="${ch}"]`);
  await p.waitForTimeout(150);
  const g2 = await snap(p);
  chk(g2.caught === 1 && g2.right === word.length, "G. tapping the typing keyboard's keys catches the word", JSON.stringify({ word, caught: g2.caught, right: g2.right }));
  await ctx.close();

  const { ctx: c2, p: p2 } = await newPage(VIEWS[0]);
  await openGame(p2, gameOf("catch"), "classic");
  await p2.tap("#game-start");
  await waitState(p2, "play");
  await p2.setViewportSize({ width: 390, height: 500 });
  await p2.waitForTimeout(400);
  const g3 = await p2.evaluate(() => {
    const ar = document.getElementById("gx-arena").getBoundingClientRect();
    const line = document.getElementById("gx-line").getBoundingClientRect();
    const st = document.getElementById("gx-stage").getBoundingClientRect();
    return { arBottom: Math.round(ar.bottom), lineBottom: Math.round(line.bottom), stage: Math.round(st.height), vh: innerHeight };
  });
  chk(g3.arBottom <= g3.vh && g3.lineBottom <= g3.vh && g3.stage >= 150, "G. with 500 px of screen left (a phone's keyboard up) the arena fits it, the line stays on screen, and the stage keeps 150 px", JSON.stringify(g3));
  await p2.setViewportSize({ width: 844, height: 390 });
  await p2.waitForTimeout(400);
  const g4 = await p2.evaluate(() => {
    const line = document.getElementById("gx-line").getBoundingClientRect();
    return { lineBottom: Math.round(line.bottom), vh: innerHeight, compact: document.getElementById("gx-arena").hasAttribute("data-compact"), overflowX: document.documentElement.scrollWidth > innerWidth };
  });
  chk(g4.lineBottom <= g4.vh && g4.compact, "G. turned to landscape the arena goes compact and the line stays on screen", JSON.stringify(g4));
  await c2.close();
}

/* M: the round's end. */
if (gameOf("race")) {
  console.log("\nthe round's end");
  for (const view of VIEWS) {
    const { ctx, p } = await newPage(view);
    await openGame(p, gameOf("race"), "easy");
    await press(p, "#game-start", view.hasTouch);
    await waitState(p, "play");
    const text = (await snap(p)).text;
    /* Space and Enter, on from the last letter as a typist's would be. */
    await p.keyboard.type(text, { delay: 5 });
    for (let i = 0; i < 6; i++) { await p.keyboard.press(i % 2 ? "Enter" : "Space"); await p.waitForTimeout(120); }
    await p.waitForTimeout(300);
    const m1 = await p.evaluate(() => ({ state: window.__ttGame.state, card: !document.getElementById("gx-end").hidden, dialog: !!document.querySelector("dialog[open]"), focus: document.activeElement.id }));
    chk(m1.state === "end" && m1.card && !m1.dialog && m1.focus === "gx-again", `M. ${view.name}: keys typed on as the race ends start nothing; the end card stays`, JSON.stringify(m1));
    await p.waitForTimeout(700);
    await p.keyboard.press("Enter");
    const again = await waitState(p, "play", 5000);
    chk(again, `M. ${view.name}: Enter pressed after that plays again`, await stateOf(p));
    if (again) {
      /* Enter goes down in the race, and stays down past its end. */
      const t2 = (await snap(p)).text;
      await p.keyboard.type(t2.slice(0, -1), { delay: 5 });
      await p.keyboard.down("Enter");
      await p.keyboard.type(t2.slice(-1));
      await waitState(p, "end");
      await p.waitForTimeout(2300);
      await p.keyboard.down("Enter");
      await p.waitForTimeout(60);
      const held = await stateOf(p);
      await p.keyboard.up("Enter");
      await p.waitForTimeout(60);
      chk(held === "end" && (await stateOf(p)) === "end", `M. ${view.name}: a key held down since the round starts nothing`, held);
      await p.keyboard.press("Space");
      chk(await waitState(p, "play", 5000), `M. ${view.name}: and Space pressed anew plays again`, await stateOf(p));
    }
    await ctx.close();
  }
}
if (gameOf("boss")) {
  /* Ten right keys and no word finished: a speed, and a loss, on a short
     phone; the second time a word is finished too, over a best of 10 points. */
  for (const had of [0, 1]) {
    const { ctx, p } = await newPage({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true });
    await openGame(p, gameOf("boss"), "battle", had ? { gameStats: { rounds: 1, byMode: { "boss-battle": { highScore: 10, rounds: 1 } } } } : {});
    await p.tap("#game-start");
    await waitState(p, "play");
    /* The first boss walks in before it can be hit. */
    await p.waitForFunction(() => window.__ttGame.snapshot().phase === "fight");
    if (had) { const w = await snap(p); await p.keyboard.type(w.word); }
    for (let i = 0; i < 12; i++) {
      const s = await snap(p);
      if (s.state !== "play" || s.right >= 12) break;
      if (s.word) await p.keyboard.type(s.word.slice(0, -1));
      await p.keyboard.press("Enter");
    }
    await p.evaluate(() => { window.__ttGameRate = 8; });
    const ended = await waitState(p, "end", 20000);
    const c = await readCard(p);
    if (!had) {
      chk(ended && c.right >= 10 && speedOf(c.stats.Speed) > 0 && Math.abs(speedOf(c.stats.Speed) - roundSpeed(c)) <= 0.011, "M. Boss Battle: right keys with no word finished still have a speed", JSON.stringify({ stats: c.stats, right: c.right }));
    } else chk(ended && c.title === "New personal best" && c.gold && /last best was 10/.test(c.best), "M. a lost round that beats your best is headed as a best", JSON.stringify({ title: c.title, best: c.best }));
    chk(c.buttons[0].top >= 0 && c.buttons[0].bottom <= c.floor, "M. on a phone 664 px tall, Play again is in view and clear of the tab bar", JSON.stringify({ floor: c.floor, again: c.buttons[0] }));
    await ctx.close();
  }
}

/* P: pace, and the end card's line and strip. */
if (gameOf("boss")) {
  console.log("\npace, the line and the strip");
  const P = await import("../src/assets/js/games/pace.js");
  const L = await import("../src/assets/js/games/end-lines.js");
  const runs = (list) => ({ sessions: list.map((wpm, i) => ({ wpm, at: `2026-12-${String(10 + i).padStart(2, "0")}T00:00:00.000Z` })) });
  chk(P.startPace({}) === 40 && P.startPace(runs([90, 90])) === 40 && P.startPace(runs([61, 72, 58])) === 60 && P.startPace(runs([300, 300, 300])) === 130 && P.startPace(runs([3, 3, 3])) === 15, "P. a pace starts at the middle of your recent runs, at 40 without three, and stays from 15 to 130");
  chk(P.nextPace(50) === 55 && P.nextPace(130) === null && P.paceWeight(null) === 1 && P.paceWeight(40) === 1 && P.paceWeight(80) === 2 && P.keyMs(60) === 200, "P. the next pace, a point's weight and a key's time");
  const T = (o) => L.tipFor({ right: 60, wrong: 1, lost: [], missed: { e: 1 }, ...o });
  chk(/^2 of the 3 you lost had eight letters/.test(T({ lost: [{ text: "elephant" }, { text: "mountain" }, { text: "cat" }] })) && /^20 of your 80 keys/.test(T({ wrong: 20 })) && /missed E 4 times/.test(T({ wrong: 5, missed: { e: 4, t: 1 } })) && /missed Space twice/.test(T({ wrong: 2, missed: { " ": 2 } })) && /missed the quotation mark twice/.test(T({ wrong: 2, missed: { '"': 2 } })) && /Not one wrong key/.test(T({ wrong: 0, missed: {} })) && T({}) === "" && T({ right: 4, wrong: 4 }) === "", "P. the tip follows from the round, and says nothing where there is nothing to say");
  const st = L.strip({ rights: Array.from({ length: 100 }, (_, i) => i * 100), lost: [{ t: 5000 }], ms: 10000 });
  chk(st.bars.length === 10 && st.bars.every((b) => Math.abs(b.wpm - 120) < 0.01) && st.marks[0] === 0.5 && L.strip({ rights: [1], ms: 9000 }) === null, "P. the strip's bars are the speed in each part of the round, and its marks stand where something was lost");
  for (const view of VIEWS) {
    const { ctx, p } = await newPage(view);
    /* Battle has a pace; One at a time is given one here, so that two
       modes with a pace can be told apart. */
    await p.route("**/practice/boss/**", async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace(/"id":"calm",/g, '"id":"calm","pace":true,') }); });
    await openGame(p, gameOf("boss"), "battle");
    const at = () => p.evaluate(() => ({ shown: !document.getElementById("gx-pace").hidden, out: document.getElementById("gx-pace-out").textContent, said: document.getElementById("gx-pace-in").getAttribute("aria-valuetext"), top: document.getElementById("gx-pace-top").textContent, kept: (JSON.parse(localStorage.getItem("tt:profiles"))[0].preferences || {}).gamePace || {} }));
    const a = await at();
    chk(a.shown && a.out === "40 wpm" && a.said === "40 wpm" && !a.top, `P. ${view.name}: a mode with a pace shows the stepper, at 40 for someone new`, JSON.stringify(a));
    await press(p, '[data-gx-pace-step="1"]', view.hasTouch);
    await p.focus("#gx-pace-in");
    await p.keyboard.press("ArrowRight");
    const b = await at();
    await press(p, '[data-gx-mode="calm"]', view.hasTouch);
    const other = await at();
    await press(p, '[data-gx-mode="battle"]', view.hasTouch);
    chk(b.out === "50 wpm" && b.kept["boss-battle"] === 50 && other.out === "40 wpm" && (await at()).out === "50 wpm", `P. ${view.name}: a press and an arrow key each move it five, and each mode keeps its own`, JSON.stringify({ b, other }));
    const size = await p.evaluate(() => [...document.querySelectorAll("[data-gx-pace-step], .gx-pace__mid")].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
    chk(size.every(([w, h]) => w >= 44 && h >= 44), `P. ${view.name}: its places to press are 44 px or more`, JSON.stringify(size));
    await p.evaluate(() => { window.__ttGameRate = 2; });
    await press(p, "#game-start", view.hasTouch);
    await waitState(p, "play");
    const s = await snap(p);
    await typeFor(p, 25000);
    await waitState(p, "end", 20000);
    const c = await readCard(p);
    const e = await p.evaluate(() => ({ next: document.getElementById("gx-next").hidden ? "" : document.getElementById("gx-next").textContent, bars: document.querySelectorAll(".gx-strip__bar").length, marks: document.querySelectorAll(".gx-strip__mark").length, strip: document.getElementById("gx-strip-bars").getAttribute("aria-label"), tip: document.getElementById("gx-end-tip").textContent, lost: window.__ttGame.snapshot().lostAt }));
    const m = (await profile(p)).gameStats.byMode["boss-battle"];
    chk(s.pace === 50 && s.weight === 1.25 && c.stats.Pace === "50 wpm" && m.topPace === 50 && e.next === "Try 55 wpm", `P. ${view.name}: the round reads its pace, and a win keeps the highest and offers the next`, JSON.stringify({ pace: s.pace, weight: s.weight, stats: c.stats, top: m.topPace, next: e.next }));
    chk(e.bars >= 5 && e.marks === e.lost && /^Your speed through the round, [\d.]+ wpm at the slowest and [\d.]+ wpm at the fastest\./.test(e.strip), `P. ${view.name}: the card draws the round and says it`, JSON.stringify(e));
    if (view.hasTouch) chk(c.buttons.every((x) => x.top >= 0 && x.bottom <= c.floor && x.right - x.left >= 120 && x.bottom - x.top <= 60), "P. with the next pace offered, the buttons are still on a phone's first screen", JSON.stringify({ floor: c.floor, buttons: c.buttons }));
    /* The card takes no touch for its first 600 ms (M). */
    await p.waitForTimeout(700);
    await press(p, "#gx-next", view.hasTouch);
    await waitState(p, "play");
    /* Won at 50, so no hard win; a win at 70 or more is one. */
    chk(!("hardWins" in m), `P. ${view.name}: a win at 50 is not counted as a hard one`, JSON.stringify(m));
    chk((await snap(p)).pace === 55 && (await at()).kept["boss-battle"] === 55, `P. ${view.name}: the offer starts a round at the next pace`);
    await ctx.close();
  }
  {
    const { ctx, p } = await newPage(VIEWS[1]);
    await openGame(p, gameOf("boss"), "battle", { preferences: { gamePace: { "boss-battle": 70 } }, gameStats: { rounds: 1, byMode: { "boss-battle": { highScore: 1, rounds: 1, wins: 1, topPace: 90, hardWins: 4 } } } });
    await p.evaluate(() => { window.__ttGameRate = 2; });
    await p.click("#game-start");
    await waitState(p, "play");
    await typeFor(p, 25000);
    await waitState(p, "end", 20000);
    const m = (await profile(p)).gameStats.byMode["boss-battle"];
    chk(m.wins === 2 && m.hardWins === 5 && m.topPace === 90, "P. a win at pace 70 is counted as a hard one, and a lower pace never lowers the highest", JSON.stringify(m));
    await ctx.close();
  }
  const { ctx, p } = await newPage(VIEWS[0]);
  await openGame(p, { url: "/practice/race/" }, "easy");
  chk(await p.evaluate(() => document.getElementById("gx-pace").hidden && document.getElementById("gx-pace").getBoundingClientRect().height === 0), "P. a mode with no pace shows no stepper");
  await ctx.close();
}

/* N: no letter of the race's line is cut in half. */
if (gameOf("race")) {
  for (const width of [360, 390, 768, 1280, 1440]) {
    const { ctx, p } = await newPage({ viewport: { width, height: width < 700 ? 844 : 800 }, isMobile: width < 700, hasTouch: width < 700 });
    await openGame(p, gameOf("race"), "easy");
    await press(p, "#game-start", width < 700);
    await waitState(p, "play");
    const cuts = [];
    let seen = 0;
    for (let step = 0; step < 4; step++) {
      const r = await p.evaluate(() => {
        const typed = document.getElementById("gx-typed");
        const clips = [typed, ...typed.querySelectorAll("*")].filter((e) => getComputedStyle(e).overflowX !== "visible");
        let left = -Infinity, right = Infinity;
        for (const e of clips) { const b = e.getBoundingClientRect(); left = Math.max(left, b.left + e.clientLeft); right = Math.min(right, b.left + e.clientLeft + e.clientWidth); }
        const cut = [];
        let seen = 0;
        for (const c of typed.querySelectorAll(".gx-tape__c")) {
          if (!c.textContent.trim()) continue;
          const range = document.createRange(); range.selectNodeContents(c);
          const b = range.getBoundingClientRect();
          if (b.right <= left + 0.5 || b.left >= right - 0.5) continue;
          seen++;
          if (b.left < left - 0.5 || b.right > right + 0.5) cut.push(`${c.textContent} ${(b.left - left).toFixed(1)} ${(right - b.right).toFixed(1)}`);
        }
        return { cut, seen };
      });
      cuts.push(...r.cut); seen += r.seen;
      const s = await snap(p);
      await p.keyboard.type(s.text.slice(s.cursor, s.cursor + 9), { delay: 5 });
    }
    chk(seen >= 40 && cuts.length === 0, `N. ${width} px: no letter of the race's line is cut at its ends`, JSON.stringify({ seen, cuts: cuts.slice(0, 4) }));
    await ctx.close();
  }
}

/* N, on a phone: the text is three lines, and the end card draws the race
   (games/race-look.js; plans/games.md, section 4). */
if (gameOf("race")) {
  const L = await import("../src/assets/js/games/race-look.js");
  const text = "the quick brown fox jumps over a lazy dog and then it goes home again to sleep";
  const whole = [12, 20, 25, 33].every((cols) => { const s = L.linesOf(text, cols), parts = s.map((f, i) => text.slice(f, s[i + 1] ?? text.length)); return parts.join("") === text && parts.every((x) => x.length <= cols) && parts.slice(0, -1).every((x) => x.endsWith(" ")); });
  chk(whole, "N. the lines hold whole words, none longer than the line, and nothing is lost");
  const race = (n, step, more) => L.chase({ places: Array.from({ length: n }, (_, i) => [(i + 1) * step, i + 1]), N: 160, ghostPerMs: 0.005, ...more });
  const won = race(160, 150, { ms: 24000, won: true }), lost = race(100, 320, { ms: 32000 }), late = race(160, 250, { ms: 40000, whole: true });
  chk(won.line === "8.0 seconds ahead" && lost.line === "60 characters behind" && late.line === "8.0 seconds behind" && late.say.endsWith("You finished 8.0 seconds behind the ghost.") && late.ghost.at(-1)[1] === 1 && race(3, 100, { ms: 32000 }) === null && won.you.length < 70, "N. the drawing says how far apart you were at the end, and is not drawn for a race hardly begun", `${won.line}; ${lost.line}`);
  for (const [width, height] of [[360, 640], [390, 844]]) {
    const { ctx, p } = await newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
    await openGame(p, gameOf("race"), "easy");
    await press(p, "#game-start", true);
    await waitState(p, "play");
    const looks = [];
    for (let i = 0; i < 24; i++) {
      const s = await snap(p);
      if (s.state !== "play") break;
      await p.keyboard.type(s.text.slice(s.cursor, s.cursor + 6), { delay: 4 });
      await p.waitForTimeout(180);
      looks.push(await p.evaluate(() => {
        const win = document.querySelector(".gx-tape__win").getBoundingClientRect(), cur = document.querySelector(".gx-tape__c.is-cur");
        if (!cur) return null;
        const line = cur.closest(".gx-tape__line"), l = line.getBoundingClientRect(), next = line.nextElementSibling, n = next && next.getBoundingClientRect();
        return { mid: Math.abs((l.top + l.bottom) / 2 - (win.top + win.bottom) / 2) < 3, next: !next || (n.bottom <= win.bottom + 1 && n.right <= win.right + 1), ahead: line.textContent.length + (next ? next.textContent.length : 0), wide: l.right <= win.right + 1, inView: win.bottom <= innerHeight };
      }));
    }
    const seen = looks.filter(Boolean);
    chk(seen.length >= 20 && seen.every((x) => x.mid && x.next && x.wide && x.inView), `N. ${width} by ${height}: the line being typed is in the middle, and the next stands whole under it`, JSON.stringify(seen.find((x) => !(x.mid && x.next && x.wide && x.inView)) || { looks: seen.length }));
    for (let i = 0; i < 40; i++) { const s = await snap(p); if (s.state !== "play") break; await p.keyboard.type(s.text.slice(s.cursor, s.cursor + 9), { delay: 4 }); }
    await waitState(p, "end", 8000);
    await p.waitForTimeout(300);
    const e = await p.evaluate(() => { const f = document.querySelector(".gx-chase"), svg = f && f.querySelector("svg"); return { one: document.querySelectorAll(".gx-chase").length, strip: document.getElementById("gx-end-strip").hidden, cap: f && f.textContent.replace(/\s+/g, " ").trim(), label: svg && svg.getAttribute("aria-label"), tall: svg && svg.getBoundingClientRect().height, side: document.documentElement.scrollWidth <= innerWidth, speeds: (document.getElementById("gx-end").textContent.match(/wpm/g) || []).length }; });
    chk(e.one === 1 && e.strip && /You ?The toad ?[\d.]+ seconds ahead/.test(e.cap) && /and the toad's, .*You finished [\d.]+ seconds ahead of the toad\./.test(e.label) && e.tall > 80 && e.side, `N. ${width} by ${height}: the end card draws you and the ghost, in place of the strip`, JSON.stringify(e));
    await ctx.close();
  }
  /* The other car wins, and the text is still typed to its end: no key lost,
     the winner named once, and the card with both times. */
  for (const view of VIEWS) {
    const { ctx, p } = await newPage(view);
    await openGame(p, gameOf("race"), "pro");
    await p.evaluate(() => { window.__said = []; new MutationObserver(() => window.__said.push(document.getElementById("gx-live").textContent.trim())).observe(document.getElementById("gx-live"), { childList: true, characterData: true, subtree: true }); });
    await press(p, "#game-start", view.hasTouch);
    await waitState(p, "play");
    const text = (await snap(p)).text;
    await p.keyboard.type(text.slice(0, 40), { delay: 20 });
    await p.waitForFunction(() => window.__ttGame.snapshot().theirs > 0, null, { timeout: 40000 });
    const s0 = await snap(p), plate = await p.evaluate(() => { const e = document.querySelector(".gx-race__won"), r = e && e.getBoundingClientRect(), t = document.getElementById("gx-typed").getBoundingClientRect(); return { text: e && e.textContent, seen: !!r && r.height > 0 && r.bottom <= t.top + 1 && !document.querySelector(".gx-race__note:not(.gx-race__won)") }; });
    await p.keyboard.type(text.slice(40, -1), { delay: 25 });
    await p.waitForTimeout(700);
    const s1 = await snap(p);
    chk(s0.state === "play" && s1.state === "play" && s1.cursor === text.length - 1 && s1.wrong === s0.wrong && plate.text === "The fox won" && plate.seen, `N. ${view.name}: the other car is home first, the plate names it, and the typing goes on with no key lost`, JSON.stringify({ was: s0.cursor, now: s1.cursor, of: text.length, plate, state: s1.state }));
    await p.keyboard.type(text.slice(-1));
    await waitState(p, "end", 8000);
    await p.waitForTimeout(300);
    const e = await p.evaluate(() => ({ title: document.getElementById("gx-end-title").textContent, stats: document.getElementById("gx-end-stats").textContent, line: (document.querySelector(".gx-chase figcaption") || {}).textContent, photo: !!document.querySelector(".gx-photo"), said: window.__said.filter((t) => t.startsWith("The fox won. ") && !/Accuracy/.test(t)).length }));
    const m = (await profile(p)).gameStats.byMode["race-pro"];
    chk(e.title === "The fox won" && /The fox[\d.]+ s/.test(e.stats) && !/of the way/.test(e.stats) && /[\d.]+ seconds behind/.test(e.line || "") && e.photo && e.said === 1, `N. ${view.name}: the card says who won, both times, and how far behind`, JSON.stringify(e));
    chk(m && m.rounds === 1 && !m.wins && !m.highScore, `N. ${view.name}: it is kept as a round, and as no win and no best`, JSON.stringify(m));
    await ctx.close();
  }
  /* Somebody who stops typing after that is let go. */
  {
    const { ctx, p } = await newPage(VIEWS[1]);
    await openGame(p, gameOf("race"), "pro");
    await press(p, "#game-start", false);
    await waitState(p, "play");
    await p.evaluate(() => { window.__ttGameRate = 4; });
    await p.waitForFunction(() => window.__ttGame.snapshot().theirs > 0, null, { timeout: 40000 });
    await p.keyboard.type((await snap(p)).text.slice(0, 3));
    await p.waitForTimeout(1500);
    const still = (await snap(p)).state;
    chk(still === "play" && await waitState(p, "end", 9000), "N. fifteen seconds without a key after that end the race", still);
    await ctx.close();
  }
  const { ctx, p } = await newPage(VIEWS[1]);
  await openGame(p, gameOf("race"), "easy");
  await press(p, "#game-start", false);
  await waitState(p, "play");
  const two = await p.evaluate(() => { const win = document.querySelector(".gx-tape__win").getBoundingClientRect(), all = [...document.querySelectorAll(".gx-tape__line")], at = all.indexOf(document.querySelector(".gx-tape__c.is-cur").closest(".gx-tape__line")), inside = (e) => { const r = e.getBoundingClientRect(); return r.top >= win.top - 1 && r.bottom <= win.bottom + 1 && r.right <= win.right + 1; }; return { at, seen: all.filter(inside).length, next: all.length < 2 || inside(all[1]) }; });
  chk(two.at === 0 && two.seen === 2 && two.next, "N. a computer shows two whole lines, the one being typed and the next", JSON.stringify(two));
  await ctx.close();
}

/* V: the orchard. What is typed is seen: a caught word's fruit is in the
   crate, a landed one lies on the road, and a round's end is shown before
   its card. */
if (has("catch")) {
  console.log("\nthe orchard");
  const { ctx, p } = await newPage(VIEWS[1]);
  await openGame(p, gameOf("catch"), "classic");
  await p.click("#game-start");
  await waitState(p, "play");
  for (let i = 0; i < 2; i++) { await p.waitForFunction(() => window.__ttGame.snapshot().words.length > 0); await p.keyboard.type((await snap(p)).words[0].text, { delay: 20 }); await p.waitForTimeout(300); }
  await p.waitForFunction(() => { const s = window.__ttGame.snapshot().scene; return s.heap === 2 && s.flying === 0; }, null, { timeout: 4000 }).catch(() => {});
  const v1 = (await snap(p)).scene;
  chk(v1.heap === 2 && v1.lost === 0, "V. two words caught, and two fruits in the crate", JSON.stringify(v1));
  await p.evaluate(() => { window.__ttGameRate = 12; });
  await p.waitForFunction(() => window.__ttGame.snapshot().missed === 1, null, { timeout: 15000 });
  const v2 = (await snap(p)).scene;
  chk(v2.lost === 1 && v2.crows === 1, "V. a word that lands leaves its fruit on the road, and a crow comes", JSON.stringify(v2));
  await p.waitForFunction(() => window.__ttGame.state === "ending", null, { timeout: 20000 });
  const v3 = await p.evaluate(() => ({ arena: !document.getElementById("gx-arena").hidden, card: !document.getElementById("gx-end").hidden }));
  chk(v3.arena && !v3.card, "V. the round's end is shown before its card", JSON.stringify(v3));
  await waitState(p, "end");
  chk(await p.evaluate(() => !document.querySelector(".gx-place")), "V. and the stage is gone when the card is up");
  await ctx.close();
  /* A key skips the showing; with motion off there is none. */
  for (const reduced of [false, true]) {
    const { ctx: c2, p: q } = await newPage(VIEWS[1], { reduced });
    await openGame(q, gameOf("catch"), "classic");
    await q.click("#game-start");
    await waitState(q, "play");
    await q.evaluate(() => { window.__ttSeen = []; let was = ""; const f = () => { const s = window.__ttGame.state; if (s !== was) { was = s; window.__ttSeen.push([s, performance.now()]); } requestAnimationFrame(f); }; f(); window.__ttGameRate = 12; });
    await q.waitForFunction(() => window.__ttSeen.some(([s]) => s === "ending" || s === "end"), null, { timeout: 30000 });
    if (!reduced) { await q.evaluate(() => { window.__ttGameRate = 1; }); await q.waitForTimeout(650); await q.keyboard.press("x"); }
    await waitState(q, "end");
    const ms = await q.evaluate(() => { const at = Object.fromEntries(window.__ttSeen); return Math.round(at.end - (at.ending ?? at.end)); });
    chk(ms < (reduced ? 200 : 1500), reduced ? "V. with motion off, the card comes at once" : "V. a key skips the showing", `${ms} ms`);
    await c2.close();
  }
}

/* H: reduced motion. */
if (has("catch")) {
  console.log("\nreduced motion");
  const { ctx, p } = await newPage(VIEWS[1], { reduced: true });
  await openGame(p, gameOf("catch"), "defuse");
  await p.click("#game-start");
  await waitState(p, "play");
  const word = (await snap(p)).words[0].text;
  await p.keyboard.type(word, { delay: 10 });
  const h = await p.evaluate(() => ({ reduced: document.getElementById("gx").hasAttribute("data-reduced"), dying: document.querySelectorAll(".is-caught, .gx-float").length }));
  chk(h.reduced && h.dying === 0, "H. with reduced motion, the shell knows, and a caught word goes at once with no float", JSON.stringify(h));
  await ctx.close();
}

/* I: frame time under a slowed CPU. */
for (const gid of ["catch", "storm"]) {
  if (!has("frames")) continue;
  console.log(`\nframes, ${gid}`);
  const g = ALL_GAMES.find((x) => x.id === gid);
  const { ctx, p } = await newPage(VIEWS[0]);
  /* Sprint and Mixed: rounds that cannot end in the four seconds measured. */
  await openGame(p, g, gid === "catch" ? "sprint" : "mixed");
  await p.evaluate(() => { window.__ttGameRate = 1; });
  await p.tap("#game-start");
  await waitState(p, "play");
  await p.waitForTimeout(2500);
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await p.evaluate(() => window.__ttGame.resetCosts());
  const framesP = p.evaluate(() => new Promise((res) => { const ts = []; const t0 = performance.now(); const f = (t) => { ts.push(t); if (t - t0 < 4000) requestAnimationFrame(f); else { const d = ts.slice(1).map((x, i) => x - ts[i]).sort((a, b) => a - b); res({ n: d.length, p50: +d[Math.floor(d.length / 2)].toFixed(1), p95: +d[Math.floor(d.length * 0.95)].toFixed(1), max: +d[d.length - 1].toFixed(1) }); } }; requestAnimationFrame(f); }));
  await typeFor(p, 3800);
  const fr = await framesP;
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  const cost = await p.evaluate(() => { const c = window.__ttGame.frameCosts().sort((a, b) => a - b); return { n: c.length, p50: +c[Math.floor(c.length / 2)].toFixed(2), p95: +c[Math.floor(c.length * 0.95)].toFixed(2), max: +c[c.length - 1].toFixed(2) }; });
  /* Two measures. The gap between frames is the machine's as much as
     the game's (a page doing nothing shows 100 ms gaps on a busy test
     machine), so it is held to its median only. The game's own work in
     each frame, slowed four times, must leave most of a 60 fps frame
     free: 4 ms at the 95th percentile. */
  chk(fr.p50 <= 17.5, `I. ${gid}: the median frame at 4x CPU slowdown while typing is a 60 fps frame`, JSON.stringify(fr));
  chk(cost.n > 100 && cost.p95 <= 4, `I. ${gid}: the game's own work per frame at 4x slowdown (median, 95th, worst ms)`, JSON.stringify(cost));
  await ctx.close();
}

/* J: the games page. */
if (has("pages")) {
  console.log("\nthe games page");
  const { ctx, p } = await newPage(VIEWS[0]);
  await p.goto(B + "/games/", { waitUntil: "load" });
  await freshProfile(p, { gameStats: { byMode: { "catch-sprint": { highScore: 1234, rounds: 2 }, "race-medium": { highScore: 64, rounds: 1, wins: 1 } } } });
  await p.goto(B + "/games/", { waitUntil: "load" });
  await p.waitForTimeout(300);
  const j = await p.evaluate(() => ({
    cards: [...document.querySelectorAll(".game-item")].map((c) => c.dataset.gameId),
    /* Every game is a tile with its best from any mode. Until December
       10, 2026 the newest game stood large at the top (the owner: "for
       games I don't want a huge ciphers card anywhere"). */
    feature: document.querySelectorAll(".game-feature, [class*='game-feature']").length,
    heights: [...document.querySelectorAll(".game-grid > .game-tile .game-tile__title")].map((e) => Math.round(parseFloat(getComputedStyle(e).fontSize))),
    tops: Object.fromEntries([...document.querySelectorAll("[data-game-top]")].map((e) => [e.dataset.gameTop, e.textContent])),
    tiles: document.querySelectorAll(".game-grid > .game-tile").length,
    /* Play together, once rooms are open: one link, and no game of its own. */
    together: document.querySelectorAll('.game-grid > .game-tile[href="/games/together/"]').length,
    /* A race of two at one keyboard (release 917): a page of its own. */
    two: document.querySelectorAll('.game-grid > .game-tile[href="/games/race-of-two/"]').length,
    /* Each tile is one link, to its game (the owner, December 22, 2026). */
    links: [...document.querySelectorAll(".game-item")].map((c) => c.getAttribute("href")),
    inside: document.querySelectorAll(".game-grid a a, .game-grid button, .game-grid :not(.game-item) > a").length,
    /* Word Stack and Word Snake came back as new games in releases 121
       and 122, and were retired in release 127. */
    retired: /Hangman|Memory Type|Bigram Drill|Story Mode|Stroop|Asteroids|Word Stack|Word Snake/.test(document.querySelector("main").textContent),
    overflowX: document.documentElement.scrollWidth > innerWidth,
  }));
  const GAMES = (await import("../src/_data/games.js")).default;
  chk(j.cards.join() === GAMES.map((g) => g.id).join() && j.cards.join() === "catch,race,boss,storm,stars,golf,skyline,ciphers,fireworks,fire,starbystar,worldbyworld,crew,comingtolight" && j.links.join() === GAMES.map((g) => g.url).join() && j.inside === 0 && !j.retired && !j.overflowX, "J. every game, in the games' own order; each tile one link to its game, and nothing else to press in the grid; no retired game", JSON.stringify(j));
  /* The page no longer links each mode, so the search does. */
  const found = JSON.parse(await (await fetch(B + "/data/search-pages.json")).text()).pages.map((x) => x.url);
  const unfound = GAMES.flatMap((g) => g.modes.slice(1).map((m) => `${g.url}?mode=${m.id}`)).filter((u) => !found.includes(u));
  chk(unfound.length === 0 && GAMES.every((g) => found.includes(g.url)), "J. the search finds every game, and each of its modes by name", unfound.slice(0, 4).join(" "));
  chk(GAMES.filter((g) => g.newest).length === 1, "J. one game is marked the newest (src/_data/games.js)");
  chk(j.feature === 0 && j.tiles === GAMES.length + j.two + j.together && j.two === 1 && j.together <= 1 && new Set(j.heights).size === 1 && j.tops.catch === "Best 1,234" && j.tops.race === "Best 64 wpm" && j.tops.boss === "" && j.tops.ciphers === "" && j.tops.skyline === "",
    "J. every game a tile of one size, none large, with its best from any mode, or nothing while unplayed", JSON.stringify({ feature: j.feature, tiles: j.tiles, heights: j.heights, tops: j.tops }));
  /* The best of each mode, which the tile no longer lists, is on the
     game's own start screen, and nothing beside a mode with none. */
  await p.tap('.game-tile[data-game-id="catch"]');
  await p.waitForFunction(() => !!window.__ttGame, null, { timeout: 10000 }).catch(() => {});
  const tabs = await p.evaluate(() => ({ at: location.pathname, bests: Object.fromEntries([...document.querySelectorAll("[data-gx-mode]")].map((b) => [b.dataset.gxMode, b.querySelector("[data-gx-best]").textContent])) }));
  chk(tabs.at === "/practice/game/" && /1,234$/.test(tabs.bests.sprint || "") && tabs.bests.classic === "" && tabs.bests.defuse === "", "J. a tile opens its game, whose tabs have each mode's best, and nothing beside a mode with none", JSON.stringify(tabs));
  chk(p.errors.length === 0, "J. no console errors", p.errors.join(" | "));
  await ctx.close();
}

/* How to play in the guide: each game is an article of its own, which opens
   with a paragraph under its heading; the start screen's link leads to it. */
if (has("pages")) {
  console.log("\nHow to play in the guide");
  const { ctx, p } = await newPage(VIEWS[0]);
  await p.goto(B + GUIDE_ALL, { waitUntil: "load" });
  await p.waitForTimeout(300);
  const shut = await p.evaluate(() => ["catch-the-word", "typing-race", "boss-battle", "punctuation-storm", "star-shooter", "typing-golf", "skyline-guard", "ciphers", "fireworks", "keep-the-fire", "star-by-star", "world-by-world", "all-hands", "coming-to-light"].map((id) => { const h = document.getElementById(id), d = h && h.nextElementSibling; return !!(d && d.matches("p") && d.textContent.trim().length > 40); }));
  await p.goto(B + GUIDE_ALL + "#typing-race", { waitUntil: "load" });
  await p.waitForTimeout(900);
  const opened = await p.evaluate(() => { const h = document.getElementById("typing-race"); const r = h.getBoundingClientRect(); return { top: Math.round(r.top) }; });
  chk(shut.every(Boolean) && opened.top >= 0 && opened.top < 300, "How to play: each game's article opens with a paragraph under its heading; a link to the heading lands on it", JSON.stringify({ shut, opened }));
  await ctx.close();
}

/* L: the words' language. Played on a computer, typing each target
   with its accents taken off: the plain letters must type it. */
if (WORDS.length) {
  console.log("\nL. the words follow the word list's language");
  const plain = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
  const seen = (s) => (s.game === "race" ? (s.text || "").split(" ") : s.game === "boss" ? [s.word] : (s.words || []).filter((w) => !w.power).map((w) => w.text)).filter(Boolean);
  const view = VIEWS[1];
  let accented = 0;
  for (const [id, mode, lang, want] of [["catch", "classic", "es-1k", "es"], ["race", "easy", "es-1k", "es"], ["boss", "battle", "es-1k", "es"], ["boss", "battle", "en-1k", "en"], ["boss", "battle", "vi-1k", "vi"], ["catch", "classic", "vi-1k", "en"], ["race", "easy", "vi-1k", "vi"]]) {
    if (!WORDS.includes(id)) continue;
    const g = ALL_GAMES.find((x) => x.id === id);
    const { ctx, p } = await newPage(view);
    await openGame(p, g, mode, { settings: { language: lang } });
    await p.waitForFunction(() => { const e = document.getElementById("gx-words"); return e && (!e.hidden || window.__gtWordsChecked); }, null, { timeout: 3000 }).catch(() => {});
    const line = await p.evaluate(() => { const e = document.getElementById("gx-words"); return e && !e.hidden ? e.textContent : ""; });
    const tag = `${id} ${mode} with ${lang}`;
    if (want === "es") chk(/^The words are in Spanish, the language of your word list\. A plain letter types its accented form: [a-z] types \S\.$/.test(line), `L. ${tag}: the start screen says the words are Spanish, and how to type an accent`, line);
    else if (lang === "vi-1k" && want === "en") chk(line === "The words are in English: your word list's language, Vietnamese, has too few words of the lengths this game needs.", `L. ${tag}: the start screen says why the words are English`, line);
    else if (lang === "vi-1k") chk(/^The words are in Vietnamese, the language of your word list\./.test(line), `L. ${tag}: the start screen says the words are Vietnamese`, line);
    else chk(line === "", `L. ${tag}: with English chosen the start screen says nothing about it`, line);
    const list = new Set(await p.evaluate(async (l) => { const j = await (await fetch(`/data/words/${l}-1k.json`)).json(); return (Array.isArray(j) ? j : j.words).map((w) => w.normalize("NFC")); }, want));
    await p.evaluate(() => { window.__ttGameRate = 2; });
    await p.click("#game-start");
    await waitState(p, "play");
    /* The Stuck Shift, the third boss, asks for its words in capitals, and a
       quick machine reaches it in time. Its words alone are matched by letter. */
    const words = new Set(), shifted = new Set(), fold = (w) => w.toLocaleLowerCase(), folded = new Set([...list].map(fold));
    const t0 = Date.now();
    while (Date.now() - t0 < 6000 && (await stateOf(p)) === "play") {
      const s = await snap(p);
      for (const w of seen(s)) (s.bossId === "shift" ? shifted : words).add(w.normalize("NFC"));
      const t = nextText(s);
      if (!t) { await p.waitForTimeout(60); continue; }
      const typed = plain(t);
      for (let i = 0; i < t.length; i++) if (t[i] !== typed[i]) accented++;
      /* A letter with no key on the gate's keyboard (Vietnamese đ) comes
         as an input event, and the key catcher takes one within 50 ms of
         a key as a phone's double (engine/input-capture.js): a person
         typing it on their own keyboard is not that fast, so wait. */
      for (const c of typed) {
        if (c.charCodeAt(0) > 127) await p.waitForTimeout(60);
        await p.keyboard.type(c, { delay: 8 });
      }
    }
    const s = await snap(p);
    const foreign = [...[...words].filter((w) => !["freeze", "clear"].includes(w) && !list.has(w)), ...[...shifted].filter((w) => !folded.has(fold(w)))];
    chk(words.size >= 3 && foreign.length === 0, `L. ${tag}: the words are from ${want}-1k`, `${words.size + shifted.size} words, ${shifted.size} of them The Stuck Shift's; not in it: ${foreign.slice(0, 5).join(", ")}`);
    chk(s.right >= 10 && s.wrong === 0, `L. ${tag}: plain letters type every word, with no wrong key`, `${s.right} right, ${s.wrong} wrong`);
    chk(p.errors.length === 0, `L. ${tag}: no console errors`, p.errors.join(" | "));
    await ctx.close();
  }
  if (WORDS.length === 3) chk(accented > 0, "L. some of those words had accents, typed with plain letters", `${accented} accented letters`);
}

/* K: the targets can be seen. */
const lumOf = (rgb) => { const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lumOf(a), lumOf(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const TARGETS = { catch: [".gx-fall", 1], storm: [".gx-fall", 2], boss: [".gx-bl__word", 1], race: [".gx-tape__c.is-cur, .gx-tape__c:not(.is-done)", 1],
  /* Typing Golf (release 123): the hole's letters. */
  golf: [".gx-golf__c:not(.is-space)", 2],
  /* Fireworks: the letters of the line under the sky. */
  fireworks: [".gx-fw__w:not(.is-done) span:not(.is-cur)", 2],
  /* Star by Star: the letters of the line under the sky. */
  starbystar: [".gx-sbs__w i:not(.is-cur):not(.is-gap)", 2],
  worldbyworld: [".gx-sbs__w i:not(.is-cur):not(.is-gap)", 2],
  comingtolight: [".gx-sbs__w i:not(.is-cur):not(.is-gap)", 2],
  /* Ciphers: the cipher letters, the puzzle itself. The key is drawn anew
     each round, so the sentence set below holds all 26 letters, and with
     any key each letter of the cipher is there, the thin I and T too. */
  ciphers: [".gx-ciph__cell:not(.is-space):not(.is-mark) .gx-ciph__c", 26],
  /* All Hands: the words of the order in hand. */
  crew: [".gx-crew__sentence .gx-crew__w", 2] };
const SET_LINE = { ciphers: "The quick brown fox jumps over the lazy dog." };
/* Catch the Word's Classic opens with one word at a time, so its Sprint
   and its Guard are looked at too, where two or more are in the air. */
const ALSO = { catch: [["sprint", 2]] };
const LOOKS = GAMES.flatMap((g) => [[g, g.modes[0][0], null], ...(ALSO[g.id] || []).map(([mode, need]) => [g, mode, need])]);
for (const view of VIEWS) for (const scheme of ["light", "dark"]) for (const [g, mode, needHere] of LOOKS) {
  /* Star Shooter draws its words on a canvas, which has no elements to
     measure; its own gate reads the ink from the pixels. */
  if (!TARGETS[g.id]) continue;
  const [sel, needFirst] = TARGETS[g.id], line = SET_LINE[g.id];
  const need = needHere || needFirst;
  const ctx = await newContext({ viewport: view.viewport, isMobile: !!view.isMobile, hasTouch: !!view.hasTouch, deviceScaleFactor: 1, serviceWorkers: "block", colorScheme: scheme });
  const p = await ctx.newPage();
  await openGame(p, g, mode);
  await p.evaluate(() => { window.__ttGameRate = 2; });
  if (line) await p.evaluate(([id, text]) => { document.getElementById("gx-" + id).textContent = JSON.stringify([{ text }]); }, [g.id, line]);
  if (view.hasTouch) await p.tap("#game-start"); else await p.click("#game-start");
  await waitState(p, "play");
  /* Boss Battle's first boss walks in before it has a word. */
  if (g.id === "boss") await p.waitForFunction(() => window.__ttGame.snapshot().phase === "fight");
  await p.waitForFunction(([sel, need]) => document.querySelectorAll("#gx-stage " + sel + ", #gx-line " + sel).length >= need, [sel, need], { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(150);
  /* Hold the round still (its loop runs on requestAnimationFrame), so a
     falling target is where it was measured when its box is captured:
     on a busy machine the capture comes a moment later, and a moving
     word had left its box. */
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; });
  await p.waitForTimeout(100);
  const items = await p.evaluate(([sel, line, need]) => {
    const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c.length < 4 || c[3] > 0.5)) return c.slice(0, 3); } return [255, 255, 255]; };
    const plateOf = (el) => { if (!document.querySelector("#gx-stage .gx-place")) return null; for (let e = el; e && e.id !== "gx-stage"; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) === 1) return c.slice(0, 3); } return null; };
    const ar = document.getElementById("gx-arena").getBoundingClientRect();
    const stage = document.getElementById("gx-stage").getBoundingClientRect();
    const box = { left: Math.max(ar.left, 0), top: Math.max(ar.top, 0), right: Math.min(ar.right, innerWidth), bottom: Math.min(ar.bottom, innerHeight) };
    return [...document.querySelectorAll("#gx-stage " + sel + ", #gx-line " + sel)].filter((e, i, all) => !line || all.findIndex((o) => o.textContent === e.textContent) === i).slice(0, Math.max(4, need)).map((e) => {
      const r = e.getBoundingClientRect();
      let op = 1; for (let x = e; x; x = x.parentElement) op *= Number(getComputedStyle(x).opacity);
      const cs = getComputedStyle(e);
      return { text: e.textContent.trim().slice(0, 16), x: r.left, y: r.top, w: r.width, h: r.height, op, vis: cs.visibility, color: rgb(cs.color).slice(0, 3), bg: bgOf(e), /* A word on a solid plate of its own, over a painted stage, is read
           against that plate: the arena's ground never shows round it. */
/* Over a painted stage a word needs a solid plate: with none it
           is held to its own color, and fails. */
        arenaBg: plateOf(e) || (document.querySelector("#gx-stage .gx-place") ? rgb(cs.color).slice(0, 3) : bgOf(document.getElementById("gx-arena"))),
        inside: r.left >= box.left - 1 && r.right <= box.right + 1 && r.top >= box.top - 1 && r.bottom <= box.bottom + 1 && r.width > 0 && r.height > 0, inStage: r.top < stage.bottom };
    });
  }, [sel, line, need]);
  const tag = `${g.id}${needHere ? " " + mode : ""} (${view.name}, ${scheme})`;
  const shown = items.filter((i) => i.inside && i.op > 0.9 && i.vis === "visible" && ratio(i.color, i.bg) >= 4.5 && ratio(i.color, i.arenaBg) >= 4.5);
  chk(items.length >= need && shown.length >= need, `K. ${tag}: ${need} or more targets inside the arena, opaque, at 4.5:1 against it`, JSON.stringify(items.map((i) => ({ t: i.text, inside: i.inside, op: i.op, c: +ratio(i.color, i.bg).toFixed(1), a: +ratio(i.color, i.arenaBg).toFixed(1) }))));
  /* The pixels: in each target's box, ink at 3:1 or more from its own
     background. Fifteen of them for a word or a letter of a line. A small
     letter has as much ink as its shape: an I drawn whole in black has 9
     pixels here and a T 14 to 17. So each letter of a set line is held to
     itself, drawn once more in black or white in the same place: 6 pixels
     or more, and half of what the strongest ink gives (the soft edge of a
     stroke falls under 3:1 sooner in the ink of the page: an L has kept 14
     of 22). */
  const inkOf = async (i) => {
    const buf = await p.screenshot({ clip: { x: Math.max(0, i.x), y: Math.max(0, i.y), width: Math.max(1, Math.min(i.w, view.viewport.width - i.x)), height: Math.max(1, i.h) } });
    const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
    let n = 0;
    for (let k = 0; k < data.length; k += info.channels) if (ratio([data[k], data[k + 1], data[k + 2]], i.bg) >= 3) n++;
    return n;
  };
  let inked = 0;
  const inks = [], seen = shown.slice(0, need);
  for (const i of seen) i.ink = await inkOf(i);
  if (line) await p.evaluate(([sel, ink]) => { for (const e of document.querySelectorAll("#gx-stage " + sel)) e.style.color = ink; }, [sel, scheme === "dark" ? "#fff" : "#000"]);
  for (const i of seen) {
    const most = line ? await inkOf(i) : 0;
    if (line ? i.ink >= 6 && i.ink >= most * 0.5 : i.ink >= 15) inked++;
    inks.push(`${i.text} ${i.ink}${line ? ` of ${most}` : ""}`);
  }
  chk(inked >= need, `K. ${tag}: the screenshot shows their ink`, `${inked} of ${need}: ${inks.join(", ")} pixels`);
  await ctx.close();
}

/* The fastest typing, 35 ms between keys, with everything at its fullest: the
   cart once flashed three times in a second there, and two is the most. */
if (has("catch")) {
  const r = await fastest(browser, B + "/practice/game/");
  chk(r.typed > 30 && r.frames >= 20 && r.light <= 2 && r.red <= 2, "V. typed as fast as can be, nothing flashes more than twice in a second", JSON.stringify(r));
}
/* A phone with its keyboard up, slowed four times: the median key is seen in
   40 ms, and the slowest twentieth in under 100. With the frames,
   since they are measured alone. */
if (has("frames")) {
  const r = await lateness(browser, B + "/practice/game/");
  chk(r.keys > 15 && inTime(r, 50), "I. catch: at 390 by 500, slowed four times, a key is seen in time", JSON.stringify(r));
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
