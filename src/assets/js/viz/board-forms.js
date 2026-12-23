/* Where every key of a whole keyboard goes (release of December 2026,
   "Each board draws its own form"; plans/keyboards.md, "Form").

   The Shop sells keyboards in seven forms: 60 percent, 75 percent,
   tenkeyless, full size, split, ortholinear and typewriter. This is the one
   table of their keys. The keyboard under the typing text, the key map in
   Stats, the workbench and the public page draw from it (viz/
   live-keyboard.js, stats/viz-keyboard.js), and so do the pictures in the
   Shop (art/keyboards/kit.mjs capsFor), so a board is the same board
   wherever it shows.

   The main block is keyboardCaps(), the table layout emulation types from:
   every layout the site offers puts its characters on the same keys here as
   it does when a person types, with an ISO board's tall Enter and extra
   key. Each form adds what a real board of its kind has round that block:
   the bottom row, the function row, the navigation keys, the arrows and the
   number pad. The number pad's own layout ("numpad") has one drawing and no
   form.

   A cap is keyboardCaps()'s: { id, code, base, shift, x, y, w, h, finger,
   kind, label, right, notch }, in key widths from the block's top left. A
   key that types nothing here is kind "mod", with the browser's own code
   for it, so it goes down when a hand presses it. `sym` is a mark in place
   of a word (an arrow, the system key), `round` a typewriter's cap, and
   `accent` a key in the board's accent color. */

import { keyboardCaps } from "./keyboard-geometry.js";
import { isFreeId, isKnown, lineOf, readPlaces, bounds, corners, writePlaces, UNIT } from "./free-board.js";

export const BOARD_FORMS = ["60", "75", "tkl", "full", "split", "ortho", "typewriter"];
/* The shape of the typing keys alone, for a narrow screen, and the shape the
   main block of each form is laid out in. */
export const FORM_SHAPE = { split: "split", ortho: "matrix" };
export const shapeOfForm = (form) => FORM_SHAPE[form] || "staggered";
/* A form is one of the seven, or a person's own board whose places are known
   (viz/free-board.js). */
export const isForm = (form) => BOARD_FORMS.includes(form) || (isFreeId(form) && isKnown(form));

/* What stands on a key of a free board that types no letter: its name, its
   mark, and its code, as the seven forms have it. */
let KEYS = null;
export const keyName = (c, n = 0) => `${c.kind === "char" ? c.code : c.kind === "space" ? "_space" : c.code || c.id}${n ? `.${n + 1}` : ""}`;
export function plainKeys() {
  if (KEYS) return KEYS;
  KEYS = new Map();
  for (const f of ["full", "75", "ortho", "split"]) for (const c of boardCaps(f, "qwerty").caps) if (c.kind !== "char" && !KEYS.has(keyName(c))) KEYS.set(keyName(c), { id: c.id, code: c.code, base: c.base, shift: c.shift, finger: c.finger, kind: c.kind, label: c.label, ...(c.sym ? { sym: c.sym } : {}), ...(c.accent ? { accent: true } : {}), ...(c.pad ? { pad: true } : {}) });
  /* Keys to add, that a real keyboard may have to spare. */
  for (let i = 13; i <= 24; i++) KEYS.set(`F${i}`, { id: `_f${i}`, code: `F${i}`, base: "", shift: "", finger: "", kind: "mod", label: `f${i}` });
  return KEYS;
}
/* A form's keys as places, to begin a free board from (viz/free-board.js). */
export function placesOf(form, layoutId = "qwerty") {
  const n = {};
  return boardCaps(form, layoutId).caps.map((c) => { const k = keyName(c); n[k] = (n[k] || 0) + 1; const rot = c.rot || 0, cut = c.notch || 0;
    /* A tall Enter is cut to the width of its lower half, so it covers no key. */
    return { key: keyName(c, n[k] - 1), x: Math.round((c.x + (c.w + cut) / 2) * UNIT), y: Math.round((c.y + c.h / 2) * UNIT), w: Math.round((c.w - cut) * UNIT), h: Math.round(c.h * UNIT), r: rot }; });
}
function freeCaps(form, layoutId) {
  const places = readPlaces(lineOf(form)), b = bounds(places), lay = new Map(keyboardCaps(layoutId, { shape: "staggered", labels: "lower", keys: "numbers" }).caps.filter((c) => c.kind === "char").map((c) => [c.code, c])), plain = plainKeys(), mid = (b.x0 + b.x1) / 2, caps = [];
  for (const p of places) {
    const name = p.key.replace(/\.\d$/, ""), own = lay.get(name), k = own || plain.get(name);
    /* A key this layout has no letter for stands there blank. */
    const it = k ? { id: k.id, code: k.code, base: k.base, shift: k.shift, finger: k.finger, kind: k.kind, label: k.kind === "space" ? "" : k.label, ...(k.sym ? { sym: k.sym } : {}), ...(k.accent ? { accent: true } : {}), ...(k.pad ? { pad: true } : {}) } : { id: `_${name}`, code: name, base: "", shift: "", finger: "", kind: "mod", label: "" };
    const x = p.x / UNIT - b.x0, y = p.y / UNIT - b.y0, w = p.w / UNIT, h = p.h / UNIT;
    /* A key's drawing stops a gap short of its place on the right and below, so it is turned about the middle of what is drawn. */
    caps.push({ ...it, place: p.key, x: x - w / 2, y: y - h / 2, w, h, right: own ? own.right : x > mid - b.x0, ...(p.r ? { rot: p.r, px: x * 70 - 3, py: y * 62 - 3 } : {}) });
  }
  return { caps, width: b.x1 - b.x0, height: b.y1 - b.y0 };
}
/* What a saved line looks like for a form: for Start from. */
export const lineFrom = (form, layoutId) => writePlaces(placesOf(form, layoutId));

