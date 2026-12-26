/* The body from the side, facing right: one skeleton with real joints, so an
   action is made once and every build and every kind performs it.
   A DESIGN BOARD'S SOURCE (plans/gorilla-body.md). Nothing on the site uses it.

   A pose is a plain row of numbers. Angles are in degrees. spine leans
   forward from upright; head nods forward. An arm is [shoulder, elbow]: the
   upper arm's angle from straight down, positive forward (90 is ahead, 180
   is up), then the bend added for the forearm. A leg is [hip, knee] measured
   the same way, or a foot target (footN, footF: [along, lift], in hip
   heights from the spot the figure stands on) that the knee is solved for.
   hipY crouches (0 standing, 1 on the ground); dx and dy move the hips and
   all above them (up is negative). board: "back", "hand", "lap", "none".
   Also: both (the far hand joins the near one), club (its angle), onBoard
   (the hands rest on the lap), air (the feet leave the ground with the
   body), seat (sitting on something: the legs keep the rig's own length),
   brace (0 to 1, a straight front leg against a pull), and quad: on all
   fours, with handN and handF ([along, lift] in arm lengths from under the
   shoulder), and the spine found from the arms and the legs.

   A kind goes as its animal does: walk and run are the knuckle gaits, or for
   a kind with long hanging arms an upright walk with the arms held high and a
   run that swings the body between its planted fists.

   side() returns what body() in rig.mjs returns, and paint() draws it. It
   takes o.shape and o.own as body() does. */
import { BUILDS, KINDS, ofKind, shaped, rad, f, pt, mix, capsule, blob, curve, tufts, drape, blend, WEAR3 } from "./rig.mjs";

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);
const wrap = (t) => ((t % 1) + 1) % 1;
/* A value along keys [[t, v], ...], eased between them. */
const keys = (t, list) => {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const [a, va] = list[i - 1], [b, vb] = list[i], u = smooth((t - a) / (b - a)); return va + (vb - va) * u; }
  return list[list.length - 1][1];
};

/* One foot's way through a cycle: planted and drawn back for part of it,
   then lifted and brought forward. */
function step(p, on, reach, high) {
  p = wrap(p);
  if (p < on) return [reach - (2 * reach * p) / on, 0];
  const u = (p - on) / (1 - on);
  return [-reach + 2 * reach * smooth(u), high * Math.sin(Math.PI * u)];
}

const hangs = (opt) => !!(KINDS[opt.kind] || {}).hang;

/* On all fours. The walk moves the near hand with the far foot; the run is a
   bounding gallop, the hands together and then the feet. */
function knuckle(t = 0, opt = {}) {
  const p = wrap(t);
  if (opt.gait === "crutch") {
    /* The long-armed run: both fists plant ahead and the body swings through between them. */
    const a = step(p, 0.55, 0.36, 0.2), b = step(p - 0.06, 0.55, 0.36, 0.2), c = step(p + 0.5, 0.5, 0.5, 0.42), d = step(p + 0.44, 0.5, 0.5, 0.42), fly = Math.max(0, Math.sin((p - 0.5) * TAU));
    return { quad: true, air: true, spine: 6 * Math.sin(p * TAU), head: -3, handN: [a[0] + 0.14, a[1]], handF: [b[0] + 0.26, b[1]], footN: [c[0] + 0.06, c[1]], footF: [d[0] + 0.2, d[1]], armN: [0, 0], armF: [0, 0], legN: [20, -40], legF: [20, -40], dx: 0, dy: -20 * fly, board: "back" };
  }
  if (opt.gait !== "run") {
    const a = step(p, 0.66, 0.2, 0.14), b = step(p + 0.5, 0.66, 0.2, 0.14), c = step(p, 0.66, 0.34, 0.26), d = step(p + 0.5, 0.66, 0.34, 0.26);
    return { quad: true, spine: 0, head: 2 * Math.cos(p * TAU * 2), handN: [a[0] + 0.04, a[1]], handF: [b[0] + 0.16, b[1]], footN: [d[0] - 0.12, d[1]], footF: [c[0] + 0.14, c[1]], armN: [0, 0], armF: [0, 0], legN: [20, -40], legF: [20, -40], dx: 0, dy: 3 * Math.cos(p * TAU * 2), board: "back" };
  }
  const a = step(p, 0.4, 0.4, 0.3), b = step(p - 0.09, 0.4, 0.4, 0.3), c = step(p - 0.5, 0.4, 0.56, 0.4), d = step(p - 0.59, 0.4, 0.56, 0.4);
  const fly = Math.max(0, Math.sin((p - 0.3) * TAU * 2));
  return { quad: true, air: true, spine: 8 * Math.sin((p + 0.1) * TAU), head: -4 * Math.sin((p + 0.1) * TAU), handN: [a[0] + 0.12, a[1]], handF: [b[0] + 0.2, b[1]], footN: [c[0] + 0.02, c[1]], footF: [d[0] + 0.2, d[1]], armN: [0, 0], armF: [0, 0], legN: [20, -40], legF: [20, -40], dx: 0, dy: -22 * fly, board: "back" };
}
/* Upright on short bowed legs, the board carried before it in both hands:
   arms held high for balance read as a wave, and arms let down drag. */
function highArms(t) {
  const p = wrap(t), n = step(p, 0.66, 0.3, 0.16), q = step(p + 0.5, 0.66, 0.3, 0.16), bob = Math.cos(p * TAU * 2);
  return { spine: 9 + 2 * bob, head: -3, armN: [22 + 3 * bob, 64], armF: [30 + 3 * bob, 58], legN: [30, -40], legF: [-10, -30], footN: [n[0] - 0.04, n[1]], footF: [q[0] + 0.06, q[1]], hipY: 0.05 + 0.03 * bob, dx: 0, dy: 0, board: "hand" };
}

export const SIDE_POSES = Object.freeze({
  /* Upright. A gorilla or a chimpanzee lets the arms hang, the board in the
     near hand; a kind whose arms reach the ground holds the board before it
     in both hands, since arms let down would lie along the ground and read
     as leaning on them. */
  stand(t = 0, opt = {}) {
    const b = Math.sin(t * TAU), h = hangs(opt);
    return { spine: (h ? 8 : 6) - b * 0.6, head: -4 + b, armN: h ? [22 + b, 64] : [-6 + b, 26], armF: h ? [30 + b, 58] : [3 + b, 24], legN: [8, -16], legF: [22, -18], footN: [-0.1, 0], footF: [0.1, 0], hipY: (h ? 0.02 : 0.01) + 0.012 * b, dx: 0, dy: 0, board: "hand" };
  },
  knuckle,
  walk(t = 0, opt = {}) { return hangs(opt) ? highArms(t) : knuckle(t, { gait: "walk" }); },
  run(t = 0, opt = {}) { return knuckle(t, { gait: hangs(opt) ? "crutch" : "run" }); },
  pull(t = 0, opt = {}) {
    const lean = clamp(opt.lean || 0, 0, 40), u = lean / 40, b = Math.sin(t * TAU);
    return { spine: 2 - 30 * u + b, head: 8 + lean * 0.3, armN: [66 + 16 * u, 24 - 12 * u], armF: [66 + 16 * u, 24 - 12 * u], both: [22, -1], brace: u, legN: [40, -10], legF: [-10, -60], footN: [0.6, 0], footF: [-0.4, 0], dx: 0, dy: 0, board: "back" };
  },
  throw(t = 0) {
    t = clamp(t);
    return {
      spine: keys(t, [[0, 24], [0.42, 4], [0.68, 42], [1, 46]]), head: keys(t, [[0, 0], [0.42, -8], [0.68, 6], [1, 4]]),
      armN: [keys(t, [[0, 0], [0.42, -112], [0.68, -238], [1, -322]]), keys(t, [[0, 14], [0.42, -72], [0.68, -6], [1, 8]])],
      armF: [keys(t, [[0, 16], [0.42, 92], [0.68, 24], [1, -30]]), keys(t, [[0, 14], [0.42, 6], [0.68, 44], [1, 30]])],
      legN: [-10, -20], legF: [30, -20], footN: [keys(t, [[0, -0.12], [0.5, -0.34]]), 0], footF: [keys(t, [[0, 0.36], [0.45, 0.42], [0.62, 0.72]]), keys(t, [[0.42, 0], [0.52, 0.14], [0.62, 0]])],
      hipY: keys(t, [[0, 0.02], [0.42, 0.12], [0.68, 0.2], [1, 0.18]]), dx: keys(t, [[0, 0], [0.42, -0.14], [0.68, 0.2], [1, 0.24]]), dy: 0, board: "back",
    };
  },
  sit(t = 0) {
    const b = Math.sin(t * TAU);
    return { spine: 7 + b * 0.8, head: 4 + b, armN: [10, 80], armF: [20, 74], onBoard: true, seat: true, legN: [90, -90], legF: [86, -80], footN: [0.22, 0], footF: [0.42, 0], hipY: 0.36, dx: -0.3, dy: 0, board: "lap" };
  },
  drive(t = 0) {
    const b = Math.abs(Math.sin(t * TAU));
    return { spine: 6 + b * 2, head: b * 2, armN: [30, 58], armF: [40, 52], seat: true, legN: [90, -80], legF: [86, -70], footN: [0.34, 0], footF: [0.54, 0], hipY: 0.46, dx: -0.26, dy: -5 * b, board: "none" };
  },
  swing(t = 0) {
    t = clamp(t);
    return {
      spine: keys(t, [[0, 18], [0.5, 32], [1, 6]]), head: keys(t, [[0, 6], [0.5, 10], [0.8, -4], [1, -8]]),
      armN: [keys(t, [[0, -122], [0.5, 42], [1, 136]]), keys(t, [[0, -46], [0.3, -20], [0.5, 4], [1, 40]])],
      armF: [keys(t, [[0, -100], [0.5, 46], [1, 136]]), 0], both: [7, 5], club: keys(t, [[0, -258], [0.5, 4], [1, 255]]),
      legN: [-10, -20], legF: [30, -20], footN: [-0.28, 0], footF: [0.5, 0], hipY: keys(t, [[0, 0.06], [0.5, 0.18], [1, 0.02]]), dx: keys(t, [[0, -0.08], [0.5, 0.04], [1, 0.16]]), dy: 0, board: "back",
    };
  },
  cheer(t = 0) {
    t = clamp(t);
    const hop = t > 0.24 && t < 0.86 ? Math.sin((Math.PI * (t - 0.24)) / 0.62) : 0;
    return {
      spine: keys(t, [[0, 24], [0.2, 30], [0.45, 6], [1, 10]]), head: keys(t, [[0, 0], [0.45, -10], [1, -8]]),
      armN: [keys(t, [[0, 1], [0.18, -24], [0.5, -134]]), keys(t, [[0, 12], [0.18, 30], [0.5, -16]])],
      armF: [keys(t, [[0, 17], [0.18, -6], [0.5, 122]]), keys(t, [[0, 12], [0.18, 30], [0.5, 22]])],
      legN: [8, -16], legF: [22, -18], footN: [-0.16 - 0.08 * hop, 0.16 * hop], footF: [0.4 + 0.1 * hop, 0.1 * hop], hipY: keys(t, [[0, 0.02], [0.22, 0.34], [0.45, 0.02], [0.86, 0.02], [0.93, 0.2], [1, 0.04]]), dx: 0, dy: -52 * hop, air: true, board: "back",
    };
  },
});

