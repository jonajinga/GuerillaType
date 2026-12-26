/* The Copy House: a still for the boards of plans/new-games.md. One book from
   the library, copied out by everyone, a passage each, over days. A reading
   room, tall and deep, laid out in true perspective: a rose window over tall
   lights at the end, four floors of shelves on each side, long desks in rows,
   and the great book on its stand. Day in the light theme, with beams from the
   window; night in the dark one, with a moon and a lamp at every desk. */
import { TAU, rng, mix, alpha, clamp, lerp, glow, stars } from "../../trials/new-games/kit.js";

export const screen = {
  title: "The Copy House", hud: "Passage 212 of 540", plates: [],
  line: `<span class="done">it was the best of all the mornings he had </span><span class="cur">k</span>nown and he said so<span class="note">Your passage joins the book when every word is right. 211 are in, by 38 hands.</span>`,
};

const DAY = {
  air: "#e9d3a4", stone: "#d9c39a", stoneL: "#f2e2bd", stoneD: "#a98c62", vault: "#c9b184", rib: "#eedcb4", floor: "#b98a58", floorL: "#d9b27c", floorD: "#8d6239",
  wood: "#8a5a33", woodL: "#bd8650", woodD: "#5a3820", dark: "#432a1a", books: ["#8f3b2e", "#3f6b57", "#35597a", "#b5863a", "#704668", "#c7a873", "#5d6b3c"], desk: "#9c653a", deskL: "#cc935a", deskD: "#643e22",
  glass: ["#7fbfe0", "#f2c65a", "#d86a4a", "#5fa08c", "#a4d4ea", "#e9e2c0"], lead: "#6b5638", ink: "#26282f", inkL: "#454852", rim: "#ffeec2", face: "#756d66", page: "#fff8e6", pageD: "#dcc9a0", text: "#5a4a3c",
  shade: "#3f8a68", shadeD: "#28604a", brass: "#c9993e", brassL: "#f3d081", runner: "#a8392c", runnerD: "#7c2a22", gold: "#d9a73a",
};
const NIGHT = {
  air: "#2a2b4c", stone: "#4a4660", stoneL: "#6b6480", stoneD: "#2f2d48", vault: "#2c2b47", rib: "#514c68", floor: "#4a3540", floorL: "#7a5648", floorD: "#2d2232",
  wood: "#4c3540", woodL: "#80594a", woodD: "#2c2030", dark: "#1a1524", books: ["#6b3338", "#2e4b4c", "#2f4260", "#7a5c3a", "#4c3452", "#7f6c5c", "#414a3a"], desk: "#6b4536", deskL: "#b9793f", deskD: "#38252a",
  glass: ["#25406e", "#5b6a94", "#4a3f70", "#2b5472", "#38568a", "#7886ac"], lead: "#17162a", ink: "#14151c", inkL: "#343541", rim: "#ffbd6b", face: "#5d5351", page: "#ffeec8", pageD: "#c79f6c", text: "#5d4632",
  shade: "#4aa57a", shadeD: "#2a6a50", brass: "#c28e3c", brassL: "#ffd98c", runner: "#7a2c30", runnerD: "#4c1f2a", gold: "#e3ab49",
};
const BANDS = ["#e0a92e", "#2f7fb8", "#3c9a5f", "#d9722b", "#8a5bb0", "#e6e0cf", "#2aa39a", "#d2588a", "#7fae3a", "#5b8fd9", "#b98b5a", "#c9c43a"];

