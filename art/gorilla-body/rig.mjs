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
  oak:     { name: "Oak",     hipY: 150, torso: 196, sw: 116, cw: 106, ww: 88,  hw: 78,  trap: 36, up: 112, fore: 104, ur: 35, er: 31, wr: 28, hand: 25, thigh: 37, shin: 29, foot: 30, stance: 64, cd: 92, bd: 84, hump: 30, headUp: 50, hs: 0.86, stoop: 0, g: { hip: 112, headUp: 30, board: 1.12 } },
  cedar:   { name: "Cedar",   hipY: 192, torso: 236, sw: 110, cw: 98,  ww: 78,  hw: 70,  trap: 40, up: 138, fore: 126, ur: 31, er: 28, wr: 25, hand: 24, thigh: 33, shin: 26, foot: 29, stance: 54, cd: 82, bd: 72, hump: 30, headUp: 50, hs: 0.84, stoop: 0, g: { hip: 158, headUp: 52, fwd: -16, headX: -10, board: 1.08, elbow: -4 } },
  reed:    { name: "Reed",    hipY: 166, torso: 206, sw: 82,  cw: 72,  ww: 58,  hw: 56,  trap: 30, up: 114, fore: 108, ur: 24, er: 21, wr: 19, hand: 22, thigh: 26, shin: 21, foot: 27, stance: 50, cd: 70, bd: 60, hump: 18, headUp: 50, hs: 0.84, stoop: 0, g: { hip: 126, headUp: 20, fwd: 22, headX: 16, board: 1.04, elbow: 6, tilt: 6 } },
  boulder: { name: "Boulder", hipY: 138, torso: 190, sw: 104, cw: 114, ww: 128, hw: 112, trap: 26, up: 106, fore: 98,  ur: 38, er: 34, wr: 30, hand: 26, thigh: 46, shin: 33, foot: 32, stance: 80, cd: 98, bd: 132, hump: 28, armOut: 6, headUp: 50, hs: 0.86, stoop: 0, g: { hip: 98, headUp: 34, fwd: -4, board: 1.12, boardY: -10, elbow: 10 } },
  sapling: { name: "Sapling", hipY: 110,  torso: 128, sw: 78,  cw: 76,  ww: 80,  hw: 70,  trap: 12, up: 76,  fore: 72,  ur: 27, er: 24, wr: 22, hand: 24, thigh: 30, shin: 24, foot: 30, stance: 56, cd: 70, bd: 96, hump: 14, headUp: 50, hs: 1.0, stoop: 0, g: { hip: 78, headUp: 44, fwd: -6, headX: -8, board: 1.0, boardY: 4, elbow: -4 } },
  ridge:   { name: "Ridge",   hipY: 144, torso: 200, sw: 142, cw: 124, ww: 84,  hw: 70,  trap: 74, up: 116, fore: 106, ur: 47, er: 42, wr: 36, hand: 30, thigh: 36, shin: 28, foot: 30, stance: 60, cd: 104, bd: 86, hump: 46, headUp: 40, hs: 0.86, stoop: 6, g: { hip: 108, headUp: 10, fwd: 14, headX: 12, board: 1.16, elbow: 8, tilt: 3 } },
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

export const f = (n) => String(Math.round(n * 10) / 10);
export const rad = (d) => (d * Math.PI) / 180;
export const pt = (p) => `${f(p[0])},${f(p[1])}`;
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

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
export function sideLine(a, ra, b, rb, side, s = 0.2, e = 0.9, inset = 0) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = (-dy / d) * side, ny = (dx / d) * side;
  const at = (t) => { const c = mix(a, b, t), r = ra + (rb - ra) * t - inset; return [c[0] + nx * r, c[1] + ny * r]; };
  return curve([at(s), at((s + e) / 2), at(e)]);
}

export const rot = (p, c, deg) => { const r = rad(deg), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; };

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
  C.lit = lum(C.fur) < 0.55 ? blend(C.fur, "#ffffff", o.planes === false ? 0 : 0.17) : null; C.shade = lum(C.fur) > 0.1 ? blend(C.fur, "#000000", o.planes === false ? 0 : 0.2) : null; C.far = C.shade && o.planes !== false ? blend(C.fur, "#000000", 0.1) : C.fur;
  if (o.vars) { C.fur = C.key = C.edge = "var(--f)"; C.paper = C.board = "var(--p)"; C.lit = o.planes === false ? null : "var(--f-lit, var(--f))"; C.shade = o.planes === false ? null : "var(--f-shade, var(--f))"; C.far = o.planes === false ? C.fur : "var(--f-far, var(--f))"; }
  /* A color given as "two:<light>:<dark>" takes one for each ground. On a page a panel on the dark ground sets --wd to 1, beside its --f and --p. */
  const col = (r) => { if (typeof r === "string" && r.startsWith("two:")) { const [, light, dark] = r.split(":"); return o.vars ? `color-mix(in srgb, ${dark} calc(var(--wd, 0) * 100%), ${light})` : lum(th.paper) < 0.5 ? dark : light; } return r && r[0] === "#" ? r : C[r] || r; };
  const trunk = ops.find((p) => p.part === "trunk");
  let s = trunk ? `<clipPath id="${id}-t"><path d="${trunk.d}"/></clipPath>` : "";
  for (let p of ops) {
    if (p.slot) { s += (o.slots && o.slots[p.slot]) || ""; continue; }
    if (p.min && size < p.min) continue;
    if (p.fill === "second") p = { ...p, fill: o.vars ? "var(--f2, var(--f))" : o.second || C.fur };
    if (p.fill === "silver") p = { ...p, fill: o.vars ? "var(--silver, #a9aeb4)" : lum(C.fur) < 0.3 ? "#b4b9be" : "#9aa1a8" };
    for (const k of ["stroke", "fill"]) if (p[k] === "nlit" || p[k] === "nshade") { const c = o.vars ? (p[k] === "nlit" ? "var(--f-nl, none)" : "var(--f-ns, none)") : p[k] === "nlit" ? (lum(C.fur) < 0.3 ? blend(C.fur, "#ffffff", 0.09) : null) : lum(C.fur) > 0.1 ? blend(C.fur, "#000000", 0.08) : null; p = c && o.planes !== false ? { ...p, [k]: c, cap: "round" } : null; break; }
    if (!p) continue;
    if ((p.fill === "lit" || p.stroke === "lit") && !C.lit) continue;
    if (p.fill === "shade" && !C.shade) continue;
    if (p.tone === "far") p = { ...p, fill: C.far };
    const a = [`d="${p.d}"`];
    if (p.fill) a.push(`fill="${col(p.fill)}"`); else a.push('fill="none"');
    if (p.stroke) a.push(`stroke="${col(p.stroke)}" stroke-width="${Math.max(p.w, (p.stroke === "paper" ? 1.1 : 0.9) * (o.unit || 1))}" stroke-linecap="${p.cap || "round"}" stroke-linejoin="round"`);
    if (p.t) a.push(`transform="${p.t}"`);
    const el = `<path ${a.join(" ")}/>`;
    s += p.clip ? `<g clip-path="url(#${id}-t)">${el}</g>` : el;
  }
  return s;
}

/* ------------------------------------------------------------------------
   The body at three quarters (second drawing, after the first board read
   as blocks). The trunk is turned a little the way the head looks, the
   weight is on the near leg, the legs are short and bent, the arms long,
   and the head sits low between the shoulders. Form is given the way the
   mark gives it: paper lines where one form passes over another, and fur
   that breaks the edge. Two further tones of the coat ("lit" and "shade")
   are planes a coat may carry; paint() leaves them out where they would
   not show.
   ------------------------------------------------------------------------ */
export function tufts(ops, a, ra, b, rb, side, list, len = 18, fill = "fur", extra = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy * side, ny = ux * side; let s = "";
  for (const t of list) { const c = mix(a, b, t), r = ra + (rb - ra) * t - 4, p = [c[0] + nx * r, c[1] + ny * r], b1 = [p[0] - ux * 9, p[1] - uy * 9], b2 = [p[0] + ux * 10, p[1] + uy * 10], tip = [p[0] + nx * (len * 0.5 + 4) + ux * len, p[1] + ny * (len * 0.5 + 4) + uy * len];
    s += `M${pt(b1)}Q${pt([p[0] + nx * (len * 0.5 + 4), p[1] + ny * (len * 0.5 + 4)])} ${pt(tip)}Q${pt([p[0] + ux * 12 + nx * 2, p[1] + uy * 12 + ny * 2])} ${pt(b2)}Z`; }
  ops.push({ d: s, fill, part: "tuft", min: 40, ...extra });
}
/* The G board, larger, seen a little from above: case, keys, and the bar. */
export function gboard(ops, c, deg, k) {
  const t = `translate(${f(c[0])} ${f(c[1])}) rotate(${f(deg)}) scale(${f(k)})`;
  ops.push({ d: "M-68,-33H68A11,11 0 0,1 79,-22V22A11,11 0 0,1 68,33H-68A11,11 0 0,1 -79,22V-22A11,11 0 0,1 -68,-33Z", fill: "board", stroke: "edge", w: 3.4, t, part: "board" });
  let keys = "";
  for (let i = 0; i < 6; i++) keys += `M${-67 + i * 22.6},-23h17a2,2 0 0,1 2,2v12a2,2 0 0,1 -2,2h-17a2,2 0 0,1 -2,-2v-12a2,2 0 0,1 2,-2Z`;
  keys += "M-67,3h21a2,2 0 0,1 2,2v14a2,2 0 0,1 -2,2h-21a2,2 0 0,1 -2,-2v-14a2,2 0 0,1 2,-2ZM-37,3h74a2,2 0 0,1 2,2v14a2,2 0 0,1 -2,2h-74a2,2 0 0,1 -2,-2v-14a2,2 0 0,1 2,-2ZM48,3h19a2,2 0 0,1 2,2v14a2,2 0 0,1 -2,2h-19a2,2 0 0,1 -2,-2v-14a2,2 0 0,1 2,-2Z";
  ops.push({ d: keys, fill: "key", t, part: "keys", min: 40 });
}
/* A hand on an end of the board: the palm past the edge, the thumb on the face. */
export function grip(ops, c, r, s, deg, long = 1, fill = "fur") {
  const q = (x, y) => rot([c[0] + x * s, c[1] + y], c, deg * s), L = long;
  ops.push({ d: blob([q(-r * 1.05, -r * 0.5), q(-r * 0.2, -r * 0.92), q(r * 0.7, -r * 0.55), q(r * 0.8, r * 0.5 * L), q(r * 0.1, r * 1.0 * L), q(-r * 0.9, r * 0.7 * L)]), fill, part: "hand" });
  ops.push({ d: capsule(q(r * 0.2, -r * 0.45), r * 0.36, q(r * (1.2 + 0.3 * L), -r * 0.2), r * 0.3), fill, part: "thumb" });
  ops.push({ d: [0.1, 0.42, 0.74].map((u) => `M${pt(q(-r * 0.75 + u * r * 1.5, r * 0.2))}L${pt(q(-r * 0.7 + u * r * 1.45, r * 0.88 * L))}`).join(""), stroke: "paper", w: 2.8, min: 56 });
}
/* A foot: the sole, and the great toe set apart, as an ape's is. */
export function apeFoot(ops, c, rx0, dir, long = 1, min = 56, fill = "fur") {
  const rx = rx0 * (0.9 + 0.1 * long), x = c[0];
  ops.push({ d: blob([[x - rx * dir * 0.62, -3], [x - rx * dir * 0.7, -15], [x - rx * dir * 0.2, -25], [x + rx * dir * 0.7, -20], [x + rx * dir * 1.2, -9], [x + rx * dir * 0.9, 0], [x - rx * dir * 0.3, 0]]), fill, part: "foot" });
  /* The great toe stands off behind and to the side, like a thumb. */
  ops.push({ d: capsule([x - rx * dir * 0.3, -13], 10, [x - rx * dir * (1.2 + 0.25 * long), -4 - 3 * long], 6.5), fill, part: "toe" });
  ops.push({ d: [0.4, 0.66, 0.92].map((u) => `M${f(x + rx * dir * u)},${f(-17 + u * 6)}L${f(x + rx * dir * (u + 0.1))},-4`).join(""), stroke: "paper", w: 2.4, min });
}

/* The kinds of ape. A kind is a row of multipliers laid over a build's row,
   so every build is open to every kind and each keeps its own proportions:
   an orangutan's arms are long on every build, a chimpanzee's shoulders
   narrow on every build. hair: how far the coat hangs from arm and back.
   fur: a coat that keeps its color in both themes, with its second tones. */
