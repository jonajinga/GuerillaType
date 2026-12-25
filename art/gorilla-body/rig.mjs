/* A body for a person's own gorilla: one skeleton, six builds, drawn as data.
   A DESIGN BOARD'S SOURCE (plans/gorilla-body.md). Nothing on the site uses it.

   Plain ESM with no imports and nothing of the browser, so one file draws
   the boards in Node and moves the figures on the board's own page.

   THE IDEA. A build is a row of numbers (BUILDS): lengths and widths of one
   skeleton. A stance or an action is a row of angles (POSES). A garment is a
   list of parts of that skeleton (WEAR). The head is today's own drawing,
   with what is worn on it, laid on the neck unchanged, so everything a
   person owns for the head fits every build. The body is filled shapes in
   the fur's color with paper lines where a form meets a form, as the
   figures of the games are drawn today.

   figure(opts) returns { ops, head, slots, box, points }:
     ops    the body's shapes in order: { d, fill, stroke, w, cap } with
            colors as roles ("fur", "paper", "ink", "board", a "#hex", or
            "cloth.<n>") that paint() turns into a theme's colors;
     head   where the head's drawing goes: { x, y, s, rot } (its middle);
     slots  where what is worn on the neck and the back goes;
     box    [x, y, w, h]; the feet stand on y = 0, x = 0 is the middle;
     points head, hands, feet, chest (where a ribbon sits).
   The size of a figure and its stance never change box.play, the one box a
   game may use for what can be hit: it is the same for every build. */

export const HEAD = Object.freeze({ cx: 338, cy: 158, r: 88 });

/* The six builds. Names are trees and stone, never a word for a body.
   hipY: hip above the ground. torso: hip to the shoulder line.
   sw cw ww hw: half widths at shoulder, chest, waist, hip (front).
   cd bd hump: chest and belly depth and the rise of the back (side).
   trap: how high the shoulders climb to the neck. */
export const BUILDS = Object.freeze({
  oak:     { name: "Oak",     hipY: 150, torso: 196, sw: 116, cw: 106, ww: 88,  hw: 78,  trap: 36, up: 112, fore: 104, ur: 35, er: 31, wr: 28, hand: 25, thigh: 37, shin: 29, foot: 30, stance: 64, cd: 92, bd: 84, hump: 30, headUp: 50, hs: 0.86, stoop: 0 },
  cedar:   { name: "Cedar",   hipY: 192, torso: 222, sw: 104, cw: 94,  ww: 78,  hw: 70,  trap: 32, up: 128, fore: 120, ur: 31, er: 28, wr: 25, hand: 24, thigh: 33, shin: 26, foot: 29, stance: 58, cd: 82, bd: 72, hump: 24, headUp: 50, hs: 0.84, stoop: 0 },
  reed:    { name: "Reed",    hipY: 166, torso: 200, sw: 94,  cw: 82,  ww: 62,  hw: 60,  trap: 26, up: 114, fore: 108, ur: 26, er: 23, wr: 21, hand: 22, thigh: 28, shin: 22, foot: 27, stance: 54, cd: 70, bd: 58, hump: 18, headUp: 50, hs: 0.84, stoop: 0 },
  boulder: { name: "Boulder", hipY: 138, torso: 200, sw: 110, cw: 114, ww: 126, hw: 106, trap: 34, up: 106, fore: 98,  ur: 38, er: 34, wr: 30, hand: 26, thigh: 43, shin: 33, foot: 32, stance: 74, cd: 98, bd: 122, hump: 28, armOut: 6, headUp: 50, hs: 0.86, stoop: 0 },
  sapling: { name: "Sapling", hipY: 110,  torso: 146, sw: 86,  cw: 80,  ww: 76,  hw: 66,  trap: 22, up: 84,  fore: 80,  ur: 27, er: 24, wr: 22, hand: 22, thigh: 30, shin: 24, foot: 26, stance: 52, cd: 70, bd: 70, hump: 14, headUp: 50, hs: 0.9, stoop: 0 },
  ridge:   { name: "Ridge",   hipY: 144, torso: 204, sw: 136, cw: 120, ww: 90,  hw: 76,  trap: 54, up: 116, fore: 106, ur: 43, er: 38, wr: 33, hand: 28, thigh: 36, shin: 28, foot: 30, stance: 66, cd: 104, bd: 86, hump: 46, headUp: 40, hs: 0.86, stoop: 6 },
});
export const BUILD_IDS = Object.freeze(Object.keys(BUILDS));

