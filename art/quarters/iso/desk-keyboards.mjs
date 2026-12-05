/* Keyboards on the desk of the isometric quarters (design batch D15).

   A keyboard is a definition (art/keyboards/schema.json on art/items-1): its form, its case, its keycap
   colorway, and the extras that sit with it. This module draws that definition on the redrawn desk, in the
   kit's solids, in a local frame: x along the desk, y toward the person (the keyboard's front is +y), z up
   from what it stands on (the desk top, or a desk mat on it).

   Forms (art/keyboards/kit.mjs FORMS): 60, 75 (with its knob), tkl, full, split, ortho, typewriter. The keys
   follow the same row table as the site's own geometry for QWERTY, in key units; U is one key pitch in
   floor squares, so a full board is about half the desk's width (the desk is 2.4 squares wide).

   Three levels of detail, chosen by the scale the picture is shown at (key pitch in pixels = U * 0.866 * S):
     0  room scale (S up to 48): the case, the plate, and the keys as a few bold bands (a key is under two
        pixels there, so single keys would only be noise);
     1  every row a run of caps (S 48 to 80);
     2  every key a cap of its own (S 80 and up), the knob, the artisan key, the dovetails.

   Colors. Every color is a CSS variable: the quarters kit's own (--vb-*, --q-*) and a per keyboard set,
   --kb-<role>[-hi|-lo], written by kbVars(def, mode) and set on the picture's holder (the board does it). The
   colorways, cases, cables and rests are those of art/keyboards (art/tokens.mjs on art/items-1); they are copied
   into the tables below only until that branch is merged. By day nothing glows: the light variables are clear in
   the light theme and soft color in the dark one (the daylight keyboard shows its own light by day, softly).

   The lights. The underglow is a soft pool on the desk of up to three colors under and round the case, and a
   thin edge light on the case's front and right faces. Light is drawn as flat glow shapes (no edge, no ring), as
   the lamp's pool is.

   Unique keyboards (each has something alive in it, drawn as states or frames, with a still that reads alone):
     hours      lights follow the time of day: four states, dawn, day, dusk, night.
     carriage   a typewriter whose carriage moves along the line and returns, three frames; its bell rings
                on Enter (a small state: the bell lifts two marks and the Enter key sits low).
     radio      its underglow pulses slowly with the room's radio, three frames; one pulse every three
                seconds, never more than one a second (PULSE_PERIOD_S). */

import { box, cyl, group, revolve, DESK_SURFACE, DESK_TOP } from "./kit.mjs";
import { leafOf, move, rotZ } from "./hero.mjs";
import { mix, contrast, theme } from "../../tokens.mjs";
import { render as deskRender } from "./desk-things.mjs";

export { DESK_SURFACE, DESK_TOP };

/* ---- the keyboards' own colors (copied from art/tokens.mjs on art/items-1) ------------------------------ */
export const COLORWAYS = {
  ink: { name: "Ink and paper", colors: null },
  olive: { name: "Olive and sand", colors: { case: "#55602F", alphas: "#DCCB9C", mods: "#B5A574", accent: "#6E7D2C" } },
  navy: { name: "Navy and brass", colors: { case: "#1C2A47", alphas: "#3A5286", mods: "#2B3F6A", accent: "#CFA032" } },
  retro: { name: "Retro beige", colors: { case: "#D9D0BC", alphas: "#ECE5D2", mods: "#9B9A94", accent: "#C8372D" } },
  white: { name: "White with one accent", colors: { case: "#F1F0EC", alphas: "#FCFCFA", mods: "#E2E1DC", accent: "#1F8585" } },
  bumble: { name: "Black and yellow", colors: { case: "#161616", alphas: "#343434", mods: "#2A2A2A", accent: "#F2C230" } },
  matcha: { name: "Matcha", colors: { case: "#E9E4D4", alphas: "#F3EEDF", mods: "#8FA070", accent: "#5E7A3A" } },
  lavender: { name: "Lavender", colors: { case: "#CFC6E6", alphas: "#EEEAF7", mods: "#A99CCB", accent: "#6B55A8" } },
  carbon: { name: "Carbon and orange", colors: { case: "#3A3D42", alphas: "#4A4E55", mods: "#2E3136", accent: "#E5762A" } },
};
export const CW_ALL = Object.keys(COLORWAYS);
export const CASES = {
  silver: { name: "Anodized silver", kind: "metal", color: "#B9BEC4" },
  graphite: { name: "Anodized graphite", kind: "metal", color: "#4A4E54" },
  red: { name: "Anodized red", kind: "metal", color: "#A8322B" },
  blue: { name: "Anodized blue", kind: "metal", color: "#2F5C9A" },
  walnut: { name: "Walnut, dovetailed", kind: "wood", color: "#7A5233", grain: "#5E3D24", end: "#C49A6C" },
  acrylic: { name: "Clear acrylic", kind: "acrylic", color: "#DCEBF0" },
};
export const CABLES = { red: "#C8372D", teal: "#1F8585", cream: "#EDE4CC", black: "#2A2A2A" };
/* the rests of the items (walnut, leather) and one more, a felt (new here: "Felt wrist rest") */
export const RESTS = {
  walnut: { name: "Walnut", color: "#7A5233", grain: "#5E3D24" },
  leather: { name: "Leather", color: "#7A4E2D", stitch: "#D9B98C" },
  felt: { name: "Felt", color: "#8A8E94" },
};
/* desk mats (new here: "Desk mat, <color>" and "Check desk mat"): four colors and one print */
export const MATS = {
  charcoal: { name: "Charcoal", color: "#3B3E44" },
  olive: { name: "Olive", color: "#6B7A3A" },
  navy: { name: "Navy", color: "#2C4270" },
  rust: { name: "Rust", color: "#A4502B" },
  check: { name: "Check print", color: "#E6DCC2", color2: "#B5533A" },
};
export const ARTISANS = { gorilla: "the gorilla", banana: "a banana", coin: "a GuerillaCoin", leaf: "a jungle leaf" };
export const PROFILES = { low: "Low", sculpted: "Sculpted", round: "Round" };
export const FORM_NAMES = { 60: "60 percent", 75: "75 percent, with its knob", tkl: "Tenkeyless", full: "Full size", split: "Split", ortho: "Ortholinear", typewriter: "Typewriter" };
export const FORM_IDS = ["60", "75", "tkl", "full", "split", "ortho", "typewriter"];

/* ---- the lights of the unique keyboards ----------------------------------------------------------------- */
export const HOURS = {
  dawn: { name: "Dawn", under: ["#F2A07A", "#F7D58A"], edge: "#F8C58E" },
  day: { name: "Day", under: ["#F7E7A0", "#BFE3EE"], edge: "#F4E9B8" },
  dusk: { name: "Dusk", under: ["#E8763E", "#A860B8", "#E8A0C0"], edge: "#E89A5E" },
  night: { name: "Night", under: ["#3E6BD8", "#2FB6B0"], edge: "#5C8CF0" },
};
export const PULSE_PERIOD_S = 3; // one pulse every three seconds; the check holds it to one a second at most
export const PULSE = [{ s: 0.78, a: 0.55 }, { s: 1.0, a: 0.8 }, { s: 1.22, a: 1.0 }];

