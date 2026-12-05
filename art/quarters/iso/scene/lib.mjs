/* The finished scene's own library (design batch D0): colors by theme and by time of day, the frame the
   scene is laid out in, and a renderer that draws the kit's solids with line weights by rank, contact and
   cast shadows, and a class on every part a switch turns on or off.

   Nothing here edits the kit: it imports kit.mjs (the projection P, the light's toneOf, the painter's sort
   order) and draws the kit's solids itself, so it can give each top-level thing its own silhouette line.

   LINE WEIGHTS BY RANK (proposal for art/STANDARD.md, written out in NOTES.md). At S = 64 (one floor square
   is 64 px across the iso grid):
     rank 1, the outer silhouette of a thing:   2.6 px  (an underlay of the thing's own faces, stroked 5.2)
     rank 2, an inner edge between two faces:   1.1 px  at 55 percent of the line color
     rank 3, fine detail (seams, grain, keys):  0.7 px  in the material's own lo tone
   Every width scales with S.

   COLORS. Every fill is var(--...). The kit's tokens (art/quarters/kit.mjs VARS), the rug and desk locals,
   and this scene's own --sx-* tokens are written per theme (light, dark) and per time (day, dusk, night).
   Night is not a dark veil laid over the room: each token is moved toward the night's blue in value and
   hue, so outlines stay crisp, and only lights (the bulbs, the fire, the screen, the stars) keep their own
   value. Characters keep the theme's exact ink and paper (STANDARD, section 3). */

import { P, rotVec, toneOf, order, rbb } from "../kit.mjs";
import { VARS } from "../../kit.mjs";
import { RUG_IDS } from "../floor-things.mjs";
import { localVars } from "../desk-things.mjs";
import { BANDANAS } from "../../../../lib/og/picture.js";

