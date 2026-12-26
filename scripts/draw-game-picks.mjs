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
import { pictureOf } from "./lib/stage-picture.mjs";
import GAMES from "../src/_data/games.js";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, ""), OUT = resolve(import.meta.dirname, "../src/assets/img/games"), only = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(), p = await browser.newPage({ viewport: { width: 700, height: 460 }, deviceScaleFactor: 1 });
await p.goto(B + "/404.html", { waitUntil: "load" });
/* A stage may be in layers (lib/stage-picture.mjs). */
await p.evaluate(`window.pictureOf = ${pictureOf}; window.seen = (box) => { const k = window.devicePixelRatio, c = document.createElement("canvas"); c.width = box.clientWidth * k; c.height = box.clientHeight * k; pictureOf(box, c.getContext("2d"), k); return c.toDataURL("image/png"); }`);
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
    if (game === "stars") {
      /* Half the size at twice the points, so that the ship is large. */
      box.style.width = "320px"; box.style.height = "200px"; Object.defineProperty(window, "devicePixelRatio", { value: 2, configurable: true });
      const S = await import("/assets/js/games/stars-stage.js"), F = await import("/assets/js/games/own-figure.js");
      stage = S.createStarsStage(box, { ship: id, figureOf: await F.ownFigure(), look: { font: "monospace" } });
    } else Object.defineProperty(window, "devicePixelRatio", { value: 1, configurable: true });
    const w = box.clientWidth, h = box.clientHeight; stage.resize(w, h); if (game === "stars") stage.aim(w * 0.8, h * 0.1);
    await new Promise((d) => setTimeout(d, 500));
    for (let i = 0; i < 40; i++) stage.draw(0.05, {});
    const out = seen(box); stage.remove(); box.remove(); return out;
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
    const out = seen(box); stage.remove(); box.remove(); return out;
  }, { game, how });
  const pic = sharp(Buffer.from(url.split(",")[1], "base64")), { width, height } = await pic.metadata(), w = Math.round(width * (640 / 1800)), h = Math.round((w * 5) / 8), inside = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
  const { size } = await pic.extract({ left: inside(width * how.at[0] - w / 2, width - w), top: inside(height * how.at[1] - h / 2, height - h), width: w, height: h }).resize(480, 300).webp({ quality: 80 }).toFile(join(OUT, `${game}-mode-${id}.webp`));
  console.log(`${game}-mode-${id}.webp`, Math.round(size / 1024), "KB");
}
/* The cars to race, for the picture of each of Typing Race's speeds. */
if (!only.length || only.includes("race")) for (const { id } of [...GAMES.find((g) => g.id === "race").modes.filter((m) => m.id !== "record"), { id: "record" }]) {
  const url = await p.evaluate(async (id) => {
    /* Eyes Ahead is the road itself at night, with the car's lamp on it. */
    if (id === "ahead") {
      const box = document.createElement("div"); box.style.cssText = "position:fixed;left:0;top:0;width:640px;height:400px"; document.body.append(box);
      const { createRoad } = await import("/assets/js/games/course/road.js"), { ownFigure } = await import("/assets/js/games/own-figure.js"), own = { id: "pick", who: "gorilla", figureOf: await ownFigure() };
      const road = createRoad(box, { place: "coast", chars: 160, own, dark: true, rival: { own: { ...own, id: "pacer" }, paint: "#6f8f7a" } }); road.resize(640, 400, 1); await new Promise((d) => setTimeout(d, 900)); road.state.you = road.state.cam = 700; for (let i = 0; i < 60; i++) road.step(1 / 60, { you: 28, rival: 12 });
      const out = road.whole(undefined, 1).toDataURL("image/png"); box.remove(); return out;
    }
    const { makeCar } = await import("/assets/js/games/course/cars.js"), { light } = await import("/assets/js/games/course/paint.js"), { ownFigure } = await import("/assets/js/games/own-figure.js");
    const L = light("morning"), own = { id: "pick", who: "gorilla", figureOf: await ownFigure() }, beast = { easy: "toad", medium: "boar", hard: "wolf", pro: "fox" }[id], S = 2.75;
    const car = makeCar(beast || "own", { L, k: S, ...(beast ? {} : { own, paint: id === "record" ? "#c9a227" : "#7f97ad" }) }), c = document.createElement("canvas"); c.width = 640; c.height = 400; const g = c.getContext("2d");
    for (let i = 0; i < 40 && !car.ready; i++) await new Promise((d) => setTimeout(d, 50));
    const sky = g.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, "#8cc3d9"); sky.addColorStop(1, "#f6e6c4"); g.fillStyle = sky; g.fillRect(0, 0, 640, 400);
    g.fillStyle = "#8fae66"; g.beginPath(); g.moveTo(0, 268); g.quadraticCurveTo(170, 214, 340, 252); g.quadraticCurveTo(500, 284, 640, 236); g.lineTo(640, 330); g.lineTo(0, 330); g.fill();
    g.fillStyle = "#8a7d76"; g.fillRect(0, 312, 640, 88); g.fillStyle = "#a3958c"; g.fillRect(0, 312, 640, 7); g.fillStyle = "#f3e6c8"; for (let x = 30; x < 640; x += 160) g.fillRect(x, 384, 84, 6);
    g.setTransform(S, 0, 0, S, 0, 0); car.draw(g, 116, 132, 1, { t: 3, v: 0, roll: 0, hop: 0, tilt: 0, lean: 0, glad: 0, look: 0 }); return c.toDataURL("image/png");
  }, id);
  const file = join(OUT, `race-mode-${id}.webp`), { size } = await sharp(Buffer.from(url.split(",")[1], "base64")).webp({ quality: 80 }).toFile(file); console.log(`race-mode-${id}.webp`, Math.round(size / 1024), "KB");
}
/* Boss Battle's two ways to play: a fight at its height, and a beast that waits. */
if (!only.length || only.includes("boss")) for (const [id, boss] of [["battle", "back"], ["calm", "slow"]]) {
  const url = await p.evaluate(async ({ id, boss }) => {
    const { createBattleStage } = await import("/assets/js/games/bout/battle-stage.js"), { ownFigure } = await import("/assets/js/games/own-figure.js"), box = document.createElement("div"); box.style.cssText = "position:fixed;left:0;top:0;width:640px;height:400px"; document.body.append(box);
    window.__ttFullShow = true; const S = createBattleStage(box, { players: [{ figureOf: await ownFigure() }], dprMost: 1 }); await S.resize(640, 400); await S.show(boss); S.arrive();
    const run = (n, o = {}) => { for (let i = 0; i < n; i++) S.step(1 / 60, o); };
    run(90); if (id === "battle") { S.hit(0, { text: [..."crash"], combo: 6, counter: false, hp: 0.82 }); run(40); S.wind(); S.typed(0, "brave", 9); run(30, { windAt: 0.5, angry: 0.35 }); } else { S.typed(0, "calm", 0); run(20); }
    S.draw(); const c = document.createElement("canvas"); c.width = 640; c.height = 400; S.picture(c.getContext("2d"), 640, 400); S.destroy(); box.remove(); return c.toDataURL("image/png");
  }, { id, boss });
  const file = join(OUT, `boss-mode-${id}.webp`), { size } = await sharp(Buffer.from(url.split(",")[1], "base64")).webp({ quality: 80 }).toFile(file); console.log(`boss-mode-${id}.webp`, Math.round(size / 1024), "KB");
}
await browser.close();
