/* The keyboard on the desk of the isometric house (WQ10, plans/wq10-phase6.md): the module the page hands to
   buildHouse as mods.keyboards. It turns a keyboard the site sells, or a partner's, with the parts the active build
   wears, into the definition the art's keyboards draw, and returns its solids (a list, with the colors as .vars) at the desk's keyboard place.

   The site's definitions (engine/keyboard-catalog.js, art/keyboards/schema.json) name a cable, a rest or a mat by its
   id; the art's name them by an object. The art's keycap colors and mats lack the two the site added (gold keycaps and
   the sand mat), which are put into its tables here, once. Everything else is the art's own.

   Written fresh for the site. Loaded only when the house shows a keyboard (iso/art/desk-keyboards.js is a chunk of
   its own). With no keyboard, draw returns null and the place keeps its hit area. */

import { KEYBOARDS } from "../../engine/keyboard-catalog.js";
import { COLORWAYS as SITE_COLORWAYS } from "../art/art-tokens.js";
import { LIGHT_CSS } from "../../keyboards/build.js";
import { DESK_SPOTS } from "./art/hero.js";
import { COLORWAYS, MATS, HOURS, PULSE, KB_CX, KB_FRONT, deskKit, sizeOf, kbVars, level } from "./art/desk-keyboards.js";

/* the two things the 2D keyboards have that the art's tables lack */
if (!COLORWAYS.gold && SITE_COLORWAYS.gold) COLORWAYS.gold = { name: "Gold", colors: { case: SITE_COLORWAYS.gold.colors.case, alphas: SITE_COLORWAYS.gold.colors.alphas, mods: SITE_COLORWAYS.gold.colors.mods, accent: SITE_COLORWAYS.gold.colors.accent } };
if (!MATS.sand) MATS.sand = { name: "Sand", color: "#CDB98A" };

const BY = new Map(KEYBOARDS.map((k) => [k.id, k]));
/* the plain board of a person who has made a build and put no keyboard on the desk (keyboards/draw.js PLAIN_ID) */
const PLAIN = Object.freeze({ form: "60", keycaps: { colorway: null } });
/* the underglow colors a build or a partner names, as the art's lights take them: the site's own light colors
   (keyboards/build.js LIGHT_CSS) that are plain colors; "accent" and "ink" follow the page's theme and arrive from the
   caller as keyboard.under */
const GLOW = Object.fromEntries(Object.entries(LIGHT_CSS).filter(([, v]) => /^#[0-9a-f]{6}$/i.test(v)));

/* The site's definition (an id string, or { def } already composed by keyboards/draw.js deskDef) as the art's. */
export function artDef(keyboard, time = "day") {
  const raw = typeof keyboard === "string" ? (keyboard === "plain" ? PLAIN : (BY.get(keyboard) || {}).def) : keyboard && keyboard.def;
  if (!raw || typeof raw !== "object") return null;
  const under = keyboard && typeof keyboard === "object" ? keyboard.under : null;
  const def = { form: raw.form || "60", keycaps: { colorway: raw.keycaps && raw.keycaps.colorway && COLORWAYS[raw.keycaps.colorway] ? raw.keycaps.colorway : null } };
  if (raw.profile) def.profile = raw.profile;
  if (raw.case && raw.case.material) def.case = { material: raw.case.material };
  if (raw.artisan && raw.artisan.shape) def.artisan = { shape: raw.artisan.shape };
  if (raw.cable) def.cable = { color: typeof raw.cable === "string" ? raw.cable : raw.cable.color, coil: true };
  if (raw.rest) def.rest = { kind: typeof raw.rest === "string" ? raw.rest : raw.rest.kind };
  if (raw.mat && MATS[typeof raw.mat === "string" ? raw.mat : raw.mat.kind]) def.mat = { kind: typeof raw.mat === "string" ? raw.mat : raw.mat.kind };
  /* the keyboards that are alive on the desk show one still: the hour's lights, the carriage a little along, a pulse half way up */
  if (raw.alive === "daylight") { const h = HOURS[time] || HOURS.day; def.lights = { under: h.under, edge: h.edge, day: true }; }
  else if (raw.alive === "rhythm") def.lights = { under: ["#4A8CF0", "#3FE0C5"], edge: "#8FC4FF", scale: PULSE[1].s, alpha: PULSE[1].a, day: true };
  const glow = (raw.case && raw.case.glow) || (keyboard && keyboard.glow) || "";
  const col = under || GLOW[glow];
  if (!def.lights && col) def.lights = { under: [col], edge: col };
  return def;
}

/* One keyboard on the desk. a: { x, y (the keyboard spot's corner), z, view, S, mode, time, keyboard }.
   The board is centered on the desk's keyboard line, as the art centers it. */
export function draw(a = {}) {
  const def = artDef(a.keyboard, a.time);
  if (!def) return null;
  const org = [a.x - DESK_SPOTS.keyboard[0], a.y - DESK_SPOTS.keyboard[1]];
  const { w, d } = sizeOf(def);
  /* at the room's scale a cable's coil is under a pixel and costs a box a turn (125 elements on a full board), so the cable is plain there */
  const lv = level(a.S ?? 32);
  if (def.cable && lv === 0) def.cable.coil = false;
  let items = deskKit(def, { x: org[0] + KB_CX - w / 2, y: org[1] + KB_FRONT - d, level: lv, ...(def.form === "typewriter" ? { carriage: 0.1 } : {}) });
  /* and the plug and the two boxes where the cable goes over the desk's back edge, each under four hundredths of a square across or behind the edge, drop out */
  if (def.cable && lv === 0) items = items.filter((i) => !/^cable-/.test(i.id) || (Math.max(i.bb[3] - i.bb[0], i.bb[4] - i.bb[1]) >= 0.05 && i.bb[4] > org[1] + 0.03));
  /* the board's lights are on at dusk and at night, as the lamp's pool is, under a light theme as well as a dark one; its
     caps and case keep the theme's own colors */
  const mode = a.mode === "dark" ? "dark" : "light", v = kbVars(def, mode);
  if (mode === "light" && a.time && a.time !== "day") { const n = kbVars(def, "dark"); for (const k of ["kb-ug0", "kb-ug1", "kb-ug2", "kb-edge", "kb-glow"]) v[k] = n[k]; }
  items.vars = Object.entries(v).map(([k, c]) => `--${k}:${c}`).join(";");
  return items;
}
export const keyboardIds = () => KEYBOARDS.map((k) => k.id);
