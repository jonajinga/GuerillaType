/* The keyboard the gorilla carries, drawn as a real keyboard (the owner,
   24 November 2026: "we can probably make the keyboard that is on the
   whole gorilla logo much better as well. like more realistic and plan
   to make it custom colors on the keys and inside the body too").

   It keeps the mark's G: the case is the mark's keyboard outline and
   the G's bar (the notch on the right) is the body showing through, as
   today. Inside the case is a plate, and on the plate a real layout in
   six staggered rows: Esc and a few function keys; a number row ending
   in Backspace; Tab and the top letters; Caps and the home row, with
   the bumps on F; Shift, the bottom letters and Enter; and the bottom
   row with the space bar. The rows stop where the G's bar comes in.

   Each keycap is a made thing: its side (the lo tone) shows below and
   to the right, its top face sits up and to the left with a lit edge,
   so the light is upper left like everything else.

   Colors: the logo's keyboard is the theme's ink keys on the theme's
   paper, as the mark is today (fixed for the logo). A keycap set and a
   plate color are fixed colors with their own hi and lo, like a
   bandana: SETS below. */

import { MARK_KEYBOARD } from "../../lib/og/picture.js";
import { shape, inside, rect, r2, ell, poly, smooth } from "./shade.mjs";
import { bandTones, mix } from "./tokens.mjs";

export const CASE = MARK_KEYBOARD[0][2];
export const NOTCH = MARK_KEYBOARD[1][2];
export const PLATE = "M157,207 C157,199 162,193.6 170,193.6 H249 C284,194.6 315.6,221 315.8,253 V257.6 H351 V350 C351,358 346,363 338,363 H170 C162,363 157,358 157,350 Z";

/* The layout: rows of [width, kind]; kind a = accent (Esc, Enter, the
   space bar), m = a modifier, b = a letter with the home bump. */
const U = 20, GAP = 3.2;
const ROWS = [
  { y: 199, h: 15, keys: [[20, "a"], [17], [17], [17], [17]] },
  { y: 219, keys: [[20], [20], [20], [20], [20], [31, "m"]] },
  { y: 244, keys: [[29, "m"], [20], [20], [20]] },
  { y: 269, keys: [[34, "m"], [20], [20, "b"]] },
  { y: 294, keys: [[42, "m"], [20], [20], [20], [20], [38, "a"]] },
  { y: 319.6, keys: [[24, "m"], [24, "m"], [109, "a"], [24, "m"]] },
];
export const KEY_RECTS = (() => {
  const out = [];
  ROWS.forEach((row, ri) => { let x = 162.6; for (const [w, kind] of row.keys) { out.push({ x, y: row.y, w, h: row.h || U, kind: kind || "", row: ri }); x += w + GAP; } });
  return out;
})();

/* Keycap sets: the keys, the accents and the plate. */
export const SETS = [
  { id: "logo", name: "The mark's own", keys: null, accent: null, plate: null, note: "ink keys on paper: the logo" },
  { id: "classic", name: "Classic", keys: "#E8E1CC", accent: "#8E939A", mods: "#B9B4A5", plate: "#5B5E63" },
  { id: "teal", name: "Teal", keys: "#1F8585", accent: "#E6D6AA", mods: "#176A6A", plate: "#E6D6AA" },
  { id: "olive", name: "Olive and sand", keys: "#D9C79A", accent: "#6E7D2C", mods: "#B9A776", plate: "#55602F" },
  { id: "navy", name: "Navy and orange", keys: "#24365F", accent: "#E07A2E", mods: "#1A2848", plate: "#B9C2D3" },
  { id: "gold", name: "Black and gold", keys: "#232323", accent: "#C9A23A", mods: "#161616", plate: "#C9A23A" },
  { id: "pastel", name: "Pastel", keys: "#CFE3EE", accent: "#F2B8C6", mods: "#D9EDD2", plate: "#FFF4DC" },
  { id: "redwhite", name: "Red and white", keys: "#F3EFE6", accent: "#C8372D", mods: "#E2DCCF", plate: "#C8372D" },
  { id: "camo", name: "Camouflage", keys: "#7B7A4D", accent: "#4E5534", mods: "#9A8A60", plate: "#3F4530", camo: true },
];
export const setById = (id) => SETS.find((s) => s.id === id) || SETS[0];

