/* The clearing, as a place for the scenery engine: planes from the far ridge
   to the ferns at the reader's feet, seen from low down, so that the wood
   stands over the camp and the sky shows through one gap.

   THE GROUND HAS DEPTH. A thing on the ground is at (X, D): X to the side
   and D away from the eye, in the same units. at(X, D) gives where it is in
   the ground plane and how large. The fire, the keeper and every creature
   are placed so; a creature at the trees is a quarter the size it is at the
   fire. */
import { strung, shade, poly, TAU } from "scenery/kit.js";
import { tone, trunk, leaves, spruce, bush, fern, tuft, rock, mushroom, flower, log, stump, woodpile, tent, kettle, mug, washing } from "./woods.js";

export const HZ = 280, RISE = 270, EYE = 380, FAR = 1500;
export const at = (X, D) => { const s = EYE / D; return { x: X * s, y: -HZ + RISE * s, s }; };
export const FIRE = { X: 30, D: 560 }, EDGE = 500;
export const CAMP = { tent: [-640, 980, 230], stump: [400, 830, 80], pile: [700, 1010, 140], seat: [290, 500, 260], kettle: [170, 590, 36], pack: [-330, 520, 64] };
const ring = (c, R, squash = 1) => { c.beginPath(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, q = at(FIRE.X + Math.cos(a) * R, Math.max(330, FIRE.D + Math.sin(a) * R * squash)); i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y); } c.closePath(); };

function ground(p) {
  const c = p.c, r = p.rand, top = at(0, FAR).y;
  /* grass, darker and bluer as it goes back */
  for (let i = 0; i < 30; i++) { const q = i / 29, y = top - 4 + (20 - top) * q ** 1.6; tone(p, shade("#4c7a40", 0.7 + q * 0.36)); c.fillRect(-p.half, y, p.half * 2, 40); }
  /* the path in from the wood, and the trodden earth round the fire */
  tone(p, "#5f5440"); c.beginPath(); for (const [X, D] of [[-110, FAR], [-70, 1140], [-140, 800], [-150, 600], [210, 600], [170, 800], [90, 1140], [70, FAR]]) { const q = at(X, D); c.lineTo(q.x, q.y); } c.closePath(); c.fill();
  tone(p, "#6b5a41"); ring(c, 232); c.fill(); tone(p, "#7c6848", { fire: 0.3 }); ring(c, 150); c.fill(); tone(p, "#4a3d30", { fire: 0.2 }); ring(c, 74); c.fill();
  /* pebbles and scuffs on the earth */
  for (let i = 0; i < 90; i++) { const a = r() * TAU, R = 80 + r() * 150, q = at(FIRE.X + Math.cos(a) * R, FIRE.D + Math.sin(a) * R); tone(p, i % 3 ? "#8a7654" : "#59493a", { fire: 0.4 }); c.beginPath(); c.ellipse(q.x, q.y, (2 + r() * 5) * q.s, (0.9 + r() * 1.4) * q.s, 0, 0, TAU); c.fill(); }
  /* where the firelight ends: pale stones, set there by the keeper */
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU + 0.05, D = FIRE.D + Math.sin(a) * EDGE, v = r(); if (D < 384) continue; const q = at(FIRE.X + Math.cos(a) * EDGE, D); tone(p, "#d9d6c8", { fire: 0.6, top: 1 }); c.beginPath(); c.ellipse(q.x, q.y - 2 * q.s, (9 + v * 5) * q.s, (5 + v * 3) * q.s, 0, 0, TAU); c.fill(); tone(p, "#8f8c84", { fire: -0.8 }); c.beginPath(); c.ellipse(q.x, q.y, (9 + v * 5) * q.s, 2.4 * q.s, 0, 0, Math.PI); c.fill(); }
  /* tufts, row on row, smaller as they go back */
  for (let D = FAR - 40; D > 372; D *= 0.955) { const reach = ((p.half + 20) * D) / EYE; for (let X = -reach + r() * 50; X < reach; X += 52) { const jx = (r() - 0.5) * 40, jd = (r() - 0.5) * D * 0.04, v = r(), R = Math.hypot(X + jx - FIRE.X, D + jd - FIRE.D), onPath = D > 590 && Math.abs(X + jx + 20) < 96; if (R < 240 || onPath || v < 0.3) { r(); r(); r(); r(); r(); r(); r(); r(); continue; } const q = at(X + jx, D + jd); tuft(p, q.x, q.y, (15 + v * 17) * q.s, v > 0.8 ? "#77a657" : "#5c8f4c"); } }
  /* the far edge: long grass against the wood, and the dark under the trees */
  for (let x = -p.half; x < p.half; x += 9) { const v = r(); tuft(p, x, top + 2 + v * 3, 9 + v * 9, v > 0.6 ? "#4f7f48" : "#3f6a40"); }
  { const gr = c.createLinearGradient(0, top - 4, 0, top + 34); gr.addColorStop(0, "rgba(3,6,14,.6)"); gr.addColorStop(1, "rgba(3,6,14,0)"); c.fillStyle = gr; c.globalCompositeOperation = "source-atop"; c.fillRect(-p.half, top - 16, p.half * 2, 52); c.globalCompositeOperation = "source-over"; }
  /* what the keeper brought, and what grows here */
  const put = (f, [X, D, s], ...more) => { const q = at(X, D); f(p, q.x, q.y, s * q.s, ...more); return q; }, fx = at(FIRE.X, FIRE.D).x;
  put(tent, CAMP.tent, { fx }); put(woodpile, CAMP.pile, { fx }); put(stump, CAMP.stump, { fx });
  for (const [X, D, s] of [[-700, 640, 30], [520, 600, 24], [-420, 1180, 34], [300, 1240, 30], [760, 520, 36], [-880, 800, 30]]) { const q = at(X, D); rock(p, q.x, q.y, s * q.s, { fx }); }
  for (const [X, D, s, k] of [[-640, 600, 22, "#c2513c"], [-668, 612, 15, "#c2513c"], [470, 640, 18, "#d9c08a"], [820, 700, 20, "#c2513c"], [-300, 980, 18, "#d9c08a"]]) { const q = at(X, D); mushroom(p, q.x, q.y, s * q.s, k); }
  for (let i = 0; i < 26; i++) { const X = (r() - 0.5) * 2200, D = 420 + r() * 900, v = r(); if (Math.hypot(X - FIRE.X, D - FIRE.D) < 260 || Math.abs(X + 20) < 110) continue; const q = at(X, D); flower(p, q.x, q.y, 20 * q.s, v > 0.5 ? "#f1e6b0" : "#c9b8e8"); }
  { const q = at(...CAMP.seat); log(p, q.x, q.y, CAMP.seat[2] * q.s, 30 * q.s, { fx, end: -1, mossy: true }); mug(p, q.x + 30 * q.s, q.y - 60 * q.s, 20 * q.s); }
  { const q = at(...CAMP.kettle); tone(p, "#7a7f8c", { fire: 0.3 }); c.beginPath(); c.ellipse(q.x, q.y, 40 * q.s, 9 * q.s, 0, 0, TAU); c.fill(); kettle(p, q.x, q.y - 4 * q.s, CAMP.kettle[2] * q.s * 1.4); }
}