/* The definitions drawn on the board. */
export const unique = {
  hours: { id: "keyboard-unique-hours", name: "Daylight keyboard", note: "Its lights follow the time of day.", form: "75", case: { material: "graphite" }, keycaps: { colorway: "white" }, frames: Object.keys(HOURS) },
  carriage: { id: "keyboard-unique-carriage", name: "Carriage typewriter", note: "The carriage moves along the line and returns, and a bell rings on Enter.", form: "typewriter", case: { material: "graphite" }, keycaps: { colorway: "retro" }, frames: [0, 1, 2] },
  radio: { id: "keyboard-unique-radio", name: "Radio glow keyboard", note: "Its underglow pulses slowly with the room's radio.", form: "60", case: { material: "blue" }, keycaps: { colorway: "navy" }, frames: [0, 1, 2] },
};

/* ---- the variables ----------------------------------------------------------------------------------------- */
const hi = (c) => mix(c, "#FFF8EC", 0.18), lo = (c) => mix(c, "#1A0E06", 0.22);
const rgba = (h, a) => { const n = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return `rgba(${n[0]},${n[1]},${n[2]},${a})`; };
const CLEAR = "rgba(0,0,0,0)";
export function colorsOf(def, mode = "light") {
  const t = theme(mode), kc = def.keycaps || {}, cw = kc.colorway && kc.colorway !== "ink" ? COLORWAYS[kc.colorway].colors : null;
  const cm = def.case && def.case.material ? CASES[def.case.material] : null;
  if (!cw) return { a: t.ink, m: t.ink, x: t.ink, s: t.ink, case: cm ? cm.color : t.paper, cm };
  return { a: cw.alphas, m: cw.mods, x: cw.accent, s: cw.mods, case: (def.case && def.case.color) || (cm && cm.color) || cw.case, cm };
}
/* The variables of one keyboard in one theme (name without the leading dashes). */
export function kbVars(def, mode = "light") {
  const c = colorsOf(def, mode), v = {}, put = (n, b) => { v[`kb-${n}-hi`] = hi(b); v[`kb-${n}`] = b; v[`kb-${n}-lo`] = lo(b); };
  put("a", c.a); put("m", c.m); put("x", c.x); put("s", c.s); put("case", c.case);
  const L = def.lights || {}, dark = mode === "dark", showDay = !!L.day, on = dark || showDay;
  const glowA = (dark ? 0.62 : 0.42) * (L.alpha ?? 1), edgeA = dark ? 0.95 : 0.8, under = L.under || [];
  for (let i = 0; i < 3; i++) v[`kb-ug${i}`] = on && under[i] ? rgba(under[i], glowA) : CLEAR;
  v["kb-edge"] = on && L.edge ? rgba(L.edge, edgeA) : CLEAR;
  v["kb-glow"] = on && L.edge ? rgba(L.edge, dark ? 0.22 : 0.14) : CLEAR; // a soft tint of the plate under the caps
  v["kb-plate"] = mix(c.case, "#000000", 0.55);
  v["kb-grain"] = c.cm && c.cm.grain ? c.cm.grain : mix(c.case, "#000000", 0.3);
  put("end", c.cm && c.cm.end ? c.cm.end : c.case);
  put("ring", "#B8BEC6"); put("knob", "#9AA2AC");
  put("cable", CABLES[(def.cable && def.cable.color) || "black"]);
  const rest = def.rest && RESTS[def.rest.kind];
  put("rest", rest ? rest.color : "#7A5233"); v["kb-rest-grain"] = rest && rest.grain ? rest.grain : mix(rest ? rest.color : "#7A5233", "#000000", 0.3); v["kb-rest-stitch"] = rest && rest.stitch ? rest.stitch : "#D9B98C";
  const mat = def.mat && MATS[def.mat.kind];
  put("mat", mat ? mat.color : "#3B3E44"); put("mat2", mat && mat.color2 ? mat.color2 : mat ? mat.color : "#3B3E44");
  const art = { banana: "#F6D24A", coin: "#E2B227", leaf: "#4F8A3A", gorilla: t_ink(mode) };
  put("art", art[def.artisan && def.artisan.shape] || "#F6D24A"); put("art2", mix(art[def.artisan && def.artisan.shape] || "#F6D24A", "#FFFFFF", 0.5));
  return v;
}
const t_ink = (mode) => theme(mode).ink;
export const kbStyle = (def, mode) => Object.entries(kbVars(def, mode)).map(([k, c]) => `--${k}:${c}`).join(";");
const T = (n) => [`var(--kb-${n}-hi)`, `var(--kb-${n})`, `var(--kb-${n}-lo)`];
const FL = (n) => { const c = `var(--kb-${n})`; return [c, c, c]; };
const flatv = (c) => [c, c, c];

/* ---- geometry helpers ------------------------------------------------------------------------------------ */
export const U = 0.048;       // one key pitch, in floor squares
const MG = 0.0035;            // the gap round a cap
const BZ = 0.034;             // the bezel
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
/* a cap or a pad: a prism with sloped sides (inset at the top) from (x0,y0) to (x1,y1), base zb, height h */
function frust(x0, y0, x1, y1, zb, h, ins, mat, o = {}) {
  const t = zb + h, a = [x0, y0], b = [x1, y0], c = [x1, y1], d = [x0, y1], A = [x0 + ins, y0 + ins], B = [x1 - ins, y0 + ins], C = [x1 - ins, y1 - ins], D = [x0 + ins, y1 - ins];
  const P = (p, z) => [p[0], p[1], z];
  const side = (p, q, P2, Q2, n) => ({ pts: [P(p, zb), P(q, zb), P(Q2, t), P(P2, t)], n: unit(n), mat });
  const polys = [
    { pts: [P(A, t), P(B, t), P(C, t), P(D, t)], n: [0, 0, 1], mat, ...(o.lines ? { lines: o.lines, lineMat: o.lineMat, lineRank: "fine" } : {}) },
    side(d, c, D, C, [0, h, ins]), side(b, c, B, C, [h, 0, ins]), side(a, d, A, D, [-h, 0, ins]), side(a, b, A, B, [0, -h, ins]),
  ];
  return leafOf(polys, o);
}
/* a prism along x: polygon pts [y, z] from x0 to x1 */
function prismX(pts, x0, x1, mat, o = {}) {
  const n = pts.length, polys = [{ pts: pts.map(([y, z]) => [x1, y, z]), n: [1, 0, 0], mat }, { pts: pts.map(([y, z]) => [x0, y, z]).reverse(), n: [-1, 0, 0], mat }];
  let cy = 0, cz = 0; for (const [y, z] of pts) { cy += y / n; cz += z / n; }
  for (let i = 0; i < n; i++) {
    const [y0, z0] = pts[i], [y1, z1] = pts[(i + 1) % n], mx = [(y0 + y1) / 2 - cy, (z0 + z1) / 2 - cz];
    polys.push({ pts: [[x0, y0, z0], [x0, y1, z1], [x1, y1, z1], [x1, y0, z0]], n: unit([0, mx[0], mx[1]]), mat });
  }
  return leafOf(polys, o);
}
const oct = (cy, cz, r, n = 8) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [cy + Math.cos(a) * r, cz + Math.sin(a) * r]; });
/* a sloped case: back height hb at y0, front height hf at y1; top lines optional */
function wedge(x0, y0, x1, y1, hb, hf, mat, o = {}) {
  const ny = (hb - hf) / (y1 - y0), z = o.z || 0;
  const polys = [
    { pts: [[x0, y0, z + hb], [x1, y0, z + hb], [x1, y1, z + hf], [x0, y1, z + hf]], n: unit([0, ny, 1]), mat, ...(o.lines ? { lines: o.lines, lineMat: o.lineMat, lineRank: "fine" } : {}) },
    { pts: [[x0, y1, z], [x1, y1, z], [x1, y1, z + hf], [x0, y1, z + hf]], n: [0, 1, 0], mat },
    { pts: [[x1, y0, z], [x1, y1, z], [x1, y1, z + hf], [x1, y0, z + hb]], n: [1, 0, 0], mat },
    { pts: [[x0, y0, z], [x0, y1, z], [x0, y1, z + hf], [x0, y0, z + hb]], n: [-1, 0, 0], mat },
    { pts: [[x0, y0, z], [x1, y0, z], [x1, y0, z + hb], [x0, y0, z + hb]], n: [0, -1, 0], mat },
  ];
  for (const p of o.extra || []) polys.push(p);
  return leafOf(polys, o);
}