const keyTones = (set, kind) => {
  if (!set.keys) return ["var(--vb-ink-hi)", "var(--vb-ink)", "var(--vb-ink-lo)"];
  const c = kind === "a" ? set.accent : kind === "m" ? set.mods || set.keys : set.keys;
  return bandTones(c);
};

/* One keycap: its side, then its top face up and to the left. pressed
   moves the face down onto its side (a key mid-stroke). */
export function keycap(k, set, { tier = 2, pressed = 0, camoSeed = 0 } = {}) {
  const t = keyTones(set, k.kind);
  if (tier === 0) return `<path d="${rect(k.x, k.y, k.w, k.h, 2)}" fill="${set.keys ? t[1] : "var(--vb-flat-ink)"}"/>`;
  const p = pressed;
  let s = `<path d="${rect(k.x, k.y, k.w, k.h, 3)}" fill="${t[2]}"/>`;
  const face = rect(k.x + 1 + p * 1.2, k.y + 0.6 + p * 2, k.w - 3.4, k.h - 4.4 + p * 0.6, 2.6);
  s += shape(face, t, { tier, hi: [1.1, 1.1] });
  if (set.camo && tier >= 2) s += inside(face, `<path d="${ell(k.x + 4 + (camoSeed * 7) % 10, k.y + 6, 6, 3.4)}" fill="${set.mods}"/><path d="${ell(k.x + k.w - 5, k.y + 11 - (camoSeed % 3), 5, 2.6)}" fill="${set.accent}"/>`);
  if (k.kind === "b" && tier >= 2) s += `<path d="${rect(k.x + k.w / 2 - 3.4, k.y + k.h - 8, 6, 1.4, 0.7)}" fill="${t[2]}"/>`;
  return s;
}

/* The keyboard. o: set (an id), tier, pressed ({ index: depth }),
   artisan (a gorilla on Esc), plate (an override). */
export function keyboard(o = {}) {
  const set = setById(o.set || "logo"), tier = o.tier ?? 2;
  const caseT = "paper";
  const plateC = o.plate || set.plate;
  let s = "";
  if (tier === 0) {
    // the small sizes: the case, the plate, and the rows as three bars
    const keyC = set.keys || "var(--vb-flat-ink)";
    s += `<path d="${CASE}" fill="var(--vb-flat-paper)"/>`;
    if (plateC) s += `<path d="${PLATE}" fill="${plateC}"/>`;
    s += [[166, 205, 104, 18], [166, 232, 136, 18], [166, 259, 86, 22], [166, 290, 170, 22], [166, 322, 172, 26]].map(([x, y, w, h]) => `<path d="${rect(x, y, w, h, 3)}" fill="${keyC}"/>`).join("");
    s += `<path d="${NOTCH}" fill="var(--vb-flat-ink)"/>`;
    return s;
  }
  // the case: a lip with its hi and lo, and the deeper side below right
  s += shape(CASE, caseT, { tier, lo: [7, 8], hi: [3, 3] });
  const pT = plateC ? bandTones(plateC) : ["var(--vb-paper-hi)", "var(--vb-paper-lo)", mix("#888888", "#888888", 0)];
  s += plateC ? `<path d="${PLATE}" fill="${pT[1]}"/>` + inside(PLATE, `<path d="${PLATE}" fill="${pT[2]}" transform="translate(-3 -3)" fill-opacity="0"/><path d="M150,186 H330 V205 H150 Z" fill="${pT[2]}" fill-opacity=".55" transform="translate(0 -6)"/>`)
    : `<path d="${PLATE}" fill="var(--vb-paper-lo)" fill-opacity=".55"/>`;
  // the plate's inner shadow: the lip casts down and right onto it
  s += inside(PLATE, `<path d="${PLATE}" fill="none" stroke="${plateC ? pT[2] : "var(--vb-paper-lo)"}" stroke-width="5" transform="translate(2.4 2.4)" stroke-opacity=".0"/><path fill-rule="evenodd" d="M100,150 H420 V420 H100 Z ${PLATE}" fill="${plateC ? pT[2] : "var(--vb-paper-lo)"}" transform="translate(2.6 3)"/>`);
  KEY_RECTS.forEach((k, i) => {
    s += keycap(k, set, { tier, pressed: (o.pressed && o.pressed[i]) || 0, camoSeed: i });
  });
  if (o.artisan && tier >= 1) s += artisanEsc(KEY_RECTS[0]);
  s += `<path d="${NOTCH}" fill="var(--vb-ink)"/>`;
  return s;
}

