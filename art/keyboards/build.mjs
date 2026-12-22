/* The partner keyboard kit's builder: any definition (schema.json) drawn
   in all three places a partner needs to see it: the picture (the whole
   figure with the keyboard slung on its back), the desk in Quarters, and
   the Supply Depot card, in both themes.

     node art/keyboards/build.mjs partners/example-keyworks-basecamp.json

   writes art/keyboards/partners/out/<id>-<place>-<theme>.svg. The real
   partners' definitions live in the account service, not in this public
   repository; the two here are made with a fictional maker, Example
   Keyworks. validate() is the schema's rules as code, so the builder
   needs no schema library; check.mjs holds the two to each other. */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { FORM_IDS, colorsOf, contrast } from "./kit.mjs";
import { desk, slung, depotCard } from "./views.mjs";
import { figure } from "../slots/figures.mjs";
import * as QK from "../quarters/kit.mjs";
import { COLORWAYS, CASES } from "../tokens.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const SCHEMA = JSON.parse(readFileSync(join(HERE, "schema.json"), "utf8"));
const HEX = /^#[0-9A-Fa-f]{6}$/;

/* The schema's rules, as code: a list of problems, empty when the
   definition is sound. Legends below 3:1 are not an error (the drawing
   picks a readable one) but are reported, so a maker sees it. */