const disc = (c, k, x, y, r, ry = r, a = 0) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, Math.max(0, r), Math.max(0, ry), a, 0, TAU); c.fill(); };
const poly = (c, k, pts) => { c.fillStyle = k; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const line = (c, k, lw, pts) => { c.strokeStyle = k; c.lineWidth = lw; c.lineCap = c.lineJoin = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const grad = (c, x0, y0, x1, y1, ...k) => { const g = c.createLinearGradient(x0, y0, x1, y1); k.forEach((v, i) => g.addColorStop(i / (k.length - 1), v)); return g; };
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
/* The four marks: a hand is known by its mark as well as by its color. */
function mark(c, k, x, y, s, m) { c.fillStyle = k; c.beginPath(); if (m === 0) c.arc(x, y, s, 0, TAU); else if (m === 1) c.rect(x - s * 0.88, y - s * 0.88, s * 1.76, s * 1.76); else if (m === 2) { c.moveTo(x, y - s * 1.1); c.lineTo(x + s * 1.1, y + s * 0.85); c.lineTo(x - s * 1.1, y + s * 0.85); } else { c.moveTo(x, y - s * 1.25); c.lineTo(x + s * 1.05, y); c.lineTo(x, y + s * 1.25); c.lineTo(x - s * 1.05, y); } c.closePath(); c.fill(); }

/* A reader at a desk, seen from the front, bent over a page. (x, y) is the
   middle of the desk's back edge under them; s is one unit there. */
function reader(c, P, D, x, y, s, band, seed) {
  const r = rng(seed), tilt = (r() - 0.5) * 0.24, side = r() > 0.5 ? 1 : -1; c.save(); c.translate(x, y); c.scale(s, s);
  const ink = P.ink; disc(c, ink, 0, -0.2, 0.44, 0.46); c.fillStyle = ink; c.beginPath(); c.moveTo(-0.44, -0.2); c.quadraticCurveTo(-0.56, 0.02, -0.4, 0.14); c.lineTo(0.4, 0.14); c.quadraticCurveTo(0.56, 0.02, 0.44, -0.2); c.fill();
  c.save(); c.translate(side * 0.03, -0.52); c.rotate(tilt);
  disc(c, ink, 0, -0.08, 0.27, 0.27); disc(c, ink, -0.27, -0.02, 0.055, 0.07); disc(c, ink, 0.27, -0.02, 0.055, 0.07); disc(c, P.face, 0, 0.04, 0.185, 0.12); disc(c, P.face, 0, 0.135, 0.15, 0.105); disc(c, ink, 0, -0.04, 0.2, 0.05);
  for (const e of [-1, 1]) line(c, "#17130f", 0.02, [[e * 0.13, 0.03], [e * 0.105, 0.046], [e * 0.07, 0.048], [e * 0.045, 0.034]]); disc(c, "#17130f", -0.035, 0.1, 0.018, 0.013); disc(c, "#17130f", 0.035, 0.1, 0.018, 0.013); line(c, "#17130f", 0.014, [[-0.065, 0.158], [-0.03, 0.178], [0.03, 0.178], [0.065, 0.158]]);
  c.fillStyle = band; c.beginPath(); c.moveTo(-0.265, -0.17); c.quadraticCurveTo(0, -0.1, 0.265, -0.17); c.lineTo(0.245, -0.255); c.quadraticCurveTo(0, -0.2, -0.245, -0.255); c.closePath(); c.fill(); poly(c, band, [[side * 0.25, -0.22], [side * 0.42, -0.16], [side * 0.36, -0.12], [side * 0.39, -0.03], [side * 0.25, -0.16]]);
  c.strokeStyle = alpha(P.rim, D ? 0.35 : 0.85); c.lineWidth = 0.022; c.beginPath(); c.arc(0, -0.08, 0.265, -2.35, -0.95); c.stroke(); c.restore();
  if (D) { c.strokeStyle = alpha(P.rim, 0.75); c.lineWidth = 0.025; c.beginPath(); c.arc(0, -0.16, 0.44, 0.15, -1.0, true); c.stroke(); }
  c.restore();
}
function lamp(c, P, D, x, y, s) {
  line(c, P.brass, s * 0.05, [[x, y], [x, y - s * 0.5]]); disc(c, P.brass, x, y, s * 0.13, s * 0.045);
  c.fillStyle = D ? P.shade : P.shade; c.beginPath(); c.moveTo(x - s * 0.24, y - s * 0.44); c.bezierCurveTo(x - s * 0.22, y - s * 0.68, x + s * 0.22, y - s * 0.68, x + s * 0.24, y - s * 0.44); c.closePath(); c.fill(); poly(c, alpha(P.shadeD, 0.75), [[x + s * 0.06, y - s * 0.6], [x + s * 0.16, y - s * 0.57], [x + s * 0.24, y - s * 0.44], [x + s * 0.09, y - s * 0.44]]); c.fillStyle = D ? "#fff0b8" : P.brassL; c.fillRect(x - s * 0.23, y - s * 0.445, s * 0.46, s * 0.035);
}
function cat(c, k, l, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = k; c.beginPath(); c.moveTo(-0.22, 0); c.bezierCurveTo(-0.3, -0.3, -0.16, -0.5, 0.02, -0.56); c.bezierCurveTo(0.2, -0.5, 0.26, -0.2, 0.22, 0); c.closePath(); c.fill(); disc(c, k, 0.06, -0.68, 0.17, 0.15); poly(c, k, [[-0.09, -0.74], [-0.08, -0.95], [0.05, -0.8]]); poly(c, k, [[0.08, -0.81], [0.2, -0.95], [0.21, -0.72]]);
  c.strokeStyle = k; c.lineWidth = 0.09; c.lineCap = "round"; c.beginPath(); c.moveTo(-0.16, -0.04); c.bezierCurveTo(-0.42, 0.02, -0.4, 0.3, -0.3, 0.45); c.stroke(); disc(c, l, 0.0, -0.69, 0.026, 0.034); disc(c, l, 0.13, -0.69, 0.026, 0.034); disc(c, alpha(l, 0.9), 0.08, -0.36, 0.07, 0.13); c.restore();
}
/* The great book, open on its stand. (x, y) is the foot of the gutter, W the
   book's whole width. Two fifths of its leaves are turned. */
function book(c, P, D, x, y, W, floor) {
  const H = W * 0.6, r = rng(77);
  disc(c, alpha("#0a0a16", 0.35), x, floor, W * 0.42, W * 0.06);
  /* The stand: two steps, a turned column, and a sloped shelf. */
  for (const [a, b, d] of [[0.36, 0.06, 0], [0.27, 0.055, 0.055]]) { const yy = floor - W * d; c.fillStyle = grad(c, x - W * a, 0, x + W * a, 0, P.woodL, P.wood, P.woodD); c.fillRect(x - W * a, yy - W * b, W * a * 2, W * b); c.fillStyle = P.deskL; c.fillRect(x - W * a, yy - W * b, W * a * 2, Math.max(1, W * 0.008)); }
  const top = y + W * 0.045, f0 = floor - W * 0.11; c.fillStyle = grad(c, x - W * 0.12, 0, x + W * 0.12, 0, P.woodL, P.wood, P.woodD); c.beginPath(); c.moveTo(x - W * 0.17, f0); c.quadraticCurveTo(x - W * 0.05, (f0 + top) / 2, x - W * 0.2, top); c.lineTo(x + W * 0.2, top); c.quadraticCurveTo(x + W * 0.05, (f0 + top) / 2, x + W * 0.17, f0); c.closePath(); c.fill();
  if (D) glow(c, x, y - H * 0.2, W * 0.85, "#ffcf7a", 0.34); else glow(c, x, y - H * 0.5, W * 0.9, "#fff4cf", 0.5);
  /* The boards, then the leaves at their edges. */
  c.fillStyle = P.runnerD; rrect(c, x - W * 0.535, y - H * 1.02, W * 1.07, H * 1.09, W * 0.015); c.fill(); c.fillStyle = P.runner; rrect(c, x - W * 0.535, y - H * 1.02, W * 1.07, H * 1.07, W * 0.015); c.fill();
  for (const [a, b] of [[-0.535, -1.02], [0.475, -1.02], [-0.535, 0.0], [0.475, 0.0]]) { c.fillStyle = P.gold; c.fillRect(x + W * a, y + H * b, W * 0.06, H * 0.05); }
  const leafs = (d, n) => { for (let i = n; i >= 0; i--) { const e = i * W * 0.0042, k = i ? (i % 2 ? P.pageD : mix(P.page, P.pageD, 0.4)) : grad(c, x, 0, x + d * W * 0.5, 0, mix(P.page, P.pageD, 0.85), P.page, P.page, mix(P.page, P.pageD, 0.25)); c.fillStyle = k; c.beginPath(); c.moveTo(x, y + e * 0.5); c.bezierCurveTo(x + d * W * 0.1, y - H * 0.055 + e, x + d * W * 0.32, y - H * 0.03 + e, x + d * (W * 0.475 + e), y + e); c.lineTo(x + d * (W * 0.475 + e), y - H * 0.94 + e * 0.3); c.bezierCurveTo(x + d * W * 0.32, y - H * 0.985, x + d * W * 0.1, y - H * 1.01, x, y - H * 0.945); c.closePath(); c.fill(); } };
  leafs(-1, 6); leafs(1, 9);
  /* The writing: lines that follow the curve of the leaf. */
  const bow = (u) => -Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.8) * H * 0.045;
  const row = (d, i, u0, u1) => { const yy = y - H * 0.84 + i * H * 0.066; let u = u0; while (u < u1) { const l = Math.min(u1 - u, 0.03 + r() * 0.07); line(c, alpha(P.text, 0.78), Math.max(1, H * 0.014), [[x + d * W * u, yy + bow(u)], [x + d * W * (u + l), yy + bow(u + l)]]); u += l + 0.018; } };
  for (let i = 0; i < 12; i++) row(-1, i, 0.05, i === 11 ? 0.3 : 0.43); for (let i = 0; i < 7; i++) row(1, i, i < 3 ? 0.165 : 0.05, i === 6 ? 0.2 : 0.43);
  const q = W * 0.095, ix = x + W * 0.055, iy = y - H * 0.93; c.fillStyle = P.gold; c.fillRect(ix, iy, q, q * 1.05); c.fillStyle = P.runner; c.fillRect(ix + q * 0.09, iy + q * 0.09, q * 0.82, q * 0.87); c.strokeStyle = P.brassL; c.lineWidth = q * 0.09; c.beginPath(); c.arc(ix + q * 0.5, iy + q * 0.52, q * 0.25, 0.4, 5.6); c.stroke(); disc(c, P.brassL, ix + q * 0.5, iy + q * 0.52, q * 0.08);
  line(c, alpha(P.text, 0.45), W * 0.004, [[x, y - H * 0.945], [x, y]]);
  /* The ribbon, from the gutter down over the shelf. */
  const rb = (o, k) => { c.fillStyle = k; c.beginPath(); c.moveTo(x - W * 0.012 + o, y - H * 0.9); c.bezierCurveTo(x + W * 0.035 + o, y - H * 0.5, x - W * 0.02 + o, y - H * 0.2, x + W * 0.025 + o, y + H * 0.08); c.lineTo(x + W * 0.03 + o, y + H * 0.36); c.lineTo(x + W * 0.05 + o, y + H * 0.31); c.lineTo(x + W * 0.07 + o, y + H * 0.36); c.lineTo(x + W * 0.062 + o, y + H * 0.06); c.bezierCurveTo(x + W * 0.02 + o, y - H * 0.2, x + W * 0.07 + o, y - H * 0.5, x + W * 0.012 + o, y - H * 0.9); c.closePath(); c.fill(); };
  rb(W * 0.008, alpha("#1a1020", 0.25)); rb(0, D ? "#4d8fc4" : "#2f78ad");
}
/* A page on its way to the book, held up by the one who wrote it. */
function carrier(c, P, D, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); const ink = P.ink; disc(c, alpha("#0a0a16", 0.35), 0.04, 0, 0.4, 0.07);
  line(c, ink, 0.2, [[-0.12, -0.42], [-0.18, -0.06]]); line(c, ink, 0.2, [[0.12, -0.42], [0.2, -0.1]]); disc(c, ink, -0.2, -0.04, 0.14, 0.055); disc(c, ink, 0.23, -0.07, 0.13, 0.055, -0.2);
  disc(c, ink, 0, -0.68, 0.32, 0.38); line(c, ink, 0.16, [[-0.24, -0.85], [-0.34, -1.12], [-0.2, -1.42]]); line(c, ink, 0.16, [[0.24, -0.85], [0.36, -1.12], [0.24, -1.42]]);
  disc(c, ink, 0, -1.12, 0.24, 0.24); disc(c, P.inkL, -0.23, -1.09, 0.05, 0.065); disc(c, P.inkL, 0.23, -1.09, 0.05, 0.065); const b = "#e0a92e"; c.fillStyle = b; c.beginPath(); c.moveTo(-0.24, -1.26); c.quadraticCurveTo(0, -1.18, 0.24, -1.26); c.lineTo(0.245, -1.16); c.quadraticCurveTo(0, -1.08, -0.245, -1.16); c.closePath(); c.fill(); poly(c, b, [[0, -1.18], [-0.13, -0.98], [-0.03, -1.0], [0.02, -0.92], [0.06, -1.1]]); disc(c, b, 0.01, -1.16, 0.05);
  c.save(); c.translate(0.02, -1.62); c.rotate(-0.05); poly(c, P.pageD, [[-0.31, -0.27], [0.33, -0.27], [0.33, 0.24], [-0.31, 0.24]]); poly(c, P.page, [[-0.33, -0.29], [0.31, -0.29], [0.31, 0.22], [-0.33, 0.22]]); for (let i = 0; i < 5; i++) line(c, alpha(P.text, 0.75), 0.025, [[-0.25, -0.2 + i * 0.08], [i === 4 ? 0.02 : 0.23, -0.2 + i * 0.08]]); disc(c, P.inkL, -0.24, 0.2, 0.07, 0.055); disc(c, P.inkL, 0.22, 0.2, 0.07, 0.055); c.restore();
  c.strokeStyle = P.rim; c.lineWidth = 0.025; c.beginPath(); c.arc(0, -1.12, 0.235, -2.5, -0.7); c.stroke(); c.beginPath(); c.arc(0, -0.68, 0.33, -0.9, 0.5); c.stroke(); c.restore();
}
/* The player's own gorilla at the near desk, from behind and a little to the
   side, with the writing hand on the page. (x, y) is the seat; s the height
   from the seat to the crown. */
