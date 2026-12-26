/* The cars of Typing Race and who drives them. The player's own gorilla, in
   what it wears (og/figure.js), drives a red open car, and holds the G
   board where another driver would have a wheel. Each speed of ghost has a
   creature of the wood (games/fire-figures.js) in a car of its own shape, so
   that a rival is known at a glance and in any color.

   A car faces right; its ground is y 0 and its middle x 0. What does not
   move is kept as two pictures, one behind the driver and one before. */
import { figure } from "../fire-figures.js";
import "../fire-figures-more.js"; // the creatures no night of the fire uses yet
import { shade, poly } from "../scenery/kit.js";
import { kept, headOf, headOn, furOf, css, mix, TAU } from "./paint.js";

/* id: the ghost's creature. body: the outline from the tail over the top to
   the nose. seat: where the driver sits. hood: the shut line. */
export const CARS = {
  own: { tail: -65, paint: "#c63a2c", trim: "#f3e6c8", wheels: [[-40, 15], [41, 15]], seat: [-14, -36], lamp: [57, -33],
    body: (c) => { c.moveTo(-66, -22); c.quadraticCurveTo(-63, -39, -38, -42); c.lineTo(-29, -42); c.quadraticCurveTo(-24, -33, -10, -33); c.quadraticCurveTo(4, -33, 8, -43); c.quadraticCurveTo(14, -48, 24, -46); c.lineTo(54, -41); c.quadraticCurveTo(61, -39, 61, -30); c.lineTo(60, -16); c.lineTo(-58, -13); c.quadraticCurveTo(-66, -14, -66, -22); } },
  toad: { tail: -51, name: "The toad", paint: "#4f8a4a", trim: "#f0d98a", wheels: [[-30, 13], [32, 13]], seat: [-6, -40], lamp: [47, -30], honk: 0.62,
    body: (c) => { c.moveTo(-50, -22); c.quadraticCurveTo(-52, -44, -30, -46); c.quadraticCurveTo(-20, -34, -4, -34); c.quadraticCurveTo(10, -34, 14, -46); c.quadraticCurveTo(46, -46, 51, -24); c.quadraticCurveTo(52, -13, 42, -12); c.lineTo(-42, -12); c.quadraticCurveTo(-50, -13, -50, -22); } },
  boar: { tail: -69, name: "The boar", paint: "#c98a2b", trim: "#5b3a2a", wheels: [[-40, 17], [42, 17]], seat: [2, -44], lamp: [60, -40], honk: 0.5, bed: true,
    body: (c) => { c.moveTo(-68, -38); c.lineTo(-22, -38); c.lineTo(-20, -48); c.lineTo(-14, -48); c.quadraticCurveTo(-8, -40, 4, -40); c.quadraticCurveTo(16, -40, 20, -50); c.lineTo(58, -48); c.quadraticCurveTo(64, -47, 64, -40); c.lineTo(64, -17); c.lineTo(-68, -17); c.closePath(); } },
  wolf: { tail: -73, name: "The wolf", paint: "#7f97ad", trim: "#d9e2ea", wheels: [[-42, 15], [44, 15]], seat: [-18, -34], lamp: [64, -25], honk: 0.8,
    body: (c) => { c.moveTo(-76, -20); c.quadraticCurveTo(-60, -44, -34, -42); c.quadraticCurveTo(-28, -31, -14, -31); c.quadraticCurveTo(-2, -31, 2, -40); c.quadraticCurveTo(48, -42, 70, -22); c.quadraticCurveTo(72, -14, 62, -12); c.lineTo(-66, -12); c.quadraticCurveTo(-74, -13, -76, -20); } },
  fox: { tail: -71, name: "The fox", paint: "#1f6f70", trim: "#f2b33d", wheels: [[-44, 17], [46, 13]], seat: [-20, -32], lamp: [66, -22], honk: 1, fin: true,
    body: (c) => { c.moveTo(-70, -16); c.lineTo(-78, -46); c.quadraticCurveTo(-60, -40, -42, -38); c.quadraticCurveTo(-34, -29, -20, -29); c.quadraticCurveTo(-6, -29, 0, -37); c.quadraticCurveTo(40, -36, 72, -18); c.lineTo(72, -12); c.lineTo(-62, -11); c.closePath(); } },
};