/* Stances from the front. An arm is two angles from straight down, in
   degrees, positive away from the body: the upper arm, then the forearm.
   board: where the G board is: "hands" (held low in both), "arm" (under the
   left arm), "chest" (held to the chest), "back" (slung). */
export const STANCES = Object.freeze({
  ready:   { L: [17, -30], R: [17, -30], board: "hands", lean: 0, head: 0, feet: 1 },
  stand:   { L: [15, -6], R: [13, 2], board: "arm", lean: 0, head: 0, feet: 1 },
  relaxed: { L: [9, 2], R: [12, -6], board: "arm", lean: -1.5, head: -3, feet: 0.92, shift: 6 },
  proud:   { L: [38, -118], R: [38, -118], board: "back", lean: 0, head: 3, feet: 1.12, hips: true },
  typing:  { L: [30, -72], R: [30, -72], board: "hands", lean: 0, head: -6, feet: 1, high: true, crouch: 14 },
  folded:  { L: [22, -104], R: [22, -104], board: "back", lean: 0, head: 0, feet: 1.05, folded: true },
});

const f = (n) => String(Math.round(n * 10) / 10);
const rad = (d) => (d * Math.PI) / 180;
const pt = (p) => `${f(p[0])},${f(p[1])}`;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/* A limb's piece: the hull of two circles. */
export function capsule(a, ra, b, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  if (d <= Math.abs(ra - rb) + 0.01) { const [c, r] = ra >= rb ? [a, ra] : [b, rb]; return `M${f(c[0] - r)},${f(c[1])}a${f(r)},${f(r)} 0 1,0 ${f(r * 2)},0a${f(r)},${f(r)} 0 1,0 ${f(-r * 2)},0Z`; }
  const th = Math.atan2(dy, dx), ph = Math.acos((ra - rb) / d), on = (c, r, t) => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
  const a1 = on(a, ra, th + ph), a2 = on(a, ra, th - ph), b2 = on(b, rb, th - ph), b1 = on(b, rb, th + ph);
  return `M${pt(a1)}A${f(ra)},${f(ra)} 0 ${ph < Math.PI / 2 ? 1 : 0},1 ${pt(a2)}L${pt(b2)}A${f(rb)},${f(rb)} 0 ${ph > Math.PI / 2 ? 1 : 0},1 ${pt(b1)}Z`;
}
/* A smooth closed shape through points. */
export function blob(p, k = 1) {
  const n = p.length; let d = `M${pt(p[0])}`;
  for (let i = 0; i < n; i++) { const p0 = p[(i + n - 1) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n]; d += `C${pt([p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k])} ${pt([p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k])} ${pt(p2)}`; }
  return d + "Z";
}
/* An open smooth line through points. */
export function curve(p) {
  let d = `M${pt(p[0])}`;
  for (let i = 0; i < p.length - 1; i++) { const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)]; d += `C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)}`; }
  return d;
}
/* The line along one side of a limb's piece, from s to e of its length. */
function sideLine(a, ra, b, rb, side, s = 0.2, e = 0.9, inset = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = (-dy / d) * side, ny = (dx / d) * side;
  const at = (t) => { const c = mix(a, b, t), r = ra + (rb - ra) * t - inset; return [c[0] + nx * r, c[1] + ny * r]; };
  return curve([at(s), at((s + e) / 2), at(e)]);
}

const rot = (p, c, deg) => { const r = rad(deg), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; };

/* The G board, seen from the front: the paper case and its keys. Drawn
   round its own middle, 156 by 64. */
