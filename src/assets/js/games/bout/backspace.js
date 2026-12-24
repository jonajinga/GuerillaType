/* The Backspace: a river serpent that has eaten the keys of a drowned lock
   and wears them. Its head is the wedge of the key it is named for, its
   armor is copper keycaps gone green, and it eats letters: its jaw opens
   all the while its bite comes on, so that the open mouth is the clock.

   Units: the head's hinge is at 0, 0 and it faces left; about 330 units from
   hinge to snout. The body is drawn from the water's line. */
import { P, form, rim, within, sprite, lay, ell, poly, tint, mulberry32, lerp, clamp, TAU } from "./lit.js";
import { springs, armor, kept } from "./beast.js";

const HIDE = "#2f6169", BELLY = "#77765a", COPPER = "#ad5a34", MOSS = "#69b09a", MOUTH = "#7d1f37", TOOTH = "#cfc7a8", HORN = "#9a8f6c";
const SKULL = "M74,-66 C44,-100 -8,-124 -46,-122 C-78,-120 -94,-108 -114,-96 C-142,-80 -178,-76 -214,-72 C-246,-69 -262,-86 -288,-84 C-314,-80 -332,-60 -336,-36 C-338,-18 -332,-2 -318,6 C-307,1 -300,-9 -286,-9 C-262,-9 -250,7 -226,5 C-200,2 -190,-11 -164,-9 C-136,-6 -120,15 -92,15 C-60,15 -40,6 -10,24 C20,42 52,52 78,44 C96,10 96,-36 74,-66 Z";
const JAW = "M34,8 C-20,16 -60,24 -100,24 C-150,21 -200,7 -250,10 C-280,10 -298,4 -308,-4 C-320,12 -318,34 -298,46 C-262,62 -200,62 -150,76 C-100,90 -40,98 14,84 C48,72 56,36 34,8 Z";
/* What breaks first is on the back; the face is last. */
const PLATES = [
  { on: "back", x: 214, y: -58, a: 0.62, w: 74, h: 66, legend: "E" }, { on: "back", x: 150, y: -92, a: 0.28, w: 78, h: 68, legend: "T" }, { on: "back", x: 84, y: -96, a: -0.12, w: 74, h: 66, legend: "A" },
  { on: "neck", t: 0.14, w: 70, h: 62, legend: "O" }, { on: "neck", t: 0.36, w: 66, h: 58, legend: "N" }, { on: "neck", t: 0.57, w: 60, h: 54, legend: "I" }, { on: "neck", t: 0.77, w: 54, h: 48, legend: "S" },
  { on: "head", x: -258, y: -86, a: 0.1, w: 40, h: 32 }, { on: "head", x: -208, y: -82, a: -0.1, w: 48, h: 38 }, { on: "head", x: -150, y: -92, a: -0.24, w: 56, h: 44 },
  { on: "head", x: 8, y: -102, a: 0.32, w: 88, h: 56 }, { on: "head", x: 14, y: -8, a: 0.06, w: 78, h: 72, legend: "×" },
].map((q) => ({ col: COPPER, moss: MOSS, ...q }));

const fang = (c, x, y, l, w, lean = 0, up = 1) => { const p = new Path2D(); p.moveTo(x - w / 2, y); p.quadraticCurveTo(x - w * 0.34 + lean * 0.4, y + up * l * 0.6, x + lean, y + up * l); p.quadraticCurveTo(x + w * 0.5 + lean * 0.4, y + up * l * 0.5, x + w / 2, y); p.closePath(); c.fillStyle = TOOTH; c.fill(p); rim(c, p, -w * 0.4, 0, "#a68f62", 0.9); };
/* Scales, smaller toward the edges, each with a lit lip. */
function scales(c, path, [x0, y0, x1, y1], q, col) { within(c, path, () => { for (let y = y0, r = 0; y < y1; y += q * 0.62, r++) for (let x = x0 + (r % 2) * q * 0.5; x < x1; x += q) { c.strokeStyle = tint(col, 0.62); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, q * 0.52, 0.15, Math.PI - 0.15); c.stroke(); c.strokeStyle = tint(col, 1.22); c.globalAlpha = 0.5; c.lineWidth = 0.9; c.beginPath(); c.arc(x, y - 1.6, q * 0.5, 0.5, Math.PI - 0.9); c.stroke(); c.globalAlpha = 1; } }); }