/* ---- color ------------------------------------------------------------------------------------------ */
export function parse(c) {
  c = c.trim();
  let m;
  if ((m = c.match(/^#([0-9a-f]{6})$/i))) { const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1]; }
  if ((m = c.match(/^#([0-9a-f]{3})$/i))) { const [a, b, d] = m[1].split("").map((h) => parseInt(h + h, 16)); return [a, b, d, 1]; }
  if ((m = c.match(/^rgba?\(([^)]+)\)$/))) { const p = m[1].split(",").map((s) => parseFloat(s)); return [p[0], p[1], p[2], p[3] ?? 1]; }
  return null;
}
const hx = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
export function fmt([r, g, b, a = 1]) { return a >= 0.999 ? `#${hx(r)}${hx(g)}${hx(b)}` : `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${Math.round(a * 1000) / 1000})`; }
export function mixc(c1, c2, t) { const a = parse(c1), b = parse(c2); return fmt([0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t).concat([a[3]])); }
export function lum(c) { const [r, g, b] = parse(c).map((v, i) => (i < 3 ? v / 255 : v)); const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }
export const contrast = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
const tri = (b) => [mixc(b, "#FFFFFF", 0.18), b, mixc(b, "#000000", 0.22)];

export const PAGES = { light: "#f4f1ea", dark: "#1d1c1a" };
const BAND = (BANDANAS.find((b) => b.id === "red") || {}).color || "#C8372D";

/* ---- the scene's own tokens (--sx-*), light then dark ---------------------------------------------- */
const SX = {
  edge: ["#2B2219", "#0f0c0a"],         // the line of a thing inside the room (the room's own outer line keeps --vb-line, for the page)
  shadow: ["#2a1d10", "#000000"],       // contact and cast shadows, used with an opacity
  ao: ["#2a1d10", "#000000"],           // the soft dark where walls meet the floor
  sun: ["#fff1c4", "#ffe3a0"],          // window light on the floor
  warm: ["#ffc35e", "#ffb347"],         // lamplight
  fire: ["#ff9433", "#ff8a2a"],         // firelight
  cool: ["#9fd4ff", "#8cc8f5"],         // the screen's light
  fire1: ["#f6cf72", "#f6cf72"], fire2: ["#e8a020", "#e8a020"], fire3: ["#da6a1e", "#d0601a"],
  bulb: ["#ffe39a", "#ffe08a"], "bulb-hi": ["#fffbe8", "#fff6d8"],
  "bulb-off": ["#cfc8b8", "#7d776c"],
  screen: ["#cfe9f5", "#a9d4e8"], "screen-ink": ["#5f7f92", "#3d5c6e"],
  dial: ["#ffd27a", "#ffcb66"], "dial-off": ["#8a7d63", "#5a5244"],
  star: ["#fff6d8", "#fff6d8"],
  band: [BAND, BAND],
  "mark-ink": ["#1d1c1a", "#1d1c1a"],     // the characters' ink and paper in a room: fixed on both pages (owner, December 5, 2026)
  "mark-paper": ["#f4f1ea", "#f4f1ea"],
  rain: ["#6f8ea3", "#a9c4d6"], wet: ["#ffffff", "#cfe3f0"],
  leafA: ["#c8641e", "#a8521a"], leafB: ["#d9a02a", "#b38420"], leafC: ["#9a3c1c", "#80301a"],
  blossom: ["#f6d5dc", "#c9a3ab"], "blossom-hi": ["#fff4f6", "#e8cdd2"],
  flag: ["#c8372d", "#a82e26"], "flag-lo": ["#9c2a22", "#7f221c"],
  sheen: ["rgba(255,255,255,.55)", "rgba(255,255,255,.28)"],
};
/* the sky in the window and over the outside, by time (top, bottom, hill) */
const SKY = {
  day: { light: ["#8cc6e6", "#dcf0f8", "#8fb55a"], dark: ["#5c93b3", "#a9cddd", "#5f8442"] },
  dusk: { light: ["#3d4a86", "#f3a46c", "#4f6440"], dark: ["#2b3466", "#c4794a", "#3a4a30"] },
  night: { light: ["#0b1433", "#22325e", "#1a2a24"], dark: ["#070d22", "#18244a", "#111c18"] },
  rain: { light: ["#7f8f9c", "#c6d0d6", "#6f8f4a"], dark: ["#4a5560", "#7d8a94", "#45603a"] },
};
/* what time does to a token: night moves every color toward the night's blue and down in value; dusk
   warms and dims a little. Lights and the characters' ink and paper are left as they are. */
const KEEP = /^(q-ink|q-paper|vb-line|sx-(edge|fire\d|bulb|bulb-hi|screen|screen-ink|dial|star|band|mark-ink|mark-paper|sky\w*|warm|fire|cool|sun|shadow|ao|sheen))$|^vb-lit/;
const NIGHT = { light: ["#0f1a3a", 0.56], dark: ["#060b1e", 0.5] };
const DUSK = { light: ["#5a3a5e", 0.2], dark: ["#2a1a30", 0.18] };
const RAIN = { light: ["#5f6f7d", 0.2], dark: ["#26313b", 0.18] };
function timeShift(name, value, mode, time) {
  if (time === "day" || KEEP.test(name)) return value;
  const c = parse(value); if (!c) return value;
  const [to, t] = (time === "night" ? NIGHT : time === "rain" ? RAIN : DUSK)[mode];
  let out = mixc(fmt([c[0], c[1], c[2], 1]), to, t);
  if (time === "dusk") out = mixc(out, "#ff9a50", 0.06);
  const p = parse(out); p[3] = c[3];
  return fmt(p);
}
/* every token for a theme and a time: { name: value } (names without the leading --) */
export function tokens(mode, time = "day") {
  const v = { ...VARS[mode], ...localVars(mode) };
  for (const id of RUG_IDS) { const b = (BANDANAS.find((x) => x.id === id) || {}).color; if (!b) continue; const t = tri(mode === "dark" ? mixc(b, "#000000", 0.16) : b); v[`vb-rug-${id}-hi`] = t[0]; v[`vb-rug-${id}`] = t[1]; v[`vb-rug-${id}-lo`] = t[2]; }
  for (const [k, [l, d]] of Object.entries(SX)) v[`sx-${k}`] = mode === "light" ? l : d;
  const out = {};
  for (const [k, val] of Object.entries(v)) out[k] = timeShift(k, val, mode, time);
  const sky = (SKY[time] || SKY.day)[mode];
  out["sx-sky-top"] = sky[0]; out["sx-sky-bot"] = sky[1]; out["sx-sky-hill"] = sky[2];
  out["sx-page"] = PAGES[mode];
  // the characters keep their ink at every hour; only their paper is eased a little, so it does not glow in a dark room
  if (time !== "day") out["sx-mark-paper"] = time === "night" ? mixc("#f4f1ea", "#0f1a3a", 0.22) : mixc("#f4f1ea", "#2a1a30", 0.07);
  return out;
}
export const TIMES = ["day", "dusk", "night"];
export const cssDecl = (t, names) => (names || Object.keys(t)).filter((n) => t[n] != null).map((n) => `--${n}:${t[n]}`).join(";");
/* the variables a body of SVG uses */
export const usedNames = (s) => [...new Set([...s.matchAll(/var\(--([a-zA-Z0-9-]+)/g)].map((m) => m[1]))];

/* The rim light on a character (dusk and night): a thin edge of the screen's cool light on the side that faces
   the screen (right and up) and of the lamp's warm light on the side that faces the lamp (left), laid along the
   silhouette inside it. Its strength is set by the state rules (STATE_RIM below), so it needs no brightness
   change on the ink. The offsets are in screen px, because the filter sits on an untransformed group. */
export const RIM_ID = "mrim";
export const RIM_DEFS = `<filter id="${RIM_ID}" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="-1.1" dy="0.7" result="oc"/><feComposite in="SourceAlpha" in2="oc" operator="out" result="ec"/><feFlood class="rimc" style="flood-color:var(--sx-cool)" result="fc"/><feComposite in="fc" in2="ec" operator="in" result="rc"/><feOffset in="SourceAlpha" dx="1.1" dy="-0.3" result="ow"/><feComposite in="SourceAlpha" in2="ow" operator="out" result="ew"/><feFlood class="rimw" style="flood-color:var(--sx-warm)" result="fw"/><feComposite in="fw" in2="ew" operator="in" result="rw"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="rc"/><feMergeNode in="rw"/></feMerge></filter>`;
export const STATE_RIM = [
  `.sx .rimc,.sx .rimw{flood-opacity:0}`,
  `.sx.t-dusk .rimc{flood-opacity:.4}.sx.t-night .rimc{flood-opacity:.75}`,
  `.sx.t-dusk.s-lamp .rimw{flood-opacity:.5}.sx.t-night.s-lamp .rimw{flood-opacity:.8}`,
].join("");

/* ---- the frame ------------------------------------------------------------------------------------- */
/* The room is laid out in the camera's own frame (u, v): u runs down to the right on screen, v down to the
   left, so the back-left wall is u = 0 and the back-right wall is v = 0. world() turns (u, v) into the
   kit's world (x, y) for the view; dirW turns a direction. */
export const unrot = (u, v, view, W, D) => { switch (view & 3) { case 0: return [u, v]; case 1: return [v, D - u]; case 2: return [W - u, D - v]; default: return [W - v, u]; } };
export const dirW = (du, dv, view) => rotVec(du, dv, (4 - view) & 3);
/* which rot (kit.mjs place) turns a thing's front (local +y) to face the frame direction (du, dv) */
export function rotFacing(du, dv, view) {
  const [x, y] = dirW(du, dv, view).map((q) => Math.round(q));
  return y === 1 ? 0 : x === -1 ? 1 : y === -1 ? 2 : 3;
}
/* place a spec with its footprint at frame u0..u0+fu, v0.., facing (du, dv); o passes to draw */
export function placeUV(spec, u0, v0, face, ctx, o = {}) {
  const r = rotFacing(face[0], face[1], ctx.view), [fw, fd] = r & 1 ? [spec.d, spec.w] : [spec.w, spec.d];
  // the footprint's extent along u and v (frame) is the world footprint turned
  const [eu, ev] = (ctx.view & 1) ? [fd, fw] : [fw, fd];
  const a = unrot(u0, v0, ctx.view, ctx.W, ctx.D), b = unrot(u0 + eu, v0 + ev, ctx.view, ctx.W, ctx.D);
  const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]);
  return spec.draw(x, y, r, { view: ctx.view, W: ctx.W, D: ctx.D, ...o });
}

/* ---- walking a solid ------------------------------------------------------------------------------- */
export const leaves = (list, out = []) => { for (const s of list || []) { if (!s) continue; if (s.items) leaves(s.items, out); else out.push(s); } return out; };
export function bbOf(nodes) {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const s of leaves(nodes)) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], s.bb[i]); b[i + 3] = Math.max(b[i + 3], s.bb[i + 3]); }
  return b;
}
/* set a class on every poly of a node whose test passes (or on all) */
export function tag(node, cls, test = () => true) {
  for (const s of leaves([node])) { for (const p of s.polys || []) if (test(p, s)) p.cls = cls; if (s.cyl && test(null, s)) s.cls = cls; }
  return node;
}