/* The wood that stands round the clearing. */
function wood(p) {
  const c = p.c, r = p.rand, fx = 12;
  /* the dark behind the first trunks */
  tone(p, "#1e3a30", { fire: -0.6 }); c.fillRect(-p.half, -64, p.half * 2, 130);
  for (let x = -p.half; x < p.half; x += 64) { const v = r(); if (Math.abs(x + 4) < 150) continue; bush(p, x + v * 30, -2, 46 + v * 26, v > 0.5 ? "#33604a" : "#2b5440"); }
  const stand = [[-640, 78, 0.02], [-476, 52, -0.03], [-338, 66, 0.035], [338, 70, -0.03], [486, 50, 0.02], [632, 80, -0.015]];
  for (let x = 800; x < p.half + 80; x += 150) stand.push([x, 60 + ((x * 7) % 30), 0.01], [-x, 56 + ((x * 5) % 30), -0.01]);
  for (const [x, w, lean] of stand) trunk(p, x, 14, 580, w, { fx, lean, k: "#5a4638" });
  trunk(p, -226, 10, 580, 26, { fx, lean: 0.03, k: "#d9d6cc", birch: true, moss: 0, knot: false }); trunk(p, 232, 10, 580, 30, { fx, lean: -0.045, k: "#d9d6cc", birch: true, moss: 0, knot: false });
  /* a bough for the owl, the washing, and a string of small lamps */
  tone(p, "#5a4638", { fire: 0.5 }); poly(c, [[338, -296], [250, -318], [176, -314], [172, -309], [250, -308], [338, -280]]); c.fill();
  washing(p, -476, -150, -338, -158, 9); strung(p, -338, -262, 338, -268, 30, { n: 22 });
  /* the roof of leaves, open in the middle */
  for (let x = -p.half; x < p.half; x += 92) { const v = r(), gap = Math.max(0, 1 - Math.abs(x - 30) / 330), y = -520 - gap * 150 + v * 50; leaves(p, x, y, 88 + v * 34, v > 0.5 ? "#3a6648" : "#2f5a42", 10); if (gap < 0.5) leaves(p, x + 44, y + 96 + v * 30, 64 + v * 20, "#35604a", 8); else { r(); r(); r(); r(); r(); r(); r(); r(); r(); r(); r(); r(); r(); r(); r(); r(); } }
  leaves(p, -230, -474, 60, "#5f8f54", 8); leaves(p, 250, -500, 56, "#5f8f54", 8);
  for (let x = -p.half; x < p.half; x += 86) { const v = r(); if (Math.abs(x + 6) < 130) { r(); r(); r(); r(); r(); r(); r(); r(); continue; } fern(p, x + v * 40, -4, 46 + v * 24, { fx, n: 7 }); }
}
const firs = (rowY, hMin, hMax, step, k, gapAt = null) => (p) => { const c = p.c, r = p.rand; tone(p, shade(k, 0.6)); c.fillRect(-p.half, rowY - 30, p.half * 2, 100); for (let x = -p.half; x < p.half; x += step) { const v = r(), h = hMin + v * (hMax - hMin); if (gapAt && Math.abs(x - gapAt[0]) < gapAt[1]) { spruce(p, x + r() * step * 0.4, rowY, h * 0.5, { k, fx: 0 }); continue; } spruce(p, x + r() * step * 0.4, rowY, h, { k, fx: 0 }); } if (!p.bare) { const g = c.createLinearGradient(0, rowY - 70, 0, rowY + 10); g.addColorStop(0, "rgba(150,170,215,0)"); g.addColorStop(1, "rgba(150,170,215,.24)"); c.fillStyle = g; c.fillRect(-p.half, rowY - 70, p.half * 2, 90); } };
function ridge(p) { const c = p.c, yAt = (x) => -40 - 34 * (0.5 + 0.5 * Math.sin(x / 240 + 1.2)) - 12 * Math.sin(x / 83 + 2); tone(p, "#3f5f58"); c.beginPath(); c.moveTo(-p.half, 60); for (let x = -p.half; x <= p.half; x += 8) c.lineTo(x, yAt(x)); c.lineTo(p.half, 60); c.closePath(); c.fill(); tone(p, "#35524c"); for (let x = -p.half; x < p.half; x += 11) { const h = 13 + p.rand() * 12, y = yAt(x) + 3; poly(c, [[x - h * 0.3, y], [x, y - h], [x + h * 0.3, y]]); c.fill(); } }