/* ---- the forms: key tables in key units --------------------------------------------------------------------- */
const rowsMain = (esc) => {
  const rows = [];
  const mk = (list, y) => { let x = 0; const out = []; for (const [w, k] of list) { out.push({ x, y, w, h: 1, k }); x += w; } return out; };
  rows.push(mk([[1, esc ? "x" : "a"], ...Array(12).fill([1, "a"]), [2, "m"]], 0));
  rows.push(mk([[1.5, "m"], ...Array(12).fill([1, "a"]), [1.5, "m"]], 1));
  rows.push(mk([[1.75, "m"], ...Array(11).fill([1, "a"]), [2.25, "x"]], 2));
  rows.push(mk([[2.25, "m"], ...Array(10).fill([1, "a"]), [2.75, "m"]], 3));
  rows.push(mk([[1.25, "m"], [1.25, "m"], [1.25, "m"], [6.25, "s"], [1.25, "m"], [1.25, "m"], [1.25, "m"], [1.25, "m"]], 4));
  return rows;
};
const flat1 = (rows) => rows.flat();
const key = (x, y, k = "m", w = 1, h = 1) => ({ x, y, w, h, k });
function fnRow(y, form) {
  const out = [key(0, y, "x")];
  if (form === "75") { for (let i = 0; i < 12; i++) out.push(key(1.25 + i + Math.floor(i / 4) * 0.25, y)); out.push(key(14, y), key(15, y)); }
  else { for (let i = 0; i < 12; i++) out.push(key(2 + i + Math.floor(i / 4) * 0.5, y)); }
  return out;
}
/* The caps of a form: { caps: [{x, y, w, h, k, r}], W, H (key units, top left at 0, 0), knob? } */
export function capsFor(form) {
  let caps = [], knob = null, halves = null;
  if (form === "60") caps = flat1(rowsMain(true));
  else if (form === "75") {
    const rows = rowsMain(false); rows[3] = rows[3].slice(0, -1); rows[3].push(key(12.25, 3, "m", 1.75)); // right Shift shorter
    rows[4] = rows[4].slice(0, 4); rows[4].push(key(10, 4), key(11, 4), key(12, 4));
    caps = flat1(rows); caps.push(key(14, 3), key(13, 4), key(14, 4), key(15, 4));
    ["", "", "", ""].forEach((_, i) => { if (i < 3) caps.push(key(15, i)); });
    caps = caps.filter((c) => !(c.y === 3 && c.x === 12.25)); caps.push(key(12.25, 3, "m", 1.75));
    caps.push(...fnRow(-1.25, "75")); knob = [16.35, -1.25 + 0.5];
    // the shift row: the long left shift and ten alphas end at 12.25, then the short right shift to 14
  } else if (form === "tkl" || form === "full") {
    caps = flat1(rowsMain(false)); caps.push(...fnRow(-1.5, form));
    ["Prt", "Scr", "Pse"].forEach((_, i) => caps.push(key(15.25 + i, -1.5)));
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) caps.push(key(15.25 + i, r));
    caps.push(key(16.25, 3), key(15.25, 4), key(16.25, 4), key(17.25, 4));
    if (form === "full") {
      const P = 18.5; caps.push(key(P, 0, "m"), key(P + 1, 0), key(P + 2, 0), key(P + 3, 0));
      for (let i = 0; i < 3; i++) caps.push(key(P + i, 1, "a"), key(P + i, 2, "a"), key(P + i, 3, "a"));
      caps.push(key(P + 3, 1, "m", 1, 2), key(P + 3, 3, "x", 1, 2), key(P, 4, "a", 2), key(P + 2, 4, "a"));
    }
  } else if (form === "split") {
    const rows = rowsMain(true), left = [], right = [], gap = 2.4;
    rows[4] = [key(0, 4, "m", 1.25), key(1.25, 4, "m", 1.25), key(2.5, 4, "m", 1.25), key(3.75, 4, "s", 3.25), key(7, 4, "s", 3), key(10, 4, "m", 1.25), key(11.25, 4, "m", 1.25), key(12.5, 4, "m", 1.25), key(13.75, 4, "m", 1.25)];
    for (const r of rows) for (const c of r) (c.x + c.w / 2 < 7.2 ? left : right).push(c);
    for (const c of right) c.x += gap;
    caps = [...left, ...right]; halves = { cut: 7.2 + gap / 2, left: Math.max(...left.map((c) => c.x + c.w)), right: Math.min(...right.map((c) => c.x)) };
  } else if (form === "ortho") {
    for (let r = 0; r < 5; r++) for (let c = 0; c < 12; c++) caps.push(key(c, r, r === 0 && c === 0 ? "x" : c === 0 || c === 11 || r === 4 ? "m" : "a"));
    caps = caps.filter((c) => !(c.y === 4 && c.x >= 5 && c.x <= 6)); caps.push(key(5, 4, "s", 2));
  }
  if (form === "typewriter") {
    const out = [];
    for (let r = 0; r < 4; r++) { const n = [12, 11, 11, 10][r], x0 = [0, 0.5, 0.75, 1.25][r]; for (let c = 0; c < n; c++) out.push(key(x0 + c, r, r === 3 && (c === 0 || c === n - 1) ? "m" : r === 2 && c === n - 1 ? "x" : "a")); }
    out.push(key(2.5, 4, "s", 7.5)); caps = out;
  }
  const y0 = Math.min(...caps.map((c) => c.y)), x0 = Math.min(...caps.map((c) => c.x));
  for (const c of caps) { c.x -= x0; c.y -= y0; }
  if (knob) { knob[0] -= x0; knob[1] -= y0; }
  if (halves) { halves.left -= x0; halves.right -= x0; }
  const ys = [...new Set(caps.map((c) => Math.round(c.y * 100) / 100))].sort((a, b) => a - b);
  for (const c of caps) c.r = ys.indexOf(Math.round(c.y * 100) / 100);
  const W = Math.max(...caps.map((c) => c.x + c.w), knob ? knob[0] + 0.7 : 0), H = Math.max(...caps.map((c) => c.y + c.h));
  return { caps, W, H, knob, halves, rows: ys.length };
}

