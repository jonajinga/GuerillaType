/* A person's keyboard, drawn from data (the owner, November 28, 2026: "a
   keyboard is defined by data, not code"). One definition (schema.json)
   draws the keyboard everywhere it shows: on the desk in Quarters, as the
   skin of the site's on-screen keyboard and of the Stats key map, in the
   profile showcase, slung on the back of the whole figure, on the wall
   rack, on the results card for a new personal best and on its Depot
   card. The body always keeps the G board.

   WHERE THE KEYS GO. The main block comes from the site's own geometry,
   src/assets/js/viz/keyboard-geometry.js keyboardCaps(): the same table
   the on-screen keyboard and layout emulation read, so every layout (its
   ids are the site's: qwerty, dvorak, colemak, colemak-dh, workman,
   azerty, qwertz) puts its characters on the same physical keys here as
   it does when the person types, ISO boards with their tall Enter and
   the extra key by the left Shift included. Each form adds what a real
   board of its kind has round that block: the bottom row of modifiers,
   the function row, the navigation keys, the arrows and the numpad.

   THE LEGENDS are the site's own type, Inter semibold, as outlines
   (glyphs.json, written by glyphs-build.mjs), wherever a letter is at
   least LEGEND_MIN px tall; below that a key carries a small mark where
   its letter would be, and on the smallest boards nothing.

   THE DETAIL LADDER, by a key's pitch u as shown:
     14 px and up   sculpted caps: skirt, top face, lit edge, legends
     6 to 14 px     two tones: the cap and its front wall
     3 to 6 px      flat caps on whole pixels, a pixel apart
     under 3 px     the case and its rows

   Every key sits inside the case with an even bezel round the block; a
   G-shaped case rounds its top right corner as the mark's G does, as far
   as the bezel allows without a key crossing it (check.mjs measures
   every key against the outline at every size it is shown). */

import { readFileSync } from "node:fs";
import { keyboardCaps } from "../../src/assets/js/viz/keyboard-geometry.js";
import { COLORWAYS, CASES, fixedTones, contrast, mix, theme } from "../tokens.mjs";
import { artisan as artisanShape } from "../parts/qwerty.mjs";

const GLYPHS = JSON.parse(readFileSync(new URL("./glyphs.json", import.meta.url), "utf8"));
export const r2 = (v) => Math.round(v * 100) / 100;
const r1 = (v) => Math.round(v * 10) / 10;

/* ---- layouts (the site's ids) ---- */
export const LAYOUTS = [
  ["qwerty", "QWERTY"], ["dvorak", "Dvorak"], ["colemak", "Colemak"], ["colemak-dh", "Colemak-DH"],
  ["workman", "Workman"], ["azerty", "AZERTY"], ["qwertz", "QWERTZ"], ["blank", "Blank"],
];
export const LAYOUT_NAME = Object.fromEntries(LAYOUTS);

/* ---- forms: each a Depot item by grade ---- */
export const FORMS = {
  60: { name: "60 percent", grade: "standard", note: "The keys you type with and no more: the board most people start with." },
  75: { name: "75 percent", grade: "rare", note: "Adds the function row, the arrows and a column of navigation keys, close together." },
  tkl: { name: "Tenkeyless", grade: "rare", note: "The full board without the numpad: function row, navigation cluster and arrows in their own places." },
  full: { name: "Full size with numpad", grade: "rare", note: "Every key, the numpad included." },
  split: { name: "Split", grade: "unique", note: "Two halves, a gap between the hands; the 6, Y, H and N keys start the right hand, as on the site's split keyboard." },
  ortho: { name: "Ortholinear", grade: "rare", note: "Every key in straight columns, as the site's matrix keyboard draws them." },
  typewriter: { name: "Typewriter", grade: "unique", note: "Round caps on a sloped body, with chrome rings, after the writing machines of a century ago." },
};
export const FORM_IDS = Object.keys(FORMS);
export const PRICE = { standard: 50, rare: 150, unique: 400 };

/* ---- parts sold beside the boards (release K5; plans/keyboards.md, Coins) ----
   Profiles: Low is the free default; Sculpted and Round are sold. A voice
   is how the keys sound (the site synthesizes it fresh; the picture only
   carries a sound mark). A desk mat lies under the board, in a color that
   reads on light and dark paper (a thin rim of the theme's ink keeps its
   edge). */
export const PROFILES = { low: { name: "Low" }, sculpted: { name: "Sculpted", note: "Each row tilted and set at its own height." }, round: { name: "Round", note: "Tall caps with round tops." } };
export const VOICES = { deep: { name: "Deep", note: "A lower, heavier knock with a longer body." }, quiet: { name: "Quiet", note: "Soft and damped, with little high end." }, typewriter: { name: "Typewriter", note: "A sharp strike, and a heavier thunk on the space bar." } };
/* Lights sold beside the boards (release K6; plans/keyboards.md, Lights):
   Ripple, Wave and Color cycle, Rare. The picture is a soft glow behind the
   board in the mode's own colors (keyboards/views.mjs decor); the lights
   themselves are drawn in the browser (keyboards/lights.js). */
export const LIGHTS = {
  ripple: { name: "Ripple", note: "A soft ring spreads from each key you press." },
  wave: { name: "Wave", note: "Two colors of your choice drift across the board." },
  cycle: { name: "Color cycle", note: "The whole board turns slowly through colors." },
  /* Earned and never sold (release K8): a spotless run at 80 wpm. */
  afterglow: { name: "Afterglow", note: "Each key you press leaves a warm glow that fades slowly.", earned: true },
};
/* Something alive in a whole keyboard (release K8; plans/keyboards.md,
   Coins, Unique). Each is Unique, 400 GuerillaCoin. The picture holds
   still; the live element is drawn in the browser (keyboards/alive.js). */
