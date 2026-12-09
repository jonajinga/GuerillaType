/* The pet in the isometric house (WQ10, plans/wq10-phase6.md): the module the page hands to buildHouse as mods.pets.
   It draws the pet's bed or home from the art's solids at the pet place, and the pet itself as the art's flat figure,
   put in depth order with the home (a glass home is drawn in two layers, so the pet is seen through the glass).

   The art draws a pet's home with a bed's or home's own name. The site names its homes a little differently, and some
   live up on a ledge or on the desk in the 2D room; here every home stands on the floor at the pet place, which the
   room has room for. The site's pet ids are "animal-<id>"; one the art does not know draws nothing.

   Written fresh for the site. Loaded only when a pet is placed (iso/art/pets/ is a chunk of its own). */

import { PET_ANIMALS } from "../../engine/pet-catalog.js";
import { group, place, P } from "./art/kit.js";
import { leafOf } from "./art/hero.js";
import { getPose, SPECIES } from "./art/pets/index.js";
import { PLACES, SOLIDS, PRINTS, fabStyle } from "./art/pets/homes.js";
import { COATS } from "./art/pets/coats.js";
import { BANDS, K_DOG, OW, bboxOf, draw as drawSprite, style as coatStyle } from "./art/pets/lib.js";

/* the site's home ids to the art's (the brass ring swing has no drawing of its own and takes the bamboo perch) */
export const HOME_OF = { cushion: "round", basket: "basket", crate: "crate", cot: "cot", perch: "perch", bamboo: "bamboo", ring: "bamboo", tank: "tank", box: "roost", hammock: "hammock", books: "books", cork: "terrarium" };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let N = 0;

/* The pet's looks made whole: the site's own (engine/quarters.js petLook) when the page gives them, else the pet's first. */
function lookOf(a, raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const home = a.homes.includes(r.home) ? r.home : a.homes[0];
  const coat = Math.max(0, a.coats.findIndex((c) => c[0] === r.coat));
  const cloth = SOLIDS.some((f) => f.id === r.cloth) || PRINTS.some((f) => f.id === r.cloth) ? r.cloth : "teal";
  const collar = BANDS.some((b) => b[0] === r.collar) ? r.collar : (a.band ? "teal" : "red");
  return { home, coat, cloth, collar };
}

/* The figure at the room's scale. The art's drawing lights each fur shape a second time, a step of under a pixel at this
   scale, and draws every shape in a group of its own, which on a panther is 94 elements. Here each shape is one path:
   the outline, the fills (the same variables the art sets), and a clip for the belly and the band, as the art has it,
   only when the pose has one. A shape under a pixel and a third across that is not part of the outline (a glint, a nose) is left out. */