export const KINDS = Object.freeze({
  gorilla: { saddle: true },
  female: { sw: 0.84, cw: 0.9, ww: 0.98, hw: 1.04, trap: 0.5, torso: 0.93, up: 0.93, fore: 0.93, ur: 0.82, er: 0.82, wr: 0.86, hand: 0.92, thigh: 0.92, shin: 0.9, foot: 0.94, stance: 0.96, g: { hip: 0.93, headUp: 12, headX: -2 }, tuft: 0.8 },
  "female-tuft": { sw: 0.84, cw: 0.9, ww: 0.98, hw: 1.04, trap: 0.5, torso: 0.93, up: 0.93, fore: 0.93, ur: 0.82, er: 0.82, wr: 0.86, hand: 0.92, thigh: 0.92, shin: 0.9, foot: 0.94, stance: 0.96, g: { hip: 0.93, headUp: 12, headX: -2 }, tuft: 0.8 },
  chimpanzee: { sw: 0.8, cw: 0.82, ww: 0.84, hw: 0.84, trap: 0.5, torso: 0.94, up: 1.04, fore: 1.12, ur: 0.74, er: 0.72, wr: 0.74, hand: 1.0, thigh: 0.74, shin: 0.76, bd: 0.92, g: { hip: 1.1, headUp: 14, elbow: -6, fwd: 4 }, tuft: 0.6, long: 1.25 },
  orangutan: { sw: 0.84, cw: 0.9, ww: 1.1, hw: 0.8, trap: 0.34, torso: 0.98, up: 1.3, fore: 1.34, ur: 0.8, er: 0.76, wr: 0.74, hand: 1.0, thigh: 0.8, shin: 0.8, stance: 0.92, bd: 1.22, g: { hip: 0.7, headUp: -8, headX: 6, elbow: 14, boardY: -14 }, hair: 54, long: 1.5, bow: 16, hang: true, fur: { base: "#B0521F", far: "#96441A", shade: "#8C3F17", lit: "#C2632E", nl: "#BC5C27", ns: "#A1491B" } },
  "orangutan-pads": { sw: 0.94, cw: 1.02, ww: 1.2, hw: 0.86, trap: 0.4, torso: 1.0, up: 1.3, fore: 1.34, ur: 0.9, er: 0.84, wr: 0.8, hand: 1.06, thigh: 0.86, shin: 0.84, stance: 0.96, bd: 1.34, g: { hip: 0.7, headUp: -10, headX: 6, elbow: 16, boardY: -14 }, hair: 70, long: 1.5, bow: 18, hang: true, pouch: true, fur: { base: "#B0521F", far: "#96441A", shade: "#8C3F17", lit: "#C2632E", nl: "#BC5C27", ns: "#A1491B" } },
});
export function ofKind(B, K) {
  const o = { ...B, g: { ...(B.g || {}) } };
  for (const [k, v] of Object.entries(K)) if (typeof v === "number" && typeof o[k] === "number") o[k] *= v;
  const g = K.g || {}; if (g.hip) o.g.hip = (o.g.hip || o.hipY * 0.74) * g.hip;
  for (const k of ["headUp", "headX", "elbow", "boardY", "fwd"]) if (g[k]) o.g[k] = (o.g[k] || (k === "headUp" ? 30 : 0)) + g[k];
  o.bd = Math.max(o.bd, B.bd); return o;
}
/* Finer shaping under a build: five numbers from -1 to 1. Each moves a few
   of the build's numbers by a bounded share, so no setting can break a
   drawing. They change the look only: a game's box never follows them. */
export const SLIDERS = Object.freeze({
  height:    { torso: 0.2, hipY: 0.28, up: 0.14, fore: 0.14, hip: 0.28 },
  shoulders: { sw: 0.26, cw: 0.14, trap: 0.42, ur: 0.2 },
  belly:     { ww: 0.42, hw: 0.2, bd: 0.7 },
  arms:      { up: 0.26, fore: 0.26, ur: 0.38, er: 0.4, wr: 0.34, hand: 0.2 },
  legs:      { hip: 0.38, hipY: 0.38, thigh: 0.22, shin: 0.22 },
});
export function shaped(B, sh) {
  if (!sh) return B; const o = { ...B, g: { ...(B.g || {}) } };
  for (const [name, row] of Object.entries(SLIDERS)) { const v = Math.max(-1, Math.min(1, Number(sh[name]) || 0)); if (!v) continue;
    for (const [k, share] of Object.entries(row)) { if (k === "hip") o.g.hip = (o.g.hip || o.hipY * 0.74) * (1 + v * share); else o[k] *= 1 + v * share; } }
  return o;
}
/* Long hair that hangs from the under side of an arm or the back, in locks
   of different lengths. */
export function drape(ops, a, b, r0, r1, n, len, tone) {
  let s = "";
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, c = mix(a, b, t), r = r0 + (r1 - r0) * t, x = c[0] + ((i * 5) % 3 - 1) * 3, y = c[1] + r * 0.45, w = 8 + ((i * 3) % 4) * 2.4, L = len * [1, 0.55, 1.25, 0.75, 0.95, 0.5, 1.15][i % 7], sway = (((i * 3) % 5) - 2) * 3.4;
    s += `M${f(x - w)},${f(y)}C${f(x - w * 0.9 + sway * 0.3)},${f(y + L * 0.5)} ${f(x - w * 0.2 + sway)},${f(y + L * 0.86)} ${f(x + sway * 1.5)},${f(y + r * 0.4 + L)}C${f(x + w * 0.5 + sway)},${f(y + L * 0.8)} ${f(x + w + sway * 0.3)},${f(y + L * 0.45)} ${f(x + w)},${f(y)}Z`; }
  ops.push({ d: s, fill: "fur", tone, part: "hair", min: 40 });
}