/* Two bones from a to a target: the joint between them, and where the end
   comes to. bend 1 puts a knee forward, -1 an elbow back and down. */
function solve(a, to, l1, l2, bend) {
  const dx = to[0] - a[0], dy = to[1] - a[1], far = Math.hypot(dx, dy) || 1, d = clamp(far, Math.abs(l1 - l2) + 4, l1 + l2 - 0.5);
  const base = Math.atan2(dy, dx), th = base - bend * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [[a[0] + l1 * Math.cos(th), a[1] + l1 * Math.sin(th)], [a[0] + d * Math.cos(base), a[1] + d * Math.sin(base)]];
}
const along = (p, len, deg) => [p[0] + len * Math.sin(rad(deg)), p[1] + len * Math.cos(rad(deg))];
const add = (p, x, y) => [p[0] + x, p[1] + y];
const turn = (x, y, deg) => [x * Math.cos(rad(deg)) - y * Math.sin(rad(deg)), x * Math.sin(rad(deg)) + y * Math.cos(rad(deg))];

/* Is a point well inside a shape drawn earlier? */
function inCapsule(p, [a, ra, b, rb], inset) {
  const dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1));
  return Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dy * u) < ra + (rb - ra) * u - inset;
}
function inPoly(p, list) {
  let in_ = false;
  for (let i = 0, j = list.length - 1; i < list.length; j = i++) { const a = list[i], b = list[j]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) in_ = !in_; }
  return in_;
}
/* Paper lines along a limb's edges, only where it passes over another form,
   so no line ever lies on the bare ground behind the figure. */
function over(ops, segs, under, w = 4, from = 0.2) {
  let d = "";
  segs.forEach(([a, ra, b, rb], i) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    for (const s of [-1, 1]) {
      let run = [];
      const flush = () => { if (run.length > 2) d += curve(run); run = []; };
      for (let k = 0; k <= 16; k++) {
        const t = (i ? 0 : from) + ((1 - (i ? 0 : from)) * k) / 16, c = mix(a, b, t), r = ra + (rb - ra) * t - 1;
        const p = [c[0] - (dy / len) * r * s, c[1] + (dx / len) * r * s];
        if (under(p) && !segs.some((o, j) => j !== i && inCapsule(p, o, 3))) run.push(p); else flush();
      }
      flush();
    }
  });
  if (d) ops.push({ d, stroke: "paper", w, min: 28, part: "armline" });
}

/* A closed hand: knuckles forward of the wrist, turned with the forearm. */
function fist(ops, W, r, deg, tone) {
  const q = (x, y) => { const v = turn(x * r, y * r, -deg); return add(W, v[0], v[1]); };
  ops.push({ d: blob([q(-0.8, -0.3), q(-0.1, -0.75), q(0.8, -0.35), q(1.12, 0.45), q(0.8, 1.1), q(-0.1, 1.2), q(-0.85, 0.6)]), fill: "fur", tone, part: "hand" });
  ops.push({ d: [0.02, 0.42, 0.8].map((y) => `M${pt(q(1.02 - y * 0.12, y))}L${pt(q(0.46 - y * 0.1, y + 0.08))}`).join(""), stroke: "paper", w: 2.6, min: 56 });
}
/* A foot from the side: a long sole, the heel behind the ankle, toes ahead. */
function sole(ops, F, r, tip, tone) {
  const q = (x, y) => { const v = turn(x * r, y, tip); return add(F, v[0], v[1]); };
  ops.push({ d: blob([q(-0.72, 2), q(-0.6, -13), q(0.15, -15), q(0.95, -4), q(1.62, 5), q(1.68, 15), q(1.2, 18), q(0, 17), q(-0.62, 16)], 0.85), fill: "fur", tone, part: "foot" });
  ops.push({ d: [1.0, 1.28].map((x) => `M${pt(q(x, 4 + x * 2))}L${pt(q(x + 0.1, 15))}`).join(""), stroke: "paper", w: 2.4, min: 56 });
}
/* The G board seen edge on: a thick paper slab with its keys standing up on
   one face. face is 1 or -1, the side the keys are on. */
function slab(ops, c, deg, len, th, face) {
  const q = (x, y) => { const v = turn(x, y, deg); return pt(add(c, v[0], v[1])); };
  const h = len / 2, v = th / 2, r = v * 0.8;
  let bumps = "";
  for (let i = 0; i < 6; i++) { const x = -h + 12 + i * ((len - 24) / 6), w = (len - 24) / 6 - 6; bumps += `M${q(x, face * v)}L${q(x + 2, face * (v + 5))}L${q(x + w - 2, face * (v + 5))}L${q(x + w, face * v)}Z`; }
  ops.push({ d: bumps, fill: "key", stroke: "paper", w: 1.6, part: "keys", min: 40 });
  ops.push({ d: `M${q(-h + r, -v)}L${q(h - r, -v)}Q${q(h, -v)} ${q(h, -v + r)}L${q(h, v - r)}Q${q(h, v)} ${q(h - r, v)}L${q(-h + r, v)}Q${q(-h, v)} ${q(-h, v - r)}L${q(-h, -v + r)}Q${q(-h, -v)} ${q(-h + r, -v)}Z`, fill: "board", stroke: "edge", w: 3.6, part: "board" });
}

/* Points along the smooth line through a few points. */
function sample(p) {
  const out = [];
  for (let i = 0; i < p.length - 1; i++) { const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < 8; k++) { const t = k / 8, u = 1 - t; out.push([0, 1].map((j) => u * u * u * p1[j] + 3 * u * u * t * (p1[j] + (p2[j] - p0[j]) / 6) + 3 * u * t * t * (p2[j] - (p3[j] - p1[j]) / 6) + t * t * t * p2[j])); } }
  out.push(p[p.length - 1]);
  return out;
}
/* Each point of a line with the way out of the body there. The line runs from
   the hips up to the neck, so out is to its left. */
const normals = (line) => line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { p, n: [(b[1] - a[1]) / d, -(b[0] - a[0]) / d] }; });
const off = (s, v) => [s.p[0] + s.n[0] * v, s.p[1] + s.n[1] * v];
/* The part of a line between two distances along it. */
function stretch(line, from, to) {
  let run = 0;
  return line.filter((p, i) => { if (i) run += Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]); return run >= from && run <= to; });
}
const lengthOf = (line) => line.reduce((n, p, i) => n + (i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0);
/* The G board slung on the back: a thin slab lying along the back's own line,
   its keys small bumps on the outer face. */
function backBoard(ops, line, len, deep = 0) {
  const all = lengthOf(line), mid = all * 0.56, s = normals(stretch(line, mid - len / 2, mid + len / 2));
  if (s.length < 3) return null;
  const inner = s.map((q) => off(q, 3)), outer = s.map((q) => off(q, 15 + deep)), n = s.length;
  let bumps = "";
  for (let i = 0; i < 5; i++) { const a = Math.round(((i + 0.2) / 5) * (n - 1)), b = Math.round(((i + 0.75) / 5) * (n - 1)); bumps += `M${pt(off(s[a], 15 + deep))}L${pt(off(s[a], 20 + deep * 1.9))}L${pt(off(s[b], 20 + deep * 1.9))}L${pt(off(s[b], 15 + deep))}Z`; }
  ops.push({ d: bumps, fill: "key", stroke: "paper", w: 1.4, part: "keys", min: 40 });
  ops.push({ d: `M${inner.map(pt).join("L")}Q${pt(off(s[n - 1], 16 + deep))} ${pt(outer[n - 1])}L${outer.slice().reverse().map(pt).join("L")}Q${pt(off(s[0], 2))} ${pt(inner[0])}Z`, fill: "board", stroke: "edge", w: 3, part: "board" });
  return off(s[n - 1], 8);
}
/* A silver back: the back's upper surface, its lower edge broken like fur. */
function saddle(ops, line, deep) {
  const all = lengthOf(line), s = normals(stretch(line, all * 0.06, all * 0.82)), n = s.length;
  const outer = s.map((q) => off(q, 4));
  let low = "";
  for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), w = deep * (0.45 + 0.55 * Math.sin(Math.PI * clamp(u * 0.86 + 0.08))); low += `L${pt(off(s[i], -(w + (i % 3 === 0 ? 11 : i % 3 === 1 ? -5 : 0))))}`; }
  ops.push({ d: `M${outer.map(pt).join("L")}${low}Z`, fill: "silver", clip: "trunk", min: 40, part: "saddle" });
}

/* The box of a path's own letters (the ones rig.mjs and this file write). */
function extent(d, box) {
  const see = (x, y) => { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); };
  let x = 0, y = 0;
  for (const [, c, rest] of d.matchAll(/([MLQCAahZ])([^MLQCAahZ]*)/g)) {
    const n = (rest.match(/-?\d*\.?\d+(e-?\d+)?/g) || []).map(Number);
    if (c === "h") { x += n[0]; see(x, y); }
    else if (c === "A" || c === "a") { const r = n[0]; see(x - r, y - r); see(x + r, y + r); x = c === "a" ? x + n[5] : n[5]; y = c === "a" ? y + n[6] : n[6]; see(x - r, y - r); see(x + r, y + r); }
    else for (let i = 0; i + 1 < n.length; i += 2) { x = n[i]; y = n[i + 1]; see(x, y); }
  }
  return box;
}