/* ---- the keyboard itself -------------------------------------------------------------------------------------- */
const CAP_H = { low: [0.016, 0.016, 0.016, 0.016, 0.016, 0.016], sculpted: [0.03, 0.028, 0.025, 0.023, 0.026, 0.03], round: [0.034, 0.034, 0.034, 0.034, 0.034, 0.034] };
export const CAP_SIDE = { low: { h: 0.016, ins: 0 }, sculpted: { h: 0.026, ins: 0.0045 }, round: { h: 0.034, ins: 0.01 } };
const KM = { a: "a", m: "m", x: "x", s: "s" };

/* Where the keyboard's footprint falls: { w, d } in floor squares. */
export function sizeOf(def) {
  const form = def.form, F = capsFor(form), u = form === "typewriter" ? 0.062 : U, bf = form === "typewriter" ? 0.05 : BZ;
  const w = F.W * u + 2 * bf + (form === "split" ? 0 : 0), d = F.H * u + bf + bf * 1.4 + (form === "typewriter" ? 0.26 : 0);
  return { w, d, u, bf, F };
}
/* The keyboard, built at the origin: x 0..w, y 0..d, z 0 at the desk (or mat) top. */
export function buildKeyboard(def, o = {}) {
  const level = o.level ?? 1, prof = def.profile || "low", form = def.form, { w, d, u, bf, F } = sizeOf(def), items = [];
  const cm = def.case && def.case.material, isAcr = cm === "acrylic", isWood = cm === "walnut", tw = form === "typewriter";
  const hb = tw ? 0.13 : 0.05, hf = tw ? 0.06 : 0.028, back = tw ? 0.26 : 0;       // the typewriter has a deck for its carriage behind the keys
  const ky0 = back + bf, kx0 = bf;                                                     // the key block's top left
  const zAt = (y) => hb + (hf - hb) * (y / d);
  const caseMat = isWood ? T("case") : isAcr ? tonesGlass() : T("case");
  const grain = isWood && level >= 1 ? Array.from({ length: 6 }, (_, i) => { const y = d * (0.12 + i * 0.15); return [[w * 0.06 + i * 0.01, y, zAt(y)], [w * (0.5 + 0.09 * i % 0.4), y, zAt(y)]]; }) : null;
  /* the case (one, or two halves for the split) */
  const spans = form === "split" ? [[0, kx0 + F.halves.left * u + bf], [kx0 + F.halves.right * u - bf, w]] : [[0, w]];
  for (const [a, b] of spans) {
    if (isAcr) items.push(...acrylicCase(a, 0, b, d, hb, hf, back));
    else {
      const ex = [];
      if (isWood && level >= 2) ex.push(...dovetails(a, 0, b, d, hb, hf));
      ex.push(...edgeLight(a, 0, b, d, hf));
      items.push(wedge(a, 0, b, d, hb, hf, caseMat, { lines: grain ? grain.map(([p, q]) => [[Math.max(a + 0.02, p[0]), p[1], p[2]], [Math.min(b - 0.02, q[0]), q[1], q[2]]]) : null, lineMat: isWood ? FL("grain") : null, extra: ex }));
      items.push(plate(a + bf * 0.6, ky0 - bf * 0.55, b - bf * 0.6, d - bf * 0.55, zAt));
    }
  }
  if (isAcr) for (const [a, b] of spans) items.push(plate(a + 0.012, ky0 - bf * 0.55, b - 0.012, d - 0.012, zAt, true));
  /* the typewriter's carriage deck and bell */
  if (tw) items.push(...typewriterTop(def, o, w, d, hb, back, bf));
  /* the keys */
  const capH = CAP_H[prof], side = CAP_SIDE[prof];
  const zb = (yc) => zAt(yc) + 0.002;
  const kx = (x) => kx0 + x * u;
  const ky = (y) => ky0 + y * u;
  const mats = { a: T("a"), m: T("m"), x: T("x"), s: T("s") };
  const capLeaf = (c, x0, x1, ys, lns) => {
    const yc = ky(c.y + c.h / 2), y0 = ky(c.y) + MG, y1 = ky(c.y + c.h) - MG, h = capH[Math.min(c.r, 5)] * (tw ? 1.1 : 1), mat = mats[KM[c.k]];
    const x0a = x0 + MG, x1a = x1 - MG, pressed = o.enterDown && c.k === "x" && tw;
    const zz = zb(yc) - (pressed ? 0.008 : 0);
    if (tw && level >= 2 && c.h === 1 && c.w === 1) {
      const cx = (x0a + x1a) / 2, cy = (y0 + y1) / 2;
      return [cyl(cx, cy, zz, 0.0225, 0.012, T("ring")), cyl(cx, cy, zz + 0.012, 0.0165, h, mat)];
    }
    if (prof === "round" && !tw && c.w === 1 && c.h === 1 && level >= 2) return [cyl((x0a + x1a) / 2, (y0 + y1) / 2, zz, 0.0205, h, mat)];
    return [frust(x0a, y0, x1a, y1, zz, tw ? 0.034 : h, level >= 2 ? side.ins : 0, mat, lns ? { lines: lns, lineMat: flatv("var(--kb-plate)") } : {})];
  };
  const capsOut = [];
  if (level >= 2) {
    for (const c of F.caps) capsOut.push(...capLeaf(c, kx(c.x), kx(c.x + c.w)));
    if (F.knob) capsOut.push(...knobSolids(kx(F.knob[0]), ky(F.knob[1]) + u * 0.5, zb(ky(F.knob[1]))));
  } else {
    /* runs: neighbors of one kind (touching) in a row join into one bar; at level 0 two rows share a band */
    const byRow = new Map(); for (const c of F.caps) { if (!byRow.has(c.r)) byRow.set(c.r, []); byRow.get(c.r).push(c); }
    const rowsK = [...byRow.keys()].sort((a, b) => a - b), bands = level === 0 ? [] : null;
    if (level === 0) { for (let i = 0; i < rowsK.length;) { const n = rowsK[i] === 0 && F.rows > 5 ? 1 : 2; bands.push(rowsK.slice(i, i + n)); i += n; } }
    const groups = level === 0 ? bands : rowsK.map((r) => [r]);
    for (const g of groups) {
      const lead = byRow.get(g[0]).sort((a, b) => a.x - b.x), yA = Math.min(...g.map((r) => Math.min(...byRow.get(r).map((c) => c.y)))), yB = Math.max(...g.map((r) => Math.max(...byRow.get(r).map((c) => c.y + c.h))));
      const runs = []; for (const c of lead) { const l = runs[runs.length - 1]; if (l && l.k === c.k && c.x - (l.x + l.w) < 0.2) l.w = c.x + c.w - l.x; else runs.push({ x: c.x, w: c.w, k: c.k, y: yA, h: yB - yA, r: c.r }); }
      for (const rn of runs) {
        const x0 = kx(rn.x), x1 = kx(rn.x + rn.w), c = { ...rn, y: yA, h: yB - yA };
        const keysN = level === 1 && rn.k === "a" ? Math.round(rn.w) : 0, lns = keysN > 1 ? Array.from({ length: keysN - 1 }, (_, i) => { const xx = kx(rn.x + i + 1), yy0 = ky(yA) + 0.004, yy1 = ky(yB) - 0.004; return [[xx, yy0, zb(ky(yA)) + capH[Math.min(c.r, 5)]], [xx, yy1, zb(ky(yB)) + capH[Math.min(c.r, 5)]]]; }) : null;
        capsOut.push(...capLeaf(c, x0, x1, null, lns));
      }
    }
    if (F.knob) capsOut.push(...knobSolids(kx(F.knob[0]), ky(F.knob[1]) + u * 0.5, zb(ky(F.knob[1]))));
  }
  items.push(...capsOut);
  if (def.artisan && level >= 1) { const esc = F.caps.find((c) => c.k === "x") || F.caps[0]; items.push(...artisanKey(def.artisan.shape, kx(esc.x + 0.5), ky(esc.y + 0.5), zb(ky(esc.y)) + capH[0], level)); }
  const g = group(items, { id: `kb-${form}` }); g.shadow = true; g.spot = "keyboard";
  g.kb = { w, d, u, bf, ky0, kx0, zAt, hb, hf, back };
  return g;
}
const tonesGlass = () => ["var(--vb-glass-hi)", "var(--vb-glass)", "var(--vb-glass-lo)"];
const plate = (x0, y0, x1, y1, zAt, acr = false) => {
  const ny = (zAt(y0) - zAt(y1)) / (y1 - y0), dz = acr ? -0.012 : 0.0015;
  return leafOf([{ pts: [[x0, y0, zAt(y0) + dz], [x1, y0, zAt(y0) + dz], [x1, y1, zAt(y1) + dz], [x0, y1, zAt(y1) + dz]], n: unit([0, ny, 1]), mat: [`var(--kb-plate)`, `var(--kb-plate)`, `var(--kb-plate)`] }]);
};
/* the edge light on the case's front and right faces, a thin strip low on the wall */
function edgeLight(x0, y0, x1, y1, hf) {
  const g = (pts, n) => ({ pts, n, mat: flatv("var(--kb-edge)"), glow: true });
  return [g([[x0 + 0.01, y1 + 0.0015, 0.004], [x1 - 0.01, y1 + 0.0015, 0.004], [x1 - 0.01, y1 + 0.0015, 0.011], [x0 + 0.01, y1 + 0.0015, 0.011]], [0, 1, 0]),
    g([[x1 + 0.0015, y0 + 0.01, 0.004], [x1 + 0.0015, y1 - 0.01, 0.004], [x1 + 0.0015, y1 - 0.01, 0.011], [x1 + 0.0015, y0 + 0.01, 0.011]], [1, 0, 0]),
    g([[x0 - 0.0015, y0 + 0.01, 0.004], [x0 - 0.0015, y1 - 0.01, 0.004], [x0 - 0.0015, y1 - 0.01, 0.011], [x0 - 0.0015, y0 + 0.01, 0.011]], [-1, 0, 0])];
}
/* walnut's dovetails: end grain tails on the corners of the front and sides */
function dovetails(x0, y0, x1, y1, hb, hf) {
  const out = [], mat = T("end"), tail = 0.032;
  const hAt = (y) => hb + (hf - hb) * (y / y1);
  for (const [xx, nx] of [[x0, -1], [x1, 1]]) {
    for (let i = 0; i < 3; i++) { const z0 = 0.004 + i * 0.0125, z1 = z0 + 0.0075, yy = y1 - 0.002; if (z1 > hf - 0.002) continue;
      out.push({ pts: [[xx + nx * 0.0012 + (nx < 0 ? 0 : -tail), yy + 0.0012, z0], [xx + nx * 0.0012 + (nx < 0 ? tail : 0), yy + 0.0012, z0], [xx + nx * 0.0012 + (nx < 0 ? tail : 0), yy + 0.0012, z1], [xx + nx * 0.0012 + (nx < 0 ? 0 : -tail), yy + 0.0012, z1]], n: [0, 1, 0], mat }); }
    for (let i = 0; i < 3; i++) { const z0 = 0.004 + i * 0.0125, z1 = z0 + 0.0075; if (z1 > hf - 0.002) continue;
      out.push({ pts: [[xx + nx * 0.0012, y1 - tail, z0], [xx + nx * 0.0012, y1 - 0.002, z0], [xx + nx * 0.0012, y1 - 0.002, z1], [xx + nx * 0.0012, y1 - tail, z1]], n: [nx, 0, 0], mat }); }
  }
  void hAt;
  return out;
}
/* clear acrylic: a clear base, four clear walls, the plate and the board seen through them */
function acrylicCase(x0, y0, x1, y1, hb, hf, back) {
  const t = 0.014, g = tonesGlass(), out = [];
  out.push(box(x0 + t, y0 + t, 0.002, x1 - x0 - 2 * t, y1 - y0 - 2 * t, 0.008, "pine"));            // the board, green
  out.push(wedge(x0, y0, x0 + t, y1, hb, hf, g), wedge(x1 - t, y0, x1, y1, hb, hf, g));
  out.push(wedge(x0 + t, y0, x1 - t, y0 + t, hb, hb, g));
  const fr = wedge(x0 + t, y1 - t, x1 - t, y1, hf, hf, g, { extra: edgeLight(x0, y0, x1, y1, hf) });
  out.push(fr);
  void back;
  return out;
}
function knobSolids(cx, cy, z) {
  return [cyl(cx, cy, z, 0.026, 0.012, T("ring")), cyl(cx, cy, z + 0.012, 0.02, 0.022, T("knob")), box(cx - 0.0025, cy - 0.016, z + 0.034, 0.005, 0.012, 0.002, "iron")];
}
/* ---- the artisan key: a taller piece on Escape ---- */
function artisanKey(shape, cx, cy, z, level) {
  const out = [];
  if (shape === "gorilla") {
    out.push(revolve(cx, cy, z, [[0, 0.032], [0.01, 0.03], [0.019, 0.022], [0.022, 0.01], [0.021, 0]], T("art"), { n: 8 }));
    out.push(box(cx - 0.012, cy + 0.006, z + 0.016, 0.024, 0.012, 0.009, "cream"));          // the face's paper
    out.push(box(cx - 0.008, cy + 0.0125, z + 0.021, 0.005, 0.003, 0.004, "iron"), box(cx + 0.003, cy + 0.0125, z + 0.021, 0.005, 0.003, 0.004, "iron"));
  } else if (shape === "banana") {
    const seg = (x, y, a, mat) => rotZ(box(x - 0.012, y - 0.0065, z, 0.024, 0.013, 0.013, mat), a, x, y);
    out.push(seg(cx - 0.012, cy + 0.006, -0.55, T("art")), seg(cx + 0.002, cy + 0.0, 0, T("art")), seg(cx + 0.015, cy - 0.006, 0.55, T("art")));
    out.push(box(cx + 0.02, cy - 0.021, z, 0.008, 0.008, 0.013, "woodDark"));
  } else if (shape === "coin") {
    out.push(cyl(cx, cy, z, 0.024, 0.01, "brass"), cyl(cx, cy, z + 0.01, 0.018, 0.004, "gold"), box(cx - 0.004, cy - 0.009, z + 0.014, 0.008, 0.018, 0.002, "brass"));
  } else {
    const L = (s) => [[cx - 0.021 * s, cy + 0.02 * s], [cx + 0.021 * s, cy - 0.02 * s]];
    const pts = [[cx - 0.021, cy + 0.02], [cx - 0.01, cy + 0.003], [cx + 0.006, cy - 0.014], [cx + 0.022, cy - 0.02], [cx + 0.016, cy - 0.003], [cx + 0.0, cy + 0.012], [cx - 0.012, cy + 0.02]];
    void L;
    out.push(leafOf([{ pts: pts.map(([x, y]) => [x, y, z + 0.012]), n: [0, 0, 1], mat: T("art") }, ...pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return { pts: [[p[0], p[1], z], [q[0], q[1], z], [q[0], q[1], z + 0.012], [p[0], p[1], z + 0.012]], n: unit([q[1] - p[1], p[0] - q[0], 0]), mat: T("art") }; })]));
    out.push(leafOf([{ pts: [[cx - 0.02, cy + 0.0195, z + 0.0125], [cx + 0.02, cy - 0.019, z + 0.0125], [cx + 0.02, cy - 0.016, z + 0.0125], [cx - 0.017, cy + 0.0195, z + 0.0125]], n: [0, 0, 1], mat: T("art2") }]));
  }
  void level;
  return out;
}
/* ---- the typewriter's top: deck, carriage and roller, paper, return lever, bell ---- */
function typewriterTop(def, o, w, d, hb, back, bf) {
  const out = [], c = o.carriage ?? 0, trav = Math.max(0, w - 0.26 - 0.1), cx0 = 0.08 + c * (trav - 0.04), cw = 0.42;
  out.push(box(0.03, 0.02, hb, w - 0.06, back - 0.02, 0.05, T("case")));                    // the typebasket
  out.push(box(0.05, 0.03, hb + 0.05, w - 0.1, 0.05, 0.016, T("ring")));                    // the carriage rail
  const yR = 0.09, zR = hb + 0.092;
  out.push(prismX(oct(yR, zR, 0.03), cx0, cx0 + cw, FL("a")), prismX(oct(yR, zR, 0.034, 8), cx0 - 0.008, cx0, T("ring")), prismX(oct(yR, zR, 0.034, 8), cx0 + cw, cx0 + cw + 0.008, T("ring")));
  out.push(box(cx0 + 0.07, yR - 0.012, zR + 0.03, cw - 0.14, 0.006, 0.12, "cream"));      // the sheet, its typed lines
  const sheet = out[out.length - 1]; sheet.polys.filter((p) => p.n[1] === 1).forEach((p) => { p.lines = [0.03, 0.055, 0.08].map((z) => [[cx0 + 0.09, yR - 0.0055, zR + 0.03 + z + 0.015], [cx0 + cw - 0.09 - (z > 0.05 ? 0.06 : 0), yR - 0.0055, zR + 0.03 + z + 0.015]]); p.lineMat = flatv("var(--vb-iron-lo)"); p.lineRank = "fine"; });
  const lev = o.lever ?? 0; // 0 at rest, 1 swung out
  out.push(box(cx0 - 0.034, yR + 0.015 + lev * 0.04, zR + 0.024, 0.006, 0.07 + lev * 0.0, 0.006, "steel"), cyl(cx0 - 0.031, yR + 0.015 + 0.07 + lev * 0.04, zR + 0.02, 0.011, 0.014, "red"));
  if (o.bell) { out.push(...bellSolids(w - 0.09, 0.16, hb + 0.05 + 0.016, !!o.ring)); }
  else out.push(...bellSolids(w - 0.09, 0.16, hb + 0.05 + 0.016, false));
  void def; void bf; void d;
  return out;
}
function bellSolids(cx, cy, z, ring) {
  const out = [cyl(cx, cy, z, 0.006, 0.014, "iron"), revolve(cx, cy, z + 0.014, [[0, 0.026], [0.006, 0.024], [0.017, 0.017], [0.024, 0.008], [0.026, 0]], "brass", { n: 8 })];
  if (ring) { out.push(box(cx + 0.03, cy - 0.006, z + 0.03, 0.014, 0.004, 0.004, "marigold"), box(cx + 0.026, cy - 0.006, z + 0.042, 0.012, 0.004, 0.004, "marigold"), box(cx - 0.044, cy - 0.006, z + 0.03, 0.014, 0.004, 0.004, "marigold"), box(cx - 0.038, cy - 0.006, z + 0.042, 0.012, 0.004, 0.004, "marigold")); }
  return out;
}