function scribe(c, P, D, x, y, s, hand) {
  c.save(); const ink = P.ink, S = (a) => a * s, X = (a) => x + a * s, Y = (a) => y + a * s;
  const edge = grad(c, X(0.05), 0, X(0.42), 0, ink, P.rim), lit = (draw) => { c.save(); draw(edge); c.clip(); c.translate(-S(0.014), S(0.012)); draw(ink); c.restore(); };
  /* The writing arm reaches past the body to the page. */
  const arm = (k, o) => { c.strokeStyle = k; c.lineCap = c.lineJoin = "round"; c.lineWidth = S(0.17); c.beginPath(); c.moveTo(X(0.26) + o, Y(-0.44) + o); c.quadraticCurveTo(X(0.62) + o, Y(-0.22) + o, hand[0] - S(0.13) + o, hand[1] + S(0.08) + o); c.stroke(); };
  arm(P.rim, 0); arm(ink, S(0.01));
  lit((k) => { c.fillStyle = k; c.beginPath(); c.moveTo(X(-0.1), Y(-0.7)); c.bezierCurveTo(X(-0.34), Y(-0.68), X(-0.47), Y(-0.5), X(-0.5), Y(-0.28)); c.bezierCurveTo(X(-0.53), Y(-0.1), X(-0.5), Y(0.1), X(-0.46), Y(0.3)); c.lineTo(X(0.36), Y(0.3)); c.bezierCurveTo(X(0.4), Y(0.05), X(0.42), Y(-0.12), X(0.4), Y(-0.3)); c.bezierCurveTo(X(0.39), Y(-0.54), X(0.28), Y(-0.68), X(0.12), Y(-0.7)); c.closePath(); c.fill(); });
  c.strokeStyle = alpha(P.inkL, 0.4); c.lineWidth = S(0.012); c.beginPath(); c.moveTo(X(-0.02), Y(-0.6)); c.quadraticCurveTo(X(-0.06), Y(-0.3), X(-0.03), Y(0)); c.stroke(); c.beginPath(); c.moveTo(X(-0.36), Y(-0.36)); c.quadraticCurveTo(X(-0.38), Y(-0.16), X(-0.34), Y(0.05)); c.stroke(); c.beginPath(); c.moveTo(X(0.27), Y(-0.42)); c.quadraticCurveTo(X(0.31), Y(-0.22), X(0.27), Y(-0.02)); c.stroke();
  lit((k) => { c.fillStyle = k; c.beginPath(); c.moveTo(X(-0.17), Y(-0.66)); c.bezierCurveTo(X(-0.23), Y(-0.8), X(-0.2), Y(-0.97), X(-0.03), Y(-1.0)); c.bezierCurveTo(X(0.12), Y(-1.02), X(0.23), Y(-0.94), X(0.24), Y(-0.83)); c.bezierCurveTo(X(0.25), Y(-0.74), X(0.2), Y(-0.66), X(0.14), Y(-0.62)); c.bezierCurveTo(X(0.04), Y(-0.58), X(-0.1), Y(-0.6), X(-0.17), Y(-0.66)); c.fill(); });
  c.fillStyle = P.face; c.beginPath(); c.moveTo(X(0.21), Y(-0.81)); c.bezierCurveTo(X(0.265), Y(-0.81), X(0.26), Y(-0.77), X(0.275), Y(-0.75)); c.bezierCurveTo(X(0.32), Y(-0.73), X(0.325), Y(-0.66), X(0.275), Y(-0.635)); c.bezierCurveTo(X(0.23), Y(-0.615), X(0.18), Y(-0.635), X(0.165), Y(-0.67)); c.closePath(); c.fill(); disc(c, ink, X(0.215), Y(-0.825), S(0.055), S(0.024), 0.25); disc(c, "#f4ecd8", X(0.24), Y(-0.783), S(0.013), S(0.014)); disc(c, "#14100e", X(0.245), Y(-0.779), S(0.008)); disc(c, "#14100e", X(0.302), Y(-0.715), S(0.009)); line(c, "#14100e", S(0.008), [[X(0.3), Y(-0.67)], [X(0.245), Y(-0.66)]]);
  disc(c, P.inkL, X(0.07), Y(-0.755), S(0.045), S(0.06)); disc(c, mix(P.face, ink, 0.35), X(0.075), Y(-0.75), S(0.026), S(0.037));
  const R = "#d0432c", Rd = "#96291c"; c.fillStyle = Rd; c.beginPath(); c.moveTo(X(-0.17), Y(-0.85)); c.lineTo(X(-0.36), Y(-0.69)); c.lineTo(X(-0.29), Y(-0.69)); c.lineTo(X(-0.28), Y(-0.62)); c.closePath(); c.fill();
  c.fillStyle = R; c.beginPath(); c.moveTo(X(-0.203), Y(-0.9)); c.quadraticCurveTo(X(0.03), Y(-0.83), X(0.235), Y(-0.89)); c.lineTo(X(0.247), Y(-0.815)); c.quadraticCurveTo(X(0.03), Y(-0.75), X(-0.208), Y(-0.82)); c.closePath(); c.fill(); c.fillStyle = alpha(Rd, 0.7); c.beginPath(); c.moveTo(X(-0.208), Y(-0.838)); c.quadraticCurveTo(X(0.03), Y(-0.77), X(0.245), Y(-0.835)); c.lineTo(X(0.247), Y(-0.815)); c.quadraticCurveTo(X(0.03), Y(-0.75), X(-0.208), Y(-0.82)); c.closePath(); c.fill();
  c.fillStyle = R; c.beginPath(); c.moveTo(X(-0.17), Y(-0.88)); c.quadraticCurveTo(X(-0.32), Y(-0.89), X(-0.45), Y(-0.8)); c.lineTo(X(-0.39), Y(-0.79)); c.lineTo(X(-0.41), Y(-0.745)); c.quadraticCurveTo(X(-0.28), Y(-0.79), X(-0.16), Y(-0.835)); c.closePath(); c.fill(); disc(c, R, X(-0.17), Y(-0.858), S(0.035), S(0.043)); line(c, Rd, S(0.01), [[X(-0.17), Y(-0.89)], [X(-0.165), Y(-0.83)]]);
  c.restore();
}