/* ---- Clothing from the side. ----
   The six garments of WEAR3 in rig.mjs, in their own colors, cut for the
   profile. Cloth is laid on the skeleton: the trunk's own back and front
   give a coat its outline, the joints give sleeves and trouser legs theirs,
   so each follows every pose. Each garment is { z, colors } and any of the
   hooks side() calls: far (when the far limbs are down), trunk, leg (when
   the near leg is down), arm, over. z is the layer, lowest first. */
const LINE = "#3A2E12";
const lo = (c) => blend(c, "#1A0E06", 0.22);
const dk = (c) => lo(lo(c));
/* Nothing worn goes under the ground: a path's points stop half a line above
   it. Only for paths of M, L, C, Q, and short relative steps. */
const ground = (d, w) => d.replace(/([MLCQ])([^MLCQAahvZ]+)/g, (m, c, rest) => c + rest.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (q, x, y) => `${x},${f(Math.min(+y, -w / 2))}`));
const inked = (ops, d, fill, extra = {}, w = 7) => { const g = ground(d, w); ops.push({ d: g, stroke: LINE, w, ...extra, part: undefined }); ops.push({ d: g, fill, ...extra }); };
const stitch = (ops, d, stroke, w, min, extra = {}) => ops.push({ d: ground(d, w), stroke, w, min, ...extra });
/* The hull of two circles as capsule() draws it, in straight steps, so that
   ground() can flatten it; wound the same way. */
function cap(a, ra, b, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), round_ = (c, r, from, to) => Array.from({ length: 19 }, (_, i) => { const t = from + ((to - from) * i) / 18; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; });
  if (d <= Math.abs(ra - rb) + 0.01) return `M${(ra >= rb ? round_(a, ra, 0, Math.PI * 2) : round_(b, rb, 0, Math.PI * 2)).map(pt).join("L")}Z`;
  const th = Math.atan2(dy, dx), ph = Math.acos((ra - rb) / d);
  return `M${[...round_(a, ra, th + ph, th + Math.PI * 2 - ph), ...round_(b, rb, th - ph, th + ph)].map(pt).join("L")}Z`;
}
const ball = (c, r) => `M${f(c[0] - r)},${f(Math.min(c[1], -r - 1.5))}a${f(r)},${f(r)} 0 1,1 ${f(r * 2)},0a${f(r)},${f(r)} 0 1,1 ${f(-r * 2)},0Z`;
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
/* From p: a along the way u, c across it. For a limb hanging down, c is back. */
const go = (p, u, a, c = 0) => [p[0] + u[0] * a - u[1] * c, p[1] + u[1] * a + u[0] * c];
const tube = (a, ra, b, rb) => { const u = unit(a, b); return `M${pt(go(a, u, 0, ra))}L${pt(go(a, u, 0, -ra))}L${pt(go(b, u, 0, -rb))}L${pt(go(b, u, 0, rb))}Z`; };
const poly = (p) => `M${p.map(pt).join("L")}Z`;
const line = (p) => `M${p.map(pt).join("L")}`;
const run = (p) => curve(p).replace(/^M/, "L");
const seg = (a, b) => `M${pt(a)}L${pt(b)}`;
/* Take out what a garment covers: the ops from index `from` that pass test. */
const shear = (ops, from, test) => { for (let i = ops.length - 1; i >= Math.max(0, from); i--) if (test(ops[i])) ops.splice(i, 1); };
const fuzz = (p) => p.part === "tuft" || p.part === "hair";
const find = (ops, part) => ops.findIndex((p) => p.part === part);

/* The trunk as cloth sees it. u runs up the spine from the hips, v forward
   of it. back(u) and fore(u) are the body's two edges. */
function frame(T) {
  const o = T.at(0, 0), up = [T.at(1, 0)[0] - o[0], T.at(1, 0)[1] - o[1]], fw = [T.at(0, 1)[0] - o[0], T.at(0, 1)[1] - o[1]];
  const uv = (p) => [(p[0] - o[0]) * up[0] + (p[1] - o[1]) * up[1], (p[0] - o[0]) * fw[0] + (p[1] - o[1]) * fw[1]];
  const B = T.trunk.slice(1, 7).map(uv), F = T.trunk.slice(9, 15).map(uv).reverse();
  const on = (l, u) => { if (u <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (u <= l[i][0]) return l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * (u - l[i - 1][0])) / (l[i][0] - l[i - 1][0] || 1); return l[l.length - 1][1]; };
  const back = (u) => on(B, u), fore = (u) => on(F, u);
  /* A point k of the way from the back edge (0) to the front (1), g in from it. */
  const P = (u, k, g = 0) => T.at(u, back(u) - g + (fore(u) + g - (back(u) - g)) * k);
  return { uv, back, fore, P, B, F };
}
/* The outline of a body of cloth, g off the trunk, down to the hem at u = h:
   back(h) and fore(h) may be widened there. */
function body(T, g, h, { rear = 0, ahead = 0, dip = 7, point = 0 } = {}) {
  const R = frame(T), { at } = T, top = R.B[R.B.length - 1][0];
  const bv = Math.min(R.back(h) - g, -T.B.hw * 0.56) - rear, fv = Math.max(R.fore(h + 24) + g, T.thick[0] * 0.72 + g) + ahead;
  /* Cloth does not follow every hollow: a dip in an edge is half filled. */
  const hang = (l, k) => l.map((q, i) => { if (!i || i === l.length - 1) return q; const a = l[i - 1], b = l[i + 1], m = a[1] + ((b[1] - a[1]) * (q[0] - a[0])) / (b[0] - a[0] || 1); return (m - q[1]) * k > 0 ? [q[0], q[1] + (m - q[1]) * 0.75] : q; });
  const bl = [at(h, bv), ...hang(R.B, -1).filter((q) => q[0] > h + 22 && q[0] < top + 1).map(([u, v]) => at(u, v - g))];
  const crest = R.uv(T.trunk[7]), tp = R.uv(T.trunk[8]);
  const fl = [at(crest[0] + g * 0.4, crest[1]), at(tp[0] + g * 0.7, tp[1] + g * 0.7), ...hang(R.F, 1).filter((q) => q[0] > h + 30).reverse().map(([u, v]) => at(u, v + g)), at(h - point, fv)];
  const hem = point ? [at(h - point, fv), at(h + 2, fv * 0.45), at(h + 4, (fv + bv) / 2), at(h, bv)] : [at(h, fv), at(h - dip, (fv + bv) / 2), at(h, bv)];
  return { d: `${curve([...bl, ...fl])}${run(hem)}Z`, R, bv, fv, hem };
}
/* The neck's own cloth, over the nape. */
const nape = (T, g) => cap([T.headC[0] - 26 * T.hs, T.headC[1] + 16 * T.hs], 46 * T.hs + g, T.at(T.tor * 0.82, -T.cd * 0.04), T.cd * 0.48 + g);
/* A point round the head, deg clockwise from ahead: 90 is under the chin. */
const round = (T, deg, r) => [T.headC[0] + Math.cos(rad(deg)) * r * T.hs, T.headC[1] + Math.sin(rad(deg)) * r * T.hs];
const arc = (T, from, to, r) => [0, 1, 2, 3, 4, 5].map((i) => round(T, from + ((to - from) * i) / 5, r));
/* The board slung on the back stays on top of what is worn. Over a top it has
   a line round it, as each thing worn has, so that it reads as a thing and not
   as the fur's edge drawn across the cloth. */
function lift(ops, dressed) {
  const end = ops.findIndex((p) => p.slot), mine = (p) => p.part === "board" || p.part === "keys" || p.part === "strap";
  if (end < 0) return;
  const held = ops.filter(mine);
  if (!held.length) return;
  shear(ops, 0, mine);
  /* The strap, mostly under the arm, would show on a coat as a stray mark. */
  const shown = dressed ? held.filter((p) => p.part !== "strap") : held;
  if (dressed) ops.push(...shown.map((p) => ({ d: p.d, stroke: LINE, w: p.part === "keys" ? 6 : 10 })));
  ops.push(...shown);
}
/* The coat over the trunk: nothing hairy under it, the board over it. */
function trunkCloth(ops, draw) {
  const body_ = find(ops, "trunk"), far = find(ops, "arm-far");
  shear(ops, 0, (p) => p.part === "tuft" && ops.indexOf(p) > body_);
  shear(ops, 0, (p) => p.part === "hair" && ops.indexOf(p) > far && ops.indexOf(p) < body_ && !p.tone);
  draw();
  lift(ops, true);
}

/* The two sleeves of a coat, g thick, ending `end` down the forearm. The
   near one is set in: its head has no outline on the body, only the seam of
   the armhole, which belongs to both; the outline begins down the arm. */
