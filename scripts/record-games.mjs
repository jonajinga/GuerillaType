#!/usr/bin/env node
/* record-games: takes the still and the loop of each game's tile from the
   game itself, as a script plays it (the trial for the games page).

     BASE_URL=http://127.0.0.1:8765 node scripts/record-games.mjs \
       [--only=race,fire] [--sheet] [--out=.cache/games-moving]

   The game is opened in a small window, so its own words are large, and
   nothing of the page around the stage is in the picture: not the header,
   the numbers, the hint, or a button. Where a game keeps its words under
   the stage, they are laid over the stage's foot, in the game's own
   letters. The page's clock is held (lib/slow-clock.mjs) and moved on by
   one frame at a time, and chance is seeded, so the same command makes the
   same scene again, with the same words, after the game's look has changed.
   The words are read against the site's word filter and GRIM, below. A loop
   that fails is played again on the next seed, and the run says which seed to
   write in lib/game-loops.mjs; `words.json` keeps what each loop showed.

     --sheet   no loop: a sheet of small frames, one each second, for
               choosing where a loop begins
     --only    these games alone
     --seed=n  on this seed, and with --sheet only the loop's own seconds,
               for choosing a seed
     --square  the narrow phone's, in a square window (SQUARES)

   A game with no address of its own on the games page's stage (two at one
   keyboard, and Tug of War, which needs friends) opens itself: `open` and
   `keys` in lib/game-loops.mjs. Tug of War is played by its drawing board:
     node art/bout/page/build.mjs .cache/bout/index.html
     BOUT_URL=http://127.0.0.1:8766/.cache/bout/index.html

   Frames go to <out>/<id>/, for scripts/encode-games.mjs. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { chromium } from "./lib/gate-browser.mjs";
import { clock } from "./lib/slow-clock.mjs";
import { blockedIn } from "../src/assets/js/engine/wordfilter.js";
import { nextText } from "./lib/play-games.mjs";
import { LOOPS, SQUARES, FPS } from "./lib/game-loops.mjs";

const arg = (n, d = "") => { const a = process.argv.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) || true : d; };
const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const SQUARE = arg("square", false), OUT = arg("out", SQUARE ? ".cache/games-square" : ".cache/games-moving"), SHEET = arg("sheet", false), SEED = Number(arg("seed", 0)), ONLY = String(arg("only")).split(",").filter(Boolean);

/* Nothing round the stage, in every game. */
const BARE = `.site-header,.tab-bar,.site-footer,.gx-hud,.gx-hint,.gx-typed__hint,#gx-count{display:none!important}
.gx-arena{position:fixed!important;inset:0!important;padding:0!important;height:100vh!important;width:100vw!important;z-index:99999!important;max-width:none!important;gap:0!important}
.gx-arena>.gx-stage{margin:0!important;width:100%!important;max-width:none!important;height:100%!important;border-radius:0!important}
.gx-arena>.gx-line{position:absolute!important;left:0;right:0;bottom:0;padding:0!important;margin:0!important;z-index:5}
.gx-input{opacity:0!important}`;

const browser = await chromium.launch();
/* A game, from its page to its first second of play. */
async function opened(p, g) {
  await p.goto(B + g.url, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame);
  await p.addStyleTag({ content: BARE + (g.css || "") });
  /* The clock is taken before Start, so the count and the first words are
     the same too; what loads or is painted aside has real time to do it. */
  await p.waitForTimeout(900);
  await p.evaluate(() => { __clock.hold(); document.getElementById("game-start").click(); });
  for (let i = 0; i < 900 && (await p.evaluate(() => window.__ttGame.state)) !== "play"; i++) { if (i < 30) await p.waitForTimeout(25); await p.evaluate(() => __clock.step(1000 / 30)); }
  await p.waitForTimeout(1200);
}
/* Words that a list may hold and a front page should not show. A loop with one
   of them is played again on another seed. */