function scene(c, w, h, D) {
  const P = D ? NIGHT : DAY, wide = clamp((w / h - 0.8) / 1.1), r = rng(19), W = lerp(4.5, 8.2, wide), cx = w * 0.5, vy = h * 0.4, F = h * 1.0, FL = 3, ZE = 20, AR = lerp(1.5, 2.3, wide);
  const p = (X, Y, Z) => [cx + (X * F) / Z, vy + (Y * F) / Z], u = (Z) => F / Z;
  c.fillStyle = P.vault; c.fillRect(0, 0, w, h);
  /* ---- The vault: a round roof on ribs, darker as it comes near. */
  const SP = -5.6; for (let z = 3; z < ZE; z += 1) { /* near to far would hide the far, so far is laid last */ const a = p(0, SP, z), rad = W * u(z); c.fillStyle = mix(P.vault, P.air, clamp((z - 4) / 18)); c.beginPath(); c.arc(a[0], a[1], rad, 0, TAU); c.fill(); if (z % 2 === 0) { c.strokeStyle = mix(P.rib, P.air, clamp((z - 4) / 24)); c.lineWidth = 0.24 * u(z); c.beginPath(); c.arc(a[0], a[1], rad, Math.PI, TAU); c.stroke(); } }
  /* ---- The end wall, its rose, and its tall lights. */
  { const [ax, ay] = p(0, SP, ZE), s = u(ZE), fy = p(0, FL, ZE)[1]; c.fillStyle = grad(c, 0, ay - W * s, 0, fy, P.stoneL, P.stone, P.stoneD); c.beginPath(); c.arc(ax, ay, W * s, Math.PI, TAU); c.lineTo(ax + W * s, fy); c.lineTo(ax - W * s, fy); c.closePath(); c.fill();
    for (let i = 0; i < 60; i++) { c.fillStyle = alpha(i % 2 ? P.stoneD : P.stoneL, 0.28); c.fillRect(ax + (r() * 2 - 1) * W * s * 0.94, lerp(ay - s * 3, fy, r()), s * 0.7, s * 0.28); }
    const R = 2.75 * s, ry = R * 1.12 + 5;
    if (!D) glow(c, ax, ry, R * 2.6, "#fff6d0", 0.8); disc(c, P.stoneD, ax + 2, ry + 2, R * 1.1); disc(c, P.stoneL, ax, ry, R * 1.09); disc(c, P.lead, ax, ry, R);
    c.save(); c.beginPath(); c.arc(ax, ry, R * 0.97, 0, TAU); c.clip(); const petal = (a0, a1, r0, r1, k) => { c.fillStyle = k; c.beginPath(); c.arc(ax, ry, R * r1, a0, a1); c.arc(ax, ry, R * r0, a1, a0, true); c.closePath(); c.fill(); };
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, g = 0.05; petal(a + g, a + TAU / 12 - g, 0.3, 0.6, P.glass[i % 2 ? 0 : 4]); petal(a + g * 0.6, a + TAU / 12 - g * 0.6, 0.64, 0.8, P.glass[[1, 3, 2][i % 3]]); const m = a + TAU / 24; disc(c, P.glass[5], ax + Math.cos(m) * R * 0.885, ry + Math.sin(m) * R * 0.885, R * 0.065); disc(c, P.glass[i % 2 ? 1 : 2], ax + Math.cos(m) * R * 0.5, ry + Math.sin(m) * R * 0.5, R * 0.05); }
    disc(c, P.glass[1], ax, ry, R * 0.25); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; disc(c, P.glass[2], ax + Math.cos(a) * R * 0.14, ry + Math.sin(a) * R * 0.14, R * 0.055); } disc(c, P.glass[5], ax, ry, R * 0.07);
    if (D) { const mx = ax + R * 0.42, my = ry - R * 0.36; glow(c, mx, my, R * 0.9, "#dfe6ff", 0.55); disc(c, "#fbf6e2", mx, my, R * 0.2); disc(c, alpha("#c9c8c8", 0.7), mx - R * 0.05, my - R * 0.03, R * 0.05); disc(c, alpha("#c9c8c8", 0.6), mx + R * 0.07, my + R * 0.07, R * 0.035); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(c, P.lead, R * 0.028, [[ax + Math.cos(a) * R * 0.28, ry + Math.sin(a) * R * 0.28], [ax + Math.cos(a) * R, ry + Math.sin(a) * R]]); } c.strokeStyle = P.lead; c.lineWidth = R * 0.035; for (const q of [0.62, 0.81]) { c.beginPath(); c.arc(ax, ry, R * q, 0, TAU); c.stroke(); } }
    c.restore(); c.strokeStyle = P.stoneL; c.lineWidth = R * 0.05; c.beginPath(); c.arc(ax, ry, R * 1.0, 0, TAU); c.stroke();
    const n = wide > 0.4 ? 7 : 5, sp = (W * 1.75 * s) / n, b0 = vy + 0.9 * s; for (let i = 0; i < n; i++) { const x = ax + (i - (n - 1) / 2) * sp, q = sp * 0.33, t0 = Math.abs(x - ax) < R * 1.25 ? ry + R * 1.34 : ry + R * 0.35, arch = (k, o) => { c.fillStyle = k; c.beginPath(); c.moveTo(x - q - o, b0 + o); c.lineTo(x - q - o, t0 + q); c.quadraticCurveTo(x - q - o, t0 - q * 0.2 - o, x, t0 - q * 0.8 - o); c.quadraticCurveTo(x + q + o, t0 - q * 0.2 - o, x + q + o, t0 + q); c.lineTo(x + q + o, b0 + o); c.closePath(); c.fill(); }; if (!D) glow(c, x, (t0 + b0) / 2, sp, "#fff6d0", 0.5); arch(P.stoneL, 2.5); arch(D ? "#2f4a7a" : "#d5ecf2", 0); for (let j = 0; j < 7; j++) { c.fillStyle = alpha(P.glass[(i * 2 + j) % 6], D ? 0.75 : 0.6); c.fillRect(x - q + (j % 2) * q, lerp(t0 + q * 0.6, b0, j / 7), q, (b0 - t0) / 7.5); } line(c, P.lead, 1, [[x, t0 - q * 0.6], [x, b0]]); for (let j = 1; j < 5; j++) line(c, alpha(P.lead, 0.8), 0.8, [[x - q, lerp(t0, b0, j / 5)], [x + q, lerp(t0, b0, j / 5)]]); } }
  /* ---- The floor: boards that run to the end, and a red runner. */
  { const a = p(-W, FL, ZE), b = p(W, FL, ZE); poly(c, grad(c, 0, a[1], 0, h, D ? P.floor : P.floorL, P.floor, P.floorD), [a, b, p(W * 2, FL, 3), p(-W * 2, FL, 3)]); for (let X = -W; X <= W; X += 0.55) line(c, alpha(P.floorD, 0.4), 1, [p(X, FL, ZE), p(X, FL, 3)]);
    poly(c, P.runnerD, [p(-AR * 0.62, FL, ZE), p(AR * 0.62, FL, ZE), p(AR * 0.62, FL, 3), p(-AR * 0.62, FL, 3)]); poly(c, P.runner, [p(-AR * 0.55, FL, ZE), p(AR * 0.55, FL, ZE), p(AR * 0.55, FL, 3), p(-AR * 0.55, FL, 3)]); for (const X of [-0.46, 0.46]) line(c, P.gold, 1.6, [p(AR * X, FL, ZE), p(AR * X, FL, 3)]); }
  /* ---- The side walls: four floors of shelves, a gallery to each. */
  const L = [[FL, 0.45], [0.15, -2.15], [-2.45, -4.6]], bay = 2;
  for (const d of [-1, 1]) for (let z = ZE - bay; z >= 2; z -= bay) {
    const z1 = z + bay, X = d * W, fog = clamp((z - 3) / 26), K = (k) => mix(k, P.air, fog * (D ? 0.75 : 0.62)), dim = D ? 0.18 : d > 0 ? 0 : 0.2, KK = (k) => mix(K(k), "#0c0a18", dim);
    poly(c, KK(P.stone), [p(X, SP - 0.6, z), p(X, SP - 0.6, z1), p(X, FL, z1), p(X, FL, z)]);
    L.forEach(([y0, y1], li) => {
      const top = y1 + 0.35, za = z + 0.2, zb = z1 - 0.1; poly(c, KK(P.dark), [p(X, top, za), p(X, top, zb), p(X, y0 - 0.12, zb), p(X, y0 - 0.12, za)]);
      const sh = 4, hh = (y0 - 0.12 - top) / sh; for (let k = 0; k < sh; k++) { const yb = top + hh * (k + 1); let q = za + 0.05; while (q < zb - 0.08) { const t = 0.1 + r() * 0.09, bh = hh * (0.62 + r() * 0.28); if (r() < 0.07) { q += 0.16; continue; } const bk = P.books[Math.floor(r() * 7)]; poly(c, KK(bk), [p(X, yb - bh, q), p(X, yb - bh, q + t), p(X, yb, q + t), p(X, yb, q)]); if (z < 13 && r() < 0.6) { const yy = yb - bh * 0.75; poly(c, KK(P.gold), [p(X, yy, q), p(X, yy, q + t), p(X, yy + 0.04, q + t), p(X, yy + 0.04, q)]); } q += t + 0.012; } poly(c, KK(P.woodL), [p(X, yb - 0.035, za), p(X, yb - 0.035, zb), p(X, yb + 0.02, zb), p(X, yb + 0.02, za)]); }
      /* The arch of the bay, and the gallery's lip and rail above it. */
      poly(c, KK(P.wood), [p(X, y1, z), p(X, y1, z1), p(X, y1 + 0.38, z1), p(X, y1 + 0.38, z)]); poly(c, KK(P.gold), [p(X, y1 + 0.3, z), p(X, y1 + 0.3, z1), p(X, y1 + 0.35, z1), p(X, y1 + 0.35, z)]);
      const G = X - d * 0.75, yg = y1; poly(c, KK(P.woodD), [p(X, yg, z), p(X, yg, z1), p(G, yg, z1), p(G, yg, z)]); poly(c, KK(P.woodL), [p(G, yg - 0.05, z), p(G, yg - 0.05, z1), p(G, yg + 0.16, z1), p(G, yg + 0.16, z)]);
      if (li < 2) { for (let q = 0; q < 6; q++) { const zz = z1 - q * (bay / 6); line(c, KK(P.brass), Math.max(0.6, 0.045 * u(zz)), [p(G, yg - 0.05, zz), p(G, yg - 0.72, zz)]); } poly(c, KK(P.brassL), [p(G, yg - 0.78, z), p(G, yg - 0.78, z1), p(G, yg - 0.69, z1), p(G, yg - 0.69, z)]); }
    });
    /* A pillar between two bays. */
    const g = X - d * 0.16; poly(c, KK(P.stoneD), [p(X, SP, z), p(g, SP, z), p(g, FL, z), p(X, FL, z)]); poly(c, KK(P.stoneL), [p(g, SP, z), p(g, SP, z + 0.3), p(g, FL, z + 0.3), p(g, FL, z)]); poly(c, KK(P.stoneL), [p(X - d * 0.3, SP, z - 0.05), p(X - d * 0.3, SP, z + 0.4), p(X - d * 0.3, SP + 0.3, z + 0.4), p(X - d * 0.3, SP + 0.3, z - 0.05)]);
    if (D && z % 4 === 0) { const a = p(X - d * 0.5, 0.95, z), s = u(z); glow(c, a[0], a[1], s * 1.5, "#ffb95c", 0.4); disc(c, "#ffe9ac", a[0], a[1], s * 0.09, s * 0.13); }
  }
  /* The cat, up on a gallery's rail. */
  { const z = lerp(10.8, 9, wide), a = p(-(W - 0.75), 0.45 - 0.78, z); cat(c, D ? "#c98a4a" : "#d98a3c", D ? "#fff0c4" : "#fff6de", a[0], a[1], u(z) * 0.95); }
  /* ---- The rows of desks, the far ones first, and the book among them. */
  const zb = 10.5, BW = Math.min(4.7 * u(zb), w * 0.6), rows = [17.6, 15.6, 13.7, 11.9, 9.1, 7.5, 6.2]; let n = 0, drawn = false;
  const bk = () => { drawn = true; const f = p(0, FL, zb); book(c, P, D, cx, p(0, 1.5, zb)[1], BW, f[1]); };
  for (const z of rows) {
    if (z < zb && !drawn) bk(); const s = u(z), fog = clamp((z - 5) / 26) * (D ? 0.6 : 0.55), K = (k) => mix(k, P.air, fog), dy = 1.75, x0 = AR + (z < zb ? 0.25 : 0), x1 = W - 1.05, count = Math.max(1, Math.round((x1 - x0) / 1.55));
    for (const d of [-1, 1]) {
      const q = (X, Y, Z) => p(d * X, Y, Z); poly(c, alpha("#0a0814", 0.28), [q(x0, FL, z + 0.9), q(x1, FL, z + 0.9), q(x1 + 0.1, FL, z - 0.5), q(x0 - 0.1, FL, z - 0.5)]);
      for (let i = 0; i < count; i++) { const X = x0 + ((i + 0.5) / count) * (x1 - x0), a = q(X, dy, z + 0.55); reader(c, { ...P, ink: K(P.ink), face: K(P.face) }, D, a[0], a[1], u(z + 0.55) * 1.0, K(BANDS[(n * 5 + i * 3 + (d > 0 ? 1 : 0)) % 12]), n * 31 + i * 7 + d + 50); }
      poly(c, K(P.deskL), [q(x0, dy, z + 0.55), q(x1, dy, z + 0.55), q(x1, dy, z - 0.35), q(x0, dy, z - 0.35)]);
      for (let i = 0; i < count; i++) { const X = x0 + ((i + 0.5) / count) * (x1 - x0); if (D) { const g = q(X, dy, z); c.save(); c.translate(g[0], g[1]); c.scale(1, 0.34); glow(c, 0, 0, s * 0.95, "#ffe09a", 0.75); c.restore(); } poly(c, K(P.page), [q(X - 0.3, dy, z + 0.32), q(X + 0.24, dy, z + 0.32), q(X + 0.27, dy, z - 0.18), q(X - 0.33, dy, z - 0.18)]); for (let j = 0; j < 4; j++) line(c, alpha(P.text, 0.55), Math.max(0.6, s * 0.014), [q(X - 0.24, dy, z + 0.22 - j * 0.1), q(X + (j === 3 ? 0 : 0.18), dy, z + 0.22 - j * 0.1)]); const e = q(X - 0.3, dy, z + 0.28), g = q(X + 0.3, dy, z + 0.28), rr = s; disc(c, K(P.ink), e[0], e[1], rr * 0.1, rr * 0.07); disc(c, K(P.ink), g[0], g[1], rr * 0.1, rr * 0.07); }
      const a = q(x0, dy, z - 0.35), b = q(x1, FL - 0.05, z - 0.35), xa = Math.min(a[0], b[0]), ww = Math.abs(a[0] - b[0]); c.fillStyle = grad(c, 0, a[1], 0, b[1], K(P.desk), K(P.deskD)); c.fillRect(xa, a[1], ww, b[1] - a[1]); c.fillStyle = K(mix(P.deskL, "#ffffff", 0.18)); c.fillRect(xa, a[1], ww, Math.max(1, s * 0.05));
      for (let i = 0; i < count; i++) { const X0 = q(x0 + ((i + 0.06) / count) * (x1 - x0), dy + 0.17, z - 0.35), X1 = q(x0 + ((i + 0.94) / count) * (x1 - x0), FL - 0.2, z - 0.35), xx = Math.min(X0[0], X1[0]), pw = Math.abs(X1[0] - X0[0]); c.strokeStyle = alpha(K(P.deskD), 0.8); c.lineWidth = Math.max(0.8, s * 0.03); c.strokeRect(xx, X0[1], pw, X1[1] - X0[1]); const mx = wide < 0.4 && i === 0 ? q(x0 + 0.34, dy, z - 0.35)[0] : xx + pw / 2, my = (X0[1] + X1[1]) / 2; disc(c, K(P.page), mx, my, s * 0.21); mark(c, K("#2a2420"), mx, my, s * 0.1, (n + i * 3 + (d > 0 ? 2 : 0)) % 4); }
      for (let i = 0; i < count; i++) { const X = x0 + ((i + 0.93) / count) * (x1 - x0), a2 = q(X, dy, z + 0.1); lamp(c, { ...P, shade: K(P.shade), shadeD: K(P.shadeD), brass: K(P.brass) }, D, a2[0], a2[1], s * 0.95); if (D) glow(c, a2[0], a2[1] - s * 0.3, s * 1.25, "#ffc263", 0.32 * (1 - fog)); }
    } n++;
  }
  { const z = 7.6, a = p(AR * lerp(0.2, 0.4, wide), FL, z); carrier(c, P, D, a[0], a[1], u(z) * 0.95); }
  /* ---- The light: beams from the window by day, with dust; at night a pale one. */
  c.save(); c.globalCompositeOperation = "screen"; { const s = u(ZE), R = 2.3 * s, ry = 2.75 * s * 1.12 + 5; for (let i = 0; i < 4; i++) { const a = -1 + i * 0.55, x0 = cx + a * R, x1 = x0 + R * 0.4, dx = w * (wide > 0.5 ? 0.3 : 0.42), y1 = h * (0.86 + i * 0.03), sp = 2.3; const g = c.createLinearGradient(x0, ry, x0 + dx, y1); const k = D ? "#7f95d8" : "#ffe3a0", m = D ? 0.13 : 0.4; g.addColorStop(0, alpha(k, 0)); g.addColorStop(0.16, alpha(k, m)); g.addColorStop(0.6, alpha(k, m * 0.5)); g.addColorStop(1, alpha(k, 0)); poly(c, g, [[x0, ry - R * 0.4], [x1, ry - R * 0.4], [cx + dx + a * R * sp + R * 1.2, y1], [cx + dx + a * R * sp, y1]]); } }
  c.restore(); for (let i = 0; i < (D ? 26 : 90); i++) { const v = r(); disc(c, alpha(D ? "#ffd99a" : "#fffbe6", 0.25 + r() * 0.5), cx + w * (v * 0.3 + (r() - 0.5) * 0.3), h * (0.14 + v * 0.66), 0.6 + r() * 1.1); }
  /* ---- Near: the player's own desk, a page half written, and the player. */
  const ty = h * 0.86, desk = grad(c, 0, ty, 0, h, P.deskL, P.desk, P.deskD); poly(c, alpha("#0a0814", 0.35), [[0, ty - h * 0.02], [w, ty - h * 0.02], [w, ty], [0, ty]]); c.fillStyle = desk; c.fillRect(0, ty, w, h - ty); c.fillStyle = mix(P.deskL, "#ffffff", 0.25); c.fillRect(0, ty, w, Math.max(1.5, h * 0.005));
  for (let i = 0; i < 26; i++) { const y = ty + r() * (h - ty), x = r() * w; line(c, alpha(P.deskD, 0.28), 1, [[x, y], [x + w * 0.05, y + 1], [x + w * (0.1 + r() * 0.1), y - 1]]); }
  const S = h * 0.34, px = cx + S * lerp(0.42, 0.3, wide), pw = S * 0.92, sk = pw * 0.07, py = ty + h * 0.012, pb = h * 0.985; const at = (a, b) => [lerp(px - pw / 2 + sk * (1 - b), px + pw / 2 - sk * (1 - b), a), lerp(py, pb, b)];
  if (D) { c.save(); c.translate(px + pw * 0.2, h * 0.92); c.scale(1, 0.3); glow(c, 0, 0, S * 1.5, "#ffd98f", 0.8); c.restore(); }
  poly(c, D ? "#2b4a48" : "#3f6a5a", [at(-0.07, -0.08), at(1.07, -0.08), at(1.09, 1.2), at(-0.09, 1.2)]); poly(c, alpha("#140c08", 0.25), [at(0.02, 0.03), at(1.02, 0.03), at(1.02, 1.05), at(0.02, 1.05)]); poly(c, P.page, [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]);
  for (let i = 0; i < 6; i++) { const b = 0.13 + i * 0.145; line(c, alpha(P.pageD, 0.9), 1, [at(0.07, b + 0.03), at(0.93, b + 0.03)]); if (i > 2) continue; let a = 0.08; const end = i === 2 ? 0.5 : 0.92; while (a < end) { const l = Math.min(end - a, 0.05 + r() * 0.1), pts = []; for (let j = 0; j <= 7; j++) { const q = at(a + (l * j) / 7, b); pts.push([q[0], q[1] + (j % 2 ? -1 : 1) * h * 0.0034]); } line(c, D ? "#33244a" : "#2b2f5c", Math.max(1.1, h * 0.0028), pts); a += l + 0.03; } }
  /* The inkwell and a lamp of the player's own. */
  const lx = Math.min(w - S * 0.17, px + pw * 0.86), ly = ty + h * 0.045; lamp(c, P, D, lx, ly, S * 0.74); if (D) { const k = S * 0.74, g = c.createLinearGradient(0, ly - k * 0.42, 0, h); g.addColorStop(0, alpha("#ffdf96", 0.42)); g.addColorStop(1, alpha("#ffdf96", 0)); poly(c, g, [[lx - k * 0.23, ly - k * 0.41], [lx + k * 0.23, ly - k * 0.41], [lx + k * 0.7, h], [lx - k * 0.95, h]]); }
  { const x = px + pw * 0.6, y = ty + h * 0.095, k = h * 0.024; disc(c, alpha("#140c08", 0.35), x + k * 0.4, y, k * 1.5, k * 0.45); poly(c, D ? "#3b5d84" : "#3f6f94", [[x - k * 1.1, y], [x - k * 0.8, y - k * 1.4], [x + k * 0.8, y - k * 1.4], [x + k * 1.1, y]]); poly(c, alpha("#ffffff", 0.35), [[x - k * 0.8, y - k * 0.1], [x - k * 0.6, y - k * 1.3], [x - k * 0.3, y - k * 1.3], [x - k * 0.45, y - k * 0.1]]); disc(c, P.brass, x, y - k * 1.45, k * 0.75, k * 0.28); disc(c, "#14162a", x, y - k * 1.48, k * 0.52, k * 0.17); }
  const hd = at(0.53, 0.5), gx = px - pw * 0.5 - S * 0.44; scribe(c, P, D, gx, h * 1.02, S * 1.08, hd);
  /* The hand and the quill. */
  { const k = S; c.save(); c.translate(hd[0], hd[1]); const q = (a) => a * k; c.fillStyle = "#fffdf4"; c.strokeStyle = alpha("#5b4a3a", 0.6); c.beginPath(); c.moveTo(q(0.0), q(-0.03)); c.bezierCurveTo(q(0.02), q(-0.2), q(0.1), q(-0.34), q(0.23), q(-0.43)); c.bezierCurveTo(q(0.24), q(-0.3), q(0.19), q(-0.14), q(0.02), q(-0.02)); c.closePath(); c.fill(); c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(q(0.08), q(-0.2), q(0.22), q(-0.41)); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(q(0.05 + i * 0.035), q(-0.12 - i * 0.065)); c.lineTo(q(0.09 + i * 0.035), q(-0.12 - i * 0.065)); c.stroke(); } line(c, "#3a2c20", 2, [[0, 0], [q(-0.012), q(0.028)]]); poly(c, "#fffdf4", [[q(-0.24), q(-0.02)], [q(-0.16), q(-0.05)], [q(-0.1), q(0.12)], [q(-0.19), q(0.16)]]); disc(c, P.ink, q(-0.07), q(0.045), q(0.09), q(0.07), -0.2); for (let i = 0; i < 3; i++) line(c, P.inkL, q(0.034), [[q(-0.05 + i * 0.012), q(-0.005 + i * 0.03)], [q(0.0 + i * 0.006), q(-0.012 + i * 0.03)]]); c.restore(); }
  if (D) glow(c, lx, ly - S * 0.35, S * 0.8, "#ffc263", 0.35);
  const g = c.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.5, w / 2, h * 0.5, Math.hypot(w, h) * 0.56); g.addColorStop(0, "rgba(10,8,24,0)"); g.addColorStop(1, D ? "rgba(6,5,20,0.55)" : "rgba(60,30,8,0.3)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
}

/* A still is painted once for a size and a theme, and shown again after. */
let kept = null, key = "";
export function paint(c, w, h, t, D) {
  const k = clamp(devicePixelRatio || 1, 1, 2), now = [w, h, D, k].join();
  if (now !== key) { key = now; kept = document.createElement("canvas"); kept.width = Math.round(w * k); kept.height = Math.round(h * k); const o = kept.getContext("2d"); o.setTransform(k, 0, 0, k, 0, 0); scene(o, w, h, D); }
  c.drawImage(kept, 0, 0, w, h);
}