const CACHE = new Map();
/* `apart` stands a split board's halves far enough from each other for a case
   round each; the pictures in the Shop draw the two on one base. */
const APART = 0.9;
export function boardCaps(form, layoutId = "qwerty", { apart = true } = {}) {
  const key = `${isFreeId(form) ? lineOf(form) : form}|${layoutId}|${apart}`;
  if (CACHE.has(key)) return CACHE.get(key);
  if (isFreeId(form)) { const got = freeCaps(form, layoutId); if (CACHE.size > 60) CACHE.clear(); CACHE.set(key, got); return got; }
  const site = keyboardCaps(layoutId, { shape: shapeOfForm(form), labels: "lower", keys: "full" });
  const caps = [];
  for (const c of site.caps) {
    if (c.kind === "space") continue;
    caps.push({ ...c, ...(c.id === "_enter" ? { accent: true } : {}), ...(c.id === "_backspace" ? { label: "back" } : {}) });
  }
  const mod = (id, label, code, x, y, w = 1, h = 1, extra = {}) => caps.push({ id, code, base: "", shift: "", x, y, w, h, finger: "", kind: "mod", label, right: x >= site.width / 2, ...extra });
  const space = (x, w, finger = "R_thumb", right = true) => caps.push({ id: "_space", code: "Space", base: " ", shift: " ", x, y: 4, w, h: 1, finger, kind: "space", label: "", right });
  const arrow = (d, x, y) => mod(`_${d}`, "", `Arrow${d[0].toUpperCase()}${d.slice(1)}`, x, y, 1, 1, { sym: d });
  const ctrl = (x, w, side) => mod("_ctrl", "ctrl", `Control${side}`, x, 4, w);
  const alt = (x, w, side) => mod("_alt", "alt", `Alt${side}`, x, 4, w);
  const sys = (x, w) => mod("_sys", "", "MetaLeft", x, 4, w, 1, { sym: "diamond" });
  const fn = (x, w) => mod("_fn", "fn", "Fn", x, 4, w);
  const menu = (x, w) => mod("_menu", "menu", "ContextMenu", x, 4, w);
  const left = () => { ctrl(0, 1.25, "Left"); sys(1.25, 1.25); alt(2.5, 1.25, "Left"); };

  if (form === "split") {
    left(); space(3.75, 2.25, "L_thumb", false); space(7, 4);
    alt(11, 1.25, "Right"); fn(12.25, 1.25); menu(13.5, 1.25); ctrl(14.75, 1.25, "Right");
  } else if (form === "ortho") {
    ctrl(0, 1, "Left"); sys(1, 1); alt(2, 1, "Left"); fn(3, 1); mod("_lo", "lo", "", 4, 4); space(5, 4);
    mod("_hi", "hi", "", 9, 4); alt(10, 1, "Right"); arrow("left", 11, 4); arrow("down", 12, 4); arrow("right", 13, 4);
  } else if (form === "typewriter") {
    space(3, 8);
  } else {
    left(); space(3.75, 6.25);
    if (form === "75") { alt(10, 1, "Right"); fn(11, 1); ctrl(12, 1, "Right"); }
    else { alt(10, 1.25, "Right"); fn(11.25, 1.25); menu(12.5, 1.25); ctrl(13.75, 1.25, "Right"); }
  }
  const topRow = (y, x0, gap, step) => {
    mod("_esc", "esc", "Escape", 0, y, 1, 1, { accent: true });
    for (let i = 0; i < 12; i++) mod(`_f${i + 1}`, `f${i + 1}`, `F${i + 1}`, x0 + i * step + Math.floor(i / 4) * gap, y);
  };
  if (form === "75") {
    /* the right Shift shortens for the up arrow */
    const sr = caps.find((c) => c.id === "_shift-r");
    if (sr) sr.w = 14 - sr.x;
    arrow("up", 14, 3); arrow("left", 13, 4); arrow("down", 14, 4); arrow("right", 15, 4);
    [["_home", "home", "Home"], ["_pgup", "pgup", "PageUp"], ["_pgdn", "pgdn", "PageDown"], ["_end", "end", "End"]].forEach(([id, l, code], i) => mod(id, l, code, 15, i));
    topRow(-1.25, 1.25, 0.25, 1);
    mod("_prt", "prt", "PrintScreen", 14, -1.25); mod("_del", "del", "Delete", 15, -1.25);
  }
  if (form === "tkl" || form === "full") {
    topRow(-1.5, 2, 0.5, 1);
    [["_prt", "prt", "PrintScreen"], ["_scr", "scr", "ScrollLock"], ["_pse", "pse", "Pause"]].forEach(([id, l, code], i) => mod(id, l, code, 15.25 + i, -1.5));
    [[["_ins", "ins", "Insert"], ["_home", "home", "Home"], ["_pgup", "pgup", "PageUp"]], [["_del", "del", "Delete"], ["_end", "end", "End"], ["_pgdn", "pgdn", "PageDown"]]]
      .forEach((row, y) => row.forEach(([id, l, code], i) => mod(id, l, code, 15.25 + i, y)));
    arrow("up", 16.25, 3); arrow("left", 15.25, 4); arrow("down", 16.25, 4); arrow("right", 17.25, 4);
  }
  if (form === "full") {
    const pad = (x, y, l, code, w = 1, h = 1, extra = {}) => mod(`_np${l}`, l, code, 18.5 + x, y, w, h, { pad: true, ...extra });
    pad(0, 0, "num", "NumLock", 1, 1, { pad: false }); pad(1, 0, "/", "NumpadDivide"); pad(2, 0, "*", "NumpadMultiply"); pad(3, 0, "-", "NumpadSubtract");
    ["7", "8", "9"].forEach((l, i) => pad(i, 1, l, `Numpad${l}`)); pad(3, 1, "+", "NumpadAdd", 1, 2);
    ["4", "5", "6"].forEach((l, i) => pad(i, 2, l, `Numpad${l}`));
    ["1", "2", "3"].forEach((l, i) => pad(i, 3, l, `Numpad${l}`)); pad(3, 3, "enter", "NumpadEnter", 1, 2, { pad: false, accent: true });
    pad(0, 4, "0", "Numpad0", 2); pad(2, 4, ".", "NumpadDecimal");
  }
  if (form === "typewriter") for (const c of caps) c.round = true;
  /* A key in Escape's place, on a board with no Escape of its own. */
  if (!caps.some((c) => c.id === "_esc")) { const b = caps.find((c) => c.code === "Backquote"); if (b && form === "60") b.accent = true; }
  if (form === "split" && apart) for (const c of caps) if (c.right) c.x += APART;
  const y0 = Math.min(...caps.map((c) => c.y)), x0 = Math.min(...caps.map((c) => c.x));
  for (const c of caps) { c.x -= x0; c.y -= y0; }
  const out = { caps, width: Math.max(...caps.map((c) => c.x + c.w)), height: Math.max(...caps.map((c) => c.y + c.h)) };
  CACHE.set(key, out);
  return out;
}

/* THE CASE. A split board has two, one for each hand: `halves` are
   the runs of keys, in key widths, that a case is drawn round. */
export function casesOf(form, { caps, width, height }) {
  if (isFreeId(form)) return [{ x: 0, y: 0, w: width, h: height }];
  if (form !== "split") return [{ x: 0, y: 0, w: width, h: height }];
  const L = caps.filter((c) => !c.right), R = caps.filter((c) => c.right);
  const end = Math.max(...L.map((c) => c.x + c.w)), start = Math.min(...R.map((c) => c.x));
  return [{ x: 0, y: 0, w: end, h: height }, { x: start, y: 0, w: width - start, h: height }];
}

/* The case of a free board: a piece under each key, wide enough that they join
   into one, so it fits whatever a person makes. Each piece is a rectangle and
   its turn, in key widths. */
export const shellsOf = (form, { caps }) => (isFreeId(form) ? caps.map((c) => ({ x: c.x, y: c.y, w: c.w, h: c.h, rot: c.rot || 0, px: c.px, py: c.py })) : null);
export { corners };