/* ---- the desk kit: the board, and what goes with it, on the desk ------------------------------------------------- */
export const DESK_W = 2.4, DESK_D = 1.2, KB_CX = 1.2, KB_FRONT = 1.0;

/* cable segments from the board's back to the desk's back edge, and over it */
function cableSolids(def, x0, y0, z, w, o = {}) {
  const c = def.cable, out = [], cw = 0.014, xc = x0 + w / 2, jog = o.jog ?? 0.1, xa = xc, xb = xc + jog, yBend = o.jog ? y0 - 0.035 : Math.max(0.22, y0 - 0.14);
  const seg = (xs, ys, xe, ye, zz) => { const bx = Math.min(xs, xe) - cw / 2, by = Math.min(ys, ye) - (xs === xe ? 0 : cw / 2); return box(bx, by, zz, Math.abs(xe - xs) + cw, Math.abs(ye - ys) + (xs === xe ? 0 : cw), cw, T("cable")); };
  out.push(box(xc - 0.016, y0 - 0.012, z + 0.006, 0.032, 0.014, 0.014, "steel"));                // the plug
  out.push(seg(xa, y0 - 0.012, xa, yBend, z), seg(xa, yBend, xb, yBend, z), seg(xb, yBend, xb, 0.004, z));
  out.push(box(xb - cw / 2, -0.012, z - 0.17, cw, cw, 0.17 + cw, T("cable")), box(xb - cw / 2, -0.012, z, cw, 0.018, cw, T("cable")));  // over the back edge
  if (c.coil) {
    for (let y = y0 - 0.03; y > yBend + 0.004; y -= 0.02) out.push(box(xa - 0.011, y - 0.004, z - 0.003, 0.022, 0.008, 0.02, T("cable")));
    for (let x = xa + 0.02; x < xb - 0.004; x += 0.02) out.push(box(x - 0.004, yBend - 0.011, z - 0.003, 0.008, 0.022, 0.02, T("cable")));
    for (let y = yBend - 0.02; y > 0.03; y -= 0.02) out.push(box(xb - 0.011, y - 0.004, z - 0.003, 0.022, 0.008, 0.02, T("cable")));
  }
  for (const s of out) s.id = `cable-${s.id}`;
  return out;
}
function restSolid(def, x, y, z, w) {
  const k = def.rest.kind, d = 0.085, h = k === "walnut" ? 0.034 : 0.028, mat = T("rest");
  const top = [x + 0.012, y + 0.012, x + w - 0.012, y + d - 0.012];
  const lines = k === "walnut" ? [0.3, 0.5, 0.7].map((f, i) => [[x + w * (0.06 + i * 0.04), y + d * f, z + h], [x + w * (0.6 + i * 0.1), y + d * f, z + h]]) : k === "leather" ? [[[top[0] + 0.01, top[1] + 0.01, z + h], [top[2] - 0.01, top[1] + 0.01, z + h], [top[2] - 0.01, top[3] - 0.01, z + h], [top[0] + 0.01, top[3] - 0.01, z + h], [top[0] + 0.01, top[1] + 0.01, z + h]]] : null;
  const s = frust(x, y, x + w, y + d, z, h, 0.008, mat, { lines, lineMat: k === "walnut" ? FL("rest-grain") : FL("rest-stitch") });
  if (lines && k === "leather") s.polys[0].lineRank = "inner";
  s.shadow = true; s.id = "rest"; return s;
}
function matSolid(def, x, y, w, d) {
  const k = def.mat.kind, h = 0.008, z = DESK_SURFACE, items = [box(x, y, z, w, d, h, T("mat"))];
  if (k === "check") {
    const cols = 8, rows = 4, cw = w / cols, rd = d / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if ((r + c) % 2 === 0) items[0].polys[0] && items.push(leafOf([{ pts: [[x + c * cw, y + r * rd, z + h + 0.0004], [x + (c + 1) * cw, y + r * rd, z + h + 0.0004], [x + (c + 1) * cw, y + (r + 1) * rd, z + h + 0.0004], [x + c * cw, y + (r + 1) * rd, z + h + 0.0004]], n: [0, 0, 1], mat: T("mat2") }]));
  }
  const g = group(items, { id: "mat" }); g.shadow = true; return g;
}
/* the underglow pool on what the board stands on: up to three soft blobs, one color each */
function poolSolids(w, d, z, scale = 1, alpha = null) {
  const cols = [0, 1, 2], out = [], pad = 0.1 * scale, cx = w / 2, cy = d / 2;
  const blob = (x0, y0, x1, y1, v, e = 0.05) => leafOf([{ pts: [[x0 + e, y0, z], [x1 - e, y0, z], [x1, y0 + e, z], [x1, y1 - e, z], [x1 - e, y1, z], [x0 + e, y1, z], [x0, y1 - e, z], [x0, y0 + e, z]], n: [0, 0, 1], mat: flatv(`var(--kb-ug${v})`), glow: true }]);
  const k = scale, ww = w * (0.55 + 0.1 * k), dd = d + 2 * pad;
  out.push(blob(cx - w / 2 - pad, -pad, cx + w / 2 + pad, d + pad, 0, 0.07 * k));              // the wide, faint pool
  out.push(blob(cx - w * 0.5 - pad * 0.4, -pad * 0.6, cx + 0.05 * w, d + pad * 0.9, 1, 0.05 * k));
  out.push(blob(cx - 0.1 * w, -pad * 0.5, cx + w * 0.5 + pad * 0.4, d + pad * 0.6, 2, 0.05 * k));
  void ww; void dd; void cols; void alpha;
  for (const s of out) s.id = "pool-" + s.id;
  return out;
}