/* The artisan keycap: a tiny gorilla face on Esc, cast in resin. */
export function artisanEsc(k) {
  const cx = k.x + k.w / 2 - 0.6, cy = k.y + k.h / 2 - 1;
  return shape(rect(k.x + 1, k.y + 0.6, k.w - 3.4, k.h - 4.4, 2.6), ["#F2D374", "#CFA032", "#957019"], { hi: [1, 1] })
    + `<path d="${ell(cx, cy, 6, 5.2)}" fill="#1E1E1E"/><path d="${ell(cx + 0.6, cy + 1.6, 3.6, 2.6)}" fill="#E9E2CF"/>`
    + `<path d="${ell(cx - 2, cy - 1.2, 0.9, 0.9)}" fill="#fff"/><path d="${ell(cx + 2.2, cy - 1.2, 0.8, 0.8)}" fill="#fff"/>`
    + `<path d="M${cx - 6},${cy - 2.6} C${cx - 2},${cy - 6.6} ${cx + 2},${cy - 6.6} ${cx + 6},${cy - 2.6} L${cx + 6},${cy - 1} C${cx + 2},${cy - 4} ${cx - 2},${cy - 4} ${cx - 6},${cy - 1} Z" fill="#1F8585"/>`;
}

/* A coiled cable from the keyboard's bottom left, in a color. */
export function cable(color = "#C8372D") {
  const t = bandTones(color);
  let s = `<path d="M158,360 C150,380 146,398 150,418" stroke="${t[2]}" stroke-width="4.6" fill="none" stroke-linecap="round"/>`;
  for (let i = 0; i < 9; i++) { const y = 368 + i * 5.4; s += `<path d="${ell(150 - i * 0.2, y, 6.4, 2.6)}" fill="none" stroke="${i % 2 ? t[1] : t[0]}" stroke-width="2.6"/>`; }
  return s;
}
/* A wrist rest under the keyboard's front edge. */
export const wristRest = () => shape(rect(150, 366, 210, 14, 7), ["#8E6A42", "#6C4F31", "#4A341E"], { lo: [0, 3], hi: [0, 1.4] });