function board(ops, c, deg, k = 1) {
  const t = `translate(${f(c[0])} ${f(c[1])}) rotate(${f(deg)}) scale(${f(k)})`;
  ops.push({ d: "M-66,-32H66A12,12 0 0,1 78,-20V20A12,12 0 0,1 66,32H-66A12,12 0 0,1 -78,20V-20A12,12 0 0,1 -66,-32Z", fill: "board", stroke: "edge", w: 3, t, part: "board" });
  let keys = "";
  for (let i = 0; i < 5; i++) keys += `M${-65 + i * 27},-21h20v16h-20Z`;
  keys += "M-65,3h26v18h-26ZM-32,3h68v18h-68ZM43,3h20v18h-20Z";
  ops.push({ d: keys, fill: "key", t, part: "keys", min: 40 });
}
/* The board's underside, slung on the back: its corner shows past a shoulder. */
function slung(ops, c, deg) {
  const t = `translate(${f(c[0])} ${f(c[1])}) rotate(${f(deg)})`;
  ops.push({ d: "M-66,-32H66A12,12 0 0,1 78,-20V20A12,12 0 0,1 66,32H-66A12,12 0 0,1 -78,20V-20A12,12 0 0,1 -66,-32Z", fill: "board", stroke: "edge", w: 3, t, part: "board" });
  ops.push({ d: "M-58,-22a3,3 0 1,0 .1,0ZM58,-22a3,3 0 1,0 .1,0ZM-58,20a3,3 0 1,0 .1,0ZM58,20a3,3 0 1,0 .1,0Z", fill: "key", t, min: 64 });
}

function fist(ops, c, r, deg, min = 56) {
  ops.push({ d: capsule(c, r, c, r), fill: "fur", part: "hand" });
  const l = [-0.42, 0, 0.42].map((u) => { const a = rot([c[0] + u * r, c[1] + r * 0.2], c, deg), b = rot([c[0] + u * r * 1.1, c[1] + r * 0.86], c, deg); return `M${pt(a)}L${pt(b)}`; }).join("");
  ops.push({ d: l, stroke: "paper", w: 2.6, min });
}
function footShape(ops, x, rx, turn, min = 56) {
  ops.push({ d: `M${f(x - rx)},-12a${f(rx)},13 0 1,0 ${f(rx * 2)},0a${f(rx)},13 0 1,0 ${f(-rx * 2)},0Z`, fill: "fur", part: "foot" });
  const o = turn * rx * 0.25;
  ops.push({ d: [-0.4, 0, 0.4].map((u) => `M${f(x + o + u * rx)},-16L${f(x + o + u * rx * 1.15)},-6`).join(""), stroke: "paper", w: 2.4, min });
}

