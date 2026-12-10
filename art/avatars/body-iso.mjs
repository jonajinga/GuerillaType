/* The gorilla in the room's own view (plans/world.md, phase 2): the avatar's body built in three dimensions and seen in the
   quarters' isometric projection (src/assets/js/quarters/iso/art/kit.js, P), so it stands in the room as the room's things
   do, in the four headings it walks on the screen.

   It keeps the mark's language (art/STANDARD.md, section 3): ink and paper only, no shading, bold rounded slabs, each limb
   parted from what is behind it by a slit of paper, the G board on the flank, the face in paper with the features in ink, and
   the bandana in the person's color. A form is a set of convex pieces (spheres, capsules, rounded boxes), each drawn as the
   outline of its projected points; the forms are put in order front to back by the depth of their own surfaces where they
   overlap on the screen, as a painter would. Decals (the face, the board, the band) lie on a form's surface and show only
   where that surface faces the viewer.

   The body is built in its own frame, in units of the room: x forward, y to its left, z up, the ground point under its middle
   at the origin. A heading turns that frame to one of the four diagonals of the screen:

     front         toward the viewer, going right on the screen   (+x of the plan)
     frontTurned   toward the viewer, going left                  (+y)
     back          away from the viewer, going right              (-y)
     backTurned    away, going left                               (-x)

   Each picture is SVG in UNITS to a room unit, with the ground point at (0, 0), its colors left as __INK__, __PAPER__ and
   __BAND__ and its slit's width as __SLIT__ (in the picture's units), for the page to fill (src/assets/js/world/gorilla.js).

   Written fresh for the site. */

import { G_CASE, G_KEYS } from "./body.mjs";

export const UNITS = 100;
const COS = Math.sqrt(3) / 2;
export const HEADINGS = { front: [1, 0], frontTurned: [0, 1], back: [0, -1], backTurned: [-1, 0] };
const FACING_FRONT = new Set(["front", "frontTurned"]);
/* the box every pose keeps inside, in the body's frame (room units): no shape may leave it */
export const BOX = { x: [-0.62, 0.72], y: [-0.48, 0.48], z: [0, 1.7] };

/* ---- vectors ---- */
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/* turn p about the y axis through c by a degrees: positive lifts the front (+x) */
const pitchAbout = (p, a, c) => {
  if (!a) return p;
  const r = (a * Math.PI) / 180, s = Math.sin(r), k = Math.cos(r), dx = p[0] - c[0], dz = p[2] - c[2];
  return [c[0] + dx * k - dz * s, p[1], c[2] + dx * s + dz * k];
};
const mirrorY = (p) => [p[0], -p[1], p[2]];

/* ---- points on a surface ---- */
function sphereDirs(nLat, nLon) {
  const out = [];
  for (let i = 0; i <= nLat; i++) {
    const th = -Math.PI / 2 + (Math.PI * i) / nLat, c = Math.cos(th), s = Math.sin(th);
    const n = i === 0 || i === nLat ? 1 : nLon;
    for (let j = 0; j < n; j++) { const ph = (2 * Math.PI * j) / n; out.push([c * Math.cos(ph), c * Math.sin(ph), s]); }
  }
  return out;
}
const DIRS = sphereDirs(10, 20), FINE = sphereDirs(24, 48);
/* an ellipsoid at c with radii r; keep(dir) chooses part of it (a dome) */
function ell(c, r, o = {}) {
  const pts = [];
  for (const d of o.dirs || DIRS) if (!o.keep || o.keep(d)) pts.push(add(c, [d[0] * r[0], d[1] * r[1], d[2] * r[2]]));
  if (o.cut) pts.push(...o.cut);
  return pts;
}
const sph = (c, r) => ell(c, [r, r, r]);
/* a capsule from a to b, its radius going from ra to rb, with rings between so its surface is sampled densely */
function cap(a, b, ra, rb = ra) {
  const L = Math.hypot(...sub(b, a)), n = Math.max(1, Math.ceil(L / 0.03)), pts = [];
  for (let i = 0; i <= n; i++) pts.push(...sph(lerp(a, b, i / n), ra + (rb - ra) * (i / n)));
  return pts;
}
/* a rounded box: half sizes h, corners rounded by r, pitched by a degrees about its middle; its flat faces sampled too */
function rbox(c, h, r, a = 0) {
  const pts = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) pts.push(...sph(add(c, [sx * h[0], sy * h[1], sz * h[2]]), r));
  const step = 0.035;
  const grid = (u0, u1, v0, v1, f) => { for (let u = u0; u <= u1 + 1e-9; u += Math.max(step, (u1 - u0) / 20 || step)) for (let v = v0; v <= v1 + 1e-9; v += Math.max(step, (v1 - v0) / 20 || step)) pts.push(f(u, v)); };
  for (const s of [-1, 1]) {
    grid(-h[0], h[0], -h[2], h[2], (u, v) => add(c, [u, s * (h[1] + r), v]));
    grid(-h[0], h[0], -h[1], h[1], (u, v) => add(c, [u, v, s * (h[2] + r)]));
    grid(-h[1], h[1], -h[2], h[2], (u, v) => add(c, [s * (h[0] + r), u, v]));
  }
  return pts.map((p) => pitchAbout(p, a, c));
}