/* A keyboard with its extras on the desk: min corner of the keyboard at (x, y), z = what it stands on. Returns
   the solids in world coordinates. def: { form, case, keycaps, profile, artisan, cable, rest, mat, lights, ...}. */
export function deskKit(def, o = {}) {
  const kb = buildKeyboard(def, o), { w, d } = kb.kb, x = o.x ?? KB_CX - w / 2, y = o.y ?? KB_FRONT - d;
  const matH = def.mat ? 0.008 : 0, z = DESK_SURFACE + matH, solids = [];
  if (def.mat) { const my = y - 0.08, my1 = Math.min(DESK_D - 0.01, y + d + 0.1 + (def.rest ? 0.1 : 0.02)); solids.push(matSolid(def, x - 0.09, my, w + 0.18, my1 - my)); }
  const hasLights = (def.lights && (def.lights.under || def.lights.edge));
  if (hasLights) for (const p of poolSolids(w, d, z + 0.002, def.lights.scale ?? 1)) solids.push(move(p, x, y, 0));
  solids.push(move(kb, x, y, z));
  if (def.rest) solids.push(restSolid(def, x + w * 0.12, y + d + 0.012, z, w * 0.76));
  if (def.cable) solids.push(...cableSolids(def, x, y, z, w, o));
  return solids;
}

