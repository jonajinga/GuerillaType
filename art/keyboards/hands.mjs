/* The hand guide's hands, drawn to the standard (the owner, November 28,
   2026: "we should be able to customize the hands that show on that too
   when they're on").

   Real hands, seen from above and behind, resting over the keyboard as a
   typist's own do, a fingertip about a key wide: each fingertip on its home key (A, S, D and F; J, K, L and the key
   right of L, whatever the layout puts on them, as hand-guide.js homes
   them), the thumbs over the space bar, the backs of the hands and the
   wrists coming toward the viewer past the keyboard's front edge. Each
   finger is one tapered shape from its knuckle to its tip, with two
   creases; the back of the hand carries the knuckles. See-through, so
   every key and legend under a hand stays readable: a light tint (the
   theme's paper in light, its ink in dark) at 30 percent, or outline
   only, with a crisp outline, knuckles and creases in the character's
   hair (the theme's ink; the warm orangutans' #B0521F).

   Each character's own: the gorilla's broad palm and short thick fingers,
   the females a little finer, the orangutans' long thin fingers and hair
   on the back of the hand, the chimpanzee's slender hand, the mandrill's
   short strong one.

   The guide's finger colors: each fingertip carries a cap in its finger's
   color, parted from the finger and the key by a paper or ink ring that
   reads 3:1 against it; the finger that types the next key is lit in its
   color all the way to the knuckle.

   MOTION. A finger reaches by turning about its knuckle and stretching,
   so its tip lands on the key: handTarget()'s dx and dy (key widths and
   rows), as the site's guide computes them; for the bottom row it also
   draws back along the hand, as a typist's finger curls. reachOf() gives
   the turn, the stretch and the draw; the page animates them with anime.js (340 ms out, 220 ms
   back), and under reduced motion only the lit finger shows.

   The Depot's hand items are drawn over any hands: fingerless field
   gloves, work gloves, wrist wraps, a watch, a ring set with a tiny
   keycap, and winter mittens whose tops fold back to free the fingers. */

import { theme, contrast } from "../tokens.mjs";
import { WARM } from "../phase1/heads.mjs";

/* The guide's finger colors (live-aids.css). */
export const FINGER_COLORS = { L_pinky: "#c1413c", L_ring: "#e58060", L_middle: "#e3b873", L_index: "#b58900", R_index: "#859900", R_middle: "#6ba9b3", R_ring: "#6c71c4", R_pinky: "#d33682", L_thumb: "#b88930", R_thumb: "#b88930" };
export const HOME = { L_pinky: "KeyA", L_ring: "KeyS", L_middle: "KeyD", L_index: "KeyF", R_index: "KeyJ", R_middle: "KeyK", R_ring: "KeyL", R_pinky: "Semicolon" };

/* Each character's hands: finger width and length (in keys), palm width,
   knuckle weight, hair strokes. */
export const HANDS = {
  gorilla: { name: "Gorilla", w: 0.62, len: 0.86, palm: 1.12, knuckle: 1, tuft: 0 },
  "gorilla-female": { name: "Gorilla, female", w: 0.56, len: 0.9, palm: 1.06, knuckle: 0.9, tuft: 0 },
  "gorilla-female-tuft": { name: "Gorilla, female, with a tuft", w: 0.56, len: 0.9, palm: 1.06, knuckle: 0.9, tuft: 2 },
  orangutan: { name: "Orangutan", w: 0.44, len: 1.2, palm: 0.96, knuckle: 0.6, tuft: 5 },
  "orangutan-warm": { name: "Orangutan, warm hair", w: 0.44, len: 1.2, palm: 0.96, knuckle: 0.6, tuft: 5, warm: true },
  "orangutan-flanged": { name: "Orangutan, flanged", w: 0.48, len: 1.16, palm: 1.04, knuckle: 0.7, tuft: 6 },
  "orangutan-flanged-warm": { name: "Orangutan, flanged, warm hair", w: 0.48, len: 1.16, palm: 1.04, knuckle: 0.7, tuft: 6, warm: true },
  chimpanzee: { name: "Chimpanzee", w: 0.46, len: 1.08, palm: 0.94, knuckle: 0.7, tuft: 1 },
  mandrill: { name: "Mandrill", w: 0.54, len: 0.84, palm: 1, knuckle: 0.9, tuft: 2 },
  "mandrill-color": { name: "Mandrill, in its colors", w: 0.54, len: 0.84, palm: 1, knuckle: 0.9, tuft: 2 },
};
/* A person's hand, for the reference sheet only: longer, finer fingers and a narrower palm. */
export const HUMAN = { name: "A person's hand, for reference", w: 0.4, len: 1.22, palm: 0.9, knuckle: 0.5, tuft: 0 };
export const HAND_IDS = Object.keys(HANDS);
HANDS.human = HUMAN;

