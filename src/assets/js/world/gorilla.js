/* The gorilla who walks in the world (art/avatars/body.mjs, design batch D2; plans/world.md, phase 2). The build bakes each
   pose it needs as SVG, seen from the side with its face and from behind (scripts/world-bake.mjs, gorilla.json). Here each
   becomes a picture at the room's scale, in the theme's ink and paper and the person's bandana, and is turned about the
   ground point for the other side, so the four facings of the room are four pictures of each pose:

     toward the viewer, going right on the screen   the side with its face
     toward the viewer, going left                  the same, turned
     away from the viewer, going right              from behind
     away, going left                               from behind, turned

   On all fours it stands about a unit of the room tall (GORILLA_UNITS of the mark's grid to a unit). It steps between the
   two walking poses every STRIDE units it goes, stands when it stops, and sits to type at the desk.

   Written fresh for the site. */

import { rotVec } from "../quarters/iso/art/kit.js";

/* units of the room the gorilla goes between one walking pose and the next */
export const STRIDE = 0.3;
const MARK_BAND = "#C8372D";

/* the pictures, as sprites the scene draws: { bmp, src, ox, oy } with the ground point at (0, 0) of the sprite's offset. Only
   the poses named are made (all when none are), into out, so a page can make the standing pose first and the rest later. */
export async function makeGorilla(data, { S, dpr = 1, ink, paper, band = MARK_BAND, poses = null, out = {} }) {
  const k = S / data.units, [gx, gy] = data.ground;
  const picture = (svgText, view) => new Promise((ok, fail) => {
    const w = view[2] * k, h = view[3] * k;
    const text = svgText.replace("__INK__", ink).replace("__PAPER__", paper).replace("__BAND__", band)
      .replace(/ width="[\d.]+" height="[\d.]+"/, ` width="${(w * dpr).toFixed(1)}" height="${(h * dpr).toFixed(1)}"`);
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error("world: the gorilla's picture did not load"));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
  });
  const sprite = (img, view, turned) => {
    const c = new OffscreenCanvas(Math.max(1, Math.ceil(img.width)), Math.max(1, Math.ceil(img.height))), x = c.getContext("2d");
    if (turned) { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(img, 0, 0);
    const bmp = c.transferToImageBitmap();
    /* the ground point, (gx, gy) in the mark's grid, from the picture's corner; turned, it is measured from the other side */
    const ox = turned ? -(view[0] + view[2] - gx) * k : -(gx - view[0]) * k, oy = -(gy - view[1]) * k;
    return { bmp, src: [0, 0, bmp.width, bmp.height], ox, oy };
  };
  await Promise.all(Object.entries(data.poses).filter(([name]) => !poses || poses.includes(name)).map(async ([name, p]) => {
    const [front, back] = await Promise.all([picture(p.front, p.view), picture(p.back, p.view)]);
    out[name] = { front: sprite(front, p.view, false), frontTurned: sprite(front, p.view, true), back: sprite(back, p.view, false), backTurned: sprite(back, p.view, true) };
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

/* The gorilla's state: where it faces, its pose, and how far it has gone since its last step. */
export function createGait() {
  return { facing: "front", pose: "idle", gone: 0 };
}
/* it went (dx, dy) in the plan: the facing follows, and the pose steps every STRIDE units */
export function stepGait(g, dx, dy, view) {
  const d = Math.hypot(dx, dy);
  if (!d) return g;
  g.facing = facingOf([dx, dy], view, g.facing);
  g.gone += d;
  if (g.pose !== "walk1" && g.pose !== "walk2") { g.pose = "walk1"; g.gone = 0; } else if (g.gone >= STRIDE) { g.pose = g.pose === "walk1" ? "walk2" : "walk1"; g.gone = 0; }
  return g;
}
export const restGait = (g) => { g.pose = "idle"; g.gone = 0; return g; };
export const sitGait = (g) => { g.pose = "type"; g.gone = 0; return g; };