/* ---- the desk scene: the redrawn desk with the computer beside the board -------------------------------------- */
import { HERO } from "./hero.mjs";
import { DESK_THINGS } from "./desk-things.mjs";
import { place, P, SEAT_TOP, COS } from "./kit.mjs";
import { gorillaSvg, K_MARK, SEAT_DZ, DESK_RAISE } from "./scene/inside.mjs";
import { deskPose, keyContact } from "./scene/figures.mjs";
import { unrot } from "./kit.mjs";

/* the desk: the lamp (lit at night), the computer to the right (its own little keyboard in front of it), and
   o.radio the room's radio between them. The board stands at the front, in the middle. */
export function deskSolids(def, o = {}) {
  const night = o.mode === "dark", view = o.view ?? 0, solids = [];
  const desk = HERO.desk.build({ keyboard: false, book: false, thing: false, lit: night });
  solids.push(place(desk, 0, DESK_W, DESK_D, 0, 0));
  /* the computer stands at the back, centered behind the board, its screen toward the chair; its own little keyboard
     is left off (the board is the keyboard). The typewriter needs no computer, so it stands alone, centered. */
  const withComp = o.computer !== false && def.form !== "typewriter";
  if (withComp) {
    const c = HERO.desktop.build({ screen: night ? "lit" : "idle", view });
    c.items = c.items.filter((it) => !(it.polys && it.polys.some((p) => p.mat === "cloth" && p.lines)));
    const cm = group(c.items, { id: "desktop" }); cm.shadow = [0.04, 0.04, 0.8, 0.62];
    solids.push(move(cm, KB_CX - 0.4, -0.04, DESK_SURFACE));
  }
  if (o.radio) solids.push(DESK_THINGS.radio.draw(1.78, 0.08, 0, { z: DESK_SURFACE, view, W: DESK_W, D: DESK_D }));
  solids.push(...deskKit(def, { level: o.level ?? 1, jog: withComp ? 0.46 : undefined, ...(def.build || {}) }));
  return solids;
}
export function level(S) { return S < 48 ? 0 : S < 80 ? 1 : 2; }
export function deskScene(def, o = {}) {
  const view = o.view ?? 0, S = o.S ?? 44, lv = o.level ?? level(S), W = DESK_W, D = DESK_D;
  const solids = deskSolids(def, { ...o, level: lv, view });
  let sprite = null, behind = false;
  if (o.gorilla) {
    // the fingertips meet the board's top; the stool stands under the hip, on the floor
    const { w, d } = sizeOf(def), kx = KB_CX, ky = KB_FRONT - d / 2, zTop = DESK_SURFACE + (def.mat ? 0.008 : 0) + 0.05;
    const K = P(kx, ky, zTop, view, S, { W, D, ox: 0, oy: 0 }), pose = deskPose(SEAT_DZ, DESK_RAISE), c = keyContact(pose), f = S / K_MARK, hip = pose.hip;
    const sx = K[0] - f * (c[0] - hip[0]), sy = K[1] - f * (c[1] - hip[1]);
    const du = sx / (COS * S), sv = (2 * (sy + SEAT_TOP * S)) / S, rx = (sv + du) / 2, ry = (sv - du) / 2, [wx, wy] = unrot(rx, ry, view, W, D);
    solids.push(cyl(wx, wy, SEAT_TOP - 0.05, 0.17, 0.05, "wood"), cyl(wx, wy, 0.02, 0.03, SEAT_TOP - 0.07, "woodDark"), cyl(wx, wy, 0, 0.15, 0.02, "woodDark"));
    behind = view === 1 || view === 2;
    sprite = gorillaSvg(deskPose(SEAT_DZ, DESK_RAISE), "focused", sx, sy, f, hip, view === 2, "gorilla", false);
    sprite = `<g style="--sx-mark-ink:var(--q-ink);--sx-mark-paper:var(--q-paper);--sx-band:#C8372D">${sprite}</g>`;
    o = { ...o, spriteAt: [sx, sy, f] };
  }
  const r = deskRender({ W, D, floor: [], ground: [], solids }, { view, S }, { sw: o.sw ?? (S < 60 ? 1 : 1.4) });
  if (sprite) {
    const m = /viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/.exec(r.svg), [vx, vy, vw, vh] = m.slice(1).map(Number), [sx, sy, f] = o.spriteAt;
    const x0 = Math.min(vx, sx - 150 * f), y0 = Math.min(vy, sy - 400 * f), x1 = Math.max(vx + vw, sx + 190 * f), y1 = Math.max(vy + vh, sy + 60 * f);
    let svg = r.svg.replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0).toFixed(1)}" width="${Math.round(x1 - x0)}" height="${Math.round(y1 - y0)}"`);
    svg = behind ? svg.replace(/(<svg[^>]*>)/, `$1${sprite}`) : svg.replace(/<\/svg>$/, `${sprite}</svg>`);
    return { ...r, svg, bytes: Buffer.byteLength(svg), solids };
  }
  return { ...r, solids };
}