export const ALIVE = {
  daylight: { name: "Daylight", id: "keyboard-alive-daylight", form: "75", colorway: "white", material: "acrylic", note: "Its lights follow the time of day on your own clock: a cool dawn, a bright day, a warm dusk, a dim night. They change slowly and never flash." },
  carriage: { name: "Carriage typewriter", id: "keyboard-alive-carriage", form: "typewriter", colorway: "retro", note: "A carriage that moves along as you type and returns at the end of a line, with a soft bell when Sound is on." },
  rhythm: { name: "Rhythm", id: "keyboard-alive-rhythm", form: "tkl", colorway: "carbon", material: "graphite", note: "Its underglow beats with the rhythm of your keys, slowly, and never faster than a gentle pulse." },
};
export const MATS = {
  olive: { name: "Olive", color: "#6B7A3A" },
  navy: { name: "Navy", color: "#2F4A78" },
  sand: { name: "Sand", color: "#CDB98A" },
  charcoal: { name: "Charcoal", color: "#3A3D40" },
};

const SHAPE = { split: "split", ortho: "matrix" };
const isLetter = (c) => typeof c === "string" && /^\p{L}$/u.test(c);
/* What a character key wears: a letter's capital (the layout's own Shift
   character), a digit where the digit is on Shift (AZERTY's number row),
   else the unshifted character. */
export function legendOf(cap) {
  const b = cap.base || "", s = cap.shift || "";
  if (isLetter(b) && [...s].length === 1 && isLetter(s)) return s;
  if (/^\d$/.test(s) && !/^\d$/.test(b)) return s;
  return b;
}
const MOD_WORD = { _tab: "Tab", _caps: "Caps", "_shift-l": "Shift", "_shift-r": "Shift", _enter: "Enter", _backspace: "Back" };

/* Every cap of a form in a layout: { x, y, w, h, kind ("a" alpha, "m"
   modifier, "x" accent, "s" space), legend, code, id, notch, round }, in
   key widths, the block's top left at 0, 0. */