export function createBackspace({ scale = 1, seed = 11, reduced = false } = {}) {
  const S = Math.min(2.4, scale), r = mulberry32(seed);
  /* ---- its parts, painted once ---- */
  const skullP = P(SKULL), jawP = P(JAW);
  const skull = sprite([-352, -150, 460, 220], S, (c) => {
    for (const [x, y, l, w, k] of [[-306, 2, 36, 15, -5], [-280, -6, 14, 9, 0], [-240, 4, 30, 13, -3], [-216, 3, 17, 10, 0], [-182, -8, 15, 9, 1], [-150, -6, 17, 9, 1], [-120, 9, 26, 12, 2], [-94, 14, 20, 11, 3], [-68, 12, 14, 9, 3]]) fang(c, x, y - 4, l + 4, w, k);
    form(c, skullP, HIDE, { d: 11, light: 1.3 });
    scales(c, P("M80,-70 L-60,-120 L-130,-80 L-100,20 L80,50 Z"), [-140, -120, 100, 60], 17, HIDE);
    /* the lip, the nostril, and the long cheek muscle under the eye */
    within(c, skullP, () => {
      c.strokeStyle = tint("#a85a52", 0.9); c.lineWidth = 9; c.stroke(P("M-330,0 C-307,1 -300,-9 -286,-9 C-262,-9 -250,7 -226,5 C-200,2 -190,-11 -164,-9 C-136,-6 -120,15 -92,15 C-60,15 -40,6 -10,24"));
      c.strokeStyle = tint(HIDE, 0.5); c.lineWidth = 3; c.stroke(P("M-128,-52 C-96,-26 -60,-30 -34,-8 M-300,-44 C-270,-30 -230,-40 -196,-34 M-196,-34 C-170,-30 -150,-46 -128,-52"));
      c.strokeStyle = tint(HIDE, 1.35); c.globalAlpha = 0.6; c.lineWidth = 1.6; c.stroke(P("M-128,-55 C-96,-29 -60,-33 -34,-11 M-300,-47 C-270,-33 -230,-43 -196,-37")); c.globalAlpha = 1;
      const g = c.createLinearGradient(0, -20, 0, 40); g.addColorStop(0, "rgba(8,18,26,0)"); g.addColorStop(1, "rgba(8,18,26,.5)"); c.fillStyle = g; c.fillRect(-360, -30, 480, 80);
    });
    c.fillStyle = "#0b161c"; ell(c, -308, -56, 11, 6, -0.5); c.strokeStyle = tint(HIDE, 1.5); c.lineWidth = 2; c.beginPath(); c.arc(-308, -57, 12, Math.PI * 1.02, Math.PI * 1.75); c.stroke();
    /* the socket and the brow that stands over it */
    c.fillStyle = tint(HIDE, 0.34); c.fill(P("M-118,-74 C-100,-94 -66,-92 -48,-72 C-62,-54 -100,-52 -118,-74 Z"));
  });
  const brow = sprite([-150, -132, 130, 80], S, (c) => { const p = P("M-140,-84 C-118,-104 -78,-116 -36,-104 C-34,-94 -36,-86 -42,-80 C-72,-92 -106,-88 -132,-72 Z"); form(c, p, HIDE, { d: 6, light: 1.5 }); });
  const jaw = sprite([-330, -40, 400, 150], S, (c) => {
    for (const [x, y, l, w, k] of [[-296, 4, 28, 13, -3], [-264, 12, 17, 9, 0], [-204, 10, 22, 11, 1], [-164, 17, 17, 9, 1], [-134, 24, 15, 9, 2], [-104, 26, 12, 8, 2]]) fang(c, x, y, l, w, k, -1);
    form(c, jawP, BELLY, { d: 9, dark: 0.66, light: 1.2 });
    within(c, jawP, () => { c.fillStyle = tint(HIDE, 1); c.fill(P("M60,-10 C-20,6 -60,14 -100,16 C-150,14 -200,2 -250,6 L-330,-10 L-330,20 C-250,34 -180,30 -120,44 C-60,58 0,60 60,46 Z")); c.strokeStyle = tint(HIDE, 1.4); c.lineWidth = 2; c.stroke(P("M34,8 C-20,16 -60,24 -100,24 C-150,21 -200,7 -250,10 C-280,10 -298,4 -308,-4"));
      c.strokeStyle = tint(BELLY, 0.6); c.lineWidth = 2.2; for (let i = 0; i < 9; i++) { const x = -278 + i * 34; c.stroke(P(`M${x},${36 + i * 1.6} Q${x - 9},${54 + i * 3} ${x + 4},${76 + i * 4}`)); }
      c.fillStyle = "rgba(20,14,20,.32)"; c.fillRect(-340, 66, 420, 60); });
  });
  const tongue = sprite([-270, -30, 290, 60], S, (c) => { const p = P("M10,10 C-60,-8 -150,-16 -226,4 C-240,8 -262,2 -262,-6 C-250,-2 -244,0 -236,-2 C-160,-28 -60,-20 14,-6 Z"); form(c, p, "#c5525f", { d: 5 }); });
  const horn = (len, k) => sprite([-20, -90, len + 40, 110], S, (c) => { const p = P(`M0,8 C${len * 0.3},6 ${len * 0.75},-16 ${len},-78 C${len * 0.6},-44 ${len * 0.3},-30 -4,-22 Z`); form(c, p, k, { d: 7 }); within(c, p, () => { c.strokeStyle = tint(k, 0.55); c.lineWidth = 2; for (let i = 1; i < 9; i++) { const x = (i * len) / 10; c.beginPath(); c.moveTo(x - 6, 20); c.quadraticCurveTo(x + 6, -20 - i * 4, x - 6, -60 - i * 4); c.stroke(); } }); });
  const hornA = horn(136, HORN), hornB = horn(112, tint(HORN, 0.6).replace(/rgba\((\d+),(\d+),(\d+).*/, (_, a, b, d) => "#" + [a, b, d].map((v) => Number(v).toString(16).padStart(2, "0")).join("")));
  /* its back, out of the water, and the ridge that runs down to the tail */
  const backP = P("M-20,30 C-10,-34 40,-82 118,-88 C200,-92 262,-44 292,30 Z");
  const back = sprite([-40, -120, 360, 160], S, (c) => { form(c, backP, HIDE, { d: 16, light: 1.3 }); scales(c, backP, [-30, -100, 310, 40], 24, HIDE); within(c, backP, () => { const g = c.createLinearGradient(0, -60, 0, 30); g.addColorStop(0, "rgba(6,16,26,0)"); g.addColorStop(1, "rgba(6,16,26,.75)"); c.fillStyle = g; c.fillRect(-60, -100, 400, 140); }); });
  const coil = sprite([-10, -70, 180, 90], S, (c) => { const p = P("M0,20 C10,-30 50,-56 84,-54 C120,-52 150,-24 160,20 Z"); form(c, p, HIDE, { d: 12, light: 1.3 }); scales(c, p, [0, -60, 170, 24], 19, HIDE); for (const [x, y, a] of [[44, -42, -0.5], [84, -56, 0], [122, -42, 0.5]]) { c.save(); c.translate(x, y); c.rotate(a); const q = P("M-14,8 L0,-22 L14,8 Z"); form(c, q, COPPER, { d: 4 }); c.restore(); } within(c, p, () => { const g = c.createLinearGradient(0, -40, 0, 20); g.addColorStop(0, "rgba(6,16,26,0)"); g.addColorStop(1, "rgba(6,16,26,.75)"); c.fillStyle = g; c.fillRect(-10, -70, 180, 90); }); });
  /* its hand, on the stone: four claws */
  const hand = sprite([-90, -50, 170, 110], S, (c) => { const arm = P("M70,44 C66,6 40,-30 4,-34 C-26,-36 -46,-20 -50,0 C-20,2 10,14 24,50 Z"); form(c, arm, HIDE, { d: 9, light: 1.35 }); scales(c, arm, [-60, -40, 80, 60], 14, HIDE); for (const [x, y, a] of [[-46, -8, -0.1], [-32, 2, 0], [-14, 6, 0.1], [6, 14, 0.24]]) { c.save(); c.translate(x, y); c.rotate(a); const f = P("M10,-14 C-6,-16 -20,-8 -24,4 C-20,10 -4,10 10,6 Z"); form(c, f, HIDE, { d: 4, light: 1.4 }); const n = P("M-20,-2 C-32,0 -38,10 -38,22 C-32,14 -22,12 -14,8 Z"); form(c, n, HORN, { d: 3 }); c.restore(); } });

  const A = armor(PLATES, S, seed), body = springs({ x: [0, 34, 8], y: [0, 34, 8], rot: [0, 46, 8], jaw: [0.06, 34, 11], lid: [0.2, 90, 14], brow: [0, 90, 13], fin: [0.3, 14, 7], coil: [0, 14, 7.4], rise: [-1, 6, 4.8], heat: [0, 20, 9], look: [0, 60, 12] });
  let lite = false, hitAt = -9, t = r() * 9, pose = "idle", blink = 3, shut = 0, anger = 0, flush = 0, bite = 0, sunk = 0, wind = 0, open = 0;

  /* What each pose asks: where the head goes, how it looks. */
  const POSES = {
    idle: () => ({ x: 0, y: 0, rot: 0, lid: 0.24 - anger * 0.12, brow: anger * 0.8, fin: 0.35 + anger * 0.35, coil: 0, rise: 0, heat: anger * 0.35 }),
    wind: () => ({ x: 34, y: -22, rot: 0.15, lid: 0.02, brow: 1, fin: 1, coil: 1, rise: 0, heat: 0.55 + wind * 0.45 }),
    strike: () => ({ x: -58, y: 46, rot: -0.1, lid: 0, brow: 1, fin: 1, coil: -0.7, rise: 0, heat: 1 }),
    dazed: () => ({ x: -18, y: 56, rot: -0.2, lid: 0.72, brow: -0.8, fin: 0, coil: 0.3, rise: 0, heat: 0 }),
    reel: () => ({ x: 60, y: -30, rot: 0.28, lid: 0.9, brow: -0.6, fin: 0.9, coil: 0.8, rise: 0, heat: 0 }),
    fall: () => ({ x: -10, y: 190, rot: -0.44, lid: 1, brow: -0.6, fin: 0, coil: 0.2, rise: -1.25, heat: 0 }),
    gone: () => ({ x: 0, y: 60, rot: 0, rise: -1.6, lid: 0.3, fin: 0, coil: 0, brow: 0, heat: 0 }),
    lurk: () => ({ x: -26, y: 196, rot: 0.02, lid: 0.34, brow: 0.5, fin: 0, coil: 0, rise: -0.2, heat: 0.2 }),
  };
  /* The neck: from the water up and over to the head. */
  const HEAD = [-4, -196];
  function shape() {
    const g = body.get, br = reduced ? 0 : Math.sin(t * (1.3 + anger * 0.9)), sway = reduced ? 0 : Math.sin(t * 0.53) * 7, up = -g("rise") * 330;
    const hx = HEAD[0] + g("x") + sway, hy = HEAD[1] + g("y") + br * 4 + up, rot = g("rot") + (reduced ? 0 : Math.sin(t * 0.7 + 1) * 0.022) - 0.05;
    const c = Math.cos(rot), s = Math.sin(rot), J = [hx + 52 * c + 14 * s, hy + 52 * s - 14 * c], co = g("coil");
    return { hx, hy, rot, up, br, pts: [[190, 40 + up], [262 + co * 34, -130 + up * 0.9 - co * 6], [J[0] + 156 * c + co * 20, J[1] + 156 * s - 70 - co * 16], J] };
  }
  const bez = (p, q) => { const m = 1 - q, a = m * m * m, b = 3 * m * m * q, c = 3 * m * q * q, d = q * q * q, x = a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], y = a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1], tx = 3 * m * m * (p[1][0] - p[0][0]) + 6 * m * q * (p[2][0] - p[1][0]) + 3 * q * q * (p[3][0] - p[2][0]), ty = 3 * m * m * (p[1][1] - p[0][1]) + 6 * m * q * (p[2][1] - p[1][1]) + 3 * q * q * (p[3][1] - p[2][1]), l = Math.hypot(tx, ty) || 1; return [x, y, tx / l, ty / l]; };
  let N = 14; const wide = (q, br) => lerp(74, 50, q) * (1 + Math.sin(q * Math.PI) * 0.05 * (1 + br));
  function neck(g, sh) {
    const row = []; for (let i = 0; i <= N; i++) row.push([...bez(sh.pts, i / N), wide(i / N, sh.br)]);
    /* sides: a is the outer, armored edge; b the throat */
    const at = (i, k) => { const [x, y, tx, ty, w] = row[i]; return [x + ty * w * k, y - tx * w * k]; };
    const strip = (k0, k1, paint) => { g.fillStyle = paint; g.beginPath(); for (let i = 0; i <= N; i++) { const [x, y] = at(i, k0); i ? g.lineTo(x, y) : g.moveTo(x, y); } for (let i = N; i >= 0; i--) g.lineTo(...at(i, k1)); g.closePath(); g.fill(); };
    strip(-1, 1, tint(HIDE, 1)); strip(-1, -0.72, tint(HIDE, 0.55)); strip(-0.73, -0.4, tint(HIDE, 0.78)); strip(0.16, 0.44, tint(HIDE, 1.2));
    strip(0.43, 1, tint(BELLY, 0.92)); if (!lite) strip(0.43, 0.56, tint(BELLY, 0.62)); strip(0.84, 1, tint(BELLY, 1.12));
    g.strokeStyle = tint(BELLY, 0.5); g.lineWidth = 2; g.beginPath(); for (let i = 1; i < N; i++) { const [a, b] = at(i, 0.46), [c, d] = at(Math.min(N, i), 1); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 3, (b + d) / 2 + 7, c, d); } g.stroke();
    if (!lite) { g.strokeStyle = tint(HIDE, 0.6); g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < N; i++) for (let k = -0.6; k < 0.4; k += 0.3) { const [x, y] = at(i, k + (i % 2) * 0.15), [, , tx, ty] = row[i]; g.moveTo(x - ty * 7, y + tx * 7); g.quadraticCurveTo(x + tx * 9, y + ty * 9, x + ty * 7, y - tx * 7); } g.stroke(); }
    for (const q of A.plates) if (q.on === "neck") { const [x, y, tx, ty] = bez(sh.pts, q.t), w = wide(q.t, sh.br) * 0.78; if (q.gone) scar(g, x - ty * w * 0.7, y + tx * w * 0.7, q.w * 0.42); A.draw(g, q, x - ty * w, y + tx * w, Math.atan2(ty, tx) + Math.PI / 2 + 1.57); }
  }
  /* Where a plate was: pale new hide, ragged at the edge. */
  const scar = (g, x, y, w) => { g.save(); g.translate(x, y); for (const [k, paint] of [[1.12, tint(HIDE, 0.55)], [1, "#4c8583"], [0.66, "#5f9a92"]]) { g.fillStyle = paint; g.beginPath(); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, q = w * k * (0.82 + 0.2 * Math.sin(i * 2.9 + w)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.84); } g.closePath(); g.fill(); } g.strokeStyle = "rgba(40,80,84,.7)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-w * 0.5, -w * 0.1); g.lineTo(-w * 0.1, w * 0.1); g.lineTo(w * 0.1, -w * 0.16); g.lineTo(w * 0.5, w * 0.06); g.stroke(); g.restore(); };
  /* The frill behind its jaw: five spines and the skin between them. It is
     how the beast's temper is read from across the room. */
  function frill(g, spread, back) {
    const n = 6, a0 = -1.32, a1 = 0.5, tip = []; for (let i = 0; i < n; i++) { const q = i / (n - 1), a = lerp(lerp(-0.62, 0.0, q), lerp(a0, a1, q), spread), l = (112 + 44 * Math.sin(q * Math.PI)) * (0.72 + spread * 0.42) * (back ? 0.86 : 1); tip.push([52 + Math.cos(a) * l, -26 + Math.sin(a) * l, a]); }
    g.beginPath(); g.moveTo(36, -30); g.lineTo(tip[0][0], tip[0][1]); for (let i = 1; i < n; i++) { const [x0, y0] = tip[i - 1], [x1, y1] = tip[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2; g.quadraticCurveTo(lerp(mx, 52, 0.2), lerp(my, -26, 0.2), x1, y1); } g.lineTo(40, 26); g.closePath();
    const q = g.createRadialGradient(46, -20, 20, 46, -20, 170); q.addColorStop(0, back ? "#1f4a50" : "#2f7f7c"); q.addColorStop(0.55, back ? "#7a3f2e" : "#b06234"); q.addColorStop(1, back ? "#8a5e33" : "#cf9448"); g.fillStyle = q; g.globalAlpha = 0.95; g.fill(); g.globalAlpha = 1;
    g.lineCap = "round"; for (const [x, y] of tip) { g.strokeStyle = back ? "#5b4a36" : "#3a2a26"; g.lineWidth = 5; g.beginPath(); g.moveTo(46, -22); g.lineTo(x, y); g.stroke(); g.strokeStyle = back ? "#7a6848" : "#c4b385"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(46, -23); g.lineTo(x, y - 1); g.stroke(); }
  }
  const frills = new Map();
  /* The frill at a tenth of its spread, kept. */
  const frillAt = (g, f, back) => { const k = Math.round(f * 10), id = k * 2 + (back ? 1 : 0); let p = frills.get(id); if (!p) frills.set(id, (p = sprite([20, -210, 220, 320], S, (c) => frill(c, k / 10, back)))); lay(g, p); };
  const heads = (on) => { for (const q of A.plates) if (q.on === "head" && (q.i === 11) === on) q.o = PLATES[q.i]; return A.plates.filter((q) => q.on === "head" && (q.i === 11) === on); };
  const HEADK = kept([-352, -190, 560, 262], S, (c) => { c.save(); c.translate(46, -92); c.rotate(0.1); lay(c, hornB); c.restore(); lay(c, skull); for (const q of heads(false)) { if (q.gone) scar(c, q.o.x, q.o.y, q.h * 0.4); A.draw(c, q, q.o.x, q.o.y, q.o.a); } if (A.plates[11].gone) scar(c, PLATES[11].x, PLATES[11].y, 30); c.save(); c.translate(50, -88); lay(c, hornA); c.restore(); });
  const BACKK = kept([-40, -136, 360, 178], S, (c) => { lay(c, back); for (const q of A.plates) if (q.on === "back") { const o = PLATES[q.i]; if (q.gone) scar(c, o.x, o.y + 6, q.w * 0.34); A.draw(c, q, o.x, o.y, o.a); } });
  function eye(g) {
    const heat = body.get("heat"), lid = clamp(Math.max(body.get("lid"), shut)), dead = pose === "fall", c = [-84, -73];
    g.save(); g.beginPath(); g.moveTo(-114, -73); g.quadraticCurveTo(-86, -97, -54, -73); g.quadraticCurveTo(-84, -55, -114, -73); g.clip();
    g.fillStyle = heat > 0.5 ? "#ffd98a" : "#f7e6b0"; g.fillRect(-120, -100, 70, 50); const q = g.createRadialGradient(c[0], c[1], 2, c[0], c[1], 20); q.addColorStop(0, heat > 0.45 ? "#ff5a2a" : "#ffb52e"); q.addColorStop(1, heat > 0.45 ? "#b81f14" : "#c06a10"); g.fillStyle = q; const lx = -4 + body.get("look") * 5; ell(g, c[0] + lx, c[1] + 2, 15, 15); g.fillStyle = "#12060a"; ell(g, c[0] + lx - 1, c[1] + 2, pose === "dazed" ? 8 : 3.6 + (1 - heat) * 1.6, 13); g.fillStyle = "rgba(255,255,255,.9)"; ell(g, c[0] + lx - 6, c[1] - 5, 3.4, 2.6);
    if (lid > 0.01) { g.fillStyle = tint(HIDE, 0.95); g.fillRect(-124, -104, 90, 10 + lid * 44); g.strokeStyle = tint(HIDE, 0.45); g.lineWidth = 3; g.beginPath(); g.moveTo(-120, -94 + lid * 44); g.lineTo(-44, -94 + lid * 44); g.stroke(); }
    g.restore(); if (dead) return;
    if (heat > 0.3 && lid < 0.7) { g.save(); g.globalCompositeOperation = "lighter"; const e = g.createRadialGradient(-86, -74, 2, -86, -74, 62); e.addColorStop(0, `rgba(255,110,50,${0.5 * (heat - 0.2)})`); e.addColorStop(1, "rgba(255,80,30,0)"); g.fillStyle = e; g.fillRect(-150, -140, 130, 130); g.restore(); }
  }
  function head(g, sh) {
    const j = clamp(body.get("jaw"), 0, 1.2), f = clamp(body.get("fin"), 0, 1.15), heat = body.get("heat");
    g.save(); g.translate(sh.hx, sh.hy); g.rotate(sh.rot);
    g.save(); g.translate(10, -12); frillAt(g, f * 0.86, true); g.restore();
    const ja = j * 0.66 - 0.075;
    if (j > 0.02) { /* the inside of its mouth, lit from its throat as the strike comes */
      const c = Math.cos(-ja), s = Math.sin(-ja), at = (x, y) => [x * c - y * s, x * s + y * c]; const [bx, by] = at(-236, 14), [mx, my] = [(-236 + bx) / 2, by / 2]; g.beginPath(); g.moveTo(40, 0); g.lineTo(-90, 6); g.lineTo(-236, -4); g.quadraticCurveTo(lerp(mx, 0, 0.36 + j * 0.3), my, bx, by); g.lineTo(...at(-100, 30)); g.lineTo(...at(20, 50)); g.closePath(); const m = g.createLinearGradient(30, 20, -230, 40); m.addColorStop(0, heat > 0.4 ? `rgba(224,${Math.round(130 - heat * 44)},52,1)` : "#2a0a18"); m.addColorStop(0.3, heat > 0.4 ? "#a03020" : "#4e1226"); m.addColorStop(1, MOUTH); g.fillStyle = m; g.fill();
    }
    g.save(); g.rotate(-ja); if (j > 0.06) { g.save(); g.translate(0, 18); g.rotate(ja * 0.35); lay(g, tongue); g.restore(); } lay(g, jaw); g.restore();
    lay(g, HEADK(A.key("head")));
    if (heat > 0.4 && j > 0.1) { g.save(); g.globalCompositeOperation = "lighter"; const e = g.createRadialGradient(-60, 40, 6, -60, 40, 190); e.addColorStop(0, `rgba(255,150,60,${0.42 * (heat - 0.3) * j})`); e.addColorStop(1, "rgba(255,120,40,0)"); g.fillStyle = e; g.fillRect(-250, -120, 380, 330); g.restore(); }
    eye(g); g.save(); g.translate(-90, -84); g.rotate(-body.get("brow") * 0.2); g.translate(90, 84 + body.get("brow") * 7); lay(g, brow); g.restore();
    for (const q of heads(false)) if (q.shove > 0 && !q.gone) A.draw(g, q, q.o.x, q.o.y, q.o.a);
    g.save(); g.translate(14, 6); frillAt(g, f, false); g.restore();
    { const q = A.plates[11], o = PLATES[11]; if (!q.gone) A.draw(g, q, o.x, o.y, o.a); }
    g.restore();
  }

  return {
    armor: A, body, get t() { return t; }, get heat() { return body.get("heat"); },
    get pose() { return pose; },
    to(name) { pose = name; if (name === "strike") body.kick({ x: -180, y: 100 }); if (name === "reel") body.kick({ x: 150, rot: 0.5 }); },
    set({ anger: a = anger, bite: b = bite, wind: w = wind }) { anger = a; bite = b; wind = w; },
    /* Struck: how hard, 0 to 1. */
    struck(q, k) { flush = Math.max(flush, 0.35 + k * 0.65); if (q) q.shove = 1; if (reduced || k < 0.1 || pose === "fall" || pose === "strike") return; /* a quick typist's blows push it once, not back and forth */ const fresh = Math.min(1, (t - hitAt) / 1.2) ** 2; hitAt = t; k *= 0.15 + 0.6 * fresh; body.kick({ x: 230 * k, rot: 1.5 * k, y: -80 * k, jaw: 1.5 * k, fin: 2 * k }); if (fresh > 0.9 && k > 0.4) shut = 0.7; },
    snap() { body.set({}); body.kick({ jaw: -14, rot: -0.7, x: -60 }); body.s.jaw.to = 0; open = -0.25; },
    /* Made ahead, in a frame that is left out on a slow machine. */
    prep() { lite = true; N = 8; HEADK(A.key("head")); BACKK(A.key("back")); },
    /* Its eyes go to whoever struck last, -1 to 1 across the stage. */
    lookAt(v) { body.s.look.to = v; },
    enter(at = -1.5) { body.set({ rise: at }); },
    step(dt) {
      t += dt; const p = (POSES[pose] || POSES.idle)(); flush = Math.max(0, flush - dt * 4.5); shut = Math.max(0, shut - dt * 5); open = Math.min(0, open + dt);
      blink -= dt; if (blink < 0) { blink = 2 + r() * 4; shut = 1; }
      p.jaw = pose === "strike" ? 0.85 : pose === "wind" ? 0.4 + wind * 0.3 : pose === "reel" ? 0.4 : pose === "dazed" ? 0.36 : pose === "fall" ? 0.4 : open < 0 ? 0 : 0.05 + bite * 0.62;
      body.go(p); /* out like a whip, back like a crane */ const hit = pose === "strike"; const down = pose === "fall"; for (const n of ["x", "y"]) { body.s[n].stiff = hit ? 210 : down ? 0.8 : 3.4; body.s[n].damp = hit ? 24 : down ? 1.8 : 3.8; } /* its jaw opens slowly and shuts at once, the one time */ body.s.jaw.stiff = open < 0 ? 120 : 34; body.s.jaw.damp = open < 0 ? 18 : 11; body.s.rise.stiff = down ? 0.42 : 4; body.s.rise.damp = down ? 1.3 : 4; body.s.rot.stiff = hit ? 90 : 9; body.s.rot.damp = hit ? 17 : 6;
      body.step(dt, reduced); A.step(dt);
    },
    /* In its own units, at the water's line. */
    draw(g) {
      const sh = shape(), dy = sh.up; g.lineJoin = "round";
      g.save(); g.translate(330, dy * 0.7 + (reduced ? 0 : Math.sin(t * 0.8 + 1) * 5)); lay(g, coil); g.restore();
      g.save(); g.translate(470, dy * 0.7 + (reduced ? 0 : Math.sin(t * 0.8) * 5)); g.scale(0.74, 0.74); lay(g, coil); g.restore();
      neck(g, sh);
      g.save(); g.translate(96, dy * 0.5 + 14 + sh.br * 2); lay(g, BACKK(A.key("back"))); for (const q of A.plates) if (q.on === "back") { const o = PLATES[q.i]; q.wx = o.x + 96; q.wy = o.y + dy * 0.5 + 14; if (q.shove > 0 && !q.gone) A.draw(g, q, o.x, o.y, o.a); } g.restore();
      head(g, sh); this.sh = sh;
    },
    hand,
    /* Where a plate is, in the beast's units. */
    where(q) { const sh = this.sh || shape(); if (q.on === "back") return [q.wx ?? q.x + 96, q.wy ?? q.y, q.a]; if (q.on === "neck") return [q.x, q.y, q.a || 0]; const o = PLATES[q.i], c = Math.cos(sh.rot), s = Math.sin(sh.rot); return [sh.hx + o.x * c - o.y * s, sh.hy + o.x * s + o.y * c, o.a + sh.rot]; },
    mouth() { const sh = this.sh || shape(), c = Math.cos(sh.rot), s = Math.sin(sh.rot); return [sh.hx - 190 * c - 30 * s, sh.hy - 190 * s + 30 * c]; },
    snout() { const sh = this.sh || shape(), c = Math.cos(sh.rot), s = Math.sin(sh.rot); return [sh.hx - 326 * c + 56 * s, sh.hy - 326 * s - 56 * c]; },
    get flush() { return flush; }, get breath() { return Math.sin(t * (1.3 + anger * 0.9)); },
  };
}