function sleeves(g, end, dress) {
  const cut = (B, A, k, gw) => ({ S: A.S, E: A.E, e: mix(A.E, A.W, end), ra: B.ur * k + gw, rb: B.er * 0.98 * k + gw, rc: B.wr * 0.98 * k + gw });
  const fore = (a) => cap(a.E, a.rb, mix(a.E, a.e, 0.55), (a.rb + a.rc) / 2) + tube(mix(a.E, a.e, 0.5), (a.rb + a.rc) / 2, a.e, a.rc);
  const shape = (a) => cap(a.S, a.ra, a.E, a.rb) + fore(a);
  return {
    far(ops, J, C) {
      const i = find(ops, "arm-far"), j = ops.findIndex((p, k) => k > i && p.part === "hand");
      const hand = ops.splice(j);
      shear(ops, i, fuzz);
      const a = { ...cut(J.B, J.arm, 0.9, g), far: true };
      inked(ops, shape(a), lo(C.c0), { part: "sleeve" });
      if (dress) dress(ops, a, { ...C, c0: lo(C.c0) });
      ops.push(...hand);
    },
    arm(ops, J, T, C) {
      const i = find(ops, "arm-near");
      shear(ops, i, (p) => fuzz(p) || p.part === "armline");
      const a = { ...cut(T.B, J, 1, g), far: false }, whole = shape(a);
      /* Behind the body's cloth, an outline for where the arm stands clear of it. */
      const coat = find(ops, "coat");
      if (coat > 0) ops.splice(coat - 1, 0, { d: ground(whole, 8), stroke: LINE, w: 8 });
      const M = mix(a.S, a.E, 0.5), rm = (a.ra + a.rb) / 2;
      stitch(ops, cap(M, rm, a.E, a.rb) + fore(a), LINE, 8);
      ops.push({ d: ground(whole, 8), fill: C.c0, part: "sleeve" });
      const th = Math.atan2(a.E[1] - a.S[1], a.E[0] - a.S[0]), ph = Math.acos(clamp((a.ra - a.rb) / (Math.hypot(a.E[0] - a.S[0], a.E[1] - a.S[1]) || 1), -1, 1));
      const on = (c, r, s) => [c[0] + r * Math.cos(th + s * ph), c[1] + r * Math.sin(th + s * ph)], u = unit(a.S, a.E);
      stitch(ops, [-1, 1].map((s) => seg(on(a.S, a.ra, s), mix(on(a.S, a.ra, s), on(a.E, a.rb, s), 0.55))).join(""), LINE, 4.2);
      stitch(ops, `M${pt(on(a.S, a.ra, -1))}Q${pt(go(a.S, u, -a.ra * 0.55))} ${pt(on(a.S, a.ra, 1))}`, LINE, 3.6, 40);
      if (dress) dress(ops, a, C);
    },
  };
}
/* The break at the elbow: two folds running in from the inner side. */
function creases(ops, a, color, min = 90) {
  const p = unit(a.E, a.S), q = unit(a.E, a.e), u = unit(a.E, a.e);
  let n = [p[0] + q[0], p[1] + q[1]];
  const bent = Math.hypot(...n);
  n = bent < 0.25 ? [u[1], -u[0]] : unit([0, 0], n);
  const at = (d, k) => [a.E[0] + n[0] * a.rb * k + u[0] * d, a.E[1] + n[1] * a.rb * k + u[1] * d];
  stitch(ops, `M${pt(at(-2, 0.98))}Q${pt(at(5, 0.45))} ${pt(at(-4, -0.2))}`, LINE, 4.2, min);
  stitch(ops, `M${pt(at(13, 0.9))}Q${pt(at(15, 0.55))} ${pt(at(10, 0.2))}`, color, 4, min);
}
/* A band at a sleeve's end. */
const cuff = (ops, a, color, h, extra, min = 80) => { const u = unit(a.E, a.e), s = go(a.e, u, -h); inked(ops, tube(s, a.rc + extra + 0.6, a.e, a.rc + extra), color, { min }, 5.5); return { u, s }; };
/* A boot in profile, over the foot and the ankle. */
function boot(ops, B, L, r, C, far) {
  const q = (x, y) => { const v = turn(x * r, y, L.tip); return add(L.F, v[0], v[1]); };
  const u = unit(L.F, L.K), w = B.shin * 0.64 + 4, top = Math.min(34, Math.hypot(L.K[0] - L.F[0], L.K[1] - L.F[1]) * 0.6), c0 = far ? lo(C.c0) : C.c0;
  const T0 = go(L.F, u, top), A0 = go(L.F, u, -4);
  const upper = blob([q(-0.7, 8), q(-0.74, -8), q(-0.35, -19), q(0.35, -18), q(0.85, -9), q(1.5, -5), q(1.82, 3), q(1.74, 10), q(0.5, 11)], 0.85);
  inked(ops, upper + tube(T0, w + 1.5, A0, w - 1), c0, { part: "boot" });
  /* The thick sole, with its step before the heel. */
  inked(ops, poly([q(-0.78, 6), q(1.8, 7), q(1.82, 13), q(1.64, 18), q(0.42, 18), q(0.24, 13), q(-0.06, 13), q(-0.14, 18), q(-0.76, 18)]), far ? lo(C.c1) : C.c1, { part: "sole" }, 5);
  /* Toe cap, and the heel's counter. */
  stitch(ops, `M${pt(q(1.08, 7))}Q${pt(q(1.02, -2))} ${pt(q(1.24, -7))}`, C.c1, 4.5, 70);
  stitch(ops, `M${pt(q(-0.3, 7))}Q${pt(q(-0.34, -6))} ${pt(q(-0.72, -9))}`, C.c1, 3.6, 110);
  if (far) return;
  /* Laces up the front of the leg and over the instep, and their ends. */
  const front = [go(L.F, u, top - 7, -w + 2), go(L.F, u, top * 0.48, -w + 2), go(L.F, u, 5, -w + 1), q(0.82, -8), q(1.04, -6)];
  const inner = [go(L.F, u, top - 8, -w + 14), go(L.F, u, top * 0.45, -w + 14), go(L.F, u, 1, -w + 14), q(0.62, 1), q(0.9, 2)];
  stitch(ops, front.slice(0, 4).map((p, i) => seg(p, inner[i + 1]) + seg(inner[i], front[i + 1])).join(""), C.c2, 3.4, 70);
  for (const p of inner.slice(0, 4)) ops.push({ d: ball(p, 2.7), fill: C.c2, stroke: C.c1, w: 1.4, min: 160 });
  /* The padded collar. */
  const col = `M${pt(go(T0, u, 0, w + 1))}Q${pt(go(T0, u, -6, 0))} ${pt(go(T0, u, 0, -w - 1))}`;
  stitch(ops, col, LINE, 14.5, 60); stitch(ops, col, lo(c0), 8.5, 60);
}

/* A trouser leg's cut: a thigh and a shin, two shapes, so that a folded knee
   reads. bend is the knee's, in degrees from straight. */
function trouser(J, B, L, g) {
  const t = J.thick, len = Math.hypot(L.F[0] - L.K[0], L.F[1] - L.K[1]), u = unit(L.K, L.F), v = unit(L.H, L.K), e = go(L.K, u, Math.max(len * 0.42, len - 25));
  const ra = t[0] + g, rb = Math.min(t[1] + g - 1, -L.K[1]), rc = t[2] + g + 1;
  const shin = cap(L.K, rb * 0.94, mix(L.K, e, 0.55), (rb + rc) / 2) + tube(mix(L.K, e, 0.5), (rb + rc) / 2, e, rc);
  return { thigh: cap(L.H, ra, L.K, rb), shin, e, u, v, ra, rb, rc, bend: (Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) * 180) / Math.PI };
}
/* Behind a bent knee the cloth gathers. */
function knee(ops, L, t) {
  if (t.bend < 35) return;
  const n = unit([0, 0], [-t.v[0] + t.u[0], -t.v[1] + t.u[1]]), c = [-n[1], n[0]];
  const at = (k, side) => [L.K[0] + n[0] * t.rb * k + c[0] * side, L.K[1] + n[1] * t.rb * k + c[1] * side];
  stitch(ops, `M${pt(at(0.95, 0))}Q${pt(at(0.55, 3))} ${pt(at(0.1, -2))}`, LINE, 4.4, 80);
  stitch(ops, `M${pt(at(0.85, 11))}Q${pt(at(0.62, 11))} ${pt(at(0.42, 8))}`, LINE, 3.4, 100);
}
/* The bare leg under a trouser leg comes out; its ankle stays. */
function ankle_(ops, part, L, t, J) {
  const i = find(ops, part), r = J.thick[2] * 0.95;
  if (i >= 0) ops[i] = { ...ops[i], d: ground(cap(mix(L.K, t.e, 0.8), Math.min(r, -mix(L.K, t.e, 0.8)[1]), L.F, Math.min(r, -L.F[1])), 0) };
}
function trouserDress(ops, L, t, C) {
  const { u, v, e, ra, rb, rc, bend } = t;
  /* The side seam down the leg. */
  stitch(ops, line([go(L.H, v, 6, ra * 0.12), go(L.K, v, -rb * 0.7, rb * 0.16)]) + line([go(L.K, u, rb * 0.7, rc * 0.12), go(e, u, -8)]), C.c1, 3.4, 90);
  if (bend <= 90) {
    /* A pocket on the side of the thigh, with its flap, and the patch over the knee. */
    const len = Math.hypot(L.K[0] - L.H[0], L.K[1] - L.H[1]), c = go(L.H, v, len * 0.46, ra * 0.12), h = Math.min(17, len * 0.19), w = ra * 0.36;
    inked(ops, poly([go(c, v, -h, -w), go(c, v, -h, w), go(c, v, h, w * 0.92), go(c, v, h, -w * 0.92)]), C.c0, { min: 90 }, 4.5);
    inked(ops, poly([go(c, v, -h - 5, -w - 2), go(c, v, -h - 5, w + 2), go(c, v, -h + 6, w + 2), go(c, v, -h + 6, -w - 2)]), lo(C.c0), { min: 90 }, 4.5);
    const k = L.K, m = unit(go(k, v, -30), go(k, u, 30)), n = -rb;
    inked(ops, blob([go(k, m, -15, n + 3), go(k, m, -12, n * 0.3), go(k, m, 12, n * 0.3), go(k, m, 14, n + 5), go(k, m, 0, n + 1)], 0.5), lo(C.c0), { min: 90 }, 4.5);
  }
  knee(ops, L, t);
  /* The hem, rolled once. */
  inked(ops, tube(go(e, u, -11), rc + 2.6, go(e, u, 2), rc + 2.2), lo(C.c0), { min: 60 }, 5.5);
  stitch(ops, seg(go(e, u, -5, -rc), go(e, u, -5, rc)), C.c1, 2.4, 160);
}