const CAPS_CACHE = new Map();
export function capsFor(form = "60", layout = "qwerty") {
  const key = `${form}|${layout}`;
  if (CAPS_CACHE.has(key)) return CAPS_CACHE.get(key);
  const blank = layout === "blank", lay = blank ? "qwerty" : layout;
  const site = keyboardCaps(lay, { shape: SHAPE[form] || "staggered", labels: "upper", keys: "full" });
  const caps = [];
  const add = (x, y, w, h, kind, legend, extra = {}) => caps.push({ x, y, w, h, kind, legend: blank && kind !== "x" ? "" : legend, ...extra });
  for (const c of site.caps) {
    if (c.kind === "space") continue;
    if (c.kind === "char") add(c.x, c.y, c.w, c.h, form !== "60" && c.code === "Backquote" ? "a" : c.code === "Backquote" ? "x" : "a", legendOf(c), { code: c.code, id: c.id });
    else add(c.x, c.y, c.w, c.h, c.id === "_enter" ? "x" : "m", MOD_WORD[c.id] || "", { code: c.id, id: c.id, notch: c.notch || 0 });
  }
  if (blank) for (const c of caps) if (c.kind === "x") c.legend = "";
  const sp = (x, w) => add(x, 4, w, 1, "s", "", { code: "Space", id: "_space" });
  const mods = (list) => list.forEach(([x, w, l, extra]) => add(x, 4, w, 1, "m", l, { code: `_${l || "m"}${x}`, id: `_${(l || "sys").toLowerCase()}`, ...(extra || {}) }));
  if (form === "split") {
    mods([[0, 1.25, "Ctrl"], [1.25, 1.25, "", { sym: "diamond" }], [2.5, 1.25, "Alt"]]); sp(3.75, 2.25);
    sp(7, 4); mods([[11, 1.25, "Alt"], [12.25, 1.25, "Fn"], [13.5, 1.25, "Menu"], [14.75, 1.25, "Ctrl"]]);
  } else if (form === "ortho") {
    mods([[0, 1, "Ctrl"], [1, 1, "", { sym: "diamond" }], [2, 1, "Alt"], [3, 1, "Fn"], [4, 1, "Lo"]]); sp(5, 4);
    mods([[9, 1, "Hi"], [10, 1, "Alt"]]); [["left", 11], ["down", 12], ["right", 13]].forEach(([d, x]) => add(x, 4, 1, 1, "m", "", { sym: d, id: `_${d}`, code: `Arrow${d[0].toUpperCase()}${d.slice(1)}` }));
  } else if (form === "typewriter") {
    sp(3, 8);
  } else if (form === "60") {
    mods([[0, 1.25, "Ctrl"], [1.25, 1.25, "", { sym: "diamond" }], [2.5, 1.25, "Alt"]]); sp(3.75, 6.25); mods([[10, 1.25, "Alt"], [11.25, 1.25, "Fn"], [12.5, 1.25, "Menu"], [13.75, 1.25, "Ctrl"]]);
  } else {
    // 75, tkl and full share the 60's bottom row on the left
    mods([[0, 1.25, "Ctrl"], [1.25, 1.25, "", { sym: "diamond" }], [2.5, 1.25, "Alt"]]); sp(3.75, 6.25);
  }
  if (form === "75") {
    // the right Shift shortens for the up arrow; the bottom row ends in the arrows
    const sr = caps.find((c) => c.id === "_shift-r"); sr.w = 14 - sr.x;
    mods([[10, 1, "Alt"], [11, 1, "Fn"], [12, 1, "Ctrl"]]);
    const arrow = (d, x, y) => add(x, y, 1, 1, "m", "", { sym: d, id: `_${d}`, code: `Arrow${d[0].toUpperCase()}${d.slice(1)}` });
    arrow("up", 14, 3); arrow("left", 13, 4); arrow("down", 14, 4); arrow("right", 15, 4);
    ["Home", "PgUp", "PgDn", "End"].forEach((l, i) => add(15, i, 1, 1, "m", l, { id: `_${l.toLowerCase()}`, code: l }));
    add(0, -1.25, 1, 1, "x", blank ? "" : "Esc", { id: "_esc", code: "Escape" });
    for (let i = 0; i < 12; i++) add(1.25 + i + Math.floor(i / 4) * 0.25, -1.25, 1, 1, "m", `F${i + 1}`, { id: `_f${i + 1}`, code: `F${i + 1}` });
    add(14, -1.25, 1, 1, "m", "Prt", { id: "_prt", code: "PrintScreen" }); add(15, -1.25, 1, 1, "m", "Del", { id: "_del", code: "Delete" });
  }
  if (form === "tkl" || form === "full") {
    mods([[10, 1.25, "Alt"], [11.25, 1.25, "Fn"], [12.5, 1.25, "Menu"], [13.75, 1.25, "Ctrl"]]);
    add(0, -1.5, 1, 1, "x", blank ? "" : "Esc", { id: "_esc", code: "Escape" });
    for (let i = 0; i < 12; i++) add(2 + i + Math.floor(i / 4) * 0.5, -1.5, 1, 1, "m", `F${i + 1}`, { id: `_f${i + 1}`, code: `F${i + 1}` });
    ["Prt", "Scr", "Pse"].forEach((l, i) => add(15.25 + i, -1.5, 1, 1, "m", l, { id: `_${l.toLowerCase()}`, code: l }));
    [["Ins", "Home", "PgUp"], ["Del", "End", "PgDn"]].forEach((row, r) => row.forEach((l, i) => add(15.25 + i, r, 1, 1, "m", l, { id: `_${l.toLowerCase()}`, code: l })));
    const arrow = (d, x, y) => add(x, y, 1, 1, "m", "", { sym: d, id: `_${d}`, code: `Arrow${d[0].toUpperCase()}${d.slice(1)}` });
    arrow("up", 16.25, 3); arrow("left", 15.25, 4); arrow("down", 16.25, 4); arrow("right", 17.25, 4);
  }
  if (form === "full") {
    const P = 18.5, pad = (x, y, l, w = 1, h = 1, kind = "a", code = `Numpad${l}`) => add(P + x, y, w, h, kind, l, { id: `_np${l}`, code });
    pad(0, 0, "Num", 1, 1, "m", "NumLock"); pad(1, 0, "/"); pad(2, 0, "*"); pad(3, 0, "-");
    ["7", "8", "9"].forEach((l, i) => pad(i, 1, l)); pad(3, 1, "+", 1, 2);
    ["4", "5", "6"].forEach((l, i) => pad(i, 2, l));
    ["1", "2", "3"].forEach((l, i) => pad(i, 3, l)); pad(3, 3, "Enter", 1, 2, "x", "NumpadEnter");
    pad(0, 4, "0", 2); pad(2, 4, ".");
  }
  if (form === "typewriter") for (const c of caps) c.round = true;
  // the block's top left at 0, 0
  const y0 = Math.min(...caps.map((c) => c.y)), x0 = Math.min(...caps.map((c) => c.x));
  for (const c of caps) { c.x -= x0; c.y -= y0; }
  const W = Math.max(...caps.map((c) => c.x + c.w)), H = Math.max(...caps.map((c) => c.y + c.h));
  const out = { caps, W, H, form, layout };
  CAPS_CACHE.set(key, out);
  return out;
}

/* ---- a definition's colors ---- */
/* A definition (schema.json) or a Depot keyboard: { form, layout, case:
   { color, kind, shape }, keycaps: { colorway | alphas, mods, accent,
   space, legend, modLegend, accentLegend, rows, keys }, artisan, plate }.
   A colorway of null (the logo's ink and paper) follows the theme. */
