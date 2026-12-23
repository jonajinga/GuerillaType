/* The creatures of the wood as made figures: each has a body in three tones
   (its own paint, the side the fire is on, the side turned from it), legs
   that step where the ground is and do not slide, a face, and eyes that
   shine in the dark before the rest of it can be seen.

   A figure is drawn facing right at its feet, in its own units. T gives its
   paint: T.k(color) in the light that falls where it stands, T.hi on the
   side toward the fire, T.lo on the side away. st says how it is: `ahead`
   is 1 when the fire is in front of it and -1 when behind, `shine` is how
   dark it stands (its eyes show), `struck` and `fear` run 0 to 1. */
const TAU = Math.PI * 2;
const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const GAITS = { walk: [0, 1.57, 3.14, 4.71], trot: [0, 3.14, 3.14, 0], bound: [0, 2.7, 0.5, 3.2] };

/* One leg: hip to foot through a knee, the foot planted for half the step. */
function leg(g, paint, hx, hy, len, a, { stride, lift, bend, thick, paw = 1 }) {
  const fx = hx - Math.cos(a) * stride * 0.5, fy = -Math.max(0, Math.sin(a)) * lift, u = len * 0.56, l = len * 0.54, d = Math.max(Math.abs(u - l) + 0.5, Math.min(u + l - 0.5, Math.hypot(fx - hx, fy - hy))), a0 = Math.atan2(fy - hy, fx - hx), A = Math.acos((u * u + d * d - l * l) / (2 * u * d)), kx = hx + Math.cos(a0 + bend * A) * u, ky = hy + Math.sin(a0 + bend * A) * u;
  g.strokeStyle = paint; g.fillStyle = paint; g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = thick; g.beginPath(); g.moveTo(hx, hy); g.lineTo(kx, ky); g.stroke(); g.lineWidth = thick * 0.72; g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy - thick * 0.3); g.stroke(); if (paw) ell(g, fx + thick * 0.24, fy - thick * 0.28, thick * 0.62 * paw, thick * 0.36);
}
function fourLegs(g, T, o, ph, far, by) { const G = GAITS[o.gait]; for (const [i, hx, bend] of far ? [[2, -o.len * 0.34 + o.thick * 0.5, -1], [3, o.len * 0.32 + o.thick * 0.5, 1]] : [[0, -o.len * 0.34, -1], [1, o.len * 0.32, 1]]) leg(g, far ? T.lo(o.col.leg) : T.k(o.col.leg), hx, by + o.high * 0.24, o.leg + o.high * 0.24, ph + G[i], { stride: o.stride, lift: o.lift, bend: bend * (o.knee || 1), thick: o.thick, paw: o.paw }); }
/* The trunk of a four-legged creature: back, chest, belly; then the fire's
   side over it and the far side under it. */
