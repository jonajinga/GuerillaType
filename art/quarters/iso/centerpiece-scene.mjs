/* The house with and without the centerpiece, for its board and its check (centerpiece.mjs; the owner, December 7,
   2026). Builds the headquarters scene's house (scene-hq/house.mjs) at a step, in a view, with the gorilla at the desk
   and the dog in its bed, and writes one standalone SVG for a page (light or dark) and a time (day, dusk or night). */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildHouse } from "./scene-hq/house.mjs";
import { paintHouse, STATE_CSS, FOCUS_CSS } from "./scene-hq/paint-hq.mjs";
import { sprites } from "./scene-hq/sprites.mjs";
import { S, ROOMS } from "./scene-hq/hq-lib.mjs";
import { tokens, cssDecl, usedNames } from "./scene/lib.mjs";
import { P } from "./kit.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, "../../..");
export const STEP_IDS = ["hut", "bungalow", "lodge", "hq"];
export const STEP_NAMES = { tent: "Tent", hut: "Hut", bungalow: "Bungalow", lodge: "Lodge", hq: "Field headquarters" };
export const STEP_NO = { tent: 1, hut: 2, bungalow: 3, lodge: 4, hq: 5 };
/* the lights on at each time, as the scene's stills (scene-hq/build.mjs ON) */
export const ON = { day: ["cellar"], dusk: ["main", "hall", "deck", "cellar"], night: ["main", "bunk", "study", "hall", "deck", "cellar"] };

/* Three of the site's own background pictures (src/assets/img/backgrounds/thumbs), as data, so a still needs no file. */
export const PIECE_IDS = ["auvers-wheat-1", "alps-1", "after-sunset-1"];
export function pieces(ids = PIECE_IDS) {
  return ids.map((id) => ({ id, href: `data:image/webp;base64,${fs.readFileSync(path.join(REPO, "src/assets/img/backgrounds/thumbs", id + ".webp")).toString("base64")}` }));
}

export function svgDoc(body, vb, { mode = "light", time = "day", on = ON[time], cls = "" } = {}) {
  const t = tokens(mode, time), names = usedNames(body).filter((n) => t[n] != null);
  const classes = ["sx", `m-${mode}`, `t-${time}`, ...on.map((s) => `s-${s}`), cls].filter(Boolean).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${classes}" viewBox="${vb.join(" ")}" width="${vb[2]}" height="${vb[3]}"><style>.sx{${cssDecl(t, names)}}${STATE_CSS}${FOCUS_CSS}</style>${body}</svg>`;
}

/* the house built and painted: { h, body, vb, elements } */
export function house({ step = "hq", view = 0, centerpiece = false, art = null, figures = true } = {}) {
  const h = buildHouse({ view, S, pre: "h", step, centerpiece, art });
  const sp = figures ? sprites(h) : null;
  const p = paintHouse(h, { sprites: sp ? sp.list : [] });
  return { h, body: p.body, vb: p.vb, elements: p.elements };
}

/* the frame round the main room in a view (as the scene's one-room frames), padded, at any aspect */
export function mainFrame(view, { pad = 0.3, z1 = 3.1, aspect = null, room = "main" } = {}) {
  const r = ROOMS[room], org = { W: 5, D: 4, ox: 0, oy: 0 }, pts = [];
  for (const [x, y] of [[r.x0 - 0.25, r.y0 - 0.25], [r.x1 + 0.25, r.y0 - 0.25], [r.x1 + 0.25, r.y1 + 0.25], [r.x0 - 0.25, r.y1 + 0.25]]) for (const z of [-0.2, z1]) pts.push(P(x, y, z, view, S, org));
  let x0 = Math.min(...pts.map((q) => q[0])) - pad * S, x1 = Math.max(...pts.map((q) => q[0])) + pad * S, y0 = Math.min(...pts.map((q) => q[1])) - pad * S, y1 = Math.max(...pts.map((q) => q[1])) + pad * S;
  if (aspect) { let w = x1 - x0, hh = y1 - y0; if (w / hh < aspect) w = hh * aspect; else hh = w / aspect; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; x0 = cx - w / 2; x1 = cx + w / 2; y0 = cy - hh / 2; y1 = cy + hh / 2; }
  return [x0, y0, x1 - x0, y1 - y0].map((v) => Math.round(v));
}
/* a frame round a world box (for the close-ups of the frames) */
export function boxFrame(view, b, pad = 0.2) {
  const org = { W: 5, D: 4, ox: 0, oy: 0 }, pts = [];
  for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) pts.push(P(x, y, z, view, S, org));
  const x0 = Math.min(...pts.map((q) => q[0])) - pad * S, x1 = Math.max(...pts.map((q) => q[0])) + pad * S, y0 = Math.min(...pts.map((q) => q[1])) - pad * S, y1 = Math.max(...pts.map((q) => q[1])) + pad * S;
  return [x0, y0, x1 - x0, y1 - y0].map((v) => Math.round(v));
}
export { S };