export function colorsOf(def, th = "light") {
  const t = theme(th), kc = def.keycaps || {};
  const cw = kc.colorway ? COLORWAYS[kc.colorway] : null;
  let c = cw ? cw.colors : kc.alphas ? kc : null;
  const caseMat = def.case && def.case.material && CASES[def.case.material];
  if (!c) {
    // ink and paper: ink caps, paper legends, a paper case ringed in ink
    return { two: true, t, a: [t.ink, t.ink, t.ink], m: [t.ink, t.ink, t.ink], x: [t.ink, t.ink, t.ink], s: [t.ink, t.ink, t.ink], legend: { a: t.paper, m: t.paper, x: t.paper, s: t.paper }, case: caseMat ? fixedTones(caseMat.color) : [t.paper, t.paper, t.paper], caseKind: caseMat ? caseMat.kind : "plastic", rows: {}, keys: {}, light: def.light || "#F2C230" };
  }
  const readable = (want, bg) => (want && contrast(want, bg) >= 3 ? want : contrast("#161616", bg) >= contrast("#FAFAF7", bg) ? "#161616" : "#FAFAF7");
  const caseColor = (def.case && def.case.color) || (caseMat && caseMat.color) || c.case;
  return {
    two: false, t,
    a: fixedTones(c.alphas), m: fixedTones(c.mods), x: fixedTones(c.accent), s: fixedTones(c.space || c.mods),
    legend: { a: readable(c.legend, c.alphas), m: readable(c.modLegend || c.legend, c.mods), x: readable(c.accentLegend || c.legend, c.accent), s: readable(c.legend, c.space || c.mods) },
    case: fixedTones(caseColor), caseKind: caseMat ? caseMat.kind : (def.case && def.case.kind) || "plastic",
    rows: kc.rows || {}, keys: kc.keys || {}, light: def.light || c.accent,
  };
}
/* The fill of one cap: per key, then per row, then by kind. */
const capTones = (C, cap) => {
  const k = C.keys[cap.id] || C.keys[cap.code];
  if (k) return fixedTones(k);
  const r = cap.kind === "a" && C.rows[Math.round(cap.y)];
  if (r) return fixedTones(r);
  return C[cap.kind] || C.a;
};
const legendColor = (C, cap) => {
  const own = C.keys[cap.id] || C.keys[cap.code] || (cap.kind === "a" && C.rows[Math.round(cap.y)]);
  if (own) return contrast("#161616", own) >= contrast("#FAFAF7", own) ? "#161616" : "#FAFAF7";
  return C.legend[cap.kind] || C.legend.a;
};

/* ---- legends from the site's type ---- */
export const LEGEND_MIN = 6;   // px: a legend's capital at least this tall is drawn as letters
/* A word or a character as one outline, centered at cx, its capital
   height h; null when the font lacks a glyph. */
export function textPath(str, cx, cy, h) {
  const k = h / GLYPHS.capHeight;
  let adv = 0;
  const parts = [];
  for (const ch of str) { const g = GLYPHS.glyphs[ch]; if (!g) return null; parts.push([g, adv]); adv += g.a; }
  const x0 = cx - (adv * k) / 2, y0 = cy + h / 2;
  return parts.map(([g, a]) => g.d.replace(/([MLQCZ])([^MLQCZ]*)/g, (m, c, nums) => c + nums.trim().split(/\s+/).filter(Boolean).map((v, i) => r1(i % 2 ? y0 + +v * k : x0 + (a + +v) * k)).join(" "))).join("");
}
export const textWidth = (str, h) => [...str].reduce((s, ch) => s + ((GLYPHS.glyphs[ch] || { a: 600 }).a * h) / GLYPHS.capHeight, 0);
/* Small drawn symbols: the arrows and the system key's diamond. */
const SYM = {
  up: (cx, cy, s) => `M${r2(cx)},${r2(cy - s)}L${r2(cx + s)},${r2(cy + s * 0.7)}H${r2(cx - s)}Z`,
  down: (cx, cy, s) => `M${r2(cx)},${r2(cy + s)}L${r2(cx + s)},${r2(cy - s * 0.7)}H${r2(cx - s)}Z`,
  left: (cx, cy, s) => `M${r2(cx - s)},${r2(cy)}L${r2(cx + s * 0.7)},${r2(cy - s)}V${r2(cy + s)}Z`,
  right: (cx, cy, s) => `M${r2(cx + s)},${r2(cy)}L${r2(cx - s * 0.7)},${r2(cy - s)}V${r2(cy + s)}Z`,
  diamond: (cx, cy, s) => `M${r2(cx)},${r2(cy - s)}L${r2(cx + s)},${r2(cy)}L${r2(cx)},${r2(cy + s)}L${r2(cx - s)},${r2(cy)}Z`,
};

/* ---- the case ---- */
export const BEZEL = 0.42, GAP = 0.08;
/* The case's outline round a block W by H key widths at pitch u: a
   rounded rectangle, a thin slab, or the G (its top right corner the
   mark's curve, as large as the bezel lets it be). */
export function caseBox(form, W, H, u, shape = "rounded") {
  const b = (form === "typewriter" ? 0.55 : BEZEL) * u, x = 0, y = 0, w = W * u + 2 * b, h = H * u + 2 * b;
  const r = shape === "slab" ? 0.16 * u : 0.36 * u;
  // the G's corner: a key's corner at distance (R - b) on each axis from the arc's center
  // stays m inside: sqrt(2) (R - b) <= R - m, so R <= (sqrt(2) b - m) / (sqrt(2) - 1)
  const m = Math.max(1, GAP * u), R = shape === "g" ? Math.max(r, (Math.SQRT2 * b - m + 0.12 * u * (Math.SQRT2 - 1)) / (Math.SQRT2 - 1) * 0.98) : r;
  return { x, y, w, h, b, r, R, shape };
}
export function caseD(B) {
  const { x, y, w, h, r, R } = B, X = x + w, Y = y + h;
  return `M${r2(x + r)},${r2(y)}H${r2(X - R)}A${r2(R)},${r2(R)} 0 0 1 ${r2(X)},${r2(y + R)}V${r2(Y - r)}A${r2(r)},${r2(r)} 0 0 1 ${r2(X - r)},${r2(Y)}H${r2(x + r)}A${r2(r)},${r2(r)} 0 0 1 ${r2(x)},${r2(Y - r)}V${r2(y + r)}A${r2(r)},${r2(r)} 0 0 1 ${r2(x + r)},${r2(y)}Z`;
}
/* Is a point inside the case outline, m in from it? */
export function insideCase(px, py, B, m) {
  const { x, y, w, h, r, R } = B, X = x + w, Y = y + h, e = 1e-6;
  if (px < x + m - e || px > X - m + e || py < y + m - e || py > Y - m + e) return false;
  const corner = (cx, cy, rad) => Math.hypot(px - cx, py - cy) <= rad - m + e;
  if (px < x + r && py < y + r && !corner(x + r, y + r, r)) return false;
  if (px < x + r && py > Y - r && !corner(x + r, Y - r, r)) return false;
  if (px > X - r && py > Y - r && !corner(X - r, Y - r, r)) return false;
  if (px > X - R && py < y + R && !corner(X - R, y + R, R)) return false;
  return true;
}
/* The rows alone (under 3 px a key): one bar a row on whole pixels, each
   trimmed a pixel at a time until it is a whole pixel inside the case. */
