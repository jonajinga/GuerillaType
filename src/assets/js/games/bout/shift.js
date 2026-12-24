/* The Stuck Shift: a ram as large as a hall, pressed down once and never up
   again. The arrow of its key is the iron on its brow, its hooves are keys,
   and one of them is sunk in the floor for good. It is seen from the front,
   since a whole party stands before it.

   Units: x 0 is its middle, y 0 the floor; it stands about 440 high. */
import { P, form, rim, within, sprite, lay, ell, poly, tint, css, mix, keycap, mulberry32, lerp, clamp, TAU } from "./lit.js";
import { springs, armor, kept } from "./beast.js";

const COAT = "#5a4468", DARK = "#33263f", IRON = "#8d6aa0", BRASS = "#d2a04c", BONE = "#b09d7e", SKIN = "#8a6a80";
const ARROW = "M0,-78 L82,4 L40,4 L40,62 C20,70 -20,70 -40,62 L-40,4 L-82,4 Z";
const arrow = (c) => { const p = P(ARROW); c.save(); c.translate(0, 3); c.fillStyle = "rgba(10,4,14,.6)"; c.fill(p); c.restore(); form(c, p, BRASS, { d: 9, light: 1.5 }); const q = P("M0,-56 L52,-4 L28,-4 L28,50 C14,55 -14,55 -28,50 L-28,-4 L-52,-4 Z"); form(c, q, IRON, { d: 7, light: 1.4 }); for (const [x, y] of [[0, -64], [-62, -3], [62, -3], [-34, 54], [34, 54]]) { c.fillStyle = tint(BRASS, 0.5); ell(c, x, y + 1, 4.4); c.fillStyle = tint(BRASS, 1.6); ell(c, x - 1, y - 0.6, 2.4); } };
const cap = (o) => ({ col: IRON, ...o });
/* Legs and chest go first, the brow last. */
const PLATES = [
  cap({ on: "leg", side: -1, x: 142, y: -120, a: 0.03, w: 86, h: 74, legend: "D" }), cap({ on: "leg", side: 1, x: 142, y: -120, a: -0.03, w: 86, h: 74, legend: "K" }),
  cap({ on: "body", x: -58, y: -112, a: 0.08, w: 74, h: 66, legend: "F" }), cap({ on: "body", x: 58, y: -112, a: -0.08, w: 74, h: 66, legend: "J" }), cap({ on: "body", x: 0, y: -66, a: 0, w: 82, h: 64, legend: "G" }),
  cap({ on: "body", x: -212, y: -226, a: -0.5, w: 84, h: 78, legend: "S" }), cap({ on: "body", x: 212, y: -226, a: 0.5, w: 84, h: 78, legend: "L" }), cap({ on: "body", x: -152, y: -312, a: -0.34, w: 90, h: 80, legend: "A" }), cap({ on: "body", x: 152, y: -312, a: 0.34, w: 90, h: 80, legend: "P" }),
  cap({ on: "head", x: -66, y: 4, a: 0.2, w: 34, h: 42 }), cap({ on: "head", x: 66, y: 4, a: -0.2, w: 34, h: 42 }),
  { on: "head", x: 0, y: -98, a: 0, w: 170, h: 160, paint: (c) => { c.scale(0.84, 0.84); arrow(c); } },
];
/* One lock of a coarse coat: a curl that comes to a point, lit on its left. */
function lock(c, x, y, l, w, a, col, v) { c.save(); c.translate(x, y); c.rotate(a); const p = new Path2D(); p.moveTo(-w * 0.5, 0); p.bezierCurveTo(-w * 0.62, l * 0.4, -w * 0.1, l * 0.66, w * 0.16, l); p.bezierCurveTo(w * 0.3, l * 0.7, w * 0.64, l * 0.5, w * 0.5, 0); p.bezierCurveTo(w * 0.3, -l * 0.16, -w * 0.3, -l * 0.16, -w * 0.5, 0); c.fillStyle = tint(col, v); c.fill(p); c.strokeStyle = tint(col, v * 1.42); c.globalAlpha = 0.75; c.lineWidth = Math.max(1.2, w * 0.08); c.beginPath(); c.moveTo(-w * 0.36, l * 0.06); c.bezierCurveTo(-w * 0.44, l * 0.4, -w * 0.02, l * 0.62, w * 0.12, l * 0.86); c.stroke(); c.strokeStyle = tint(col, v * 0.55); c.beginPath(); c.moveTo(w * 0.12, l * 0.1); c.bezierCurveTo(w * 0.02, l * 0.4, w * 0.26, l * 0.6, w * 0.18, l * 0.9); c.stroke(); c.globalAlpha = 1; c.restore(); }
/* The coat over a place, laid from the bottom row up so that each lies on
   the one under it; `flow` says which way it hangs. `on` is where it grows. */