/* The long coat's skirt: from the hips out over both thighs to the knees. */
function skirt(T, g) {
  const R = frame(T), pts = [R.P(T.tor * 0.3, 0, g), R.P(T.tor * 0.3, 1, g), R.P(0, 0, g + 2), R.P(T.tor * 0.02, 1, g)];
  const low = Math.min(-32, Math.max(...T.legs.map((L) => L.K[1])) + 6), swing = T.gait ? 16 : 0;
  for (const L of T.legs) {
    const v = unit(L.H, L.K), r = T.thick[1] + g + 5;
    pts.push(go(L.H, v, 0, T.thick[0] + g), go(L.H, v, 0, -T.thick[0] - g), go(L.K, v, 4, r), go(L.K, v, 4, -r), [L.K[0] + r * 0.9, L.K[1] + 6], [L.K[0] - r * 0.7, L.K[1] + 6]);
  }
  /* The back hangs by its own weight, and swings out behind a walker. */
  const rearX = Math.min(...pts.map((p) => p[0]));
  pts.push([rearX - swing, low - swing * 0.6], [rearX + 16 - swing, low + 2]);
  for (const p of pts) p[1] = Math.min(p[1], -30);
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  const hull = [...half(s), ...half([...s].reverse())];
  return { d: poly(hull), hull, rearX: rearX - swing };
}