/* ---- other keyboards, each in a 200 by 130 box --------------------- */
const keyRow = (x0, y, n, w, h, set, gap = 3) => Array.from({ length: n }, (_, i) => keycap({ x: x0 + i * (w + gap), y, w, h, kind: "" }, set)).join("");
export const SHAPES = {
  full: (set) => shape(rect(4, 18, 192, 92, 6), "paper", { lo: [4, 5], hi: [2, 2] }) + [0, 1, 2, 3, 4].map((r) => keyRow(12 + r * 3, 26 + r * 15.4, 13 - (r === 4 ? 6 : 0), 10.6, 12.4, setById(set))).join("") + keycap({ x: 52, y: 26 + 4 * 15.4, w: 60, h: 12.4, kind: "a" }, setById(set)) + keyRow(150, 26, 3, 10.6, 12.4, setById(set)) + keyRow(150, 41.4, 3, 10.6, 12.4, setById(set)),
  compact: (set) => shape(rect(30, 26, 140, 80, 7), "paper", { lo: [4, 5], hi: [2, 2] }) + [0, 1, 2, 3].map((r) => keyRow(38 + r * 3, 34 + r * 15.4, 9 - (r === 3 ? 4 : 0), 11.4, 12.4, setById(set))).join("") + keycap({ x: 70, y: 34 + 3 * 15.4, w: 60, h: 12.4, kind: "a" }, setById(set)) + keycap({ x: 38, y: 95, w: 26, h: 12.4, kind: "m" }, setById(set)),
  split: (set) => [0, 1].map((h) => `<g transform="translate(${h ? 106 : 6} ${h ? 20 : 20}) rotate(${h ? 6 : -6} 44 46)">` + shape(rect(0, 8, 88, 82, 6), "paper", { lo: [4, 5], hi: [2, 2] }) + [0, 1, 2, 3].map((r) => keyRow(6 + (h ? 0 : r * 2), 14 + r * 15, 6, 10.6, 12, setById(set))).join("") + keycap({ x: h ? 6 : 44, y: 76, w: 38, h: 11, kind: "a" }, setById(set)) + `</g>`).join("")
    + `<path d="M94,60 C100,70 102,74 106,64" stroke="#2F2F2F" stroke-width="2" fill="none"/>`,
  typewriter: (set) => shape("M24,62 L44,28 H156 L176,62 V104 C176,110 170,114 164,114 H36 C30,114 24,110 24,104 Z", ["#4B5A4C", "#2F3A31", "#1A221C"], { lo: [3, 4], hi: [2, 2] })
    + shape(rect(30, 14, 140, 14, 7), ["#4B5A4C", "#2F3A31", "#1A221C"], { lo: [0, 3], hi: [0, 1.2] }) + shape(rect(54, 2, 92, 16, 2), ["#FFFFFF", "#F4EFE2", "#D6CDB6"], { lo: [0, 2] })
    + [0, 1, 2].map((r) => Array.from({ length: 9 - r }, (_, i) => { const x = 46 + r * 6 + i * 12.6, y = 70 + r * 13; return `<path d="${ell(x, y, 5.4, 5.4)}" fill="#BFB8A2"/><path d="${ell(x - 0.6, y - 0.8, 4.2, 4.2)}" fill="#F4EFE2"/>`; }).join("")).join("") + `<path d="${rect(70, 105, 60, 5, 2.5)}" fill="#BFB8A2"/>`,
  laptop: (set) => shape("M34,10 H166 C170,10 172,12 172,16 V86 H28 V16 C28,12 30,10 34,10 Z", ["#C9CED2", "#9AA2A8", "#6E777C"], { lo: [2, 2], hi: [1, 1] }) + `<path d="${rect(36, 18, 128, 62, 2)}" fill="#1E2A33"/><path d="M36,18 L84,18 L48,80 L36,80 Z" fill="#fff" fill-opacity=".06"/>`
    + shape("M14,90 H186 L196,110 C196,114 192,116 188,116 H12 C8,116 4,114 4,110 Z", ["#D6DADD", "#AEB6BB", "#7C858A"], { lo: [0, 3], hi: [0, 1] }) + [0, 1].map((r) => keyRow(30 + r * 4, 94 + r * 9, 12, 9.6, 6.6, setById(set), 2)).join("") + `<path d="${rect(82, 112, 36, 3, 1.5)}" fill="#7C858A"/>`,
  calculator: (set) => shape(rect(52, 2, 96, 126, 8), ["#5A5F66", "#3B4046", "#24282C"], { lo: [3, 4], hi: [2, 2] }) + `<path d="${rect(60, 10, 80, 24, 3)}" fill="#9FB3A0"/><text x="134" y="28" text-anchor="end" font-family="monospace" font-size="13" fill="#2B3A2C">100</text>`
    + [0, 1, 2, 3, 4].map((r) => keyRow(60, 40 + r * 17.4, 4, 17, 13.4, setById(set))).join(""),
};