export function rowBars(R, u, B) {
  const rows = {};
  for (const r of R) (rows[Math.round(r.y * 2)] ||= []).push(r);
  const inside = (k) => [[k.x, k.y], [k.x + k.w, k.y], [k.x, k.y + k.h], [k.x + k.w, k.y + k.h]].every(([x, y]) => insideCase(x, y, B, 1));
  return Object.values(rows).map((rs) => {
    const k = { x: Math.round(Math.min(...rs.map((r) => r.px))), y: Math.round(rs[0].py), h: Math.max(1, Math.round(u - 1)), rad: 0 };
    k.w = Math.round(Math.max(...rs.map((r) => r.px + r.pw))) - k.x;
    for (let i = 0; i < 6 && !inside(k); i++) { k.w -= 1; if (!inside(k)) { k.x += 1; k.w -= 1; } }
    return k;
  }).filter((k) => k.w > 0 && inside(k));
}
/* Flat caps on whole pixels (3 to 6 px a key), each trimmed a pixel at a
   time from its outer side until it is a whole pixel inside the case. */
export function snapRects(R, u, B) {
  const inside = (k) => [[k.x, k.y], [k.x + k.w, k.y], [k.x, k.y + k.h], [k.x + k.w, k.y + k.h]].every(([x, y]) => insideCase(x, y, B, 1));
  return R.map((r) => {
    const k = { ...r, x: Math.round(r.px), y: Math.round(r.py), w: Math.max(1, Math.round(r.pw)), h: Math.max(1, Math.round(r.ph)), rad: 0 };
    for (let i = 0; i < 6 && !inside(k); i++) { if (k.x + k.w / 2 > B.w / 2) k.w -= 1; else { k.x += 1; k.w -= 1; } if (!inside(k) && k.h > 2) { if (k.y + k.h / 2 < B.h / 2) { k.y += 1; k.h -= 1; } else k.h -= 1; } }
    return k;
  }).filter((k) => k.w > 0 && k.h > 0 && inside(k));
}
/* Where each cap is drawn, in px from the case's top left. */
export function capRects(form, layout, u, B, CAPS = null) {
  const { caps } = CAPS || capsFor(form, layout), g = Math.max(1, GAP * u);
  return caps.map((c) => ({ ...c, px: B.b + c.x * u + g / 2, py: B.b + c.y * u + g / 2, pw: c.w * u - g, ph: c.h * u - g, rad: c.round ? Math.min(c.w, c.h) * u * 0.42 : Math.min(c.w, c.h) * u * 0.14 }));
}

/* ---- the drawing ----
   flat(def, { u, th, layout, legends, state, idp }) -> { svg, w, h, B,
   rects }: the keyboard seen from straight above, in px, the case's top
   left at 0, 0. state: { next: id, pressed: [ids], heat: { id: 0..1 },
   lit: [ids] }. legends: "auto" (letters, marks or nothing by size) or
   "none". */