/* Garments for this view, filled in the way WEAR3 is. */
export const WEAR_SIDE = {
  laceboots: { z: 0, colors: WEAR3.laceboots.colors,
    far(ops, J, C) { const i = find(ops, "foot"); if (i >= 0) ops.splice(i, 2); boot(ops, J.B, J.leg, J.foot, C, true); },
    leg(ops, J, T, C) { const i = ops.map((p) => p.part).lastIndexOf("foot"); if (i >= 0) ops.splice(i, 2); boot(ops, J.B, J.leg, J.foot, C, false); },
  },
  worktrousers: { z: 1, colors: WEAR3.worktrousers.colors,
    far(ops, J, C) {
      shear(ops, find(ops, "leg-far"), fuzz);
      const t = trouser(J, J.B, J.leg, 4), c = lo(C.c0);
      ankle_(ops, "leg-far", J.leg, t, J);
      inked(ops, t.shin, c, { part: "trouser" });
      if (t.bend > 35) inked(ops, t.thigh, c, { part: "trouser" });
      else { ops.pop(); ops.pop(); inked(ops, t.thigh + t.shin, c, { part: "trouser" }); }
      knee(ops, J.leg, t);
      inked(ops, tube(go(t.e, t.u, -11), t.rc + 2.6, go(t.e, t.u, 2), t.rc + 2.2), lo(c), { min: 60 }, 5.5);
    },
    leg(ops, J, T, C) {
      const i = find(ops, "leg-near");
      shear(ops, i, (p) => fuzz(p) || p.part === "armline" || (p.part === "saddle" && !p.clip));
      const R = frame(T), L = J.leg, t = trouser(J, J.B, L, 4), W = T.tor * 0.3, low = -T.B.thigh * 0.34;
      ankle_(ops, "leg-near", L, t, J);
      /* Long hair from the small of the back does not show below the waist. */
      const body_ = find(ops, "trunk");
      shear(ops, 0, (p) => p.part === "hair" && !p.tone && ops.indexOf(p) < body_ && R.uv(p.d.slice(1, p.d.indexOf("C")).split(",").map(Number))[0] < T.tor * 0.45);
      /* The seat is the thigh's; a folded shin is its own shape under it. */
      const seat = curve([R.P(low, 0.12, 3), R.P(0, 0, 3), R.P(W * 0.5, 0, 1), R.P(W - 2, 0, 0), R.P(W - 5, 0.5), R.P(W, 1, 4), R.P(W * 0.5, 1, 4), R.P(0, 1, 3), R.P(low, 0.8, 2)]) + "Z";
      if (t.bend > 35) { inked(ops, t.shin, C.c0, { part: "trouser" }); inked(ops, seat + t.thigh, C.c0, { part: "trouser" }); }
      else inked(ops, seat + t.thigh + t.shin, C.c0, { part: "trouser" });
      trouserDress(ops, L, t, C);
      /* The waistband, a loop on it, and the slant of a front pocket. */
      const top = [R.P(W - 2, 0, 0), R.P(W - 5, 0.5), R.P(W, 1, 6)], bot = [R.P(W - 17, 1, 7), R.P(W - 22, 0.5), R.P(W - 18, 0, 1)];
      inked(ops, `${curve(top)}${run(bot)}Z`, lo(C.c0), { min: 40 }, 5.5);
      for (const k of [0.3, 0.74]) inked(ops, poly([R.P(W + 2, k - 0.04), R.P(W + 2, k + 0.04), R.P(W - 23, k + 0.04), R.P(W - 23, k - 0.04)]), C.c0, { min: 90 }, 4);
      ops.push({ d: ball(R.P(W - 9, 0.9), 6), fill: C.c2, stroke: LINE, w: 2.6, min: 90 });
      stitch(ops, curve([R.P(W - 21, 0.74), R.P(W - 40, 0.8), R.P(W - 50, 1, 2)]), LINE, 3.6, 90);
      lift(ops);
    },
  },
  fisherman: { z: 2, g: 10, colors: WEAR3.fisherman.colors,
    ...sleeves(9, 0.86, (ops, a, C) => {
      /* Knit: a cable down the sleeve, and a deep ribbed cuff. */
      const rows = [];
      for (const [p, q, r0, r1] of [[a.S, a.E, a.ra, a.rb], [a.E, a.e, a.rb, a.rc]]) { const u = unit(p, q), len = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let d = 8; d < len - 18; d += 16) { const r = r0 + ((r1 - r0) * d) / len; rows.push(line([go(p, u, d, -r * 0.3), go(p, u, d + 9, 0), go(p, u, d, r * 0.3)])); } }
      stitch(ops, rows.join(""), C.c1, 3.4, 90);
      creases(ops, a, C.c1, 110);
      const { u, s } = cuff(ops, a, C.c0, 21, -1.5, 64); let r = ""; for (const v of [-0.62, -0.21, 0.21, 0.62]) r += seg(go(s, u, 3, a.rc * v), go(a.e, u, -3, a.rc * v)); stitch(ops, r, C.c1, 3.6, 90);
    }),
    leg(ops, J, T, C) { trunkCloth(ops, () => {
      const h = -T.B.thigh * 0.12, { d, R, bv, fv, hem } = body(T, 10, h, { dip: 6 }), { at, tor } = T;
      inked(ops, d + nape(T, 8), C.c0, { part: "coat" }, 8);
      /* Two cables up the side, strands that cross turn after turn, each
         between two plain ribs; small, a cable is one rib. */
      for (const k of [0.3, 0.72]) {
        const y0 = h + 32, y1 = tor * (k < 0.5 ? 0.92 : 0.76), n = Math.max(2, Math.round((y1 - y0) / 44)), d_ = (y1 - y0) / n;
        const p = (u, x) => { const m = R.uv(R.P(u, k)); return at(m[0], m[1] + x); }, up = (x) => curve([0, 1, 2, 3, 4].map((i) => p(y0 + ((y1 - y0) * i) / 4, x)));
        stitch(ops, up(0), C.c1, 7, 40, { clip: "trunk", part: "rib" });
        stitch(ops, up(-15) + up(15), C.c1, 2.4, 120, { clip: "trunk" });
        for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = y0 + i * d_, c = `M${pt(p(a, s * 7))}C${pt(p(a + d_ * 0.55, s * 7))} ${pt(p(a + d_ * 0.45, -s * 7))} ${pt(p(a + d_, -s * 7))}`;
          stitch(ops, c, C.c1, 9, 90, { cap: "butt", clip: "trunk" }); stitch(ops, c, C.c0, 4, 90, { clip: "trunk" }); }
      }
      /* A deep ribbed hem. */
      const band = [at(h + 24, fv - 2), at(h + 19, (fv + bv) / 2), at(h + 24, bv + 2)];
      stitch(ops, curve(band), LINE, 3.6, 40);
      let ticks = ""; for (let i = 1; i < 12; i++) { const k = i / 12, v = fv + (bv - fv) * k, dip = 6 * (1 - (2 * k - 1) ** 2); ticks += seg(at(h + 19 - dip * 0.8, v), at(h + 3 - dip, v)); }
      stitch(ops, ticks, C.c1, 3.8, 90);
      /* The rolled collar. */
      const roll = curve(arc(T, 50, 126, 94));
      stitch(ops, roll, LINE, 34 * T.hs, 0); stitch(ops, roll, C.c0, 25 * T.hs, 0, { part: "collar" });
      stitch(ops, [66, 84, 102, 118].map((a) => seg(round(T, a - 4, 85), round(T, a + 3, 103))).join(""), C.c1, 3.4, 90);
    }); },
  },
  waistcoat: { z: 3, g: 4, colors: WEAR3.waistcoat.colors,
    leg(ops, J, T, C) { trunkCloth(ops, () => {
      const h = -T.B.thigh * 0.02, { d, R, fv } = body(T, 4, h, { point: T.B.thigh * 0.36 }), { at, tor } = T, fur = "fur";
      inked(ops, d, C.c0, { part: "coat" }, 7);
      /* The back panel, in the lining's color, lies between the shoulder
         blades: from the side only its edge shows. */
      const bu = [h + 3, tor * 0.25, tor * 0.45, tor * 0.65, tor * 0.85, tor * 0.99], edge = bu.map((u) => R.P(u, 0, 3.5)), inner = bu.map((u) => at(u, R.back(u) + 8));
      inked(ops, `${curve(edge)}${run(inner.reverse())}Z`, C.c1, { part: "back" }, 4);
      stitch(ops, curve([R.P(tor * 0.56, 0.24), R.P(tor * 0.28, 0.3), R.P(h + 6, 0.3)]), dk(C.c0), 3.6, 90);
      /* The V of the neck: the chest's fur, edged. */
      const vu = tor * 0.5, vee = [at(tor * 1.04, T.cd * 0.34), R.P(tor * 0.72, 0.74), at(vu, R.fore(vu) + 2)];
      ops.push({ d: `${curve(vee)}${run([vee[2], at(tor * 0.68, R.fore(tor * 0.68) + 1), at(tor * 0.84, R.fore(tor * 0.84) + 1), at(tor * 1.04, T.cd * 0.7)])}Z`, fill: fur });
      stitch(ops, curve(vee), LINE, 10, 90); stitch(ops, curve(vee), lo(C.c0), 5, 90);
      /* Buttons down the front edge, and a welt pocket. */
      for (let i = 0; i < 4; i++) { const u = vu - 8 - ((vu - 8 - h - 14) * i) / 3; ops.push({ d: ball(at(u, R.fore(u) - 6), 5.4), fill: C.c2, stroke: LINE, w: 2.4, min: i % 2 ? 90 : 56 }); }
      const py = tor * 0.17; inked(ops, poly([R.P(py - 2, 0.44), R.P(py + 6, 0.76), R.P(py - 4, 0.77), R.P(py - 12, 0.45)]), lo(C.c0), { min: 90 }, 4.5);
      /* A watch chain, from a button to the pocket. */
      const from = at(vu - 10, R.fore(vu - 10) - 8), to = R.P(py - 1, 0.6), low = R.uv(R.P(py - 14, 0.86));
      const chain = `M${pt(from)}Q${pt(at(low[0], low[1]))} ${pt(to)}`;
      stitch(ops, chain, LINE, 7, 90); stitch(ops, chain, C.c2, 3.6, 90);
    }); },
    arm(ops, J, T, C) {
      /* The armhole: the shoulder and its fur come through it. The arm's
         paper edge is for fur on fur, so over the cloth it comes out. */
      const u = unit(J.S, J.E), r = T.B.ur;
      shear(ops, find(ops, "arm-near"), (p) => p.part === "armline");
      const i = find(ops, "arm-near");
      const hole = blob([go(J.S, u, -r - 4), go(J.S, u, -r * 0.4, -r - 5), go(J.S, u, r * 0.8, -r - 2), go(J.S, u, r * 1.35), go(J.S, u, r * 0.8, r + 2), go(J.S, u, -r * 0.4, r + 5)], 0.9);
      ops.splice(i, 0, { d: ground(hole, 12), stroke: LINE, w: 12, clip: "trunk", min: 48 }, { d: ground(hole, 6), stroke: lo(C.c0), w: 6, clip: "trunk", min: 48 }, { d: ground(hole, 0), fill: "fur", clip: "trunk" });
    },
  },
  fieldjacket: { z: 4, g: 6, colors: WEAR3.fieldjacket.colors,
    ...sleeves(6, 0.82, (ops, a, C) => {
      creases(ops, a, dk(C.c0), 90);
      const { u, s } = cuff(ops, a, C.c0, 15, 1.5);
      if (!a.far) { const m = go(a.e, u, -8); inked(ops, poly([go(m, u, -5.5, -a.rc * 0.5), go(m, u, -5.5, a.rc + 4), go(m, u, 5.5, a.rc + 4), go(m, u, 5.5, -a.rc * 0.5)]), lo(C.c0), { min: 100 }, 4); ops.push({ d: ball(go(m, u, 0, -a.rc * 0.2), 4), fill: C.c1, min: 100 }); }
    }),
    leg(ops, J, T, C) { trunkCloth(ops, () => {
      const h = -T.B.thigh * 0.16, { d, R, fv, bv } = body(T, 6, h), { at, tor } = T, dark = dk(C.c0);
      inked(ops, d + nape(T, 5), C.c0, { part: "coat" }, 8);
      /* The yoke and the hem's stitching. */
      stitch(ops, curve([R.P(tor * 0.82, 0, 2), R.P(tor * 0.72, 0.4), R.P(tor * 0.76, 1, 3)]), dark, 3.6, 110);
      stitch(ops, curve([at(h + 11, bv + 3), at(h + 6, (bv + fv) / 2), at(h + 11, fv - 3)]), dark, 3, 140);
      /* The front edge: a storm flap with brass snaps, seen from the side. */
      const us = [tor * 0.86, tor * 0.64, tor * 0.42, tor * 0.22, h + 3], edge = (dx) => us.map((u) => at(u, (u < h + 4 ? fv - 6 : R.fore(u)) + dx));
      stitch(ops, curve(edge(-12)), LINE, 3.6, 70);
      for (let i = 0; i < 4; i++) { const u = tor * 0.68 - ((tor * 0.68 - h - 16) * i) / 3; ops.push({ d: ball(at(u, R.fore(u) + 1), 5.6), fill: C.c1, stroke: LINE, w: 2.6, min: 64 }); }
      /* A chest pocket and a lower pocket, each with its flap. */
      const pocket = (u0, u1, k0, k1, min) => {
        inked(ops, poly([R.P(u1, k0), R.P(u1, k1), R.P(u0, k1), R.P(u0 - 3, (k0 + k1) / 2), R.P(u0, k0)]), C.c0, { min }, 5);
        inked(ops, poly([R.P(u1 + 6, k0 - 0.015), R.P(u1 + 6, k1 + 0.015), R.P(u1 - 7, k1 + 0.015), R.P(u1 - 13, (k0 + k1) / 2), R.P(u1 - 7, k0 - 0.015)]), lo(C.c0), { min }, 5);
        ops.push({ d: ball(R.P(u1 - 5, (k0 + k1) / 2), 3.8), fill: C.c1, min: 120 });
      };
      pocket(tor * 0.4, tor * 0.6, 0.62, 0.9, 70);
      pocket(h + 15, tor * 0.22, 0.44, 0.82, 70);
      /* A collar turned down, its point ahead. */
      const col = `${curve(arc(T, 52, 148, 84))}${run([round(T, 148, 84), round(T, 140, 97), round(T, 122, 102), round(T, 104, 103), round(T, 86, 105), round(T, 68, 117), round(T, 52, 84)])}Z`;
      inked(ops, col, lo(C.c0), { min: 40, part: "collar" }, 6);
      stitch(ops, curve(arc(T, 72, 136, 95)), C.c0, 2.8, 140);
    }); },
  },
  raincoat: { z: 4, g: 8, colors: WEAR3.raincoat.colors,
    ...sleeves(8, 0.86, (ops, a, C) => {
      creases(ops, a, C.c1, 110);
      cuff(ops, a, C.c0, 14, 1.6);
      if (!a.far) stitch(ops, line([go(a.S, unit(a.S, a.E), 22, a.ra * 0.3), go(a.E, unit(a.S, a.E), 0, a.rb * 0.3), go(a.e, unit(a.E, a.e), -16, a.rc * 0.3)]), C.c1, 3.2, 96);
    }),
    leg(ops, J, T, C) { trunkCloth(ops, () => {
      const g = 8, h = -T.B.thigh * 0.1, { d, R } = body(T, g, h), { at, tor } = T, S = skirt(T, g);
      /* The near leg's lines go under the skirt with the leg. */
      inked(ops, d + nape(T, g - 1) + S.d, C.c0, { part: "coat" }, 8);
      /* Long folds from the hips to the hem, and the back's vent. */
      const hemY = (x) => { let y = -1e9; const l = S.hull; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) y = Math.max(y, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])); } return y; };
      const xs = S.hull.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
      let folds = ""; for (const [k, k2, dy] of [[0.3, 0.22, 0], [0.6, 0.62, 9]]) { const a = R.P(tor * 0.08 - dy, k), x = x0 + (x1 - x0) * k2, y = hemY(x) - 4; if (y > a[1] + 20) folds += `M${pt(a)}Q${pt([(a[0] + x) / 2 + 8, (a[1] + y) / 2])} ${pt([x, y])}`; }
      stitch(ops, folds, C.c1, 4, 90);
      { const x = x0 + (x1 - x0) * 0.09, y = hemY(x); if (y > -1e8) { stitch(ops, `M${pt([x + 14, y - 46])}L${pt([x + 2, y - 2])}`, LINE, 4.4, 70); stitch(ops, `M${pt([x + 14, y - 46])}l10,-3`, C.c1, 3, 130); } }
      /* The front edge, and its toggles through their loops. */
      stitch(ops, curve([tor * 0.84, tor * 0.62, tor * 0.42, tor * 0.22, tor * 0.04].map((u) => at(u, R.fore(u) - 10))), C.c1, 4, 70);
      for (let i = 0; i < 3; i++) { const u = tor * 0.66 - tor * 0.24 * i, p = (du, dv) => at(u + du, R.fore(u) + dv);
        stitch(ops, line([p(6, -30), p(0, -9), p(-6, -30)]), C.c1, 3.6, 110);
        stitch(ops, seg(p(3, -17), p(-3, 5)), LINE, 13, 56); stitch(ops, seg(p(3, -17), p(-3, 5)), C.c1, 7.5, 56); }
      /* A patch pocket with its flap. */
      const u1 = tor * 0.2, u0 = u1 - Math.min(52, tor * 0.3);
      inked(ops, `${line([R.P(u1, 0.4), R.P(u1, 0.82), R.P(u0 + 8, 0.82)])}Q${pt(R.P(u0, 0.82))} ${pt(R.P(u0, 0.74))}L${pt(R.P(u0, 0.48))}Q${pt(R.P(u0, 0.4))} ${pt(R.P(u0 + 8, 0.4))}Z`, C.c0, { min: 70 }, 5);
      inked(ops, poly([R.P(u1 + 6, 0.38), R.P(u1 + 6, 0.84), R.P(u1 - 10, 0.84), R.P(u1 - 10, 0.38)]), C.c0, { min: 70 }, 5);
      /* The hood, lying on the back of the shoulders. */
      const bk = (u, out) => at(u, R.back(u) - g - out);
      const hood = [round(T, 200, 80), round(T, 190, 108), bk(tor * 1.0, 13), bk(tor * 0.82, 25), bk(tor * 0.62, 12), bk(tor * 0.6, -16), bk(tor * 0.72, -34), round(T, 150, 110), round(T, 120, 100), round(T, 100, 84), round(T, 150, 78)];
      inked(ops, blob(hood, 0.8), C.c0, { part: "hood" }, 7);
      stitch(ops, curve([round(T, 187, 98), bk(tor * 0.86, 6), bk(tor * 0.68, -6)]), C.c1, 4.4, 56);
      /* The collar, under the chin, and an end of the drawstring. */
      const col = curve(arc(T, 55, 150, 95)); stitch(ops, col, LINE, 25 * T.hs, 60); stitch(ops, col, C.c0, 17 * T.hs, 60);
      const k = round(T, 100, 97), str = `M${pt(k)}Q${pt([k[0] + 7, k[1] + 14])} ${pt([k[0] + 3, k[1] + 28])}`;
      stitch(ops, str, LINE, 8, 90, { clip: "trunk" }); stitch(ops, str, C.c1, 3.8, 90, { clip: "trunk" });
      inked(ops, `M${pt([k[0] - 1, k[1] + 26])}h8v11h-8Z`, C.c1, { min: 90, clip: "trunk" }, 4);
    }); },
  },
};