/* A card: the board on a short length of desk top, for the parts grid and the close views. */
export function cardScene(def, o = {}) {
  const view = o.view ?? 0, S = o.S ?? 120, lv = o.level ?? level(S), { w, d } = sizeOf(def);
  const back = def.cable ? 0.42 : 0.1, mx = 0.22, SW = w + 2 * mx, SD = back + d + 0.12 + (def.rest ? 0.1 : 0) + (def.mat ? 0.1 : 0);
  const slab = box(0, 0, DESK_TOP - 0.1, SW, SD, 0.1, "wood");
  const kit = deskKit(def, { x: mx, y: back + (def.mat ? 0.1 : 0), level: lv, ...(def.build || {}) });
  const solids = [slab, ...kit, ...(o.extra ? o.extra(SW, SD) : [])];
  const r = deskRender({ W: SW, D: SD, floor: [], ground: [], solids }, { view, S }, { sw: o.sw ?? (S < 60 ? 1 : 1.4) });
  return { ...r, solids, SW, SD };
}

/* A profile seen from the side: a column of five rows (the keys' own heights and taper, row by row) on the case's
   slope. 1 floor square = K px. Colors are the keyboard's variables. */
export function profileSide(prof, K = 520) {
  const hts = CAP_H[prof], sd = CAP_SIDE[prof], n = 5, pitch = U * K, pad = 14, w = n * pitch + 2 * pad, hb = 0.05 * K, hf = 0.028 * K, base = 70 + hb;
  const zAt = (i) => hb + (hf - hb) * ((i + 0.5) / n); // height of the case's top under row i
  const sy = (z) => (base - z).toFixed(1), out = [];
  out.push(`<path d="M${pad - 8},${sy(0)}H${(w - pad + 8).toFixed(1)}V${sy(hf)}L${pad - 8},${sy(hb)}Z" fill="var(--kb-case)" stroke="var(--vb-line)" stroke-width="1.2"/>`);
  for (let i = 0; i < n; i++) {
    const x0 = pad + i * pitch + MG * K, x1 = pad + (i + 1) * pitch - MG * K, zb = zAt(i) + 0.002 * K / K, z0 = (zAt(i) / K + 0.002) * K, h = hts[i] * K, ins = sd.ins * K;
    const round = prof === "round" ? `M${x0},${sy(z0 / K * K)}` : "";
    void round;
    const d = prof === "round" ? `M${x0.toFixed(1)},${sy(z0)}L${(x0 + ins).toFixed(1)},${sy(z0 + h * 0.8)}Q${((x0 + x1) / 2).toFixed(1)},${sy(z0 + h * 1.15)} ${(x1 - ins).toFixed(1)},${sy(z0 + h * 0.8)}L${x1.toFixed(1)},${sy(z0)}Z`
      : `M${x0.toFixed(1)},${sy(z0)}L${(x0 + ins).toFixed(1)},${sy(z0 + h)}H${(x1 - ins).toFixed(1)}L${x1.toFixed(1)},${sy(z0)}Z`;
    out.push(`<path d="${d}" fill="var(--kb-a)" stroke="var(--vb-line)" stroke-width="1.2" stroke-linejoin="round"/>`);
    void zb;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(0)} 100" width="${w.toFixed(0)}" height="100">${out.join("")}</svg>`;
}