/* What stands between the reader and the fire: dark, with the fire on its
   inner edge only. */
function near(p) {
  const c = p.c, r = p.rand, edge = p.half - 40 + (p.W < 760 ? 64 : 0); /* on a phone the great trunk stands half out of the picture */
  trunk(p, -edge + 6, 30, 760, 150, { fx: 0, k: "#3b2d26", lean: 0.012, moss: 1 });
  tone(p, "#3b2d26", { fire: 0.4 }); poly(c, [[-edge + 60, -560], [-edge + 250, -632], [-edge + 380, -640], [-edge + 384, -632], [-edge + 250, -616], [-edge + 60, -520]]); c.fill();
  for (const [dx, dy, q] of [[300, -640, 70], [400, -622, 56], [200, -664, 60], [110, -690, 70], [470, -650, 40]]) leaves(p, -edge + dx, dy, q, "#2c4f3a", 8);
  fern(p, -edge + 150, 26, 150, { fx: 0, k: "#3f7248", n: 9 }); fern(p, -edge + 60, 30, 110, { fx: 0, k: "#35633f", n: 7 });
  fern(p, edge - 110, 30, 170, { fx: 0, k: "#3f7248", n: 10 }); fern(p, edge - 10, 32, 130, { fx: 0, k: "#35633f", n: 8 });
  for (let i = 0; i < 16; i++) { const x = edge - 250 + r() * 260, h = 50 + r() * 90, lean = (r() - 0.6) * 40; tone(p, i % 2 ? "#4f8650" : "#3a6a44", { fire: i % 2 ? 0.7 : -0.3 }); poly(c, [[x - 3, 30], [x + lean, 30 - h], [x + 3, 30]]); c.fill(); }
  rock(p, edge - 190, 26, 40, { fx: 0, k: "#5d6270" }); mushroom(p, -edge + 250, 22, 26); mushroom(p, -edge + 276, 24, 17);
}

