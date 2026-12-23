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

/* ---- the same creatures coming toward the reader, and going away ----
   In the slanting view a creature walks any way over the ground, so each has
   three drawings: from the side (above), from the front, and from behind.
   Here st.ahead is 1 when the fire is to its right on the screen. */
function fourFB(g, T, o, ph, far, by, deep, back) { for (const sd of [-1, 1]) { const a = ph + (sd > 0 ? Math.PI : 0) + (far ? Math.PI / 2 : 0), lift = Math.max(0, Math.sin(a)) * o.lift, reach = Math.cos(a) * o.stride * 0.1 * (back ? -1 : 1), wB = o.high * 1.3, x = sd * wB * (far ? 0.28 : 0.37), top = by + o.high * 0.16 - (far ? deep : 0), foot = -lift - (far ? deep * 0.86 : 0) + reach, paint = far ? T.lo(o.col.leg) : T.k(o.col.leg); g.strokeStyle = paint; g.fillStyle = paint; g.lineCap = "round"; g.lineWidth = o.thick * (far ? 0.82 : 1); g.beginPath(); g.moveTo(x, top); g.lineTo(x + sd * 1.4, foot - o.thick * 0.34); g.stroke(); ell(g, x + sd * 1.4, foot - o.thick * 0.26, o.thick * 0.62 * (o.paw || 1), o.thick * 0.4); } }
function bodyFB(g, T, o, by, deep, st) {
  const wB = o.high * 1.3, shape = () => { g.beginPath(); g.ellipse(0, by - deep, wB * 0.43, o.high * 0.46, 0, Math.PI, 0); g.lineTo(wB * 0.5, by); g.ellipse(0, by, wB * 0.5, o.high * 0.5, 0, 0, Math.PI); g.closePath(); };
  g.fillStyle = T.k(o.col.base); shape(); g.fill(); g.save(); shape(); g.clip(); g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.6; ell(g, -st.ahead * wB * 0.56, by - deep * 0.4, wB * 0.3, o.high + deep); g.globalAlpha = 1; g.fillStyle = T.hi(o.col.base); ell(g, st.ahead * wB * 0.6, by - deep * 0.4, wB * 0.22, o.high + deep); g.restore();
  g.strokeStyle = T.moon; g.lineWidth = Math.max(1, o.high * 0.04); g.beginPath(); g.ellipse(0, by - deep, wB * 0.4, o.high * 0.42, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
}
/* A dog's face from the front: ears, a mask, a muzzle, two eyes. */
function canid(g, T, o, hy, hs, st, { tip = "#2c1f1d", mask = "#f1e4cf", scowl = 0.3, wide = 1, eyeCol = "#e2a23a", teeth = false }) {
  const back = st.fear * 0.6 + st.struck * 0.4; for (const d of [-1, 1]) { g.fillStyle = T.k(o.col.base); poly(g, [[d * hs * 0.14, hy - hs * 0.4], [d * hs * (0.36 + back * 0.3), hy - hs * (1.02 - back * 0.4)], [d * hs * 0.52 * wide, hy - hs * 0.2]]); g.fillStyle = T.k(tip); poly(g, [[d * hs * 0.27, hy - hs * 0.66], [d * hs * (0.36 + back * 0.3), hy - hs * (1.02 - back * 0.4)], [d * hs * 0.44, hy - hs * 0.52]]); }
  g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(-hs * 0.52 * wide, hy - hs * 0.18); g.quadraticCurveTo(0, hy - hs * 0.72, hs * 0.52 * wide, hy - hs * 0.18); g.quadraticCurveTo(hs * 0.5 * wide, hy + hs * 0.2, hs * 0.13, hy + hs * 0.5); g.lineTo(-hs * 0.13, hy + hs * 0.5); g.quadraticCurveTo(-hs * 0.5 * wide, hy + hs * 0.2, -hs * 0.52 * wide, hy - hs * 0.18); g.fill();
  g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.base); g.beginPath(); g.moveTo(st.ahead * hs * 0.52 * wide, hy - hs * 0.18); g.quadraticCurveTo(st.ahead * hs * 0.5 * wide, hy + hs * 0.2, st.ahead * hs * 0.13, hy + hs * 0.5); g.quadraticCurveTo(st.ahead * hs * 0.3, hy + hs * 0.1, st.ahead * hs * 0.52 * wide, hy - hs * 0.18); g.fill();
  g.fillStyle = T.k(mask); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * hs * 0.5 * wide, hy - hs * 0.04); g.quadraticCurveTo(d * hs * 0.44 * wide, hy + hs * 0.24, d * hs * 0.13, hy + hs * 0.5); g.quadraticCurveTo(d * hs * 0.12, hy + hs * 0.16, d * hs * 0.5 * wide, hy - hs * 0.04); g.fill(); } g.beginPath(); g.moveTo(-hs * 0.1, hy - hs * 0.1); g.lineTo(hs * 0.1, hy - hs * 0.1); g.lineTo(hs * 0.14, hy + hs * 0.5); g.lineTo(-hs * 0.14, hy + hs * 0.5); g.fill();
  if (teeth || st.struck > 0.2) { g.fillStyle = "#3a1414"; ell(g, 0, hy + hs * 0.5, hs * 0.11, hs * (0.04 + st.struck * 0.08)); }
  g.fillStyle = "#17121a"; ell(g, 0, hy + hs * 0.42, hs * 0.075, hs * 0.058); for (const d of [-1, 1]) { g.save(); g.translate(d * hs * 0.24, hy - hs * 0.12); g.scale(d, 1); eye(g, T, 0, 0, hs * 0.07, st, eyeCol, scowl); g.restore(); }
}
const backHead = (g, T, o, hy, hs, tip, wide = 1) => { for (const d of [-1, 1]) { g.fillStyle = T.lo(o.col.base); poly(g, [[d * hs * 0.12, hy - hs * 0.3], [d * hs * 0.34, hy - hs * 0.92], [d * hs * 0.5 * wide, hy - hs * 0.1]]); g.fillStyle = T.k(tip); poly(g, [[d * hs * 0.26, hy - hs * 0.62], [d * hs * 0.34, hy - hs * 0.92], [d * hs * 0.42, hy - hs * 0.5]]); } g.fillStyle = T.k(o.col.base); ell(g, 0, hy, hs * 0.46 * wide, hs * 0.4); };
function quadView(o, opt) { return {
  front(g, T, ph, st) { const deep = o.len * 0.15, by = -o.leg * 0.74 - o.high * 0.42 + Math.sin(ph * 2) * o.bob, hs = o.high * opt.head, sw = Math.sin(ph) * 5;
    fourFB(g, T, o, ph, true, by, deep, false);
    /* the tail: a full brush that curves round from behind to one side and hangs */
    { const x0 = o.high * 0.34, y0 = by - deep * 0.6, x1 = o.high * 1.05 + sw, y1 = by + o.high * (0.18 + st.fear * 0.3), fat = hs * 0.26; g.fillStyle = T.lo(o.col.base); g.beginPath(); g.moveTo(x0, y0 - fat * 0.5); g.bezierCurveTo(x0 + hs * 0.5, y0 - hs * 0.5, x1 + fat * 0.9, y0 - hs * 0.1, x1 + fat * 0.3, y1); g.bezierCurveTo(x1 - fat * 0.2, y1 + fat * 0.5, x1 - fat * 1.1, y1 - fat * 0.2, x1 - fat * 1.0, y0 + hs * 0.16); g.bezierCurveTo(x1 - fat * 1.2, y0 + hs * 0.02, x0 + hs * 0.2, y0 + fat * 0.7, x0, y0 + fat * 0.5); g.closePath(); g.fill(); g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(x0 + hs * 0.1, y0 - fat * 0.3); g.bezierCurveTo(x0 + hs * 0.5, y0 - hs * 0.36, x1 + fat * 0.5, y0, x1 + fat * 0.1, y1 - fat * 0.3); g.bezierCurveTo(x1 - fat * 0.5, y0 + hs * 0.1, x0 + hs * 0.3, y0 + fat * 0.1, x0 + hs * 0.1, y0 - fat * 0.3); g.fill(); if (opt.tailTip) { g.fillStyle = T.k(opt.tailTip); g.beginPath(); g.ellipse(x1 - fat * 0.3, y1 - fat * 0.1, fat * 0.62, fat * 0.5, 0.5, 0, TAU); g.fill(); } }
    bodyFB(g, T, o, by, deep, st); fourFB(g, T, o, ph, false, by, deep, false); g.fillStyle = T.k(o.col.belly || o.col.base); ell(g, 0, by + o.high * 0.3, o.high * 0.3, o.high * 0.2);
    canid(g, T, o, by - o.high * 0.05 + (opt.low || 0) + Math.sin(ph * 2 + 1) * 1.5, hs, st, opt); },
  back(g, T, ph, st) { const deep = o.len * 0.15, by = -o.leg * 0.74 - o.high * 0.42 + Math.sin(ph * 2) * o.bob, hs = o.high * opt.head, sw = Math.sin(ph) * 6;
    fourFB(g, T, o, ph, true, by, deep, true); backHead(g, T, o, by - deep - hs * 0.2 + (opt.low || 0) * 0.5, hs, opt.tip || "#2c1f1d", opt.wide || 1);
    bodyFB(g, T, o, by, deep, st); fourFB(g, T, o, ph, false, by, deep, true);
    g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(-hs * 0.14, by - o.high * 0.2); g.bezierCurveTo(-hs * 0.34 + sw, by + o.high * 0.3, -hs * 0.2 + sw, by + o.high * (0.9 + st.fear * 0.2), sw, by + o.high * (1.0 + st.fear * 0.2)); g.bezierCurveTo(hs * 0.2 + sw, by + o.high * 0.9, hs * 0.34 + sw, by + o.high * 0.3, hs * 0.14, by - o.high * 0.2); g.fill(); g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.5; ell(g, sw * 0.6 - st.ahead * hs * 0.1, by + o.high * 0.45, hs * 0.1, o.high * 0.4); g.globalAlpha = 1; if (opt.tailTip) { g.fillStyle = T.k(opt.tailTip); ell(g, sw, by + o.high * (0.9 + st.fear * 0.2), hs * 0.12, hs * 0.16); } },
}; }
FIGURES.fox.views = quadView(FIGURES.fox, { head: 0.92, tailTip: "#f4ece0", scowl: 0.3 });
FIGURES.wolf.views = quadView(FIGURES.wolf, { head: 0.8, low: 10, mask: "#c5ccd6", tip: "#4b525e", scowl: 0.6, wide: 1.1, eyeCol: "#d8c24a", teeth: true });
{ const o = FIGURES.toad, hop = (ph) => { const q = (ph / TAU) % 1, air = q > 0.3 && q < 0.8 ? Math.sin(((q - 0.3) / 0.5) * Math.PI) : 0; return { air, squash: q < 0.3 ? 1 - 0.18 * Math.sin((q / 0.3) * Math.PI) : q > 0.8 ? 1 - 0.22 * Math.sin(((q - 0.8) / 0.2) * Math.PI) : 1 + 0.1 * air }; };
  const body = (g, T, st, air, back) => { g.strokeStyle = T.k(o.col.leg); g.lineWidth = 8; g.lineCap = "round"; g.lineJoin = "round"; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 16, -12); g.lineTo(d * (30 + air * 8), -20 + air * 14); g.lineTo(d * (26 + air * 12), -2 + air * 10); g.lineTo(d * (38 + air * 6), 0 + air * 12); g.stroke(); }
    g.fillStyle = T.k(o.col.base); g.beginPath(); g.ellipse(0, -15, 26, 17, 0, 0, TAU); g.fill(); g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.6; ell(g, -st.ahead * 18, -14, 10, 15); g.globalAlpha = 1; g.fillStyle = T.hi(o.col.base); ell(g, st.ahead * 18, -17, 7, 11);
    g.fillStyle = T.lo("#4f6a2c"); for (const [a, b, r] of back ? [[-10, -22, 3], [6, -26, 2.4], [12, -14, 2.6], [-4, -12, 2.2], [-16, -12, 2], [2, -18, 1.8]] : [[-18, -22, 2.2], [18, -20, 2]]) ell(g, a, b, r, r); };
  o.views = {
    front(g, T, ph, st) { const { air, squash } = hop(ph); g.save(); g.translate(0, -air * 30); g.scale(1 + (1 - squash) * 0.7, squash); body(g, T, st, air, false); g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); g.beginPath(); g.ellipse(0, -8, 17, 8 + (st.struck ? 3 : 1.6 + 1.6 * Math.sin(ph * 3)), 0, 0, TAU); g.fill(); g.strokeStyle = T.lo("#2c3a1a"); g.lineWidth = 1.8; g.beginPath(); g.moveTo(-17, -15); g.quadraticCurveTo(0, -10 + st.struck * 6, 17, -15); g.stroke(); for (const d of [-1, 1]) { g.fillStyle = T.k(o.col.base); ell(g, d * 12, -30, 7, 6.4); g.save(); g.translate(d * 12, -31); g.scale(d, 1); eye(g, T, 0, 0, 3.8, st, "#e2b33a", -0.2); g.restore(); g.strokeStyle = T.k(o.col.leg); g.lineWidth = 6; g.beginPath(); g.moveTo(d * 10, -6); g.lineTo(d * 14, 0 + air * 6); g.lineTo(d * 20, 0 + air * 7); g.stroke(); } g.restore(); },
    back(g, T, ph, st) { const { air, squash } = hop(ph); g.save(); g.translate(0, -air * 30); g.scale(1 + (1 - squash) * 0.7, squash); for (const d of [-1, 1]) { g.fillStyle = T.lo(o.col.base); ell(g, d * 12, -31, 6.4, 5.6); } body(g, T, st, air, true); g.restore(); },
  }; }