function torso(g, T, o, by, st) {
  const { len: L, high: H } = o, path = () => { g.beginPath(); g.moveTo(-L * 0.5, by); g.bezierCurveTo(-L * 0.52, by - H * 0.66, -L * 0.12, by - H * (0.52 + (o.hump || 0)), L * 0.28, by - H * 0.52); g.bezierCurveTo(L * 0.54, by - H * 0.48, L * 0.56, by + H * 0.3, L * 0.34, by + H * 0.5); g.bezierCurveTo(L * 0.04, by + H * (0.5 + (o.belly || 0)), -L * 0.34, by + H * 0.48, -L * 0.5, by); g.closePath(); };
  g.fillStyle = T.k(o.col.base); path(); g.fill(); g.save(); path(); g.clip();
  g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.6; ell(g, -st.ahead * L * 0.56, by + H * 0.06, L * 0.34, H * 0.9); ell(g, -st.ahead * L * 0.66, by + H * 0.06, L * 0.3, H * 0.9); g.globalAlpha = 1;
  if (o.col.belly) { g.fillStyle = T.k(o.col.belly); ell(g, L * 0.06, by + H * 0.62, L * 0.4, H * 0.26); }
  g.fillStyle = T.hi(o.col.base); ell(g, st.ahead * L * 0.52, by + H * 0.1, L * 0.2, H * 0.66); ell(g, st.ahead * L * 0.2, by + H * 0.56, L * 0.4, H * 0.14);
  g.restore();
  /* the moon on its back */
  g.strokeStyle = T.moon; g.lineWidth = Math.max(1, H * 0.035); g.beginPath(); g.moveTo(-L * 0.46, by - H * 0.36); g.bezierCurveTo(-L * 0.3, by - H * 0.6, -L * 0.1, by - H * (0.52 + (o.hump || 0)), L * 0.26, by - H * 0.52); g.stroke();
}
/* An eye: its own color, a pupil, the fire in it; in the dark it shines. */
function eye(g, T, x, y, r, st, col = "#d9952e", scowl = 0.3) {
  const open = st.struck > 0.2 ? 1.5 : 1; g.fillStyle = T.k(col); ell(g, x, y, r * open, r * 0.86 * open); g.fillStyle = "#0c0a10"; ell(g, x + r * 0.16, y, r * 0.5, r * 0.62 * open);
  g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,214,150,${Math.min(1, T.lit * 1.6)})`; ell(g, x + r * 0.36, y - r * 0.3, r * 0.3, r * 0.3);
  if (st.shine > 0.02) { const q = g.createRadialGradient(x, y, 0, x, y, r * 3.4); q.addColorStop(0, `rgba(214,255,190,${0.95 * st.shine})`); q.addColorStop(0.3, `rgba(170,240,150,${0.5 * st.shine})`); q.addColorStop(1, "rgba(170,240,150,0)"); g.fillStyle = q; g.fillRect(x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8); }
  g.globalCompositeOperation = "source-over";
  if (st.struck < 0.2) { g.strokeStyle = T.lo("#241a16"); g.lineWidth = r * 0.5; g.lineCap = "round"; g.beginPath(); g.moveTo(x - r * 1.3, y - r * (1.2 + scowl)); g.lineTo(x + r * 1.3, y - r * (1.2 - scowl * 1.6)); g.stroke(); }
}

const FIGURES = {
  fox: {
    name: "Fox", len: 112, high: 40, leg: 40, thick: 8.5, stride: 46, lift: 13, gait: "trot", bob: 2.6, pace: 150, paw: 0.9, col: { base: "#c8622a", belly: "#f1e4cf", leg: "#3b2b28" },
    draw(g, T, ph, st, o) {
      const by = -o.leg - o.high * 0.5 + Math.sin(ph * 2) * o.bob, sway = Math.sin(ph) * 5 * (1 - st.fear);
      fourLegs(g, T, o, ph, true, by);
      /* the brush */
      const tx = -o.len * 0.5, ty = by - 4 + st.fear * 16; g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(tx + 8, ty - 7); g.bezierCurveTo(tx - 28, ty - 26 + sway, tx - 62, ty - 10 + sway, tx - 70, ty + 12 + sway); g.bezierCurveTo(tx - 48, ty + 22 + sway, tx - 16, ty + 16, tx + 8, ty + 8); g.fill(); g.fillStyle = T.lo(o.col.base); g.beginPath(); g.moveTo(tx + 4, ty + 6); g.bezierCurveTo(tx - 18, ty + 16, tx - 46, ty + 20 + sway, tx - 60, ty + 13 + sway); g.bezierCurveTo(tx - 40, ty + 8 + sway, tx - 16, ty + 4, tx + 4, ty + 6); g.fill(); g.fillStyle = T.k("#f4ece0"); g.beginPath(); g.moveTo(tx - 52, ty - 13 + sway); g.bezierCurveTo(tx - 64, ty - 8 + sway, tx - 72, ty + 2 + sway, tx - 70, ty + 12 + sway); g.bezierCurveTo(tx - 60, ty + 16 + sway, tx - 52, ty + 6 + sway, tx - 52, ty - 13 + sway); g.fill();
      torso(g, T, o, by, st); fourLegs(g, T, o, ph, false, by);
      /* neck, head, ears */
      const hx = o.len * 0.6, hy = by - o.high * 0.52 + Math.sin(ph * 2 + 1) * 1.6 + st.fear * 8; g.fillStyle = T.k(o.col.base); poly(g, [[o.len * 0.26, by - o.high * 0.5], [hx - 8, hy - 12], [hx + 4, hy + 12], [o.len * 0.42, by + o.high * 0.3]]);
      g.fillStyle = T.k(o.col.belly); poly(g, [[o.len * 0.4, by + o.high * 0.26], [hx - 2, hy + 2], [hx + 6, hy + 13], [o.len * 0.46, by + o.high * 0.36]]);
      const back = st.fear * 0.7 + st.struck * 0.5; for (const [ex, k] of [[-9, T.lo(o.col.base)], [-1, T.k(o.col.base)]]) { g.fillStyle = k; poly(g, [[hx + ex - 6, hy - 10], [hx + ex - 4 - back * 14, hy - 33 + back * 12], [hx + ex + 7, hy - 13]]); g.fillStyle = T.k("#2c1f1d"); poly(g, [[hx + ex - 4.6 - back * 9, hy - 25 + back * 8], [hx + ex - 4 - back * 14, hy - 33 + back * 12], [hx + ex + 1 - back * 4, hy - 24 + back * 4]]); }
      g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(hx - 15, hy - 9); g.quadraticCurveTo(hx - 2, hy - 20, hx + 12, hy - 8); g.lineTo(hx + 34, hy + 3); g.lineTo(hx + 31, hy + 8); g.quadraticCurveTo(hx + 6, hy + 15, hx - 12, hy + 10); g.closePath(); g.fill();
      g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); g.beginPath(); g.moveTo(hx - 12, hy + 10); g.quadraticCurveTo(hx - 2, hy + 2, hx + 12, hy + 3); g.lineTo(hx + 33, hy + 5); g.lineTo(hx + 31, hy + 8); g.quadraticCurveTo(hx + 6, hy + 16, hx - 16, hy + 14); g.closePath(); g.fill();
      g.fillStyle = "#17121a"; ell(g, hx + 33.4, hy + 3.6, 3, 2.5); eye(g, T, hx + 8, hy - 4, 3.1, st, "#e2a23a", 0.36);
      if (st.struck > 0.2) { g.fillStyle = "#3a1414"; ell(g, hx + 22, hy + 9, 5, 3.4 * st.struck); }
    },
  },
  wolf: {
    name: "Wolf", len: 164, high: 62, leg: 68, thick: 16, stride: 78, lift: 18, gait: "walk", bob: 3, pace: 120, paw: 1, hump: 0.1, col: { base: "#7d8693", belly: "#c5ccd6", leg: "#6a727f" },
    draw(g, T, ph, st, o) {
      const by = -o.leg - o.high * 0.5 + Math.sin(ph * 2) * o.bob, low = 14 + st.fear * 10;
      fourLegs(g, T, o, ph, true, by);
      const tx = -o.len * 0.5, ty = by - 6, sw = Math.sin(ph) * 4; g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(tx + 10, ty - 8); g.bezierCurveTo(tx - 20, ty - 4, tx - 40 + sw, ty + 26, tx - 46 + sw, ty + 62 + st.fear * 8); g.bezierCurveTo(tx - 28 + sw, ty + 52, tx - 8, ty + 28, tx + 10, ty + 12); g.fill(); g.fillStyle = T.lo(o.col.base); g.beginPath(); g.moveTo(tx - 28 + sw, ty + 30); g.bezierCurveTo(tx - 38 + sw, ty + 44, tx - 44 + sw, ty + 54, tx - 46 + sw, ty + 62); g.bezierCurveTo(tx - 32 + sw, ty + 54, tx - 22, ty + 40, tx - 28 + sw, ty + 30); g.fill();
      torso(g, T, o, by, st);
      /* the ruff along the neck and shoulder */
      g.fillStyle = T.lo(o.col.base); for (let i = 0; i < 7; i++) { const x = o.len * (0.02 + i * 0.045), y = by - o.high * (0.56 + 0.04 * Math.sin(i)); poly(g, [[x - 7, y + 4], [x - 9, y - 9 - (i % 2) * 3], [x + 5, y + 2]]); }
      fourLegs(g, T, o, ph, false, by);
      const hx = o.len * 0.62, hy = by - o.high * 0.36 + low + Math.sin(ph * 2 + 1) * 2; g.fillStyle = T.k(o.col.base); poly(g, [[o.len * 0.22, by - o.high * 0.52], [hx - 12, hy - 20], [hx + 6, hy + 18], [o.len * 0.42, by + o.high * 0.34]]);
      g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); poly(g, [[o.len * 0.42, by + o.high * 0.3], [hx - 2, hy + 6], [hx + 6, hy + 18], [o.len * 0.44, by + o.high * 0.4]]);
      const back = st.fear * 0.8 + st.struck * 0.5; for (const [ex, k] of [[-13, T.lo(o.col.base)], [-3, T.k(o.col.base)]]) { g.fillStyle = k; poly(g, [[hx + ex - 8, hy - 14], [hx + ex - 5 - back * 16, hy - 38 + back * 14], [hx + ex + 8, hy - 18]]); }
      g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(hx - 22, hy - 12); g.quadraticCurveTo(hx - 4, hy - 27, hx + 16, hy - 12); g.lineTo(hx + 50, hy - 2); g.lineTo(hx + 49, hy + 6); g.lineTo(hx + 18, hy + 9); g.quadraticCurveTo(hx - 2, hy + 20, hx - 18, hy + 14); g.closePath(); g.fill();
      /* the jaw, open a little: teeth */
      const jaw = 3 + st.struck * 9 + Math.max(0, Math.sin(ph * 0.5)) * 2; g.fillStyle = T.lo(o.col.base); poly(g, [[hx + 6, hy + 9], [hx + 44, hy + 6 + jaw], [hx + 40, hy + 11 + jaw], [hx + 4, hy + 16]]); g.fillStyle = T.k("#f2efe6"); for (let i = 0; i < 4; i++) poly(g, [[hx + 24 + i * 6, hy + 6], [hx + 27 + i * 6, hy + 6], [hx + 25.5 + i * 6, hy + 10.5]]);
      g.fillStyle = T.hi(o.col.belly); poly(g, [[hx + 14, hy - 2], [hx + 49, hy - 1], [hx + 49, hy + 5], [hx + 18, hy + 8]]);
      g.fillStyle = "#17121a"; ell(g, hx + 49.6, hy + 0.6, 4.2, 3.4); eye(g, T, hx + 9, hy - 7, 3.8, st, "#d8c24a", 0.6);
    },
  },
  boar: {
    name: "Boar", len: 170, high: 96, leg: 42, thick: 15, stride: 50, lift: 12, gait: "trot", bob: 3.4, pace: 86, paw: 0.8, hump: 0.16, belly: 0.06, col: { base: "#6b4a34", belly: null, leg: "#3a281c" },
    draw(g, T, ph, st, o) {
      const by = -o.leg - o.high * 0.5 + Math.sin(ph * 2) * o.bob;
      fourLegs(g, T, o, ph, true, by);
      g.strokeStyle = T.k(o.col.leg); g.lineWidth = 4; g.lineCap = "round"; const tw = Math.sin(ph * 2) * 5; g.beginPath(); g.moveTo(-o.len * 0.49, by - 14); g.quadraticCurveTo(-o.len * 0.6, by - 26, -o.len * 0.58 + tw, by - 6); g.stroke(); g.fillStyle = T.k(o.col.leg); ell(g, -o.len * 0.58 + tw, by - 3, 4, 7);
      torso(g, T, o, by, st);
      /* bristles down the spine */
      g.fillStyle = T.k(o.col.leg); for (let i = 0; i < 15; i++) { const q = i / 14, x = -o.len * 0.42 + q * o.len * 0.74, y = by - o.high * (0.5 + 0.2 * Math.sin(q * Math.PI * 0.9 + 0.4)); poly(g, [[x - 7, y + 6], [x - 11 - (i % 2) * 3, y - 13 - (i % 3) * 3 - st.struck * 8], [x + 6, y + 5]]); }
      fourLegs(g, T, o, ph, false, by);
      /* the head: a wedge carried low, a snout, tusks, a small ear */
      const hx = o.len * 0.5, hy = by + o.high * 0.06 + Math.sin(ph * 2 + 1) * 2; g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(hx - 34, hy - 44); g.quadraticCurveTo(hx + 12, hy - 44, hx + 50, hy + 6); g.lineTo(hx + 52, hy + 24); g.quadraticCurveTo(hx + 10, hy + 38, hx - 30, hy + 34); g.closePath(); g.fill();
      g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.base); g.beginPath(); g.moveTo(hx + 8, hy - 26); g.quadraticCurveTo(hx + 30, hy - 14, hx + 50, hy + 6); g.lineTo(hx + 51, hy + 14); g.quadraticCurveTo(hx + 28, hy + 2, hx + 8, hy - 26); g.fill();
      g.fillStyle = T.k("#8f664c"); ell(g, hx + 52, hy + 15, 7.5, 10.5); g.fillStyle = "#1c1212"; ell(g, hx + 54, hy + 12, 1.7, 2.3); ell(g, hx + 54, hy + 19, 1.7, 2.3);
      g.fillStyle = T.hi("#efe6cf"); g.beginPath(); g.moveTo(hx + 30, hy + 24); g.quadraticCurveTo(hx + 43, hy + 16, hx + 41, hy - 1); g.quadraticCurveTo(hx + 35, hy + 12, hx + 24, hy + 19); g.fill();
      g.fillStyle = T.lo(o.col.base); poly(g, [[hx - 16, hy - 36], [hx - 22 - st.fear * 8, hy - 58 + st.fear * 8], [hx - 2, hy - 38]]); g.fillStyle = T.k("#8f664c"); poly(g, [[hx - 13, hy - 38], [hx - 19 - st.fear * 8, hy - 53 + st.fear * 8], [hx - 6, hy - 39]]);
      eye(g, T, hx + 14, hy - 10, 3.3, st, "#b8742c", 0.7);
    },
  },
  hedgehog: {
    name: "Hedgehog", len: 62, high: 40, leg: 9, thick: 5, stride: 12, lift: 4, gait: "trot", bob: 1, pace: 64, paw: 0.7, col: { base: "#7a6248", belly: "#c9a57a", leg: "#5a4636" },
    draw(g, T, ph, st, o) {
      const by = -o.leg - o.high * 0.42 + Math.sin(ph * 2) * o.bob, curl = st.struck;
      if (curl < 0.5) { fourLegs(g, T, o, ph, true, by + 6); fourLegs(g, T, o, ph, false, by + 6); }
      /* the face first, then the spines over it */
      const hx = o.len * 0.44 - curl * 18, hy = by + o.high * 0.2; g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); g.beginPath(); g.moveTo(hx - 16, hy - 15); g.quadraticCurveTo(hx + 8, hy - 15, hx + 22, hy + 3); g.quadraticCurveTo(hx + 8, hy + 14, hx - 14, hy + 12); g.closePath(); g.fill(); g.fillStyle = "#17121a"; ell(g, hx + 22, hy + 3, 2.8, 2.6); g.fillStyle = T.k("#a8845e"); ell(g, hx - 2, hy - 13, 5, 5.6); eye(g, T, hx + 8, hy - 4, 2.2, st, "#2a2018", 0);
      for (const [k, sz, off] of [[T.lo("#3f3026"), 1, 0], [T.k(o.col.base), 0.86, 3], [T.hi("#d9c9a0"), 0.7, 6]]) { g.fillStyle = k; for (let i = 0; i < 13; i++) { const a = Math.PI * (1.04 - (i / 12) * (0.98 + curl * 0.2)), cx = -4 + Math.cos(a) * o.len * 0.36, cy = by + 6 - Math.sin(a) * o.high * 0.5, n = 15 * sz + (i % 2) * 3 + st.struck * 5; poly(g, [[cx - 6, cy + 5], [cx + Math.cos(a - 0.25) * n - off * 0.4, cy - Math.sin(a - 0.25) * n], [cx + 7, cy + 5]]); } }
      g.fillStyle = T.k(o.col.base); g.beginPath(); g.ellipse(-4, by + 7, o.len * 0.37, o.high * 0.46, 0, Math.PI, 0); g.fill(); g.fillStyle = T.lo(o.col.base); ell(g, -4 - st.ahead * o.len * 0.2, by + 4, o.len * 0.16, o.high * 0.2); g.fillStyle = T.hi(o.col.base); ell(g, -4 + st.ahead * o.len * 0.22, by + 2, o.len * 0.1, o.high * 0.2);
    },
  },
  toad: {
    name: "Toad", len: 58, high: 34, leg: 0, hops: true, pace: 70, col: { base: "#6f8a3c", belly: "#d9d39a", leg: "#566f2e" },
    draw(g, T, ph, st, o) {
      /* ph runs one hop to the turn: gather, spring, fall, land */
      const q = (ph / TAU) % 1, air = q > 0.3 && q < 0.8 ? Math.sin(((q - 0.3) / 0.5) * Math.PI) : 0, squash = q < 0.3 ? 1 - 0.18 * Math.sin((q / 0.3) * Math.PI) : q > 0.8 ? 1 - 0.22 * Math.sin(((q - 0.8) / 0.2) * Math.PI) : 1 + 0.12 * air, y = -air * 34, throat = st.struck ? 1 : 0.5 + 0.5 * Math.sin(ph * 3);
      g.save(); g.translate(0, y); g.scale(1 + (1 - squash) * 0.7, squash); g.rotate(-air * 0.3 * (q < 0.55 ? 1 : -0.6));
      /* hind leg, folded or flung out */
      g.strokeStyle = T.k(o.col.leg); g.lineWidth = 8; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); if (air > 0.1) { g.moveTo(-14, -12); g.lineTo(-34, -4 + air * 4); g.lineTo(-50, 4 + air * 8); } else { g.moveTo(-12, -14); g.lineTo(-26, -24); g.lineTo(-22, -3); g.lineTo(-6, -2); } g.stroke();
      g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(-28, -4); g.bezierCurveTo(-32, -30, -6, -38, 12, -32); g.bezierCurveTo(26, -30, 32, -18, 30, -10); g.bezierCurveTo(22, 0, -10, 2, -28, -4); g.fill();
      g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); g.beginPath(); g.ellipse(14, -9, 15, 7 + throat * 3.4, -0.1, 0, TAU); g.fill();
      g.fillStyle = T.lo(o.col.base); ell(g, -st.ahead * 16 - 2, -16, 10, 12); g.fillStyle = T.hi(o.col.base); ell(g, st.ahead * 14, -24, 9, 5);
      g.fillStyle = T.lo("#4f6a2c"); for (const [a, b, r] of [[-14, -24, 2.6], [-4, -29, 2], [-18, -13, 2.2], [2, -20, 1.8], [-8, -17, 1.5]]) ell(g, a, b, r, r);
      g.strokeStyle = T.k(o.col.leg); g.lineWidth = 6; g.beginPath(); g.moveTo(16, -10); g.lineTo(22, -1 + air * 6); g.lineTo(30, -1 + air * 8); g.stroke();
      g.fillStyle = T.k(o.col.base); ell(g, 16, -33, 7.4, 6.4); eye(g, T, 18, -34, 4, st, "#e2b33a", -0.2); g.strokeStyle = T.lo("#2c3a1a"); g.lineWidth = 1.6; g.beginPath(); g.moveTo(30, -13); g.quadraticCurveTo(20, -10 + st.struck * 6, 8, -15); g.stroke();
      g.restore();
    },
  },
  moth: {
    name: "Moth", len: 60, high: 40, leg: 0, flies: 150, pace: 130, col: { base: "#d9c9a0", belly: "#b5743a", leg: "#6a5a48" },
    draw(g, T, ph, st, o) {
      const f = 0.3 + 0.7 * Math.abs(Math.sin(ph * 2.2)), warm = Math.min(1, T.lit * 1.5);
      for (const [d, k] of [[-1, T.lo(o.col.base)], [1, T.k(o.col.base)]]) { g.save(); g.scale(1, d < 0 ? 0.86 : 1); g.fillStyle = k; g.beginPath(); g.moveTo(2, -4); g.bezierCurveTo(-8, -14 - 36 * f, -44, -12 - 40 * f, -40, -8 - 8 * f); g.bezierCurveTo(-46, 4 * f, -26, 20 * f + 4, -2, 6); g.fill(); g.fillStyle = d < 0 ? T.lo(o.col.belly) : T.k(o.col.belly); ell(g, -24, -8 - 20 * f, 6, 3 + 5 * f); g.fillStyle = "#17121a"; ell(g, -24, -8 - 20 * f, 2.4, 1 + 2.2 * f); g.fillStyle = d < 0 ? T.lo("#f1e4cf") : T.k("#f1e4cf"); g.beginPath(); g.moveTo(-40, -8 - 8 * f); g.bezierCurveTo(-44, 0, -34, 10 * f, -22, 12 * f + 2); g.bezierCurveTo(-30, 4 * f, -36, -2, -40, -8 - 8 * f); g.fill(); g.restore(); }
      /* the fire through its wings */
      g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,180,90,${0.28 * warm})`; g.beginPath(); g.moveTo(2, -4); g.bezierCurveTo(-8, -14 - 36 * f, -44, -12 - 40 * f, -40, -8 - 8 * f); g.bezierCurveTo(-46, 4 * f, -26, 20 * f + 4, -2, 6); g.fill(); g.globalCompositeOperation = "source-over";
      g.fillStyle = T.k(o.col.leg); ell(g, -2, 0, 17, 5.6, -0.1); g.fillStyle = T.hi("#a89478"); ell(g, 8, -1, 7.4, 6); g.fillStyle = T.lo(o.col.leg); for (let i = 0; i < 3; i++) g.fillRect(-14 + i * 5, -4, 1.6, 8);
      g.strokeStyle = T.k("#d9c9a0"); g.lineWidth = 1.3; g.lineCap = "round"; g.beginPath(); g.moveTo(12, -4); g.quadraticCurveTo(20, -14, 28, -13); g.moveTo(12, -3); g.quadraticCurveTo(22, -8, 29, -5); g.stroke(); eye(g, T, 12, -1.4, 2.2, st, "#2a2018", 0);
    },
  },
};
export const KINDS = Object.keys(FIGURES);
export const figure = (kind) => FIGURES[kind];
/* Draw one, at its feet, `dir` 1 facing right and -1 left, `s` its size. */
export function drawFigure(g, kind, T, x, y, s, dir, ph, st) { const o = FIGURES[kind]; g.save(); g.translate(x, y); g.scale(s * dir, s); o.draw(g, T, ph, { ...st, ahead: st.ahead * dir }, o); g.restore(); }
