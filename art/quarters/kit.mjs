/* Quarters' kit: the tokens and the shared parts every quarters drawing
   is made from (art/STANDARD.md; the owner's condition on board 2, D2:
   "shared parts, tokens, shading, theme-following ink and paper, built
   to expand later").

   The method is vector-best's (art/vector-best/shade.mjs): a form is
   its base tone, a lo crescent on the side away from the light (the
   shape less a copy of itself moved toward the light) and a hi crescent
   on the side toward it. One light, upper left. Here the shape is
   written once, in <defs>, and the base and both crescents <use> it, so
   a shaded form costs one path, not five (an item stays under 6 KB).

   Tokens. Every color is a CSS variable:
     --q-ink, --q-paper   the theme's ink and paper (art/tokens.mjs
                          theme()), exact, never mixed or faded: the ink
                          parts (the mark, the pets, a key cap's legend)
     --vb-<m>, -hi, -lo   a material's three tones (vector-best's, and
                          the quarters materials below), light and dark
     --vb-shadow, glow... vector-best's singles (contact shadow, light)
   A material's hi and lo come from its base by the standard's rule
   (section 3: 18 percent toward white, 22 percent toward black); in
   dark it keeps its hue and drops one step in value.

   Detail ladder (section 4): every part reads TIER. 0 flat (16 px), 1
   base and lo (24 to 64 px), 2 all three tones and texture (96 px up). */

import { MATERIALS as VB, SINGLES as VBS, mix, bandTones, FIRE, SPINES } from "../vector-best/tokens.mjs";
import { BANDANAS } from "../../lib/og/picture.js";
import { theme } from "../tokens.mjs";

export { FIRE, SPINES, mix, bandTones };
export const r2 = (x) => Math.round(x * 100) / 100;

/* ---- tokens -------------------------------------------------------- */
const tri = (b) => [mix(b, "#FFFFFF", 0.18), b, mix(b, "#000000", 0.22)];
const M = (l, d) => ({ light: tri(l), dark: tri(d) });
/* The quarters materials: a thing's own color, in light and dark. */
export const QMAT = {
  water: M("#4F93B8", "#3A7393"), deep: M("#1F4F6F", "#1A4560"), sand: M("#D8BD86", "#8E7A55"),
  snow: M("#EEF3F5", "#B9C4CA"), iron: M("#46423D", "#6A655E"), glass: M("#BFDCE6", "#5F8696"),
  clay: M("#B8683C", "#8E5030"), straw: M("#D9B45F", "#9A7F40"), bamboo: M("#B5B262", "#7F7E44"),
  plaster: M("#E3C79B", "#9E8462"), brick: M("#A9553A", "#7C3F2B"), night: M("#24345C", "#1A2644"),
  moss: M("#6F8F3A", "#4F672A"), cork: M("#B98A57", "#84613B"), copper: M("#B4693A", "#8A4F2B"),
  cloth: M("#E6DCC2", "#A39A82"), rope: M("#C2A06A", "#8A7149"), red: M("#B8322B", "#9A2A24"),
  pumpkin: M("#DA7A26", "#A85C1C"), marigold: M("#E8A020", "#B07818"), rose: M("#C23A50", "#95293C"),
  pine: M("#3E6B3A", "#2E5A2C"), blue: M("#2F5C9A", "#284E83"), gold: M("#E2B227", "#B88F1C"),
  olive: M("#5F6B3A", "#4B552E"), leather: M("#7A4E2D", "#5E3B22"), cream: M("#F1E6C8", "#B2A88E"),
  steel: M("#8C949B", "#6B737A"),
  /* a ship's hull: dark slate by day, so it stands out against the pale sea, and pale by night, so it stands out against the dark one (measured: 3:1 or more against the water in both) */
  hull: M("#2E3942", "#C4CCD2"), lit: M("#F6CF72", "#F2C25A"),
  /* the Art place's black lacquer frame (release 253) */
  lacquer: M("#24201D", "#48423C"),
};
/* The window glass outside: sky by day, lamplight by night. */
const SINGLE = {
  "q-win": ["#CFE6EE", "#F2C25A"], "q-win-hi": ["#EEF7FA", "#FFE7A0"], "q-win-lo": ["#9FC4D3", "#C98A2E"],
  "q-sheen": ["rgba(255,255,255,.4)", "rgba(255,255,255,.12)"],
  /* the line of an object (the isometric rooms' edges): near-black by day, a deepened tone at night.
     The mark, the characters and key legends keep --q-ink. */
  "vb-line": ["#2B2219", "#77716A"],
  /* grounding (iso/kit.mjs): the cast shadow a thing throws on what it stands on, the tight contact
     shadow at its base (drawn over the cast, so the two together are darkest at the base), and the
     occlusion band where a wall meets the floor. Ink by day; by night a shadow is black and denser,
     or it would not part from a dark floor or the dark page (1.15:1 at the base, measured). */
  "q-cast": ["rgba(43,34,25,.17)", "rgba(0,0,0,.36)"],
  "q-contact": ["rgba(43,34,25,.2)", "rgba(0,0,0,.42)"],
  "q-ao": ["rgba(43,34,25,.2)", "rgba(0,0,0,.38)"],
  /* the materials' highlights (iso/kit.mjs QM): warm metal (brass, gold, copper), cool metal (iron,
     steel), and the pale streak across glass */
  "q-shine-warm": ["rgba(255,244,205,.6)", "rgba(255,236,180,.42)"],
  "q-shine-cool": ["rgba(255,255,255,.42)", "rgba(230,236,242,.3)"],
  "q-glass-streak": ["rgba(255,255,255,.55)", "rgba(235,245,250,.35)"],
  /* the dark page (iso/kit.mjs): a window seen from inside shows the sky, day blue and night a deep blue
     with a soft glow at its head (q-win stays the lamplit pane seen from outside); a dark machine catches a rim of light on its upper-left edges; a lamp lays a warm pool */
  "q-pane": ["#CFE6EE", "#243B63"], "q-pane-hi": ["#EEF7FA", "#33507F"], "q-pane-lo": ["#9FC4D3", "#1A2B4A"],
  "q-pane-glow": ["rgba(255,255,255,.5)", "rgba(150,182,226,.5)"],
  "q-rim": ["rgba(255,255,255,0)", "rgba(222,228,236,.62)"],
  "q-lamp-pool": ["rgba(255,206,104,.42)", "rgba(255,190,84,.34)"],
};
const THEMES = { light: theme("light"), dark: theme("dark") };
export const ROOM_WALLS = ["canvas", "wood", "woodDark", "stone", "plaster"], ROOM_FLOORS = ["floor", "wood", "stone", "clay", "grass"]; // grass: the courtyard's lawn sinks with the floors at night, not above them
/* at night, as relative luminance: a wall's face between these two, the floor's top at most this */
export const WALL_NIGHT = [0.085, 0.13], FLOOR_NIGHT = 0.042;
const mat3 = (k, mode) => (QMAT[k] || VB[k])[mode];
const relLum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.replace("#", "").slice(i - 1, i + 1), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
/* Every variable, light and dark. */
function allVars(mode) {
  const v = {};
  v["q-ink"] = THEMES[mode].ink; v["q-paper"] = THEMES[mode].paper;
  for (const src of [VB, QMAT]) for (const [k, m] of Object.entries(src)) { const [hi, b, lo] = m[mode]; v[`vb-${k}-hi`] = hi; v[`vb-${k}`] = b; v[`vb-${k}-lo`] = lo; }
  for (const [k, s] of Object.entries(VBS)) v[`vb-${k}`] = s[mode === "light" ? 0 : 1];
  for (const [k, s] of Object.entries(SINGLE)) v[k] = s[mode === "light" ? 0 : 1];
  /* the room's own surfaces (iso/room.mjs): by day the material itself. By night every wall comes to one
     band of value (a dark wood lifts, a pale plaster sinks) and the floor sinks to one value under them, so a dark room reads floor, then wall,
     then the lit faces of what stands in it (iso/kit-check.mjs measures it) */
  // move a material's three tones together toward white or black until the chosen tone reaches lum
  const toward = (t, k, to, lum) => { const up = to === "#FFFFFF"; let a = 0, b = 1; for (let i = 0; i < 24; i++) { const f = (a + b) / 2; if ((relLum(mix(t[k], to, f)) < lum) === up) a = f; else b = f; } return t.map((c) => mix(c, to, b)); };
  const night = (t, k, lo, hi) => (mode === "light" ? t : relLum(t[k]) < lo ? toward(t, k, "#FFFFFF", lo) : relLum(t[k]) > hi ? toward(t, k, "#000000", hi) : t);
  for (const k of ROOM_WALLS) { const t = night(mat3(k, mode), 1, ...WALL_NIGHT); ["-hi", "", "-lo"].forEach((x, i) => { v[`q-wall-${k}${x}`] = t[i]; }); }
  for (const k of ROOM_FLOORS) { const t = night(mat3(k, mode), 0, 0, FLOOR_NIGHT); ["-hi", "", "-lo"].forEach((x, i) => { v[`q-floor-${k}${x}`] = t[i]; }); }
  return v;
}
export const VARS = { light: allVars("light"), dark: allVars("dark") };
const decl = (mode, names) => names.map((n) => `--${n}:${VARS[mode][n]}`).join(";");
/* The variables a drawing uses. */
export const usedVars = (s) => [...new Set([...s.matchAll(/var\(--((?:vb|q)-[a-zA-Z0-9-]+)\)/g)].map((m) => m[1]))].filter((n) => VARS.light[n] != null).sort();
/* For a standalone .svg: only the variables it uses, the viewer's theme,
   and no motion when the device asks for less. */