/* An owl on its bough, which blinks and turns its head; fireflies. */
function owl(g, e, x, y) {
  const k = e.k(x, y), turn = e.reduced ? 0 : Math.sin(e.t * 0.3) > 0.6 ? 1 : 0, blink = !e.reduced && (e.t % 5.3) < 0.14, hx = x + turn * 2.4;
  g.fillStyle = k("#6f5b46"); g.beginPath(); g.ellipse(x, y - 14, 10, 15, 0, 0, TAU); g.fill(); g.fillStyle = k("#b9a888"); g.beginPath(); g.ellipse(x - 1, y - 10, 6.4, 10, 0, 0, TAU); g.fill();
  g.fillStyle = k("#4f3f30"); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(x - 5 + j * 4 + (i % 2) * 2, y - 16 + i * 5, 1.1, 0, Math.PI); g.fill(); }
  g.fillStyle = k("#7a6550"); g.beginPath(); g.ellipse(hx, y - 30, 10.4, 8.6, 0, 0, TAU); g.fill(); poly(g, [[hx - 10, y - 33], [hx - 9, y - 42], [hx - 4, y - 37]]); g.fill(); poly(g, [[hx + 10, y - 33], [hx + 9, y - 42], [hx + 4, y - 37]]); g.fill();
  g.fillStyle = k("#d6c6a4"); for (const d of [-1, 1]) { g.beginPath(); g.arc(hx + d * 4.2, y - 30, 4.2, 0, TAU); g.fill(); }
  if (blink) { g.strokeStyle = k("#4f3f30"); g.lineWidth = 1.2; g.beginPath(); g.moveTo(hx - 7, y - 30); g.lineTo(hx - 1.6, y - 30); g.moveTo(hx + 1.6, y - 30); g.lineTo(hx + 7, y - 30); g.stroke(); } else for (const d of [-1, 1]) { g.fillStyle = "#f2b33d"; g.beginPath(); g.arc(hx + d * 4.2, y - 30, 2.7, 0, TAU); g.fill(); g.fillStyle = "#17141a"; g.beginPath(); g.arc(hx + d * 4.2 + turn, y - 30, 1.5, 0, TAU); g.fill(); }
  g.fillStyle = k("#c99a4a"); poly(g, [[hx - 1.5, y - 28], [hx + 1.5, y - 28], [hx, y - 24.5]]); g.fill(); g.fillStyle = k("#c99a4a"); g.fillRect(x - 5, y - 1, 3, 3); g.fillRect(x + 2, y - 1, 3, 3);
}
function fireflies(n, spread, high) { return (g, e) => { g.globalCompositeOperation = "lighter"; for (let i = 0; i < n; i++) { const a = (i * 0.618) % 1, b = (i * 0.377) % 1, t = e.reduced ? 2 : e.t, x = (a - 0.5) * spread + Math.sin(t * 0.3 + i * 2.1) * 26, y = -20 - b * high + Math.sin(t * 0.5 + i) * 12, on = Math.max(0, Math.sin(t * 1.1 + i * 1.9)) ** 3; if (on < 0.05) continue; const gr = g.createRadialGradient(x, y, 0, x, y, 9); gr.addColorStop(0, `rgba(214,255,150,${0.85 * on})`); gr.addColorStop(0.25, `rgba(190,240,120,${0.32 * on})`); gr.addColorStop(1, "rgba(190,240,120,0)"); g.fillStyle = gr; g.fillRect(x - 9, y - 9, 18, 18); } g.globalCompositeOperation = "source-over"; }; }

/* The place. `camp` is what lives on the ground: the fire, its keeper and
   the creatures, drawn each frame (stage.js). */
export const clearing = (camp) => ({
  id: "clearing", name: "The clearing", seed: 23, foot: 0, moon: [0.585, 0.15], falls: false,
  planes: [
    { up: 236, far: 0.93, dark: true, drift: 2, tall: 150, paint: ridge },
    { up: 228, far: 0.8, dark: true, drift: 3, tall: 330, paint: firs(0, 130, 250, 30, "#2a5148") },
    { up: 218, far: 0.56, drift: 5, tall: 460, paint: firs(0, 210, 400, 50, "#2c5646", [10, 70]), live: fireflies(16, 900, 150) },
    { up: 206, far: 0.24, drift: 0, tall: 600, paint: wood, live(g, e) { owl(g, e, 214, -314); } },
    { up: 0, far: 0, drift: 0, tall: 250, deep: 30, paint: ground, live: camp },
    { up: 0, far: 0, drift: 7, tall: 740, deep: 40, paint: near, live: fireflies(5, 1300, 300) },
  ],
});