export function body(build = "oak", stance = "ready", o = {}) {
  const K0 = KINDS[o.kind] || KINDS.gorilla, own = o.own || {}, K = K0.hair ? { ...K0, hair: K0.hair * ({ short: 0.55, long: 1, longest: 1.45 }[own.hair] || 1) } : K0;
  const B = shaped(ofKind(typeof build === "string" ? BUILDS[build] || BUILDS.oak : build, K), o.shape), G = B.g || {}, ops = [], wear = o.wear || [], tk = (K.tuft ?? 1) * ({ short: 0.35, shaggy: 1.7 }[own.shag] || 1);
  /* A band of the coat's second tone along one side of a limb: toward the light on a dark coat, away from it on a light one. */
  const band = (a, ra, b, rb, side, s0, e0, tone, extra = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = (-dy / d) * side, ny = (dx / d) * side, at = (t, k) => { const c = mix(a, b, t), r = (ra + (rb - ra) * t) * k; return [c[0] + nx * r, c[1] + ny * r]; };
    /* A lock of the coat's second tone: it follows the limb's edge, tapers to a point at each end, and is broken along its inner edge as fur is. */
    let p = `M${pt(at(s0, 0.86))}Q${pt(at((s0 + e0) / 2, 0.98))} ${pt(at(e0, 0.86))}`; const n = 6;
    for (let i = 1; i < n; i++) { const t = e0 + ((s0 - e0) * i) / n, deep = 0.86 - 0.5 * Math.sin((Math.PI * i) / n); p += `L${pt(at(t + (e0 - s0) * 0.06, deep + 0.16))}L${pt(at(t, deep))}`; }
    ops.push({ d: p + "Z", fill: tone, min: 96, part: "plane", ...extra }); };
  const hipY = G.hip || B.hipY * 0.74, tor = B.torso, hc = [-10, -hipY], sc = [hc[0] + 16 + (G.fwd || 0), hc[1] - tor], sw = B.sw, sf = sw * 0.8;
  const yc = sc[1] + tor * 0.34, yw = sc[1] + tor * 0.72, belly = Math.max(-26, Math.min(90, (B.bd - 84) * 0.5));
  /* Joints. n is the near side (the viewer's left), f the far. */
  const Sn = [sc[0] - sw + 8, sc[1] + 14], Sf = [sc[0] + sf - 6, sc[1] + 8];
  const bk = G.board || 1.22, bc = [hc[0] + 30 + belly * 0.5, hc[1] - tor * 0.3 + (G.boardY || 0)], bdeg = -7;
  const end = (s) => rot([bc[0] + s * 80 * bk, bc[1] + 4], bc, bdeg);
  /* An orangutan lets its near arm hang to the ground and holds the board in the far one. */
  const ST = STANCE3[stance] || STANCE3.ready, held = ST.board || "hands";
  const hang = !!K.hang && stance in { ready: 1, undefined: 1 }; let Wf = end(1), Wn = hang ? [Sn[0] - B.ur * 0.9 - 18, -B.hand * 0.8] : end(-1);
  let En = hang ? [Sn[0] - B.ur * 0.9 - 30, Math.min(Sn[1] + B.up * 0.94, -B.fore * 0.72)] : [Sn[0] - 16 - (G.elbow || 0), Sn[1] + B.up * 0.8], Ef = [Sf[0] + 22 + (G.elbow || 0) * 0.6, Sf[1] + B.up * 0.74];
  /* A stance moves the arms and the board; the legs and the trunk stay the build's own. */
  let bC = bc, bD = bdeg, bK = bk;
  if (held === "side") { /* the board stood on end at the far hip, the far hand on its top; the near fist on the hip or hanging */
    bD = -82; bK = bk * 0.94; bC = [hc[0] + B.hw + belly * 0.4 + 44, hc[1] - 6]; Ef = [Sf[0] + 30, Sf[1] + B.up * 0.66]; Wf = [bC[0] + 2, bC[1] - 78 * bK];
    if (ST.near === "hip") { En = [Sn[0] - 44, Sn[1] + B.up * 0.62]; Wn = [hc[0] - B.hw * 0.86, hc[1] - 18]; }
    else { En = [Sn[0] - 20, Sn[1] + B.up * 0.86]; Wn = [En[0] + 14, Math.min(En[1] + B.fore * 0.82, -B.hand * 1.2)]; } }
  if (held === "back") { En = [Sn[0] + 2, yc + 62]; Ef = [Sf[0] + 8, yc + 52]; Wn = [sc[0] + B.cw * 0.46, yc + 34]; Wf = [sc[0] - B.cw * 0.3, yc + 58]; }
  if (held === "high") { bC = [bc[0] + 6, bc[1] - tor * 0.12]; bD = -12; Wn = rot([bC[0] - 80 * bk, bC[1] + 4], bC, bD); Wf = rot([bC[0] + 80 * bk, bC[1] + 4], bC, bD); En = [En[0] - 14, En[1] - 10]; Ef = [Ef[0] + 10, Ef[1] - 8]; }
  const Hn = [hc[0] - B.hw * 0.52, hc[1] + 4], Hf = [hc[0] + B.hw * 0.46, hc[1] + 6];
  const Fn = [-B.stance - 4, -22], Ff = [B.stance + 12, -22];
  const Kn = [(Hn[0] + Fn[0]) / 2 - 20 - (K.bow || 0), (Hn[1] + Fn[1]) / 2 + 6], Kf = [(Hf[0] + Ff[0]) / 2 + 22 + (K.bow || 0), (Hf[1] + Ff[1]) / 2 + 4];
  const headC = [sc[0] + 26 + (G.headX || 0) + (ST.headX || 0), sc[1] - (G.headUp ?? 30) - (ST.headUp || 0)], hs = B.hs || 1;
  /* Whether a top is worn: trousers then keep to the line it draws the body in to. */
  const topped = wear.some((w) => ["fieldjacket", "fisherman", "raincoat", "waistcoat"].includes(typeof w === "string" ? w : w.id));
  const cloth = (hook, J) => { for (const w of wear) { const id = typeof w === "string" ? w : w.id, def = WEAR3[id]; if (def && def[hook]) def[hook](ops, { headC, hs, topped, ...J }, grounds({ c0: "#5f6f3a", c1: "#d1a93c", ...(def.colors || {}), ...(typeof w === "object" ? w : {}) })); } };
  if (held === "back") gboard(ops, [Sn[0] + 14, sc[1] - B.trap * 0.2 + 6], 60, bk * 0.92);
  /* The far arm's upper part lies behind the trunk. */
  ops.push({ d: capsule(Sf, B.ur * 0.92, Ef, B.er * 0.92), fill: "fur", tone: "far", part: "arm-far" });
  tufts(ops, Sf, B.ur * 0.92, Ef, B.er * 0.92, -1, [0.45, 0.75], 14 * tk);
  if (K.hair) drape(ops, Sf, Ef, B.ur, B.er, 5, K.hair * 0.9, "far");
  cloth("far", { B, Sf, Ef, Wf });
  /* The legs, short and bent, the knees turned out. */
  ops.push({ d: capsule(Hf, B.thigh, Kf, B.thigh * 0.84) + capsule(Kf, B.thigh * 0.84, Ff, B.shin * 0.86), fill: "fur", tone: "far", part: "leg-far" });
  apeFoot(ops, [Ff[0] + 4, 0], B.foot + 6, 1, K.long);
  ops.push({ d: capsule(Hn, B.thigh * 1.06, Kn, B.thigh * 0.9) + capsule(Kn, B.thigh * 0.9, Fn, B.shin * 0.9), fill: "fur", part: "leg-near" });
  tufts(ops, Hn, B.thigh * 1.06, Kn, B.thigh * 0.9, 1, [0.5], 12);
  band(Hn, B.thigh * 1.06, Kn, B.thigh * 0.9, -1, 0.3, 0.95, "nshade"); band(Hn, B.thigh * 1.06, Kn, B.thigh * 0.9, 1, 0.2, 0.8, "nlit");
  apeFoot(ops, [Fn[0] - 2, 0], B.foot + 4, -1, K.long);
  /* The trunk: the back's rise behind the head, the near shoulder forward
     and large, the far one turned away, the belly toward the far side. */
  const trunk = [
    [sc[0] - sw * 0.34, sc[1] - B.trap - 6], [sc[0] - sw * 0.74, sc[1] - B.trap * 0.5], [Sn[0] - B.ur * 0.72, Sn[1] + 4], [Sn[0] - B.ur * 0.5, Sn[1] + 44],
    [sc[0] - B.cw + 4, yc + 14], [hc[0] - B.ww + 2, yw], [hc[0] - B.hw - 6, hc[1] - 6], [hc[0] - B.hw * 0.6, hc[1] + B.thigh * 0.62], [hc[0] + 2, hc[1] + B.thigh * 0.46],
    [hc[0] + B.hw * 0.62, hc[1] + B.thigh * 0.56], [hc[0] + B.hw * 0.96 + belly * 0.4, hc[1] - 8], [hc[0] + B.ww * 0.94 + belly, yw + 4], [sc[0] + B.cw * 0.9 + belly * 0.3, yc + 8],
    [Sf[0] + B.ur * 0.5, Sf[1] + 30], [Sf[0] + B.ur * 0.4, Sf[1] - 6], [sc[0] + sf * 0.5, sc[1] - B.trap * 0.36], [sc[0] + sw * 0.1, sc[1] - B.trap],
  ];
  if (K.hair) { drape(ops, [sc[0] - sw * 0.7, sc[1] + 20], [sc[0] - B.cw + 6, yc + 40], 4, 4, 4, K.hair * 0.8); drape(ops, [sc[0] - B.cw + 10, yc + 30], [hc[0] - B.hw + 6, hc[1] + 6], 6, 6, 6, K.hair * 0.9); drape(ops, [hc[0] - B.hw * 0.4, hc[1] + B.thigh * 0.3], [hc[0] + B.hw * 0.8, hc[1] + B.thigh * 0.2], 4, 4, 5, K.hair * 0.5); }
  ops.push({ d: blob(trunk, 0.92), fill: "fur", part: "trunk" });
  if (K.pouch) ops.push({ d: curve([[headC[0] - 44, headC[1] + 74 * hs], [headC[0] - 4, headC[1] + 104 * hs], [headC[0] + 46, headC[1] + 78 * hs]]), stroke: "paper", w: 4, clip: "trunk", min: 44, part: "pouch" });
  /* Fur breaks the edge at the shoulder and the flank. */
  tufts(ops, [sc[0] - sw * 0.2, sc[1] - B.trap], 10, [Sn[0] - 4, Sn[1] - 6], B.ur * 0.8, 1, [0.66, 0.92], 13 * tk);
  tufts(ops, [sc[0] - B.cw + 6, yc + 20], 8, [hc[0] - B.hw - 2, hc[1] - 10], 8, 1, [0.25, 0.6], 12);
  /* Planes of the coat. */
  ops.push({ d: curve([[sc[0] - sw * 0.2, sc[1] - B.trap + 9], [sc[0] - sw * 0.66, sc[1] - B.trap * 0.5 + 9], [Sn[0] - B.ur * 0.5, Sn[1] + 10]]), stroke: "nlit", w: 9, clip: "trunk", min: 96, part: "plane" });
  ops.push({ d: blob([[sc[0] + B.cw * 0.92 + belly * 0.3, yc + 4], [hc[0] + B.ww * 0.96 + belly, yw + 2], [hc[0] + B.hw + belly * 0.4, hc[1] - 4], [hc[0] + 6, hc[1] + B.thigh * 0.5], [hc[0] - B.ww * 0.34, hc[1] - 4], [hc[0] + B.ww * 0.36 + belly * 0.5, yw + 14], [sc[0] + B.cw * 0.5 + belly * 0.3, yc + 40]], 0.9), fill: "shade", clip: "trunk", part: "plane", min: 64 });
  /* A silver back, for a grown male gorilla: seen from the front it shows along the back's edge, the flank, and the hip. */
  const silver = own.saddle && K0.saddle ? (own.saddle === "broad" ? 1 : 0.6) : 0;
  if (silver) { const w = 34 + 30 * silver, low = silver === 1 ? [hc[0] - B.hw + w * 0.7, hc[1] + 16] : [hc[0] - B.ww + w * 0.6, yw + 6];
    const inner = [[sc[0] + sw * 0.02, sc[1] - B.trap * 0.5], [Sn[0] + B.ur * 0.9, Sn[1] + 6], [sc[0] - B.cw + w, yc + 16], [hc[0] - B.ww + w * 0.9, yw - 4], low];
    ops.push({ d: blob([[sc[0] - sw * 0.1, sc[1] - B.trap - 40], ...inner, [low[0] - 120, low[1] + 10], [sc[0] - B.cw - 120, yc], [sc[0] - sw - 80, sc[1] - B.trap - 40]], 0.8), fill: "silver", clip: "trunk", min: 28, part: "saddle" });
    for (let i = 0; i < inner.length - 1; i++) tufts(ops, inner[i], 4, inner[i + 1], 4, -1, [0.3, 0.7], 16, "silver", { clip: "trunk" }); }
  /* The chest: one line under each side of it, as the mark draws a brow. */
  if (held !== "back") ops.push({ d: curve([[sc[0] + sf * 0.56, yc + 2], [sc[0] + sf * 0.34, yc + 8], [sc[0] + 16, yc + 5]]) + curve([[sc[0] - 8, yc + 6], [sc[0] - sw * 0.32, yc + 12], [Sn[0] + B.ur * 1.0, yc + 2]]), stroke: "paper", w: 4, clip: "trunk", min: 44, part: "chest" });
  if (own.second) { const cL = [[sc[0] - sw * 0.2, sc[1] + 8], [sc[0] - B.cw * 0.5, yc + 6], [hc[0] - B.ww * 0.3, yw + 6], [hc[0] + 10 + belly * 0.4, hc[1] - 12]], cR = [[hc[0] + 10 + belly * 0.4, hc[1] - 12], [hc[0] + B.ww * 0.56 + belly * 0.7, yw + 4], [sc[0] + B.cw * 0.6 + belly * 0.3, yc + 6], [sc[0] + sf * 0.36, sc[1] + 6]];
    ops.push({ d: blob([...cL, ...cR.slice(1)], 0.9), fill: "second", clip: "trunk", part: "second" });
    for (let i = 0; i < 3; i++) { tufts(ops, cL[i], 3, cL[i + 1], 3, 1, [0.3, 0.72], 15, "second", { clip: "trunk" }); tufts(ops, cR[i + 1], 3, cR[i], 3, 1, [0.3, 0.72], 15, "second", { clip: "trunk" }); } }
  if (own.second && held !== "back") ops.push({ d: curve([[sc[0] + sf * 0.56, yc + 2], [sc[0] + sf * 0.34, yc + 8], [sc[0] + 16, yc + 5]]) + curve([[sc[0] - 8, yc + 6], [sc[0] - sw * 0.32, yc + 12], [Sn[0] + B.ur * 1.0, yc + 2]]), stroke: "paper", w: 4, clip: "trunk", min: 44 });
  /* Legs' and feet's clothing: over the fur of the legs and the hips, under every coat, arm and hand. */
  cloth("leg", { B, sc, hc, yc, yw, belly, trunk, tor, Hn, Kn, Fn, Hf, Kf, Ff, K });
  ops.push({ slot: "trunk" });
  if (held === "back") ops.push({ d: curve([[Sn[0] + 10, sc[1] - B.trap * 0.2], [sc[0] + 6, yc + 10], [hc[0] + B.ww * 0.8 + belly, yw + 10]]), stroke: "#7a5a2e", w: 10, clip: "trunk", cap: "butt", part: "strap" });
  cloth("trunk", { B, sc, hc, yc, yw, Sn, Sf, sw, sf, belly, trunk, tor, legs: { Kn, Kf } });
  /* The far forearm comes round to the board's far end. */
  ops.push({ d: capsule(Ef, B.er * 0.92, Wf, B.wr * 0.95), fill: "fur", tone: "far", part: "forearm-far" });
  tufts(ops, Ef, B.er * 0.92, Wf, B.wr * 0.95, -1, [0.25, 0.55], 15 * tk);
  if (K.hair) drape(ops, Ef, mix(Ef, Wf, 0.86), B.er, B.wr, 6, K.hair * 1.0, "far");
  ops.push({ d: sideLine(Ef, B.er * 0.92, Wf, B.wr * 0.95, 1, 0.15, 0.8, 1), stroke: "paper", w: 3.6, clip: "trunk", min: 44 });
  if (own.second) { ops.push({ d: capsule(mix(Ef, Wf, 0.34), 3, Wf, B.wr * 0.95), fill: "second", part: "second" }); tufts(ops, Wf, B.wr * 0.8, mix(Ef, Wf, 0.3), 6, 1, [0.2, 0.5], 13, "second"); }
  cloth("farfore", { B, Sf, Ef, Wf });
  if (held !== "back") gboard(ops, bC, bD, bK);
  /* The near arm, over all. */
  ops.push({ d: capsule(Sn, B.ur * 1.08, En, B.er * 1.04) + capsule(En, B.er * 1.04, Wn, B.wr * 1.04), fill: "fur", part: "arm-near" });
  tufts(ops, Sn, B.ur * 1.08, En, B.er, 1, [0.35, 0.62, 0.86], 15 * tk);
  tufts(ops, En, B.er * 1.04, Wn, B.wr * 1.04, 1, [0.12, 0.38, 0.62], 19 * tk);
  if (K.hair) { drape(ops, mix(Sn, En, 0.1), En, B.ur, B.er, hang ? 5 : 5, K.hair * (hang ? 0.8 : 1)); if (hang) { tufts(ops, En, B.er * 1.04, Wn, B.wr * 1.04, 1, [0.05, 0.22, 0.4, 0.58, 0.74], K.hair * 0.62); tufts(ops, En, B.er * 1.04, Wn, B.wr * 1.04, -1, [0.12, 0.34, 0.56], K.hair * 0.5); drape(ops, [En[0] - B.er, En[1] - 10], [En[0] + B.er, En[1] - 4], 4, 4, 3, K.hair * 0.9); } else drape(ops, En, mix(En, Wn, 0.78), B.er, B.wr, 5, K.hair * 0.9); }
  if (silver) band(Sn, B.ur * 1.08, En, B.er * 1.04, 1, 0.0, 0.5 + 0.3 * silver, "silver", { min: 28 });
  band(Sn, B.ur * 1.08, En, B.er * 1.04, 1, 0.02, 0.5, "nlit"); band(Sn, B.ur * 1.08, En, B.er * 1.04, -1, 0.35, 0.95, "nshade"); band(En, B.er * 1.04, Wn, B.wr * 1.04, hang ? -1 : 1, 0.15, 0.8, hang ? "nshade" : "nlit");
  ops.push({ d: sideLine(Sn, B.ur * 1.08, En, B.er * 1.04, -1, 0.3, held === "back" ? 0.72 : 1.0, 1.5), stroke: "paper", w: 4, clip: "trunk", min: 28, part: "armline" });
  if (own.second) { ops.push({ d: capsule(mix(En, Wn, 0.3), 3, Wn, B.wr * 1.04), fill: "second", part: "second" }); tufts(ops, Wn, B.wr * 0.9, mix(En, Wn, 0.26), 6, -1, [0.2, 0.5], 14, "second"); tufts(ops, Wn, B.wr * 0.9, mix(En, Wn, 0.26), 6, 1, [0.25, 0.55], 14, "second"); }
  if (held === "back") ops.push({ d: sideLine(En, B.er * 1.04, Wn, B.wr * 1.04, 1, 0.34, 0.96, 1) + sideLine(En, B.er * 1.04, Wn, B.wr * 1.04, -1, 0.2, 0.96, 1), stroke: "paper", w: 4, clip: "trunk", min: 28 });
  cloth("arm", { B, Sn, En, Wn });
  const gl = (wear.map((w) => (typeof w === "string" ? { id: w } : w)).find((w) => w.id === "gloves") || null), glove = gl ? gl.c0 || WEAR3.gloves.colors.c0 : "fur";
  if (hang) { ops.push({ d: blob([[Wn[0] - B.hand * 0.9, Wn[1] - B.hand * 0.6], [Wn[0] + B.hand * 0.7, Wn[1] - B.hand * 0.8], [Wn[0] + B.hand * 1.5, Wn[1] + B.hand * 0.2], [Wn[0] + B.hand * 1.2, -1], [Wn[0] - B.hand * 0.7, -1]]), stroke: "paper", w: 7, min: 40, part: "hand-edge" }); ops.push({ d: blob([[Wn[0] - B.hand * 0.9, Wn[1] - B.hand * 0.6], [Wn[0] + B.hand * 0.7, Wn[1] - B.hand * 0.8], [Wn[0] + B.hand * 1.5, Wn[1] + B.hand * 0.2], [Wn[0] + B.hand * 1.2, -1], [Wn[0] - B.hand * 0.7, -1]]), fill: "fur", part: "hand" }); ops.push({ d: [0.2, 0.6, 1.0].map((u) => `M${f(Wn[0] + B.hand * u)},${f(Wn[1] - B.hand * 0.1)}L${f(Wn[0] + B.hand * (u + 0.15))},-3`).join(""), stroke: "paper", w: 2.6, min: 56 }); }
  else if (held === "hands" || held === "high") grip(ops, [Wn[0] - 2, Wn[1] + 2], B.hand * 1.12, 1, bD + 6, K.long, glove);
  else fistAt(ops, Wn, B.hand * 1.1, held === "back" ? 80 : ST.near === "hip" ? -60 : 10, glove);
  if (held === "hands" || held === "high") grip(ops, [Wf[0] + 2, Wf[1] + 2], B.hand * 1.02, -1, -bD + 4, K.long, glove);
  else if (held === "side") grip(ops, [Wf[0], Wf[1] - 2], B.hand * 1.02, -1, 84, K.long, glove);
  /* folded: the far hand lies under the near arm */
  cloth("over", { B, Sn, En, Wn, Sf, Ef, Wf, Kn, Fn, Kf, Ff, K });
  const shoulder = [Sn[0] + 6, sc[1] - (16 + B.trap * 0.5)];
  /* The box holds the head's whole square, and the tallest thing that can stand at the shoulder. */
  const top = Math.min(headC[1] - 140 * hs, shoulder[1] - 172 * hs) - 4, left = Math.min(En[0] - B.er - 26, Fn[0] - B.foot - 22, headC[0] - 150 * hs, shoulder[0] - 52 * hs, Wn[0] - B.hand * 2), right = Math.max(Ef[0] + B.er + 22, Wf[0] + B.hand * 2.4, held === "side" ? bC[0] + 44 : 0, Ff[0] + B.foot + 26, headC[0] + 150 * hs), bottom = 10;
  return {
    ops, head: { x: headC[0], y: headC[1], s: hs, rot: (G.tilt || 0) + (ST.tilt || 0) },
    slots: { head: headC, shoulder, hip: [hc[0] - B.ww * 0.5, yw + 2], strap: [sc[0] - B.cw * 0.34, sc[1] + 62] },
    box: [left, top, right - left, -top + 8], points: { head: headC, hands: [Wn, Wf], feet: [0, 0], chest: [sc[0] - B.cw * 0.42, yc - 22] }, fur: K.fur || null,
  };
}
/* A garment's color may be a pair, { light, dark }: one for each ground. */
const grounds = (colors) => Object.fromEntries(Object.entries(colors).map(([k, v]) => [k, v && typeof v === "object" ? `two:${v.light}:${v.dark}` : v]));
function fistAt(ops, c, r, deg, fill = "fur") {
  ops.push({ d: capsule(c, r, c, r), fill, part: "hand" });
  ops.push({ d: [-0.42, 0, 0.42].map((u) => `M${pt(rot([c[0] + u * r, c[1] + r * 0.15], c, deg))}L${pt(rot([c[0] + u * r * 1.1, c[1] + r * 0.86], c, deg))}`).join(""), stroke: "paper", w: 2.6, min: 56 });
}
/* The stances. board: "hands" (held at the belly), "high" (raised to type),
   "side" (stood on end at the hip). A fifth, arms folded with the board
   slung on the back ("back"), was drawn and left out: it did not read. */