/* ---- the G board's outline and keys, from the mark's own paths ---- */
function pathPoints(d) {
  const tok = d.match(/[MLHVCZ]|-?[\d.]+/g), out = [];
  let i = 0, cur = [0, 0], cmd = "M";
  const num = () => Number(tok[i++]);
  while (i < tok.length) {
    if (/[MLHVCZ]/.test(tok[i])) cmd = tok[i++];
    if (cmd === "Z") continue;
    if (cmd === "M" || cmd === "L") { cur = [num(), num()]; out.push(cur); }
    else if (cmd === "H") { cur = [num(), cur[1]]; out.push(cur); }
    else if (cmd === "V") { cur = [cur[0], num()]; out.push(cur); }
    else if (cmd === "C") {
      const p1 = [num(), num()], p2 = [num(), num()], p3 = [num(), num()], p0 = cur;
      for (let k = 1; k <= 6; k++) {
        const t = k / 6, m = 1 - t;
        out.push([m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0], m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]]);
      }
      cur = p3;
    }
  }
  return out;
}
const CASE = pathPoints(G_CASE);
const BAR = [[267, 249], [362, 249], [362, 289], [267, 289]];
const G_W = 210, G_H = 186, G_C = [254, 278];

/* ---- the body, posed. A pose names where each joint is (room units, in the body's frame); the left side is given and
   the right is its mirror unless the pose gives it. ---- */
/* the head, as big against the body as the mark's: a crown peaked toward the back, a broad jaw, the face in front */
const HEAD = { cr: [0.24, 0.24, 0.23], crownAt: [-0.08, 0, 0.14], crown: [0.16, 0.15, 0.17], jawAt: [0.1, 0, -0.1], jaw: [0.19, 0.21, 0.15], faceAt: [0.12, 0, -0.07], face: [0.18, 0.2, 0.17], bandZ: 0.045 };
/* the face, after the mark's: where the muzzle stands and how big it is (the body's frame, from the head's middle), and its
   features as seen straight on, (u, v) = (to the side, up) as slopes from the face's middle */
