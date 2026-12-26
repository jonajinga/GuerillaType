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
import { BUILDS, KINDS, ofKind, shaped, rad, f, pt, mix, capsule, blob, curve, tufts, drape, grounds, LINE, DRESSER, PACKS, strap, outfit } from "./rig.mjs";
import { extent as reachOf } from "../../lib/og/body.js";

const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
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
export const add = (p, x, y) => [p[0] + x, p[1] + y];
export const turn = (x, y, deg) => [x * Math.cos(rad(deg)) - y * Math.sin(rad(deg)), x * Math.sin(rad(deg)) + y * Math.cos(rad(deg))];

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
  ops.push({ d: blob([q(-0.72, 2), q(-0.6, -13), q(0.15, -15), q(0.95, -4), q(1.62, 5), q(1.68, 13.5), q(1.2, 16.2), q(0, 16), q(-0.62, 15)], 0.85), fill: "fur", tone, part: "foot" });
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
function backBoard(ops, line, len) {
  const all = lengthOf(line), mid = all * 0.56, s = normals(stretch(line, mid - len / 2, mid + len / 2));
  if (s.length < 3) return null;
  const inner = s.map((q) => off(q, 3)), outer = s.map((q) => off(q, 15)), n = s.length;
  let bumps = "";
  for (let i = 0; i < 5; i++) { const a = Math.round(((i + 0.2) / 5) * (n - 1)), b = Math.round(((i + 0.75) / 5) * (n - 1)); bumps += `M${pt(off(s[a], 15))}L${pt(off(s[a], 20))}L${pt(off(s[b], 20))}L${pt(off(s[b], 15))}Z`; }
  ops.push({ d: bumps, fill: "key", stroke: "paper", w: 1.4, part: "keys", min: 40 });
  ops.push({ d: `M${inner.map(pt).join("L")}Q${pt(off(s[n - 1], 16))} ${pt(outer[n - 1])}L${outer.slice().reverse().map(pt).join("L")}Q${pt(off(s[0], 2))} ${pt(inner[0])}Z`, fill: "board", stroke: "edge", w: 3, part: "board" });
  return off(s[n - 1], 8);
}
/* The strap's leather: its own colour, apart from the board's paper and
   every cloth. */
const STRAP = "#8a5f38";
/* Over a top, the board slung on the back is one slim slab lying on the cloth
   along the back's own line, its keys small marks on it (they show from 120 px),
   hung from a strap that crosses the chest over the cloth. Nothing stands off
   its edge: teeth there read as spikes of fur. g is how far the cloth stands
   off the body. */