export function fileStyle(body, motionCss = "") {
  const n = usedVars(body + motionCss);
  return `<style>svg{${decl("light", n)}}@media (prefers-color-scheme:dark){svg{${decl("dark", n)}}}${body.includes('class="qv"') ? `.qv{${decl("light", n)}}` : ""}${motionCss}${motionCss ? "@media (prefers-reduced-motion:reduce){*{animation:none!important}}" : ""}</style>`;
}
/* For the board: every variable on .ql (light) and .qd (dark). */
export const boardCss = () => { const n = Object.keys(VARS.light); return `.ql{${decl("light", n)}}.qd{${decl("dark", n)}}.qv{${decl("light", n)}}`; };

export const bandHex = (id) => (BANDANAS.find((b) => b.id === id) || {}).color || id || "#1F8585";
export const BAND_IDS = BANDANAS.filter((b) => b.color).map((b) => b.id);

/* ---- the detail ladder --------------------------------------------- */
export let TIER = 2;
export function atTier(t, fn) { const was = TIER; TIER = t; try { return fn(); } finally { TIER = was; } }

/* ---- ids ----------------------------------------------------------- */
let N = 0, PRE = "q";
export const uid = (p = "x") => `${PRE}${p}${++N}`;
export function idSpace(pre) { PRE = pre; N = 0; }

/* ---- geometry ------------------------------------------------------- */
export const ell = (cx, cy, rx, ry = rx) => `M${r2(cx - rx)},${r2(cy)}a${r2(rx)},${r2(ry)} 0 1 0 ${r2(2 * rx)},0a${r2(rx)},${r2(ry)} 0 1 0 ${r2(-2 * rx)},0Z`;
export const rect = (x, y, w, h, r = 0) => {
  if (!r) return `M${r2(x)},${r2(y)}h${r2(w)}v${r2(h)}h${r2(-w)}Z`;
  r = Math.min(r, w / 2, h / 2);
  const a = (dx, dy) => `a${r2(r)},${r2(r)} 0 0 1 ${r2(dx)},${r2(dy)}`, hw = r2(w - 2 * r), vh = r2(h - 2 * r);
  return `M${r2(x + r)},${r2(y)}${hw ? `h${hw}` : ""}${a(r, r)}${vh ? `v${vh}` : ""}${a(-r, r)}${hw ? `h${-hw}` : ""}${a(-r, -r)}${vh ? `v${-vh}` : ""}${a(r, -r)}Z`;
};
export const poly = (pts) => "M" + pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join("L") + "Z";
export const line = (pts) => "M" + pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join("L");
export function smooth(pts, closed = true) {
  const n = pts.length, P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${r2(pts[0][0])},${r2(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += `C${r2(p1[0] + (p2[0] - p0[0]) / 6)},${r2(p1[1] + (p2[1] - p0[1]) / 6)} ${r2(p2[0] - (p3[0] - p1[0]) / 6)},${r2(p2[1] - (p3[1] - p1[1]) / 6)} ${r2(p2[0])},${r2(p2[1])}`;
  }
  return closed ? d + "Z" : d;
}
export const star = (cx, cy, R, r = R * 0.42, n = 5, rot = -90) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = ((rot + i * 180 / n) * Math.PI) / 180, q = i % 2 ? r : R; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }));
export const heart = (cx, cy, w) => { const k = w / 20; return `M${r2(cx)},${r2(cy + 8 * k)}C${r2(cx - 12 * k)},${r2(cy)} ${r2(cx - 10 * k)},${r2(cy - 9 * k)} ${r2(cx - 4.5 * k)},${r2(cy - 9 * k)}C${r2(cx - 2 * k)},${r2(cy - 9 * k)} ${r2(cx)},${r2(cy - 7 * k)} ${r2(cx)},${r2(cy - 5 * k)}C${r2(cx)},${r2(cy - 7 * k)} ${r2(cx + 2 * k)},${r2(cy - 9 * k)} ${r2(cx + 4.5 * k)},${r2(cy - 9 * k)}C${r2(cx + 10 * k)},${r2(cy - 9 * k)} ${r2(cx + 12 * k)},${r2(cy)} ${r2(cx)},${r2(cy + 8 * k)}Z`; };
/* points along a hanging string */
export const sagAt = (x0, y0, x1, y1, sag, u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)];

/* ---- color --------------------------------------------------------- */
/* A material: a token name, or [hi, base, lo] fixed (a bandana, a
   ribbon, a book's cloth: bandTones of the one color). */
export const tones = (m) => Array.isArray(m) ? m : typeof m === "string" && m.startsWith("#") ? bandTones(m) : [`var(--vb-${m}-hi)`, `var(--vb-${m})`, `var(--vb-${m}-lo)`];
export const C = (m, k = 1) => tones(m)[k];
export const INK = "var(--q-ink)", PAPER = "var(--q-paper)";

/* ---- shading -------------------------------------------------------- */
/* sh(d, material, { lo: [dx, dy], hi: [dx, dy] }): the form with its
   planes. lo defaults to [1.6, 1.6], hi to [1, 1], scaled by o.k. */
/* The keyline: a thing shown alone on the page gets an outline where its
   form meets the ground (STANDARD, section 2), in the theme's ink, so it
   reads at 3:1 on both themes. keyed(fn) draws fn and lays, under it,
   every form it drew, stroked: only the outer half shows. Never in a
   room or outside, where the scene is the ground. */
let KEY = null;
const KW = 2.4;
export function keyed(fn, kw = KW) {
  let body = fn();
  // the shadows a thing casts go under its keyline, so they never dull it
  const shadows = []; body = body.replace(/<path data-shadow="1"[^>]*\/>/g, (m) => { shadows.push(m); return ""; });
  return shadows.join("") + `<g data-part="ink" fill="${INK}" stroke="${INK}" stroke-width="${kw}" stroke-linejoin="round" stroke-linecap="round">${keyCopy(body, kw)}</g>` + body;
}
/* The keyline: the drawing's own elements, so it follows every turn and
   every sway; glows, shadows, overlays, masks and the nested mark
   dropped; each form filled with ink and stroked a little wider. */
