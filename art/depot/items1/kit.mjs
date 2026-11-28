/* The kit every phase 2 item is drawn with (art/STANDARD.md): tokens,
   the three tones, the edge line, the paper halo, the detail ladder, and
   today's mark to wear things on.

   A drawing names colors as tokens, never as hex:
     @ink, @paper            the theme's ink and paper
     @olive, @olive.hi, @olive.lo, @olive.ln
                             a material's base, highlight, shadow, edge
     @sky.q2                 a background hue, quiet level 0 (faint) to 4
   resolve() turns them into one theme's colors (the board, the checks);
   classify() turns them into classes with a light and a dark rule, so a
   file follows the viewer's theme on its own (the site, a standalone
   .svg). Nothing else carries a color. */

import { theme, MATERIALS, ITEM_MATERIALS, SCENE_HUES, FIXED, mix, contrast, GROUNDS } from "../../tokens.mjs";
import { shape } from "../../vector-best/shade.mjs";
import { compactSvg } from "../../parts/geom.mjs";
import { MARK_HEAD, MARK_BANDANA, faceParts } from "../../../lib/og/picture.js";

export { shape };
export const f = (n) => { const r = Math.round(n * 100) / 100; return Object.is(r, -0) ? "0" : String(r); };
export const rad = (d) => (d * Math.PI) / 180;
export const pol = (cx, cy, r, deg) => [cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))];

/* ---- tokens ---- */
const BASES = { ...Object.fromEntries(Object.entries(MATERIALS)), ...ITEM_MATERIALS,
  coin: [FIXED.coinBrass, FIXED.coinBrass], rank: [FIXED.rankBrass, FIXED.rankBrass],
  ...Object.fromEntries(Object.entries(FIXED.bandana).map(([k, v]) => [`band${k[0].toUpperCase()}${k.slice(1)}`, [v, v]])) };
export const MATERIAL_NAMES = Object.keys(BASES);
const G = { light: GROUNDS.light, dark: GROUNDS.dark };

/* The edge line: the base pushed toward ink in light, toward a warm
   light in dark, just far enough to stand 3.2:1 from both grounds. */
const toHsl = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l]; const d = mx - mn, s = d / (1 - Math.abs(2 * l - 1)); const hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(hh * 60 + 360) % 360, s, l]; };
const fromHsl = ([h, s, l]) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return "#" + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("").toUpperCase(); };
/* The edge line: the base's own hue, at least a little saturated, its
   lightness moved down (light) or up (dark) just far enough to stand
   3.2:1 from both grounds. */
function edge(base, th) {
  const [h, s0, l0] = toHsl(base), s = Math.max(s0, 0.28);
  const step = th === "light" ? -0.02 : 0.02;
  let l = th === "light" ? Math.min(l0 - 0.12, 0.5) : Math.max(l0 + 0.1, 0.5);
  for (let k = 0; k < 60; k++, l += step) {
    const c = fromHsl([h, s, Math.max(0.04, Math.min(0.96, l))]);
    if (contrast(c, G[th].page) >= 3.2 && contrast(c, G[th].card) >= 3.2) return c;
  }
  return fromHsl([h, s, th === "light" ? 0.1 : 0.9]);
}
const QUIET = { light: [0.9, 0.8, 0.68, 0.54, 0.38], dark: [0.88, 0.8, 0.7, 0.62, 0.57] };
export function color(name, v, th) {
  const t = theme(th);
  if (name === "ink") return t.ink;
  if (name === "paper") return t.paper;
  if (name === "ground") return t.ground;
  if (SCENE_HUES[name] && v && v[0] === "q") { const k = +(v || "q2").slice(1); return mix(SCENE_HUES[name], t.ground, QUIET[th][k]); }
  const b = BASES[name];
  if (!b) throw new Error(`no token ${name}`);
  const base = b[th === "light" ? 0 : 1];
  if (!v) return base;
  // the three tones keep the base's hue and saturation: the highlight 18
  // percent of the way to white, the shadow 22 percent of the way to black
  const [hh, ss, ll] = toHsl(base);
  if (v === "hi") return fromHsl([hh, ss, ll + (1 - ll) * 0.18]);
  if (v === "lo") return fromHsl([hh, ss, ll * 0.78]);
  if (v === "ln") return edge(base, th);
  if (v === "dk") return fromHsl([hh, ss, ll * 0.55]);   // a deep detail: a hole, a slot
  throw new Error(`no variant ${v}`);
}
const TOK = /@([A-Za-z]+)(?:\.(hi|lo|ln|dk|q[0-4]))?/g;
export const resolve = (svg, th) => svg.replace(TOK, (m, n, v) => color(n, v, th));
export const T = (m) => [`@${m}.hi`, `@${m}`, `@${m}.lo`];