function slung(ops, T, g) {
  const { at, trunk, tor, cd } = T, o = at(0, 0), up = [at(1, 0)[0] - o[0], at(1, 0)[1] - o[1]], fw = [at(0, 1)[0] - o[0], at(0, 1)[1] - o[1]];
  const uv = (p) => [(p[0] - o[0]) * up[0] + (p[1] - o[1]) * up[1], (p[0] - o[0]) * fw[0] + (p[1] - o[1]) * fw[1]];
  const back = trunk.slice(1, 7).map(uv), fore = trunk.slice(9, 15).map(uv).reverse();
  /* The cloth's back fills half of each hollow, as a coat's outline does. */
  const hung = back.map((q, i) => { if (!i || i === back.length - 1) return q; const a = back[i - 1], b = back[i + 1], m = a[1] + ((b[1] - a[1]) * (q[0] - a[0])) / (b[0] - a[0] || 1); return q[1] > m ? [q[0], q[1] + (m - q[1]) * 0.75] : q; });
  const s = normals(sample(hung.map(([u, v]) => at(u, v - g))).filter((p) => { const u = uv(p)[0]; return u >= tor * 0.12 && u <= tor * 0.74; })), n = s.length;
  if (n < 4) return;
  const lay = (i, v) => off(s[i], v), way = (i, j) => { const d = Math.hypot(s[j].p[0] - s[i].p[0], s[j].p[1] - s[i].p[1]) || 1; return [((s[j].p[0] - s[i].p[0]) / d) * 11, ((s[j].p[1] - s[i].p[1]) / d) * 11]; };
  const beyond = (p, w) => pt([p[0] + w[0], p[1] + w[1]]), top = way(n - 2, n - 1), low = way(1, 0), OUT = 4, IN = -12;
  const slabD = `M${s.map((q, i) => pt(lay(i, OUT))).join("L")}C${beyond(lay(n - 1, OUT), top)} ${beyond(lay(n - 1, IN), top)} ${pt(lay(n - 1, IN))}L${s.map((q, i) => pt(lay(n - 1 - i, IN))).join("L")}C${beyond(lay(0, IN), low)} ${beyond(lay(0, OUT), low)} ${pt(lay(0, OUT))}Z`;
  const fv = (u) => { if (u <= fore[0][0]) return fore[0][1]; for (let i = 1; i < fore.length; i++) if (u <= fore[i][0]) return fore[i - 1][1] + ((fore[i][1] - fore[i - 1][1]) * (u - fore[i - 1][0])) / (fore[i][0] - fore[i - 1][0] || 1); return fore[fore.length - 1][1]; };
  const strap = curve([lay(n - 2, -5), at(tor * 0.95, -cd * 0.2), at(tor * 0.74, cd * 0.34), at(tor * 0.46, fv(tor * 0.46) + g - 7), at(tor * 0.24, cd * 0.16), lay(1, -5)]);
  ops.push({ d: strap, stroke: LINE, w: 14, part: "strap" }, { d: strap, stroke: STRAP, w: 7, part: "strap" });
  ops.push({ d: ground(slabD, 5), fill: "board", stroke: LINE, w: 5, part: "board" });
  const mark = (k) => Math.round(k * (n - 1));
  ops.push({ d: [0, 1, 2, 3, 4].map((i) => `M${pt(lay(mark((i + 0.3) / 5), -4))}L${pt(lay(mark((i + 0.66) / 5), -4))}`).join(""), stroke: "key", w: 4.5, cap: "butt", part: "keys", min: 120 });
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
   A garment for this view is an entry of WEAR_SIDE, which the family files
   of wear/ add to (wear/shared.mjs tells what each hook and property does).
   What side() needs of a garment's drawing stays here. */
/* Nothing worn goes under the ground: a path's points stop half a line above
   it. Only for paths of M, L, C, Q, and short relative steps. */
export const ground = (d, w) => d.replace(/([MLCQ])([^MLCQAahvZ]+)/g, (m, c, rest) => c + rest.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (q, x, y) => `${x},${f(Math.min(+y, -w / 2))}`));
/* The hull of two circles as capsule() draws it, in straight steps, so that
   ground() can flatten it; wound the same way. */
export function cap(a, ra, b, rb) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), round_ = (c, r, from, to) => Array.from({ length: 19 }, (_, i) => { const t = from + ((to - from) * i) / 18; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; });
  if (d <= Math.abs(ra - rb) + 0.01) return `M${(ra >= rb ? round_(a, ra, 0, Math.PI * 2) : round_(b, rb, 0, Math.PI * 2)).map(pt).join("L")}Z`;
  const th = Math.atan2(dy, dx), ph = Math.acos((ra - rb) / d);
  return `M${[...round_(a, ra, th + ph, th + Math.PI * 2 - ph), ...round_(b, rb, th - ph, th + ph)].map(pt).join("L")}Z`;
}
export const WEAR_SIDE = {};

/* How far down a path reaches: y = 0 is the ground, and down is more. */
const lowest = (d) => reachOf([{ d }])[3];
/* A lock of fur that would pass under the ground is left out. */
const locks = (ops, a, ra, b, rb, side_, list, ...rest) => tufts(ops, a, ra, b, rb, side_, list.filter((t) => { const one = []; tufts(one, a, ra, b, rb, side_, [t], ...rest); return lowest(one[0].d) <= 0; }), ...rest);
/* The least room between a hanging belly and the ground. */
const GAP = 13;

