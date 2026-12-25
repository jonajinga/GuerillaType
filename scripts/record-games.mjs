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
   same scene again after the game has changed. Look at it before it is used:
   Keep the Fire may give other words.

     --sheet   no loop: a sheet of small frames, one each second, for
               choosing where a loop begins
     --only    these games alone

   Frames go to <out>/<id>/, for scripts/encode-games.mjs. */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { chromium } from "./lib/gate-browser.mjs";
import { clock } from "./lib/slow-clock.mjs";
import { nextText } from "./lib/play-games.mjs";
import { LOOPS, FPS } from "./lib/game-loops.mjs";

const arg = (n, d = "") => { const a = process.argv.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) || true : d; };
const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
const OUT = arg("out", ".cache/games-moving"), SHEET = arg("sheet", false), ONLY = String(arg("only")).split(",").filter(Boolean);

/* Nothing round the stage, in every game. */
const BARE = `.site-header,.tab-bar,.site-footer,.gx-hud,.gx-hint,.gx-typed__hint,#gx-count{display:none!important}
.gx-arena{position:fixed!important;inset:0!important;padding:0!important;height:100vh!important;width:100vw!important;z-index:99999!important;max-width:none!important;gap:0!important}
.gx-arena>.gx-stage{margin:0!important;width:100%!important;max-width:none!important;height:100%!important;border-radius:0!important}
.gx-arena>.gx-line{position:absolute!important;left:0;right:0;bottom:0;padding:0!important;margin:0!important;z-index:5}
.gx-input{opacity:0!important}`;