/* ---- the renderer ---------------------------------------------------------------------------------- */
const TRANSLUCENT = /^(var\(--(vb-shadow|q-sheen|vb-glow|vb-shaft|vb-steam|vb-star|sx-(shadow|ao|sheen|glow|wet))\)|rgba|url\(#[^)]*(glow|pool)|none)/;
const MARKER = /^var\((--[\w-]+),var\(\1\)\)$/;
const toneVar = (m) => { const t = Array.isArray(m) ? m : typeof m === "string" ? [`var(--vb-${m}-hi)`, `var(--vb-${m})`, `var(--vb-${m}-lo)`] : m; if (!t) throw new Error("scene: no tones for material " + JSON.stringify(m)); return t; };

export const RANK = { out: 2.6, inner: 1.1, fine: 0.7, innerOpacity: 0.55 }; // px at S = 64

export function renderer({ view = 0, S = 64, W = 5, D = 4, pre = "s" } = {}) {
  const k = S / 64, OUT = RANK.out * k, IN = RANK.inner * k, FINE = RANK.fine * k;
  const org = { W, D, ox: 0, oy: 0 };
  const B = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const r1 = (v) => Math.round(v * 10) / 10;
  const num = (v) => { const s = String(r1(v)); return s === "-0" ? "0" : s; };
  const grow = (x, y) => { B.x0 = Math.min(B.x0, x); B.x1 = Math.max(B.x1, x); B.y0 = Math.min(B.y0, y); B.y1 = Math.max(B.y1, y); };
  const pj = (x, y, z) => P(x, y, z, view, S, org);
  const path = (pts, close = true, track = true) => {
    let d = "";
    pts.forEach((p, i) => { if (track) grow(p[0], p[1]); d += (i ? "L" : "M") + num(p[0]) + " " + num(p[1]); });
    return d + (close ? "Z" : "");
  };
  const wpath = (pts, close = true) => path(pts.map((q) => pj(...q)), close);
  const vis = (n) => { const [nx, ny] = rotVec(n[0], n[1], view); const l = Math.hypot(nx, ny, n[2]) || 1; return (nx + ny + n[2]) / l > 1e-6; };
  const tone = (p) => { const [nx, ny] = rotVec(p.n[0], p.n[1], view); return p.tone ?? toneOf([nx, ny, p.n[2]]); };

  /* the parts of one leaf: [{ d, fill, cls, kind: "f" (a solid face), "t" (translucent or marker), "l" (fine lines) }] */
  function leafParts(s, inh) {
    const out = [];
    const cls = (p) => (p && p.cls) || s.cls || inh || "";
    if (s.cyl) {
      const c = s.cyl, [cx, cy] = pj(c.cx, c.cy, c.z), [, ty] = pj(c.cx, c.cy, c.z + c.h);
      const rx = 1.2247 * c.r * S, ry = 0.7071 * c.r * S, t = toneVar(c.mat);
      grow(cx - rx, ty - ry); grow(cx + rx, cy + ry);
      const A = (x, y) => `${num(x)} ${num(y)}`;
      out.push({ d: `M${A(cx - rx, ty)}V${num(cy)}A${num(rx)} ${num(ry)} 0 0 0 ${A(cx, cy + ry)}V${num(ty + ry)}A${num(rx)} ${num(ry)} 0 0 1 ${A(cx - rx, ty)}Z`, fill: t[1], kind: "f", cls: cls() });
      out.push({ d: `M${A(cx + rx, ty)}V${num(cy)}A${num(rx)} ${num(ry)} 0 0 1 ${A(cx, cy + ry)}V${num(ty + ry)}A${num(rx)} ${num(ry)} 0 0 0 ${A(cx + rx, ty)}Z`, fill: t[2], kind: "f", cls: cls() });
      out.push({ d: `M${A(cx - rx, ty)}A${num(rx)} ${num(ry)} 0 1 1 ${A(cx + rx, ty)}A${num(rx)} ${num(ry)} 0 1 1 ${A(cx - rx, ty)}Z`, fill: t[0], kind: "f", cls: cls() });
    }
    for (const p of s.polys || []) {
      // the kit's own grounding parts carry no material; the scene draws its own shadows
      if (!vis(p.n) || p.mat == null) continue;
      const t = toneVar(p.mat), fill = t[tone(p)];
      const kind = TRANSLUCENT.test(fill) || MARKER.test(fill) || p.flat ? "t" : "f";
      out.push({ d: wpath(p.pts), fill, kind, cls: cls(p), op: p.op, rule: /-cut\)/.test(fill) ? "evenodd" : null });
      if (p.lines && p.lines.length) out.push({ d: p.lines.map((l) => wpath(l, false)).join(""), stroke: toneVar(p.lineMat || p.mat)[2], kind: "l", cls: cls(p), w: p.lineW });
    }
    return out;
  }
  function nodeParts(n, inh = "") {
    if (n.raw) return [{ raw: n.raw, cls: n.cls || inh, kind: "r" }];
    if (!n.items) return leafParts(n, n.cls || inh);
    const out = [];
    for (const i of order(n.items, view, W, D)) out.push(...nodeParts(n.items[i], n.cls || inh));
    return out;
  }
  const attrCls = (c) => (c ? ` class="${c}"` : "");
  /* one top-level thing as a <g>: its underlay (the silhouette line), its faces and lines */
  function drawThing(n, o = {}) {
    const parts = nodeParts(n, o.cls || "");
    const byCls = new Map();
    for (const p of parts) if (p.kind === "f" || (p.kind === "t" && o.underAll)) { if (!byCls.has(p.cls)) byCls.set(p.cls, []); byCls.get(p.cls).push(p.d); }
    let s = "";
    const edge = o.edge || "var(--sx-edge)";
    if (o.under !== false) for (const [c, ds] of byCls) s += `<path${attrCls(c)} d="${ds.join("")}" fill="${edge}" stroke="${edge}" stroke-width="${num(OUT * 2)}" stroke-linejoin="round"/>`;
    for (const p of parts) {
      if (p.kind === "r") s += p.cls ? `<g${attrCls(p.cls)}>${p.raw}</g>` : p.raw;
      else if (p.kind === "f") s += `<path${attrCls(p.cls)} d="${p.d}" fill="${p.fill}" stroke="var(--sx-edge)" stroke-opacity="${RANK.innerOpacity}" stroke-width="${num(IN)}" stroke-linejoin="round"${p.rule ? ` fill-rule="${p.rule}"` : ""}/>`;
      else if (p.kind === "t") s += `<path${attrCls(p.cls)} d="${p.d}" fill="${p.fill}"${p.op ? ` fill-opacity="${p.op}"` : ""}${p.rule ? ` fill-rule="${p.rule}"` : ""}/>`;
      else s += `<path${attrCls(p.cls)} d="${p.d}" fill="none" stroke="${p.stroke}" stroke-width="${num(p.w ? p.w * k : FINE)}" stroke-linecap="round"/>`;
    }
    return { svg: s, under: [...byCls.values()].flat().join("") };
  }

  /* ---- shadows ---- */
  /* a footprint shadow on a level surface at z: the contact (tight, dark) and the cast (offset away from the
     light, softer). Light is upper left on the screen, so the cast goes toward +u (down and right). */
  function footShadow(bbw, z, o = {}) {
    const e = o.pad ?? 0.03, [du, dv] = [1, 0.25], [wx, wy] = dirW(du, dv, view), cast = o.cast ?? 0.18;
    const rect = (b, ex, off) => [[b[0] - ex + wx * off, b[1] - ex + wy * off, z], [b[3] + ex + wx * off, b[1] - ex + wy * off, z], [b[3] + ex + wx * off, b[4] + ex + wy * off, z], [b[0] - ex + wx * off, b[4] + ex + wy * off, z]];
    const ell = (b, ex, off, nseg = 28) => { const cx = (b[0] + b[3]) / 2 + wx * off, cy = (b[1] + b[4]) / 2 + wy * off, rx = (b[3] - b[0]) / 2 + ex, ry = (b[4] - b[1]) / 2 + ex; return Array.from({ length: nseg }, (_, i) => { const a = (i / nseg) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, z]; }); };
    const shape = o.round ? ell : rect;
    const c = wpath(shape(bbw, e, 0.02)), f = wpath(shape(bbw, e + 0.05, cast));
    return `<path d="${f}" fill="var(--sx-shadow)" fill-opacity="${o.castOp ?? 0.26}" filter="url(#${pre}b2)"/><path d="${c}" fill="var(--sx-shadow)" fill-opacity="${o.contactOp ?? 0.42}" filter="url(#${pre}b1)"/>`;
  }
  /* a thing on a wall throws its own shape a little down and right onto the wall */
  const wallShadow = (under, o = {}) => `<path d="${under}" fill="var(--sx-shadow)" fill-opacity="${o.op ?? 0.34}" transform="translate(${num((o.dx ?? 0.07) * S)} ${num((o.dy ?? 0.09) * S)})" filter="url(#${pre}b1)"/>`;
  const filters = () => `<filter id="${pre}b1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${num(0.022 * S)}"/></filter><filter id="${pre}b2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${num(0.07 * S)}"/></filter><filter id="${pre}b3" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${num(0.16 * S)}"/></filter>`;

  /* a plane's matrix: plane coords (a, b) to screen. "floor" at z: a = u, b = v (frame). "L": the back-left
     wall's plane (u = c): a = v, b = z. "R": the back-right wall (v = c): a = u, b = z. */
  function planeMatrix(kind, c = 0) {
    const W2 = (u, v, z) => { const [x, y] = unrot(u, v, view, W, D); return pj(x, y, z); };
    let o, a, b;
    if (kind === "floor") { o = W2(0, 0, c); a = W2(1, 0, c); b = W2(0, 1, c); }
    else if (kind === "L") { o = W2(c, 0, 0); a = W2(c, 1, 0); b = W2(c, 0, 1); }
    else { o = W2(0, c, 0); a = W2(1, c, 0); b = W2(0, c, 1); }
    return [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]].map((q) => r1(q * 100) / 100);
  }
  /* a point of the frame on screen */
  const at = (u, v, z = 0) => { const [x, y] = unrot(u, v, view, W, D); return pj(x, y, z); };
  const fpath = (pts, close = true) => path(pts.map(([u, v, z]) => at(u, v, z)), close);

  return { S, k, OUT, IN, FINE, B, pj, at, path, wpath, fpath, num, drawThing, nodeParts, footShadow, wallShadow, filters, planeMatrix, view, W, D, pre };
}

/* sort top-level nodes for drawing (the kit's painter's order) */
export const sorted = (nodes, view, W, D) => order(nodes, view, W, D).map((i) => nodes[i]);
export { rbb, P, rotVec };