export const STANCE3 = Object.freeze({
  ready:   { board: "hands" },
  typing:  { board: "high", tilt: 7, headX: 4, headUp: -8 },
  proud:   { board: "side", near: "hip", headUp: 10, tilt: -4 },
  relaxed: { board: "side", near: "hang", tilt: 3 },
});
/* Clothing, as parts of the skeleton: one definition fits every build and
   kind. A piece on the trunk is a band cut by the trunk's own outline, so
   it can never stand off the body. Cloth has three tones and a dark line. */
const lo = (c) => blend(c, "#1A0E06", 0.22), hi = (c) => blend(c, "#FFF8EC", 0.18), LINE = "#3A2E12";
const bandOf = (T, y0, y1) => `M${f(T.sc[0] - 400)},${f(y0)}H${f(T.sc[0] + 400)}V${f(y1)}H${f(T.sc[0] - 400)}Z`;
const front3 = (T, y1) => curve([[T.sc[0] + 30, T.sc[1] - 10], [T.sc[0] + 16, T.yc + 20], [T.hc[0] + 22 + T.belly * 0.5, y1 + 6]]);
function coat3(ops, T, C, y1, open) {
  ops.push({ d: bandOf(T, T.sc[1] - 200, y1), fill: C.c0, clip: "trunk", part: "cloth" });
  ops.push({ d: blob([[T.sc[0] + T.B.cw * 0.5 + T.belly * 0.3, T.yc + 30], [T.hc[0] + T.B.ww + T.belly + 30, T.yw], [T.hc[0] + T.B.hw + 40, y1 + 10], [T.hc[0] - 10, y1 + 10], [T.hc[0] + T.B.ww * 0.3 + T.belly * 0.5, T.yw + 6]], 0.9), fill: lo(C.c0), clip: "trunk", min: 48 });
  ops.push({ d: `M${f(T.sc[0] - 400)},${f(y1)}H${f(T.sc[0] + 400)}`, stroke: LINE, w: 4, clip: "trunk", cap: "butt", min: 40 });
  if (open) { ops.push({ d: front3(T, y1), stroke: LINE, w: open + 6, clip: "trunk", cap: "butt" }); ops.push({ d: front3(T, y1), stroke: "fur", w: open, clip: "trunk", cap: "butt" }); }
  else ops.push({ d: front3(T, y1), stroke: lo(C.c0), w: 4, clip: "trunk", min: 48 });
}
const sleeve = (ops, a, ra, b, rb, c, upTo = 1, tone) => { const e = mix(a, b, upTo); ops.push({ d: capsule(a, ra + 3, e, ra + (rb - ra) * upTo + 3), fill: tone ? lo(c) : c, part: "sleeve" }); };
const ribbons = (ops, T, n = 3) => { const [x, y] = [T.sc[0] - T.B.cw * 0.5, T.yc - 30]; for (let i = 0; i < n; i++) ops.push({ d: `M${f(x + i * 15)},${f(y)}h12v8h-12Z`, fill: ["#b8282e", "#e2b227", "#2f6f8f"][i % 3], stroke: LINE, w: 1.6, clip: "trunk", min: 64, part: "ribbon" }); };
/* Cloth with a cut of its own: an outline round the whole shape (stroked
   first, filled over, so that pieces drawn as one path keep no inner line),
   then its seams and hardware. These garments stand a little off the body. */
const inked = (ops, d, fill, extra = {}, w = 7, line = LINE) => { ops.push({ d, stroke: line, w, ...extra, part: undefined }); ops.push({ d, fill, ...extra }); };
const stitch = (ops, d, stroke, w, min, extra = {}) => ops.push({ d, stroke, w, min, ...extra });
const ball = (c, r) => `M${f(c[0] - r)},${f(c[1])}a${f(r)},${f(r)} 0 1,1 ${f(r * 2)},0a${f(r)},${f(r)} 0 1,1 ${f(-r * 2)},0Z`;
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const off = (p, u, along, across) => [p[0] + u[0] * along - u[1] * across, p[1] + u[1] * along + u[0] * across];
/* A limb's piece with flat ends, wound as capsule() is, so the two join. */
const tube = (a, ra, b, rb) => { const u = unit(a, b); return `M${pt(off(a, u, 0, ra))}L${pt(off(a, u, 0, -ra))}L${pt(off(b, u, 0, -rb))}L${pt(off(b, u, 0, rb))}Z`; };
const poly = (p) => `M${p.map(pt).join("L")}Z`;
const run = (p) => curve(p).replace(/^M/, "L");
/* Take from what is drawn so far, after the part named `from`, what a garment covers. */
const shear = (ops, from, test) => { const a = from ? ops.findIndex((p) => p.part === from) : 0; if (a < 0) return; for (let i = ops.length - 1; i >= a; i--) if (test(ops[i])) ops.splice(i, 1); };
const fuzz = (p) => p.part === "tuft" || p.part === "hair";
/* The trunk as cloth sees it: P(u, y) is a point u of the way from the front's
   middle line (0) to the body's edge (-1 near, 1 far) at height y, g beyond it. */
/* The trunk with the near flank drawn in to the back's own line, from the
   shoulder to the hip: a low belly's point there, or a wide hip, would stand
   out of a coat as a tail does. */
const tucked = (t) => t.map((p, i) => { if (i < 3 || i > 6) return p; const a = t[2], b = [Math.max(t[6][0], a[0] - 20), t[6][1]]; if (i === 6) return b; const on = a[0] + ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1] || 1); return [Math.max(p[0], on - 7), p[1]]; });
/* Under a top, the fur is drawn in the same way, so none shows past the cloth. */
const tuck = (ops, T) => { const i = ops.findIndex((p) => p.part === "trunk"); if (i >= 0) ops[i] = { ...ops[i], d: blob(tucked(T.trunk), 0.92) }; };
function frame(T, drawnIn = true) {
  const t = drawnIn ? tucked(T.trunk) : T.trunk, L = [1, 2, 3, 4, 5, 6].map((i) => t[i]), R = [15, 14, 13, 12, 11, 10].map((i) => t[i]);
  const at = (l, y) => { if (y <= l[0][1]) return l[0][0]; for (let i = 1; i < l.length; i++) if (y <= l[i][1]) return l[i - 1][0] + ((l[i][0] - l[i - 1][0]) * (y - l[i - 1][1])) / (l[i][1] - l[i - 1][1] || 1); return l[l.length - 1][0]; };
  const M = [[T.sc[0] + 28, T.sc[1]], [T.sc[0] + 17, T.yc + 20], [T.hc[0] + 16 + T.belly * 0.5, T.hc[1]]];
  const mid = (y) => { const i = y < M[1][1] ? 0 : 1, a = M[i], b = M[i + 1]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); };
  const P = (u, y, g = 0) => { const m = mid(y); return [u < 0 ? m + u * (m - at(L, y) + g) : m + u * (at(R, y) + g - m), y]; };
  /* A coat's outline: g off the body, its hem at y1, dipped by dip and widened by flare. */
  const shell = (g, y1, dip = 8, flare = 0) => {
    const ys = [T.sc[1] + 16, T.sc[1] + 56, T.yc + 14, (T.yc + T.yw) / 2 + 8, T.yw, T.yw + 34].filter((y) => y < y1 - 14);
    const l = [...ys.map((y) => P(-1, y, g)), [P(-1, y1 - 13, g)[0] - flare * 0.7, y1 - 13], [P(-1, y1, g)[0] - flare + 9, y1]], r = [...ys.map((y) => P(1, y, g)), [P(1, y1 - 13, g)[0] + flare * 0.7, y1 - 13], [P(1, y1, g)[0] + flare - 9, y1]];
    const top = [[t[15][0] + g * 0.4, t[15][1] - g], [t[16][0], t[16][1] - g], [t[0][0], t[0][1] - g], [t[1][0] - g * 0.7, t[1][1] - g * 0.7]];
    return `M${pt(l[0])}${run(l)}${run([l[l.length - 1], P(-0.5, y1 + dip * 0.8), P(0, y1 + dip), P(0.5, y1 + dip * 0.8), r[r.length - 1]])}${run([...r].reverse())}${run([r[0], ...top, l[0]])}Z`;
  };
  return { P, shell, mid };
}
/* The chin's place: where a collar lies. */
const neck = (T) => [T.headC[0] - 4, T.headC[1] + 74 * T.hs];
/* A collar is narrower on narrow shoulders. */
const girth = (T) => Math.max(0.74, Math.min(1, 0.42 + T.sw / 200));
/* The near sleeve, set into its armhole: the cloth covers the whole arm, but
   the outline runs only round the outer side and under the arm, and the
   body's side of the shoulder is closed by the armhole's own seam. */
