#!/usr/bin/env node
/* Draws the pictures on a game's start screen (`picks` in src/_data/games.js)
   from the game's own stage, so that a picture is what a round looks like.
   Run it after a change to a stage, with the site served:
     BASE_URL=http://127.0.0.1:8765 node scripts/draw-game-picks.mjs [skyline] [stars]
   It writes src/assets/img/games/<game>-<pick>.webp, 640 by 400, or
   for a ship the middle of that, and <game>-mode-<mode>.webp. */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { chromium } from "./lib/gate-browser.mjs";
import GAMES from "../src/_data/games.js";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, ""), OUT = resolve(import.meta.dirname, "../src/assets/img/games"), only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(), p = await browser.newPage({ viewport: { width: 700, height: 460 }, deviceScaleFactor: 1 });
await p.goto(B + "/404.html", { waitUntil: "load" });
for (const g of GAMES.filter((x) => x.picks && (!only.length || only.includes(x.id)))) for (const { id } of g.picks.list) {
  const url = await p.evaluate(async ({ game, id }) => {
    const box = document.createElement("div"); box.style.cssText = "position:fixed;left:0;top:0;width:640px;height:400px"; document.body.append(box);
    let stage;
    if (game === "skyline") {
      const S = await import("/assets/js/games/skyline-stage.js"), R = await import("/assets/js/games/skyline-rules.js"), F = await import("/assets/js/games/own-figure.js");
      stage = S.createGuardStage(box, { hour: id, slots: Array.from({ length: R.CITIES }, (_, i) => R.slotX(i)), launcherX: R.launcherX(), figureOf: await F.ownFigure(), look: { font: "monospace" } });
    }
    if (game === "stars") {
      /* Half the size at twice the points, so that the ship is large. */
      box.style.width = "320px"; box.style.height = "200px"; Object.defineProperty(window, "devicePixelRatio", { value: 2, configurable: true });
      const S = await import("/assets/js/games/stars-stage.js"), F = await import("/assets/js/games/own-figure.js");
      stage = S.createStarsStage(box, { ship: id, figureOf: await F.ownFigure(), look: { font: "monospace" } });
    } else Object.defineProperty(window, "devicePixelRatio", { value: 1, configurable: true });
    const w = box.clientWidth, h = box.clientHeight; stage.resize(w, h); if (game === "stars") stage.aim(w * 0.8, h * 0.1);
    await new Promise((d) => setTimeout(d, 500));
    for (let i = 0; i < 40; i++) stage.draw(0.05, {});
    const out = box.querySelector("canvas").toDataURL("image/png"); stage.remove(); box.remove(); return out;
  }, { game: g.id, id });
  const file = join(OUT, `${g.id}-${id}.webp`), { size } = await (g.id === "stars" ? sharp(Buffer.from(url.split(",")[1], "base64")).extract({ left: 170, top: 106, width: 300, height: 188 }) : sharp(Buffer.from(url.split(",")[1], "base64"))).webp({ quality: 80 }).toFile(file);
  console.log(`${g.id}-${id}.webp`, Math.round(size / 1024), "KB");
}
/* The two modes of the sky games, for the picture of each: in Guard the gorilla
   at the glass and the tower clock, in Star Shooter one great stone and a crowd
   of small ones. Each is a part of the stage, from twice the points. */
const MODES = {
  skyline: { classic: { hour: "dusk", at: [0.5, 0.76] }, sprint: { hour: "dawn", at: [0.13, 0.62] } },
  stars: { classic: { at: [0.77, 0.36], rocks: [["planet", 0.77, 0.37, 62, true]] }, sprint: { at: [0.76, 0.42], rocks: [["river", 0.72, 0.36, 27], ["amber", 0.83, 0.43, 23], ["stone", 0.75, 0.55, 25], ["quiz", 0.85, 0.27, 20], ["those", 0.66, 0.48, 18]] } },
};
for (const [game, modes] of Object.entries(MODES)) if (!only.length || only.includes(game)) for (const [id, how] of Object.entries(modes)) {
  const url = await p.evaluate(async ({ game, how }) => {
    Object.defineProperty(window, "devicePixelRatio", { value: 2, configurable: true });
    const w = 900, h = 560, box = document.createElement("div"); box.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px`; document.body.append(box);
    const { ownFigure } = await import("/assets/js/games/own-figure.js"), figureOf = await ownFigure(), look = { font: "monospace" };
    let stage;
    if (game === "skyline") { const S = await import("/assets/js/games/skyline-stage.js"), R = await import("/assets/js/games/skyline-rules.js"); stage = S.createGuardStage(box, { hour: how.hour, slots: Array.from({ length: R.CITIES }, (_, i) => R.slotX(i)), launcherX: R.launcherX(), figureOf, look }); }
    else stage = (await import("/assets/js/games/stars-stage.js")).createStarsStage(box, { ship: "dart", figureOf, look });
    stage.resize(w, h); await new Promise((d) => setTimeout(d, 500));
    const rocks = (how.rocks || []).map(([text, x, y, r, big], id) => ({ id, text, x: x * w, y: y * h, r, big, p: 0.3, typed: 0, on: false, box: { x: -400, y: -400, w: 60, h: 20 } }));
    for (let i = 0; i < 40; i++) stage.draw(0.05, { rocks });
    const out = box.querySelector("canvas").toDataURL("image/png"); stage.remove(); box.remove(); return out;
  }, { game, how });
  const pic = sharp(Buffer.from(url.split(",")[1], "base64")), { width, height } = await pic.metadata(), w = Math.round(width * (640 / 1800)), h = Math.round((w * 5) / 8), inside = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
  const { size } = await pic.extract({ left: inside(width * how.at[0] - w / 2, width - w), top: inside(height * how.at[1] - h / 2, height - h), width: w, height: h }).resize(480, 300).webp({ quality: 80 }).toFile(join(OUT, `${game}-mode-${id}.webp`));
  console.log(`${game}-mode-${id}.webp`, Math.round(size / 1024), "KB");
}
await browser.close();