const FACE = {
  tip: 26, turn: 18, bandLift: 0.09,
  skullAt: [0.03, 0, -0.13], skull: [0.25, 0.22, 0.2],
  muzzleAt: [0.12, 0, -0.14], muzzle: [0.21, 0.215, 0.17], muzzleBack: 0.1, muzzleTop: 0.6, muzzleRound: 0.55,
  brow: [[-0.62, 0.44], [-0.46, 0.6], [-0.2, 0.6], [0, 0.5], [0.2, 0.6], [0.46, 0.6], [0.62, 0.44]], browW: 0.034,
  eye: [0.29, 0.33], eyeShape: [[-0.2, -0.04], [-0.06, 0.1], [0.12, 0.13], [0.25, 0.06], [0.14, -0.06], [-0.04, -0.09]], iris: [0.02, 0.01, 0.075],
  nostril: [0.19, 0.2, 0.14, 0.09, -0.35],
  bridge: [[-0.07, 0.62], [0.07, 0.62], [0.1, 0.22], [0, 0.08], [-0.1, 0.22]],
  smile: [[-0.9, 0.1], [-0.8, -0.16], [-0.45, -0.36], [0, -0.44], [0.45, -0.36], [0.8, -0.16], [0.9, 0.1]], smileW: 0.042,
  lip: [[-0.2, -0.72], [0, -0.77], [0.2, -0.72]], lipW: 0.022,
};
export const ISO_POSES = {
  /* on all fours, as the mark stands: knuckles and feet on the ground */
  idle: {
    torso: { c: [-0.08, 0, 0.53], h: [0.21, 0.14, 0.15], r: 0.13, pitch: 8 },
    head: [0.24, 0, 0.98],
    arms: [{ sh: [0.13, 0.23, 0.68], el: [0.24, 0.31, 0.38], wr: [0.31, 0.29, 0.13], hand: "fist" }],
    legs: [{ hip: [-0.28, 0.17, 0.36], kn: [-0.16, 0.24, 0.2], an: [-0.24, 0.23, 0.08] }],
  },
  /* the walk, two steps: the left hand and the right foot forward, then the other two */
  walk1: {
    torso: { c: [-0.08, 0, 0.545], h: [0.21, 0.14, 0.15], r: 0.13, pitch: 9 },
    head: [0.25, 0, 0.995],
    arms: [{ sh: [0.13, 0.23, 0.69], el: [0.29, 0.31, 0.4], wr: [0.41, 0.29, 0.14], hand: "fist" }, { sh: [0.13, -0.23, 0.69], el: [0.19, -0.31, 0.4], wr: [0.2, -0.29, 0.13], hand: "fist" }],
    legs: [{ hip: [-0.28, 0.17, 0.37], kn: [-0.24, 0.24, 0.2], an: [-0.34, 0.23, 0.08] }, { hip: [-0.28, -0.17, 0.37], kn: [-0.07, -0.24, 0.21], an: [-0.13, -0.23, 0.08] }],
  },
  walk2: {
    torso: { c: [-0.08, 0, 0.53], h: [0.21, 0.14, 0.15], r: 0.13, pitch: 7 },
    head: [0.24, 0, 0.975],
    arms: [{ sh: [0.13, 0.23, 0.68], el: [0.19, 0.31, 0.39], wr: [0.2, 0.29, 0.13], hand: "fist" }, { sh: [0.13, -0.23, 0.68], el: [0.29, -0.31, 0.39], wr: [0.41, -0.29, 0.14], hand: "fist" }],
    legs: [{ hip: [-0.28, 0.17, 0.36], kn: [-0.07, 0.24, 0.2], an: [-0.13, 0.23, 0.08] }, { hip: [-0.28, -0.17, 0.36], kn: [-0.24, -0.24, 0.2], an: [-0.34, -0.23, 0.08] }],
  },
  /* sitting on the floor at the desk, upright, the hands on the keys at the desk's height (0.6) */
  type: {
    torso: { c: [-0.14, 0, 0.5], h: [0.12, 0.14, 0.2], r: 0.13, pitch: -6 },
    head: [-0.04, 0, 1.06],
    /* the elbows out at the sides, the forearms forward and down to the keys, the hands in before the chest */
    arms: [{ sh: [0.0, 0.23, 0.9], el: [0.08, 0.35, 0.62], wr: [0.26, 0.13, 0.6], hand: "type" }],
    legs: [{ hip: [-0.1, 0.15, 0.13], kn: [0.14, 0.22, 0.2], an: [0.22, 0.2, 0.08] }],
  },
  /* standing on its feet, the arms held out before it to carry a thing (Arrange) */
  carry: {
    torso: { c: [-0.06, 0, 0.78], h: [0.11, 0.14, 0.2], r: 0.13, pitch: -10 },
    head: [0.06, 0, 1.32],
    /* the arms forward at the chest's height, the hands a little apart, as round a box */
    arms: [{ sh: [0.02, 0.23, 1.04], el: [0.1, 0.35, 0.8], wr: [0.24, 0.17, 0.68], hand: "open" }],
    legs: [{ hip: [-0.07, 0.14, 0.44], kn: [0.02, 0.18, 0.25], an: [-0.04, 0.17, 0.08] }],
  },
};
export const ISO_POSE_NAMES = Object.keys(ISO_POSES);