/* The Depot's hand items, by grade. */
export const HAND_ITEMS = {
  "gloves-field": { name: "Fingerless field gloves", grade: "rare", note: "Olive canvas over the back of the hand and the first joint of each finger; the fingertips bare, so the guide's colors show." },
  "gloves-work": { name: "Work gloves", grade: "standard", note: "Tan leather with stitched seams, the fingers included; the finger colors stay on the tips." },
  wraps: { name: "Wrist wraps", grade: "standard", note: "White tape round each wrist, crossed over the back of the hand." },
  watch: { name: "Field watch", grade: "rare", note: "On the left wrist: a canvas strap and a brass case." },
  rings: { name: "Ring set with a keycap", grade: "unique", note: "A brass band on each ring finger; the right one is set with a tiny keycap in your keyboard's accent." },
  mittens: { name: "Winter mittens", grade: "standard", season: "christmas", note: "Red knit with a white cuff; the tops fold back over the knuckles to free the fingers, so the guide still shows them." },
};

const f = (v) => Math.round(v * 10) / 10;
/* The length of each finger, in keys, before the character's own. */
const LEN = { pinky: 0.98, ring: 1.27, middle: 1.4, index: 1.24 };
const WID = { pinky: 0.82, ring: 0.94, middle: 1, index: 1 };

/* Where a hand's fingers sit over a keyboard: rects (kit.mjs flat()'s,
   in px), u its pitch. Each finger's knuckle K and tip T. */
export function handGeometry(rects, u, who, side) {
  const P = HANDS[who] || HANDS.gorilla;
  const at = (code) => { const r = rects.find((q) => q.code === code); return r ? [r.px + r.pw / 2, r.py + r.ph * 0.5] : null; };
  const names = ["pinky", "ring", "middle", "index"], s = side === "L" ? 1 : -1;
  const tips = names.map((n) => at(HOME[`${side}_${n}`]));
  if (tips.some((t) => !t)) return null;
  const cx = (tips[0][0] + tips[3][0]) / 2;
  const fingers = names.map((n, i) => {
    const T = tips[i], L = LEN[n] * P.len * u, w = WID[n] * P.w * 0.9 * u;
    // the knuckles closer together than the tips: the hand narrows toward the wrist
    return { name: n, id: `${side}_${n}`, K: [cx + (T[0] - cx) * 0.78 * P.palm, T[1] + L], T, w };
  });
  const space = rects.find((q) => q.id === "_space");
  // the thumb: from the inner side of the palm, low, up and inward to rest on the space bar
  const idx = fingers[3], base = [idx.K[0] + s * 0.28 * u, idx.K[1] + 1.1 * u];
  const tipX = space ? Math.min(Math.max(idx.K[0] + s * 1.4 * u, space.px + u * 0.45), space.px + space.pw - u * 0.45) : idx.K[0] + s * 1.4 * u;
  const thumb = { name: "thumb", id: `${side}_thumb`, K: base, T: [tipX, space ? space.py + space.ph * 0.42 : base[1] - 1.2 * u], w: 0.8 * P.w * u };
  return { fingers, thumb, P, s };
}