function setIn(ops, S, ra, E, rb, e, rc, C) {
  const u = unit(S, E), v = unit(E, e), line = C.rim || LINE, ph = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / (Math.hypot(E[0] - S[0], E[1] - S[1]) || 1))));
  const cos = Math.cos(ph), sin = Math.sin(ph), out = (p, r, k) => off(p, u, r * cos, r * sin * k), across = [-v[1], v[0]];
  const top = off(S, u, -ra * 0.9, -ra * 0.44), pit = out(S, ra, -1), i0 = out(E, rb, -1), i1 = off(E, v, 0, -rb), i2 = off(e, v, 0, -rc);
  /* Where the two inner edges meet, inside the bend. */
  const cross = (a, b, c, d) => { const x = b[0] - a[0], y = b[1] - a[1], z = d[0] - c[0], w = d[1] - c[1], n = x * w - y * z, t = n ? ((c[0] - a[0]) * w - (c[1] - a[1]) * z) / n : 1; return t > 0 && t <= 1.05 ? mix(a, b, t) : b; };
  const bend = cross(pit, i0, i1, i2), o1 = out(E, rb, 1), o2 = off(E, v, 0, rb), n1 = [o1[0] - E[0], o1[1] - E[1]], n2 = [o2[0] - E[0], o2[1] - E[1]];
  inked(ops, capsule(S, ra, E, rb) + tube(E, rb, e, rc), C.c0, { part: "sleeve" }, 0, line);
  const d = `M${pt(top)}A${f(ra)},${f(ra)} 0 0,0 ${pt(out(S, ra, 1))}L${pt(o1)}${n1[0] * n2[1] - n1[1] * n2[0] < 0 ? `A${f(rb)},${f(rb)} 0 0,0 ${pt(o2)}` : `L${pt(o2)}`}L${pt(off(e, v, 0, rc))}L${pt(i2)}L${pt(bend)}L${pt(pit)}`;
  ops.push({ d, stroke: line, w: 4 });
  /* The armhole's seam, which the body and the sleeve share, and its stitching on the body's side. */
  const hollow = mix(mix(top, pit, 0.5), S, 0.3), seam = (k) => `M${pt(off(top, u, 0, -k))}Q${pt(off(hollow, u, 0, -k))} ${pt(off(pit, u, -k * 0.4, -k))}`;
  ops.push({ d: seam(0), stroke: LINE, w: 4, min: 80 }); stitch(ops, seam(8), lo(lo(C.c0)), 2.4, 150);
  /* The cloth breaks at the elbow: a deep fold from inside the bend, and a short one above it. */
  const fold = (from, len, deep) => { const tip = off(from, across, 2, len); return `M${pt(from)}Q${pt(off(from, v, deep, len * 0.5))} ${pt(tip)}Q${pt(off(from, v, deep * 0.25, len * 0.45))} ${pt(off(from, v, deep * 0.55, 0))}Z`; };
  ops.push({ d: fold(bend, rb * 1.2, 13), fill: lo(C.c0), stroke: lo(lo(C.c0)), w: 2.6, min: 80 });
  ops.push({ d: fold(off(bend, u, -17, 2), rb * 0.72, -9), fill: lo(C.c0), stroke: lo(lo(C.c0)), w: 2, min: 130 });
}
/* The two sleeves of a coat, g thick, ending at `end` of the forearm; dress()
   adds what is on them. The near one has its set-in shoulder seam. The far
   one is one piece from behind the body to the cuff, in the shaded tone, so
   that its elbow is never a patch of its own on the coat. */
function sleeves(g, end, dress) {
  return {
    far(ops, J, C) { shear(ops, "arm-far", fuzz); inked(ops, capsule(J.Sf, J.B.ur * 0.92 + g, J.Ef, J.B.er * 0.92 + g), lo(C.c0), { part: "sleeve" }, 7, C.rim || LINE); },
    farfore(ops, J, C) { shear(ops, "forearm-far", fuzz); const e = mix(J.Ef, J.Wf, end), ra = J.B.ur * 0.92 + g, rb = J.B.er * 0.92 + g, rc = J.B.wr * 0.95 + g, v = unit(J.Sf, J.Ef);
      inked(ops, poly([off(J.Sf, v, 0, -ra * 0.45), off(J.Sf, v, 0, -ra), off(J.Ef, v, 0, -rb), off(J.Ef, v, 0, rb)]) + ball(J.Ef, rb) + tube(J.Ef, rb, e, rc), lo(C.c0), { part: "sleeve" }, 7, C.rim || LINE);
      if (dress) dress(ops, { S: J.Sf, E: J.Ef, e, ra, rb, rc, far: true, J }, C); },
    arm(ops, J, C) { shear(ops, "arm-near", fuzz); const e = mix(J.En, J.Wn, end), ra = J.B.ur * 1.08 + g, rb = J.B.er * 1.04 + g, rc = J.B.wr * 1.04 + g, v = unit(J.Sn, J.En);
      setIn(ops, J.Sn, ra, J.En, rb, e, rc, C);
      if (dress) dress(ops, { S: J.Sn, E: J.En, e, ra, rb, rc, far: false, J }, C); },
  };
}
/* What a long-sleeved coat covers on the trunk. */
const under = (ops, T) => { tuck(ops, T); shear(ops, null, (p) => p.part === "hair"); shear(ops, "trunk", fuzz); };
/* The folds where an elbow bends, fanned from its inner side. */
const creases = (ops, a, color, min = 90) => { const u = unit(a.E, a.e), s = a.far ? 1 : -1; stitch(ops, [[-15, -24, 0.2], [0, -1, 0.02], [14, 22, 0.28]].map(([from, to, k]) => `M${pt(off(a.E, u, from, s * a.rb * 0.93))}Q${pt(off(a.E, u, (from + to) / 2 + 5, s * a.rb * 0.55))} ${pt(off(a.E, u, to, s * a.rb * k))}`).join(""), color, 3.6, min); };
/* A band at a sleeve's end. */
const cuff = (ops, a, color, h = 15, extra = 1.5) => { const u = unit(a.E, a.e), s = off(a.e, u, -h, 0); inked(ops, tube(s, a.rc + extra + 0.5, a.e, a.rc + extra), color, { min: 80 }, 5.5); return { u, s }; };
/* The way down a shin, never far from upright, so that a hem lies level on a leg bowed flat. */
const downward = (a, b) => { const u = unit(a, b), x = Math.max(-0.4, Math.min(0.4, u[0])); return [x, Math.sqrt(1 - x * x)]; };
/* A foot's end of a bare leg, high enough that no fur shows under the ground line. */
const raised = (p, r) => [p[0], Math.min(p[1], -r - 8)];
/* Legs in cloth: one outline from the waist, down the outside of one bowed
   leg to `to` of its shin, up to the crotch, and round the other. */