export function side(build = "oak", pose = "stand", o = {}) {
  const K0 = KINDS[o.kind] || KINDS.gorilla, own = o.own || {}, K = K0.hair ? { ...K0, hair: K0.hair * ({ short: 0.55, long: 1, longest: 1.45 }[own.hair] || 1) } : K0;
  const raw = typeof build === "string" ? BUILDS[build] || BUILDS.oak : build, plain = ofKind(raw, K), B = shaped(plain, o.shape), G = B.g || {};
  const P = typeof pose === "string" ? (SIDE_POSES[pose] || SIDE_POSES.stand)(o.t || 0, o) : pose;
  /* What is carried on the back or at the hip (from live.mjs) lies over the
     clothing, unless a poncho covers it. */
  const carried = o.back || [], onTop = carried.length > 0 && !DRESSER.draped?.(o.wear || []), packed = onTop && carried.some((id) => PACKS[id]);
  const ops = [], wear = DRESSER.dress ? DRESSER.dress(o.wear || []) : o.wear || [], tk = (K.tuft ?? 1) * ({ short: 0.35, shaggy: 1.7 }[own.shag] || 1), hs = B.hs || 1;
  const worn = wear.map((w) => (typeof w === "string" ? { id: w } : w)).filter((w) => WEAR_SIDE[w.id]).sort((a, b) => WEAR_SIDE[a.id].z - WEAR_SIDE[b.id].z);
  const told = outfit(wear);
  const dress = (hook, ...args) => { for (const w of worn) { const def = WEAR_SIDE[w.id]; if (def[hook]) def[hook](ops, ...args, Object.assign(grounds({ ...def.colors, ...w }), told)); } };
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
    /* A belly too deep for that slope: the back comes up and the hips come
       down, the shoulders staying on the arms, until it clears the ground. */
    const hangsTo = (l) => { const h = clamp(tall - span * Math.cos(rad(l)), B.thigh, most); return Math.max(...[[0.42, 0.88], [0.22, 1], [0.05, 0.66]].map(([u, v]) => -h - Math.cos(rad(l)) * tor * u + Math.sin(rad(l)) * front * v)); };
    let slope = lean;
    /* Long arms on short legs: the legs cannot raise the hips far enough, so
       the back comes up, and the arms stand straighter under the shoulders. */
    while (slope > 30 && tall - span * Math.cos(rad(slope)) > most + (K.hang ? 95 : 6)) slope -= 2;
    while (slope > (K.hang ? 24 : 34) && hangsTo(slope) > -GAP && tall - span * Math.cos(rad(slope - 2)) >= B.thigh * 1.25 && hangsTo(slope - 2) < hangsTo(slope)) slope -= 2;
    hipH = clamp(tall - span * Math.cos(rad(slope)), B.thigh, most); sp = slope + (P.spine || 0);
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
    if (gap < most) hip[1] = Math.max(hip[1], Math.min(-ankle - Math.sqrt(most * most - gap * gap), -B.thigh * 1.02));
  }
  const up = [Math.sin(rad(sp)), -Math.cos(rad(sp))], fw = [Math.cos(rad(sp)), Math.sin(rad(sp))];
  const at = (u, v) => [hip[0] + up[0] * u + fw[0] * v, hip[1] + up[1] * u + fw[1] * v];
  const Sn = at(tor * 0.83, cd * 0.04), Sf = at(tor * 0.86, cd * 0.5);
  /* The head is carried in front of the shoulders; on all fours it is held up. */
  const low = (G.headUp ?? 30) - 30;
  const hv = P.quad ? turn(cd * 0.78 + 20 + (G.headX || 0) * 0.5, -low * 0.5 - 2, sp - 58) : turn(cd * 0.74 + (G.headX || 0) + (G.fwd || 0) * 0.5, -low * 0.7 - 20, (sp - 23) * 0.55);
  const headC = add(at(tor, 0), hv[0], hv[1]);

  const thick = [B.thigh * 0.98, B.thigh * 0.68, B.shin * 0.64];
  /* Legs. A planted foot's knee is solved; otherwise the angles are used. */
  const legOf = (H, foot, ang) => {
    if (!foot) { const K_ = along(H, bone, ang[0]); return { H, K: K_, F: along(K_, bone, ang[0] + ang[1]), tip: 0 }; }
    const to = [foot[0], -ankle - foot[1] + (P.air ? Math.min(0, P.dy || 0) : 0)];
    const [knee, F] = solve(H, to, bone, bone, 1);
    /* A knee never goes into the ground: it rests on it, as in a half kneel. */
    knee[1] = Math.min(knee[1], -thick[1] - 1.2);
    return { H, K: knee, F, tip: clamp(-F[1] - ankle, 0, 40) * 0.8 };
  };
  const Ln = legOf(add(hip, -4, 0), footN, P.legN), Lf = legOf(add(hip, 16, -3), footF, P.legF);
  const legSegs = (L, k = 1) => [[L.H, thick[0] * k, L.K, thick[1] * k], [L.K, thick[1] * k, [L.F[0], Math.min(L.F[1], -thick[2] * k - 1.2)], thick[2] * k]];
  const limbD = (segs) => segs.map((s) => capsule(...s)).join("");
  /* A dressed figure's legs stop at the ground: a knee rests on it. */
  const legD = (segs) => (worn.length ? ground(segs.map((s) => cap(...s)).join(""), 0) : limbD(segs));

  /* Arms, by their angles or their hands' places. An elbow, a wrist, and a
     hand rest on the ground and never pass into it. */
  const floor = Math.min(-hand * 0.95, -B.wr * 0.94 - 1.2), elbows = -B.er * 0.98 - 1.2;
  const sunk = (A, r) => { const one = []; fist(one, A.W, r, A.fa); return lowest(one[0].d); };
  const reachTo = (S, to) => { const [E, W] = solve(S, to, upper, lower, -1); return { S, E, W, fa: (Math.atan2(W[0] - E[0], W[1] - E[1]) * 180) / Math.PI }; };
  /* A solved arm that would dig in: the elbow rests on the ground, and a
     wrist or a hand is lifted onto it, the elbow bending to suit. */
  const grounded = (A, r) => {
    const S = A.S;
    if (A.E[1] > elbows) {
      const E = along(S, upper, (Math.sign(A.E[0] - S[0]) || 1) * ((Math.acos(clamp((elbows - S[1]) / upper, -1, 1)) * 180) / Math.PI));
      const fa = (Math.atan2(A.W[0] - E[0], A.W[1] - E[1]) * 180) / Math.PI;
      A = { S, E, W: along(E, lower, fa), fa };
    }
    for (let i = 0; i < 8; i++) {
      const over_ = Math.max(A.W[1] - floor, sunk(A, r) + 0.5);
      if (over_ <= 0.05) break;
      /* The same hand, higher, with the elbow on the side it was already. */
      const to = [A.W[0], A.W[1] - over_ - 0.3], near = (E) => Math.hypot(E[0] - A.E[0], E[1] - A.E[1]) + (E[1] > elbows ? 1e4 : 0);
      const [E, W] = [-1, 1].map((bend) => solve(S, to, upper, lower, bend)).sort((a, b) => near(a[0]) - near(b[0]))[0];
      A = { S, E, W, fa: (Math.atan2(W[0] - E[0], W[1] - E[1]) * 180) / Math.PI };
    }
    return A;
  };
  const armOf = (S, [sh, el], r = hand) => {
    let E = along(S, upper, sh);
    if (E[1] > Math.min(-hand * 0.95 - 6, elbows)) { sh = (Math.acos(clamp((Math.min(-hand * 0.95 - 6, elbows) - S[1]) / upper, -1, 1)) * 180) / Math.PI; E = along(S, upper, sh); }
    let fa = sh + el, W = along(E, lower, fa);
    if (W[1] > -hand * 0.95) { fa = (Math.acos(clamp((-hand * 0.95 - E[1]) / lower, -1, 1)) * 180) / Math.PI; W = along(E, lower, fa); }
    return grounded({ S, E, W, fa }, r);
  };
  const planted = (S, h, r = hand) => {
    const to = [S[0] + h[0] * (upper + lower), Math.min(-hand * 1.18, floor) - h[1] * (upper + lower) + (P.air ? Math.min(0, P.dy || 0) : 0)];
    /* An elbow that would dig in: the hand goes farther ahead, so the arm
       straightens. A hand that would: it is set a little higher. */
    let A = reachTo(S, to);
    for (let i = 0; i < 60; i++) {
      const low = sunk(A, r);
      if (low > 0) to[1] -= low + 0.5;
      else if (A.E[1] > elbows && Math.hypot(to[0] - S[0], to[1] - S[1]) < upper + lower) to[0] += 6;
      else break;
      A = reachTo(S, to);
    }
    return A;
  };
  /* A big belly shows in front of the near arm, which hangs a little behind it. */
  const clear = typeof pose === "string" && pose === "stand" ? Math.max(0, B.bd - 100) * 0.5 : 0;
  let An = P.quad ? planted(Sn, P.handN) : armOf(Sn, [P.armN[0] - clear, P.armN[1] + clear * 0.4]), Af = P.quad ? planted(Sf, P.handF, hand * 0.94) : armOf(Sf, P.armF, hand * 0.94);
  const slabLen = 150 * (0.55 + 0.45 * Math.min(1.2, tor / 196)), slabTh = 13;
  let lap = null;
  if (P.board === "lap" || P.onBoard) {
    /* Elbows low by the belly, forearms forward, and the board under the hands on the thighs. */
    const rest = Math.min(Ln.H[1], Ln.K[1]) - thick[0] - slabTh * 0.5;
    const onto = (S, a) => { const sh = along(S, upper, a)[1] > elbows ? (Math.acos(clamp((elbows - S[1]) / upper, -1, 1)) * 180) / Math.PI : a; const E = along(S, upper, sh), fa = (Math.acos(clamp((Math.min(rest - hand * 0.9, floor, -hand * 1.25) - E[1]) / lower, -1, 1)) * 180) / Math.PI; return { S, E, W: along(E, lower, fa), fa }; };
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
    /* Neither elbow nor hand into the ground. */
    An = grounded(An, hand);
    Af = grounded(reachTo(Sf, add(An.W, P.both[0], P.both[1])), hand * 0.94);
  }
  const armSegs = (A, k = 1) => [[A.S, B.ur * k, A.E, B.er * 0.92 * k], [A.E, B.er * 0.98 * k, A.W, B.wr * 0.94 * k]];
  /* Hair hangs no further than the ground. */
  const hair = (a, b, r0, r1, n, len, tone) => { const room = (-Math.max(a[1], b[1]) - Math.max(r0, r1)) / 1.1; if (room <= 8) return;
    /* Locks that would still pass under are grown shorter. */
    for (let L = Math.min(len, room); L > 0; L -= 4) { const one = []; drape(one, a, b, r0, r1, n, L, tone); if (lowest(one[0].d) <= 0) { ops.push(one[0]); return; } }
  };

  /* ---- The far side. ---- */
  const fa = armSegs(Af, 0.9);
  ops.push({ d: limbD(fa), fill: "fur", tone: "far", part: "arm-far" });
  locks(ops, Af.E, B.er * 0.85, Af.W, B.wr * 0.85, 1, [0.2, 0.5], 13 * tk); ops[ops.length - 1].tone = "far";
  if (K.hair) { hair(Af.S, Af.E, B.ur * 0.8, B.er * 0.8, 4, K.hair * 0.7, "far"); hair(Af.E, mix(Af.E, Af.W, 0.8), B.er * 0.8, B.wr * 0.8, 4, K.hair * 0.8, "far"); }
  fist(ops, Af.W, hand * 0.94, Af.fa, "far");
  const fl = legSegs(Lf, 0.92);
  ops.push({ d: legD(fl), fill: "fur", tone: "far", part: "leg-far" });
  sole(ops, Lf.F, B.foot * (0.92 + 0.08 * (K.long || 1)), Lf.tip, "far");
  dress("far", { B, arm: Af, leg: Lf, foot: B.foot * (0.92 + 0.08 * (K.long || 1)), thick });

  /* ---- The trunk: small hips, a deep chest, the back rising to the neck. ---- */
  const back = [at(-B.thigh * 0.1, -B.hw * 0.46), at(tor * 0.15, -B.hw * 0.54), at(tor * 0.38, -(B.ww * 0.34 + rise * 0.3)), at(tor * 0.64, -(cd * 0.55 + rise * 1.2)), at(tor * 0.9, -(cd * 0.56 + rise * 1.75)), at(tor + B.trap * 0.6 + 10, -(cd * 0.3 + rise * 1.0))];
  const crest = at(tor + B.trap * 0.85 + 16, cd * 0.08);
  /* A belly that would reach the ground is drawn up to clear it. */
  const soft = (u, v) => { const y = at(u, v)[1]; return at(u, y > -GAP && fw[1] > 0.15 ? v - (y + GAP) / fw[1] : v); };
  const trunk = [
    at(-B.thigh * 0.36, -B.hw * 0.1), ...back, crest, at(tor + B.trap * 0.2 + 6, cd * 0.5),
    at(tor * 0.82, cd * 0.8), soft(tor * 0.62, cd * 0.82), soft(tor * 0.42, front * 0.88), soft(tor * 0.22, front), soft(tor * 0.05, front * 0.66), soft(-B.thigh * 0.26, B.hw * 0.14),
  ];
  const spineLine = sample([...back, crest]);
  /* Fur breaks the edge along the back; a kind with long hair hangs it here. */
  if (K.hair) { hair(back[4], back[2], 8, 8, 4, K.hair * 0.9); hair(back[2], back[0], 8, 8, 3, K.hair * 0.7); }
  ops.push({ d: worn.length ? ground(blob(trunk, 0.9), 0) : blob(trunk, 0.9), fill: "fur", part: "trunk" });
  ops.push({ d: capsule(add(headC, -26 * hs, 16 * hs), 46 * hs, at(tor * 0.82, -cd * 0.04), cd * 0.48), fill: "fur", part: "nape" });
  if (tk) { for (const k of [0.3, 0.44, 0.6, 0.74, 0.88]) { const i = Math.round(k * (spineLine.length - 2)); tufts(ops, spineLine[i + 1], -3, spineLine[Math.max(0, i - 2)], -3, 1, [0.5], 11 * tk); } }
  ops.push({ d: blob([soft(tor * 0.42, front * 0.88), soft(tor * 0.22, front), soft(tor * 0.05, front * 0.66), soft(-B.thigh * 0.2, B.hw * 0.14), soft(tor * 0.1, front * 0.44), soft(tor * 0.26, front * 0.7)]), fill: "shade", clip: "trunk", part: "plane", min: 64 });
  if (worn.length) ops[ops.length - 1].d = ground(ops[ops.length - 1].d, 0);
  const silver = own.saddle && K0.saddle;
  if (silver) saddle(ops, spineLine, cd * (own.saddle === "broad" ? 0.86 : 0.62));
  /* The chest: one line under it. */
  ops.push({ d: curve([at(tor * 0.54, cd * 0.82), at(tor * 0.46, cd * 0.48), at(tor * 0.51, cd * 0.12)]), stroke: "paper", w: 4, clip: "trunk", min: 44, part: "chest" });
  if (K.pouch) ops.push({ d: curve([add(headC, -44 * hs, 70 * hs), add(headC, -8 * hs, 100 * hs), add(headC, 40 * hs, 76 * hs)]), stroke: "paper", w: 4, clip: "trunk", min: 44, part: "pouch" });
  const T = { B, at, hip, tor, cd, belly: Math.min(front, fw[1] > 0.15 ? Math.max(0, -GAP - at(tor * 0.22, 0)[1]) / fw[1] : front), headC, trunk, hs, rise, thick, legs: [Ln, Lf], gait: typeof pose === "string" && /^(walk|run|knuckle)$/.test(pose) };
  dress("trunk", T);

  /* How far the cloth stands off the back. */
  const proud = Math.max(0, ...worn.map((w) => WEAR_SIDE[w.id].g || 0));
  /* A board slung along the back, its strap over the shoulder. Where a pack
     is worn, the board is lashed to the pack's outer face. */
  const unslung = ops.length;
  if (P.board === "back") {
    /* Over a top, the board lies on the cloth: see slung(). */
    const off_ = proud + (packed ? 50 * hs : 0);
    if (off_) slung(ops, T, off_);
    const top = off_ ? null : backBoard(ops, spineLine, slabLen);
    if (top) ops.push({ d: curve([top, at(tor * 0.96, -cd * 0.14), at(tor * 0.74, cd * 0.4), soft(tor * 0.42, front * 0.82)]), stroke: "paper", w: 6, clip: "trunk", part: "strap" });
  }
  const slungOps = ops.slice(unslung);
  if (!onTop) ops.push({ slot: "trunk" });
  /* A pack's place: against the upper back, turned as the back leans. */
  let pack = null;
  if (packed) {
    const s = normals(spineLine), up_ = (p) => (p[0] - hip[0]) * up[0] + (p[1] - hip[1]) * up[1];
    const q = s.reduce((a, b) => (Math.abs(up_(b.p) - tor * 0.66) < Math.abs(up_(a.p) - tor * 0.66) ? b : a)), c = off(q, proud + 11 * hs), n = off(q, 1);
    pack = { x: c[0], y: c[1], rot: (Math.atan2(q.p[1] - n[1], q.p[0] - n[0]) * 180) / Math.PI };
  }

  /* ---- The near leg, over the trunk and the far leg. ---- */
  const nl = legSegs(Ln);
  ops.push({ d: legD(nl), fill: "fur", part: "leg-near" });
  locks(ops, Ln.H, thick[0], Ln.K, thick[1], 1, [0.5, 0.82], 11 * tk);
  if (silver && own.saddle === "broad") {
    /* The broad saddle runs on over the top of the thigh. */
    const dx = Ln.K[0] - Ln.H[0], dy = Ln.K[1] - Ln.H[1], d = Math.hypot(dx, dy) || 1, q = (t, k) => { const c = mix(Ln.H, Ln.K, t), r = thick[0] + (thick[1] - thick[0]) * t; return pt([c[0] - (dy / d) * r * k, c[1] + (dx / d) * r * k]); };
    ops.push({ d: `M${q(0, 0.92)}L${q(0.3, 0.92)}L${q(0.66, 0.9)}L${q(0.5, 0.45)}L${q(0.6, 0.2)}L${q(0.3, 0.14)}L${q(0.34, -0.14)}L${q(0, -0.1)}Z`, fill: "silver", min: 40, part: "saddle" });
  }
  over(ops, nl, (p) => fl.some((s) => inCapsule(p, s, 2)) || (inPoly(p, trunk) && p[1] > hip[1] - B.thigh * 1.1), 3.8, 0.16);
  sole(ops, Ln.F, B.foot * (0.96 + 0.08 * (K.long || 1)), Ln.tip);
  dress("leg", { B, leg: Ln, foot: B.foot * (0.96 + 0.08 * (K.long || 1)), thick }, T);
  if (lap) slab(ops, lap.c, lap.deg, slabLen, slabTh, -1);
  if (onTop) {
    for (let i = ops.length - 1; i >= 0; i--) if (slungOps.includes(ops[i])) ops.splice(i, 1);
    for (const id of carried) { const S_ = PACKS[id]; if (!S_) continue;
      const rear = at(tor * 0.93, -cd * 0.5 - rise * 1.5 - proud), chest = at(tor * 0.86, cd * 0.62 + proud);
      strap(ops, rear, at(tor * 1.12, cd * 0.12), chest, S_.color, false);
      if (S_.two) { strap(ops, chest, at(tor * 0.6, cd * 0.66 + proud), at(tor * 0.54, cd * 0.12), S_.color, false); }
      else strap(ops, chest, at(tor * 0.5, cd * 0.72 + proud), at(tor * 0.12, front * 0.55), S_.color, false); }
    ops.push({ slot: "trunk" }, ...slungOps);
  }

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
  locks(ops, An.S, B.ur, An.E, B.er * 0.92, 1, [0.55, 0.86], 13 * tk);
  locks(ops, An.E, B.er * 0.98, An.W, B.wr * 0.94, 1, [0.14, 0.38, 0.62], 17 * tk);
  if (K.hair) { hair(mix(An.S, An.E, 0.3), An.E, B.ur, B.er, 4, K.hair * 0.8); hair(An.E, mix(An.E, An.W, 0.8), B.er, B.wr, 5, K.hair); }
  over(ops, na, (p) => inPoly(p, trunk) || below.some((s) => inCapsule(p, s, 2)), 3.8, 0.3);
  dress("arm", { ...An, far: Af }, T);
  if (P.board === "hand") {
    const c = [An.W[0] + hand * 0.4, Math.min(An.W[1] + hand * 0.6, -slabTh - 4, -slabLen * 0.121 - slabTh * 0.5 - 1.5)];
    slab(ops, c, -14, slabLen, slabTh, -1);
  }
  fist(ops, An.W, hand, An.fa);
  dress("over", T, { arms: [An, Af], legs: [Ln, Lf] });

  /* The box: every shape, and room round the head for what is worn on it. */
  const e = [headC[0] - 130 * hs, headC[1] - 140 * hs, headC[0] + 130 * hs, 0];
  for (const p of ops) if (p.d) extent(p.d, e);
  if (pack) for (const id of carried) if (PACKS[id]) { const far = PACKS[id].reach * hs, tip = [pack.x + Math.sin(rad(pack.rot)) * far, pack.y - Math.cos(rad(pack.rot)) * far];
    for (const [x, y] of [[pack.x, pack.y], tip]) { e[0] = Math.min(e[0], x - 56 * hs); e[1] = Math.min(e[1], y - 30 * hs); e[2] = Math.max(e[2], x + 30 * hs); }
    /* The map tube hangs well below its place, which a leaning back swings out behind. */
    if (id === "back-maptube") e[0] = Math.min(e[0], pack.x - (Math.sin(rad(pack.rot)) * 130 + 40) * hs);
    e[1] = Math.min(e[1], pack.y - 92 * hs); }
  if (onTop && carried.includes("back-gloves")) e[0] = Math.min(e[0], at(tor * 0.2, -B.hw * 0.42)[0] - 62 * hs);
  const box = [Math.floor(e[0] - 8), Math.floor(e[1] - 8), 0, 0];
  box[2] = Math.ceil(e[2] + 8) - box[0]; box[3] = Math.ceil(e[3] + 8) - box[1];
  return {
    ops, head: { x: headC[0], y: headC[1], s: hs, rot: (P.head || 0) + (G.tilt || 0) },
    slots: { head: headC, shoulder: at(tor + B.trap * 0.3, -cd * 0.5), hip: at(tor * 0.2, -B.hw * 0.42), strap: at(tor * 0.68, cd * 0.4), pack, hipRot: onTop ? Math.max(0, sp - 30) : 0 },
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