/* the forms of a pose: [{ id, fill, slit, pieces: [points], decals: [] }] in the body's frame */
function formsOf(pose, facing) {
  const P = ISO_POSES[pose], forms = [];
  const T = P.torso, tc = T.c;
  /* the torso: the mark's back slab, a rounded box; the G board level on each flank, whatever the pitch */
  const torso = { id: "torso", fill: "ink", slit: false, pieces: [rbox(tc, T.h, T.r, T.pitch)], decals: [] };
  const flankW = 2 * T.h[0] + T.r, flankH = 2 * T.h[2] + T.r, s = Math.min((flankW * 0.98) / G_W, (flankH * 0.86) / G_H);
  for (const side of [1, -1]) {
    const n = [0, side, 0], y = side * (T.h[1] + T.r + 0.004);
    /* the reading direction from outside the flank: so the G reads the right way round on both */
    const u = cross(mul(n, -1), [0, 0, 1]), at = [tc[0] - 0.02, y, tc[2] + 0.01];
    const map = ([px, py]) => add(at, add(mul(u, (px - G_C[0]) * s), [0, 0, -(py - G_C[1]) * s]));
    torso.decals.push({ kind: "poly", n, fill: "paper", pts: CASE.map(map) });
    torso.decals.push({ kind: "poly", n, fill: "ink", pts: BAR.map(map) });
    for (const [kx, ky, kw, kh] of G_KEYS) torso.decals.push({ kind: "poly", n, fill: "ink", round: true, pts: [[kx, ky], [kx + kw, ky], [kx + kw, ky + kh], [kx, ky + kh]].map(map) });
  }
  forms.push(torso);
  /* the limbs, each parted from what is behind it */
  const arms = P.arms.length === 1 ? [P.arms[0], { ...P.arms[0], sh: mirrorY(P.arms[0].sh), el: mirrorY(P.arms[0].el), wr: mirrorY(P.arms[0].wr) }] : P.arms;
  for (const [i, a] of arms.entries()) {
    const side = a.sh[1] > 0 ? 1 : -1, pieces = [cap(a.sh, a.el, 0.115, 0.095), cap(a.el, a.wr, 0.09, 0.08)];
    if (a.hand === "fist") pieces.push(rbox([a.wr[0] + 0.03, a.wr[1], 0.067], [0.035, 0.03, 0.012], 0.055));
    else if (a.hand === "type") pieces.push(rbox(add(a.wr, [0.06, -side * 0.02, -0.015]), [0.045, 0.035, 0.0], 0.04, -12));
    else pieces.push(rbox(add(a.wr, [0.055, -side * 0.025, 0.0]), [0.04, 0.02, 0.03], 0.04));
    /* the shoulder's top and the hand, kept for the checks */
    forms.push({ id: `arm${i}`, fill: "ink", slit: true, pieces, decals: [], arm: { shoulder: add(a.sh, [0, 0, 0.115]), hand: pieces[2] } });
  }
  const legs = P.legs.length === 1 ? [P.legs[0], { hip: mirrorY(P.legs[0].hip), kn: mirrorY(P.legs[0].kn), an: mirrorY(P.legs[0].an) }] : P.legs;
  for (const [i, l] of legs.entries()) {
    const foot = rbox([l.an[0] + 0.05, l.an[1], 0.045], [0.06, 0.03, 0.0], 0.045);
    forms.push({ id: `leg${i}`, fill: "ink", slit: true, pieces: [cap(l.hip, l.kn, 0.12, 0.095), cap(l.kn, l.an, 0.085, 0.07), foot], decals: [] });
  }
  /* the head: the mark's crown, peaked toward the back, over a broad jaw; level whatever the body does */
  const h = P.head;
  const head = { id: "head", fill: "ink", slit: true, pieces: [[...ell(h, HEAD.cr), ...ell(add(h, HEAD.crownAt), HEAD.crown), ...ell(add(h, HEAD.jawAt), HEAD.jaw)]], decals: [] };
  /* the bandana: a band about the head, knotted behind; high on the forehead at the front, as the mark wears it, so the brow
     and the eyes show under it */
  const bandAt = (ph, dz) => {
    const z = HEAD.bandZ + dz - 0.03 * Math.cos(ph) + FACE.bandLift * ((1 + Math.cos(ph)) / 2) ** 2;
    const k = Math.sqrt(Math.max(0.05, 1 - (z / HEAD.cr[2]) ** 2)) * 1.05;
    return add(h, [Math.cos(ph) * HEAD.cr[0] * k, Math.sin(ph) * HEAD.cr[1] * k, z]);
  };
  head.decals.push({ kind: "band", at: bandAt, w: 0.075, fill: "band" });
  forms.push(head);
  const knot = add(h, [-HEAD.cr[0] * 0.9, 0, HEAD.bandZ + 0.05]);
  forms.push({ id: "tails", fill: "band", slit: false, pieces: [sph(knot, 0.045), cap(knot, add(knot, [-0.2, 0.07, 0.06]), 0.04, 0.016), cap(knot, add(knot, [-0.17, -0.05, -0.08]), 0.036, 0.014)], decals: [] });
  /* the face, only toward the viewer: the mark's face (src/assets/img/mark/mark.svg, the group "face") carried onto the
     head. As in the mark the head stays ink, and the paper is the broad muzzle that stands out from it, the brow's arch and
     the two eyes; the ink on them is the iris in each eye, the nose's bridge, the two wide nostrils, the long smile that
     turns up at each cheek, and the lip under it. The mark is drawn three-quarter, and each heading here is three-quarter
     too, so the face is built straight on and the view turns it as the mark is turned. */
  if (FACING_FRONT.has(facing)) {
    /* a point of a face surface (an ellipsoid at c, radii r, tipped up with the face) seen from straight before the face at
       (u to the gorilla's left, v up) */
    const yaw = ((facing === "front" ? 1 : -1) * FACE.turn * Math.PI) / 180, yc = Math.cos(yaw), ys = Math.sin(yaw);
    const tip = (p, c) => { const q = pitchAbout(p, FACE.tip, c), dx = q[0] - c[0], dy = q[1] - c[1]; return [c[0] + dx * yc - dy * ys, c[1] + dx * ys + dy * yc, q[2]]; };
    const onto = (c, r) => (u, v, lift = 0.004) => { const q = norm([1, u, v]), n = norm([q[0] / r[0], q[1] / r[1], q[2] / r[2]]); return { p: tip(add(add(c, [q[0] * r[0], q[1] * r[1], q[2] * r[2]]), mul(n, lift)), c), n: tip(n, [0, 0, 0]) }; };
    const mzAt = add(h, FACE.muzzleAt), skAt = add(h, FACE.skullAt), onMuzzle = onto(mzAt, FACE.muzzle), onSkull = onto(skAt, FACE.skull);
    const shape = (on, pts, fill, at = pts[0]) => ({ kind: "poly", n: on(at[0], at[1]).n, fill, pts: pts.map(([u, v]) => on(u, v).p) });
    const oval = (on, [u, v], [ru, rv], tilt, fill) => { const c = Math.cos(tilt), s = Math.sin(tilt), pts = []; for (let k = 0; k < 16; k++) { const a = (2 * Math.PI * k) / 16, x = Math.cos(a) * ru, y = Math.sin(a) * rv; pts.push([u + x * c - y * s, v + x * s + y * c]); } return { ...shape(on, pts, fill), n: on(u, v).n }; };
    /* round a run of points: each corner cut twice */
    const soft = (pts, closed) => { let o = pts; for (let k = 0; k < 2; k++) { const r = closed ? [] : [o[0]]; for (let i = 0; i < o.length - (closed ? 0 : 1); i++) { const a = o[i], b = o[(i + 1) % o.length]; r.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } if (!closed) r.push(o[o.length - 1]); o = r; } return o; };
    const stroke = (on, pts, w, ink) => ({ kind: "line", pts: soft(pts, false).map(([u, v]) => on(u, v).p), n: on(0, pts[0][1]).n, stroke: ink, w });
    const face = { id: "face", over: "head", fill: "paper", slit: false, pieces: [ell(mzAt, FACE.muzzle, { dirs: FINE, keep: (d) => d[0] > FACE.muzzleBack && d[2] < FACE.muzzleTop - FACE.muzzleRound * d[1] * d[1] }).map((q) => tip(q, mzAt))], decals: [] };
    const D = face.decals;
    /* the brow: one arch of paper over both eyes, low in the middle, as the mark's */
    D.push(stroke(onSkull, FACE.brow, FACE.browW, "paper"));
    for (const side of [1, -1]) {
      /* an eye: an almond of paper, its outer corner raised, and the iris in it */
      const [eu, ev] = FACE.eye;
      D.push(shape(onSkull, soft(FACE.eyeShape, true).map(([x, y]) => [side * (eu + x), ev + y]), "paper", [side * eu, ev]));
      D.push(oval(onSkull, [side * (eu + FACE.iris[0]), ev + FACE.iris[1]], [FACE.iris[2], FACE.iris[2]], 0, "ink"));
      /* a nostril: a wide oval, tilted down toward the middle */
      D.push(oval(onMuzzle, [side * FACE.nostril[0], FACE.nostril[1]], [FACE.nostril[2], FACE.nostril[3]], side * FACE.nostril[4], "ink"));
    }
    /* the nose's bridge, from between the eyes down between the nostrils */
    D.push(shape(onMuzzle, FACE.bridge, "ink", [0, FACE.nostril[1]]));
    /* the smile, the widest line of the face, and the lip under it */
    D.push(stroke(onMuzzle, FACE.smile, FACE.smileW, "ink"));
    D.push(stroke(onMuzzle, FACE.lip, FACE.lipW, "ink"));
    forms.push(face);
  }
  return forms;
}