let N = 0;
export function flat(def, o = {}) {
  const u = o.u || 20, th = o.th || "light", form = def.form || "60", layout = o.layout || def.layout || "qwerty";
  const C = colorsOf(def, th), t = C.t, idp = `${o.idp || "k"}_${(++N).toString(36)}`;
  // the desk's close detail (the owner, November 28, 2026: "make sure it is really detailed"):
  // sculpted caps from 6 px a key, legends from 3 px tall
  C.sculptAt = o.detail === "desk" ? 6 : 14; C.legendMin = o.detail === "desk" ? 3 : LEGEND_MIN;
  PROF = def.profile === "sculpted" || def.profile === "round" ? def.profile : "low";
  // a profile shows from a smaller key on, so a card at 140 px has it
  if (PROF !== "low") C.sculptAt = Math.min(C.sculptAt, 6);
  const CAPS = def._caps || capsFor(form, layout), { W, H } = CAPS;
  const B = caseBox(form, W, H, u, (def.case && def.case.shape) || "rounded");
  const rects = capRects(form, layout, u, B, CAPS), st = o.state || {};
  PROW = { min: Math.min(...rects.map((r) => r.py)), max: Math.max(...rects.map((r) => r.py)) };
  const d = caseD(B);
  let s = "", defs = "";
  // a cap of one size and color, and a legend of one size, drawn once and placed
  const lib = { map: new Map(), defs: [], idp };
  const use = (key, draw, x, y) => { if (!lib.map.has(key)) { const id = `${idp}u${lib.map.size}`; lib.map.set(key, id); lib.defs.push(draw(id)); } return `<use href="#${lib.map.get(key)}" x="${r1(x)}" y="${r1(y)}"/>`; };
  lib.use = use;
  const capUse = (r, T, dy) => r.notch ? capDraw(r, T, u, C, dy, idp) : use(`c${r2(r.pw)}|${r2(r.ph)}|${r.round ? 1 : 0}|${r.w > 1.5 ? 1 : 0}|${T.join()}|${dy}`, (id) => `<g id="${id}">${capDraw({ ...r, px: 0, py: 0 }, T, u, C, dy, idp)}</g>`, r.px, r.py);
  // the case: its outline (an ink ring and a paper hair for a two-value
  // board, so it reads on either ground), its body, its rim of light
  if (C.two) s += `<path d="${d}" fill="${t.ink}" stroke="${t.ink}" stroke-width="${r2(Math.max(1, u * 0.06))}"/>`;
  s += `<path d="${d}" fill="${C.case[1]}"${C.caseKind === "acrylic" ? ` fill-opacity=".6"` : ""}/>`;
  if (u >= 6 && !C.two) {
    s += `<clipPath id="${idp}c"><path d="${d}"/></clipPath><g clip-path="url(#${idp}c)"><path d="${d}" fill="${C.case[0]}"/><path d="${d}" fill="${C.case[1]}" transform="translate(${r2(u * 0.05)} ${r2(u * 0.05)})"/>`;
    if (C.caseKind === "wood") for (let i = 0; i < 6; i++) { const y = B.h * (0.1 + i * 0.16); s += `<path d="M0,${r2(y)}C${r2(B.w * 0.3)},${r2(y - u * 0.06)} ${r2(B.w * 0.6)},${r2(y + u * 0.08)} ${r2(B.w)},${r2(y - u * 0.02)}" fill="none" stroke="${C.case[2]}" stroke-width="${r2(u * 0.025)}" stroke-opacity=".7"/>`; }
    s += `</g>`;
    // the plate under the keys
    const kx = Math.min(...rects.map((r) => r.px)), ky = Math.min(...rects.map((r) => r.py)), kX = Math.max(...rects.map((r) => r.px + r.pw)), kY = Math.max(...rects.map((r) => r.py + r.ph));
    const pm = Math.max(1, GAP * u) / 2;
    s += `<rect x="${r2(kx - pm)}" y="${r2(ky - pm)}" width="${r2(kX - kx + 2 * pm)}" height="${r2(kY - ky + 2 * pm)}" rx="${r2(Math.min(B.r, u * 0.2))}" fill="${C.case[2]}"/>`;
  }
  // the keys
  const legends = o.legends !== "none";
  if (u < 3) {
    // the rows alone
    s += rowBars(rects, u, B).map((k) => `<rect x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}" fill="${C.a[1]}"/>`).join("");
  } else {
    const byFill = {};
    if (o.groups && u >= 6) {
      // each key its own group, for the page to press: its light under it, the cap, its legend
      const word = st.word || [];
      for (const r of rects) {
        const T = capTones(C, r), lit = word.indexOf(r.id), cx = r.px + r.pw / 2, cy = r.py + r.ph / 2;
        // the light under a key: drawn for a lit key; the page makes one when a key is pressed (data-light)
        const glow = lit >= 0 ? `<ellipse class="kk-glow" cx="${r2(cx)}" cy="${r2(cy + r.ph * 0.18)}" rx="${r2(r.pw * 0.62)}" ry="${r2(r.ph * 0.5)}" fill="${C.two ? C.light : T[0]}" opacity=".55"/>` : "";
        const ring = (st.next === r.id || lit >= 0) ? `<path class="kk-ring" d="M${r2(r.px - 1)},${r2(r.py - 1)}h${r2(r.pw + 2)}v${r2(r.ph + 2)}h${r2(-r.pw - 2)}Z" fill="none" stroke="${lit >= 0 ? (C.two ? C.light : C.x[1]) : t.ink}" stroke-width="2" stroke-linejoin="round"/>` : "";
        s += `<g class="kk" data-key="${r.id}" data-code="${r.code || ""}" data-light="${C.two ? C.light : T[0]}"${lit >= 0 ? ` data-order="${lit}"` : ""}${r.kind === "s" ? ' data-space="1"' : ""}>${glow}<g class="kk-cap">${capUse(r, T, (st.pressed || []).includes(r.id) ? r2(u * 0.05) : 0)}${legends ? legendsDraw([r], C, u, st, lib) : ""}</g>${ring}</g>`;
      }
    } else for (const r of rects) {
      const T = capTones(C, r), pressed = (st.pressed || []).includes(r.id), dy = pressed ? r2(u * 0.05) : 0;
      if (u < 6) continue;
      s += capUse(r, T, dy);
    }
    if (u < 6) for (const k of snapRects(rects, u, B)) (byFill[capTones(C, k)[1]] ||= []).push(`<rect x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}"${k.round ? ` rx="${r2(Math.min(k.w, k.h) / 2)}"` : ""}/>`);
    s += Object.entries(byFill).map(([f, list]) => `<g fill="${f}">${list.join("")}</g>`).join("");
    // the heat: your misses as warm lights under your own keys (Stats)
    if (st.heat) for (const r of rects) { const v = st.heat[r.id]; if (!v) continue; s += `<ellipse cx="${r2(r.px + r.pw / 2)}" cy="${r2(r.py + r.ph * 0.86)}" rx="${r2(r.pw * 0.42)}" ry="${r2(Math.max(1, u * 0.09))}" fill="#F28C28" fill-opacity="${r2(0.25 + 0.7 * v)}"/>`; }
    if (legends && u >= 6 && !(o.groups && u >= 6)) s += legendsDraw(rects, C, u, st, lib);
    if (def.artisan && u >= 10) {
      const k = rects.find((r) => r.id === "_esc") || rects.find((r) => r.code === "Backquote");
      if (k) { const f = face(k, u); s += artisanShape(def.artisan.shape || def.artisan, { x: k.px + f.x, y: k.py + f.y, w: f.w, h: f.h }, t); }
    }
  }
  // the case's bevel catching the light: its top and left edges, a hairline of the light's color
  if (o.bevel && u >= 4) s += `<path d="M${r2(B.r * 0.6)},${r2(B.h - B.r)}V${r2(B.r)}Q${r2(B.r * 0.3)},${r2(B.r * 0.3)} ${r2(B.r)},${r2(B.r * 0.6)}H${r2(B.w - B.R)}" fill="none" stroke="${o.bevel}" stroke-opacity=".75" stroke-width="${r2(Math.max(0.6, u * 0.06))}" stroke-linecap="round"/>`;
  // a faint reflection of a light on the caps nearest it (o.reflect: { x, y, r } in px)
  if (o.reflect && u >= 6) for (const r of rects) { const cx = r.px + r.pw / 2, cy = r.py + r.ph / 2, d = Math.hypot(cx - o.reflect.x, cy - o.reflect.y); if (d > o.reflect.r) continue; const k = 1 - d / o.reflect.r; s += `<ellipse cx="${r2(r.px + r.pw * 0.34)}" cy="${r2(r.py + r.ph * 0.26)}" rx="${r2(r.pw * 0.2)}" ry="${r2(r.ph * 0.08)}" fill="#FFF8E0" fill-opacity="${r2(0.15 + 0.4 * k)}"/>`; }
  // the maker's plate, on the bezel under the keys
  if (def.plate && u >= 4) s += plateDraw(def.plate, B, u, C);
  defs += lib.defs.length ? `<defs>${lib.defs.join("")}</defs>` : "";
  return { svg: defs + s, w: B.w, h: B.h, B, rects, C };
}
/* A cap's top face, inset from its skirt (more at the front). */
/* The profile of the board being drawn (flat() sets it; drawing is
   synchronous): low as always, sculpted (the front wall taller at the top
   rows, shorter at the bottom, a cap leaning to its row), round (tall,
   the top a rounded pill). */