/* The boar from the front and from behind: a wedge of a head carried low,
   tusks, a ridge of bristles; then its rump and a curl of tail. */
{ const o = FIGURES.boar, frame = (ph) => ({ deep: o.len * 0.15, by: -o.leg * 0.74 - o.high * 0.42 + Math.sin(ph * 2) * o.bob });
  const ridge = (g, T, by, deep, st) => { g.fillStyle = T.k(o.col.leg); for (let i = -4; i <= 4; i++) { const x = i * o.high * 0.1, y = by - deep - o.high * 0.44 + Math.abs(i) * 2.4; poly(g, [[x - 6, y + 8], [x + (i % 2 ? 2 : -2), y - 12 - (i % 3) * 3 - st.struck * 8], [x + 6, y + 8]]); } };
  o.views = {
    front(g, T, ph, st) { const { deep, by } = frame(ph), hy = by + o.high * 0.12 + Math.sin(ph * 2 + 1) * 2, w = o.high * 0.62;
      fourFB(g, T, o, ph, true, by, deep, false); bodyFB(g, T, o, by, deep, st); ridge(g, T, by, deep, st); fourFB(g, T, o, ph, false, by, deep, false);
      for (const d of [-1, 1]) { g.fillStyle = T.lo(o.col.base); poly(g, [[d * w * 0.5, hy - w * 0.7], [d * w * (1.0 + st.fear * 0.2), hy - w * (1.14 - st.fear * 0.3)], [d * w * 0.86, hy - w * 0.4]]); g.fillStyle = T.k("#8f664c"); poly(g, [[d * w * 0.6, hy - w * 0.7], [d * w * 0.94, hy - w * 1.02], [d * w * 0.8, hy - w * 0.5]]); }
      g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(-w * 0.86, hy - w * 0.5); g.quadraticCurveTo(0, hy - w * 1.1, w * 0.86, hy - w * 0.5); g.quadraticCurveTo(w * 0.8, hy + w * 0.3, w * 0.4, hy + w * 0.78); g.lineTo(-w * 0.4, hy + w * 0.78); g.quadraticCurveTo(-w * 0.8, hy + w * 0.3, -w * 0.86, hy - w * 0.5); g.fill();
      g.fillStyle = (st.ahead > 0 ? T.hi : T.lo)(o.col.base); g.beginPath(); g.moveTo(w * 0.86, hy - w * 0.5); g.quadraticCurveTo(w * 0.8, hy + w * 0.3, w * 0.4, hy + w * 0.78); g.quadraticCurveTo(w * 0.46, hy, w * 0.86, hy - w * 0.5); g.fill(); g.fillStyle = (st.ahead < 0 ? T.hi : T.lo)(o.col.base); g.beginPath(); g.moveTo(-w * 0.86, hy - w * 0.5); g.quadraticCurveTo(-w * 0.8, hy + w * 0.3, -w * 0.4, hy + w * 0.78); g.quadraticCurveTo(-w * 0.46, hy, -w * 0.86, hy - w * 0.5); g.fill();
      for (const d of [-1, 1]) { g.fillStyle = T.hi("#efe6cf"); g.beginPath(); g.moveTo(d * w * 0.34, hy + w * 0.62); g.quadraticCurveTo(d * w * 0.7, hy + w * 0.5, d * w * 0.62, hy + w * 0.06); g.quadraticCurveTo(d * w * 0.5, hy + w * 0.4, d * w * 0.26, hy + w * 0.5); g.fill(); g.save(); g.translate(d * w * 0.36, hy - w * 0.2); g.scale(d, 1); eye(g, T, 0, 0, 3.3, st, "#b8742c", 0.7); g.restore(); }
      g.fillStyle = T.k("#8f664c"); ell(g, 0, hy + w * 0.6, w * 0.34, w * 0.25); g.fillStyle = "#1c1212"; ell(g, -w * 0.12, hy + w * 0.6, 2.4, 3.2); ell(g, w * 0.12, hy + w * 0.6, 2.4, 3.2); },
    back(g, T, ph, st) { const { deep, by } = frame(ph), tw = Math.sin(ph * 2) * 4;
      fourFB(g, T, o, ph, true, by, deep, true); for (const d of [-1, 1]) { g.fillStyle = T.lo(o.col.base); poly(g, [[d * 16, by - deep - o.high * 0.3], [d * 34, by - deep - o.high * 0.62], [d * 40, by - deep - o.high * 0.2]]); }
      bodyFB(g, T, o, by, deep, st); ridge(g, T, by, deep, st); fourFB(g, T, o, ph, false, by, deep, true);
      g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.5; ell(g, 0, by + o.high * 0.2, o.high * 0.1, o.high * 0.26); g.globalAlpha = 1; g.strokeStyle = T.k(o.col.leg); g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(0, by - o.high * 0.1); g.bezierCurveTo(14 + tw, by - o.high * 0.26, 14 + tw, by + 2, 2 + tw, by - 4); g.stroke(); g.fillStyle = T.k(o.col.leg); ell(g, 2 + tw, by + 2, 3.6, 6); },
  }; }