/* `v`, units a second: the spokes melt into a pale disc as a wheel spins up. */
function wheel(c, k, r, a, v = 0) {
  const fast = Math.max(0, Math.min(1, (v - 50) / 90));
  c.fillStyle = k("#1d1b20"); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.strokeStyle = k("#3f3b42"); c.lineWidth = r * 0.1; c.beginPath(); c.arc(0, 0, r * 0.88, 2.6, 4.9); c.stroke();
  c.fillStyle = k("#e9dcc0"); c.beginPath(); c.arc(0, 0, r * 0.64, 0, TAU); c.fill(); c.fillStyle = k("#77654f"); c.beginPath(); c.arc(0, 0, r * 0.54, 0, TAU); c.fill(); if (fast) { c.save(); c.globalAlpha *= fast; c.fillStyle = k("#b9aa90"); c.fill(); c.restore(); }
  c.save(); c.globalAlpha *= 1 - 0.78 * fast; c.strokeStyle = k("#f1e6cc"); c.lineWidth = r * 0.1; c.beginPath(); for (let i = 0; i < 6; i++) { const q = a + (i / 6) * Math.PI; c.moveTo(Math.cos(q) * r * 0.58, Math.sin(q) * r * 0.58); c.lineTo(-Math.cos(q) * r * 0.58, -Math.sin(q) * r * 0.58); } c.stroke(); c.restore();
  c.fillStyle = k("#d9b04c"); c.beginPath(); c.arc(0, 0, r * 0.18, 0, TAU); c.fill();
}
function shell(c, k, d) {
  const path = () => { c.beginPath(); d.body(c); c.closePath(); }, P = d.paint;
  c.fillStyle = k(P); path(); c.fill(); c.save(); path(); c.clip();
  /* the light from the upper left: a bright shoulder, a dark sill */
  c.fillStyle = k(shade(P, 0.7)); c.beginPath(); c.moveTo(-90, -21); c.quadraticCurveTo(0, -27, 90, -23); c.lineTo(90, 0); c.lineTo(-90, 0); c.fill();
  c.fillStyle = k(shade(P, 0.5)); c.fillRect(-90, -16, 180, 8);
  c.fillStyle = k(mix(P, "#fff1d0", 0.42).reduce((s, v) => s + Math.round(v).toString(16).padStart(2, "0"), "#")); c.save(); c.translate(-1.5, 3.4); c.lineWidth = 3; c.strokeStyle = c.fillStyle; path(); c.stroke(); c.restore();
  c.restore();
  /* shut lines, louvres, a strap over the hood */
  c.strokeStyle = k(shade(P, 0.55)); c.lineWidth = 1; c.beginPath(); c.moveTo(18, -44); c.lineTo(17, -18); for (let i = 0; i < 5; i++) { c.moveTo(25 + i * 4.4, -33); c.lineTo(23.4 + i * 4.4, -24); } c.stroke();
  if (d.bed) { c.fillStyle = k("#8a5f3a"); c.fillRect(-70, -44, 48, 7); c.fillStyle = k("#b98350"); c.fillRect(-70, -44, 48, 2); c.strokeStyle = k("#5b3a2a"); c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(-61 + i * 9, -44); c.lineTo(-61 + i * 9, -37); } c.stroke(); for (const [x, r, q] of [[-60, 6, "#d8762c"], [-49, 7, "#e08a36"], [-37, 6, "#c9642a"]]) { c.fillStyle = k(q); c.beginPath(); c.ellipse(x, -47, r, r * 0.8, 0, 0, TAU); c.fill(); c.strokeStyle = k(shade(q, 0.7)); c.beginPath(); c.ellipse(x, -47, r * 0.4, r * 0.8, 0, 0, TAU); c.stroke(); c.fillStyle = k("#4f7a3e"); c.fillRect(x - 0.8, -47 - r, 1.6, 2.6); } }
  if (d.fin) { c.fillStyle = k(d.trim); poly(c, [[-76, -42], [-72, -26], [-58, -31]]); c.fill(); }
  /* the exhaust along the side */
  c.strokeStyle = k("#c7ccd4"); c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(22, -15); c.lineTo(-52, -13); c.stroke(); c.strokeStyle = k("#ffffff"); c.lineWidth = 0.9; c.beginPath(); c.moveTo(20, -16); c.lineTo(-50, -14); c.stroke();
  /* the lamp, and a band or a roundel */
  const [lx, ly] = d.lamp; c.fillStyle = k("#d9b04c"); c.beginPath(); c.arc(lx - 2, ly, 5.4, 0, TAU); c.fill(); c.fillStyle = k("#fff3cf"); c.beginPath(); c.ellipse(lx + 1.4, ly, 2.4, 4.4, 0, 0, TAU); c.fill();
  if (d.body === CARS.own.body) {
    /* A key's cap on a roundel, for a number. */
    c.fillStyle = k(d.trim); c.beginPath(); c.arc(-47, -28, 9.4, 0, TAU); c.fill(); c.fillStyle = k("#17120f"); c.beginPath(); c.roundRect(-52.4, -33.4, 10.8, 10.8, 2.6); c.fill(); c.strokeStyle = k(d.trim); c.lineWidth = 1.7; c.lineCap = "butt"; c.beginPath(); c.arc(-47, -28, 2.9, -0.7, -5.6, true); c.moveTo(-46.6, -27.6); c.lineTo(-43.4, -27.6); c.stroke();
    c.fillStyle = k("#6b4630"); c.fillRect(33, -45, 3.4, 26); c.fillStyle = k("#d9b04c"); c.fillRect(32.4, -34, 4.6, 4);
    c.fillStyle = k("#b9c0c9"); poly(c, [[60, -39], [63.4, -37], [62.6, -17], [59, -17]]); c.fill();
  } else { c.fillStyle = k(d.trim); c.beginPath(); c.moveTo(-60, -25); c.lineTo(lx - 10, -23.4); c.lineTo(lx - 10, -21); c.lineTo(-60, -22.2); c.fill(); }
}
function guards(c, k, d) { for (const [x, r] of d.wheels) { c.strokeStyle = k(shade(d.paint, 0.82)); c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.arc(x, -r, r + 3.6, -Math.PI * 0.95, -Math.PI * 0.12); c.stroke(); c.strokeStyle = k(shade(d.paint, 1.35)); c.lineWidth = 1.3; c.beginPath(); c.arc(x, -r, r + 5.4, -Math.PI * 0.92, -Math.PI * 0.45); c.stroke(); } }