const SIL = new Set(["fur", "ph", "ps", "belly", "wing", "gor"]);
const FILL = { fur: "pf", ph: "ph", ps: "ps", mark: "pm", belly: "pb", wing: "pw", nose: "pn", eye: "pe", pupil: "pp", glint: "pg", band: "pa", accent: "pa", gor: "pp" };
export function roomFigure(shapes, id, k) {
  const sil = shapes.filter((s) => SIL.has(s.r) && !s.fx && s.sil !== false), clipped = shapes.some((s) => s.clip);
  /* the outline is one path: its shapes are drawn together, and the clip lists the shapes again, apart, so they join into one area */
  const ring = `<path d="${sil.map((s) => s.d).join("")}" fill="var(--po)" stroke="var(--po)" stroke-width="${OW * 2}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const clip = clipped ? `<clipPath id="${id}c">${sil.filter((s) => s.r !== "wing").map((s) => `<path d="${s.d}"/>`).join("")}</clipPath>` : "";
  let body = "";
  for (const s of shapes) {
    if (!SIL.has(s.r) && s.r !== "line" && Math.max(s.bb[2] - s.bb[0], s.bb[3] - s.bb[1]) * k < 1.3) continue;
    if (s.r === "line") { body += `<path d="${s.d}" fill="none" stroke="var(--${s.c || "pi"})" stroke-width="${s.sw}" stroke-linecap="round" stroke-linejoin="round"${s.op ? ` opacity="${s.op}"` : ""}/>`; continue; }
    const path = `<path d="${s.d}" fill="var(--${FILL[s.r]})"${s.ln ? ' stroke="var(--pl)" stroke-width="1.3" stroke-linejoin="round"' : ""}${s.op ? ` fill-opacity="${s.op}"` : ""}/>`;
    body += s.clip ? `<g clip-path="url(#${id}c)">${path}</g>` : path;
  }
  return `${clip}${ring}${body}`;
}

/* One pet at home. a: { id ("animal-<id>"), at (the floor spot), room, view, S, mode, pet: { look, asleep } }. */
export function draw(a = {}) {
  const animal = String(a.id || "").replace(/^animal-/, ""), info = PET_ANIMALS.find((p) => p.id === animal);
  if (!info || !SPECIES.includes(animal) || !COATS[animal]) return null;
  const p = a.pet || {}, look = lookOf(info, p.look), spec = PLACES[HOME_OF[look.home]] || PLACES[HOME_OF[info.homes[0]]];
  if (!spec) return null;
  const view = (a.view || 0) & 3, S = a.S ?? 32, mode = a.mode === "dark" ? "dark" : "light", rm = a.room, at0 = a.at || [rm.x0, rm.y0];
  /* fit: the floor [w, d] at "at" the home is centered on (the world's room, world/pictures.js); without it, at is its corner */
  const at = a.fit ? [at0[0] + (a.fit[0] - spec.w) / 2, at0[1] + (a.fit[1] - spec.d) / 2] : at0;
  const x = clamp(at[0], rm.x0 + 0.06, rm.x1 - 0.06 - spec.w), y = clamp(at[1], rm.y0 + 0.06, rm.y1 - 0.06 - spec.d);
  const fab = SOLIDS.find((f) => f.id === look.cloth) || PRINTS.find((f) => f.id === look.cloth) || SOLIDS[0];
  const id = ++N, pid = `hp${id}`, mark = `hs-sp${id}`;

  /* the home: a print is a pattern laid flat on the pad, turned with the view; the cloth's colors ride on the svg */
  let defs = "", print = null;
  if (fab.pat) {
    const o = { W: 1, D: 1, ox: 0, oy: 0 }, ax = P(1, 0, 0, view, S, o), by = P(0, 1, 0, view, S, o), z0 = P(0, 0, 0, view, S, o), k = 0.08;
    const m = [(ax[0] - z0[0]) * k, (ax[1] - z0[1]) * k, (by[0] - z0[0]) * k, (by[1] - z0[1]) * k, 0, 0].map((v) => Math.round(v * 100) / 100);
    defs = `<defs><pattern id="${pid}" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="matrix(${m.join(" ")})">${fab.pat(fab.c)}</pattern></defs>`;
    print = [`url(#${pid})`, `url(#${pid})`, `url(#${pid})`];
  }
  const layers = spec.layers ? spec.layers(view) : { back: [spec.build({ print })], front: [] };
  const put = (s) => place(s, 0, spec.w, spec.d, x, y);

  /* the pet: a flat figure whose place in the depth order is held by an empty patch on the home, where it sits */
  const seat = [x + spec.seat[0], y + spec.seat[1], spec.seat[2]];
  const hit = [seat[0] - 0.22, seat[1] - 0.22, seat[0] + 0.22, seat[1] + 0.22], zt = seat[2] + 0.004;
  const patch = leafOf([{ pts: [[hit[0], hit[1], zt], [hit[2], hit[1], zt], [hit[2], hit[3], zt], [hit[0], hit[3], zt]], n: [0, 0, 1], mat: [`var(--${mark})`, `var(--${mark})`, `var(--${mark})`], glow: true }]);
  const ct = COATS[animal][Math.min(look.coat, COATS[animal].length - 1)], facing = view, mir = facing % 2 === 1;
  const pose = getPose(animal, p.asleep ? "sleep" : "sit", facing >= 2 ? 1 : 0, { coat: ct.id });
  const band = (BANDS.find((b) => b[0] === look.collar) || BANDS[0])[2], k = S / K_DOG, sx = mir ? -k : k, bb = bboxOf(pose.shapes);
  const wide = Math.max(Math.abs(bb[0]), Math.abs(bb[2])) * k;
  const sprite = {
    mark: `${mark}`, at: [seat[0], seat[1], seat[2]],
    svg: (px, py) => `${pose.support.type === "ground" ? `<ellipse cx="${px.toFixed(1)}" cy="${(py - 1).toFixed(1)}" rx="${(wide * 0.9).toFixed(1)}" ry="${(wide * 0.4).toFixed(1)}" fill="var(--q-contact)"/>` : ""}<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${sx.toFixed(4)} ${k.toFixed(4)})" style="${coatStyle(ct, mode, band)}">${S < 48 ? roomFigure(pose.shapes, `${pid}p`, k) : drawSprite(pose.shapes, { id: `${pid}p` })}</g>`,
  };

  const node = group([...layers.back.map(put), patch, ...layers.front.map(put)], { id: `pet-${animal}` });
  node.vars = `${fabStyle(fab)};--${mark}:rgba(0,0,0,0)`;
  node.defs = defs;
  node.sprite = sprite;
  return node;
}
export const petIds = () => PET_ANIMALS.map((p) => `animal-${p.id}`);
export const homeIds = () => PET_ANIMALS.flatMap((p) => p.homes).filter((h, i, l) => l.indexOf(h) === i);