function trousersPath(J, waist, to, g) {
  const F = frame(J, J.topped), B = J.B, crotch = [J.hc[0] + 4, Math.min(-30, J.hc[1] + B.thigh * 0.7)];
  const legs = [[J.Hn, J.Kn, J.Fn, B.thigh * 1.06, B.thigh * 0.9, B.shin * 0.9, -1], [J.Hf, J.Kf, J.Ff, B.thigh, B.thigh * 0.84, B.shin * 0.86, 1]].map(([H, K, Ft, a, b, c, dir]) => { const m = mix(K, Ft, to), e = [Ft[0] + Math.max(-7, Math.min(7, m[0] - Ft[0])), m[1]], u = downward(K, e), re = b + (c - b) * to + g, side = (p, v, r) => [p[0] + Math.abs(v[1]) * r, Math.min(-19, p[1] - v[0] * r * (v[1] < 0 ? -1 : 1))];
    const uk = unit(H, Ft), out = side(K, uk, dir * (b + g)), inn = side(K, uk, -dir * (b + g) * 0.8), eo = side(e, u, dir * re), ei = side(e, u, -dir * re);
    return { H, K, e, a: a + g, b: b + g, c: re, dir, out, inn, eo, ei, hip: [F.P(dir, J.hc[1] - 6, g)[0], Math.max(J.hc[1] - 6, waist + 12)] }; });
  const [n, f2] = legs, top = [F.P(-1, waist - 8, g), F.P(1, waist - 8, g)];
  const d = `M${pt(top[0])}${run([top[0], n.hip, n.out, n.eo])}Q${pt([(n.eo[0] + n.ei[0]) / 2, (n.eo[1] + n.ei[1]) / 2 + 6])} ${pt(n.ei)}${run([n.ei, n.inn, crotch])}${run([crotch, f2.inn, f2.ei])}Q${pt([(f2.eo[0] + f2.ei[0]) / 2, (f2.eo[1] + f2.ei[1]) / 2 + 6])} ${pt(f2.eo)}${run([f2.eo, f2.out, f2.hip, top[1]])}Q${pt(F.P(0, waist + 14))} ${pt(top[0])}Z`;
  return { d, legs, F, crotch };
}
export const WEAR3 = {
  vest:    { colors: { c0: "#b59a63", c1: "#6b5630" }, trunk(ops, T, C) { coat3(ops, T, C, T.yw + 26, 34); ribbons(ops, T, 2); } },
  sweater: { colors: { c0: "#a3312c", c1: "#f0e6d2" },
    far(ops, J, C) { sleeve(ops, J.Sf, J.B.ur * 0.92, J.Ef, J.B.er * 0.92, C.c0, 1, true); },
    trunk(ops, T, C) { coat3(ops, T, C, T.hc[1] - 4, 0); ops.push({ d: `M${f(T.sc[0] - 400)},${f(T.hc[1] - 16)}H${f(T.sc[0] + 400)}`, stroke: C.c1, w: 7, clip: "trunk", cap: "butt", min: 48 }); },
    farfore(ops, J, C) { sleeve(ops, J.Ef, J.B.er * 0.92, J.Wf, J.B.wr * 0.95, C.c0, 0.78, true); },
    arm(ops, J, C) { sleeve(ops, J.Sn, J.B.ur * 1.08, J.En, J.B.er * 1.04, C.c0); sleeve(ops, J.En, J.B.er * 1.04, J.Wn, J.B.wr * 1.04, C.c0, 0.78); const e = mix(J.En, J.Wn, 0.78); ops.push({ d: capsule(e, J.B.wr + 5, e, J.B.wr + 5), fill: C.c1, min: 48 }); ops.push({ d: sideLine(J.Sn, J.B.ur * 1.08, J.En, J.B.er * 1.04, -1, 0.3, 1.0, 0), stroke: lo(C.c0), w: 4, clip: "trunk", min: 40 }); } },
  jacket:  { colors: { c0: "#5f6f3a", c1: "#d1a93c" },
    far(ops, J, C) { sleeve(ops, J.Sf, J.B.ur * 0.92, J.Ef, J.B.er * 0.92, C.c0, 1, true); },
    trunk(ops, T, C) { coat3(ops, T, C, T.hc[1] + 6, 22); for (const u of [0.3, 0.55, 0.8]) { const y = T.yc + 26 + (T.hc[1] - T.yc - 30) * u; ops.push({ d: capsule([T.sc[0] + 30 - u * 6, y], 4.4, [T.sc[0] + 30 - u * 6, y], 4.4), fill: C.c1, clip: "trunk", min: 64 }); } ops.push({ d: blob([[T.sc[0] - T.sw * 0.5, T.sc[1] - 12], [T.sc[0] - 4, T.yc - 6], [T.sc[0] + 10, T.yc + 22], [T.sc[0] - T.sw * 0.3, T.yc - 18]], 0.7), fill: lo(C.c0), clip: "trunk", min: 48 }); ribbons(ops, T, 3); },
    farfore(ops, J, C) { sleeve(ops, J.Ef, J.B.er * 0.92, J.Wf, J.B.wr * 0.95, C.c0, 0.8, true); },
    arm(ops, J, C) { sleeve(ops, J.Sn, J.B.ur * 1.08, J.En, J.B.er * 1.04, C.c0); sleeve(ops, J.En, J.B.er * 1.04, J.Wn, J.B.wr * 1.04, C.c0, 0.8); ops.push({ d: sideLine(J.Sn, J.B.ur * 1.08, J.En, J.B.er * 1.04, -1, 0.3, 1.0, 0), stroke: lo(C.c0), w: 4, clip: "trunk", min: 40 }); ops.push({ d: `M${pt([J.Sn[0] - 12, J.Sn[1] + 22])}h20v10h-20Z`, fill: C.c1, stroke: LINE, w: 1.6, min: 64 }); } },
  sash:    { colors: { c0: "#b8282e", c1: "#e2b227" }, trunk(ops, T, C) { const a = [T.Sn[0] + 4, T.sc[1] - 20], b = [T.hc[0] + T.B.ww + T.belly, T.yw + 30]; ops.push({ d: `M${pt(a)}L${pt(b)}`, stroke: LINE, w: 40, clip: "trunk", cap: "butt" }); ops.push({ d: `M${pt(a)}L${pt(b)}`, stroke: C.c0, w: 34, clip: "trunk", cap: "butt", part: "sash" }); ops.push({ d: `M${pt(a)}L${pt(b)}`, stroke: C.c1, w: 5, clip: "trunk", cap: "butt", min: 48 }); const m = mix(a, b, 0.42); ops.push({ d: capsule(m, 9, m, 9), fill: C.c1, stroke: LINE, w: 2, clip: "trunk", min: 56 }); } },
  belt:    { colors: { c0: "#6b4a2a", c1: "#d1a93c" }, trunk(ops, T, C) { const y = T.hc[1] - 14; ops.push({ d: bandOf(T, y - 11, y + 11), fill: C.c0, stroke: LINE, w: 3, clip: "trunk", part: "belt" }); ops.push({ d: `M${f(T.hc[0] + 14)},${f(y - 13)}h26v26h-26Z`, fill: C.c1, stroke: LINE, w: 3, clip: "trunk", min: 40 }); } },
  gloves:  { colors: { c0: "#c9a66b", c1: "#6b4a2a" }, over(ops, J, C) { for (const [e, w, r] of [[J.En, J.Wn, J.B.wr * 1.04], [J.Ef, J.Wf, J.B.wr * 0.95]]) { const a = mix(e, w, 0.8); ops.push({ d: `M${pt([a[0] - r - 3, a[1]])}L${pt([a[0] + r + 3, a[1]])}`, stroke: C.c1, w: 7, min: 56, under: true }); } } },
  boots:   { colors: { c0: "#4a3a2a", c1: "#d1a93c" }, over(ops, J, C) { for (const [k, fo, dir, x] of [[J.Kf, J.Ff, 1, J.Ff[0] + 4], [J.Kn, J.Fn, -1, J.Fn[0] - 2]]) { ops.push({ d: capsule(mix(k, fo, 0.45), J.B.shin * 0.92 + 3, fo, J.B.shin * 0.9 + 3), fill: C.c0, part: "boot" }); apeFoot(ops, [x, 0], J.B.foot + (dir > 0 ? 8 : 6), dir, 0.6, 999, C.c0); const t = mix(k, fo, 0.45); ops.push({ d: `M${pt([t[0] - J.B.shin, t[1]])}L${pt([t[0] + J.B.shin, t[1]])}`, stroke: C.c1, w: 6, min: 56 }); } } },
  fieldjacket: { colors: { c0: "#5f6f3a", c1: "#d1a93c", rim: { light: LINE, dark: "#93a368" } },
    ...sleeves(6, 0.82, (ops, a, C) => {
      /* The elbow's patch, seen from its front edge. */
      { const v = unit(a.S, a.E), u = unit(a.E, a.e), o = a.far ? -1 : 1, from = off(a.E, v, -30, o * a.rb * 0.96), to = off(a.E, u, 30, o * (a.rb + a.rc) * 0.48);
        inked(ops, `M${pt(from)}Q${pt(off(a.E, u, -2, o * a.rb * 1.16))} ${pt(to)}Q${pt(off(a.E, u, 2, o * a.rb * 0.02))} ${pt(from)}Z`, a.far ? lo(lo(C.c0)) : lo(C.c0), { min: 80 }, 5);
        stitch(ops, `M${pt(off(a.E, v, -17, o * a.rb * 0.8))}Q${pt(off(a.E, u, 0, o * a.rb * 0.22))} ${pt(off(a.E, u, 18, o * a.rb * 0.74))}`, a.far ? C.c0 : lo(lo(C.c0)), 2.6, 150); }
      if (a.far) creases(ops, a, lo(lo(C.c0))); const { u, s } = cuff(ops, a, C.c0, 14); if (!a.far) { const m = off(a.e, u, -7, 0); inked(ops, poly([off(m, u, -5, -3), off(m, u, -5, a.rc + 2), off(m, u, 5, a.rc + 2), off(m, u, 5, -3)]), lo(C.c0), { min: 120 }, 4); ops.push({ d: ball(off(m, u, 0, 3), 3.6), fill: C.c1, min: 120 }); } }),
    trunk(ops, T, C) { under(ops, T); const F = frame(T), { P } = F, y1 = T.hc[1] + 8, dark = lo(lo(C.c0)), n = neck(T);
      inked(ops, F.shell(5, y1), C.c0, { part: "coat" }, 7, C.rim);
      /* The shade under the far side, and the yoke's seam. */
      ops.push({ d: `M${pt(P(1, T.yc + 26, 3))}${run([P(1, T.yc + 26, 3), P(1, T.yw, 3), P(1, y1 - 2, 3)])}L${pt(P(0.5, y1 + 3))}${run([P(0.5, y1 + 3), P(0.68, T.yw), P(1, T.yc + 26, 3)])}Z`, fill: lo(C.c0), min: 96 });
      const yy = T.yc - 6;
      stitch(ops, curve([P(-1, yy - 10, 2), P(-0.45, yy + 3), P(0, yy - 3), P(0.45, yy + 3), P(1, yy - 10, 2)]), dark, 3.4, 110);
      stitch(ops, curve([P(-0.96, y1 - 10), P(0, y1 - 2), P(0.96, y1 - 10)]), dark, 3, 140);
      /* Lower pockets: patch pockets with a flap each. */
      for (const [u0, u1] of [[-0.84, -0.22], [0.24, 0.84]]) { const a = y1 - 48, b = y1 - 8;
        inked(ops, poly([P(u0, a), P(u1, a), P(u1, b), P((u0 + u1) / 2, b + 3), P(u0, b)]), C.c0, { min: 80 }, 6);
        inked(ops, poly([P(u0 * 1.03, a - 4), P(u1 * 1.02, a - 4), P(u1, a + 9), P((u0 + u1) / 2, a + 17), P(u0, a + 9)]), lo(C.c0), { min: 80 }, 5.5);
        ops.push({ d: ball(P((u0 + u1) / 2, a + 9), 4.2), fill: C.c1, min: 110 }); }
      /* Chest pockets: a pointed flap with its snap. */
      for (const [u0, u1] of [[-0.72, -0.24], [0.26, 0.74]]) { const a = T.yc + 6;
        stitch(ops, `M${pt(P(u0, a + 10))}L${pt(P(u0, a + 42))}L${pt(P(u1, a + 42))}L${pt(P(u1, a + 10))}`, dark, 3.4, 96);
        inked(ops, poly([P(u0 * 1.02, a), P(u1 * 1.02, a), P(u1, a + 11), P((u0 + u1) / 2, a + 21), P(u0, a + 11)]), lo(C.c0), { min: 80 }, 5.5);
        ops.push({ d: ball(P((u0 + u1) / 2, a + 12), 4.2), fill: C.c1, min: 110 }); }
      /* The storm flap, with its four brass snaps. */
      const top = n[1] - 4, fl = [top, T.yc + 20, (T.yc + y1) / 2 + 10, y1 + 6];
      const edge = (dx) => fl.map((y) => [F.mid(y) + dx, y]);
      inked(ops, `M${pt(edge(-10)[0])}${run(edge(-10))}${run(edge(11).reverse())}Z`, C.c0, { min: 40 }, 6);
      stitch(ops, curve(edge(5)), dark, 2.6, 140);
      for (let i = 0; i < 4; i++) { const y = T.yc + 6 + ((y1 - 10 - T.yc - 6) * i) / 3, c = [F.mid(y) - 2, y]; ops.push({ d: ball(c, 6), fill: C.c1, stroke: LINE, w: 2.4, min: 80 }); ops.push({ d: ball(c, 2), fill: LINE, min: 160 }); }
      /* The cloth pushed by the belly. */
      stitch(ops, curve([P(-0.92, T.yw - 6), P(-0.55, T.yw + 4), P(-0.3, T.yw + 2)]) + curve([P(0.3, T.yw + 6), P(0.6, T.yw + 4), P(0.95, T.yw - 10)]), dark, 3.6, 130);
      /* A stand collar, open at the throat. */
      const w = girth(T); for (const s of [-1, 1]) inked(ops, `M${pt([n[0] + s * 66 * w, n[1] - 30])}Q${pt([n[0] + s * 44 * w, n[1] - 2])} ${pt([n[0] + s * 2, n[1] + 2])}L${pt([n[0] + s * 5, n[1] + 24])}Q${pt([n[0] + s * 56 * w, n[1] + 20])} ${pt([n[0] + s * 80 * w, n[1] - 20])}Z`, lo(C.c0), { min: 40 }, 6); for (const s of [-1, 1]) stitch(ops, `M${pt([n[0] + s * 70 * w, n[1] - 19])}Q${pt([n[0] + s * 49 * w, n[1] + 10])} ${pt([n[0] + s * 8, n[1] + 13])}`, C.c0, 2.6, 130);
    },
  },
  fisherman: { colors: { c0: "#e9dfc8", c1: "#b9ab8c" },
    ...sleeves(10, 0.84, (ops, a, C) => {
      /* A quiet knit: two ribs run down the sleeve, with a few short stitches between. */
      const v = unit(a.S, a.E), u1 = unit(a.E, a.e);
      stitch(ops, [-0.36, 0.36].map((k) => curve([...(a.far ? [] : [off(a.S, v, a.ra * 0.95, a.ra * k)]), off(a.E, v, -8, a.rb * k), off(a.E, u1, 14, a.rb * k * 0.96), off(a.e, u1, -24, a.rc * k)])).join(""), C.c1, 3.6, 90);
      if (!a.far && a.rb > 34) { let t = ""; for (const [p, q, r] of [[off(a.S, v, a.ra, 0), a.E, a.rb], [a.E, off(a.e, u1, -22, 0), a.rc]]) { const w = unit(p, q), len = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let d = 14; d < len - 6; d += 26) t += `M${pt(off(p, w, d - 3, -r * 0.1))}L${pt(off(p, w, d + 3, r * 0.1))}`; } stitch(ops, t, C.c1, 3, 140); }
      const { u, s } = cuff(ops, a, C.c0, 19, -2); let r = ""; for (const v of [-0.62, -0.21, 0.21, 0.62]) r += `M${pt(off(s, u, 3, a.rc * v))}L${pt(off(a.e, u, -3, a.rc * v))}`; stitch(ops, r, C.c1, 3.4, 90);
      if (a.far) creases(ops, a, C.c1, 110); }),
    trunk(ops, T, C) { under(ops, T); const F = frame(T), { P } = F, y1 = T.hc[1] + 6, n = neck(T), hem = y1 - 22;
      inked(ops, F.shell(10, y1, 7), C.c0, { part: "coat" });
      /* Ribbing between the cables. */
      let rib = ""; for (const u of [-0.88, -0.74, -0.27, -0.2, 0.2, 0.27, 0.74, 0.88]) rib += curve([P(u, T.yc - 16), P(u, T.yw), P(u, hem - 2)]);
      stitch(ops, rib, C.c1, 2.8, 150);
      /* Three cables: two strands that cross, turn after turn; small, each is one rib. */
      stitch(ops, [-0.5, 0, 0.5].map((u) => curve([P(u, T.yc - 24), P(u, T.yw), P(u, hem)])).join(""), C.c1, 9, 40);
      for (const [u, w] of [[-0.5, 0.13], [0, 0.11], [0.5, 0.13]]) { const y0 = T.yc - 24, h = Math.max(30, (hem - y0) / Math.round((hem - y0) / 36)), turns = Math.round((hem - y0) / h);
        for (let i = 0; i < turns; i++) { const a = y0 + i * h, b = a + h;
          for (const s of [-1, 1]) { const d = `M${pt(P(u + s * w * 0.8, a))}C${pt(P(u + s * w * 0.8, a + h * 0.55))} ${pt(P(u - s * w * 0.8, a + h * 0.45))} ${pt(P(u - s * w * 0.8, b))}`;
            stitch(ops, d, C.c1, 13, 80, { cap: "butt" }); stitch(ops, d, C.c0, 6.5, 80, { cap: "round" }); } } }
      /* A deep ribbed hem. */
      stitch(ops, curve([P(-1, hem, 8), P(-0.5, hem + 5), P(0, hem + 7), P(0.5, hem + 5), P(1, hem, 8)]), LINE, 3.4, 40);
      let ticks = ""; for (let u = -0.93; u < 0.95; u += 0.124) { const d = 6 * (1 - u * u); ticks += `M${pt(P(u, hem + 4 + d))}L${pt(P(u, y1 - 3 + d))}`; }
      stitch(ops, ticks, C.c1, 3.6, 80);
      /* The rolled collar. */
      const w = girth(T), at = (l) => l.map(([x, y]) => [n[0] + x * w, n[1] + y]), low = at([[-70, -24], [-48, 14], [0, 33], [48, 12], [70, -26]]), high = at([[64, -34], [38, -12], [0, 0], [-38, -9], [-65, -31]]);
      inked(ops, `M${pt(low[0])}${run(low)}Q${pt(at([[72, -35]])[0])} ${pt(high[0])}${run(high)}Q${pt(at([[-73, -31]])[0])} ${pt(low[0])}Z`, C.c0, { part: "collar" });
      let cr = ""; for (const [x, y, dx] of [[-56, -13, 9], [-40, 2, 7], [-21, 11, 3], [0, 14, 0], [21, 10, -3], [40, 1, -7], [56, -15, -9]]) cr += `M${pt([n[0] + x * w + dx, n[1] + y - 9])}Q${pt([n[0] + x * w + 2, n[1] + y])} ${pt([n[0] + x * w - dx, n[1] + y + 11])}`;
      stitch(ops, cr, C.c1, 3.4, 90);
    },
  },
  worktrousers: { colors: { c0: "#8a6f47", c1: "#5c4729", c2: "#d1a93c" },
    leg(ops, J, C) { const waist = J.hc[1] - 26 + Math.min(10, Math.max(0, J.belly) * 0.2), { d, legs, F, crotch } = trousersPath(J, waist, 0.5, 6), { P } = F, dark = lo(C.c0);
      shear(ops, "leg-near", (p) => p.part === "tuft" || p.part === "plane" && !p.clip); shear(ops, "trunk", fuzz);
      /* The bare legs come out, so no knee shows past the cloth: each leaves an ankle, where it lay. */
      for (const L of legs) { const i = ops.findIndex((p) => p.part === (L.dir < 0 ? "leg-near" : "leg-far")); if (i >= 0) ops.splice(i, 1, { d: capsule(mix(L.e, [L.e[0], L.K[1]], 0.3), L.c - 8, raised(L.dir < 0 ? J.Fn : J.Ff, J.B.shin * 0.8), J.B.shin * 0.8), fill: "fur", ...(L.dir > 0 ? { tone: "far" } : {}) }); }
      inked(ops, d, C.c0, { part: "trouser" });
      for (const L of legs) {
        const u = downward(L.K, L.e);
        /* The doubled knee, stitched round; a leg that lies nearly flat has no room for it. */
        if (L.K[1] < -45) { const c = mix(L.H, L.K, 0.93), w = L.b * 0.7;
          inked(ops, blob([off(c, u, -15, -w), off(c, u, -18, w), off(c, u, 13, w * 0.86), off(c, u, 15, -w * 0.86)], 0.45), dark, { min: 80 }, 4.5);
          stitch(ops, blob([off(c, u, -10, -w * 0.72), off(c, u, -12, w * 0.72), off(c, u, 8, w * 0.6), off(c, u, 10, -w * 0.6)], 0.45), C.c1, 2.4, 160); }
        /* The hem, rolled once. */
        inked(ops, tube(off(L.e, u, -9, 0), L.c + 3.5, off(L.e, u, 4, 0), L.c + 3), dark, { min: 64 }, 5.5);
        stitch(ops, `M${pt(off(L.e, u, -3, -L.c))}L${pt(off(L.e, u, -3, L.c))}`, C.c1, 2.2, 160);
        stitch(ops, `M${pt(off(L.H, unit(L.H, L.K), 12, L.dir * L.a * 0.2))}L${pt(off(L.K, unit(L.H, L.K), -24, L.dir * L.b * 0.3))}`, C.c1, 3, 140);
      }
      /* Between the legs, the seam and the folds. */
      stitch(ops, `M${pt(crotch)}L${pt([crotch[0], waist + 30])}`, C.c1, 3.6, 96);
      stitch(ops, curve([P(0, waist + 16), P(0.2, waist + 26), [crotch[0] + 2, waist + 40]]), C.c1, 3, 130);
      for (const s of [-1, 1]) { const top = P(s * 0.46, waist + 13), end = P(s * 0.95, waist + 36);
        stitch(ops, `M${pt(top)}Q${pt(P(s * 0.62, waist + 34))} ${pt(end)}`, LINE, 3.6, 80); stitch(ops, `M${pt([top[0] + s * 7, top[1] + 1])}Q${pt([P(s * 0.66, waist + 29)[0] + s * 3, waist + 29])} ${pt([end[0], end[1] - 7])}`, C.c1, 2.4, 160);
        stitch(ops, `M${pt([crotch[0] + s * 8, crotch[1] - 6])}q${f(s * 14)},-9 ${f(s * 30)},-9`, lo(lo(C.c0)), 3, 140); }
      /* The waistband: loops and a button. */
      const band = `M${pt(P(-1, waist - 8, 6))}Q${pt(P(0, waist + 14))} ${pt(P(1, waist - 8, 6))}L${pt(P(1, waist + 7, 7))}Q${pt(P(0, waist + 31))} ${pt(P(-1, waist + 7, 7))}Z`;
      inked(ops, band, dark, { min: 40 }, 5.5);
      const q = (u) => { const a = P(u < 0 ? -1 : 1, 0, 6)[0], t = (u + 1) / 2; return [P(u, waist)[0], (1 - t) * (1 - t) * (waist - 8) + 2 * t * (1 - t) * (waist + 14) + t * t * (waist - 8)]; };
      for (const u of [-0.66, -0.3, 0.36, 0.72]) { const p = q(u); inked(ops, poly([[p[0] - 4, p[1] - 3], [p[0] + 4, p[1] - 3], [p[0] + 4, p[1] + 18], [p[0] - 4, p[1] + 18]]), C.c0, { min: 110 }, 4); }
      ops.push({ d: ball([q(0)[0] + 2, q(0)[1] + 8], 7), fill: C.c2, stroke: LINE, w: 2.6, min: 90 });
      /* A big belly hangs over the band. */
      if (J.belly > 14) stitch(ops, curve([P(-0.62, waist - 8), P(0, waist + 6), P(0.62, waist - 8)]), LINE, 5, 80);
    },
  },
  laceboots: { colors: { c0: "#5a3d26", c1: "#2b1d12", c2: "#d9c79a", rim: { light: LINE, dark: "#b0855c" } },
    leg(ops, J, C) {
      /* The boot stands in for the foot, so the bare foot and its toes come out. */
      const body = ops.find((p) => p.part === "trunk"), feet = ops.slice(0, ops.indexOf(body));
      shear(ops, null, (p) => p.part === "foot" || p.part === "toe" || (p.stroke === "paper" && !p.part && feet.includes(p)));
      /* The bare shins stop inside the boots, so no fur shows below a sole. */
      for (const [part, H, K, Ft, a, b] of [["leg-far", J.Hf, J.Kf, J.Ff, 1, 0.84], ["leg-near", J.Hn, J.Kn, J.Fn, 1.06, 0.9]]) { const i = ops.findIndex((p) => p.part === part), r = J.B.shin * 0.8; if (i >= 0) ops[i] = { ...ops[i], d: capsule(H, J.B.thigh * a, K, J.B.thigh * b) + capsule(K, J.B.thigh * b, raised(Ft, r), r) }; }
      const long = J.K.long || 1;
      for (const [K, Ft, x, dir] of [[J.Kf, J.Ff, J.Ff[0] + 4, 1], [J.Kn, J.Fn, J.Fn[0] - 2, -1]]) {
        const rx = (J.B.foot + (dir > 0 ? 7 : 5)) * (0.9 + 0.1 * long), back = rx * (0.94 + 0.17 * long), toe = rx * 1.3, X = (v) => x + v * dir;
        const topY = Math.max(-58, Math.min(-44, K[1] + 2)), r = J.B.shin * 0.92 + 4, tx = mix(K, Ft, Math.max(0.45, Math.min(1, (topY - K[1]) / (Ft[1] - K[1]))))[0];
        /* The upper: a padded ankle, then a broad round toe, with room for the great toe behind. */
        const up = `M${pt([tx - r * dir, topY])}Q${pt([tx, topY + 5])} ${pt([tx + r * dir, topY])}C${pt([tx + (r - 2) * dir, -34])} ${pt([X(rx * 0.55), -34])} ${pt([X(rx * 0.8), -30])}C${pt([X(toe * 1.02), -28])} ${pt([X(toe + 3), -14])} ${pt([X(toe - 2), -8])}L${pt([X(-back + 6), -8])}C${pt([X(-back - 7), -10])} ${pt([X(-back - 4), -23])} ${pt([X(-back + 5), -23])}C${pt([X(-rx * 0.86), -23])} ${pt([X(-rx * 0.76), -22])} ${pt([X(-rx * 0.68), -20])}Q${pt([X(-rx * 0.7), -29])} ${pt([X(-rx * 0.54), -30])}C${pt([tx - (r + 3) * dir, -32])} ${pt([tx - (r + 1) * dir, -38])} ${pt([tx - r * dir, topY])}Z`;
        inked(ops, up, C.c0, { part: "boot" }, 8, C.rim);
        /* The cleft that sets the great toe's side apart. */
        stitch(ops, `M${pt([X(-rx * 0.68), -21])}Q${pt([X(-rx * 0.58), -18])} ${pt([X(-rx * 0.58), -11])}`, LINE, 4.4, 70);
        /* The sole: a tread under the ball of the foot, a heel a step back from it, and the great toe's own. */
        inked(ops, `M${pt([X(-back), -11])}L${pt([X(toe), -11])}Q${pt([X(toe + 5), -1])} ${pt([X(toe - 8), 0])}L${pt([X(rx * 0.34), 0])}L${pt([X(rx * 0.2), -6])}L${pt([X(-rx * 0.04), -6])}L${pt([X(-rx * 0.08), 0])}L${pt([X(-rx * 0.56), 0])}L${pt([X(-rx * 0.66), -5])}L${pt([X(-rx * 0.78), -1])}L${pt([X(-back + 4), -1])}Q${pt([X(-back - 4), -3])} ${pt([X(-back), -11])}Z`, C.c1, { part: "sole" }, 8, C.rim);
        /* The toe cap and its stitching. */
        stitch(ops, `M${pt([X(rx * 0.68), -10])}Q${pt([X(rx * 0.62), -23])} ${pt([X(rx * 0.98), -28])}`, C.c1, 4, 70);
        stitch(ops, `M${pt([X(rx * 0.84), -11])}Q${pt([X(rx * 0.8), -20])} ${pt([X(rx * 1.04), -24])}`, C.c2, 2, 160);
        stitch(ops, `M${pt([X(-back * 0.62), -10])}Q${pt([X(-back * 0.56), -24])} ${pt([X(-back * 0.86), -26])}`, C.c1, 3, 120);
        /* The padded collar. */
        const col = `M${pt([tx - r - 1, topY])}Q${pt([tx, topY + 6])} ${pt([tx + r + 1, topY])}`;
        stitch(ops, col, LINE, 14, 70); stitch(ops, col, lo(C.c0), 9, 70);
        /* Six eyelets and crossed laces. */
        const lx = (i) => tx + (x + rx * 0.3 * dir - tx) * (i / 2), ys = [topY + 12, topY + 21, -22], hw = [8, 8.5, 9.5];
        const e = (i, s) => [lx(i) + s * hw[i], ys[i] + s * dir * 1.5];
        let lace = ""; for (let i = 0; i < 2; i++) lace += `M${pt(e(i, -1))}L${pt(e(i + 1, 1))}M${pt(e(i, 1))}L${pt(e(i + 1, -1))}`;
        stitch(ops, lace + `M${pt(e(2, -1))}L${pt(e(2, 1))}`, C.c2, 3.2, 56);
        for (let i = 0; i < 3; i++) for (const s of [-1, 1]) ops.push({ d: ball(e(i, s), 2.6), fill: C.c2, stroke: C.c1, w: 1.4, min: 130 });
      }
    },
  },
  raincoat: { colors: { c0: "#d9a514", c1: "#7a5a0a" },
    ...sleeves(9, 0.86, (ops, a, C) => { if (a.far) creases(ops, a, C.c1); const u = unit(a.E, a.e); cuff(ops, a, C.c0, 12); if (!a.far) { const v = unit(a.S, a.E); stitch(ops, `M${pt(off(a.S, v, 4, -a.ra * 0.3))}L${pt(off(a.E, v, 0, -a.rb * 0.3))}L${pt(off(a.e, u, -14, -a.rc * 0.3))}`, C.c1, 3, 96); } }),
    trunk(ops, T, C) { under(ops, T); const F = frame(T), { P } = F, n = neck(T), J = T.legs, hem = Math.max(-44, Math.min(-24, J.Kn[1] + 20));
      const side = P(-1, T.hc[1], 9)[0], lx = Math.min(side - 4, Math.max(side - 16, J.Kn[0] - T.B.thigh - 4)), rx = Math.max(P(1, T.hc[1], 9)[0] + 4, J.Kf[0] + T.B.thigh + 4), w = (u) => [lx + ((u + 1) / 2) * (rx - lx), hem];
      const wave = [w(-1), w(-0.72), w(-0.42), w(-0.12), w(0.18), w(0.48), w(0.76), w(1)].map((p, i) => [p[0], p[1] + (i % 2 ? 7 : -1)]);
      const ys = [T.sc[1] + 16, T.sc[1] + 56, T.yc + 14, T.yw, T.hc[1] - 16].filter((y) => y < hem - 20), l = [...ys.map((y) => P(-1, y, 9)), wave[0]], r = [...ys.map((y) => P(1, y, 9)), wave[wave.length - 1]], t = T.trunk;
      const top = [[t[15][0] + 4, t[15][1] - 9], [t[16][0], t[16][1] - 9], [t[0][0], t[0][1] - 9], [t[1][0] - 7, t[1][1] - 7]];
      inked(ops, `M${pt(l[0])}${run(l)}${run(wave)}${run([...r].reverse())}${run([r[0], ...top, l[0]])}Z`, C.c0, { part: "coat" });
      /* The front's edge, and long folds in the skirt. */
      const front = [n[1], T.yc + 20, T.yw + 10, T.hc[1]].filter((y) => y < hem - 10).map((y) => [F.mid(y) + 12, y]);
      stitch(ops, curve([...front, [F.mid(T.hc[1]) + 10, hem + 4]]), C.c1, 4, 80);
      const fy = Math.min(T.hc[1] - 18, hem - 46);
      stitch(ops, [-0.62, -0.26, 0.55].map((u, i) => { const b = w(u + (u < 0 ? -0.1 : 0.1)); return `M${pt([P(u * 0.9, fy)[0], fy + i * 5])}Q${pt([b[0] + 4, (fy + hem) / 2 + 6])} ${pt([b[0], hem - 2])}`; }).join(""), C.c1, 3.6, 96);
      /* Two big patch pockets with flaps. */
      const py = Math.min(T.hc[1] - 34, hem - 66);
      for (const [u0, u1] of [[-0.86, -0.2], [0.3, 0.88]]) {
        inked(ops, `M${pt(P(u0, py))}L${pt(P(u1, py))}L${pt(P(u1, py + 40))}Q${pt(P(u1, py + 48))} ${pt(P(u1 - 0.1, py + 48))}L${pt(P(u0 + 0.1, py + 48))}Q${pt(P(u0, py + 48))} ${pt(P(u0, py + 40))}Z`, C.c0, { min: 80 }, 6);
        inked(ops, poly([P(u0 * 1.03, py - 6), P(u1 * 1.03, py - 6), P(u1 * 1.03, py + 11), P(u0 * 1.03, py + 11)]), C.c0, { min: 80 }, 6); }
      /* Three toggles, each through its loop. */
      const t0 = T.yc + 6, t1 = Math.max(t0 + 60, py - 4);
      for (let i = 0; i < 3; i++) { const y = t0 + ((t1 - t0) * i) / 2, x = F.mid(y) + 4;
        stitch(ops, `M${f(x + 26)},${f(y - 6)}L${f(x + 4)},${f(y)}L${f(x + 26)},${f(y + 6)}`, C.c1, 3.6, 90); stitch(ops, `M${f(x - 24)},${f(y)}H${f(x - 4)}`, C.c1, 3.6, 90);
        inked(ops, `M${f(x - 10)},${f(y - 5)}H${f(x + 10)}a5,5 0 0,1 0,10H${f(x - 10)}a5,5 0 0,1 0,-10Z`, C.c1, { min: 56 }, 4); }
      /* The hood, thrown back: a soft fold along the top of each shoulder behind
         the neck, hanging to a shallow curve, its lining showing along the top. */
      const gw = girth(T), q = (x, y) => pt([n[0] + x * gw * (x > 0 ? 0.8 + 0.001 * Math.min(100, T.sf) : 1), n[1] + y]), up = Math.max(58, Math.min(86, n[1] - (T.sc[1] - T.B.trap - 12)));
      inked(ops, `M${q(-134, -20)}C${q(-136, 12 - up)} ${q(-88, -10 - up)} ${q(-46, -up)}C${q(-24, 6 - up)} ${q(24, 6 - up)} ${q(46, -up)}C${q(86, -10 - up)} ${q(124, 12 - up)} ${q(118, -22)}C${q(92, -22)} ${q(70, -8)} ${q(46, 6)}Q${q(0, 30)} ${q(-48, 6)}C${q(-74, -10)} ${q(-102, -20)} ${q(-134, -20)}Z`, C.c0, { part: "hood" });
      stitch(ops, `M${q(-118, -34)}C${q(-112, 16 - up)} ${q(-82, 6 - up)} ${q(-48, 15 - up)}C${q(-24, 23 - up)} ${q(24, 23 - up)} ${q(48, 15 - up)}C${q(80, 6 - up)} ${q(104, 16 - up)} ${q(104, -36)}`, C.c1, 7, 56);
      stitch(ops, `M${q(-108, -26)}Q${q(-78, -18)} ${q(-58, 0)}M${q(96, -28)}Q${q(74, -16)} ${q(56, 0)}`, C.c1, 3.4, 110);
      /* The neck's edge, and the two ends of the drawstring. */
      stitch(ops, `M${q(-56, -22)}C${q(-34, 12)} ${q(34, 12)} ${q(54, -24)}`, LINE, 15, 70); stitch(ops, `M${q(-56, -22)}C${q(-34, 12)} ${q(34, 12)} ${q(54, -24)}`, C.c0, 8, 70);
      for (const [x, len, sway] of [[-17, 54, -7], [19, 42, 6]]) { const d = `M${q(x, 4)}Q${q(x + sway * 1.6, 4 + len * 0.5)} ${q(x + sway, 4 + len)}`;
        stitch(ops, d, LINE, 8, 80); stitch(ops, d, C.c1, 3.6, 80);
        inked(ops, `M${q(x + sway - 4, 2 + len)}h${f(8 * gw)}v13h${f(-8 * gw)}Z`, C.c1, { min: 90 }, 4); }
    },
  },
  waistcoat: { colors: { c0: "#62809c", c1: "#7b5ea7", c2: "#d1a93c" },
    trunk(ops, T, C) { tuck(ops, T); shear(ops, "trunk", fuzz); const F = frame(T), { P } = F, n = neck(T), low = Math.max(0, T.belly) * 0.22, y1 = T.hc[1] - 10 + low, vy = T.yc + 36, m = (y, dx = 0) => [F.mid(y) + dx, y];
      const nk = (s) => [n[0] + s * 62 * girth(T), n[1] - 30];
      /* A narrow strap at each shoulder, no wider than the body there. */
      const sh = (s) => { const y = nk(s)[1] - 6, x = nk(s)[0] + s * 24; return [s < 0 ? Math.max(x, P(-1, y)[0] + 6) : Math.min(x, P(1, y)[0] - 6), y]; };
      /* Each front: strap, a deep armhole that leaves the shoulder's fur bare, side, a pointed hem, and the V. */
      const front = (s) => { const a = sh(s), pit = P(s * 0.9, T.yc + 36), side = [pit, P(s, T.yc + 58), P(s, T.yw, 2), P(s, y1 - 14, 2)];
        return `M${pt(nk(s))}L${pt(a)}C${pt([a[0] - s * 6, a[1] + 44])} ${pt(P(s * 0.34, T.yc + 6))} ${pt(pit)}${run(side)}Q${pt(P(s * 0.7, y1 - 2))} ${pt(P(s * 0.3, y1 + 20))}L${pt(m(y1 - 1, s * 2))}L${pt(m(vy, s * 2))}Q${pt([n[0] + s * 42, (n[1] + vy) / 2])} ${pt(nk(s))}Z`; };
      for (const s of [-1, 1]) {
        /* The back: its strap over the shoulder, and a thin showing at the side. */
        const a = sh(s), up = [a[0] + s * 7, a[1] - 17];
        stitch(ops, `M${pt(mix(nk(s), a, 0.6))}Q${pt([a[0] + s * 2, a[1] - 14])} ${pt(up)}`, LINE, 13, 80, { clip: "trunk" }); stitch(ops, `M${pt(mix(nk(s), a, 0.6))}Q${pt([a[0] + s * 2, a[1] - 14])} ${pt(up)}`, C.c1, 7, 80, { clip: "trunk" });
        inked(ops, `M${pt(P(s * 0.8, T.yc + 44))}${run([P(s * 0.8, T.yc + 44), P(s, T.yc + 56, 6), P(s, T.yw, 7), P(s, y1 - 12, 6)])}L${pt(P(s * 0.6, y1))}Z`, C.c1, { part: "back" }, 5);
      }
      for (const s of [-1, 1]) { inked(ops, front(s), s > 0 ? lo(C.c0) : C.c0, { part: "coat" });
        /* The V's own edge: a band of the cloth, a tone darker. */
        const v = `M${pt(nk(s))}Q${pt([n[0] + s * 42, (n[1] + vy) / 2])} ${pt(m(vy, s * 2))}`; stitch(ops, v, LINE, 14, 90); stitch(ops, v, s > 0 ? lo(lo(C.c0)) : lo(C.c0), 8, 90);
        const py = vy + (y1 - vy) * 0.56; inked(ops, poly([P(s * 0.16, py + 2), P(s * 0.52, py - 4), P(s * 0.53, py + 6), P(s * 0.17, py + 12)]), lo(lo(C.c0)), { min: 110 }, 5); }
      /* Five buttons, and a watch chain from the middle one to the near pocket, the side the board at the hip leaves clear. */
      const by = (i) => vy + 4 + ((y1 - 6 - vy - 4) * i) / 4, py = vy + (y1 - vy) * 0.56;
      const from = m(by(1), -6), to = P(-0.38, py + 1), chain = `M${pt(from)}Q${pt([from[0] + (to[0] - from[0]) * 0.4, Math.max(from[1], to[1]) + 30])} ${pt(to)}`;
      stitch(ops, chain, LINE, 10, 80); stitch(ops, chain, C.c2, 5.6, 80);
      ops.push({ d: ball(to, 5.5), fill: C.c2, stroke: LINE, w: 2.4, min: 80 });
      for (let i = 0; i < 5; i++) ops.push({ d: ball(m(by(i), -5), 7.6), fill: C.c2, stroke: LINE, w: 2.8, min: i % 2 ? 80 : 56 });
    },
  },
};