export function keyCopy(b, kw = KW) {
  // what lives only in the keyline (a cut-out's outline) shows there
  b = b.replace(/<g data-keyonly="1" display="none"><svg id="([^"]+)"[\s\S]*?<\/svg><\/g>/g, (m, kid) => `<use href="#${kid}"/>`);
  b = b.replace(/<g data-in="1">[\s\S]*?<\/g><!--in-->/g, "").replace(/<defs>[\s\S]*?<\/defs>/g, "").replace(/<(radialGradient|linearGradient|clipPath|mask)\b[\s\S]*?<\/\1>/g, "").replace(/<svg\b[\s\S]*?<\/svg>/g, "");
  return b.replace(/<(path|use)\b([^>]*?)\/>/g, (m, tag, a) => {
    if (!/ d="|href=/.test(a)) return m;
    // glass and water, though clear, are the thing's form: they keep it
    const clear = /fill="var\(--vb-(glass|water)[^"]*\)"/.test(a);
    if ((!clear && /opacity/.test(a)) || /mask=|class="glow"|fill="(url\(#[^"]*glow|rgba|var\(--vb-(shadow|shaft|star|text-line|sun)\)|var\(--q-sheen\)|#fff")/.test(a) || /stroke="rgba/.test(a)) return "";
    const none = /fill="none"/.test(a), w = parseFloat((a.match(/stroke-width="([^"]*)"/) || [0, 0])[1]);
    if (none && !w) return "";
    a = a.replace(/ (fill|stroke|stroke-width|stroke-linecap|stroke-linejoin|data-part)="[^"]*"/g, "");
    return `<${tag}${a}${none ? ` fill="none"` : ""}${w ? ` stroke-width="${r2(w + kw)}"` : ""}/>`;
  }).replace(/ class="(lamp-bulb)"/g, "").replace(/ fill-opacity="[^"]*"/g, "").replace(/<g[^>]*><\/g>/g, "");
}
const keep = () => {};
export function sh(d, mat, o = {}) {
  const [H, B, L] = tones(mat), k = o.k ?? 1;
  const lo = o.lo === 0 ? null : (o.lo || [1.6, 1.6]).map((v) => v * k);
  const hi = o.hi === 0 ? null : (o.hi || [1, 1]).map((v) => v * k);
  const a = o.attr || "";
  if (TIER === 0 || (!lo && !hi)) { keep(`<path d="${d}"${/transform="[^"]*"/.test(a) ? " " + a.match(/transform="[^"]*"/)[0] : ""}/>`); return `<path d="${d}" fill="${B}"${a}/>`; }
  const id = uid("s");
  keep(`<use href="#${id}"/>`);
  let defs = `<path id="${id}" d="${d}"${o.defAttr || ""}/>`, out = `<use href="#${id}" fill="${B}"${a}/>`;
  if (lo) { defs += `<mask id="${id}l"><use href="#${id}" fill="#fff"/><use href="#${id}" transform="translate(${r2(-lo[0])} ${r2(-lo[1])})"/></mask>`; out += `<use href="#${id}" fill="${L}" mask="url(#${id}l)"/>`; }
  if (hi && TIER >= 2) { defs += `<mask id="${id}h"><use href="#${id}" fill="#fff"/><use href="#${id}" transform="translate(${r2(hi[0])} ${r2(hi[1])})"/></mask>`; out += `<use href="#${id}" fill="${H}" mask="url(#${id}h)"/>`; }
  return `<defs>${defs}</defs>${out}`;
}
/* A flat fill. */
const lit = (c) => /^(var|url|#|rgb|none)/.test(c);
export const fl = (d, fill, extra = "") => { if (!/opacity/.test(extra) && !/^(var\(--vb-(shadow|shaft|star|glow|text-line))|url|rgba|none/.test(fill)) keep(`<path d="${d}"${(extra.match(/ transform="[^"]*"/) || [""])[0]}/>`); return `<path d="${d}" fill="${lit(fill) ? fill : C(fill)}"${extra}/>`; };
/* A fill only from a tier up. */
export const at = (t, s) => (TIER >= t ? s : "");
/* A line in the world: a string, a rope, a wire. */
export const ln = (d, color, w = 0.8, extra = "") => { if (!/opacity|dasharray/.test(extra) && !/^rgba/.test(color)) keep(`<path d="${d}" fill="none" stroke-width="${r2(w + KW)}"/>`); return `<path d="${d}" fill="none" stroke="${lit(color) ? color : C(color)}" stroke-width="${r2(w)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`; };
/* Kept inside a shape. */
export function inside(d, body) { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; }
/* The contact shadow where a thing meets what it stands on (section 3). */
export const contact = (cx, cy, rx, ry = 1.6) => `<path data-shadow="1" d="${ell(cx, cy, rx, ry)}" fill="var(--vb-shadow)"/>`;
/* A shadow cast on the wall behind a hung thing: the shape, moved down
   and right, in the wall's shade. */
export const castOn = (d, dx = 1.4, dy = 1.2) => at(1, `<path data-shadow="1" d="${d}" fill="var(--vb-shadow)" transform="translate(${dx} ${dy})"/>`);
/* Light: a soft radial glow. Light, not form, so a gradient is right. */
export function glow(cx, cy, r, color = "#FFD978", a = 0.6, id = uid("glow")) {
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="${a}"/><stop offset=".5" stop-color="${color}" stop-opacity="${r2(a * 0.4)}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><path class="glow" d="${ell(cx, cy, r, r)}" fill="url(#${id})"/>`;
}
/* Metal and glass may have a gradient of two or three stops (section 3). */
export function metal(d, mat = "brass", dir = [0, 0, 1, 1]) {
  if (TIER < 2) return sh(d, mat);
  const [H, B, L] = tones(mat), id = uid("m");
  return `<linearGradient id="${id}" x1="${dir[0]}" y1="${dir[1]}" x2="${dir[2]}" y2="${dir[3]}"><stop offset="0" stop-color="${H}"/><stop offset=".55" stop-color="${B}"/><stop offset="1" stop-color="${L}"/></linearGradient><path d="${d}" fill="url(#${id})"/>`;
}
/* The hard glint on metal and glass. */
export const glint = (d) => at(2, `<path d="${d}" fill="#fff" fill-opacity=".55"/>`);

/* A part that lies wholly inside another form needs no keyline. */
export const within = (s) => `<g data-in="1">${s}</g><!--in-->`;
/* A pattern's many pieces of one color as one path, at the place of the
   first: for patterns, whose pieces of one color never overlap. */
export function mergeFills(s) {
  const groups = new Map();
  const out = s.replace(/<path d="([^"]*)" fill="([^"]*)"\/>/g, (m, d, f) => { if (groups.has(f)) { groups.get(f).push(d); return ""; } groups.set(f, [d]); return `\u0000${f}\u0000`; });
  return out.replace(/\u0000([^\u0000]*)\u0000/g, (m, f) => `<path d="${groups.get(f).join("")}" fill="${f}"/>`);
}
/* ---- batched shading -------------------------------------------------
   Many boxes of one material (stones, planks, books) in three paths, not
   three per box: the bases, the lo planes (an L along the bottom and the
   right) and the hi planes (an L along the top and the left). A box with
   its own color (a book's cloth) takes the standard's mix as an overlay:
   black at 22 percent is exactly the base mixed 22 percent toward black,
   and white at 18 percent the base mixed 18 percent toward white. */
export const LO_OVER = "rgba(0,0,0,.22)", HI_OVER = "rgba(255,255,255,.18)";
const loL = (x, y, w, h, dx, dy) => dy < 0.3 ? rect(x + w - dx, y, dx, h) : dx < 0.3 ? rect(x, y + h - dy, w, dy) : `M${r2(x + w - dx)},${r2(y)}H${r2(x + w)}V${r2(y + h)}H${r2(x)}V${r2(y + h - dy)}H${r2(x + w - dx)}Z`;
const hiL = (x, y, w, h, dx, dy) => dy < 0.3 ? rect(x, y, dx, h) : dx < 0.3 ? rect(x, y, w, dy) : `M${r2(x)},${r2(y)}H${r2(x + w)}V${r2(y + dy)}H${r2(x + dx)}V${r2(y + h)}H${r2(x)}Z`;
export function boxes(list, mat, lo = [1.2, 1.2], hi = [0.7, 0.7]) {
  const base = new Map(); let L = "", Hh = "", own = false;
  for (const [x, y, w, h, c] of list) {
    if (w <= 0 || h <= 0) continue;
    const key = c || ""; if (c) own = true;
    base.set(key, (base.get(key) || "") + rect(x, y, w, h));
    keep(`<path d="${rect(x, y, w, h)}"/>`);
    if (TIER >= 1 && lo) L += loL(x, y, w, h, Math.min(lo[0], w / 2), Math.min(lo[1], h / 2));
    if (TIER >= 2 && hi) Hh += hiL(x, y, w, h, Math.min(hi[0], w / 3), Math.min(hi[1], h / 3));
  }
  let s = [...base].map(([c, d]) => `<path d="${d}" fill="${c || C(mat)}"/>`).join("");
  if (L) s += `<path d="${L}" fill="${own ? LO_OVER : C(mat, 2)}"/>`;
  if (Hh) s += `<path d="${Hh}" fill="${own ? HI_OVER : C(mat, 0)}"/>`;
  return s;
}

/* ---- shared parts --------------------------------------------------- */
/* A board of wood: the plank with its grain. */
export function plank(x, y, w, h, mat = "wood", o = {}) {
  let s = sh(rect(x, y, w, h, o.r ?? Math.min(1.2, h / 3)), mat, { lo: o.lo || [0, Math.min(1.6, h * 0.3)], hi: o.hi || [0, Math.min(1, h * 0.2)] });
  if (TIER >= 2 && o.grain !== false && w > 10) s += `<path d="${rect(x + w * 0.18, y + h * 0.45, w * 0.3, Math.max(0.3, h * 0.08))}" fill="${C(mat, 2)}" fill-opacity=".5"/>`;
  return s;
}
/* A book standing, its spine toward us: the cloth, two bands of gilt.
   Gilt is the cloth mixed 62 percent toward gold, as an overlay. */
const GILT = "rgba(233,204,116,.62)";
export function book(x, by, w, h, color, lean = 0) {
  let s = boxes([[x, by - h, w, h, color]], null, [Math.min(1.6, w * 0.25), 0], [Math.min(1, w * 0.15), 0]);
  if (TIER >= 1 && w > 2.4) s += `<path d="${rect(x + w * 0.12, by - h + h * 0.12, w * 0.76, Math.max(0.5, h * 0.05))}${rect(x + w * 0.12, by - h * 0.2, w * 0.76, Math.max(0.5, h * 0.05))}" fill="${GILT}"/>`;
  return lean ? `<g transform="rotate(${lean} ${r2(x + w)} ${by})">${s}</g>` : s;
}
/* A row of books from x to x1 on the line by. */
export function bookRow(x, x1, by, hMax, seed = 0) {
  const list = []; let n = seed, g = "";
  while (x < x1 - 3) {
    const w = Math.min(x1 - x, 2.6 + ((n * 7) % 4) * 0.6), h = hMax * (0.74 + ((n * 11) % 9) / 34);
    list.push([x, by - h, w, h, SPINES[n % SPINES.length]]);
    if (TIER >= 1 && w > 2.4) g += rect(x + w * 0.12, by - h * 0.88, w * 0.76, Math.max(0.5, h * 0.05)) + rect(x + w * 0.12, by - h * 0.2, w * 0.76, Math.max(0.5, h * 0.05));
    x += w + 0.3; n++;
  }
  return boxes(list, null, [1.2, 0], [0.6, 0]) + (g ? `<path d="${g}" fill="${GILT}"/>` : "");
}
/* A clay pot. */
export const pot = (cx, by, w, h, mat = "clay") => sh(poly([[cx - w / 2, by - h], [cx + w / 2, by - h], [cx + w * 0.36, by], [cx - w * 0.36, by]]), mat, { lo: [1.2, 0], hi: [0.8, 0] })
  + sh(rect(cx - w / 2 - 0.8, by - h - 2.4, w + 1.6, 2.6, 0.8), mat, { lo: [0, 0.8], hi: 0 });
/* Leaves: pointed blades from a root along an angle, each in two halves
   either side of the midrib, the half toward the light in the base, the
   other in shade. Many leaves are two paths (no masks): a palm of forty
   leaves stays small. list: [x, y, angle, length, width]. */
export function leaves(list, mat = "leaf") {
  // a leaf is a few units long: a tenth of a unit is enough, written
  // relative to its root
  const r1 = (v) => Math.round(v * 10) / 10;
  let A = "", B = "";
  for (const [x, y, ang, len, wid] of list) {
    const a = (ang * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const tx = r1(ux * len), ty = r1(uy * len), m1 = [r1(ux * len * 0.45 + nx * wid), r1(uy * len * 0.45 + ny * wid)], m2 = [r1(ux * len * 0.45 - nx * wid), r1(uy * len * 0.45 - ny * wid)];
    const M = `M${r1(x)},${r1(y)}`, half = (m) => `${M}q${m[0]},${m[1]} ${tx},${ty}z`;
    const shade1 = nx + ny > 0;
    if (TIER === 0) { A += `${M}q${m1[0]},${m1[1]} ${tx},${ty}q${r1(m2[0] - tx)},${r1(m2[1] - ty)} ${-tx},${-ty}z`; continue; }
    A += half(shade1 ? m2 : m1); B += half(shade1 ? m1 : m2);
  }
  return (A ? fl(A, C(mat)) : "") + (B ? fl(B, C(mat, 2)) : "");
}
export const leaf = (x, y, ang, len, wid, mat = "leaf") => leaves([[x, y, ang, len, wid]], mat);
/* A frond: leaflets either side of a curved rib (fern, palm). */
export function frondParts(x, y, ang, len, n = 6, droop = 0.25) {
  const a = (ang * Math.PI) / 180, list = [];
  const pt = (u) => [x + Math.cos(a) * len * u, y + Math.sin(a) * len * u + droop * len * u * u];
  const [ex, ey] = pt(1);
  const rib = `M${r2(x)},${r2(y)}Q${r2(pt(0.5)[0])},${r2(pt(0.5)[1] - droop * len * 0.1)} ${r2(ex)},${r2(ey)}`;
  for (let i = 1; i <= n; i++) { const u = i / (n + 1), [px, py] = pt(u), l = len * 0.32 * (1 - u * 0.6); list.push([px, py, ang - 55, l, l * 0.22], [px, py, ang + 55, l, l * 0.22]); }
  return { rib, list, w: Math.max(0.5, len * 0.03) };
}
export function fronds(specs, mat = "leaf") {
  const parts = specs.map((f) => frondParts(...f));
  return parts.map((p) => ln(p.rib, C(mat, 2), p.w)).join("") + leaves(parts.flatMap((p) => p.list), mat);
}
export const frond = (x, y, ang, len, n = 6, mat = "leaf", droop = 0.25) => fronds([[x, y, ang, len, n, droop]], mat);
/* Fire: three tongues of flame (vector-best's fire colors). */
export function flame(cx, by, h, w = h * 0.45, cls = "") {
  // a teardrop leaning a little with the draft: three nested tongues
  const f = (k, c) => `<path d="M${r2(cx - w * k)},${r2(by)}C${r2(cx - w * k)},${r2(by - h * 0.5 * k)} ${r2(cx - w * 0.1 * k)},${r2(by - h * 0.62 * k)} ${r2(cx + w * 0.15 * k)},${r2(by - h * k)}C${r2(cx + w * 0.35 * k)},${r2(by - h * 0.6 * k)} ${r2(cx + w * k)},${r2(by - h * 0.45 * k)} ${r2(cx + w * k)},${r2(by)}C${r2(cx + w * k)},${r2(by + w * 0.55 * k)} ${r2(cx - w * k)},${r2(by + w * 0.55 * k)} ${r2(cx - w * k)},${r2(by)}Z" fill="${c}"/>`;
  return `<g${cls ? ` class="${cls}"` : ""} style="transform-origin:${r2(cx)}px ${r2(by)}px">${f(1, FIRE[2])}${f(0.68, FIRE[1])}${TIER >= 1 ? f(0.38, FIRE[0]) : ""}</g>`;
}
/* Trophies (the first board's three shapes, decision 13). cx, by: the
   foot; k: the size (1 is about 22 units tall). Rare (decision 14): a
   medal gets a laurel, a cup and a plaque a red star. */
export function cup(cx, by, k = 1, rare = false) {
  const S = (x, y) => `${r2(cx + x * k)},${r2(by + y * k)}`;
  const bowl = `M${S(-7, -21)}L${S(7, -21)}C${S(7, -13)} ${S(4, -9)} ${S(1.6, -8)}L${S(1.6, -5)}L${S(-1.6, -5)}L${S(-1.6, -8)}C${S(-4, -9)} ${S(-7, -13)} ${S(-7, -21)}Z`;
  const handles = `M${S(-7, -19)}C${S(-12, -19)} ${S(-12, -12)} ${S(-6, -11.5)}L${S(-5.6, -13)}C${S(-9.6, -13.6)} ${S(-9.4, -17.4)} ${S(-7, -17.4)}ZM${S(7, -19)}C${S(12, -19)} ${S(12, -12)} ${S(6, -11.5)}L${S(5.6, -13)}C${S(9.6, -13.6)} ${S(9.4, -17.4)} ${S(7, -17.4)}Z`;
  return fl(handles, "brass") + sh(bowl, "brass", { lo: [2 * k, 1 * k], hi: [1.2 * k, 0.8 * k] })
    + at(2, `<path d="M${S(-4.6, -19.6)}C${S(-4.6, -15)} ${S(-3.4, -12.4)} ${S(-1.6, -10.8)}L${S(-2.6, -10.6)}C${S(-4.8, -12.4)} ${S(-5.8, -15)} ${S(-5.8, -19.6)}Z" fill="#fff" fill-opacity=".45"/>`)
    + sh(rect(cx - 5 * k, by - 5 * k, 10 * k, 5 * k, 0.8 * k), "woodDark", { lo: [0.8 * k, 0.8 * k], hi: [0.5 * k, 0.5 * k] })
    + (rare ? sh(star(cx, by - 15 * k, 3.4 * k), "red", { lo: [0.5 * k, 0.5 * k], hi: 0 }) : "");
}
export function medal(cx, by, ribbon = "#C8372D", k = 1, rare = false) {
  const rb = bandTones(ribbon), P = (x, y) => [cx + x * k, by + y * k];
  let s = sh(poly([P(-6, -22), P(-1, -22), P(1.5, -11), P(-2.5, -11)]), rb, { lo: [0.8 * k, 0], hi: 0 })
    + sh(poly([P(1, -22), P(6, -22), P(2.5, -11), P(-1.5, -11)]), rb, { lo: [0.8 * k, 0], hi: [0.5 * k, 0] });
  if (rare) { const L = []; for (const side of [-1, 1]) for (let i = 0; i < 5; i++) { const a = (side < 0 ? 200 : -20) + side * -i * 30, rad = (a * Math.PI) / 180; L.push([cx + Math.cos(rad) * 8.4 * k, by - 7 * k + Math.sin(rad) * 8.4 * k, a + side * 100, 3.6 * k, 1.1 * k]); } s += leaves(L); }
  /* a small wooden stand under the disc, so the medal stands on its
     shelf rather than floating over it */
  s += sh(poly([P(-4.6, 0), P(4.6, 0), P(3, -3.2), P(-3, -3.2)]), "woodDark", { lo: [0, 0.6 * k], hi: [0, 0.4 * k] });
  s += sh(ell(cx, by - 7 * k, 6 * k), "brass", { lo: [1.6 * k, 1.6 * k], hi: [0.9 * k, 0.9 * k] })
    + fl(ell(cx, by - 7 * k, 3.2 * k), "brass-lo") + at(1, fl(star(cx, by - 7 * k, 2.6 * k), C("brass", 0)));
  return s;
}
export function plaque(cx, by, k = 1, rare = false) {
  return sh(rect(cx - 8 * k, by - 22 * k, 16 * k, 22 * k, 2 * k), "woodDark", { lo: [1.4 * k, 1.4 * k], hi: [0.9 * k, 0.9 * k] })
    + metal(rect(cx - 5 * k, by - 18 * k, 10 * k, 7 * k, 0.8 * k), "brass")
    + fl(rect(cx - 4 * k, by - 8 * k, 8 * k, 1.3 * k), C("brass", 2)) + fl(rect(cx - 3 * k, by - 5.4 * k, 6 * k, 1 * k), C("brass", 2))
    + (rare ? sh(star(cx, by - 14.5 * k, 2.6 * k), "red", { lo: [0.4 * k, 0.4 * k], hi: 0 }) : "");
}
/* A pennant on a staff, in a bandana's color. */
/* Where each flag and pennant was drawn, in the drawing's units, since
   the last flagsMove(): the outside (kinds.mjs sceneBody) keeps the
   Roof place's thing and the country flag clear of the kind's own flags.
   A flag that stands where the Roof place's thing goes (the owner,
   November 30, 2026: "the birdhouse covers my flag") is moved to the
   thing's right, its pole run down behind the building to `bottom`, so
   it reads as a pole planted behind the roof at every kind and step:
   flagsMove({ at: Set of the flags' order, x, bottom }) asks for that,
   and the moved flags are kept in FLAGS_BEHIND for the scene to draw
   under the building. */
export const FLAGS_DRAWN = [];
export const FLAGS_BEHIND = [];
let FLAG_MOVE = null;
export function flagsMove(m = null) { FLAG_MOVE = m; FLAGS_DRAWN.length = 0; FLAGS_BEHIND.length = 0; }
/* A moved flag is drawn in two parts: its long pole behind the building,
   and in front its cloth with the pole's top, so the cloth shows even
   in a tree's leaves. */
const moved = (box, draw) => {
  const i = FLAGS_DRAWN.length;
  FLAGS_DRAWN.push(box);
  if (FLAG_MOVE && FLAG_MOVE.at.has(i)) { FLAGS_BEHIND.push(draw(FLAG_MOVE.x, FLAG_MOVE.bottom, "pole")); return draw(FLAG_MOVE.x, null, "front"); }
  return draw(null, null);
};
/* The cloth of a kind's flag carries data-q-fixed="flag-cloth", the part
   no thing may cover; its pole may stand behind a roof. */
export function pennant(x, y, color, h = 14, w = 12) {
  const t = bandTones(bandHex(color));
  return moved({ x: x - 1, y: y - 1.2, w: w + 1.6, h: h + 1.2 }, (nx, bottom, part) => {
    const X = nx ?? x, H = bottom != null ? bottom - y : part === "front" ? 9 : h;
    const pole = fl(rect(X - 0.6, y, 1.2, H), "woodDark");
    if (part === "pole") return `<g data-q-fixed="flag-pole">${pole}</g>`;
    return `<g data-q-fixed="flag">` + pole + fl(ell(X, y, 1.1), "brass")
      + `<g data-q-fixed="flag-cloth">` + sh(`M${r2(X + 0.6)},${r2(y + 1)}Q${r2(X + w * 0.5)},${r2(y + 1.6)} ${r2(X + w)},${r2(y + 3.8)}Q${r2(X + w * 0.5)},${r2(y + 5)} ${r2(X + 0.6)},${r2(y + 7)}Z`, t, { lo: [0, 1], hi: [0, 0.6] }) + `</g></g>`;
  });
}
/* A glass pane with its sheen; fill: a token or a view's body. */
export function pane(x, y, w, h, body = null) {
  return (body ? "" : `<path d="${rect(x, y, w, h)}" fill="var(--q-win)"/>`) + inside(rect(x, y, w, h), (body || `<path d="${rect(x, y + h * 0.55, w, h * 0.45)}" fill="var(--q-win-lo)"/>`)
    + `<path d="${poly([[x, y + h * 0.4], [x + w * 0.4, y], [x + w * 0.62, y], [x, y + h * 0.62]])}" fill="var(--q-sheen)"/>`);
}
/* A window from outside: frame, panes lit by night, a sill. */
export function winOut(x, y, w, h, o = {}) {
  const fr = o.frame || "woodDark";
  let s = sh(rect(x - 1.4, y - 1.4, w + 2.8, h + 2.8, o.arch ? w / 2 + 1.4 : 0.8), fr, { lo: [0.8, 0.8], hi: [0.5, 0.5] });
  const g = o.arch ? `M${r2(x)},${r2(y + h)}V${r2(y + w / 2)}a${r2(w / 2)},${r2(w / 2)} 0 0 1 ${r2(w)},0V${r2(y + h)}Z` : rect(x, y, w, h);
  s += inside(g, `<path d="${rect(x, y, w, h)}" fill="var(--q-win)"/><path d="${rect(x, y + h * 0.6, w, h * 0.4)}" fill="var(--q-win-lo)"/>` + at(1, `<path d="${poly([[x, y + h * 0.5], [x + w * 0.5, y], [x + w * 0.7, y], [x, y + h * 0.7]])}" fill="var(--q-sheen)"/>`));
  if (o.bars !== false && w > 5) s += fl(rect(x + w / 2 - 0.4, y, 0.8, h), C(fr)) + (h > 6 ? fl(rect(x, y + h / 2 - 0.4, w, 0.8), C(fr)) : "");
  if (o.sill !== false) s += sh(rect(x - 2, y + h + 1, w + 4, 1.6, 0.4), fr, { lo: [0, 0.6], hi: 0 });
  return s;
}
/* A round window, a porthole. */
export function porthole(cx, cy, r, mat = "brass") {
  return sh(ell(cx, cy, r + 1.4), mat, { lo: [0.8, 0.8], hi: [0.5, 0.5] }) + inside(ell(cx, cy, r), `<path d="${ell(cx, cy, r)}" fill="var(--q-win)"/><path d="${rect(cx - r, cy + r * 0.2, 2 * r, r)}" fill="var(--q-win-lo)"/>` + at(1, `<path d="${poly([[cx - r, cy], [cx, cy - r], [cx + r * 0.4, cy - r], [cx - r, cy + r * 0.4]])}" fill="var(--q-sheen)"/>`));
}
/* A door from outside. */
export function doorOut(x, y, w, h, mat = "woodDark", o = {}) {
  const d = o.arch ? `M${r2(x)},${r2(y + h)}V${r2(y + w / 2)}a${r2(w / 2)},${r2(w / 2)} 0 0 1 ${r2(w)},0V${r2(y + h)}Z` : rect(x, y, w, h, 0.6);
  let s = sh(d, mat, { lo: [1, 0.6], hi: [0.6, 0.4] });
  if (TIER >= 2 && w > 6) for (let i = 1; i < 3; i++) s += fl(rect(x + (w * i) / 3 - 0.2, y + (o.arch ? w / 2 : 1), 0.4, h - (o.arch ? w / 2 : 1) - 0.5), C(mat, 2));
  return s + fl(ell(x + w * 0.78, y + h * 0.56, Math.max(0.5, w * 0.07)), "brass");
}
/* A log wall: round logs stacked, the ends showing on the left. */
export function logs(x, y, w, n, h = 5, mat = "wood") {
  let s = "";
  for (let i = 0; i < n; i++) {
    const yy = y + i * h;
    s += sh(rect(x, yy, w, h, h / 2), mat, { lo: [0, h * 0.3], hi: [0, h * 0.18] });
    if (TIER >= 1) s += sh(ell(x + h * 0.4, yy + h / 2, h * 0.55, h * 0.5), mat, { lo: [0.5, 0.5], hi: 0 }) + at(2, fl(ell(x + h * 0.4, yy + h / 2, h * 0.24), C(mat, 0)));
  }
  return s;
}
/* A plank wall: upright boards. */
export function boards(x, y, w, h, mat = "wood", step = 5) {
  const list = []; for (let xx = x; xx < x + w - 0.5; xx += step) list.push([xx, y, Math.min(step, x + w - xx) - 0.5, h]);
  return fl(rect(x, y, w, h), C(mat, 2)) + boxes(list, mat, [Math.min(1.2, step * 0.22), 0], [Math.min(0.7, step * 0.14), 0]);
}
/* Stone blocks in courses, each its own block with its planes. */
export function stones(x, y, w, h, mat = "stone", ch = 5, cw = 9) {
  const list = [];
  for (let r = 0, yy = y; yy < y + h - 0.4; r++, yy += ch) {
    const hh = Math.min(ch, y + h - yy);
    for (let xx = x - (r % 2 ? cw / 2 : 0); xx < x + w - 0.4; xx += cw) { const x0 = Math.max(x, xx), x1 = Math.min(x + w, xx + cw); if (x1 - x0 > 0.6) list.push([x0 + 0.25, yy + 0.25, x1 - x0 - 0.5, hh - 0.5]); }
  }
  return fl(rect(x, y, w, h), C(mat, 2)) + boxes(list, mat, [Math.min(1, cw * 0.12), Math.min(1, ch * 0.18)], [Math.min(0.6, cw * 0.08), Math.min(0.6, ch * 0.12)]);
}
/* A thatched roof: the triangle and its layers of straw. */
export function thatch(x0, x1, yBase, yTop, mat = "straw", cx = (x0 + x1) / 2) {
  const d = poly([[x0, yBase], [cx, yTop], [x1, yBase]]);
  let s = sh(d, mat, { lo: [1.4, 1.4], hi: [1, 1] });
  if (TIER >= 1) { let o = ""; for (let k = 1; k < 4; k++) { const t = k / 4, y = yTop + (yBase - yTop) * t, xl = cx - (cx - x0) * t, xr = cx + (x1 - cx) * t; o += poly([[xl, y], [xr, y], [xr - 0.6, y + 0.9], [xl + 0.6, y + 0.9]]); } s += `<path d="${o}" fill="${C(mat, 2)}"/>`; }
  return s;
}
/* A gable roof with an overhang: the lit face and the eave's shade. */
export function gable(x0, x1, yBase, yTop, mat = "woodDark", cx = (x0 + x1) / 2) {
  return sh(poly([[x0, yBase], [cx, yTop], [x1, yBase], [x1 - 2, yBase + 1.6], [x0 + 2, yBase + 1.6]]), mat, { lo: [1.2, 1.4], hi: [0.8, 0.8] });
}
/* Smoke from a chimney, three soft puffs (motion: class "smoke"). */
export const smoke = (x, y, cls = "") => at(1, `<g${cls ? ` class="${cls}"` : ""} fill="var(--vb-stone-hi)" fill-opacity=".7">${[[0, 0, 2], [2, -4, 2.6], [0.6, -9, 3.2]].map(([dx, dy, r]) => `<path d="${ell(x + dx, y + dy, r, r * 0.8)}"/>`).join("")}</g>`);
/* Trees for outside. */
export function pine(x, by, h, w = h * 0.36, snow = false) {
  let s = fl(rect(x - h * 0.03, by - h * 0.2, h * 0.06, h * 0.2), "woodDark");
  for (let i = 0; i < 3; i++) {
    const ty = by - h * 0.16 - i * h * 0.24, tw = w * (1 - i * 0.24), th = h * 0.42;
    s += fl(poly([[x, ty - th], [x - tw, ty], [x, ty + 1]]), "pine") + fl(poly([[x, ty - th], [x + tw, ty], [x, ty + 1]]), C("pine", 2));
    if (TIER >= 2) s += fl(poly([[x, ty - th], [x - tw * 0.4, ty - th * 0.5], [x - tw * 0.2, ty - th * 0.48]]), C("pine", 0));
    if (snow) s += fl(poly([[x, ty - th], [x - tw * 0.34, ty - th * 0.62], [x, ty - th * 0.7], [x + tw * 0.34, ty - th * 0.62]]), "snow");
  }
  return s;
}
export function palm(x, by, h, lean = 1) {
  const top = [x - 6 * lean, by - h];
  let s = ln(`M${x},${by}Q${r2(x + 2 * lean)},${r2(by - h * 0.55)} ${r2(top[0])},${r2(top[1])}`, C("woodDark"), h * 0.07);
  if (TIER >= 1) for (let i = 1; i < 6; i++) { const u = i / 6; s += ln(`M${r2(x + (top[0] - x) * u * u - h * 0.03)},${r2(by - h * u)}h${r2(h * 0.06)}`, C("woodDark", 2), 0.5); }
  return s + fronds([[-160, 0.5], [-110, 0.45], [-60, 0.45], [-15, 0.5], [165, 0.34]].map(([a, l]) => [top[0], top[1], a, h * l, 3, 0.35]), "leaf");
}
export function broadleaf(x, by, h, w = h * 0.5, mat = "leaf") {
  return fl(poly([[x - h * 0.04, by], [x - h * 0.03, by - h * 0.5], [x + h * 0.03, by - h * 0.5], [x + h * 0.05, by]]), "woodDark")
    + sh(smooth([[x - w, by - h * 0.5], [x - w * 0.8, by - h * 0.85], [x - w * 0.2, by - h], [x + w * 0.5, by - h * 0.95], [x + w, by - h * 0.62], [x + w * 0.7, by - h * 0.38], [x, by - h * 0.34], [x - w * 0.7, by - h * 0.36]]), mat, { lo: [2, 2], hi: [1.2, 1.2] });
}
export const bush = (x, by, w, mat = "leaf") => sh(smooth([[x - w, by], [x - w * 0.9, by - w * 0.5], [x - w * 0.3, by - w * 0.8], [x + w * 0.4, by - w * 0.7], [x + w, by - w * 0.3], [x + w * 0.9, by]]), mat, { lo: [1.2, 1.2], hi: [0.8, 0.8] });
export const rock = (x, by, w, h = w * 0.6, mat = "stone") => sh(smooth([[x - w, by], [x - w * 0.8, by - h * 0.7], [x - w * 0.1, by - h], [x + w * 0.7, by - h * 0.8], [x + w, by]]), mat, { lo: [1.2, 1.2], hi: [0.8, 0.8] });
export const cloud = (x, y, w) => at(1, `<path d="M${r2(x)},${r2(y)}c${r2(w * 0.1)},${r2(-w * 0.2)} ${r2(w * 0.4)},${r2(-w * 0.24)} ${r2(w * 0.5)},${r2(-w * 0.06)}c${r2(w * 0.14)},${r2(-w * 0.12)} ${r2(w * 0.36)},${r2(-w * 0.06)} ${r2(w * 0.4)},${r2(w * 0.1)}c${r2(w * 0.14)},0 ${r2(w * 0.16)},${r2(w * 0.16)} ${r2(w * 0.03)},${r2(w * 0.17)}h${r2(-w * 0.86)}c${r2(-w * 0.14)},0 ${r2(-w * 0.13)},${r2(-w * 0.2)} ${r2(-w * 0.07)},${r2(-w * 0.21)}z" fill="var(--vb-campSky-hi)"/>`);
/* Water with ripples. */
export function water(x, y, w, h, mat = "water") {
  let s = `<path d="${rect(x, y, w, h)}" fill="${C(mat)}"/>` + fl(rect(x, y, w, 1.4), C(mat, 0));
  if (TIER >= 1) { let o = ""; for (let i = 0; i < Math.floor(w / 14); i++) { const xx = x + 4 + i * 14 + ((i * 5) % 7), yy = y + 4 + ((i * 7) % Math.max(1, h - 6)); o += rect(xx, yy, 6 + (i % 3) * 2, 0.7); } s += `<path d="${o}" fill="${C(mat, 0)}"/>`; }
  return s;
}
/* Cloth in the wind: a flag's two edges as the same number of points at
   every phase, the wave travelling from the pole to the fly and pulling
   the fly in a little at each crest (vector-best's cloth, scenes2.mjs,
   made self-contained). It is written with no outside names, so the
   board hands this very function to anime.js to make the frames of the
   wave (decision 70): one drawing, still or moving. */
export function clothPath(x0, y0, L, H, ph, amp) {
  const N = 8, A = 1.5 * amp, r = (v) => Math.round(v * 100) / 100;
  const wv = (u, p) => A * Math.pow(u, 0.85) * Math.sin(2 * Math.PI * (1.1 * u - p));
  const top = [], bot = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = x0 + L * u - amp * 0.9 * u * (1 + Math.cos(2 * Math.PI * (1.1 * u - ph))) / 2;
    top.push([x, y0 + wv(u, ph) + 0.6 * u]); bot.push([x, y0 + H * (1 - 0.08 * u) + wv(u, ph - 0.04)]);
  }
  const seg = (pts) => { let d = ""; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; d += "C" + r(p1[0] + (p2[0] - p0[0]) / 6) + "," + r(p1[1] + (p2[1] - p0[1]) / 6) + " " + r(p2[0] - (p3[0] - p1[0]) / 6) + "," + r(p2[1] - (p3[1] - p1[1]) / 6) + " " + r(p2[0]) + "," + r(p2[1]); } return d; };
  const rb = bot.slice().reverse();
  return "M" + r(top[0][0]) + "," + r(top[0][1]) + seg(top) + "L" + r(rb[0][0]) + "," + r(rb[0][1]) + seg(rb) + "Z";
}
/* Any cloth flag: its cloth waves, and what is printed on it (stripes,
   a canton) is clipped to the cloth, so it waves too. */
export function flagCloth(x0, y0, w, H, mat, overlay = "") {
  const body = sh(clothPath(x0, y0, w, H, 0.15, 0.7), mat, { lo: [0, 1.2], hi: [0, 0.6], defAttr: ` data-cloth="${x0},${y0},${w},${H}"` });
  if (!overlay) return body;
  const id = (body.match(/<path id="([^"]+)"/) || [])[1], c = uid("c");
  return body + (id ? `<clipPath id="${c}"><use href="#${id}"/></clipPath><g clip-path="url(#${c})">${overlay}</g>` : "");
}
/* A flag on a pole in a bandana's color. Still, it hangs at phase 0.15
   in a light air; data-cloth tells the page how to wave it. */
export function flagPole(x, by, h, color, w = 16) {
  const t = bandTones(bandHex(color)), y = by - h;
  return moved({ x: x - 1.4, y: y - 1.8, w: w + 2.4, h }, (nx, bottom, part) => {
    const X = nx ?? x, Hh = bottom != null ? bottom - y : part === "front" ? 11 : h, x0 = r2(X + 0.8), y0 = r2(y + 1);
    const pole = sh(rect(X - 0.8, y, 1.6, Hh, 0.6), "steel", { lo: [0.5, 0], hi: 0 });
    if (part === "pole") return `<g data-q-fixed="flag-pole">${pole}</g>`;
    return `<g data-q-fixed="flag">` + pole + fl(ell(X, y - 0.4, 1.4), "brass")
      + `<g data-q-fixed="flag-cloth">` + flagCloth(x0, y0, w, 9, t) + `</g></g>`;
  });
}
/* Your picture in a frame: the master mark (art/phase0/mark.mjs, the
   two-eyed L2 the owner approved), its ink and paper the theme's. The
   mark keeps its own rule at small sizes: the second eye only where it is
   2 px wide or more as shown, so px (the head's size on screen) picks the
   mark's own drawing for that size. Nothing of the face is redrawn here. */
let MARKMOD = null;
let MARKGEOM = null;
export async function loadMark() { MARKMOD = await import("../phase0/mark.mjs"); MARKGEOM = await import("../parts/geom.mjs"); }
const scoped = (svg, pre) => svg.replace(/ id="([^"]+)"/g, ` id="${pre}$1"`).replace(/(href="#|url\(#)([^")]+)/g, `$1${pre}$2`);
const markSvg = (t, px) => { if (!MARKMOD) throw new Error("call loadMark() first"); return MARKMOD.mark(t, { cut: "head", size: Math.max(16, Math.round(px)) }); };
const place = (svg, x, y, s) => svg.replace(/ width="\d+" height="\d+"/, "").replace(/ aria-hidden="true"/, "").replace("<svg ", `<svg x="${r2(x)}" y="${r2(y)}" width="${r2(s)}" height="${r2(s)}" `);
export function markAt(x, y, s, px = s * 2) {
  const svg = scoped(markSvg("light", px), uid("k")).replace(/(fill|stroke)="#111111"/g, `$1="${INK}"`).replace(/(fill|stroke)="#FFFFFF"/g, `$1="${PAPER}"`);
  return `<g data-part="ink">${place(svg, x, y, s)}</g>`;
}
/* The mark as a cut-out (the gorilla weather vane): its fur cut from a
   material and its face pierced through, from the same paths. */
export function markCut(x, y, s, mat = "iron", px = s * 2) {
  const t = { name: "light", dark: false, ground: "#FFFFFF", card: "#FFFFFF", ink: "#FFFFFF", paper: "#000000" };
  const id = uid("k");
  // a cut-out needs no finer than a tenth of the mark's unit
  const svg = scoped(MARKGEOM.compactSvg(markSvg(t, px), 1), id);
  // its keyline: the mark's own fur outline (the first path of the mark),
  // drawn only in the keyline, so the cut-out reads on the page too
  // every part in the mark's ink (fur, bandana, tails, their strokes):
  // all but the paper and the clips
  const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1];
  const k = parseFloat((vb || "0 0 45").split(" ")[2]) / s, sw = r2(KW * k);
  const parts = [...svg.replace(/<clipPath[\s\S]*?<\/clipPath>/g, "").matchAll(/<path\b([^>]*)>/g)].map((m) => m[1]).filter((a) => !/fill="#000000"/.test(a) && / d="/.test(a)).map((a) => {
    const d = a.match(/ d="([^"]+)"/)[1], w = parseFloat((a.match(/stroke-width="([^"]+)"/) || [0, 0])[1]);
    return /fill="none"/.test(a) ? `<path d="${d}" fill="none" stroke-width="${r2(w + KW * k)}"/>` : `<path d="${d}" stroke-width="${sw}"/>`;
  }).join("");
  const keyOnly = parts ? `<g data-keyonly="1" display="none"><svg id="${id}f" x="${r2(x)}" y="${r2(y)}" width="${r2(s)}" height="${r2(s)}" viewBox="${vb}">${parts}</svg></g>` : "";
  return keyOnly + `<mask data-mark="1" id="${id}m" maskUnits="userSpaceOnUse" x="${r2(x)}" y="${r2(y)}" width="${r2(s)}" height="${r2(s)}">${place(svg, x, y, s)}</mask><path d="${rect(x, y, s, s)}" fill="${C(mat)}" mask="url(#${id}m)"/>`;
}