export function validate(d) {
  const P = SCHEMA.properties, err = [], warn = [];
  const allowed = (obj, props, where) => { for (const k of Object.keys(obj || {})) if (!(k in props)) err.push(`${where}: "${k}" is not a field`); };
  for (const k of SCHEMA.required) if (d[k] == null && !(k === "keycaps" && d.keycaps === null)) err.push(`"${k}" is required`);
  allowed(d, P, "keyboard");
  if (d.id && !new RegExp(P.id.pattern).test(d.id)) err.push(`id "${d.id}" must be lower case words joined by hyphens`);
  if (d.name && (d.name.length < 2 || d.name.length > 48)) err.push("name must be 2 to 48 characters");
  if (!FORM_IDS.includes(String(d.form))) err.push(`form must be one of ${FORM_IDS.join(", ")}`);
  if (d.case) { allowed(d.case, P.case.properties, "case"); if (d.case.color && !HEX.test(d.case.color)) err.push("case.color must be a #RRGGBB color"); if (d.case.shape && !P.case.properties.shape.enum.includes(d.case.shape)) err.push("case.shape"); if (d.case.material && !CASES[d.case.material]) err.push("case.material"); if (d.case.glow !== undefined && !P.case.properties.glow.enum.includes(d.case.glow)) err.push("case.glow"); }
  if (d.legend) { allowed(d.legend, P.legend.properties, "legend"); for (const f of ["font", "size", "position"]) if (d.legend[f] !== undefined && !P.legend.properties[f].enum.includes(d.legend[f])) err.push(`legend.${f}`); if (d.legend.shifted !== undefined && typeof d.legend.shifted !== "boolean") err.push("legend.shifted"); }
  const kc = d.keycaps || {};
  allowed(kc, P.keycaps.properties, "keycaps");
  if (kc.colorway !== undefined && kc.colorway !== null && !COLORWAYS[kc.colorway]) err.push("keycaps.colorway");
  for (const k of ["alphas", "mods", "accent", "space", "legend", "modLegend", "accentLegend"]) if (kc[k] && !HEX.test(kc[k])) err.push(`keycaps.${k} must be a #RRGGBB color`);
  for (const [r, c] of Object.entries(kc.rows || {})) if (!/^[0-5]$/.test(r) || !HEX.test(c)) err.push(`keycaps.rows.${r}`);
  for (const [k, c] of Object.entries(kc.keys || {})) if (!/^(_[a-z0-9-]+|[A-Z][A-Za-z0-9]+)$/.test(k) || !HEX.test(c)) err.push(`keycaps.keys.${k}`);
  if (d.artisan) { const a = d.artisan; if (!!a.shape === !!a.svg) err.push("artisan: a shape or a vetted svg, one of them"); if (a.shape && !P.artisan.properties.shape.enum.includes(a.shape)) err.push("artisan.shape"); if (a.svg && a.svg.vetted !== true) err.push("artisan.svg must be vetted"); }
  if (d.maker && d.maker.plate) { const pl = d.maker.plate; if (!pl.text || pl.text.length > 20 || !/^[A-Za-z0-9 &.'-]+$/.test(pl.text)) err.push("maker.plate.text: up to 20 letters, digits, spaces and & . ' -"); }
  if (d.feel && !P.feel.enum.includes(d.feel)) err.push("feel");
  if (d.lights !== undefined) { allowed(d.lights, P.lights.properties, "lights"); if (!P.lights.properties.mode.enum.includes(d.lights && d.lights.mode)) err.push("lights.mode"); for (const f of ["color", "color2", "brightness", "speed"]) if (d.lights && d.lights[f] !== undefined && !P.lights.properties[f].enum.includes(d.lights[f])) err.push(`lights.${f}`); }
  for (const f of ["profile", "voice", "mat", "alive"]) if (d[f] !== undefined && !P[f].enum.includes(d[f])) err.push(f);
  if (!P.grade.enum.includes(d.grade)) err.push("grade");
  if (d.grade === "earned") { if (!d.earn || !d.earn.how) err.push("an earned keyboard says how in earn.how"); if (d.price != null) err.push("an earned keyboard has no price"); }
  else if (![50, 150, 400].includes(d.price)) err.push("price must be 50, 150 or 400 GuerillaCoin, by grade");
  else if ({ standard: 50, rare: 150, unique: 400 }[d.grade] !== d.price) err.push(`a ${d.grade} keyboard costs ${{ standard: 50, rare: 150, unique: 400 }[d.grade]}`);
  if (d.sale && !/^\d{4}-\d{2}-\d{2}$/.test(d.sale.from)) err.push("sale.from must be a date, YYYY-MM-DD");
  // the legends that would be swapped for a readable one
  if (!err.length && kc.alphas) for (const [cap, leg] of [["alphas", "legend"], ["mods", "modLegend"], ["accent", "accentLegend"]]) { const L = kc[leg] || kc.legend, C = kc[cap]; if (L && C && contrast(L, C) < 3) warn.push(`${leg} on ${cap} is ${contrast(L, C).toFixed(2)}:1; drawn in a readable color instead`); }
  return { ok: !err.length, errors: err, warnings: warn };
}
/* A definition as the drawings take it (the maker's plate on the case). */
export const normalize = (d) => ({ ...d, plate: d.plate || (d.maker && d.maker.plate) || null });

/* The three places, in a theme. */
export function drawAll(d, th = "light") {
  const def = normalize(d);
  const room = ROOMFN({ keyboard: desk(def, { th, roomPx: 800 }).svg });
  const css = `<style>${QK.boardCss().replace(/\.ql\{/, ":root{").replace(/\.qd\{[^}]*\}/, th === "dark" ? "" : "").replace(/\.qv\{[^}]*\}/, "")}</style>`;
  return {
    picture: figure("gorilla", th, 256, { slung: slung(def) }),
    desk: room.replace(/<svg ([^>]*)>/, `<svg $1>${th === "dark" ? `<style>:root{${QK.boardCss().match(/\.qd\{([^}]*)\}/)[1]}}</style>` : css}`),
    card: depotCard(def, { th, width: 300 }),
  };
}
let ROOMFN = null;
export async function ready() { await QK.loadMark(); const R = await import("../quarters/room.mjs"); ROOMFN = R.room; }

if (import.meta.url === `file://${process.argv[1]}`) {
  await ready();
  const out = join(HERE, "partners/out");
  mkdirSync(out, { recursive: true });
  let bad = 0;
  for (const p of process.argv.slice(2)) {
    const d = JSON.parse(readFileSync(resolve(p), "utf8")), v = validate(d);
    for (const w of v.warnings) console.log(`${d.id}: ${w}`);
    if (!v.ok) { bad++; console.log(`${d.id || p}: ${v.errors.join("; ")}`); continue; }
    for (const th of ["light", "dark"]) for (const [place, svg] of Object.entries(drawAll(d, th))) writeFileSync(join(out, `${d.id}-${place}-${th}.svg`), svg);
    console.log(`${d.id}: picture, desk and card in both themes`);
  }
  process.exit(bad ? 1 : 0);
}
