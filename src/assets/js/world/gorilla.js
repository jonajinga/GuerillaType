/* The gorilla who walks in the world (art/avatars/body-iso.mjs; plans/world.md, phase 2). The build bakes each pose it
   needs as SVG in the room's own isometric view, once for each of the four headings it walks on the screen
   (scripts/world-bake.mjs, gorilla.json). Here each becomes a picture at the room's scale, in the theme's ink and paper and
   the person's bandana, so the four facings of the room are four drawings of each pose:

     front         toward the viewer, going right on the screen
     frontTurned   toward the viewer, going left
     back          away from the viewer, going right
     backTurned    away, going left

   On all fours its shoulders stand at about 0.7 of a unit of the room. It steps between the two walking poses every STRIDE
   units it goes, stands when it stops, sits to type at the desk, and stands on its feet with its arms held out while it
   carries a thing in Arrange.

   Written fresh for the site. */

import { rotVec } from "../quarters/iso/art/kit.js";

/* units of the room the gorilla goes between one walking pose and the next */
export const STRIDE = 0.3;
const MARK_BAND = "#C8372D";
/* the paper slit that parts a limb from what is behind it: a little wider as the room grows, never under a pixel */
const slitPx = (S) => Math.max(1, S * 0.014);

/* the pictures, as sprites the scene draws: { bmp, src, ox, oy } with the ground point at (0, 0) of the sprite's offset. Only
   the poses and facings named are made (all when none are), into out, so a page can make the one picture it shows first and
   the rest later. */
export async function makeGorilla(data, { S, dpr = 1, ink, paper, band = MARK_BAND, poses = null, facings = null, out = {} }) {
  const k = S / data.units, slit = ((2 * slitPx(S)) / k).toFixed(2);
  const sprite = (pic) => new Promise((ok, fail) => {
    const w = pic.view[2] * k, h = pic.view[3] * k;
    const text = pic.svg.replaceAll("__INK__", ink).replaceAll("__PAPER__", paper).replaceAll("__BAND__", band).replaceAll("__SLIT__", slit)
      .replace(/ width="[\d.]+" height="[\d.]+"/, ` width="${(w * dpr).toFixed(1)}" height="${(h * dpr).toFixed(1)}"`);
    const img = new Image();
    img.onload = () => {
      const c = new OffscreenCanvas(Math.max(1, Math.ceil(img.width)), Math.max(1, Math.ceil(img.height)));
      c.getContext("2d").drawImage(img, 0, 0);
      const bmp = c.transferToImageBitmap();
      /* the ground point is (0, 0) of the drawing; the picture's corner is the view's */
      ok({ bmp, src: [0, 0, bmp.width, bmp.height], ox: pic.view[0] * k, oy: pic.view[1] * k });
    };
    img.onerror = () => fail(new Error("world: the gorilla's picture did not load"));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
  });
  await Promise.all(Object.entries(data.poses).filter(([name]) => !poses || poses.includes(name)).map(async ([name, p]) => {
    const fs = Object.keys(p).filter((f) => !facings || facings.includes(f)), made = await Promise.all(fs.map((f) => sprite(p[f])));
    out[name] = { ...(out[name] || {}), ...Object.fromEntries(fs.map((f, i) => [f, made[i]])) };
  }));
  return out;
}

/* Which picture shows a gorilla going (dx, dy) in the plan, in view: toward the viewer or away, to the right or the left on
   the screen. A move straight down or up the screen keeps the side it had (last). */
export function facingOf([dx, dy], view, last = "front") {
  const [rx, ry] = rotVec(dx, dy, view), sx = rx - ry, sy = rx + ry;
  if (!sx && !sy) return last;
  const away = sy < 0 || (!sy && /back/.test(last)), turned = sx < 0 || (!sx && /Turned/.test(last));
  return `${away ? "back" : "front"}${turned ? "Turned" : ""}`;
}

/* The gorilla's state: where it faces, its pose, how far it has gone since its last step, and whether it carries a thing. */
export function createGait() {
  return { facing: "front", pose: "idle", gone: 0, carrying: false };
}
/* it went (dx, dy) in the plan: the facing follows, and the pose steps every STRIDE units */
export function stepGait(g, dx, dy, view) {
  const d = Math.hypot(dx, dy);
  if (!d) return g;
  g.facing = facingOf([dx, dy], view, g.facing);
  g.gone += d;
  if (g.carrying) { g.pose = "carry"; g.gone = 0; return g; }
  if (g.pose !== "walk1" && g.pose !== "walk2") { g.pose = "walk1"; g.gone = 0; } else if (g.gone >= STRIDE) { g.pose = g.pose === "walk1" ? "walk2" : "walk1"; g.gone = 0; }
  return g;
}
export const restGait = (g) => { g.pose = g.carrying ? "carry" : "idle"; g.gone = 0; return g; };
export const sitGait = (g) => { g.pose = "type"; g.gone = 0; return g; };
/* it picks up a thing in Arrange, or sets it down: it stands to carry it, and goes back on all fours after */
export const carryGait = (g, on) => { g.carrying = !!on; g.pose = on ? "carry" : "idle"; g.gone = 0; return g; };