/* ---- motion (board 2, decision 67) ----------------------------------
   Short CSS loops on classes the drawings carry. Each has a still that
   reads alone: with less motion asked for, every animation stops and
   the drawing as drawn is the still (decision 68). The single plays (the
   lamp, the page, the shine) run once and stay at their end. */
export const MOTION_RULES = [
  ".sway{animation:q-sway 2.4s ease-in-out infinite alternate}@keyframes q-sway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}",
  ".flicker{animation:q-flick .9s linear infinite}@keyframes q-flick{0%,100%{transform:scale(1,1)}25%{transform:scale(1.07,.9)}50%{transform:scale(.94,1.08)}75%{transform:scale(1.04,.95)}}",
  ".fire-glow,.beam{animation:q-glow .9s ease-in-out infinite alternate}@keyframes q-glow{from{opacity:.7}to{opacity:1}}",
  /* steam: each wisp rises, widens a little and fades, one after the
     other (a mug, a kettle); still, the wisps stand at their middle */
  ".steam{animation:q-steam 2.6s ease-out infinite}@keyframes q-steam{0%{transform:translateY(4px) scaleX(.8);opacity:0}30%{opacity:1}100%{transform:translateY(-9px) scaleX(1.15);opacity:0}}",
  ".smoke{animation:q-smoke 3s ease-out infinite}@keyframes q-smoke{0%{transform:translateY(2px);opacity:0}30%{opacity:1}100%{transform:translateY(-8px);opacity:0}}",
  /* the country flag's cloth, waving a little in a light air */
  ".wave{animation:q-wave 3.2s ease-in-out infinite alternate}@keyframes q-wave{from{transform:skewY(-4deg) scaleX(.96)}to{transform:skewY(3deg) scaleX(1)}}",
  /* a fish's slow swim (a sleeping pet's breath is the page's own,
     quarters.css) */
  ".swim{animation:q-swim 5s ease-in-out infinite alternate}@keyframes q-swim{from{transform:translateX(-3px)}to{transform:translateX(3px)}}",
  ".twinkle{animation:q-tw 1.6s ease-in-out infinite alternate}@keyframes q-tw{from{opacity:.35}to{opacity:1}}",
  ".rain{animation:q-rain 1.2s linear infinite}.snow{animation:q-rain 6s linear infinite}@keyframes q-rain{to{transform:translate(var(--dx,0),var(--dy,0))}}",
  ".prop{animation:q-prop .35s linear infinite}@keyframes q-prop{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.15)}}",
  ".lamp-light{animation:q-lamp .7s ease-out 1 both}@keyframes q-lamp{from{opacity:0}}",
  ".page-turn{animation:q-page .9s ease-in-out .4s 1 both}@keyframes q-page{0%{transform:scaleX(1)}50%{transform:scaleX(0)}100%{transform:scaleX(-1)}}",
  ".shine-host{animation:q-shine 1.1s ease-in-out .3s 2}@keyframes q-shine{50%{filter:brightness(1.55)}}",
  ".burst{animation:q-burst var(--t,3s) ease-out infinite}@keyframes q-burst{0%{transform:scale(.15);opacity:0}12%{opacity:1}70%{opacity:.9}100%{transform:scale(1);opacity:0}}",
];
export const MOTION_CSS = MOTION_RULES.join("");
/* Only the loops a drawing uses (a file stays small). */
export const motionFor = (body) => MOTION_RULES.filter((r) => [...r.matchAll(/\.([a-z][\w-]*)[{,]/g)].some((m) => body.includes(`class="${m[1]}"`))).join("");
export const REDUCED_CSS = "@media (prefers-reduced-motion:reduce){*{animation:none!important}}";