const browser = await chromium.launch();
async function record(g) {
  const [w, h] = g.view;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SHEET ? 1 : 2, colorScheme: g.theme || "light", serviceWorkers: "block" });
  const p = await ctx.newPage(), wrong = [];
  p.on("pageerror", (e) => wrong.push(String(e)));
  await p.addInitScript(clock, g.seed);
  if (g.settings) { await p.goto(B + g.url); await p.evaluate(g.settings); }
  await p.goto(B + g.url, { waitUntil: "load" });
  await p.waitForFunction(() => !!window.__ttGame);
  await p.addStyleTag({ content: BARE + (g.css || "") });
  /* The clock is taken before Start, so the count and the first words are
     the same too; what loads or is painted aside has real time to do it. */
  await p.waitForTimeout(900);
  await p.evaluate(() => { __clock.hold(); document.getElementById("game-start").click(); });
  for (let i = 0; i < 900 && (await p.evaluate(() => window.__ttGame.state)) !== "play"; i++) { if (i < 30) await p.waitForTimeout(25); await p.evaluate(() => __clock.step(1000 / 30)); }
  await p.waitForTimeout(1200);
  const cdp = await ctx.newCDPSession(p), [x, y, cw, ch] = g.clip || [0, 0, w, h];
  const shot = async () => Buffer.from((await cdp.send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true, clip: { x, y, width: cw, height: ch, scale: 1 } })).data, "base64");
  const step = 1000 / FPS, from = SHEET ? 0 : g.still ?? g.from, till = SHEET ? g.sheet || 24 : g.still ? g.still + 1 / FPS : g.from + g.secs;
  const dir = join(OUT, g.id); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  /* A person's keys: near one speed, and never quite even. */
  let a = g.seed, sheet = [], n = 0, due = g.wait || 400; const uneven = () => ((a = (a * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 0.5 + 0.75;
  for (let f = 0; (f * step) / 1000 < till; f++) {
    const t = (f * step) / 1000;
    if (f * step >= due) {
      const s = await p.evaluate(() => window.__ttGame.snapshot());
      if (s.state !== "play") { wrong.push(`the round stopped at ${t.toFixed(1)} s (${s.state})`); break; }
      const c = g.press ? await g.press(p, s, t) : (nextText(s) || "")[0];
      if (c) await p.keyboard.type(c);
      due += g.gap * uneven() * (c === " " ? 1.25 : 1);
    }
    await p.evaluate((ms) => __clock.step(ms), step);
    if (SHEET) { if (f % FPS === 0 && t >= (g.sheetFrom || 0)) sheet.push(await sharp(await shot()).resize(320).toBuffer()); }
    else if (t >= from) writeFileSync(join(dir, `${String(n++).padStart(4, "0")}.png`), await shot());
  }
  if (SHEET) {
    const m = await sharp(sheet[0]).metadata(), cols = 5;
    await sharp({ create: { width: cols * 324, height: Math.ceil(sheet.length / cols) * (m.height + 4), channels: 3, background: "#fff" } })
      .composite(sheet.map((input, i) => ({ input, left: (i % cols) * 324, top: Math.floor(i / cols) * (m.height + 4) }))).png().toFile(join(OUT, `${g.id}-sheet.png`));
  }
  console.log(`  ${g.id}: ${SHEET ? sheet.length : n} frames${wrong.length ? "  " + wrong.join("; ").slice(0, 300) : ""}`);
  await ctx.close();
}
/* The two tiles that are no one game's: two at one keyboard, played by two,
   and the rope of Tug of War with the made-up people of its drawing board
   (art/bout/page), since a round of it needs friends. The board is served
   from the repository's own folder, REPO_URL. */
const REPO = (process.env.REPO_URL || "http://127.0.0.1:8766").replace(/\/$/, "");
async function pair(id, viewport, clip, set) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, colorScheme: "light", serviceWorkers: "block" }), p = await ctx.newPage();
  await set(p);
  mkdirSync(join(OUT, id), { recursive: true });
  await p.screenshot({ path: join(OUT, id, "0000.png"), clip: { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } });
  await ctx.close(); console.log(`  ${id}: 1 frame`);
}
const twoRace = (p) => async () => {
  await p.goto(`${B}/games/race-of-two/`); await p.addStyleTag({ content: ".duo__cue{display:none!important}" }); await p.click("#duo-go");
  const due = [0, 0]; let began = 0;
  for (const end = Date.now() + 40000; Date.now() < end && !(began && Date.now() - began > 5200); ) {
    const s = await p.evaluate(() => ({ phase: document.getElementById("duo").dataset.phase, want: [0, 1].map((i) => (document.querySelector(`#duo-p${i} .is-now`) || {}).textContent || "") }));
    if (s.phase === "race") { began ||= Date.now(); for (const i of [0, 1]) if (s.want[i] && Date.now() > due[i]) { await p.keyboard.press(s.want[i] === " " ? "Space" : s.want[i]); due[i] = Date.now() + [190, 230][i]; } }
    else if (s.want.some(Boolean)) for (const w of s.want) if (w) await p.keyboard.press(w === " " ? "Space" : w);
    await p.waitForTimeout(20);
  }
};
const rope = async (p) => {
  await p.goto(`${REPO}/art/bout/page/page.html`);
  await p.evaluate(async () => {
    document.documentElement.innerHTML = "<body style='margin:0'><div id=h style='position:relative;width:480px;height:300px'></div></body>";
    const { createTugStage } = await import("/src/assets/js/games/bout/tug-stage.js"), { FORD } = await import("/src/assets/js/games/bout/ford.js"), { PEOPLE } = await import("/art/bout/page/people.js");
    const S = createTugStage(document.getElementById("h"), { place: FORD, players: PEOPLE.slice(0, 6) });
    await S.resize(480, 300); for (let i = 0; i < 90; i++) S.step(1 / 30); S.draw();
  });
};
const OTHERS = [["two", () => pair("two", { width: 480, height: 420 }, [13, 96, 454, 284], (p) => twoRace(p)())], ["together", () => pair("together", { width: 480, height: 300 }, [0, 0, 480, 300], rope)]];
if (!SHEET) for (const [id, make] of OTHERS) if (!ONLY.length || ONLY.includes(id)) await make().catch((e) => { console.log(`  ${id}: ${String(e).slice(0, 300)}`); process.exitCode = 1; });
const todo = LOOPS.filter((g) => !ONLY.length || ONLY.includes(g.id));
mkdirSync(OUT, { recursive: true });
const next = async () => { for (let g; (g = todo.shift()); ) await record(g).catch((e) => { console.log(`  ${g.id}: ${String(e).slice(0, 300)}`); process.exitCode = 1; }); };
await Promise.all([next(), next(), next(), next()]);
await browser.close();