/* ---- the projection: the body's frame turned to a heading, then the kit's isometric P (view 0), in UNITS ---- */
const toWorld = (p, [fx, fy]) => [p[0] * fx - p[1] * fy, p[0] * fy + p[1] * fx, p[2]];
const proj = (w) => [(w[0] - w[1]) * COS * UNITS, ((w[0] + w[1]) * 0.5 - w[2]) * UNITS];
const depth = (w) => w[0] + w[1] + w[2];
const VIEWER = norm([1, 1, 1]);
const faces = (n, f) => { const w = toWorld(n, f); return w[0] * VIEWER[0] + w[1] * VIEWER[1] + w[2] * VIEWER[2] > 0.02; };

function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-9) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-9) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
/* drop points that barely turn the outline, so the path stays small */
function thin(h, tol = 0.12) {
  let out = h, changed = true;
  while (changed && out.length > 8) {
    changed = false;
    const keep = [];
    let dropped = false;
    for (let i = 0; i < out.length; i++) {
      const a = out[(i + out.length - 1) % out.length], b = out[i], c = out[(i + 1) % out.length];
      const off = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / (Math.hypot(c[0] - a[0], c[1] - a[1]) || 1);
      if (off < tol && !dropped && i > 0) { dropped = true; changed = true; continue; }
      dropped = false;
      keep.push(b);
    }
    out = keep;
  }
  return out;
}
const n1 = (v) => String(Math.round(v * 10) / 10);
const dOf = (h, close = true) => `M${h.map((q) => `${n1(q[0])} ${n1(q[1])}`).join("L")}${close ? "Z" : ""}`;