/* Every fill, stroke and stop color that is a token becomes a class
   named for its token, and each token a custom property, light and dark.
   The names are the same in every file, so files inlined on one page
   agree. */
export function classify(svg) {
  const used = new Map();
  const name = (n, v) => `${n}${v ? "-" + v : ""}`;
  const out = svg.replace(/<([a-zA-Z]+)((?:\s[^>]*?)?)(\/?)>/g, (all, tag, attrs, sl) => {
    const cls = [];
    const a = attrs.replace(/\s(fill|stroke|stop-color)="@([A-Za-z]+)(?:\.(hi|lo|ln|dk|q[0-4]))?"/g, (m, at, n, v) => {
      const p = at === "fill" ? "f" : at === "stroke" ? "s" : "c", t = name(n, v);
      used.set(`${p}|${t}`, [at, n, v]); cls.push(`gi-${p}-${t}`); return "";
    });
    if (!cls.length) return all;
    return `<${tag} class="${cls.join(" ")}"${a}${sl}>`;
  });
  const toks = new Map();
  for (const [, [, n, v]] of used) if (n !== "ink" && n !== "paper") toks.set(name(n, v), [n, v]);
  const vars = (th) => [...toks].map(([t, [n, v]]) => `--gi-${t}:${color(n, v, th)}`).join(";");
  const ip = (th) => th === "light" ? "--ink-c:var(--ink,#111111);--paper-c:var(--paper,#FFFFFF)" : "--ink-c:var(--ink,#EDEDED);--paper-c:var(--paper,#111111)";
  const rules = [...used].map(([k, [at, n, v]]) => { const [p, t] = k.split("|"); return `.gi-${p}-${t}{${at}:var(--${n === "ink" || n === "paper" ? n + "-c" : "gi-" + t})}`; }).join("");
  const dark = `${ip("dark")}${toks.size ? ";" + vars("dark") : ""}`;
  const style = `<style>svg{${ip("light")}${toks.size ? ";" + vars("light") : ""}}`
    + `@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) svg,svg:root:not([data-theme="light"]){${dark}}}`
    + `[data-theme="dark"] svg{${dark}}${rules}</style>`;
  return { svg: out, style };
}

/* A standalone item file: classes and one style element. */
export function fileSvg(svg, title) {
  // transforms written short: places and turns to a tenth, scales to a hundredth
  svg = svg.replace(/ transform="([^"]*)"/g, (m, t) => ` transform="${t.replace(/(translate|rotate)\(([^)]*)\)/g, (mm, fn, a) => `${fn}(${a.split(/[ ,]+/).map((v) => String(Math.round(+v * 10) / 10)).join(" ")})`)}"`);
  const { svg: s, style } = classify(compactSvg(svg, 1));
  return s.replace(/^<svg([^>]*)>/, (m, a) => `<svg${a}><title>${title}</title>${style}`);
}

/* ---- the detail ladder (art/STANDARD.md, section 4) ----
   L0: a picture at 48 px and under: base and shadow, no edge line, no fine detail.
   L1: up to about 150 px (the Depot's card): base, shadow, the key highlight, the edge.
   L2: larger: full detail. */
export const lodFor = (px) => (px < 64 ? 0 : px < 150 ? 1 : 2);