export function side(build = "oak", pose = "stand", o = {}) {
  const K0 = KINDS[o.kind] || KINDS.gorilla, own = o.own || {}, K = K0.hair ? { ...K0, hair: K0.hair * ({ short: 0.55, long: 1, longest: 1.45 }[own.hair] || 1) } : K0;
  const raw = typeof build === "string" ? BUILDS[build] || BUILDS.oak : build, plain = ofKind(raw, K), B = shaped(plain, o.shape), G = B.g || {};
  const P = typeof pose === "string" ? (SIDE_POSES[pose] || SIDE_POSES.stand)(o.t || 0, o) : pose;
  const ops = [], wear = o.wear || [], tk = (K.tuft ?? 1) * ({ short: 0.35, shaggy: 1.7 }[own.shag] || 1), hs = B.hs || 1;
  const worn = wear.map((w) => (typeof w === "string" ? { id: w } : w)).filter((w) => WEAR_SIDE[w.id]).sort((a, b) => WEAR_SIDE[a.id].z - WEAR_SIDE[b.id].z);
  const dress = (hook, ...args) => { for (const w of worn) { const def = WEAR_SIDE[w.id]; if (def[hook]) def[hook](ops, ...args, { ...def.colors, ...w }); } };
  /* From the side the legs show their whole length, a little more than the
     front view's; a sitter keeps the rig's own, so a seat can be built for it. */
  const tor = B.torso, leg = (G.hip || B.hipY * 0.74) * (P.seat ? 1 : 1.18), deep = plain.cw / raw.cw * (B.cw / plain.cw), cd = B.cd * deep, hump = B.hump * deep;
  const rise = (hump - 20 * deep) * (B.trap > 50 ? 1.25 : 1), front = cd * 0.4 + Math.max(0, B.bd - 72) * 0.95 + Math.max(0, B.bd - 100) * 0.9;
  const ankle = 17, bone = Math.max(24, (leg - ankle) * (0.585 + (K.bow || 0) / 500));
  const hand = B.hand * 1.05, armK = P.quad && !K.hang ? 0.9 : 1, upper = B.up * armK, lower = B.fore * armK;

  /* The hips, then everything above them along the spine. */
  let hipH = Math.max(B.thigh * 1.25, leg * (1 - (P.hipY || 0))), hipX = (P.dx || 0) * leg, sp = P.spine ?? 24;
  let footN = P.footN && [P.footN[0] * leg, P.footN[1] * leg], footF = P.footF && [P.footF[0] * leg, P.footF[1] * leg];
  if (P.quad) {
    /* The shoulders stand on the arms and the hips on the legs: the back's
       slope is what joins them. */
    const tall = hand * 1.18 + (upper + lower) * 0.97, most = bone * 2 + ankle - 4, span = tor * 0.83;
    const lean = clamp((Math.acos(clamp((tall - leg * 0.82) / span, -1, 1)) * 180) / Math.PI, K.hang ? 34 : 52, 74);
    hipH = clamp(tall - span * Math.cos(rad(lean)), B.thigh, most); sp = lean + (P.spine || 0);
  }
  if (P.brace !== undefined) {
    /* Braced: the front foot far ahead and its leg straight, the hips drawn back. */
    const L = bone * 1.97, u = P.brace;
    hipX = -L * (0.02 + 0.26 * u); footN = [L * 0.62, 0]; footF = [-L * 0.4, 0];
    hipH = ankle + Math.sqrt(Math.max(400, L * L - (footN[0] - hipX + 4) ** 2));
  }
  const hip = [hipX, -hipH + (P.dy || 0)];
  if (P.quad) { footN = [hipX + footN[0], footN[1]]; footF = [hipX + footF[0] + 10, footF[1]]; }
  /* A planted foot stays on the ground: the hips come down until it is in reach. */
  if (!P.dy && P.brace === undefined) for (const [foot, x] of [[footN, -4], [footF, 16]]) {
    if (!foot || foot[1]) continue;
    const gap = Math.abs(foot[0] - hip[0] - x), most = bone * 2 - 1;
    if (gap < most) hip[1] = Math.max(hip[1], -ankle - Math.sqrt(most * most - gap * gap));
  }
  const up = [Math.sin(rad(sp)), -Math.cos(rad(sp))], fw = [Math.cos(rad(sp)), Math.sin(rad(sp))];
  const at = (u, v) => [hip[0] + up[0] * u + fw[0] * v, hip[1] + up[1] * u + fw[1] * v];
  const Sn = at(tor * 0.83, cd * 0.04), Sf = at(tor * 0.86, cd * 0.5);
  /* The head is carried in front of the shoulders; on all fours it is held up. */
  const low = (G.headUp ?? 30) - 30;
  const hv = P.quad ? turn(cd * 0.78 + 20 + (G.headX || 0) * 0.5, -low * 0.5 - 2, sp - 58) : turn(cd * 0.74 + (G.headX || 0) + (G.fwd || 0) * 0.5, -low * 0.7 - 20, (sp - 23) * 0.55);
  const headC = add(at(tor, 0), hv[0], hv[1]);

  /* Legs. A planted foot's knee is solved; otherwise the angles are used. */
  const legOf = (H, foot, ang) => {
    if (!foot) { const K_ = along(H, bone, ang[0]); return { H, K: K_, F: along(K_, bone, ang[0] + ang[1]), tip: 0 }; }
    const to = [foot[0], -ankle - foot[1] + (P.air ? Math.min(0, P.dy || 0) : 0)];
    const [knee, F] = solve(H, to, bone, bone, 1);
    /* A knee never goes into the ground: it rests on it, as in a half kneel. */
    knee[1] = Math.min(knee[1], -B.thigh * 0.62);
    return { H, K: knee, F, tip: clamp(-F[1] - ankle, 0, 40) * 0.8 };
  };
  const Ln = legOf(add(hip, -4, 0), footN, P.legN), Lf = legOf(add(hip, 16, -3), footF, P.legF);
  const thick = [B.thigh * 0.98, B.thigh * 0.68, B.shin * 0.64];
  const legSegs = (L, k = 1) => [[L.H, thick[0] * k, L.K, thick[1] * k], [L.K, thick[1] * k, L.F, thick[2] * k]];
  const limbD = (segs) => segs.map((s) => capsule(...s)).join("");
  /* A dressed figure's legs stop at the ground: a knee rests on it. */
  const legD = (segs) => (worn.length ? ground(segs.map((s) => cap(...s)).join(""), 0) : limbD(segs));

  /* Arms, by their angles or their hands' places, kept above the ground. */
  const floor = -hand * 0.95;
  const armOf = (S, a) => {
    let [sh, el] = a, E = along(S, upper, sh);
    if (E[1] > floor - 6) { sh = (Math.acos(clamp((floor - 6 - S[1]) / upper, -1, 1)) * 180) / Math.PI; E = along(S, upper, sh); }
    let fa = sh + el, W = along(E, lower, fa);
    if (W[1] > floor) { fa = (Math.acos(clamp((floor - E[1]) / lower, -1, 1)) * 180) / Math.PI; W = along(E, lower, fa); }
    return { S, E, W, fa };
  };
  const reachTo = (S, to) => { const [E, W] = solve(S, to, upper, lower, -1); return { S, E, W, fa: (Math.atan2(W[0] - E[0], W[1] - E[1]) * 180) / Math.PI }; };
  const planted = (S, h) => reachTo(S, [S[0] + h[0] * (upper + lower), -hand * 1.18 - h[1] * (upper + lower) + (P.air ? Math.min(0, P.dy || 0) : 0)]);
  /* A big belly shows in front of the near arm, which hangs a little behind it. */
  const clear = typeof pose === "string" && pose === "stand" ? Math.max(0, B.bd - 100) * 0.5 : 0;
  let An = P.quad ? planted(Sn, P.handN) : armOf(Sn, [P.armN[0] - clear, P.armN[1] + clear * 0.4]), Af = P.quad ? planted(Sf, P.handF) : armOf(Sf, P.armF);
  const slabLen = 150 * (0.55 + 0.45 * Math.min(1.2, tor / 196)), slabTh = 13;
  let lap = null;
  if (P.board === "lap" || P.onBoard) {
    /* Elbows low by the belly, forearms forward, and the board under the hands on the thighs. */
    const rest = Math.min(Ln.H[1], Ln.K[1]) - thick[0] - slabTh * 0.5;
    const onto = (S, sh) => { const E = along(S, upper, sh), fa = (Math.acos(clamp((rest - hand * 0.9 - E[1]) / lower, -1, 1)) * 180) / Math.PI; return { S, E, W: along(E, lower, fa), fa }; };
    if (P.onBoard) { An = onto(Sn, 6); Af = onto(Sf, 20); }
    if (P.board === "lap") lap = { c: [An.W[0] + slabLen * 0.06, Math.max(An.W[1] + hand * 0.9, rest)], deg: -4 };
  }
  if (P.both) {
    /* Both hands on one thing: draw the near hand in until the far arm reaches. */
    let to = An.W;
    const most = upper + lower - 1;
    for (let i = 0; i < 4; i++) { const g = add(to, P.both[0], P.both[1]), d = Math.hypot(g[0] - Sf[0], g[1] - Sf[1]); if (d > most) to = add(mix(Sf, g, most / d), -P.both[0], -P.both[1]); }
    An = reachTo(Sn, to);
    Af = reachTo(Sf, add(An.W, P.both[0], P.both[1]));
  }
  const armSegs = (A, k = 1) => [[A.S, B.ur * k, A.E, B.er * 0.92 * k], [A.E, B.er * 0.98 * k, A.W, B.wr * 0.94 * k]];
  /* Hair hangs no further than the ground. */
  const hair = (a, b, r0, r1, n, len, tone) => { const room = (-Math.max(a[1], b[1]) - Math.max(r0, r1)) / 1.1; if (room > 8) drape(ops, a, b, r0, r1, n, Math.min(len, room), tone); };

  /* ---- The far side. ---- */
  const fa = armSegs(Af, 0.9);
  ops.push({ d: limbD(fa), fill: "fur", tone: "far", part: "arm-far" });
  tufts(ops, Af.E, B.er * 0.85, Af.W, B.wr * 0.85, 1, [0.2, 0.5], 13 * tk); ops[ops.length - 1].tone = "far";
  if (K.hair) { hair(Af.S, Af.E, B.ur * 0.8, B.er * 0.8, 4, K.hair * 0.7, "far"); hair(Af.E, mix(Af.E, Af.W, 0.8), B.er * 0.8, B.wr * 0.8, 4, K.hair * 0.8, "far"); }
  fist(ops, Af.W, hand * 0.94, Af.fa, "far");
  const fl = legSegs(Lf, 0.92);
  ops.push({ d: legD(fl), fill: "fur", tone: "far", part: "leg-far" });
  sole(ops, Lf.F, B.foot * (0.92 + 0.08 * (K.long || 1)), Lf.tip, "far");
  dress("far", { B, arm: Af, leg: Lf, foot: B.foot * (0.92 + 0.08 * (K.long || 1)), thick });

  /* ---- The trunk: small hips, a deep chest, the back rising to the neck. ---- */
  const back = [at(-B.thigh * 0.1, -B.hw * 0.46), at(tor * 0.15, -B.hw * 0.54), at(tor * 0.38, -(B.ww * 0.34 + rise * 0.3)), at(tor * 0.64, -(cd * 0.55 + rise * 1.2)), at(tor * 0.9, -(cd * 0.56 + rise * 1.75)), at(tor + B.trap * 0.6 + 10, -(cd * 0.3 + rise * 1.0))];
  const crest = at(tor + B.trap * 0.85 + 16, cd * 0.08);
  const trunk = [
    at(-B.thigh * 0.36, -B.hw * 0.1), ...back, crest, at(tor + B.trap * 0.2 + 6, cd * 0.5),
    at(tor * 0.82, cd * 0.8), at(tor * 0.62, cd * 0.82), at(tor * 0.42, front * 0.88), at(tor * 0.22, front), at(tor * 0.05, front * 0.66), at(-B.thigh * 0.26, B.hw * 0.14),
  ];
  const spineLine = sample([...back, crest]);
  /* Fur breaks the edge along the back; a kind with long hair hangs it here. */
  if (K.hair) { hair(back[4], back[2], 8, 8, 4, K.hair * 0.9); hair(back[2], back[0], 8, 8, 3, K.hair * 0.7); }
  ops.push({ d: worn.length ? ground(blob(trunk, 0.9), 0) : blob(trunk, 0.9), fill: "fur", part: "trunk" });
  ops.push({ d: capsule(add(headC, -26 * hs, 16 * hs), 46 * hs, at(tor * 0.82, -cd * 0.04), cd * 0.48), fill: "fur", part: "nape" });
  if (tk) { for (const k of [0.3, 0.44, 0.6, 0.74, 0.88]) { const i = Math.round(k * (spineLine.length - 2)); tufts(ops, spineLine[i + 1], -3, spineLine[Math.max(0, i - 2)], -3, 1, [0.5], 11 * tk); } }
  ops.push({ d: blob([at(tor * 0.42, front * 0.88), at(tor * 0.22, front), at(tor * 0.05, front * 0.66), at(-B.thigh * 0.2, B.hw * 0.14), at(tor * 0.1, front * 0.44), at(tor * 0.26, front * 0.7)]), fill: "shade", clip: "trunk", part: "plane", min: 64 });
  if (worn.length) ops[ops.length - 1].d = ground(ops[ops.length - 1].d, 0);
  const silver = own.saddle && K0.saddle;
  if (silver) saddle(ops, spineLine, cd * (own.saddle === "broad" ? 0.86 : 0.62));
  /* The chest: one line under it. */
  ops.push({ d: curve([at(tor * 0.54, cd * 0.82), at(tor * 0.46, cd * 0.48), at(tor * 0.51, cd * 0.12)]), stroke: "paper", w: 4, clip: "trunk", min: 44, part: "chest" });
  if (K.pouch) ops.push({ d: curve([add(headC, -44 * hs, 70 * hs), add(headC, -8 * hs, 100 * hs), add(headC, 40 * hs, 76 * hs)]), stroke: "paper", w: 4, clip: "trunk", min: 44, part: "pouch" });
  const T = { B, at, hip, tor, cd, belly: front, headC, trunk, hs, rise, thick, legs: [Ln, Lf], gait: typeof pose === "string" && /^(walk|run|knuckle)$/.test(pose) };
  dress("trunk", T);

  /* A board slung along the back, its strap over the shoulder. */
  if (P.board === "back") {
    /* Over a top, the board lies on the cloth, not in it. */
    const proud = Math.max(0, ...worn.map((w) => WEAR_SIDE[w.id].g || 0));
    const top = backBoard(ops, proud ? normals(spineLine).map((q) => off(q, proud + 4)) : spineLine, slabLen, proud ? 7 : 0);
    if (top) ops.push({ d: curve([top, at(tor * 0.96, -cd * 0.14), at(tor * 0.74, cd * 0.4), at(tor * 0.42, front * 0.82)]), stroke: "paper", w: 6, clip: "trunk", part: "strap" });
  }
  ops.push({ slot: "trunk" });

  /* ---- The near leg, over the trunk and the far leg. ---- */
  const nl = legSegs(Ln);
  ops.push({ d: legD(nl), fill: "fur", part: "leg-near" });
  tufts(ops, Ln.H, thick[0], Ln.K, thick[1], 1, [0.5, 0.82], 11 * tk);
  if (silver && own.saddle === "broad") {
    /* The broad saddle runs on over the top of the thigh. */
    const dx = Ln.K[0] - Ln.H[0], dy = Ln.K[1] - Ln.H[1], d = Math.hypot(dx, dy) || 1, q = (t, k) => { const c = mix(Ln.H, Ln.K, t), r = thick[0] + (thick[1] - thick[0]) * t; return pt([c[0] - (dy / d) * r * k, c[1] + (dx / d) * r * k]); };
    ops.push({ d: `M${q(0, 0.92)}L${q(0.3, 0.92)}L${q(0.66, 0.9)}L${q(0.5, 0.45)}L${q(0.6, 0.2)}L${q(0.3, 0.14)}L${q(0.34, -0.14)}L${q(0, -0.1)}Z`, fill: "silver", min: 40, part: "saddle" });
  }
  over(ops, nl, (p) => fl.some((s) => inCapsule(p, s, 2)) || (inPoly(p, trunk) && p[1] > hip[1] - B.thigh * 1.1), 3.8, 0.16);
  sole(ops, Ln.F, B.foot * (0.96 + 0.08 * (K.long || 1)), Ln.tip);
  dress("leg", { B, leg: Ln, foot: B.foot * (0.96 + 0.08 * (K.long || 1)), thick }, T);
  if (lap) slab(ops, lap.c, lap.deg, slabLen, slabTh, -1);

  /* A club, held where the two hands meet. */
  if (P.club !== undefined) {
    const held = mix(An.W, Af.W, 0.5), reach = along(held, leg * 0.6 + 60, P.club), end = [reach[0], Math.min(reach[1], -16)], tip = along(end, 26, P.club + 90), toe = [tip[0], Math.min(tip[1], -14)];
    ops.push({ d: `M${pt(along(held, -16, P.club))}L${pt(end)}`, stroke: "fur", w: 9, part: "club" });
    ops.push({ d: capsule(end, 9, toe, 12), fill: "fur", part: "club" });
  }

  /* ---- The near arm, over all. ---- */
  const na = armSegs(An);
  const below = [...nl, ...fl, ...fa];
  ops.push({ d: limbD(na), fill: "fur", part: "arm-near" });
  tufts(ops, An.S, B.ur, An.E, B.er * 0.92, 1, [0.55, 0.86], 13 * tk);
  tufts(ops, An.E, B.er * 0.98, An.W, B.wr * 0.94, 1, [0.14, 0.38, 0.62], 17 * tk);
  if (K.hair) { hair(mix(An.S, An.E, 0.3), An.E, B.ur, B.er, 4, K.hair * 0.8); hair(An.E, mix(An.E, An.W, 0.8), B.er, B.wr, 5, K.hair); }
  over(ops, na, (p) => inPoly(p, trunk) || below.some((s) => inCapsule(p, s, 2)), 3.8, 0.3);
  dress("arm", { ...An, far: Af }, T);
  if (P.board === "hand") {
    const c = [An.W[0] + hand * 0.4, Math.min(An.W[1] + hand * 0.6, -slabTh - 4)];
    slab(ops, c, -14, slabLen, slabTh, -1);
  }
  fist(ops, An.W, hand, An.fa);
  dress("over", T, { arms: [An, Af], legs: [Ln, Lf] });

  /* The box: every shape, and room round the head for what is worn on it. */
  const e = [headC[0] - 130 * hs, headC[1] - 140 * hs, headC[0] + 130 * hs, 0];
  for (const p of ops) if (p.d) extent(p.d, e);
  const box = [Math.floor(e[0] - 8), Math.floor(e[1] - 8), 0, 0];
  box[2] = Math.ceil(e[2] + 8) - box[0]; box[3] = Math.ceil(e[3] + 8) - box[1];
  return {
    ops, head: { x: headC[0], y: headC[1], s: hs, rot: (P.head || 0) + (G.tilt || 0) },
    slots: { head: headC, shoulder: at(tor + B.trap * 0.3, -cd * 0.5), hip: at(tor * 0.2, -B.hw * 0.42), strap: at(tor * 0.68, cd * 0.4) },
    box, points: { head: headC, hand: An.W, hands: [An.W, Af.W], feet: [0, 0], hip }, fur: K.fur || null,
  };
}

/* One box for every pose of a build and kind, so an animation does not jump. */
export function sideBox(build = "oak", o = {}) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const name of Object.keys(SIDE_POSES)) for (let i = 0; i <= 40; i++) for (const lean of name === "pull" ? [0, 5, 10, 15, 20, 25, 30, 35, 40] : [0]) {
    const [x, y, w, h] = side(build, name, { ...o, t: i / 40, lean }).box;
    a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x + w); d = Math.max(d, y + h);
  }
  return [a - 10, b - 10, c - a + 20, d - b + 20];
}