const GRIM = /\b(kill\w*|dead|death|die[sd]?|dying|blood\w*|hurt\w*|hate\w*|guns?|shot|shoot\w*|murder\w*|war|sick|drunk|weapon\w*|bomb\w*|prison|sex\w*|stupid|idiot|ugly|fat)\b/i;
/* Nor is a person's word shot at or struck. */
const PEOPLE = /\b(child\w*|kids?|bab(y|ies)|boys?|girls?|sons?|daughters?|mothers?|fathers?|mom|dad|sisters?|brothers?|wi(fe|ves)|husbands?|friends?|famil(y|ies)|parents?|m[ae]n|wom[ae]n|people|person|human\w*|animals?|dogs?|cats?|doctors?|teachers?|students?|him|her|he|she|god|guys?)\b/i, STRUCK = new Set(["boss", "stars", "skyline"]);
/* Every word a round has on the screen. */
const wordsIn = (s) => [...(s.words || []), ...(s.rocks || []), ...(s.creatures || []), ...(s.fragments || [])].map((x) => x.text).concat([s.word, s.guard, s.game === "race" ? s.text.slice(0, s.cursor + 60) : s.text, s.line, s.order && s.order.text]).filter((x) => typeof x === "string" && x);
const WORDS = {};
async function record(g, again = 0) {
  const [w, h] = g.view;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SHEET ? 1 : 2, colorScheme: g.theme || "light", serviceWorkers: "block" });
  const p = await ctx.newPage(), wrong = [];
  p.on("pageerror", (e) => wrong.push(String(e)));
  await p.addInitScript(clock, g.seed + again);
  await (g.open ? g.open(p) : opened(p, g));
  const cdp = await ctx.newCDPSession(p), [x, y, cw, ch] = g.clip || [0, 0, w, h];
  const shot = async () => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true, clip: { x, y, width: cw, height: ch, scale: 1 } })).data, "base64");
  const step = 1000 / FPS, from = SHEET ? 0 : g.from, till = SHEET ? g.sheet || 24 : g.from + g.secs;
  const dir = join(OUT, g.id); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  /* A person's keys: near one speed, and never quite even. */
  let shown = new Set(), grim = "", a = g.seed + again, sheet = [], n = 0, due = g.wait || 400; const uneven = () => ((a = (a * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 0.5 + 0.75;
  for (let f = 0; (f * step) / 1000 < till; f++) {
    const t = (f * step) / 1000;
    if (g.keys) { await g.keys(p, f * step); if (!SHEET && t >= from && f % 6 === 0) { const w = await p.evaluate((q) => [...document.querySelectorAll(q)].map((e) => e.textContent.trim()).filter(Boolean), g.words); for (const x of w) shown.add(x); grim ||= blockedIn(w.join(" "))[0] || (GRIM.exec(w.join(" ")) || [""])[0]; } }
    else if (f * step >= due) {
      const s = await p.evaluate(() => window.__ttGame.snapshot());
      if (s.state !== "play") { wrong.push(`the round stopped at ${t.toFixed(1)} s (${s.state})`); break; }
      if (!SHEET && t >= from) { const w = wordsIn(s); for (const x of w) shown.add(x); grim ||= blockedIn(w.join(" "))[0] || (GRIM.exec(w.join(" ")) || (STRUCK.has(g.id) && PEOPLE.exec(w.join(" "))) || [""])[0]; };
      const c = g.press ? await g.press(p, s, t) : (nextText(s) || "")[0];
      if (c) await p.keyboard.type(c);
      due += g.gap * uneven() * (c === " " ? 1.25 : 1);
    }
    await p.evaluate((ms) => __clock.step(ms), step);
    if (SHEET) { if (f % (FPS / (g.fine || 1)) === 0 && t >= (g.sheetFrom || 0)) sheet.push(await sharp(await shot()).resize(320).toBuffer()); }
    else if (t >= from) writeFileSync(join(dir, `${String(n++).padStart(4, "0")}.png`), await shot());
  }
  if (grim && again < 14) { await ctx.close(); console.log(`  ${g.id}: "${grim}" is in it, so it is played again`); return record(g, again + 1); }
  if (SHEET) {
    const m = await sharp(sheet[0]).metadata(), cols = 5;
    await sharp({ create: { width: cols * 324, height: Math.ceil(sheet.length / cols) * (m.height + 4), channels: 3, background: "#fff" } })
      .composite(sheet.map((input, i) => ({ input, left: (i % cols) * 324, top: Math.floor(i / cols) * (m.height + 4) }))).png().toFile(join(OUT, `${g.id}${SEED ? `-${SEED}` : ""}-sheet.png`));
  }
  WORDS[g.id] = [...shown];
  if (again) console.log(`  ${g.id}: write seed: ${g.seed + again} in scripts/lib/game-loops.mjs`);
  console.log(`  ${g.id}: ${SHEET ? sheet.length : n} frames${wrong.length ? "  " + wrong.join("; ").slice(0, 300) : ""}`);
  await ctx.close();
}
const todo = (SQUARE ? SQUARES : LOOPS).map((g) => (SEED ? { ...g, seed: SEED, ...(SHEET ? { sheet: g.from + g.secs, sheetFrom: g.from, fine: 1 } : {}) } : g)).filter((g) => !ONLY.length || ONLY.includes(g.id));
mkdirSync(OUT, { recursive: true });
const next = async () => { for (let g; (g = todo.shift()); ) await record(g).catch((e) => { console.log(`  ${g.id}: ${String(e).slice(0, 300)}`); process.exitCode = 1; }); };
await Promise.all([next(), next(), next(), next()]);
await browser.close();
if (!SHEET) { let old = {}; try { old = JSON.parse(readFileSync(join(OUT, "words.json"), "utf8")); } catch {} writeFileSync(join(OUT, "words.json"), JSON.stringify(Object.fromEntries(Object.entries({ ...old, ...WORDS }).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1)); }