/* The body from the front. */
export function front(build = "oak", stance = "ready", o = {}) {
  const B = typeof build === "string" ? BUILDS[build] || BUILDS.oak : build, P = typeof stance === "string" ? STANCES[stance] || STANCES.ready : stance;
  const k = o.slant ? 0.7 : 1, crouch = (P.crouch || 0), hipY = -(B.hipY - crouch) * k, shY = hipY - B.torso * k, cx = P.shift || 0;
  const ops = [], wear = o.wear || [], has = (w) => wear.includes(w);
  const sp = (x, y) => rot([cx + x, y], [cx, hipY], P.lean || 0);           // a point on the leaning spine
  const headC = sp((B.stoop || 0) * 0.6, shY - B.headUp * (o.slant ? 0.72 : 1));
  /* The legs: a hip, a knee that bows out, a foot on the ground. */
  const legs = [-1, 1].map((s) => { const H = [cx + s * B.hw * 0.56, hipY - 4], F = [s * B.stance * (P.feet || 1), -B.shin * 0.5 - 6], K = [(H[0] + F[0]) / 2 + s * (16 + crouch * 0.9), (H[1] + F[1]) / 2 + 4]; return { s, H, K, F }; });
  for (const L of legs) { ops.push({ d: capsule(L.H, B.thigh, L.K, B.thigh * 0.86) + capsule(L.K, B.thigh * 0.86, L.F, B.shin * 0.8), fill: "fur", part: "leg" }); }
  for (const L of legs) footShape(ops, L.F[0] + L.s * 6, B.foot, L.s);
  /* The trunk: one smooth shape from the neck round the shoulders, the
     chest, the waist and the hips. */
  const yc = shY + B.torso * k * 0.3, yw = shY + B.torso * k * 0.7, yb = hipY + B.thigh * 0.55;
  const side = (s) => [sp(s * B.sw * 0.5, shY - B.trap * k), sp(s * B.sw * 0.9, shY - 2), sp(s * (B.sw + 2), shY + 30 * k), sp(s * B.cw, yc), sp(s * B.ww, yw), sp(s * B.hw, hipY), sp(s * B.hw * 0.62, yb)];
  const trunk = [...side(1), sp(0, yb + 6), ...side(-1).reverse()];
  ops.push({ d: blob(trunk), fill: "fur", part: "trunk" });
  ops.push({ d: capsule([headC[0] - 26, headC[1] + 16], 50 * (B.hs || 1), sp(-10, shY + 6), 58), fill: "fur", part: "nape" });
  if (B.belly) ops.push({ d: curve([sp(-B.ww * 0.6, yw + 30 * k), sp(0, yw + 30 * k + B.belly), sp(B.ww * 0.6, yw + 30 * k)]), stroke: "paper", w: 4, min: 48, part: "belly" });
  /* What is worn on the trunk lies here, under the arms. */
  const T = { sp, shY, hipY, yc, yw, yb, B, k, trunk };
  for (const w of wear) if (WEAR[w] && WEAR[w].trunk) WEAR[w].trunk(ops, T, o);
  ops.push({ slot: "trunk" });
  /* The arms. */
  const arms = [-1, 1].map((s) => { const a0 = s < 0 ? P.L : P.R, a = [a0[0] + (B.armOut || 0), a0[1] + (B.armOut || 0) * 0.5], S = sp(s * (B.sw - B.ur * 0.3), shY + B.ur * 0.6), E = [S[0] + s * Math.sin(rad(a[0])) * B.up * (o.slant ? 0.85 : 1), S[1] + Math.cos(rad(a[0])) * B.up * k], W = [E[0] + s * Math.sin(rad(a[1])) * B.fore, E[1] + Math.cos(rad(a[1])) * B.fore * k]; return { s, S, E, W }; });
  const chest = sp(-B.cw * 0.42, yc - 6);
  const drawArm = (A, under) => {
    ops.push({ d: capsule(A.S, B.ur, A.E, B.er) + capsule(A.E, B.er, A.W, B.wr), fill: "fur", part: "arm" });
    for (const w of wear) if (WEAR[w] && WEAR[w].arm) WEAR[w].arm(ops, A, T, o);
    if (!under) ops.push({ d: sideLine(A.S, B.ur, A.E, B.er, A.s > 0 ? 1 : -1, 0.28, 0.98, 2), stroke: "paper", w: 4, min: 28, part: "armline", clip: "trunk" });
  };
  const hands = arms.map((A) => A.W);
  const mid = mix(hands[0], hands[1], 0.5);
  if (P.board === "back") { const b = []; slung(b, sp(-B.sw * 0.62, shY + 18 * k), -58); ops.unshift(...b); }
  if (P.folded) {
    /* Arms folded: the far forearm lies under, the near one over, a hand on each arm. */
    const y = yc + 22 * k, a = sp(-B.cw * 0.78, y + 6), b = sp(B.cw * 0.78, y - 2);
    for (const A of arms) ops.push({ d: capsule(A.S, B.ur, A.E, B.er), fill: "fur", part: "arm" });
    for (const w of wear) for (const A of arms) if (WEAR[w] && WEAR[w].arm) WEAR[w].arm(ops, { ...A, W: A.E, upperOnly: true }, T, o);
    ops.push({ d: capsule(arms[1].E, B.er, a, B.wr), fill: "fur", part: "arm" });
    ops.push({ d: capsule(arms[0].E, B.er, b, B.wr), fill: "fur", part: "arm" });
    ops.push({ d: sideLine(arms[0].E, B.er, b, B.wr, -1, 0.1, 0.86, 1), stroke: "paper", w: 4, min: 28 });
    ops.push({ d: sideLine(arms[0].E, B.er, b, B.wr, 1, 0.3, 0.8, 1), stroke: "paper", w: 4, min: 28 });
    for (const A of arms) ops.push({ d: sideLine(A.S, B.ur, A.E, B.er, A.s > 0 ? 1 : -1, 0.3, 0.9, 2), stroke: "paper", w: 4, min: 28 });
    fist(ops, [b[0] + 4, b[1] - 2], B.hand, -80);
  } else if (P.board === "hands") {
    for (const A of arms) drawArm(A);
    board(ops, [mid[0], mid[1] - (P.high ? 6 : 2)], P.high ? -4 : -3);
    for (const A of arms) fist(ops, [A.W[0] - A.s * 4, A.W[1] + 10], B.hand, A.s * 8);
  } else if (P.board === "arm") {
    /* Carried under the left arm: the board stands on end between arm and side. */
    const A = arms[0], c = mix(A.E, A.W, 0.62);
    drawArm(A);
    board(ops, [c[0] + B.er * 0.5 + 16, c[1] - 14], -78, 0.9);
    fist(ops, [A.W[0] + 12, A.W[1] + 12], B.hand, 24);
    drawArm(arms[1]); fist(ops, [arms[1].W[0], arms[1].W[1] + 10], B.hand, -6);
  } else {
    for (const A of arms) { drawArm(A); fist(ops, P.hips ? [A.W[0], A.W[1]] : [A.W[0], A.W[1] + 10], B.hand, A.s * (P.hips ? 70 : 8)); }
  }
  for (const w of wear) if (WEAR[w] && WEAR[w].over) WEAR[w].over(ops, T, { arms, legs }, o);
  const top = headC[1] - 140 * (B.hs || 1) - 4, wide = Math.max(B.sw + B.ur + 14, B.stance + B.foot + 10, 150);
  return {
    ops, head: { x: headC[0] + 6, y: headC[1], s: B.hs || 1, rot: P.head || 0 },
    slots: { head: [headC[0] + 6, headC[1]], shoulder: sp(-B.sw * 0.8, shY - (14 + B.trap * 0.5) * k), hip: sp(-B.ww * 0.5, yw + 4 * k), strap: sp(-B.cw * 0.5, shY + 52 * k) },
    box: [-wide, top, wide * 2, -top + 8], points: { head: headC, hands, feet: [0, 0], chest },
  };
}