let PROF = "low", PROW = { min: 0, max: 1 };
const face = (r, u) => {
  const m = Math.min(r.pw, r.ph);
  let side = m * 0.12, front = r.ph * 0.2;
  if (PROF === "sculpted") { const t = PROW.max > PROW.min ? (r.py - PROW.min) / (PROW.max - PROW.min) : 0.5; front = r.ph * (0.3 - 0.14 * t); side = m * 0.14; }
  else if (PROF === "round") { side = m * 0.2; front = r.ph * 0.3; }
  return { x: side, y: side * 0.6, w: r.pw - side * 2, h: r.ph - front - side * 0.6 };
};
const fr = (r, f) => (PROF === "round" ? Math.min(f.w, f.h) * 0.4 : r.rad * 0.8);
function capDraw(r, T, u, C, dy, idp) {
  if (r.round) {
    // a typewriter key: a chrome ring, the cap inside it
    const cx = r.px + r.pw / 2, cy = r.py + r.ph / 2 + dy, R = Math.min(r.pw, r.ph) / 2;
    if (r.w > 1.5) return `<rect x="${r2(r.px)}" y="${r2(r.py + dy)}" width="${r2(r.pw)}" height="${r2(r.ph)}" rx="${r2(r.ph / 2)}" fill="#8C949B"/><rect x="${r2(r.px + R * 0.14)}" y="${r2(r.py + R * 0.14 + dy)}" width="${r2(r.pw - R * 0.28)}" height="${r2(r.ph - R * 0.34)}" rx="${r2(r.ph / 2 - R * 0.14)}" fill="${T[1]}"/>`;
    return `<circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(R)}" fill="#8C949B"/><circle cx="${r2(cx)}" cy="${r2(cy - R * 0.04)}" r="${r2(R * 0.84)}" fill="${T[1]}"/>` + (u >= C.sculptAt ? `<path d="M${r2(cx - R * 0.6)},${r2(cy - R * 0.32)}A${r2(R * 0.7)},${r2(R * 0.7)} 0 0 1 ${r2(cx + R * 0.1)},${r2(cy - R * 0.7)}" fill="none" stroke="${T[0]}" stroke-width="${r2(R * 0.12)}" stroke-linecap="round"/>` : "");
  }
  const shapeD = (x, y, w, h, rad) => r.notch ? isoEnter(x, y, w, h, rad, r.notch * u) : `M${r2(x + rad)},${r2(y)}H${r2(x + w - rad)}A${r2(rad)},${r2(rad)} 0 0 1 ${r2(x + w)},${r2(y + rad)}V${r2(y + h - rad)}A${r2(rad)},${r2(rad)} 0 0 1 ${r2(x + w - rad)},${r2(y + h)}H${r2(x + rad)}A${r2(rad)},${r2(rad)} 0 0 1 ${r2(x)},${r2(y + h - rad)}V${r2(y + rad)}A${r2(rad)},${r2(rad)} 0 0 1 ${r2(x + rad)},${r2(y)}Z`;
  let s = `<path d="${shapeD(r.px, r.py + dy, r.pw, r.ph - dy, r.rad)}" fill="${C.two ? T[1] : T[2]}"/>`;
  if (C.two) {
    if (u >= C.sculptAt) { const f = face(r, u); s += `<path d="${shapeD(r.px + f.x, r.py + f.y + dy, f.w, f.h, fr(r, f))}" fill="none" stroke="${C.t.paper}" stroke-width="${r2(Math.max(0.6, u * 0.03))}"/>`; }
    return s;
  }
  if (u < C.sculptAt) return s + `<path d="${shapeD(r.px, r.py + dy, r.pw, (r.ph - dy) * 0.8, r.rad)}" fill="${T[1]}"/>`;
  const f = face(r, u);
  s += `<path d="${shapeD(r.px + f.x, r.py + f.y + dy, f.w, f.h, fr(r, f))}" fill="${T[1]}"/>`;
  // the top's dish: a shallow scoop, a touch darker toward its middle
  if (f.w > 4 && f.h > 4) { const ix = f.w * 0.16, iy = f.h * 0.18; s += `<path d="${shapeD(r.px + f.x + ix, r.py + f.y + iy + dy, f.w - 2 * ix, f.h - 2 * iy, r.rad * 0.6)}" fill="${mix(T[1], T[2], 0.22)}" fill-opacity=".55"/>`; }
  s += `<path d="M${r2(r.px + f.x + u * 0.04)},${r2(r.py + f.y + f.h - fr(r, f) / 0.8)}V${r2(r.py + f.y + fr(r, f) / 0.8 + dy)}Q${r2(r.px + f.x + u * 0.04)},${r2(r.py + f.y + u * 0.04 + dy)} ${r2(r.px + f.x + fr(r, f) / 0.8)},${r2(r.py + f.y + u * 0.04 + dy)}H${r2(r.px + f.x + f.w - fr(r, f) / 0.8)}" fill="none" stroke="${T[0]}" stroke-width="${r2(u * 0.05)}" stroke-linecap="round"/>`;
  return s;
}
/* The ISO Enter: two rows tall, narrower in the lower row. */
function isoEnter(x, y, w, h, rad, notch) {
  const mid = y + h / 2;
  return `M${r2(x + rad)},${r2(y)}H${r2(x + w - rad)}Q${r2(x + w)},${r2(y)} ${r2(x + w)},${r2(y + rad)}V${r2(y + h - rad)}Q${r2(x + w)},${r2(y + h)} ${r2(x + w - rad)},${r2(y + h)}H${r2(x + notch + rad)}Q${r2(x + notch)},${r2(y + h)} ${r2(x + notch)},${r2(y + h - rad)}V${r2(mid)}H${r2(x + rad)}Q${r2(x)},${r2(mid)} ${r2(x)},${r2(mid - rad)}V${r2(y + rad)}Q${r2(x)},${r2(y)} ${r2(x + rad)},${r2(y)}Z`;
}
function legendsDraw(rects, C, u, st, lib) {
  const groups = {};
  for (const r of rects) {
    if (!r.legend && !r.sym) continue;
    const f = face(r, u), cx = r.px + (r.round ? r.pw / 2 : f.x + f.w / 2), cy = r.py + (r.round ? r.ph / 2 : f.y + f.h * 0.5) + ((st.pressed || []).includes(r.id) ? u * 0.05 : 0);
    const col = legendColor(C, r), word = r.legend && [...r.legend].length > 1;
    const h = (r.round ? 0.3 : word ? (r.legend.length > 3 ? 0.16 : 0.19) : 0.3) * u;
    let d = null;
    if (r.sym) d = lib.use(`s${r.sym}${r2(u)}`, (id) => `<path id="${id}" d="${SYM[r.sym](0, 0, Math.max(1, u * 0.12))}"/>`, cx, cy);
    else if (h >= C.legendMin && textWidth(r.legend, h) <= (r.round ? r.pw * 0.8 : f.w * 0.92) && textPath(r.legend, 0, 0, h)) d = lib.use(`l${r.legend}|${r2(h)}`, (id) => `<path id="${id}" d="${textPath(r.legend, 0, 0, h)}"/>`, cx, cy);
    else if (!word && u >= 9) d = `<rect x="${r2(cx - u * 0.06)}" y="${r2(cy - u * 0.06)}" width="${r2(u * 0.12)}" height="${r2(u * 0.12)}"/>`;
    if (d) (groups[col] ||= []).push(d);
  }
  return Object.entries(groups).map(([c, ds]) => `<g fill="${c}">${ds.join("")}</g>`).join("");
}
function plateDraw(P, B, u, C) {
  const h = Math.max(2, B.b * 0.62), label = P.text || "", th = h * 0.56;
  const w = Math.max(h * 3, textWidth(label, th) + h);
  const x = B.w - B.b - w - u * 0.2, y = B.h - B.b + (B.b - h) / 2;
  let s = `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" rx="${r2(h * 0.25)}" fill="${P.color || "#CFA032"}"/>`;
  if (th >= 4.5) { const d = textPath(label, x + w / 2, y + h / 2, th); if (d) s += `<path d="${d}" fill="${P.ink || "#3B2C05"}"/>`; }
  else s += `<rect x="${r2(x + h * 0.3)}" y="${r2(y + h * 0.42)}" width="${r2(w - h * 0.6)}" height="${r2(Math.max(0.5, h * 0.16))}" fill="${P.ink || "#3B2C05"}" fill-opacity=".7"/>`;
  return s;
}

/* An svg of the flat keyboard, padded. */
export function flatSvg(def, o = {}) {
  const k = flat(def, o), p = o.pad ?? 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-p} ${-p} ${r2(k.w + 2 * p)} ${r2(k.h + 2 * p)}" width="${Math.round(k.w + 2 * p)}" height="${Math.round(k.h + 2 * p)}">${k.svg}</svg>`;
}
export { mix, fixedTones, contrast, theme };