/* ---- a drawing: halos first, then edge lines, then the forms ---- */
export class Draw {
  constructor(L = 2, { halo = 7, line = 2.4 } = {}) { this.L = L; this.haloW = halo; this.lineW = L === 0 ? 0 : line; this.h = []; this.o = []; this.b = []; this.defs = []; this.cache = new Map(); }
  /* Keep something in <defs> once, by a key; returns its id. */
  once(key, make) { if (!this.cache.has(key)) { const id = uid("d"); this.cache.set(key, id); this.defs.push(make(id)); } return this.cache.get(key); }
  /* A shape kept once: its outline, and its body in three tones (with
     its own edge line under it when selfLine is a width). */
  sym(d, m, lo, hi, tier, selfLine = 0, lineOf = m, inner = "") {
    const pid = this.once("p" + d, (id) => `<path id="${id}" d="${d}"/>`);
    const [H, B, Lo] = Array.isArray(m) ? m : T(m);
    const crescent = (fill, dx, dy) => { const mk = this.once(`m${pid}|${f(dx)}|${f(dy)}`, (id) => `<mask id="${id}"><use href="#${pid}" fill="#fff"/><use href="#${pid}" fill="#000" transform="translate(${f(dx)} ${f(dy)})"/></mask>`); return `<use href="#${pid}" fill="${fill}" mask="url(#${mk})"/>`; };
    const bid = this.once(`b${pid}|${m}|${lo}|${hi}|${tier}|${selfLine}|${inner}`, (id) => `<g id="${id}">${selfLine ? `<use href="#${pid}" fill="@${lineOf}.ln" stroke="@${lineOf}.ln" stroke-width="${f(selfLine)}" stroke-linejoin="round"/>` : ""}<use href="#${pid}" fill="${B}"/>${tier >= 1 && lo ? crescent(Lo, -lo[0], -lo[1]) : ""}${tier >= 2 && hi ? crescent(H, hi[0], hi[1]) : ""}${inner}</g>`);
    return { pid, bid };
  }
  /* m: a material name (or three fills); o.lo, o.hi: the shift of the
     shadow and the highlight ([dx, dy], light from the top left);
     o.halo, o.line: false to leave them off; o.tr: a transform;
     o.own: the edge line drawn with the shape, so a shape laid over
     another keeps its own edge (leaves, coins). */
  part(d, m, o = {}) {
    const tier = this.L === 0 ? (o.lo ? 1 : 0) : 2;
    // the light is the world's, top left: a turned or scaled part has its
    // shadow and highlight shifts turned back into its own units (to the
    // nearest 45 degrees, so turned copies still share a shape)
    if (o.tr && /rotate|scale/.test(o.tr) && !o.local) {
      const rot = +((o.tr.match(/rotate\(([-\d.]+)/) || [])[1] || 0), sc = +((o.tr.match(/scale\(([-\d.]+)/) || [])[1] || 1);
      const q = Math.round(rot / 45) * 45 * Math.PI / 180, back = (v) => v && [(v[0] * Math.cos(q) + v[1] * Math.sin(q)) / sc, (-v[0] * Math.sin(q) + v[1] * Math.cos(q)) / sc].map((x) => Math.round(x * 100) / 100);
      o = { ...o, lo: back(o.lo), hi: back(o.hi), local: true };
    }
    const lw = this.lineW * (o.lineK || 1);
    const own = o.own && o.line !== false && this.lineW ? lw : 0;
    const { pid, bid } = this.sym(d, m, o.lo, this.L >= 1 ? o.hi : null, tier, own, o.lineOf || m, o.inner || "");
    const tr = o.tr ? ` transform="${o.tr}"` : "";
    if (o.halo !== false && this.haloW) this.h.push([f(this.haloW * (o.haloK || 1)), `<use href="#${pid}"${tr}/>`]);
    if (o.line !== false && this.lineW && !own) this.o.push([`${o.lineOf || m}|${f(lw)}`, `<use href="#${pid}"${tr}/>`]);
    this.b.push(`<use href="#${bid}"${tr}/>`);
    return this;
  }
  /* A compound part: several parts built once (build gets a drawing
     that shares this one's defs) and placed as one, its halos, edges and
     forms each a single reference. */
  compound(key, tr, build) {
    const k = "cmp" + key;
    if (!this.cache.has(k)) {
      const sub = new Draw(this.L, { halo: this.haloW, line: this.lineW }); sub.defs = this.defs; sub.cache = this.cache;
      build(sub);
      const ids = {};
      for (const [part, html] of [["h", sub.groupH()], ["o", sub.groupO()], ["b", sub.b.join("")]]) if (html) { ids[part] = uid("q"); this.defs.push(`<g id="${ids[part]}">${html}</g>`); }
      this.cache.set(k, ids);
    }
    const ids = this.cache.get(k), t = tr ? ` transform="${tr}"` : "";
    if (ids.h) this.h.push([null, `<use href="#${ids.h}"${t}/>`]);
    if (ids.o) this.o.push([null, `<use href="#${ids.o}"${t}/>`]);
    if (ids.b) this.b.push(`<use href="#${ids.b}"${t}/>`);
    return this;
  }
  /* A disc: one unit circle kept once, placed and scaled. */
  disc(x, y, r, m, o = {}) {
    const k = 1 / r, sc = (v) => (v ? [v[0] * k, v[1] * k] : v);
    return this.part("M-1,0 a1,1 0 1 0 2,0 a1,1 0 1 0 -2,0 Z", m, { ...o, local: true, tr: `translate(${f(x)} ${f(y)}) scale(${f(r)})`, lo: sc(o.lo), hi: sc(o.hi), haloK: (o.haloK || 1) * k, lineK: (o.lineK || 1) * k });
  }
  /* a plain fill on top: a detail, a seam, a legend */
  add(s, minL = 0) { if (this.L >= minL) this.b.push(s); return this; }
  /* a stroked line on top, in a material's tone */
  stroke(d, c, w, minL = 0, extra = "") { if (this.L >= minL) this.b.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`); return this; }
  /* Halos, then edge lines, then the forms; halos and lines grouped by
     their stroke, so each placed copy is only a reference. */
  static group(list, open) { let out = "", cur = undefined, buf = ""; const m = new Map(); const raw = []; for (const [k, u] of list) { if (k === null) raw.push(u); else m.set(k, (m.get(k) || "") + u); } return [...m].map(([k, u]) => open(k) + u + "</g>").join("") + raw.join(""); }
  groupH() { return Draw.group(this.h, (w) => `<g fill="@paper" stroke="@paper" stroke-width="${w}" stroke-linejoin="round">`); }
  groupO() { return Draw.group(this.o, (k) => { const [m, w] = k.split("|"); return `<g fill="@${m}.ln" stroke="@${m}.ln" stroke-width="${w}" stroke-linejoin="round">`; }); }
  out() { return (this.defs.length ? `<defs>${this.defs.join("")}</defs>` : "") + this.groupH() + this.groupO() + this.b.join(""); }
}
/* A line with a paper halo under it: a cord, a pole, a strap's edge. */
export const cordLine = (d, c, w, L = 2, halo = 2.5) => `<path d="${d}" fill="none" stroke="@paper" stroke-width="${f(w + 2 * halo)}" stroke-linecap="round" stroke-linejoin="round"/>`
  + (L >= 1 && !c.slice(1).includes(".") ? `<path d="${d}" fill="none" stroke="${c}.ln" stroke-width="${f(w + 1.6)}" stroke-linecap="round" stroke-linejoin="round"/>` : "")
  + `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---- shapes ---- */
export const C = { cx: 338, cy: 158, r: 88 };
export const RING = { r0: 88, r1: 104, mid: 96, w: 16 };
export const circ = (cx, cy, r) => `M${f(cx - r)},${f(cy)} a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0 Z`;
export const annulus = (r0 = RING.r0, r1 = RING.r1, cx = C.cx, cy = C.cy) => `M${f(cx - r1)},${f(cy)} a${r1},${r1} 0 1 0 ${2 * r1},0 a${r1},${r1} 0 1 0 ${-2 * r1},0 Z M${f(cx - r0)},${f(cy)} a${r0},${r0} 0 1 1 ${2 * r0},0 a${r0},${r0} 0 1 1 ${-2 * r0},0 Z`;
/* A band of the ring from angle a0 to a1 (degrees, clockwise from three o'clock). */
export function ringSeg(a0, a1, r0 = RING.r0, r1 = RING.r1) {
  const [x0, y0] = pol(C.cx, C.cy, r1, a0), [x1, y1] = pol(C.cx, C.cy, r1, a1), [x2, y2] = pol(C.cx, C.cy, r0, a1), [x3, y3] = pol(C.cx, C.cy, r0, a0);
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${f(x0)},${f(y0)} A${r1},${r1} 0 ${big} 1 ${f(x1)},${f(y1)} L${f(x2)},${f(y2)} A${r0},${r0} 0 ${big} 0 ${f(x3)},${f(y3)} Z`;
}
export const arcD = (r, a0, a1, cx = C.cx, cy = C.cy) => { const [x0, y0] = pol(cx, cy, r, a0), [x1, y1] = pol(cx, cy, r, a1); return `M${f(x0)},${f(y0)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f(x1)},${f(y1)}`; };
export const rr = (x, y, w, h, r = 0) => {
  r = Math.min(r, w / 2, h / 2);
  // a straight side shorter than a quarter unit of the grid is no side: round it off
  if (r && (w - 2 * r < 0.7 || h - 2 * r < 0.7)) r = Math.min(w, h) / 2;
  if (!r) return `M${f(x)},${f(y)} H${f(x + w)} V${f(y + h)} H${f(x)} Z`;
  const H = w - 2 * r > 0.01, V = h - 2 * r > 0.01, a = `A${f(r)},${f(r)} 0 0 1`;
  return `M${f(x + r)},${f(y)}${H ? ` H${f(x + w - r)}` : ""} ${a} ${f(x + w)},${f(y + r)}${V ? ` V${f(y + h - r)}` : ""} ${a} ${f(x + w - r)},${f(y + h)}${H ? ` H${f(x + r)}` : ""} ${a} ${f(x)},${f(y + h - r)}${V ? ` V${f(y + r)}` : ""} ${a} ${f(x + r)},${f(y)} Z`;
};
export const poly = (pts) => "M" + pts.map(([x, y]) => `${f(x)},${f(y)}`).join(" L") + " Z";
export const starD = (cx, cy, r, inner = 0.42, n = 5, rot = -90) => poly(Array.from({ length: 2 * n }, (_, k) => pol(cx, cy, k % 2 ? r * inner : r, rot + k * (180 / n))));
/* A smooth closed shape through points (Catmull-Rom). */
export function blob(pts, closed = true) {
  const n = pts.length, P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return closed ? d + " Z" : d;
}
/* A transform string for a part placed at x, y, turned and scaled. */
export const at = (x, y, r = 0, s = 1) => `translate(${f(x)} ${f(y)})${r ? ` rotate(${f(r)})` : ""}${s !== 1 ? ` scale(${f(s)})` : ""}`;
/* A deterministic random sequence, so a drawing is the same every run. */
export const rng = (seed = 7) => { let r = seed; return () => (r = (r * 9301 + 49297) % 233280) / 233280; };

let ID = 0;
export const uid = (p = "i") => `${p}${(++ID).toString(36)}`;

/* ---- today's mark, to wear things on ----
   The mark's head cut in its 512 units (lib/og/picture.js), drawn as the
   site draws it, with layers for what a person wears: behind the
   picture, inside it, the frame, at the neck. band: a fabric (a function
   that gives fills for the band, its line and its shadow) or null for
   today's ink band. */
export const VB = "204 20 268 268";
export function wear(o = {}) {
  const id = uid("w");
  const L = o.L ?? 2;
  let defs = `<clipPath id="${id}c"><circle cx="${C.cx}" cy="${C.cy}" r="${C.r}"/></clipPath>`;
  let bandFill = "@ink", lineFill = "@paper", bandShade = null;
  if (o.band) { const b = o.band(L, id); defs += b.defs; bandFill = b.band; lineFill = b.line; bandShade = b.shade; }
  const fill = (cls) => (cls === "ink" ? "@ink" : cls === "paper" ? "@paper" : cls === "band-line" ? lineFill : bandFill);
  const parts = [...MARK_HEAD, ...MARK_BANDANA, ...faceParts("original")];
  let body = "";
  for (const [pid, cls, d] of parts) {
    // a fabric band gets a paper keyline where it lies on the fur, as every worn piece has its halo
    if (o.band && cls === "band") body += `<path d="${d}" fill="@paper" stroke="@paper" stroke-width="${L === 0 ? 5 : 3}" stroke-linejoin="round"/>`;
    if (bandShade && cls === "band") body += shape(d, [lineFill, fill(cls), bandShade], { lo: [2.6, 3.4], tier: 1 });
    else body += `<path d="${d}" fill="${fill(cls)}"/>`;
  }
  const s = `<defs>${defs}</defs>${(o.behind || []).join("")}<circle cx="${C.cx}" cy="${C.cy}" r="${C.r}" fill="@paper"/>`
    + `<g clip-path="url(#${id}c)">${body}${(o.body || []).join("")}</g>${o.frame || ""}${(o.neck || []).join("")}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.vb || VB}" width="${o.size || 268}" height="${o.size || 268}" aria-hidden="true">${s}</svg>`;
}
/* A piece on its own, as its file holds it: the same 512 units, no mark. */
export const alone = (body, vb = VB, size = 268) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`;

/* A cursor cell in a line of text, as the typing test shows it: fs is
   the text's size in px; the cell's capitals (y 12 to 38) match the
   font's (about 0.72 em). */
export function cursorLine(cellSvg, fs = 30, before = "the quiet ri", after = "ver runs past") {
  const k = (0.72 * fs) / 26, h = 48 * k, w = 24 * k;
  const svg = cellSvg.replace(/width="24" height="48"/, `width="${f(w)}" height="${f(h)}" style="vertical-align:${f(-10 * k)}px;margin:0 ${f(-w / 2 + 1)}px"`);
  return `<span class="tline" style="font-size:${fs}px">${before}${svg}<span class="rest">${after}</span></span>`;
}