/* Coats. Each is a fur for the light theme and a fur for the dark, the same
   hue at two depths, so that it stands 3 to 1 or better from the page and
   from a card in its own theme. The face stays the theme's paper. */
export const COATS = Object.freeze({
  umber:    { name: "Umber",    light: "#3b2a20", dark: "#b99c88" },
  chestnut: { name: "Chestnut", light: "#6b3a1e", dark: "#cf9466" },
  russet:   { name: "Russet",   light: "#8c3f17", dark: "#d9824a" },
  sand:     { name: "Sand",     light: "#7a6238", dark: "#dcc79c" },
  ash:      { name: "Ash",      light: "#4b4d50", dark: "#c6c9cc" },
  slate:    { name: "Slate",    light: "#39485a", dark: "#a9b9cc" },
  moss:     { name: "Moss",     light: "#3f4d2b", dark: "#b0c08e" },
  plum:     { name: "Plum",     light: "#4d3152", dark: "#c9a6cf" },
});
export const GROUNDS = Object.freeze({ light: ["#ffffff", "#ebebe9"], dark: ["#111111", "#242424"] });
export const coatTones = (c) => ({ base: c, far: blend(c, "#000000", 0.16), shade: blend(c, "#000000", 0.22), lit: c, nl: blend(c, "#ffffff", 0.08), ns: blend(c, "#000000", 0.08) });