/* Garments, as parts of the skeleton. Each is a list of shapes made from
   the same joints, so one definition fits every build. Colors are roles:
   "c0" the cloth, "c1" its trim; paint() makes the three tones. */
export const WEAR = {
  vest: {
    trunk(ops, T) { const { sp, shY, yw, B, k } = T, y1 = yw + 26 * k;
      const half = (s) => [sp(s * B.sw * 0.46, shY - B.trap * k + 4), sp(s * B.sw * 0.86, shY + 2), sp(s * (B.cw + 3), T.yc), sp(s * (B.ww + 4), yw), sp(s * (B.ww + 2), y1), sp(s * 10, y1 + 8), sp(s * 8, T.yc + 10), sp(s * B.sw * 0.3, shY + 6)];
      for (const s of [-1, 1]) { ops.push({ d: blob(half(s), 0.8), fill: "c0", stroke: "line", w: 3, part: "vest" }); ops.push({ d: curve([sp(s * (B.cw - 12), T.yc + 4), sp(s * (B.ww - 6), yw), sp(s * (B.ww - 8), y1 - 4)]), stroke: "c0lo", w: 7, min: 64 }); }
      ops.push({ d: `M${pt(sp(-B.cw * 0.62, T.yc + 10))}h${f(B.cw * 0.36)}`, stroke: "c1", w: 5, min: 64, cap: "round" });
    },
  },
  sweater: {
    trunk(ops, T) { const { sp, shY, yw, B, k } = T, y1 = T.hipY - 6;
      const s1 = (s) => [sp(s * B.sw * 0.5, shY - B.trap * k + 2), sp(s * B.sw * 0.9, shY), sp(s * (B.sw + 4), shY + 30 * k), sp(s * (B.cw + 3), T.yc), sp(s * (B.ww + 4), yw), sp(s * (B.hw + 3), y1)];
      ops.push({ d: blob([...s1(1), sp(0, y1 + 10), ...s1(-1).reverse(), sp(0, shY - B.trap * k + 20)], 0.9), fill: "c0", stroke: "line", w: 3, part: "sweater" });
      ops.push({ d: curve([sp(-(B.hw + 1), y1 - 12), sp(0, y1 - 2), sp(B.hw + 1, y1 - 12)]), stroke: "c0lo", w: 6, min: 64 });
      ops.push({ d: curve([sp(-B.sw * 0.44, shY - B.trap * k + 12), sp(0, shY - B.trap * k + 34), sp(B.sw * 0.44, shY - B.trap * k + 12)]), stroke: "c1", w: 8, min: 48 });
    },
    arm(ops, A, T) { const { B } = T, we = mix(A.E, A.W, A.upperOnly ? 0 : 0.8);
      ops.push({ d: capsule(A.S, B.ur + 3, A.E, B.er + 3) + (A.upperOnly ? "" : capsule(A.E, B.er + 3, we, B.wr + 4)), fill: "c0", stroke: "line", w: 3, part: "sleeve" });
      if (!A.upperOnly) ops.push({ d: `M${pt([we[0] - B.wr - 2, we[1] + 2])}L${pt([we[0] + B.wr + 2, we[1] + 2])}`, stroke: "c1", w: 7, min: 48 });
    },
  },
  jacket: {
    trunk(ops, T) { const { sp, shY, yw, B, k } = T, y1 = T.hipY + 8;
      const half = (s) => [sp(s * B.sw * 0.48, shY - B.trap * k + 2), sp(s * B.sw * 0.9, shY), sp(s * (B.sw + 5), shY + 30 * k), sp(s * (B.cw + 5), T.yc), sp(s * (B.ww + 7), yw), sp(s * (B.hw + 8), y1), sp(s * 12, y1 + 6), sp(s * 5, T.yc + 30), sp(s * B.sw * 0.2, shY + 2)];
      for (const s of [-1, 1]) ops.push({ d: blob(half(s), 0.8), fill: "c0", stroke: "line", w: 3, part: "jacket" });
      for (const s of [-1, 1]) ops.push({ d: blob([sp(s * B.sw * 0.44, shY - B.trap * k + 6), sp(s * B.sw * 0.56, shY + 14), sp(s * 14, T.yc + 16), sp(s * B.sw * 0.2, shY + 4)], 0.6), fill: "c0lo", stroke: "line", w: 2.4, min: 48 });
      ops.push({ d: `M${pt(sp(-B.cw * 0.7, T.yc + 20))}h${f(B.cw * 0.4)}`, stroke: "c0lo", w: 4, min: 64, cap: "round" });
      for (const y of [0.25, 0.5, 0.75]) ops.push({ d: capsule(sp(16, T.yc + 30 + (y1 - T.yc - 40) * y), 4, sp(16, T.yc + 30 + (y1 - T.yc - 40) * y), 4), fill: "c1", min: 64 });
    },
    arm(ops, A, T) { WEAR.sweater.arm(ops, A, T); },
  },
  sash: {
    trunk(ops, T) { const { sp, shY, B, k } = T; const a = sp(-B.sw * 0.66, shY - B.trap * k * 0.4), b = sp(B.ww * 0.96, T.yw + 30 * k), c = sp(B.ww * 0.55, T.yw + 56 * k), d = sp(-B.sw * 0.92, shY + 18 * k);
      ops.push({ d: `M${pt(a)}L${pt(b)}L${pt(c)}L${pt(d)}Z`, fill: "c0", stroke: "line", w: 3, clip: "trunk", part: "sash" });
      ops.push({ d: `M${pt(mix(a, d, 0.5))}L${pt(mix(b, c, 0.5))}`, stroke: "c1", w: 5, clip: "trunk", min: 48 });
    },
  },
  belt: {
    trunk(ops, T) { const { sp, B, k } = T, y = T.hipY - 18 * k;
      ops.push({ d: curve([sp(-(B.hw + B.ww) / 2 - 6, y - 6), sp(0, y + 6), sp((B.hw + B.ww) / 2 + 6, y - 6)]), stroke: "line", w: 23, clip: "trunk", cap: "butt" });
      ops.push({ d: curve([sp(-(B.hw + B.ww) / 2 - 6, y - 6), sp(0, y + 6), sp((B.hw + B.ww) / 2 + 6, y - 6)]), stroke: "c0", w: 17, clip: "trunk", cap: "butt", part: "belt" });
      ops.push({ d: `M${pt(sp(-13, y - 6))}h26v22h-26Z`, fill: "c1", stroke: "line", w: 3, min: 40 });
    },
  },
  gloves: { over(ops, T, J) { for (const A of J.arms) ops.push({ d: capsule([A.W[0] - A.s * 4, A.W[1] + 10], T.B.hand + 2, [A.W[0] - A.s * 4, A.W[1] + 10], T.B.hand + 2) + capsule(mix(A.E, A.W, 0.86), T.B.wr + 3, A.W, T.B.wr + 3), fill: "c0", stroke: "line", w: 3, part: "glove" }); } },
  boots: { over(ops, T, J) { for (const L of J.legs) { const x = L.F[0] + L.s * 6, rx = T.B.foot + 3; ops.push({ d: capsule(mix(L.K, L.F, 0.5), T.B.shin * 0.86 + 3, L.F, T.B.shin * 0.8 + 3) + `M${f(x - rx)},-13a${f(rx)},15 0 1,0 ${f(rx * 2)},0a${f(rx)},15 0 1,0 ${f(-rx * 2)},0Z`, fill: "c0", stroke: "line", w: 3, part: "boot" }); ops.push({ d: `M${f(x - rx + 4)},-2h${f(rx * 2 - 8)}`, stroke: "c1", w: 5, min: 48 }); } } },
};