/* The turn (degrees, about the knuckle) and stretch that put a finger's
   tip dx keys across and dy rows down from its home. */
export const SLIDE = 0.55;   // a reach down to the bottom row draws the whole finger back by this much of the row
export function reachOf(g, dx, dy, u) {
  const sy = dy > 0 ? SLIDE * dy * u : 0;
  const v0 = [g.T[0] - g.K[0], g.T[1] - g.K[1]], v1 = [v0[0] + dx * u, v0[1] + dy * u - sy];
  const a = ((Math.atan2(v1[1], v1[0]) - Math.atan2(v0[1], v0[0])) * 180) / Math.PI;
  return { rot: Math.round(a * 10) / 10, scale: Math.round((Math.hypot(...v1) / Math.hypot(...v0)) * 1000) / 1000, slide: Math.round(sy * 10) / 10 };
}

/* ---- one organic hand ----
   The hand is drawn as one shape: the palm widens from a narrow wrist and
   rounds over the knuckles; each finger tapers from its knuckle to a round
   tip and curls a little toward the middle of the hand; the thumb rises
   from the side of the palm at a natural angle to rest on the space bar.
   The fill is one see-through tint for the whole hand (a group's opacity,
   so where finger and palm meet the tint does not double), and the
   outline runs round the whole shape: up the outer side of the palm, round
   each finger, through the webs between them, round the thumb and down
   the inner side. The wrist fades over its last 12 px above the case's
   bottom edge, and the hands are held to the case, so nothing hangs below
   the keyboard. */

/* A finger's centerline: from its knuckle K to its tip T, bending b
   (a fraction of its length; plus bends toward +x) at its middle. */