function coat(c, on, [x0, y0, x1, y1], q, col, r, { flow = (x) => -x * 0.0012, v0 = 0.72, v1 = 1.12 } = {}) { for (let y = y1; y > y0; y -= q * 0.62) for (let x = x0 + r() * q; x < x1; x += q * (0.56 + r() * 0.4)) { const px = x + (r() - 0.5) * q * 0.5, py = y + (r() - 0.5) * q * 0.6; if (!on(px, py)) { r(); r(); continue; } lock(c, px, py, q * (1.25 + r() * 0.7), q * 0.8, flow(px, py) + (r() - 0.5) * 0.34, col, lerp(v0, v1, r()) * lerp(1.08, 0.86, clamp((py - y0) / (y1 - y0)))); } }
/* The fire is under it: warm on whatever faces down. */
const under = (c, path, y0, y1, a = 0.5) => within(c, path, () => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "rgba(206,74,24,0)"); g.addColorStop(1, `rgba(214,84,26,${a})`); c.fillStyle = g; c.fillRect(-500, y0, 1000, y1 - y0 + 60); });
const underAll = (c, y0, y1, a = 0.5) => { c.save(); c.globalCompositeOperation = "source-atop"; const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "rgba(206,74,24,0)"); g.addColorStop(1, `rgba(214,84,26,${a})`); c.fillStyle = g; c.fillRect(-500, y0, 1000, y1 - y0 + 90); c.restore(); };