/* Colors. A coat is a fur for each theme, measured 3 to 1 or better on
   that theme's grounds; the face stays the theme's paper. */
export const THEMES = Object.freeze({ light: { ink: "#111111", paper: "#ffffff", ground: "#ffffff" }, dark: { ink: "#f2f2f2", paper: "#15171a", ground: "#15171a" } });
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
export const blend = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));
export const lum = (h) => { const [r, g, b] = hex(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/* Turn roles into colors for a theme. o: { theme, fur, cloth: [c0, c1] } */
export function palette(o = {}) {
  const th = typeof o.theme === "string" ? THEMES[o.theme] : o.theme || THEMES.light, fur = o.fur || th.ink, c0 = (o.cloth && o.cloth[0]) || "#6b7f3a", c1 = (o.cloth && o.cloth[1]) || "#d8b24a";
  return { fur, paper: th.paper, ink: th.ink, board: th.paper === "#ffffff" || lum(th.paper) > 0.5 ? "#ffffff" : th.ink === fur ? th.paper : "#f2f2f2", key: null, edge: fur, line: "#3A2E12", c0, c1, c0lo: blend(c0, "#1A0E06", 0.22), c0hi: blend(c0, "#FFF8EC", 0.18), th };
}
/* The body's shapes as SVG markup. size is the height shown, in pixels:
   a shape marked min is left out below that size. */
export function paint(ops, o = {}) {
  const C = palette(o), size = o.size || 400, id = o.id || "b", th = C.th;
  /* The board is the paper inside the fur, as in the mark: paper case, fur keys. */
  C.board = th.paper; C.key = C.fur; C.edge = C.fur;
  if (o.vars) { C.fur = C.key = C.edge = "var(--f)"; C.paper = C.board = "var(--p)"; }
  const col = (r) => (r && r[0] === "#" ? r : C[r] || r);
  const trunk = ops.find((p) => p.part === "trunk");
  let s = trunk ? `<clipPath id="${id}-t"><path d="${trunk.d}"/></clipPath>` : "";
  for (const p of ops) {
    if (p.slot) { s += (o.slots && o.slots[p.slot]) || ""; continue; }
    if (p.min && size < p.min) continue;
    const a = [`d="${p.d}"`];
    if (p.fill) a.push(`fill="${col(p.fill)}"`); else a.push('fill="none"');
    if (p.stroke) a.push(`stroke="${col(p.stroke)}" stroke-width="${Math.max(p.w, (p.stroke === "paper" ? 1.1 : 0.9) * (o.unit || 1))}" stroke-linecap="${p.cap || "round"}" stroke-linejoin="round"`);
    if (p.t) a.push(`transform="${p.t}"`);
    const el = `<path ${a.join(" ")}/>`;
    s += p.clip ? `<g clip-path="url(#${id}-t)">${el}</g>` : el;
  }
  return s;
}