function fingerSides(K, T, w, b) {
  const dx = T[0] - K[0], dy = T[1] - K[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
  const M = [K[0] + dx * 0.5 + px * b * L, K[1] + dy * 0.5 + py * b * L];
  const wt = w * 0.74, r = wt / 2, Tb = [T[0] - ux * r, T[1] - uy * r];
  const side = (k) => ({ a: [K[0] + px * w / 2 * k, K[1] + py * w / 2 * k], m: [M[0] + px * w * 0.44 * k, M[1] + py * w * 0.44 * k], b: [Tb[0] + px * wt / 2 * k, Tb[1] + py * wt / 2 * k] });
  return { L: side(1), R: side(-1), r, ux, uy, px, py, M };
}
/* The finger as a closed shape (fill) and as an open outline (no line
   across its base, where it joins the palm). */
function fingerPaths(K, T, w, b) {
  const S = fingerSides(K, T, w, b), L = S.L, R = S.R;
  const open = `M${f(L.a[0])},${f(L.a[1])}Q${f(L.m[0])},${f(L.m[1])} ${f(L.b[0])},${f(L.b[1])}A${f(S.r)},${f(S.r)} 0 0 0 ${f(R.b[0])},${f(R.b[1])}Q${f(R.m[0])},${f(R.m[1])} ${f(R.a[0])},${f(R.a[1])}`;
  // a little below the knuckle, so the shape tucks into the palm
  const tuck = `L${f(R.a[0] - S.ux * w * 0.4)},${f(R.a[1] - S.uy * w * 0.4)}L${f(L.a[0] - S.ux * w * 0.4)},${f(L.a[1] - S.uy * w * 0.4)}Z`;
  return { fill: open + tuck, open, S };
}
/* The tip's cap in the finger's color: the last part of the finger. */
function capPath(K, T, w, b, h) {
  const S = fingerSides(K, T, w, b), L = S.L, R = S.R;
  const t = Math.max(0, 1 - h / Math.hypot(T[0] - K[0], T[1] - K[1]));
  const q = (P, t) => [P.a[0] + (P.b[0] - P.a[0]) * t + (P.m[0] - (P.a[0] + P.b[0]) / 2) * 4 * t * (1 - t) * 0.5, P.a[1] + (P.b[1] - P.a[1]) * t + (P.m[1] - (P.a[1] + P.b[1]) / 2) * 4 * t * (1 - t) * 0.5];
  const l = q(L, t), r = q(R, t);
  return `M${f(l[0])},${f(l[1])}L${f(L.b[0])},${f(L.b[1])}A${f(S.r)},${f(S.r)} 0 0 0 ${f(R.b[0])},${f(R.b[1])}L${f(r[0])},${f(r[1])}Q${f((l[0] + r[0]) / 2 - S.ux * S.r * 0.3)},${f((l[1] + r[1]) / 2 - S.uy * S.r * 0.3)} ${f(l[0])},${f(l[1])}Z`;
}
const along = (K, T, t) => [T[0] + (K[0] - T[0]) * t, T[1] + (K[1] - T[1]) * t];
function creaseAt(K, T, w, t) {
  const c = along(K, T, t), dx = T[0] - K[0], dy = T[1] - K[1], L = Math.hypot(dx, dy), px = -dy / L, py = dx / L, hw = w * 0.26;
  return `M${f(c[0] + px * hw)},${f(c[1] + py * hw)}Q${f(c[0] - (dx / L) * w * 0.12)},${f(c[1] - (dy / L) * w * 0.12)} ${f(c[0] - px * hw)},${f(c[1] - py * hw)}`;
}
function bandAt(K, T, w, t, h) {
  const c0 = along(K, T, t), dx = K[0] - T[0], dy = K[1] - T[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux, ww = w * (0.76 + 0.24 * t) + 0.8, c1 = [c0[0] + ux * h, c0[1] + uy * h];
  return `M${f(c0[0] + px * ww / 2)},${f(c0[1] + py * ww / 2)}L${f(c1[0] + px * ww / 2)},${f(c1[1] + py * ww / 2)}L${f(c1[0] - px * ww / 2)},${f(c1[1] - py * ww / 2)}L${f(c0[0] - px * ww / 2)},${f(c0[1] - py * ww / 2)}Z`;
}

/* Both hands over a keyboard: rects and u from kit.mjs flat(); bottom, the
   case's bottom edge; clipD, the case's outline (both in px). o: { who,
   th, items, lit, style ("tint", "outline", "solid"), colors, accent, id }. */
let HN = 0;
export function handsOver(rects, u, o = {}) {
  const who = o.who || "gorilla", t = theme(o.th || "light"), items = o.items || [];
  const P = HANDS[who] || HANDS.gorilla, hair = P.warm ? WARM : t.ink, paper = t.paper;
  const glove = items.includes("gloves-work") ? "#B98A55" : items.includes("mittens") ? "#B8322A" : items.includes("gloves-field") ? "#6E7D2C" : null;
  const style = o.style || "tint", light = (o.th || "light") === "dark" ? t.ink : paper;
  const sw = Math.max(1, u * 0.05), line = glove === "#6E7D2C" ? "#3E4620" : glove ? (glove === "#B8322A" ? "#7E1F18" : "#7A5530") : hair;
  const fillTone = style === "solid" ? hair : glove || light, op = style === "outline" ? 0 : style === "solid" ? 1 : glove ? 0.45 : 0.3;
  const bottom = o.bottom ?? Math.max(...rects.map((r) => r.py + r.ph)) + u * 0.4;
  const id = `hd${++HN}`;
  let defs = "", fills = "", lines = "", tips = "", wristItems = "";
  for (const side of ["L", "R"]) {
    const G = handGeometry(rects, u, who, side);
    if (!G) continue;
    const F = G.fingers, s1 = G.s, outer = F[0], inner = F[3], th = G.thumb;
    const span = Math.abs(inner.K[0] - outer.K[0]) + (outer.w + inner.w) / 2;
    // the palm: wide at the knuckles, narrowing to the wrist at the case's bottom edge
    const Po = [outer.K[0] - s1 * outer.w * 0.55, outer.K[1] + outer.w * 0.1], Pi = [inner.K[0] + s1 * inner.w * 0.55, inner.K[1] + inner.w * 0.05];
    const wc = (outer.K[0] + inner.K[0]) / 2 + s1 * span * 0.08, ww = span * 0.62 * P.palm, Yb = bottom + 2;
    const Wo = [wc - s1 * ww / 2, Yb], Wi = [wc + s1 * ww / 2, Yb];
    const midY = (outer.K[1] + Yb) / 2;
    // the thumb's base on the palm's inner side: its two corners on the outline
    const tb = fingerSides(th.K, th.T, th.w, 0), B1 = s1 > 0 ? tb.R.a : tb.L.a, B2 = s1 > 0 ? tb.L.a : tb.R.a;
    const lo = B1[1] > B2[1] ? B1 : B2, hi = B1[1] > B2[1] ? B2 : B1;
    const outerSide = `M${f(Wo[0])},${f(Wo[1])}C${f(Wo[0] - s1 * u * 0.05)},${f(midY + u * 0.3)} ${f(Po[0] - s1 * u * 0.18)},${f(Po[1] + u * 0.55)} ${f(Po[0])},${f(Po[1])}`;
    const innerLow = `M${f(Wi[0])},${f(Wi[1])}C${f(Wi[0] + s1 * u * 0.05)},${f(Yb - u * 0.35)} ${f(lo[0] + s1 * u * 0.04)},${f(lo[1] + u * 0.3)} ${f(lo[0])},${f(lo[1])}`;
    const innerHigh = `M${f(hi[0])},${f(hi[1])}C${f(hi[0] - s1 * u * 0.02)},${f(hi[1] - u * 0.25)} ${f(Pi[0] + s1 * u * 0.12)},${f(Pi[1] + u * 0.35)} ${f(Pi[0])},${f(Pi[1])}`;
    // the webs between the fingers, a little below the knuckle line
    const webs = [];
    for (let i = 0; i < 3; i++) { const a = F[i], b = F[i + 1], A = [a.K[0] + s1 * a.w / 2, a.K[1]], B = [b.K[0] - s1 * b.w / 2, b.K[1]]; webs.push(`M${f(A[0])},${f(A[1])}Q${f((A[0] + B[0]) / 2)},${f(Math.max(A[1], B[1]) + u * 0.12)} ${f(B[0])},${f(B[1])}`); }
    const palmFill = `M${f(Wo[0])},${f(Wo[1])}C${f(Wo[0] - s1 * u * 0.05)},${f(midY + u * 0.3)} ${f(Po[0] - s1 * u * 0.18)},${f(Po[1] + u * 0.55)} ${f(Po[0])},${f(Po[1])}`
      + F.map((g) => `L${f(g.K[0])},${f(g.K[1] - g.w * 0.25)}`).join("") + `L${f(Pi[0])},${f(Pi[1])}C${f(Pi[0] + s1 * u * 0.12)},${f(Pi[1] + u * 0.35)} ${f(hi[0] - s1 * u * 0.02)},${f(hi[1] - u * 0.25)} ${f(hi[0])},${f(hi[1])}L${f(lo[0])},${f(lo[1])}C${f(lo[0] + s1 * u * 0.04)},${f(lo[1] + u * 0.3)} ${f(Wi[0] + s1 * u * 0.05)},${f(Yb - u * 0.35)} ${f(Wi[0])},${f(Wi[1])}Z`;
    fills += `<path class="hand__palm" d="${palmFill}"/>`;
    lines += `<path d="${outerSide}${innerLow}${innerHigh}${webs.join("")}" fill="none" stroke="${line}" stroke-width="${f(sw * 1.25)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    // the knuckles and, for the long-haired, a few hairs on the back of the hand
    if (!glove || glove === "#6E7D2C") lines += `<path d="${F.map((g) => `M${f(g.K[0] - g.w * 0.28)},${f(g.K[1] + g.w * 0.55)}Q${f(g.K[0])},${f(g.K[1] + g.w * (0.55 - 0.35 * P.knuckle))} ${f(g.K[0] + g.w * 0.28)},${f(g.K[1] + g.w * 0.55)}`).join("")}" fill="none" stroke="${line}" stroke-width="${f(sw * 0.9)}" stroke-opacity=".65" stroke-linecap="round"/>`;
    if (!glove && P.tuft) lines += `<path d="${Array.from({ length: P.tuft }, (_, i) => { const x = outer.K[0] + (inner.K[0] - outer.K[0]) * ((i + 0.5) / P.tuft), y = inner.K[1] + u * (0.45 + (i % 2) * 0.3); return `M${f(x)},${f(y)}q${f(-s1 * u * 0.06)},${f(u * 0.16)} ${f(s1 * u * 0.02)},${f(u * 0.32)}`; }).join("")}" fill="none" stroke="${line}" stroke-width="${f(sw * 0.7)}" stroke-opacity=".5" stroke-linecap="round"/>`;
    // each finger: its fill in the shared tint, its outline, crease and colored tip in a group the page can turn
    const finger = (g) => {
      const lit = o.lit === g.id, col = FINGER_COLORS[g.id], ring = contrast(col, t.ink) >= contrast(col, paper) ? t.ink : paper;
      const curl = g.name === "thumb" ? 0.03 * s1 : (g.name === "pinky" ? 0.05 : g.name === "index" ? -0.04 : 0.015) * s1;
      const FP = fingerPaths(g.K, g.T, g.w, curl);
      const attrs = `class="hand__finger${lit ? " is-next" : ""}" data-finger="${g.id}" data-k="${f(g.K[0])},${f(g.K[1])}" data-t="${f(g.T[0])},${f(g.T[1])}" style="--fc:${col}"`;
      fills += `<g class="hand__finger" data-finger="${g.id}" data-k="${f(g.K[0])},${f(g.K[1])}" data-t="${f(g.T[0])},${f(g.T[1])}"><path class="hand__shape" d="${FP.fill}"/></g>`;
      let q = lit ? `<path d="${FP.fill}" fill="${col}" fill-opacity=".5"/>` : "";
      q += `<path d="${FP.open}" fill="none" stroke="${lit ? col : line}" stroke-width="${f(lit ? sw * 1.9 : sw * 1.25)}" stroke-linecap="round"/>`;
      if (!lit && (!glove || glove === "#6E7D2C")) q += `<path d="${creaseAt(g.K, g.T, g.w, 0.34)}${creaseAt(g.K, g.T, g.w, 0.6)}" fill="none" stroke="${line}" stroke-width="${f(sw * 0.8)}" stroke-opacity=".6" stroke-linecap="round"/>`;
      if (items.includes("gloves-field") && g.name !== "thumb") q += `<path d="${bandAt(g.K, g.T, g.w, 0.52, sw * 1.2)}" fill="#3E4620"/>`;
      if (items.includes("gloves-work") && !lit) q += `<path d="M${f(along(g.K, g.T, 0.2)[0])},${f(along(g.K, g.T, 0.2)[1])}L${f(g.K[0])},${f(g.K[1])}" stroke="#7A5530" stroke-width="${f(sw * 0.7)}" stroke-dasharray="${f(u * 0.07)} ${f(u * 0.06)}"/>`;
      if (items.includes("mittens") && g.name !== "thumb") q += `<path d="${bandAt(g.K, g.T, g.w, 0.78, u * 0.22)}" fill="#9C2A22" stroke="#7E1F18" stroke-width="${f(sw * 0.6)}"/>`;
      if (items.includes("rings") && g.name === "ring") { const c = along(g.K, g.T, 0.6); q += `<path d="${bandAt(g.K, g.T, g.w, 0.56, u * 0.09)}" fill="#CFA032" stroke="#8A6609" stroke-width="${f(sw * 0.5)}"/>` + (side === "R" ? `<rect x="${f(c[0] - u * 0.12)}" y="${f(c[1] - u * 0.12)}" width="${f(u * 0.24)}" height="${f(u * 0.22)}" rx="${f(u * 0.05)}" fill="#6B4A10"/><rect x="${f(c[0] - u * 0.09)}" y="${f(c[1] - u * 0.11)}" width="${f(u * 0.18)}" height="${f(u * 0.15)}" rx="${f(u * 0.04)}" fill="${o.accent || "#C8372D"}"/>` : ""); }
      if (o.colors !== false) q += `<path class="hand__nail" d="${capPath(g.K, g.T, g.w, curl, g.w * 0.58)}" fill="${col}" stroke="${ring}" stroke-width="${f(sw)}"/>`;
      tips += `<g ${attrs}>${q}</g>`;
    };
    finger(th);
    for (const g of F) finger(g);
    // the wrist's things, just above the fade
    const wy = Yb - 0.55 * u, wx = Math.min(Wo[0], Wi[0]) + u * 0.04, wW = Math.abs(Wi[0] - Wo[0]) - u * 0.08;
    if (items.includes("gloves-field")) wristItems += `<rect x="${f(wx)}" y="${f(wy)}" width="${f(wW)}" height="${f(u * 0.22)}" rx="${f(u * 0.07)}" fill="#3E4620"/>`;
    if (items.includes("mittens")) wristItems += `<rect x="${f(wx - u * 0.06)}" y="${f(wy - u * 0.05)}" width="${f(wW + u * 0.12)}" height="${f(u * 0.38)}" rx="${f(u * 0.16)}" fill="#F2EAD6" stroke="${t.ink}" stroke-width="${f(sw)}"/>`;
    if (items.includes("wraps")) wristItems += `<rect x="${f(wx)}" y="${f(wy - u * 0.05)}" width="${f(wW)}" height="${f(u * 0.34)}" rx="${f(u * 0.08)}" fill="#F7F4EC" stroke="${t.ink}" stroke-width="${f(sw)}"/><path d="M${f(wx + u * 0.15)},${f(wy)}L${f(wx + wW - u * 0.15)},${f(wy + u * 0.24)}" stroke="#C9C2AE" stroke-width="${f(sw * 1.2)}"/>`;
    if (items.includes("watch") && side === "L") { const cx = wx + wW / 2, cy = wy + u * 0.1; wristItems += `<rect x="${f(wx)}" y="${f(cy - u * 0.12)}" width="${f(wW)}" height="${f(u * 0.24)}" rx="${f(u * 0.07)}" fill="#6E7D2C" stroke="${t.ink}" stroke-width="${f(sw)}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(u * 0.27)}" fill="#CFA032" stroke="#8A6609" stroke-width="${f(sw)}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(u * 0.2)}" fill="#F2EAD6"/><path d="M${f(cx)},${f(cy)}V${f(cy - u * 0.14)}M${f(cx)},${f(cy)}H${f(cx + u * 0.1)}" stroke="#1A1A1A" stroke-width="${f(sw)}" stroke-linecap="round"/>`; }
  }
  // held to the case, and the wrists fading over their last 12 px
  const fade = Math.max(8, Math.min(12, u * 0.6));
  defs += `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${f(bottom - fade - 2)}" x2="0" y2="${f(bottom)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`;
  defs += `<mask id="${id}m" maskUnits="userSpaceOnUse" x="-50" y="-50" width="5000" height="5000"><rect x="-50" y="-50" width="5000" height="5000" fill="url(#${id}g)"/></mask>`;
  if (o.clipD) defs += `<clipPath id="${id}c"><path d="${o.clipD}"/></clipPath>`;
  const body = `<g class="hand-fill" fill="${fillTone}" opacity="${op}">${fills}</g>${lines}${tips}${wristItems}`;
  const svg = `<defs>${defs}</defs><g class="hands"${o.clipD ? ` clip-path="url(#${id}c)"` : ""}><g mask="url(#${id}m)">${body}</g></g>`;
  return { svg, bottom };
}