export function createShift({ scale = 1, seed = 23, reduced = false } = {}) {
  const S = Math.min(2.4, scale), r = mulberry32(seed);
  const bodyP = P("M-250,-20 C-292,-130 -272,-262 -190,-338 C-130,-392 130,-392 190,-338 C272,-262 292,-130 250,-20 Z");
  const mass = sprite([-312, -466, 624, 484], S, (c) => {
    /* the crest along its back: slabs of the hill it came out of */
    for (const [x, y, w, h, a] of [[-168, -330, 60, 74, -0.5], [-110, -362, 66, 92, -0.26], [-40, -374, 66, 84, -0.08], [40, -374, 66, 84, 0.08], [110, -362, 66, 92, 0.26], [168, -330, 60, 74, 0.5]]) { c.save(); c.translate(x, y); c.rotate(a); const p = P(`M${-w / 2},24 L${-w * 0.4},${-h * 0.5} L${-w * 0.08},${-h} L${w * 0.3},${-h * 0.62} L${w / 2},24 Z`); form(c, p, "#4a4152", { d: 9, light: 1.5 }); c.restore(); }
    form(c, bodyP, DARK, { d: 26, light: 1.3 }); const inside = (x, y) => c.isPointInPath(bodyP, (x + 312) * S, (y + 466 + 10) * S); coat(c, (x, y) => inside(x, y), [-290, -368, 290, -44], 40, COAT, r, { flow: (x) => -x * 0.0034 });
    within(c, P("M-360,-490 h720 v520 h-720 Z"), () => { c.globalCompositeOperation = "source-atop"; const g = c.createRadialGradient(0, -190, 60, 0, -190, 330); g.addColorStop(0, "rgba(16,6,24,.8)"); g.addColorStop(0.5, "rgba(16,6,24,.4)"); g.addColorStop(1, "rgba(16,6,24,0)"); c.fillStyle = g; c.fillRect(-360, -490, 720, 520); c.globalCompositeOperation = "source-over"; });
    underAll(c, -190, 0, 0.62);
  });
  /* seams of fire between the slabs, seen as it grows angry */
  const seams = sprite([-312, -466, 624, 484], S, (c) => { c.lineCap = "round"; const q = mulberry32(5); for (const [wd, k] of [[11, "rgba(255,80,20,.35)"], [5, "rgba(255,130,40,.9)"], [2, "#ffe7a8"]]) { const z = mulberry32(5); c.strokeStyle = k; c.lineWidth = wd; c.beginPath(); for (const [x0, y0, a0, n] of [[-140, -366, 1.9, 7], [-74, -380, 1.8, 5], [74, -380, 1.3, 5], [140, -366, 1.2, 7], [-250, -180, 0.4, 4], [250, -180, 2.7, 4], [-90, -40, -1.2, 3], [90, -40, -1.9, 3]]) { let x = x0, y = y0, a = a0; c.moveTo(x, y); for (let i = 0; i < n; i++) { a += (z() - 0.5) * 1.2; x += Math.cos(a) * 21; y += Math.sin(a) * 21; c.lineTo(x, y); } } c.stroke(); } q(); });
  const leg = (side) => sprite([10, -290, 260, 302], S, (c) => {
    const p = P("M72,-190 C66,-250 110,-272 156,-270 C214,-268 244,-232 236,-176 C228,-120 206,-90 202,-40 L84,-40 C84,-90 74,-130 72,-190 Z"); form(c, p, DARK, { d: 14, lx: side, light: 1.3 }); coat(c, (x, y) => c.isPointInPath(p, (x - 10) * S, (y + 290) * S), [66, -262, 244, -72], 33, COAT, r, { flow: (x) => (150 - x) * 0.003, v0: 0.8, v1: 1.24 });
    c.save(); c.globalCompositeOperation = "source-atop"; const g = c.createLinearGradient(80, 0, 236, 0); g.addColorStop(0, "rgba(14,6,22,.62)"); g.addColorStop(0.5, "rgba(14,6,22,0)"); g.addColorStop(1, "rgba(14,6,22,.3)"); c.fillStyle = g; c.fillRect(10, -290, 260, 270); c.restore(); underAll(c, -150, -20, 0.55);
    /* a band of iron, and the hoof: a key */
    const b = P("M76,-58 C110,-46 176,-46 210,-58 L212,-34 C176,-22 110,-22 74,-34 Z"); form(c, b, BRASS, { d: 6 }); for (const x of [92, 143, 194]) { c.fillStyle = tint(BRASS, 0.45); ell(c, x, -38, 3.6); c.fillStyle = tint(BRASS, 1.5); ell(c, x - 1, -39.4, 2); }
    c.save(); c.translate(143, 4 - 22); keycap(c, 148, 62, { col: "#6b5a78", rand: mulberry32(7 + side), wear: 2 }); c.restore();
  });
  const legL = leg(1), legR = leg(-1);
  const headP = P("M-86,-62 C-96,-112 -48,-132 0,-132 C48,-132 96,-112 86,-62 C82,-30 62,-14 54,22 C50,46 56,70 48,92 C38,116 -38,116 -48,92 C-56,70 -50,46 -54,22 C-62,-14 -82,-30 -86,-62 Z"), FACE = "#7a5c70";
  const skull = sprite([-130, -150, 260, 270], S, (c) => {
    /* ears, under the horns */
    for (const s of [-1, 1]) { const p = P(`M${s * 74},-44 C${s * 100},-60 ${s * 126},-46 ${s * 128},-22 C${s * 108},-10 ${s * 84},-16 ${s * 72},-26 Z`); form(c, p, COAT, { d: 5 }); c.fillStyle = "#3a2030"; c.fill(P(`M${s * 82},-36 C${s * 98},-46 ${s * 114},-38 ${s * 120},-24 C${s * 106},-20 ${s * 92},-22 ${s * 82},-28 Z`)); }
    form(c, headP, FACE, { d: 14, light: 1.3 });
    within(c, headP, () => {
      /* the long arched nose, broad and lit down its middle */
      c.fillStyle = tint(FACE, 1.2); c.fill(P("M-30,-90 C-22,-40 -30,20 -34,64 L34,64 C30,20 22,-40 30,-90 Z")); c.fillStyle = tint(FACE, 1.5); c.fill(P("M-22,-90 C-14,-40 -20,20 -22,56 L-6,56 C-8,10 -6,-40 -10,-90 Z"));
      c.fillStyle = tint(FACE, 0.62); c.fill(P("M36,-90 C28,-40 36,20 38,70 L70,60 L90,-60 Z")); c.fillStyle = tint(FACE, 0.8); c.fill(P("M-36,-90 C-28,-40 -36,20 -38,70 L-70,60 L-90,-60 Z"));
      c.strokeStyle = tint(FACE, 0.42); c.lineWidth = 2.6; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) c.stroke(P(`M${s * 30},${-16 + i * 15} C${s * 40},${-10 + i * 15} ${s * 48},${-12 + i * 15} ${s * 60},${-22 + i * 13}`));
      for (let i = 0; i < 4; i++) c.stroke(P(`M-22,${2 + i * 11} Q0,${8 + i * 11} 22,${2 + i * 11}`)); });
    /* the leather of the nose: two comma nostrils and the cleft */
    { const n = P("M-42,66 C-40,50 -16,48 0,54 C16,48 40,50 42,66 C40,84 18,94 0,98 C-18,94 -40,84 -42,66 Z"); form(c, n, "#4a2c3c", { d: 6, light: 1.6 }); for (const s of [-1, 1]) { c.fillStyle = "#12060e"; c.fill(P(`M${s * 9},76 C${s * 10},62 ${s * 24},58 ${s * 34},64 C${s * 36},70 ${s * 30},74 ${s * 24},71 C${s * 20},76 ${s * 14},82 ${s * 9},76 Z`)); } c.strokeStyle = "#1c0a14"; c.lineWidth = 3; c.stroke(P("M0,80 L0,100")); }
    /* wool on its brow, falling between the horns */
    coat(c, (x, y) => Math.abs(x) < 78 - Math.max(0, y + 96) * 0.8, [-84, -128, 84, -66], 24, COAT, r, { flow: (x) => -x * 0.006, v0: 0.9, v1: 1.3 });
    for (const s of [-1, 1]) { c.fillStyle = "#170a18"; c.fill(P(`M${s * 28},-34 C${s * 36},-56 ${s * 66},-60 ${s * 76},-44 C${s * 68},-22 ${s * 40},-20 ${s * 28},-34 Z`)); }
    underAll(c, 20, 130, 0.42);
  });
  /* The ruff behind its head, long and heavy. */
  const ruff = sprite([-190, -190, 380, 380], S, (c) => { for (let ring = 3; ring >= 0; ring--) for (let i = 0, n = 26 - ring * 2; i < n; i++) { const a = (i / n) * TAU + ring * 0.13 + r() * 0.06, l = 96 - ring * 18; if (ring < 0) continue; lock(c, Math.cos(a) * l * 0.92, -10 + Math.sin(a) * l * 0.96, 52 + r() * 22, 30, a - Math.PI / 2 + 0.12, COAT, (0.98 - ring * 0.1) * (0.85 + r() * 0.35)); } underAll(c, 0, 170, 0.6); });
  const chin = sprite([-60, -10, 120, 100], S, (c) => { const p = P("M-40,0 C-42,30 -28,48 0,50 C28,48 42,30 40,0 Z"); form(c, p, FACE, { d: 8 }); for (let i = 0; i < 6; i++) { const x = -29 + i * 10; c.fillStyle = "#e9dcc0"; c.beginPath(); c.roundRect(x, -8, 9, 15, 2.4); c.fill(); rim(c, P(`M${x},-8 h9 v15 h-9 Z`), -3, 0, "#a08e70"); } for (const [x, l, a] of [[-14, 30, 0.2], [14, 30, -0.2], [-7, 40, 0.08], [7, 40, -0.08], [0, 46, 0]]) lock(c, x, 44, l, 13, a, COAT, 1.05); underAll(c, 10, 80, 0.5); });
  const ring = sprite([-34, -8, 68, 62], S, (c) => { c.strokeStyle = tint(BRASS, 0.45); c.lineWidth = 11; c.beginPath(); c.arc(0, 18, 23, -0.9, Math.PI + 0.9); c.stroke(); c.strokeStyle = BRASS; c.lineWidth = 7; c.stroke(); c.strokeStyle = tint(BRASS, 1.6); c.lineWidth = 2; c.beginPath(); c.arc(-1, 16.5, 24, 1.8, 3.4); c.stroke(); });
  /* A horn is a spiral that thins as it goes, ringed as it grew. */
  const horn = sprite([20, -210, 260, 270], S, (c) => {
    const at = (q) => { const a = -2.5 + q * 5.5, l = lerp(100, 34, q ** 0.8); return [154 + Math.cos(a) * l * 1.04, -72 + Math.sin(a) * l]; }, wd = (q) => lerp(34, 4, q ** 1.1), n = 64;
    const out = [], inn = []; for (let i = 0; i <= n; i++) { const q = i / n, [x, y] = at(q), [x2, y2] = at(q + 0.01), l = Math.hypot(x2 - x, y2 - y), nx = -(y2 - y) / l, ny = (x2 - x) / l, w = wd(q) * (1 + 0.035 * Math.sin(q * 80)); out.push([x - nx * w, y - ny * w]); inn.push([x + nx * w, y + ny * w]); }
    for (let i = n - 1; i >= 0; i--) { const q = i / n, k = q > 0.62 ? 1 : 1; const quad = [out[i], out[i + 1], inn[i + 1], inn[i]], ring = i % 5 === 0, up = clamp(0.5 - (at(q)[1] + 72) / 210); c.fillStyle = tint(BONE, (ring ? 0.62 + up * 0.2 : 0.74 + up * 0.44) * k); poly(c, quad); c.fill(); c.strokeStyle = c.fillStyle; c.lineWidth = 0.8; c.stroke(); const mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; c.fillStyle = tint(BONE, ring ? 0.94 : 1.18); poly(c, [mid(out[i], inn[i], 0.1), mid(out[i + 1], inn[i + 1], 0.1), mid(out[i + 1], inn[i + 1], 0.34), mid(out[i], inn[i], 0.34)]); c.fill(); c.fillStyle = tint(BONE, 0.5); poly(c, [mid(out[i], inn[i], 0.8), mid(out[i + 1], inn[i + 1], 0.8), inn[i + 1], inn[i]]); c.fill(); }
    c.globalCompositeOperation = "source-atop"; const g = c.createLinearGradient(0, -60, 0, 50); g.addColorStop(0, "rgba(255,96,30,0)"); g.addColorStop(1, "rgba(255,104,36,.42)"); c.fillStyle = g; c.fillRect(20, -60, 260, 120);
  });

  const A = armor(PLATES, S, seed), body = springs({ hx: [0, 40, 9], hy: [0, 46, 9], rot: [0, 40, 8], hs: [1, 60, 11], jaw: [0, 110, 14], lid: [0.2, 90, 14], brow: [0, 90, 13], lift: [0, 44, 11], down: [0, 26, 8], heat: [0, 18, 9], push: [0, 60, 10], rise: [1, 6, 4.8], ring: [0, 40, 3], look: [0, 40, 10] });
  let hitAt = -9, t = r() * 9, pose = "idle", blink = 2.4, shut = 0, anger = 0, wind = 0, flush = 0;
  const POSES = {
    idle: () => ({ hx: 0, hy: 0, rot: 0, hs: 1, jaw: 0, lid: 0.26 - anger * 0.14, brow: 0.2 + anger * 0.8, lift: 0, down: 0, heat: anger * 0.42, rise: 0 }),
    wind: () => ({ hx: -16, hy: -26 - wind * 14, rot: -0.09, hs: 0.95, jaw: 0.35 + wind * 0.4, lid: 0, brow: 1, lift: 0.6 + wind * 0.4, down: -0.05, heat: 0.6 + wind * 0.4, rise: 0 }),
    strike: () => ({ hx: 8, hy: 84, rot: 0.04, hs: 1.3, jaw: 1, lid: 0, brow: 1, lift: 0, down: 0.1, heat: 1, rise: 0 }),
    dazed: () => ({ hx: 14, hy: 58, rot: 0.2, hs: 1, jaw: 0.3, lid: 0.7, brow: -0.7, lift: 0, down: 0.14, heat: 0, rise: 0 }),
    reel: () => ({ hx: 26, hy: -46, rot: 0.24, hs: 0.93, jaw: 0.7, lid: 0.9, brow: -0.4, lift: 0, down: -0.04, heat: 0, rise: 0 }),
    fall: () => ({ hx: 10, hy: 122, rot: 0.14, hs: 1.02, jaw: 0.2, lid: 1, brow: -0.6, lift: 0, down: 1, heat: 0, rise: 0 }),
    lurk: () => ({ hx: 0, hy: 20, rot: 0, hs: 1.06, jaw: 0.12, lid: 0.3, brow: 0.9, lift: 0, down: 0, heat: 0.5, rise: 0 }),
  };
  const scar = (g, x, y, w) => { g.save(); g.translate(x, y); for (const [k, paint] of [[1.1, tint(DARK, 0.7)], [1, "#7d5f86"], [0.62, "#93749a"]]) { g.fillStyle = paint; g.beginPath(); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, q = w * k * (0.82 + 0.2 * Math.sin(i * 2.9 + w)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.88); } g.closePath(); g.fill(); } g.restore(); };
  const put = (g, on, side = 0) => { for (const q of A.plates) if (q.on === on && (!side || q.side === side)) { const o = PLATES[q.i], x = side ? side * o.x : o.x; if (q.gone && !o.paint) scar(g, x, o.y, q.h * 0.36); A.draw(g, q, x, o.y, o.a); } };
  /* Where a group of plates was last drawn; one just struck is drawn again,
     pushed in. */
  const at = (g, on, side = 0) => { const m = g.getTransform(); for (const q of A.plates) if (q.on === on && (!side || q.side === side)) { q.m = m; if (q.shove > 0 && !q.gone) A.draw(g, q, side ? side * PLATES[q.i].x : PLATES[q.i].x, PLATES[q.i].y, PLATES[q.i].a); } };
  const BODY = kept([-312, -466, 624, 484], S, (c, h) => { lay(c, mass); if (h > 0) { c.globalCompositeOperation = "lighter"; lay(c, seams, h); c.globalCompositeOperation = "source-over"; } put(c, "body"); });
  const legKept = (s) => kept([s > 0 ? 10 : -270, -290, 260, 302], S, (c) => { c.save(); c.scale(s, 1); lay(c, s > 0 ? legL : legR); c.restore(); put(c, "leg", s); }), LEGS = { 1: legKept(1), "-1": legKept(-1) };
  const RUFF = kept([-262, -196, 524, 366], S, (c) => { lay(c, ruff); for (const q of [-1, 1]) { c.save(); c.scale(q, 1); c.translate(-30, 16); lay(c, horn); c.restore(); } }), HEAD = kept([-130, -170, 260, 290], S, (c) => { lay(c, skull); put(c, "head"); });
  function eyes(g) {
    const heat = body.get("heat"), lid = clamp(Math.max(body.get("lid"), shut)), lx = body.get("look") * 8 + (reduced ? 0 : Math.sin(t * 0.9) * 0.8), ly = 2.4;
    for (const s of [-1, 1]) {
      g.save(); g.beginPath(); g.moveTo(s * 32, -35); g.quadraticCurveTo(s * 50, -58, s * 74, -43); g.quadraticCurveTo(s * 56, -22, s * 32, -35); g.clip();
      g.fillStyle = "#ffe2a0"; g.fillRect(s > 0 ? 28 : -78, -62, 50, 44); const q = g.createRadialGradient(s * 53 + lx, -40 + ly, 1, s * 53 + lx, -40 + ly, 14); q.addColorStop(0, heat > 0.5 ? "#ff4a1e" : "#ff9a2e"); q.addColorStop(1, heat > 0.5 ? "#a31a10" : "#a8480e"); g.fillStyle = q; ell(g, s * 53 + lx, -40 + ly, 12); g.fillStyle = "#1a0608"; g.beginPath(); g.roundRect(s * 53 + lx - 7.5, -43 + ly, 15, 6.4, 3); g.fill(); g.fillStyle = "#fff"; ell(g, s * 53 + lx - 4, -46 + ly, 3.4, 2.7);
      if (lid > 0.01) { g.fillStyle = tint(COAT, 0.8); g.fillRect(s > 0 ? 26 : -80, -64, 56, 6 + lid * 40); g.fillStyle = "#170a18"; g.fillRect(s > 0 ? 26 : -80, -60 + lid * 40, 56, 3); }
      g.restore();
      g.save(); g.translate(s * 50, -52); g.rotate(-s * (body.get("brow") * 0.34 - 0.04)); g.translate(0, body.get("brow") * 6); const p = new Path2D(); p.moveTo(-26, -9); p.quadraticCurveTo(0, -18, 28, -8); p.lineTo(26, 6); p.quadraticCurveTo(0, -3, -25, 5); p.closePath(); g.fillStyle = tint(DARK, 1); g.fill(p); g.strokeStyle = tint(COAT, 1.4); g.lineWidth = 2; g.stroke(P("M-25,-9 Q0,-18 27,-8")); g.restore();
    }
    if (heat > 0.3 && lid < 0.7) { g.save(); g.globalCompositeOperation = "lighter"; for (const s of [-1, 1]) { const e = g.createRadialGradient(s * 53, -40, 2, s * 53, -40, 52); e.addColorStop(0, `rgba(255,110,40,${0.6 * (heat - 0.2)})`); e.addColorStop(1, "rgba(255,80,20,0)"); g.fillStyle = e; g.fillRect(s * 53 - 52, -92, 104, 104); } g.restore(); }
  }
  function head(g, br) {
    const heat = body.get("heat"), j = clamp(body.get("jaw"), 0, 1.2), s = body.get("hs"), way = reduced ? 0 : Math.sin(t * 0.5) * 5;
    g.save(); g.translate(body.get("hx") + way, -236 + body.get("hy") + br * 4); g.rotate(body.get("rot") + (reduced ? 0 : Math.sin(t * 0.43) * 0.02)); g.scale(s, s);
    lay(g, RUFF(""));
    g.save(); g.translate(0, 74 + j * 26); if (j > 0.05) { g.fillStyle = heat > 0.4 ? "#ffb14e" : "#3a0f1c"; g.beginPath(); g.ellipse(0, -8 - j * 6, 34, 16 + j * 17, 0, 0, TAU); g.fill(); g.fillStyle = heat > 0.4 ? "#c23c1a" : "#1d070e"; g.beginPath(); g.ellipse(0, -14 - j * 6, 30, 10 + j * 10, 0, 0, TAU); g.fill(); } lay(g, chin); g.restore();
    lay(g, HEAD(A.key("head"))); eyes(g); g.save(); g.translate(0, 84); g.scale(0.9, 0.9); g.rotate(body.get("ring")); lay(g, ring); g.restore();
    at(g, "head"); const q = A.plates[11];
    if (!q.gone && heat > 0.02) { /* the lamp of the key, lit: it is about to strike */
      g.save(); g.translate(0, -98); g.scale(0.84, 0.84); const p = P("M0,-46 L40,-8 L20,-8 L20,42 C10,46 -10,46 -20,42 L-20,-8 L-40,-8 Z"); g.globalAlpha = clamp(heat); g.fillStyle = "#ff8a2a"; g.fill(p); g.globalAlpha = clamp(heat - 0.35); g.fillStyle = "#ffe0a4"; g.save(); g.scale(0.72, 0.72); g.fill(p); g.restore(); g.globalAlpha = clamp(heat); g.globalCompositeOperation = "lighter"; const e = g.createRadialGradient(0, 0, 8, 0, 0, 130); e.addColorStop(0, "rgba(255,150,60,.55)"); e.addColorStop(1, "rgba(255,110,30,0)"); g.fillStyle = e; g.fillRect(-130, -130, 260, 260); g.restore(); }
    g.restore();
  }
  return {
    armor: A, body, get t() { return t; }, get heat() { return body.get("heat"); }, get pose() { return pose; },
    to(name) { pose = name; if (name === "strike") body.kick({ hy: 160, hs: 0.5, lift: -4 }); if (name === "reel") body.kick({ hy: -170, rot: 0.8 }); },
    set({ anger: a = anger, wind: w = wind }) { anger = a; wind = w; },
    struck(q, k) { flush = Math.max(flush, 0.35 + k * 0.65); if (q) q.shove = 1; if (reduced || k < 0.1 || pose === "fall" || pose === "strike") return; /* a quick typist's blows push it once, not back and forth */ const fresh = Math.min(1, (t - hitAt) / 1.2) ** 2; hitAt = t; k *= 0.15 + 0.6 * fresh; const s = Math.sign(q ? PLATES[q.i].x * (q.side || 1) : 0) || (r() < 0.5 ? 1 : -1); body.kick({ hx: -s * 40 * k, rot: -s * 0.7 * k, hy: -80 * k, jaw: 1 + 1.5 * k, push: 130 * k, ring: s * 4 }); if (fresh > 0.9 && k > 0.4) shut = 0.7; },
    /* Made ahead, in a frame that is left out on a slow machine. */
    prep() { const h = Math.round(clamp(body.get("heat") * 1.15) * 2) / 2; BODY(`${h}${A.key("body")}`, h); HEAD(A.key("head")); LEGS[1](A.key("leg")); LEGS[-1](A.key("leg")); },
    /* Its eyes go to whoever struck last, -1 to 1 across the stage. */
    lookAt(v) { body.s.look.to = v; },
    enter(at = 1) { body.set({ rise: at }); },
    step(dt) { t += dt; flush = Math.max(0, flush - dt * 4.5); shut = Math.max(0, shut - dt * 5); blink -= dt; if (blink < 0) { blink = 2 + r() * 4; shut = 1; } body.go((POSES[pose] || POSES.idle)()); const hit = pose === "strike"; const low = pose === "fall"; for (const k of ["hy", "hs", "lift", "hx", "rot"]) { body.s[k].stiff = hit ? 210 : low ? 1.2 : k === "lift" ? 16 : 5; body.s[k].damp = hit ? 25 : low ? 2.2 : k === "lift" ? 8 : 4.6; } body.s.down.stiff = 1.2; body.s.down.damp = 2.2; body.step(dt, reduced); A.step(dt); },
    draw(g) {
      const br = reduced ? 0 : Math.sin(t * (1.1 + anger)), down = body.get("down"), push = body.get("push") * 0.06, rise = clamp(body.get("rise"), 0, 1.2), lift = clamp(body.get("lift"), 0, 1.2);
      g.save(); g.lineJoin = "round"; const z = 1 - rise * 0.3; g.scale(z, z); g.translate(0, -rise * 30);
      g.fillStyle = "rgba(10,2,10,.5)"; ell(g, 0, 2, 280, 24);
      g.save(); g.translate(0, down * 128 - push); g.scale(1 + br * 0.006, 1 + br * 0.012 - down * 0.06); const h = Math.round(clamp(body.get("heat") * 1.15) * 2) / 2; lay(g, BODY(`${h}${A.key("body")}`, h)); at(g, "body"); g.restore();
      for (const s of [-1, 1]) { const up = s > 0 ? lift : 0; g.save(); g.translate(s * (up * 14 + down * 34), -up * 74); g.scale(1, 1 - clamp(down) * 0.52); lay(g, LEGS[s](A.key("leg"))); at(g, "leg", s); g.restore(); }
      head(g, br); g.restore(); this.k = [z, rise];
    },
    /* Where a plate is: as it was last drawn, put back into the beast's units
       by the stage, which knows its own transform. */
    where(q) { const o = PLATES[q.i]; return { m: q.m, x: (q.side || 1) * o.x, y: o.y, a: o.a }; },
    mouth() { return [body.get("hx"), -130 + body.get("hy")]; }, snout() { return [body.get("hx"), -170 + body.get("hy")]; },
    hoof: () => [143, 0], get flush() { return flush; }, get breath() { return Math.sin(t * (1.1 + anger)); },
  };
}
