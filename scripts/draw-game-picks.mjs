#!/usr/bin/env node
/* Draws the pictures on a game's start screen (`picks` in src/_data/games.js)
   from the game's own stage, so that a picture is what a round looks like.
   Run it after a change to a stage, with the site served:
     BASE_URL=http://127.0.0.1:8765 node scripts/draw-game-picks.mjs [skyline]
   It writes src/assets/img/games/<game>-<pick>.webp, 640 by 400. */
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
    if (game === "race") {
      const { createRoad } = await import("/assets/js/games/course/road.js"), { ownFigure } = await import("/assets/js/games/own-figure.js"), own = { id: "pick", who: "gorilla", figureOf: await ownFigure() };
      const road = createRoad(box, { place: id, chars: 160, own, rival: { id: "toad" } }); road.resize(640, 400, 1); await new Promise((d) => setTimeout(d, 900)); road.state.you = road.state.cam = 700; for (let i = 0; i < 60; i++) road.step(1 / 60, { you: 28, rival: 31 }); road.state.haste = 0;
      const out = road.whole(undefined, 1).toDataURL("image/png"); box.remove(); return out;
    }
    if (game === "skyline") {
      const S = await import("/assets/js/games/skyline-stage.js"), R = await import("/assets/js/games/skyline-rules.js"), F = await import("/assets/js/games/own-figure.js");
      stage = S.createGuardStage(box, { hour: id, slots: Array.from({ length: R.CITIES }, (_, i) => R.slotX(i)), launcherX: R.launcherX(), figureOf: await F.ownFigure(), look: { font: "monospace" } });
    }
    stage.resize(640, 400);
    await new Promise((d) => setTimeout(d, 500));
    for (let i = 0; i < 40; i++) stage.draw(0.05, {});
    const out = box.querySelector("canvas").toDataURL("image/png"); stage.remove(); box.remove(); return out;
  }, { game: g.id, id });
  const file = join(OUT, `${g.id}-${id}.webp`), { size } = await sharp(Buffer.from(url.split(",")[1], "base64")).webp({ quality: 80 }).toFile(file);
  console.log(`${g.id}-${id}.webp`, Math.round(size / 1024), "KB");
}
await browser.close();