/* The hedgehog: a face low in a ring of spines, or the spines alone. */
{ const o = FIGURES.hedgehog, dome = (g, T, by, st) => { for (const [k, sz] of [[T.lo("#3f3026"), 1], [T.k(o.col.base), 0.84], [T.hi("#d9c9a0"), 0.66]]) { g.fillStyle = k; for (let i = 0; i < 15; i++) { const a = Math.PI * (1.12 - (i / 14) * 1.24), cx = Math.cos(a) * o.high * 0.52, cy = by - Math.sin(a) * o.high * 0.5, n = 14 * sz + (i % 2) * 3 + st.struck * 5; poly(g, [[cx - 6, cy + 6], [cx + Math.cos(a) * n, cy - Math.sin(a) * n], [cx + 6, cy + 6]]); } } g.fillStyle = T.k(o.col.base); ell(g, 0, by, o.high * 0.56, o.high * 0.5); g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.6; ell(g, -st.ahead * o.high * 0.34, by, o.high * 0.2, o.high * 0.4); g.globalAlpha = 1; g.fillStyle = T.hi(o.col.base); ell(g, st.ahead * o.high * 0.36, by - 2, o.high * 0.12, o.high * 0.3); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? T.hi("#d9c9a0") : T.lo("#3f3026"); const x = ((i * 37) % 30) - 15, y = by - ((i * 53) % 22) + 6; poly(g, [[x - 2.4, y + 4], [x, y - 6], [x + 2.4, y + 4]]); } };
  const feet = (g, T, ph) => { g.fillStyle = T.k(o.col.leg); for (const d of [-1, 1]) ell(g, d * 11, -2 - Math.max(0, Math.sin(ph + (d > 0 ? Math.PI : 0))) * 3, 5, 3); };
  o.views = {
    front(g, T, ph, st) { const by = -o.high * 0.5 + Math.sin(ph * 2) * o.bob; feet(g, T, ph); dome(g, T, by, st); if (st.struck > 0.5) return; const hy = by + o.high * 0.26; g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); g.beginPath(); g.moveTo(-13, hy - 9); g.quadraticCurveTo(0, hy - 16, 13, hy - 9); g.quadraticCurveTo(10, hy + 6, 0, hy + 12); g.quadraticCurveTo(-10, hy + 6, -13, hy - 9); g.fill(); g.fillStyle = T.k("#a8845e"); ell(g, -12, hy - 10, 4.4, 5); ell(g, 12, hy - 10, 4.4, 5); g.fillStyle = "#17121a"; ell(g, 0, hy + 10, 3, 2.6); for (const d of [-1, 1]) { g.save(); g.translate(d * 5.4, hy - 2); g.scale(d, 1); eye(g, T, 0, 0, 2.2, st, "#2a2018", 0); g.restore(); } },
    back(g, T, ph, st) { const by = -o.high * 0.5 + Math.sin(ph * 2) * o.bob; feet(g, T, ph); dome(g, T, by, st); },
  }; }