const BOX = [-96, -130, 200, 140];
const FOX = { fox: [66, -84, 0.62, 40], wolf: [106, -114, 0.5, 48], boar: [92, -92, 0.5, 48] };
export function makeCar(id, { L, k: px, own = null, paint = null }) {
  /* `paint`: a color in place of the car's own, for a second driver. */
  const d = paint ? { ...CARS[id], paint } : CARS[id], k = (q) => css(L.paint(q));
  const front = kept(BOX, px, (c) => { shell(c, k, d); guards(c, k, d); const [sx, sy] = d.seat; c.strokeStyle = k("#c9d2da"); c.lineWidth = 1.6; c.beginPath(); c.moveTo(sx + 26, sy - 6); c.lineTo(sx + 20, sy - 24); c.stroke(); c.fillStyle = "rgba(226,240,246,.42)"; poly(c, [[sx + 27, sy - 6], [sx + 21, sy - 24], [sx + 17, sy - 23], [sx + 22, sy - 5]]); c.fill(); });
  const back = kept(BOX, px, (c) => { const [sx, sy] = d.seat; c.fillStyle = k("#5b3a2a"); c.beginPath(); c.roundRect(sx - 22, sy - 14, 12, 24, 5); c.fill(); c.fillStyle = k("#7d5038"); c.beginPath(); c.roundRect(sx - 21, sy - 14, 4, 22, 2); c.fill(); });
  const wheels = d.wheels.map(([x, r]) => ({ x, r }));
  const T = { k, hi: (q) => k(shade(q, 1.24)), lo: (q) => k(shade(q, 0.7)), moon: "rgba(255,244,214,.5)", lit: 0.3 };

  /* The creatures sit up in their cars: head and neck from their own
     drawing, over a coat. */
  function creature(g, st) {
    const [sx, sy] = d.seat, o = figure(id), glad = st.glad || 0;
    g.save(); g.translate(sx, sy);
    if (id === "toad") { g.translate(2, 8 - glad * Math.abs(Math.sin(st.t * 9)) * 5); g.rotate(-0.34); g.scale(0.86, 0.86); o.draw(g, T, 0.4, { struck: 0, fear: 0, ahead: 1, shine: 0 }, o); g.restore(); scarf(g, sx - 8, sy - 14, "#d8433b", st); return; }
    const coat = { fox: "#7a3340", wolf: "#2f3b52", boar: "#4d6a3c" }[id]; g.fillStyle = k(coat); g.beginPath(); g.moveTo(-15, 8); g.quadraticCurveTo(-17, -20, -3, -24); g.quadraticCurveTo(12, -22, 14, 8); g.fill(); g.fillStyle = k(shade(coat, 1.3)); g.beginPath(); g.moveTo(-15, 8); g.quadraticCurveTo(-17, -20, -3, -24); g.quadraticCurveTo(-11, -14, -10, 8); g.fill();
    g.strokeStyle = k(shade(coat, 0.8)); g.lineWidth = 6.4; g.lineCap = "round"; g.beginPath(); g.moveTo(1, -13); g.quadraticCurveTo(8, -3, 21, -8 - glad * 18); g.stroke();
    const [hx, hy, s, r] = FOX[id]; g.translate(2, -31 + Math.sin(st.t * 7) * 0.5); g.rotate(-0.05 - (st.look || 0) * 0.22 - glad * 0.16); g.scale(s, s); g.translate(-hx, -hy);
    g.beginPath(); g.moveTo(hx - r * 0.55, hy - r * 1.4); g.lineTo(hx + r * 2, hy - r * 1.4); g.lineTo(hx + r * 2, hy + r * 0.9); g.lineTo(hx - r * 0.2, hy + r * 0.72); g.lineTo(hx - r * 0.62, hy + r * 0.3); g.closePath(); g.clip();
    o.draw(g, T, 0.6, { struck: 0, fear: 0, ahead: 1, shine: L.night ? 0.25 : 0 }, o); g.restore();
    scarf(g, sx - 2, sy - 21, { fox: "#f2b33d", wolf: "#c63a2c", boar: "#efe0bd" }[id], st);
  }
  /* A scarf streams out behind, the faster the straighter. */
  function scarf(g, x, y, col, st) {
    const v = Math.min(1, (st.v || 0) / 260), t = st.t, l = 25 + v * 13; g.strokeStyle = k(col); g.lineCap = "round"; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 7, y + 2); g.stroke();
    for (const [w, off, q] of [[5, 0, col], [4, 3.4, shade(col, 0.76)]]) { g.strokeStyle = k(q); g.lineWidth = w; g.beginPath(); g.moveTo(x - 3, y + off * 0.4); for (let i = 1; i <= 6; i++) { const e = i / 6; g.lineTo(x - 3 - e * l * (0.45 + v * 0.55), y + off * 0.4 + e * (1 - v) * 20 + Math.sin(t * (8 + v * 9) - e * 5 + off) * e * 4.6); } g.stroke(); }
  }
  const head = (face) => headOf(own, face, css(L.paint("#17120f")), css(mix(L.paint("#f6efe0"), "#fff3dc", L.night ? 0.42 : 0.12)));
  if (own) for (const f of ["determined", "grin"]) head(f);
  function gorilla(g, st) {
    const [sx, sy] = d.seat, ink = furOf(own, L), paper = k("#f6efe0"), glad = st.glad || 0; g.save(); g.translate(sx, sy);
    /* shoulders and back, then the head and shoulders from its picture */
    g.fillStyle = ink; g.beginPath(); g.moveTo(-25, 12); g.quadraticCurveTo(-31, -22, -8, -29); g.quadraticCurveTo(17, -30, 21, 12); g.fill();
    const img = (glad > 0.3 && head("grin")) || head("determined"); g.save(); g.translate(-1, -46 + Math.sin(st.t * 8) * 0.6); g.rotate((st.lean || 0) * 0.5 - glad * 0.1 + (st.struck || 0) * 0.16); if (img) { headOn(g, img, 0.346); } g.restore();
    /* the G board, where a wheel would be */
    g.save(); g.translate(23, -14 - glad * 6); g.rotate(-0.62 + (st.lean || 0)); g.fillStyle = paper; g.beginPath(); g.roundRect(-14, -5, 28, 11, 2.6); g.fill(); g.fillStyle = k("#17120f"); for (let i = 0; i < 5; i++) { const on = st.key > 0 && i === st.finger; g.fillRect(-11.6 + i * 4.8, -3 + (on ? 1 : 0), 3.6, 2.8); } g.fillRect(-9, 1.6, 18, 2.6); g.restore();
    g.strokeStyle = ink; g.lineCap = "round"; g.lineWidth = 10; g.beginPath(); g.moveTo(4, -20);
    if (glad > 0.3) g.quadraticCurveTo(34, -30, 40, -62 + Math.sin(st.t * 11) * 4); else g.quadraticCurveTo(9, -5, 20, -8 + (st.key > 0 ? 1.4 : 0)); g.stroke();
    if (glad <= 0.3) { g.strokeStyle = paper; g.lineWidth = 1.1; g.beginPath(); g.moveTo(5, -13); g.quadraticCurveTo(10, -3, 17, -4); g.stroke(); }
    g.restore();
  }
  return {
    d, k,
    /* Whether its driver's pictures have come. */
    get ready() { return !own || !!(head("determined") && head("grin")); },
    /* Where its lamp is, about its own foot: a beam is lengthened from there (road.js, reach). */
    get lamp() { return d.lamp; },
    /* st: t, v (units a second), roll (the wheels' turn), hop, tilt, lean,
       glad, struck, look, key, finger; under: the beam of its lamp alone;
       bare: all but that */
    draw(g, x, y, s, st) {
      g.save(); g.translate(x, y); g.scale(s, s);
      if (!st.plain && !st.under) { g.fillStyle = L.night ? "rgba(8,8,24,.42)" : "rgba(52,30,40,.34)"; g.beginPath(); g.ellipse(9, 1.5, 74, 6, 0, 0, TAU); g.fill(); }
      if (L.night && !st.plain && !st.bare) { const [lx, ly] = d.lamp, b = g.createLinearGradient(lx, 0, lx + 190, 0); b.addColorStop(0, "rgba(255,232,170,.5)"); b.addColorStop(1, "rgba(255,232,170,0)"); g.fillStyle = b; g.beginPath(); g.moveTo(lx, ly - 3); g.lineTo(lx + 190, ly - 22); g.lineTo(lx + 190, 9); g.lineTo(lx, ly + 5); g.fill(); }
      if (st.under) { g.restore(); return; }
      g.save(); g.translate(0, -(st.hop || 0)); g.rotate(st.tilt || 0);
      back(g); if (own) gorilla(g, st); else creature(g, st); front(g); g.restore();
      for (const w of wheels) { g.save(); g.translate(w.x, -w.r - (st.hop || 0) * 0.35); wheel(g, k, w.r, st.roll / w.r, st.v); g.restore(); }
      if (L.night) { const [lx, ly] = d.lamp; g.fillStyle = "#fff3cf"; g.beginPath(); g.ellipse(lx + 1.4, ly, 2.6, 4.6, 0, 0, TAU); g.fill(); g.fillStyle = "#ff8a70"; g.fillRect(d.tail, -28, 3.4, 5); }
      g.restore();
    },
  };
}
