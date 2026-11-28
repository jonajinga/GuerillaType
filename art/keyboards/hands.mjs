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
export const HAND_IDS = Object.keys(HANDS);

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

/* A finger: from its knuckle K to its tip T, base width w, tapering. */
function fingerD(K, T, w) {
  const dx = T[0] - K[0], dy = T[1] - K[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
  const wt = w * 0.84, r = wt / 2, Tb = [T[0] - ux * r, T[1] - uy * r];
  const a = [K[0] + px * w / 2, K[1] + py * w / 2], b = [Tb[0] + px * wt / 2, Tb[1] + py * wt / 2], c = [Tb[0] - px * wt / 2, Tb[1] - py * wt / 2], d = [K[0] - px * w / 2, K[1] - py * w / 2];
  const mid = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  const s1 = mid(a, b, 0.5), s2 = mid(d, c, 0.5), sw = w * 0.04;
  return `M${f(a[0])},${f(a[1])}Q${f(s1[0] + px * sw)},${f(s1[1] + py * sw)} ${f(b[0])},${f(b[1])}A${f(r)},${f(r)} 0 0 0 ${f(c[0])},${f(c[1])}Q${f(s2[0] - px * sw)},${f(s2[1] - py * sw)} ${f(d[0])},${f(d[1])}Z`;
}
/* A band across a finger at a fraction t from the tip toward the knuckle, depth h. */
function bandD(K, T, w, t, h) {
  const dx = K[0] - T[0], dy = K[1] - T[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux, ww = w * (0.84 + 0.16 * t) + 0.6;
  const c0 = [T[0] + ux * L * t, T[1] + uy * L * t], c1 = [c0[0] + ux * h, c0[1] + uy * h];
  return `M${f(c0[0] + px * ww / 2)},${f(c0[1] + py * ww / 2)}L${f(c1[0] + px * ww / 2)},${f(c1[1] + py * ww / 2)}L${f(c1[0] - px * ww / 2)},${f(c1[1] - py * ww / 2)}L${f(c0[0] - px * ww / 2)},${f(c0[1] - py * ww / 2)}Z`;
}
/* The tip's cap, the last part of the finger, in the finger's color. */
function tipD(K, T, w, h) {
  const dx = T[0] - K[0], dy = T[1] - K[1], L = Math.hypot(dx, dy);
  return fingerD([T[0] - (dx / L) * h, T[1] - (dy / L) * h], T, w * 0.9);
}
const crease = (K, T, w, t, k = 1) => {
  const dx = K[0] - T[0], dy = K[1] - T[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux, c = [T[0] + ux * L * t, T[1] + uy * L * t], hw = w * 0.28;
  return `M${f(c[0] + px * hw)},${f(c[1] + py * hw)}Q${f(c[0] + ux * w * 0.12 * k)},${f(c[1] + uy * w * 0.12 * k)} ${f(c[0] - px * hw)},${f(c[1] - py * hw)}`;
};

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
  const idx = fingers[3], base = [idx.K[0] + s * 0.2 * u, idx.K[1] + 1.35 * u];
  const tipX = space ? Math.min(Math.max(idx.K[0] + s * 1.05 * u, space.px + u * 0.45), space.px + space.pw - u * 0.45) : idx.K[0] + s * 1.05 * u;
  const thumb = { name: "thumb", id: `${side}_thumb`, K: base, T: [tipX, space ? space.py + space.ph * 0.5 : base[1] - 1.2 * u], w: 0.7 * P.w * u };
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

/* Both hands over a keyboard: rects and u from kit.mjs flat(). o: { who,
   th, items, lit, colors, accent }. Returns the overlay (px) and how far
   it reaches below the keyboard's top (for the drawing's box). */
export function handsOver(rects, u, o = {}) {
  const who = o.who || "gorilla", t = theme(o.th || "light"), items = o.items || [];
  const P = HANDS[who] || HANDS.gorilla, hair = P.warm ? WARM : t.ink, paper = t.paper;
  const glove = items.includes("gloves-work") ? "#B98A55" : items.includes("mittens") ? "#B8322A" : items.includes("gloves-field") ? "#6E7D2C" : null;
  const sw = Math.max(1, u * 0.055);
  // see-through, so every key and legend under a hand stays readable: a light tint (the
  // theme's paper in light, its ink in dark) at 30 percent, or none at all (outline only),
  // and a crisp outline in the character's hair; a glove's color at 45 percent
  const style = o.style || "tint", lightTone = (o.th || "light") === "dark" ? t.ink : paper;
  const line = hair, op = style === "outline" ? 0 : style === "solid" ? 1 : 0.3, gop = style === "outline" ? 0 : style === "solid" ? 1 : 0.45;
  const skin = (g) => (g ? `fill="${g}" fill-opacity="${gop}"` : `fill="${style === "solid" ? hair : lightTone}" fill-opacity="${op}"`);
  const edge = (g) => (g && g !== "#6E7D2C" ? g : g === "#6E7D2C" ? "#55602F" : line);
  let s = "", bottom = 0;
  for (const side of ["L", "R"]) {
    const G = handGeometry(rects, u, who, side);
    if (!G) continue;
    const F = G.fingers, s1 = G.s, outer = F[0], inner = F[3];
    // the back of the hand: from the outer knuckle down to the wrist, across, up the thumb side, and over the knuckles
    const wristY = inner.K[1] + 1.45 * u, wristIn = inner.K[0] + s1 * 0.3 * u, wristOut = outer.K[0] + s1 * 0.15 * u;
    const ko = [outer.K[0] - s1 * outer.w * 0.55, outer.K[1] + 0.05 * u], ki = [inner.K[0] + s1 * inner.w * 0.55, inner.K[1] - 0.05 * u];
    let back = `M${f(ko[0])},${f(ko[1])}C${f(ko[0] - s1 * 0.12 * u)},${f(ko[1] + 0.9 * u)} ${f(wristOut - s1 * 0.05 * u)},${f(wristY - 0.7 * u)} ${f(wristOut)},${f(wristY + 0.9 * u)}`;
    back += `L${f(wristIn)},${f(wristY + 0.9 * u)}C${f(wristIn + s1 * 0.05 * u)},${f(wristY - 0.3 * u)} ${f(G.thumb.K[0] + s1 * 0.25 * u)},${f(G.thumb.K[1] + 0.25 * u)} ${f(ki[0])},${f(ki[1])}`;
    // over the knuckles, a soft scallop from the index to the pinky
    const kn = [...F].reverse();
    for (let i = 0; i < kn.length; i++) { const g = kn[i], nx = i < kn.length - 1 ? (g.K[0] + kn[i + 1].K[0]) / 2 : ko[0], ny = i < kn.length - 1 ? (g.K[1] + kn[i + 1].K[1]) / 2 + 0.05 * u : ko[1]; back += `Q${f(g.K[0])},${f(g.K[1] - g.w * 0.45)} ${f(nx)},${f(ny)}`; }
    back += "Z";
    bottom = Math.max(bottom, wristY + 0.9 * u);
    let h = `<g class="hand hand--${side === "L" ? "left" : "right"}">`;
    const finger = (g) => {
      const lit = o.lit === g.id, col = FINGER_COLORS[g.id], ring = contrast(col, t.ink) >= contrast(col, paper) ? t.ink : paper;
      const bare = !glove || items.includes("gloves-field"), L = Math.hypot(g.K[0] - g.T[0], g.K[1] - g.T[1]);
      const fg = glove && !items.includes("gloves-field") ? glove : null;
      let q = `<path class="hand__shape" d="${fingerD(g.K, g.T, g.w)}" ${lit ? `fill="${col}" fill-opacity=".5"` : skin(fg)} stroke="${lit ? col : edge(fg)}" stroke-width="${f(lit ? sw * 1.8 : sw * 1.2)}"/>`;
      if (items.includes("gloves-field")) q += `<path d="${bandD(g.K, g.T, g.w, 0.5, L * 0.5)}" fill="#6E7D2C" fill-opacity="${gop}"/><path d="${bandD(g.K, g.T, g.w, 0.5, sw * 1.4)}" fill="#55602F"/>`;
      if (!lit && bare) q += `<path d="${crease(g.K, g.T, g.w, 0.36)}${crease(g.K, g.T, g.w, 0.62, 1.4)}" fill="none" stroke="${line}" stroke-width="${f(sw * 0.8)}" stroke-opacity=".75" stroke-linecap="round"/>`;
      if (items.includes("gloves-work") && !lit) q += `<path d="M${f(g.T[0] + (g.K[0] - g.T[0]) * 0.25)},${f(g.T[1] + (g.K[1] - g.T[1]) * 0.25)}L${f(g.K[0])},${f(g.K[1])}" stroke="#8A6136" stroke-width="${f(sw * 0.8)}" stroke-dasharray="${f(u * 0.08)} ${f(u * 0.06)}"/>`;
      if (items.includes("rings") && g.name === "ring") { const c = [g.T[0] + (g.K[0] - g.T[0]) * 0.58, g.T[1] + (g.K[1] - g.T[1]) * 0.58]; q += `<path d="${bandD(g.K, g.T, g.w, 0.55, u * 0.1)}" fill="#CFA032" stroke="#8A6609" stroke-width="${f(sw * 0.5)}"/>` + (side === "R" ? `<rect x="${f(c[0] - u * 0.13)}" y="${f(c[1] - u * 0.13)}" width="${f(u * 0.26)}" height="${f(u * 0.24)}" rx="${f(u * 0.05)}" fill="#6B4A10"/><rect x="${f(c[0] - u * 0.1)}" y="${f(c[1] - u * 0.12)}" width="${f(u * 0.2)}" height="${f(u * 0.17)}" rx="${f(u * 0.04)}" fill="${o.accent || "#C8372D"}"/>` : ""); }
      if (o.colors !== false) q += `<path class="hand__nail" d="${tipD(g.K, g.T, g.w, g.w * 0.62)}" fill="${col}" stroke="${ring}" stroke-width="${f(sw)}"/>`;
      return `<g class="hand__finger${lit ? " is-next" : ""}" data-finger="${g.id}" data-k="${f(g.K[0])},${f(g.K[1])}" data-t="${f(g.T[0])},${f(g.T[1])}" style="--fc:${col}">${q}</g>`;
    };
    h += finger(G.thumb);
    h += `<path class="hand__palm" d="${back}" ${skin(glove)} stroke="${edge(glove)}" stroke-width="${f(sw * 1.2)}" stroke-linejoin="round"/>`;
    for (const g of F) h += finger(g);
    if (!glove || items.includes("gloves-field")) {
      // the knuckles: paper arcs on the back of the hand at the base of each finger
      h += `<path d="${F.map((g) => `M${f(g.K[0] - g.w * 0.3)},${f(g.K[1] + g.w * 0.3)}Q${f(g.K[0])},${f(g.K[1] + g.w * (0.3 - 0.4 * P.knuckle))} ${f(g.K[0] + g.w * 0.3)},${f(g.K[1] + g.w * 0.3)}`).join("")}" fill="none" stroke="${items.includes("gloves-field") ? "#55602F" : line}" stroke-width="${f(sw)}" stroke-opacity=".8" stroke-linecap="round"/>`;
      if (!items.includes("gloves-field")) for (let i = 0; i < P.tuft; i++) { const x = outer.K[0] + (inner.K[0] - outer.K[0]) * ((i + 0.5) / P.tuft), y = inner.K[1] + u * (0.55 + (i % 2) * 0.35); h += `<path d="M${f(x)},${f(y)}q${f(-s1 * u * 0.08)},${f(u * 0.2)} ${f(s1 * u * 0.02)},${f(u * 0.4)}" fill="none" stroke="${line}" stroke-width="${f(sw * 0.8)}" stroke-opacity=".55" stroke-linecap="round"/>`; }
    }
    const wx = Math.min(wristIn, wristOut), ww = Math.abs(wristIn - wristOut);
    if (items.includes("gloves-field")) h += `<rect x="${f(wx + u * 0.1)}" y="${f(wristY - u * 0.15)}" width="${f(ww - u * 0.2)}" height="${f(u * 0.3)}" rx="${f(u * 0.08)}" fill="#55602F"/>`;
    if (items.includes("mittens")) h += `<path d="${F.map((g) => bandD(g.K, g.T, g.w * 1.04, 0.86, u * 0.32)).join("")}" fill="#B8322A" fill-opacity="${Math.max(gop, 0.6)}" stroke="#7E1F18" stroke-width="${f(sw * 0.8)}"/><rect x="${f(wx - u * 0.05)}" y="${f(wristY - u * 0.05)}" width="${f(ww + u * 0.1)}" height="${f(u * 0.5)}" rx="${f(u * 0.2)}" fill="#F2EAD6" stroke="${t.ink}" stroke-width="${f(sw)}"/>`;
    if (items.includes("wraps")) h += `<rect x="${f(wx + u * 0.02)}" y="${f(wristY - u * 0.1)}" width="${f(ww - u * 0.04)}" height="${f(u * 0.42)}" rx="${f(u * 0.1)}" fill="#F7F4EC" stroke="${t.ink}" stroke-width="${f(sw)}"/><path d="M${f(wx + u * 0.2)},${f(wristY - u * 0.05)}L${f(wx + ww - u * 0.2)},${f(wristY + u * 0.27)}" stroke="#C9C2AE" stroke-width="${f(sw * 1.2)}"/>`;
    if (items.includes("watch") && side === "L") { const cxw = wx + ww / 2, cyw = wristY + u * 0.1; h += `<rect x="${f(wx + u * 0.02)}" y="${f(cyw - u * 0.14)}" width="${f(ww - u * 0.04)}" height="${f(u * 0.28)}" rx="${f(u * 0.08)}" fill="#6E7D2C" stroke="${t.ink}" stroke-width="${f(sw)}"/><circle cx="${f(cxw)}" cy="${f(cyw)}" r="${f(u * 0.3)}" fill="#CFA032" stroke="#8A6609" stroke-width="${f(sw)}"/><circle cx="${f(cxw)}" cy="${f(cyw)}" r="${f(u * 0.22)}" fill="#F2EAD6"/><path d="M${f(cxw)},${f(cyw)}V${f(cyw - u * 0.16)}M${f(cxw)},${f(cyw)}H${f(cxw + u * 0.11)}" stroke="#1A1A1A" stroke-width="${f(sw)}" stroke-linecap="round"/>`; }
    s += h + "</g>";
  }
  return { svg: s, bottom };
}
