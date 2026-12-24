#!/usr/bin/env node
/* Draws the pictures on Keep the Fire's start screen from its own stage
   (games/fire-stage.js): each fire in the clearing, and each place with the
   wood fire, so that a picture is what a night looks like. Run it after a
   change to the stage, with the site served:
     BASE_URL=http://127.0.0.1:8765 node scripts/draw-fire-pictures.mjs
   It writes src/assets/img/games/fire-<fire or place>.webp, 640 by 400.
   The sheets the browser lays over the kept picture (the edge of the light
   and the fire's glow) are laid here the same way. */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { chromium } from "./lib/gate-browser.mjs";
import GAMES from "../src/_data/games.js";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, ""), OUT = resolve(import.meta.dirname, "../src/assets/img/games"), fire = GAMES.find((g) => g.id === "fire");
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(), p = await browser.newPage({ viewport: { width: 700, height: 460 }, deviceScaleFactor: 1 });
await p.goto(B + "/404.html", { waitUntil: "load" });
const jobs = [...fire.fires.map((f) => ({ name: f.id, fire: f.id, place: "clearing" })), ...fire.firePlaces.map((f) => ({ name: f.id, fire: "wood", place: f.id }))];
for (const j of jobs) {
  const url = await p.evaluate(async ({ fire, place }) => {
    const S = await import("/assets/js/games/fire-stage.js"), F = await import("/assets/js/og/figure.js"), O = await import("/assets/js/og/outfit-lazy.js");
    const host = document.createElement("div"); host.style.cssText = "position:fixed;left:0;top:0;width:640px;height:400px"; host.innerHTML = "<canvas></canvas>"; document.body.append(host);
    const keeperOf = (o) => F.figureSvgWith(O.outfitSvgLoaded, { who: "gorilla", ink: "#0b0f0e", paper: "#f1ead8", seed: "fire", ...o });
    const wood = S.createWood(host.querySelector("canvas"), { reduced: true, keeperOf, fire, place }); wood.resize(640, 400);
    const still = { creatures: [], logs: 5, waves: 5, wave: 1, phase: "wave", target: null }, turn = () => { for (let i = 0; i < 40; i++) wood.step(1 / 60, 5, []); wood.draw(still, { lightAt: 0.45, done: 0, mood: "calm" }); };
    turn(); await new Promise((d) => setTimeout(d, 700)); turn();
    const ground = host.querySelector("canvas"), live = [...host.querySelectorAll(":scope > canvas")].pop(), q = wood.sheets, cv = document.createElement("canvas"); cv.width = 640; cv.height = 400; const x = cv.getContext("2d");
    x.drawImage(ground, 0, 0, 640, 400);
    /* a place with hours is shown at day's end, and its cloud where it lies */
    const more = wood.layers; if (more.dusk) { x.globalAlpha = more.dusk.a; x.drawImage(more.dusk.cv, 0, 0, 640, 400); x.globalAlpha = 1; }
    for (const cl of more.clouds) { x.save(); x.beginPath(); cl.pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.clip(); x.drawImage(cl.cv, cl.x, 0, 1280, 400); x.restore(); }
    x.save(); x.translate(q.cx, q.cy); x.scale(q.rx * q.ring * 1.12, q.ry * q.ring * 1.12); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(4,6,20,0)"); g.addColorStop(0.8, "rgba(4,6,20,0)"); g.addColorStop(1, "rgba(4,6,20,.5)"); x.fillStyle = g; x.fillRect(-50, -50, 100, 100); x.restore();
    x.globalCompositeOperation = "screen"; x.globalAlpha = Math.max(0.3, q.glow); x.save(); x.translate(q.cx, q.cy); x.scale(q.rx * 0.62, q.ry * 0.62); const w = x.createRadialGradient(0, 0, 0, 0, 0, 1), [r, gg, b] = q.light; w.addColorStop(0, `rgba(${r},${gg},${b},.85)`); w.addColorStop(0.46, `rgba(${r},${gg},${b},.3)`); w.addColorStop(1, `rgba(${r},${gg},${b},0)`); x.fillStyle = w; x.fillRect(-1, -1, 2, 2); x.restore();
    x.globalCompositeOperation = "source-over"; x.globalAlpha = 1; x.drawImage(live, 0, 0, 640, 400);
    host.remove(); return cv.toDataURL("image/png");
  }, j);
  const file = join(OUT, `fire-${j.name}.webp`);
  await sharp(Buffer.from(url.split(",")[1], "base64")).webp({ quality: 78 }).toFile(file);
  console.log(file.replace(OUT, "src/assets/img/games"));
}
await browser.close();