/* The moth, seen from over its back whichever way it flies: wings spread. */
{ const o = FIGURES.moth, top = (g, T, ph, st) => { const f = 0.35 + 0.65 * Math.abs(Math.sin(ph * 2.2)), warm = Math.min(1, T.lit * 1.5); for (const d of [-1, 1]) { g.save(); g.scale(d * f, 1); const k = d * st.ahead > 0 ? T.hi : T.k; g.fillStyle = k(o.col.base); g.beginPath(); g.moveTo(2, -10); g.bezierCurveTo(16, -34, 50, -30, 46, -8); g.bezierCurveTo(50, 2, 34, 6, 4, -2); g.fill(); g.fillStyle = T.k("#f1e4cf"); g.beginPath(); g.moveTo(4, -2); g.bezierCurveTo(30, 4, 34, 18, 22, 22); g.bezierCurveTo(10, 22, 4, 10, 2, 2); g.fill(); g.fillStyle = T.k(o.col.belly); ell(g, 30, -16, 6, 6); g.fillStyle = "#17121a"; ell(g, 30, -16, 2.6, 2.6); g.fillStyle = T.lo(o.col.belly); ell(g, 17, 12, 3, 3); g.restore(); }
    g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,180,90,${0.22 * warm})`; ell(g, 0, -6, 40 * f, 22); g.globalCompositeOperation = "source-over"; g.fillStyle = T.k(o.col.leg); ell(g, 0, -4, 5, 17); g.fillStyle = T.hi("#a89478"); ell(g, 0, -17, 5.6, 5.6); g.fillStyle = T.lo(o.col.leg); for (let i = 0; i < 3; i++) g.fillRect(-4, -4 + i * 5, 8, 1.6); g.strokeStyle = T.k("#d9c9a0"); g.lineWidth = 1.3; g.lineCap = "round"; g.beginPath(); g.moveTo(-2, -21); g.quadraticCurveTo(-10, -30, -15, -30); g.moveTo(2, -21); g.quadraticCurveTo(10, -30, 15, -30); g.stroke(); };
  o.views = { front(g, T, ph, st) { g.save(); g.scale(1, -1); g.translate(0, 8); top(g, T, ph, st); g.restore(); }, back: top }; }
/* ---- the present game's other three: the beetle, the gnats, the Elder ---- */
/* The beetle: a shell with a sheen and a seam, a horn, six legs that go three
   and three. */
FIGURES.beetle = { name: "Beetle", len: 62, high: 34, leg: 12, thick: 4, stride: 16, lift: 5, gait: "trot", bob: 0.8, pace: 60, col: { base: "#2f7a72", belly: "#7fd6c4", leg: "#17302e" },
  draw(g, T, ph, st, o) { const by = -o.leg - 15 + Math.sin(ph * 2) * o.bob, legs = (far) => { g.strokeStyle = far ? T.lo(o.col.leg) : T.k(o.col.leg); g.lineWidth = o.thick; g.lineCap = "round"; g.lineJoin = "round"; for (let i = 0; i < 3; i++) { const a = ph + (i % 2 ? Math.PI : 0) + (far ? Math.PI : 0), hx = -16 + i * 16, fx = hx - Math.cos(a) * 8 + (i - 1) * 7, fy = -Math.max(0, Math.sin(a)) * o.lift; g.beginPath(); g.moveTo(hx, by + 8); g.lineTo(hx + (i - 1) * 6, by + 13 - (far ? 2 : 0)); g.lineTo(fx, fy); g.stroke(); } };
    legs(true); g.fillStyle = T.k("#1d3f3c"); ell(g, 26, by + 3, 11, 10); g.fillStyle = T.lo("#1d3f3c"); poly(g, [[30, by - 4], [47 + st.struck * 4, by - 16 - st.struck * 4], [40, by - 2]]); poly(g, [[34, by + 2], [46, by - 2], [38, by + 6]]);
    g.fillStyle = T.k(o.col.base); g.beginPath(); g.moveTo(-30, by + 10); g.bezierCurveTo(-34, by - 14, -8, by - 24, 8, by - 20); g.bezierCurveTo(20, by - 17, 24, by - 4, 22, by + 10); g.closePath(); g.fill(); g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.6; ell(g, -st.ahead * 20 - 4, by, 12, 18); g.globalAlpha = 1; g.fillStyle = (st.ahead > 0 ? T.hi : T.k)(o.col.belly); ell(g, st.ahead > 0 ? 10 : -16, by - 9, 9, 4.4, -0.3); g.fillStyle = T.hi(o.col.belly); ell(g, -6, by - 14, 10, 2.6, -0.12);
    g.strokeStyle = T.lo(o.col.leg); g.lineWidth = 1.4; g.beginPath(); g.moveTo(-30, by + 4); g.quadraticCurveTo(-4, by - 2, 22, by + 2); g.stroke(); legs(false); eye(g, T, 31, by, 2.2, st, "#e2b33a", 0.2); } };
{ const o = FIGURES.beetle, top = (g, T, ph, st, back) => { const by = -14 + Math.sin(ph * 2) * o.bob; g.strokeStyle = T.k(o.col.leg); g.lineWidth = o.thick; g.lineCap = "round"; g.lineJoin = "round"; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const a = ph + (i % 2 ? Math.PI : 0) + (d > 0 ? Math.PI : 0), sw = Math.cos(a) * 4, y = by - 12 + i * 11; g.beginPath(); g.moveTo(d * 14, y); g.lineTo(d * 24, y - 4 + (i - 1) * 3); g.lineTo(d * (30 + Math.max(0, Math.sin(a)) * 2), y + 6 + (i - 1) * 6 + sw); g.stroke(); }
    const hy = back ? by - 18 : by + 14; g.fillStyle = T.k("#1d3f3c"); ell(g, 0, hy, 11, 8); if (!back) { g.fillStyle = T.lo("#1d3f3c"); poly(g, [[-4, hy + 4], [0, hy + 17 + st.struck * 4], [4, hy + 4]]); for (const d of [-1, 1]) { g.save(); g.translate(d * 6, hy + 1); g.scale(d, 1); eye(g, T, 0, 0, 2.2, st, "#e2b33a", 0.2); g.restore(); } } else { g.fillStyle = T.lo("#1d3f3c"); poly(g, [[-3, hy - 4], [0, hy - 14], [3, hy - 4]]); }
    g.fillStyle = T.k(o.col.base); ell(g, 0, by, 19, 17); g.fillStyle = T.lo(o.col.base); g.globalAlpha = 0.6; ell(g, -st.ahead * 12, by + 2, 8, 14); g.globalAlpha = 1; g.fillStyle = T.hi(o.col.belly); ell(g, st.ahead * 9, by - 6, 4.4, 9, st.ahead * 0.3); g.fillStyle = T.k(o.col.belly); for (const [x, y] of [[-8, -4], [7, 5], [-5, 8]]) ell(g, x, by + y, 2, 2); g.strokeStyle = T.lo(o.col.leg); g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, by - 16); g.lineTo(0, by + 17); g.stroke(); };
  o.views = { front: (g, T, ph, st) => top(g, T, ph, st, false), back: (g, T, ph, st) => top(g, T, ph, st, true) }; }
/* The gnats: a small cloud that never keeps still, each a body and two wings. */
FIGURES.gnats = { name: "Gnats", len: 56, high: 30, leg: 0, flies: 46, pace: 70, col: { base: "#c9d2e0", belly: "#f2f4f8", leg: "#3a3f4c" },
  draw(g, T, ph, st) { for (let i = 0; i < 7; i++) { const x = Math.cos(ph * 0.9 + i * 1.9) * (10 + (i % 3) * 8), y = Math.sin(ph * 1.3 + i * 2.4) * (6 + (i % 2) * 6) - 6, f = Math.abs(Math.sin(ph * 5 + i)); g.fillStyle = T.k(o2.col.belly); g.globalAlpha = 0.7; ell(g, x - 2.4, y - 2.2, 3.6 * f + 0.8, 2); ell(g, x + 2.4, y - 2.2, 3.6 * f + 0.8, 2); g.globalAlpha = 1; g.fillStyle = T.k(o2.col.leg); ell(g, x, y, 1.8, 2.6); g.globalCompositeOperation = "lighter"; g.fillStyle = `rgba(255,200,120,${0.5 * Math.min(1, T.lit)})`; ell(g, x, y - 1, 2.4, 2.4); g.globalCompositeOperation = "source-over"; } } };
const o2 = FIGURES.gnats; o2.views = { front: o2.draw, back: o2.draw };
/* The Elder: a great old one of the wood, cloaked in moss, its face a mask of
   bark, antlers hung with lichen. It walks with a slow sway on two feet like
   roots, and gives ground a word at a time. */
FIGURES.elder = { name: "The Elder", len: 96, high: 170, leg: 0, thick: 10, stride: 26, lift: 6, bob: 1.2, pace: 34, great: true, col: { base: "#4a6a4c", belly: "#8fb060", leg: "#3a2c22", bark: "#6b5644", antler: "#d8c9a8" } };
{ const o = FIGURES.elder, C = o.col;
  function elder(g, T, ph, st, view) {
    const side = view === "side", back = view === "back", sway = Math.sin(ph) * 3, bow = st.struck * 12 + st.fear * 8, kneel = 1 - st.fear * 0.16, hx = side ? 28 : back ? 0 : sway * 0.6;
    g.save(); g.scale(1, kneel);
    /* feet like roots: one planted while the other steps */
    for (const d of [-1, 1]) { const a = ph + (d > 0 ? Math.PI : 0), lift = Math.max(0, Math.sin(a)) * o.lift, fx = side ? d * 7 - Math.cos(a) * o.stride * 0.5 : d * 20, fy = -lift; g.fillStyle = T.k(C.leg); ell(g, fx, fy - 3, 13, 6); g.strokeStyle = T.k(C.leg); g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); for (const q of [-1, 0, 1]) { g.moveTo(fx + q * 5, fy - 2); g.lineTo(fx + q * 9 + (side ? 8 : 0), fy + 2 + (back ? -4 : 2)); } g.stroke(); }
    /* the cloak: a stooped back and shoulders, then falls of moss that hang to
       uneven lengths and end in strands. Nothing is ruled across it. */
    const hang = (i, j) => ((i * 53 + j * 37) % 23), fall = [[-146, 34, 0], [-118, 46, 5], [-92, 42, -6], [-66, 54, 4], [-36, 60, -3]];
    g.fillStyle = T.lo(C.base); ell(g, (side ? -22 : 0) + sway * 0.6, -138 + bow, side ? 40 : 50, 26); g.fillStyle = T.k("#40604a"); ell(g, (side ? -20 : 0) + sway * 0.6, -142 + bow, side ? 36 : 46, 22);
    for (let i = 0; i < 5; i++) { const q = i / 4, [ty, w0, off] = fall[i], top = ty + bow * (1 - q), bot = top + 44 + hang(i, 9), w = w0, lean = (side ? -(10 + q * 20) : off) + sway * (1 - q), cx = lean, n = 8, k = i % 2 ? "#40604a" : C.base;
      const path = () => { g.beginPath(); g.moveTo(cx - w * 0.7, top); g.quadraticCurveTo(cx - w * 1.06, (top + bot) / 2, cx - w, bot - hang(i, 0) * 0.6); for (let j = 0; j <= n; j++) { const x = cx - w + (j / n) * 2 * w, d = j % 2 ? 6 + hang(i, j) : -hang(i, j + 3) * 0.4; g.lineTo(x + Math.sin(ph * 1.3 + j + i) * 1.4, bot + d); } g.quadraticCurveTo(cx + w * 1.06, (top + bot) / 2, cx + w * 0.7, top); g.closePath(); };
      g.fillStyle = T.lo(k); g.save(); g.translate(0, 5); path(); g.fill(); g.restore(); g.fillStyle = T.k(k); path(); g.fill(); g.save(); path(); g.clip();
      g.fillStyle = T.lo(k); g.globalAlpha = 0.6; ell(g, cx - st.ahead * w * 0.8, (top + bot) / 2, w * 0.5, 44); g.globalAlpha = 1; g.fillStyle = T.hi(k); ell(g, cx + st.ahead * w * 0.9, (top + bot) / 2 + 6, w * 0.26, 36);
      for (let j = 0; j < 4; j++) { const x = cx - w * 0.7 + ((j * 37 + i * 23) % 100) / 100 * w * 1.4, y = top + 12 + ((j * 53 + i * 31) % 30); g.fillStyle = T.k(C.belly); g.globalAlpha = 0.7; ell(g, x, y, 4, 2, 0.6 + j); g.globalAlpha = 1; } g.restore();
      /* strands that hang below the hem, some long */
      g.strokeStyle = T.k(k); g.lineCap = "round"; for (let j = 1; j < n; j += 2) { const x = cx - w + (j / n) * 2 * w, l = 6 + hang(i, j + 5); g.lineWidth = 1.6 + (hang(i, j) % 3) * 0.6; g.beginPath(); g.moveTo(x, bot + 4); g.quadraticCurveTo(x + Math.sin(ph + j) * 2.4, bot + 4 + l * 0.6, x + Math.sin(ph * 0.8 + j) * 3, bot + 4 + l); g.stroke(); }
      /* the fire along the hem, on the side that faces it and nowhere else */
      g.strokeStyle = T.hi(C.belly); g.globalAlpha = 0.6 * Math.min(1, T.lit * 2); g.lineWidth = 2; g.beginPath(); g.moveTo(cx + st.ahead * w * 0.3, bot + 2); g.lineTo(cx + st.ahead * w * 0.96, bot - 2); g.stroke(); g.globalAlpha = 1; }
    /* the hood, the antlers, the mask */
    const hy = -146 + bow * 1.3, antler = (d, paint, dx = 0) => { g.strokeStyle = paint; g.lineCap = "round"; const sw = Math.sin(ph * 0.7 + d) * 1.6; for (const [x0, y0, x1, y1, wd] of [[8, -6, 30, -40, 5.4], [30, -40, 34, -70, 4.2], [20, -24, 46, -30, 3.8], [30, -40, 52, -54, 3.4], [33, -58, 20, -82, 3], [10, -10, 4, -36, 3.4]]) { g.lineWidth = wd; g.beginPath(); g.moveTo(hx + dx + d * x0, hy + y0); g.lineTo(hx + dx + d * x1 + sw, hy + y1); g.stroke(); }
      g.lineWidth = 1.2; g.strokeStyle = T.k("#9fb48a"); for (const [x, y, l] of [[46, -30, 16], [34, -70, 12], [52, -54, 20]]) { g.beginPath(); g.moveTo(hx + dx + d * x + sw, hy + y); g.quadraticCurveTo(hx + dx + d * x + sw + Math.sin(ph + x) * 3, hy + y + l * 0.6, hx + dx + d * x + sw, hy + y + l); g.stroke(); } g.fillStyle = T.k(C.belly); for (const [x, y] of [[20, -82], [52, -54], [4, -36]]) ell(g, hx + dx + d * x + sw, hy + y, 4.6, 2.4, d * 0.7); };
    if (side) { antler(1, T.lo(C.antler), -8); antler(1, T.k(C.antler), 4); } else { antler(-1, st.ahead < 0 ? T.hi(C.antler) : T.k(C.antler)); antler(1, st.ahead > 0 ? T.hi(C.antler) : T.k(C.antler)); }
    g.fillStyle = T.k("#3a5640"); ell(g, hx, hy + 4, 25, 23); g.fillStyle = T.hi("#3a5640"); ell(g, hx + st.ahead * 13, hy + 2, 8, 16); g.fillStyle = T.lo("#3a5640"); g.globalAlpha = 0.6; ell(g, hx - st.ahead * 14, hy + 4, 9, 18); g.globalAlpha = 1;
    if (back) { g.fillStyle = T.k(C.belly); for (let i = 0; i < 6; i++) ell(g, (i % 2 ? 3 : -3), hy - 8 + i * 22, 6, 3, i % 2 ? 0.7 : -0.7); }
    else { const mx = hx + (side ? 12 : 0), eyes = side ? [[mx + 6, hy + 2]] : [[mx - 8, hy + 2], [mx + 8, hy + 2]]; g.fillStyle = T.k(C.bark); if (side) poly(g, [[mx - 8, hy - 16], [mx + 12, hy - 12], [mx + 26, hy + 16], [mx + 8, hy + 30], [mx - 10, hy + 18]]); else poly(g, [[mx, hy - 20], [mx + 17, hy - 4], [mx + 10, hy + 22], [mx, hy + 34], [mx - 10, hy + 22], [mx - 17, hy - 4]]);
      g.fillStyle = (st.ahead > 0 ? T.hi : T.lo)(C.bark); if (side) poly(g, [[mx + 12, hy - 12], [mx + 26, hy + 16], [mx + 8, hy + 30], [mx + 14, hy + 10]]); else poly(g, [[mx, hy - 20], [mx + 17, hy - 4], [mx + 10, hy + 22], [mx, hy + 34], [mx + 3, hy + 4]]);
      g.strokeStyle = T.lo("#3a2c22"); g.lineWidth = 1.4; g.beginPath(); for (const [a, b, c2, d2] of side ? [[-2, -8, 10, 20], [4, 14, 16, 24]] : [[0, -14, 0, 28], [-10, 10, -5, 22], [10, 10, 5, 22]]) { g.moveTo(mx + a, hy + b); g.lineTo(mx + c2, hy + d2); } g.stroke();
      for (const [ex, ey] of eyes) { g.fillStyle = "#17121a"; ell(g, ex, ey, 5.4, 4.2 + st.struck * 2); g.globalCompositeOperation = "lighter"; const q = g.createRadialGradient(ex, ey, 0, ex, ey, 15); q.addColorStop(0, "rgba(255,214,120,.98)"); q.addColorStop(0.3, `rgba(255,190,90,${0.5 + 0.4 * st.shine})`); q.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = q; g.fillRect(ex - 15, ey - 15, 30, 30); g.globalCompositeOperation = "source-over"; g.fillStyle = "#fff4cf"; ell(g, ex, ey, 2.2, 2.2); } }
    g.restore();
  }
  o.draw = (g, T, ph, st) => elder(g, T, ph, st, "side"); o.views = { front: (g, T, ph, st) => elder(g, T, ph, st, "front"), back: (g, T, ph, st) => elder(g, T, ph, st, "back") }; }
export function viewOf(kind, view) { const o = FIGURES[kind]; return o.views && o.views[view] ? view : "side"; }
export const KINDS = Object.keys(FIGURES);
export const figure = (kind) => FIGURES[kind];
/* Draw one, at its feet, `dir` 1 facing right and -1 left, `s` its size. */
export function drawFigure(g, kind, T, x, y, s, dir, ph, st, view = "side") { const o = FIGURES[kind], v = o.views && o.views[view]; g.save(); g.translate(x, y); if (v) { g.scale(s, s); v(g, T, ph, st, o); } else { g.scale(s * dir, s); o.draw(g, T, ph, { ...st, ahead: st.ahead * dir }, o); } g.restore(); }