/* the order of the forms, front to back: where two overlap on the screen, the one whose surface is nearer the viewer over
   most of the overlap is drawn later; a cycle is broken by the mean depth */
function orderForms(fs) {
  const CELL = 0.035 * UNITS;
  const maps = fs.map((f) => {
    const m = new Map();
    for (const piece of f.w) for (const w of piece) { const [x, y] = proj(w), key = `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`, d = depth(w); if (!(m.get(key) >= d)) m.set(key, d); }
    return m;
  });
  const n = fs.length, before = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    let a = 0, b = 0;
    for (const [key, d] of maps[i]) { const e = maps[j].get(key); if (e === undefined) continue; if (d > e + 0.004) a++; else if (e > d + 0.004) b++; }
    if (a > b) before[i].add(j); else if (b > a) before[j].add(i); // before[i] holds those drawn before i
  }
  /* a form that lies on another (the face on the head) is always drawn after it */
  for (let i = 0; i < n; i++) if (fs[i].over) { const j = fs.findIndex((f) => f.id === fs[i].over); if (j >= 0) { before[i].add(j); before[j].delete(i); } }
  const mean = fs.map((f) => { let s = 0, c = 0; for (const p of f.w) for (const w of p) { s += depth(w); c++; } return s / c; });
  const done = new Array(n).fill(false), out = [];
  while (out.length < n) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && [...before[i]].every((j) => done[j]) && (best < 0 || mean[i] < mean[best])) best = i;
    if (best < 0) for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || mean[i] < mean[best])) best = i;
    done[best] = true; out.push(fs[best]);
  }
  return out;
}

/* the decals of a form, as SVG, in the heading f */
function decalSvg(d, f, C) {
  if (d.kind === "band") {
    /* the band's quads that face the viewer, joined into one strip from the first after a hidden one */
    const N = 48, q = [];
    for (let i = 0; i < N; i++) {
      const ph = (2 * Math.PI * (i + 0.5)) / N, a = d.at(ph, 0), up = d.at(ph, d.w), side = sub(d.at(ph + 0.05, 0), d.at(ph - 0.05, 0));
      q.push(faces(norm(cross(side, sub(up, a))), f));
    }
    if (q.every(Boolean) || !q.some(Boolean)) return "";
    let i0 = q.findIndex((v, i) => v && !q[(i + N - 1) % N]);
    const top = [], bot = [];
    for (let k = 0; k <= N; k++) {
      const i = (i0 + k) % N;
      if (!q[i] && k) { const ph = (2 * Math.PI * i) / N; top.push(proj(toWorld(d.at(ph, d.w), f))); bot.push(proj(toWorld(d.at(ph, 0), f))); break; }
      const ph = (2 * Math.PI * i) / N;
      top.push(proj(toWorld(d.at(ph, d.w), f))); bot.push(proj(toWorld(d.at(ph, 0), f)));
    }
    const body = `<path d="${dOf([...top, ...bot.reverse()])}" fill="${C.band}" stroke="${C.band}" stroke-width="1"/>`;
    return body;
  }
  if (!faces(d.n, f)) return "";
  if (d.kind === "poly") return `<path d="${dOf(d.pts.map((p) => proj(toWorld(p, f))))}" fill="${C[d.fill]}"${d.round ? ` stroke="${C[d.fill]}" stroke-width="1.2"` : ""}/>`;
  if (d.kind === "dot") {
    const n = norm(d.n), t1 = norm(cross(n, Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), t2 = cross(n, t1), ring = [];
    for (let k = 0; k < 14; k++) { const a = (2 * Math.PI * k) / 14; ring.push(proj(toWorld(add(d.c, add(mul(t1, Math.cos(a) * d.r), mul(t2, Math.sin(a) * d.r))), f))); }
    return `<path d="${dOf(ring)}" fill="${C[d.fill]}"/>`;
  }
  if (d.kind === "line") return `<path d="${dOf(d.pts.map((p) => proj(toWorld(p, f))), false)}" fill="none" stroke="${C[d.stroke]}" stroke-width="${n1(d.w * UNITS)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return "";
}
/* every point a decal puts on the picture, for the box */
function decalPoints(d) {
  if (d.kind === "band") { const out = []; for (let i = 0; i < 48; i++) { const ph = (2 * Math.PI * i) / 48; out.push(d.at(ph, 0), d.at(ph, d.w)); } return out; }
  if (d.kind === "dot") return [add(d.c, [d.r, d.r, d.r]), add(d.c, [-d.r, -d.r, -d.r])];
  return d.pts;
}

/* The picture of a pose in a heading: { svg, view: [x, y, w, h] in UNITS with the ground point at (0, 0), and for the checks:
   forms (in the order drawn), points (every point in the body's frame), board (whether the G board shows) }. */
export function isoPicture(pose, facing, o = {}) {
  const C = { ink: o.ink || "__INK__", paper: o.paper || "__PAPER__", band: o.band || "__BAND__" }, slit = o.slit || "__SLIT__";
  const f = HEADINGS[facing], forms = formsOf(pose, facing);
  for (const fm of forms) fm.w = fm.pieces.map((p) => p.map((q) => toWorld(q, f)));
  const ordered = orderForms(forms);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const grow = ([x, y]) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); };
  const defs = [], clip = [], body = [], points = [];
  const id = `gi-${pose}-${facing}`;
  /* each piece's outline is kept once and used three times: in the clip, in its slit and in its fill */
  const use = (n) => `<use href="#${id}-${n}"/>`;
  const keep = (h) => { const n = defs.length; defs.push(`<path id="${id}-${n}" d="${dOf(h)}"/>`); return { h, n }; };
  let board = false;
  for (const fm of ordered) {
    const hulls = fm.w.map((piece) => keep(thin(hull(piece.map(proj)), 0.3)));
    for (const { h, n } of hulls) { h.forEach(grow); clip.push(use(n)); }
    for (const p of fm.pieces) points.push(...p);
    /* the slit: a band of paper just outside each piece, over what is behind it; then the piece's own fill covers its inner half */
    if (fm.slit) body.push(`<g fill="none" stroke="${C.paper}" stroke-width="${slit}">${hulls.map(({ n }) => use(n)).join("")}</g>`);
    body.push(`<g fill="${C[fm.fill]}">${hulls.map(({ n }) => use(n)).join("")}</g>`);
    for (const d of fm.decals) {
      points.push(...decalPoints(d));
      const s = decalSvg(d, f, C);
      if (s && fm.id === "torso" && d.fill === "paper") board = true;
      body.push(s);
    }
  }
  const pad = 2, view = [minX - pad, minY - pad, maxX - minX + 2 * pad, maxY - minY + 2 * pad].map((v) => Math.round(v * 10) / 10);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(" ")}" width="${view[2]}" height="${view[3]}"><defs>${defs.join("")}<clipPath id="${id}">${clip.join("")}</clipPath></defs><g clip-path="url(#${id})" stroke-linejoin="round">${body.join("")}</g></svg>`;
  /* each arm on the screen: its shoulder's top, how near the viewer the shoulder is, and its hand's highest point (y grows down) */
  const arms = forms.filter((fm) => fm.arm).map((fm) => {
    const sw = toWorld(fm.arm.shoulder, f);
    return { shoulderY: proj(sw)[1], near: depth(sw), handY: Math.min(...fm.arm.hand.map((q) => proj(toWorld(q, f))[1])) };
  });
  return { svg, view, forms: ordered.map((fm) => fm.id), points, board, arms };
}
