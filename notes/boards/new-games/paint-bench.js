/* Two to a Bench: a still for the boards of plans/new-games.md. Two people at
   one keyboard and one sentence: the left sitter has the left hand's letters,
   and the right sitter the right's. A garden workshop, seen from behind the
   two of them: a bench at a window, a wide keyboard on it, a kettle, a bird on
   the sill, and a dog asleep below. Afternoon in the light theme, with the
   light from the window; evening in the dark one, with a lamp on the bench. */
import { TAU, rng, mix, alpha, clamp, lerp, glow, sky, stars } from "../../trials/new-games/kit.js";

export const screen = {
  title: "Two to a Bench", hud: "Sentence 3 of 10", enter: false, plates: [],
  line: `<span class="done">the qu</span><span class="cur">i</span>ck brown fox<span class="note">Circle keys are the left sitter's, square keys the right's. The next key is the right sitter's.</span>`,
};

const DAY = {
  sky: [[0, "#74b4dd"], [0.7, "#cfe8ec"], [1, "#f7ecc9"]], hillA: "#a5c3b4", hillB: "#86ae7e", lawnA: "#a9c863", lawnB: "#7fae4c", path: "#e6cf9d", leaf: ["#2f6238", "#437f41", "#6da14b", "#a9c95c"], trunk: "#6a4a33", hedge: "#477a42", fence: "#f6efdc", fenceD: "#cdbf9d",
  wall: "#c79f6a", wallL: "#dcb984", wallD: "#9d7647", frame: "#f5ead0", frameD: "#cdb68c", bench: "#b9793f", benchL: "#e0a863", benchD: "#7d4b26", under: "#5b3a24", underD: "#3f281a", floor: "#8d6340", floorL: "#a97a50", floorD: "#64432b",
  iron: "#5d6670", ironL: "#aab4bc", ironD: "#373d45", brass: "#cf9f42", brassL: "#f6d88c", kettle: "#c7583c", kettleL: "#ec8d67", kettleD: "#8c3423", shade: "#3f8a68", shadeD: "#29604a",
  board: "#3a4048", boardL: "#5b636d", boardD: "#22262c", keyL: "#fff6e0", keyLd: "#cdb88e", keyR: "#e6f0f2", keyRd: "#9fb4bd", mark: "#22262c", hot: "#ffc845", hotD: "#b57d12",
  ink: "#25282f", inkL: "#474a54", rim: "#ffeebd", face: "#766d65", pad: "#5d5650", light: "#fff0bf", dog: "#c98d50", dogL: "#f0c78c", dogD: "#8a5a30", rug: "#4d7a88", rugL: "#dfc88f",
};
const NIGHT = {
  sky: [[0, "#101a40"], [0.6, "#27396f"], [1, "#54639a"]], hillA: "#33457a", hillB: "#263a63", lawnA: "#2c4a63", lawnB: "#1c3249", path: "#5c6b90", leaf: ["#0f1f35", "#172c44", "#223d54", "#35546a"], trunk: "#161a2a", hedge: "#142a3d", fence: "#7f8cb4", fenceD: "#4c5b86",
  wall: "#553e3c", wallL: "#77544a", wallD: "#392a30", frame: "#8a6a58", frameD: "#523d3e", bench: "#8c5832", benchL: "#dc9a52", benchD: "#4b2e24", under: "#2c1f24", underD: "#1b141b", floor: "#3c2b2c", floorL: "#56403a", floorD: "#251b21",
  iron: "#464a58", ironL: "#a98e74", ironD: "#23252f", brass: "#c79240", brassL: "#ffdd94", kettle: "#a04532", kettleL: "#f0945c", kettleD: "#5c2620", shade: "#4bab7e", shadeD: "#2b6d52",
  board: "#23262e", boardL: "#4d4a4c", boardD: "#101218", keyL: "#f3dfb6", keyLd: "#94764e", keyR: "#c9d3d6", keyRd: "#697a86", mark: "#17191f", hot: "#ffc845", hotD: "#9a6812",
  ink: "#15161d", inkL: "#393a46", rim: "#ffc173", face: "#645955", pad: "#4d4543", light: "#ffca73", dog: "#8a5d3a", dogL: "#c08a55", dogD: "#513524", rug: "#2d4a5c", rugL: "#8f7a58",
};

const disc = (c, k, x, y, r, ry = r, a = 0) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, Math.max(0, r), Math.max(0, ry), a, 0, TAU); c.fill(); };
const poly = (c, k, pts) => { c.fillStyle = k; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const line = (c, k, lw, pts) => { c.strokeStyle = k; c.lineWidth = lw; c.lineCap = c.lineJoin = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const box = (c, k, x, y, w, h) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
const grad = (c, x0, y0, x1, y1, ...k) => { const g = c.createLinearGradient(x0, y0, x1, y1); k.forEach((v, i) => g.addColorStop(i / (k.length - 1), v)); return g; };
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

/* The garden beyond the glass, inside the box x, y, w, h. */
function garden(c, P, D, x, y, w, h, r) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); sky(c, w, h, P.sky, 0, h * 0.62);
  if (D) { stars(c, w, h * 0.45, 8, 50, 0.95); const mx = w * 0.24, my = h * 0.24, m = h * 0.075; glow(c, mx, my, m * 5, "#dfe6ff", 0.35); disc(c, "#fbf5de", mx, my, m); disc(c, alpha("#c8c6c4", 0.6), mx - m * 0.3, my - m * 0.1, m * 0.22); disc(c, alpha("#c8c6c4", 0.6), mx + m * 0.3, my + m * 0.35, m * 0.16); }
  else { for (const [a, b, s] of [[0.2, 0.18, 1], [0.52, 0.1, 0.7]]) { c.fillStyle = "rgba(255,255,255,0.85)"; c.beginPath(); for (let i = 0; i < 5; i++) { const q = w * a + (i - 2) * h * 0.12 * s, e = h * (0.08 - Math.abs(i - 2) * 0.02) * s; c.moveTo(q + h * 0.14 * s, h * b); c.ellipse(q, h * b, h * 0.14 * s, e, 0, 0, TAU); } c.fill(); } glow(c, w * 0.95, 0, h * 1.5, P.light, 0.7); }
  const hill = (k, b, a, f, o) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 40; i++) c.lineTo((w * i) / 40, h * (b - a * Math.sin(i / 40 * f + o))); c.lineTo(w, h); c.fill(); };
  hill(P.hillA, 0.56, 0.1, 5, 0.6); hill(P.hillB, 0.6, 0.05, 7, 2);
  for (let i = 0; i < w / (h * 0.09) + 1; i++) { const q = i * h * 0.09, z = h * (0.07 + r() * 0.03); disc(c, P.hedge, q, h * 0.64, z, z * 0.95); disc(c, mix(P.hedge, P.leaf[2], 0.45), q - z * 0.2, h * 0.615, z * 0.6, z * 0.5); }
  c.fillStyle = grad(c, 0, h * 0.64, 0, h, P.lawnA, P.lawnB); c.fillRect(0, h * 0.66, w, h * 0.34);
  const n = Math.ceil(w / (h * 0.075)); box(c, P.fenceD, 0, h * 0.655, w, h * 0.02); box(c, P.fenceD, 0, h * 0.71, w, h * 0.02); for (let i = 0; i <= n; i++) { const q = i * h * 0.075; poly(c, P.fence, [[q, h * 0.745], [q, h * 0.625], [q + h * 0.018, h * 0.6], [q + h * 0.036, h * 0.625], [q + h * 0.036, h * 0.745]]); }
  c.fillStyle = P.path; c.beginPath(); c.moveTo(w * 0.36, h); c.bezierCurveTo(w * 0.42, h * 0.9, w * 0.56, h * 0.86, w * 0.5, h * 0.75); c.lineTo(w * 0.53, h * 0.75); c.bezierCurveTo(w * 0.62, h * 0.86, w * 0.52, h * 0.92, w * 0.5, h); c.fill();
  const fl = D ? ["#8f86c0", "#b8a0c8", "#7f9ac8"] : ["#e4574a", "#f6c440", "#fff4e0", "#c874b8"]; for (let i = 0; i < 90; i++) { const q = r() * w, e = h * (0.79 + r() * 0.2); if (q > w * 0.36 && q < w * 0.62) continue; disc(c, P.leaf[1], q, e, h * 0.024, h * 0.02); disc(c, fl[i % fl.length], q + h * 0.006, e - h * 0.022, h * 0.012); }
  /* The tree, with a swing of rope and a board. */
  const tx = w * 0.76, ty = h * 0.86, T = h * 0.92; disc(c, alpha("#0a1a18", 0.28), tx - T * 0.16, ty, T * 0.4, T * 0.045); c.fillStyle = P.trunk; c.beginPath(); c.moveTo(tx - T * 0.075, ty); c.quadraticCurveTo(tx - T * 0.03, ty - T * 0.2, tx - T * 0.04, ty - T * 0.45); c.lineTo(tx + T * 0.04, ty - T * 0.45); c.quadraticCurveTo(tx + T * 0.03, ty - T * 0.2, tx + T * 0.08, ty); c.fill(); line(c, P.trunk, T * 0.03, [[tx, ty - T * 0.36], [tx - T * 0.26, ty - T * 0.5]]); for (const o of [-0.23, -0.14]) line(c, D ? "#8a86a0" : "#d8c49a", 1.2, [[tx + o * T, ty - T * 0.46], [tx + o * T, ty - T * 0.1]]); box(c, P.fenceD, tx - T * 0.25, ty - T * 0.105, T * 0.13, T * 0.022);
  const lobes = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, q = 0.22 + (i % 2) * 0.05; lobes.push([tx + Math.cos(a) * q * T * 1.35, ty - T * 0.66 + Math.sin(a) * q * T * 0.85, T * (0.09 + r() * 0.035)]); } disc(c, P.leaf[0], tx, ty - T * 0.66, T * 0.33, T * 0.23); lobes.forEach(([a, b, q]) => disc(c, P.leaf[0], a, b, q)); lobes.forEach(([a, b, q]) => disc(c, P.leaf[1], a + T * 0.015, b - T * 0.025, q * 0.8)); disc(c, P.leaf[1], tx, ty - T * 0.69, T * 0.27, T * 0.17); for (let i = 0; i < 15; i++) disc(c, P.leaf[2], tx + (r() - 0.35) * T * 0.52, ty - T * (0.62 + r() * 0.24), T * (0.035 + r() * 0.03)); for (let i = 0; i < 9; i++) disc(c, P.leaf[3], tx + (r() * 0.32) * T, ty - T * (0.7 + r() * 0.18), T * (0.02 + r() * 0.018));
  if (!D) for (let i = 0; i < 9; i++) disc(c, "#d9432f", tx + (r() - 0.5) * T * 0.6, ty - T * (0.5 + r() * 0.3), T * 0.016);
  c.restore();
}
function robin(c, D, x, y, s) {
  const k = D ? "#5d5a72" : "#8b6a4c", b = D ? "#c77a4c" : "#e07a3c", d = D ? "#35344a" : "#5c4430"; line(c, d, s * 0.05, [[x - s * 0.04, y - s * 0.16], [x - s * 0.05, y]]); line(c, d, s * 0.05, [[x + s * 0.1, y - s * 0.16], [x + s * 0.1, y]]); poly(c, d, [[x + s * 0.3, y - s * 0.42], [x + s * 0.82, y - s * 0.3], [x + s * 0.78, y - s * 0.18], [x + s * 0.28, y - s * 0.24]]);
  disc(c, k, x + s * 0.06, y - s * 0.38, s * 0.36, s * 0.27, 0.16); disc(c, b, x - s * 0.13, y - s * 0.38, s * 0.22, s * 0.23); disc(c, D ? "#a7a3b8" : "#f0e4cc", x - s * 0.02, y - s * 0.2, s * 0.18, s * 0.09); disc(c, k, x - s * 0.18, y - s * 0.66, s * 0.2, s * 0.18); disc(c, b, x - s * 0.25, y - s * 0.6, s * 0.12, s * 0.12); poly(c, D ? "#c79a4c" : "#d9a23a", [[x - s * 0.36, y - s * 0.7], [x - s * 0.52, y - s * 0.64], [x - s * 0.36, y - s * 0.6]]); disc(c, "#14110e", x - s * 0.23, y - s * 0.7, s * 0.035); disc(c, d, x + s * 0.16, y - s * 0.4, s * 0.24, s * 0.13, 0.3);
}
function kettle(c, P, D, x, y, s) {
  disc(c, alpha("#1a0e08", 0.35), x + s * 0.05, y, s * 0.62, s * 0.1); c.fillStyle = P.ironD; rrect(c, x - s * 0.5, y - s * 0.16, s, s * 0.17, s * 0.04); c.fill(); for (let i = 0; i < 6; i++) disc(c, "#ff9c3c", x - s * 0.3 + i * s * 0.12, y - s * 0.075, s * 0.028); line(c, P.iron, s * 0.05, [[x - s * 0.44, y - s * 0.19], [x + s * 0.44, y - s * 0.19]]);
  c.strokeStyle = P.ironD; c.lineWidth = s * 0.06; c.beginPath(); c.ellipse(x, y - s * 0.74, s * 0.3, s * 0.34, 0, Math.PI, TAU); c.stroke(); box(c, P.benchL, x - s * 0.13, y - s * 1.12, s * 0.26, s * 0.09);
  poly(c, P.kettle, [[x + s * 0.28, y - s * 0.42], [x + s * 0.62, y - s * 0.76], [x + s * 0.7, y - s * 0.7], [x + s * 0.4, y - s * 0.26]]); c.fillStyle = grad(c, x - s * 0.45, 0, x + s * 0.45, 0, P.kettleD, P.kettle, P.kettleL); c.beginPath(); c.moveTo(x - s * 0.42, y - s * 0.22); c.bezierCurveTo(x - s * 0.5, y - s * 0.55, x - s * 0.28, y - s * 0.76, x, y - s * 0.76); c.bezierCurveTo(x + s * 0.28, y - s * 0.76, x + s * 0.5, y - s * 0.55, x + s * 0.42, y - s * 0.22); c.closePath(); c.fill(); disc(c, P.kettleD, x, y - s * 0.74, s * 0.18, s * 0.045); disc(c, P.brass, x, y - s * 0.8, s * 0.05); disc(c, alpha("#ffffff", D ? 0.35 : 0.5), x + s * 0.2, y - s * 0.54, s * 0.05, s * 0.12, -0.5);
  for (let i = 0; i < 9; i++) { const v = i / 8; glow(c, x + s * (0.72 + v * 0.3 + Math.sin(v * 7) * 0.09), y - s * (0.8 + v * 1.0), s * (0.09 + v * 0.17), D ? "#ffe2c0" : "#ffffff", 0.7 * (1 - v * 0.8)); }
}
function lamp(c, P, D, x, y, s) {
  disc(c, alpha("#1a0e08", 0.35), x + s * 0.04, y, s * 0.34, s * 0.06); disc(c, P.brass, x, y - s * 0.03, s * 0.25, s * 0.06); disc(c, P.brassL, x - s * 0.03, y - s * 0.045, s * 0.15, s * 0.025); line(c, P.brass, s * 0.05, [[x, y - s * 0.04], [x, y - s * 0.62]]); disc(c, P.brass, x, y - s * 0.3, s * 0.05);
  c.fillStyle = D ? P.shade : P.shade; c.beginPath(); c.moveTo(x - s * 0.38, y - s * 0.58); c.bezierCurveTo(x - s * 0.34, y - s * 0.98, x + s * 0.34, y - s * 0.98, x + s * 0.38, y - s * 0.58); c.closePath(); c.fill(); c.fillStyle = alpha(P.shadeD, 0.7); c.beginPath(); c.moveTo(x - s * 0.38, y - s * 0.58); c.bezierCurveTo(x - s * 0.35, y - s * 0.8, x - s * 0.25, y - s * 0.86, x - s * 0.15, y - s * 0.87); c.quadraticCurveTo(x - s * 0.22, y - s * 0.75, x - s * 0.2, y - s * 0.58); c.closePath(); c.fill(); box(c, D ? "#fff3c2" : P.brassL, x - s * 0.37, y - s * 0.59, s * 0.74, s * 0.045); disc(c, P.brass, x, y - s * 0.9, s * 0.045);
}
/* The dog, curled up asleep, nose to tail. */
function dog(c, P, x, y, s) {
  disc(c, alpha("#0a0608", 0.35), x, y, s * 0.62, s * 0.12); disc(c, P.dogD, x + s * 0.02, y - s * 0.2, s * 0.56, s * 0.25); disc(c, P.dog, x + s * 0.04, y - s * 0.24, s * 0.53, s * 0.23); disc(c, P.dog, x + s * 0.3, y - s * 0.28, s * 0.28, s * 0.22); c.strokeStyle = alpha(P.dogL, 0.8); c.lineWidth = s * 0.02; c.beginPath(); c.ellipse(x + s * 0.06, y - s * 0.24, s * 0.5, s * 0.22, 0, -2.4, -0.5); c.stroke();
  c.strokeStyle = P.dogD; c.beginPath(); c.arc(x + s * 0.32, y - s * 0.16, s * 0.2, -2.7, -1.1); c.stroke(); c.strokeStyle = P.dog; c.lineCap = "round"; c.lineWidth = s * 0.11; c.beginPath(); c.moveTo(x + s * 0.5, y - s * 0.1); c.quadraticCurveTo(x + s * 0.2, y + s * 0.03, x - s * 0.12, y - s * 0.035); c.stroke(); line(c, P.dogL, s * 0.075, [[x - s * 0.13, y - s * 0.035], [x - s * 0.05, y - s * 0.02]]);
  disc(c, P.dog, x - s * 0.3, y - s * 0.24, s * 0.2, s * 0.17); disc(c, P.dogL, x - s * 0.4, y - s * 0.15, s * 0.16, s * 0.09, -0.15); disc(c, "#1d1512", x - s * 0.54, y - s * 0.17, s * 0.04, s * 0.032); c.strokeStyle = "#1d1512"; c.lineWidth = s * 0.018; c.beginPath(); c.arc(x - s * 0.36, y - s * 0.26, s * 0.04, 0.3, 2.7); c.stroke(); c.fillStyle = P.dogD; c.beginPath(); c.moveTo(x - s * 0.24, y - s * 0.4); c.bezierCurveTo(x - s * 0.06, y - s * 0.42, x - s * 0.04, y - s * 0.16, x - s * 0.14, y - s * 0.07); c.bezierCurveTo(x - s * 0.24, y - s * 0.14, x - s * 0.24, y - s * 0.28, x - s * 0.24, y - s * 0.4); c.fill();
}
/* A sitter from behind: x is the middle, y the seat, s the height from seat to
   crown. turn is 1 to look right and -1 to look left. */
function sitter(c, P, x, y, s, turn, band, bandD) {
  c.save(); c.translate(x, y); c.scale(s * turn, s); const ink = P.ink, edge = c.createLinearGradient(0, -1.02, 0, -0.42); edge.addColorStop(0, P.rim); edge.addColorStop(1, ink);
  const lit = (draw, dy) => { c.save(); draw(edge); c.clip(); c.translate(0, dy); draw(ink); c.restore(); };
  lit((k) => { c.fillStyle = k; c.beginPath(); c.moveTo(-0.12, -0.63); c.bezierCurveTo(-0.32, -0.63, -0.47, -0.55, -0.48, -0.4); c.bezierCurveTo(-0.485, -0.3, -0.43, -0.26, -0.44, -0.17); c.bezierCurveTo(-0.5, -0.08, -0.47, 0.045, -0.3, 0.05); c.bezierCurveTo(-0.14, 0.06, -0.05, 0.045, 0, 0.025); c.bezierCurveTo(0.05, 0.045, 0.14, 0.06, 0.3, 0.05); c.bezierCurveTo(0.47, 0.045, 0.5, -0.08, 0.44, -0.17); c.bezierCurveTo(0.43, -0.26, 0.485, -0.3, 0.48, -0.4); c.bezierCurveTo(0.47, -0.55, 0.32, -0.63, 0.12, -0.63); c.closePath(); c.fill(); }, 0.018);
  /* The back: a paler saddle, the spine, and the shoulder blades. */
  const g = c.createRadialGradient(0, -0.2, 0.02, 0, -0.2, 0.36); g.addColorStop(0, alpha(P.inkL, 0.75)); g.addColorStop(1, alpha(P.inkL, 0)); disc(c, g, 0, -0.2, 0.34, 0.26);
  c.strokeStyle = alpha("#000000", 0.35); c.lineWidth = 0.014; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -0.5); c.quadraticCurveTo(0.012, -0.25, 0, 0); c.stroke(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 0.12, -0.46); c.quadraticCurveTo(d * 0.25, -0.38, d * 0.2, -0.25); c.stroke(); }
  c.strokeStyle = alpha(P.inkL, 0.9); c.lineWidth = 0.01; for (let i = 0; i < 9; i++) { const a = -0.28 + i * 0.07; c.beginPath(); c.moveTo(a, -0.12 + Math.abs(a) * 0.3); c.lineTo(a * 1.03, -0.07 + Math.abs(a) * 0.3); c.stroke(); }
  /* The head, turned toward the other. */
  c.fillStyle = P.face; c.beginPath(); c.moveTo(0.17, -0.8); c.bezierCurveTo(0.245, -0.81, 0.24, -0.765, 0.25, -0.75); c.bezierCurveTo(0.3, -0.73, 0.305, -0.66, 0.255, -0.635); c.bezierCurveTo(0.2, -0.61, 0.15, -0.63, 0.13, -0.67); c.closePath(); c.fill();
  lit((k) => { c.fillStyle = k; c.beginPath(); c.moveTo(-0.18, -0.62); c.bezierCurveTo(-0.25, -0.74, -0.23, -0.95, -0.03, -0.99); c.bezierCurveTo(0.12, -1.02, 0.225, -0.93, 0.225, -0.82); c.bezierCurveTo(0.23, -0.72, 0.19, -0.64, 0.12, -0.6); c.bezierCurveTo(0.03, -0.56, -0.12, -0.57, -0.18, -0.62); c.fill(); }, 0.016);
  c.fillStyle = P.face; c.beginPath(); c.moveTo(0.196, -0.79); c.bezierCurveTo(0.245, -0.8, 0.245, -0.765, 0.253, -0.75); c.bezierCurveTo(0.3, -0.73, 0.305, -0.66, 0.255, -0.635); c.bezierCurveTo(0.22, -0.62, 0.17, -0.64, 0.155, -0.675); c.closePath(); c.fill(); disc(c, ink, 0.198, -0.808, 0.052, 0.024, 0.25); disc(c, "#f6eeda", 0.222, -0.766, 0.014, 0.016); disc(c, "#14100e", 0.228, -0.764, 0.008); disc(c, "#14100e", 0.284, -0.71, 0.009); c.strokeStyle = "#14100e"; c.lineWidth = 0.009; c.beginPath(); c.moveTo(0.283, -0.672); c.quadraticCurveTo(0.25, -0.65, 0.222, -0.672); c.stroke();
  disc(c, P.inkL, 0.07, -0.745, 0.044, 0.058); disc(c, mix(P.face, ink, 0.35), 0.075, -0.74, 0.025, 0.036);
  /* The bandana, with its knot at the back and two tails. */
  c.fillStyle = band; c.beginPath(); c.moveTo(-0.218, -0.87); c.quadraticCurveTo(0.02, -0.81, 0.217, -0.88); c.lineTo(0.23, -0.805); c.quadraticCurveTo(0.02, -0.73, -0.226, -0.79); c.closePath(); c.fill(); c.fillStyle = alpha(bandD, 0.75); c.beginPath(); c.moveTo(-0.226, -0.81); c.quadraticCurveTo(0.02, -0.75, 0.227, -0.826); c.lineTo(0.23, -0.805); c.quadraticCurveTo(0.02, -0.73, -0.226, -0.79); c.closePath(); c.fill();
  c.fillStyle = bandD; c.beginPath(); c.moveTo(-0.13, -0.82); c.quadraticCurveTo(-0.13, -0.68, -0.21, -0.57); c.lineTo(-0.155, -0.59); c.lineTo(-0.125, -0.545); c.quadraticCurveTo(-0.06, -0.68, -0.09, -0.82); c.closePath(); c.fill(); c.fillStyle = band; c.beginPath(); c.moveTo(-0.13, -0.83); c.quadraticCurveTo(-0.22, -0.76, -0.35, -0.72); c.lineTo(-0.3, -0.7); c.lineTo(-0.31, -0.65); c.quadraticCurveTo(-0.16, -0.7, -0.09, -0.79); c.closePath(); c.fill(); disc(c, band, -0.115, -0.808, 0.042, 0.046); line(c, bandD, 0.011, [[-0.135, -0.835], [-0.105, -0.785]]);
  c.restore();
}
/* An arm from a shoulder over the bench's edge, and a hand on the keys. The
   hand's fingers go to the points given; w is the arm's width. */
function reach(c, P, sh, el, hd, tips, thumb, w) {
  const run = (k, lw, dx, dy) => { c.strokeStyle = k; c.lineWidth = lw; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(sh[0] + dx, sh[1] + dy); c.quadraticCurveTo(el[0] + dx, el[1] + dy, hd[0] + dx, hd[1] + dy); c.stroke(); };
  c.save(); c.globalAlpha = 0.28; run("#120a06", w, w * 0.08, w * 0.3); c.restore(); run(P.rim, w, 0, -w * 0.045); run(P.ink, w, 0, w * 0.03);
  const f = (p, z) => { const q = [lerp(hd[0], p[0], 0.45), lerp(hd[1], p[1], 0.45) - w * 0.05]; line(c, alpha("#120a06", 0.3), w * z, [[hd[0] + 2, hd[1] + 3], [q[0] + 2, q[1] + 4], [p[0] + 2, p[1] + 3]]); line(c, P.inkL, w * z, [[hd[0], hd[1]], q, p]); line(c, P.pad, w * z * 0.55, [[lerp(q[0], p[0], 0.75), lerp(q[1], p[1], 0.75)], p]); };
  f(thumb, 0.3); for (const p of tips) f(p, 0.29); disc(c, P.rim, hd[0], hd[1] - w * 0.05, w * 0.6, w * 0.46); disc(c, P.ink, hd[0], hd[1], w * 0.6, w * 0.46); for (let i = 0; i < tips.length; i++) disc(c, P.inkL, lerp(hd[0], tips[i][0], 0.32), lerp(hd[1], tips[i][1], 0.32) - w * 0.05, w * 0.12, w * 0.085);
}

function scene(c, w, h, D) {
  const P = D ? NIGHT : DAY, r = rng(63), n = w < h, cx = w * 0.5, bB = h * 0.325, bF = h * 0.605, rad = (x, y, q, k, a) => glow(c, x, y, q, k, a);
  /* ---- The wall of boards, and what hangs on it. */
  c.fillStyle = grad(c, 0, 0, 0, bB, P.wallD, P.wall); c.fillRect(0, 0, w, bB + 2); const bw = h * 0.085; for (let x = 0, i = 0; x < w; x += bw, i++) { box(c, alpha(i % 3 ? P.wallL : P.wallD, 0.3), x, 0, bw - 1.5, bB); line(c, alpha(P.wallD, 0.9), 1.4, [[x, 0], [x, bB]]); for (let j = 0; j < 3; j++) line(c, alpha(P.wallD, 0.35), 1, [[x + bw * (0.25 + j * 0.2), r() * bB], [x + bw * (0.25 + j * 0.2) + 1, r() * bB]]); }
  const ww = Math.min(w * 0.9, h * 1.3), wx = cx - ww / 2, wy = h * 0.035, wh = h * 0.245, fr = h * 0.018;
  if (!n) {
    /* Left: a rail of tools. Right: a shelf of pots and jars. */
    const L = wx - fr * 2, ry = h * 0.05; box(c, P.benchD, w * 0.012, ry, L - w * 0.03, h * 0.014); box(c, P.benchL, w * 0.012, ry, L - w * 0.03, h * 0.004); const T = (f) => w * 0.012 + (L - w * 0.03) * f, H = h * 0.17;
    { const x = T(0.16); line(c, P.benchL, h * 0.014, [[x, ry + h * 0.02], [x, ry + H]]); c.fillStyle = P.iron; rrect(c, x - h * 0.036, ry + h * 0.012, h * 0.072, h * 0.03, 3); c.fill(); box(c, P.ironL, x - h * 0.034, ry + h * 0.014, h * 0.066, h * 0.006); }
    { const x = T(0.46); poly(c, P.iron, [[x - h * 0.03, ry + h * 0.06], [x + h * 0.03, ry + h * 0.06], [x + h * 0.012, ry + H * 1.18], [x - h * 0.004, ry + H * 1.18]]); poly(c, P.ironL, [[x - h * 0.03, ry + h * 0.06], [x - h * 0.018, ry + h * 0.06], [x + h * 0.002, ry + H * 1.18], [x - h * 0.004, ry + H * 1.18]]); c.fillStyle = P.benchL; rrect(c, x - h * 0.034, ry + h * 0.012, h * 0.068, h * 0.052, h * 0.014); c.fill(); disc(c, P.wallD, x, ry + h * 0.036, h * 0.017, h * 0.011); }
    for (const [f, z, k] of [[0.7, 0.8, P.kettle], [0.82, 0.68, P.shade], [0.94, 0.9, P.brass]]) { const x = T(f); line(c, P.ironL, h * 0.008, [[x, ry + h * 0.05], [x, ry + H * z]]); line(c, k, h * 0.018, [[x, ry + h * 0.018], [x, ry + h * 0.06]]); }
    const R = wx + ww + fr * 2 + w * 0.012, rw = w - R - w * 0.012, sy = h * 0.175; box(c, alpha("#1a0e08", 0.25), R, sy + h * 0.014, rw, h * 0.02); box(c, P.bench, R, sy, rw, h * 0.017); box(c, P.benchL, R, sy, rw, h * 0.005);
    const pot = (x, s, k) => { poly(c, k, [[x - s * 0.5, sy - s * 0.9], [x + s * 0.5, sy - s * 0.9], [x + s * 0.36, sy], [x - s * 0.36, sy]]); box(c, mix(k, "#ffffff", 0.2), x - s * 0.56, sy - s * 1.02, s * 1.12, s * 0.22); poly(c, alpha("#1a0e08", 0.2), [[x + s * 0.1, sy - s * 0.8], [x + s * 0.5, sy - s * 0.8], [x + s * 0.36, sy], [x + s * 0.1, sy]]); };
    const a = R + rw * 0.2; pot(a, h * 0.045, D ? "#8a4a38" : "#c96f45"); for (let i = 0; i < 9; i++) { const q = -1.2 + i * 0.3; c.strokeStyle = P.leaf[1 + (i % 3)]; c.lineWidth = h * 0.008; c.beginPath(); c.moveTo(a, sy - h * 0.044); c.quadraticCurveTo(a + q * h * 0.02, sy - h * 0.1, a + q * h * 0.042, sy - h * (0.09 - Math.abs(q) * 0.018)); c.stroke(); }
    for (const [f, k] of [[0.52, P.brass], [0.72, P.leaf[2]], [0.91, P.kettle]]) { const x = R + rw * f, s = h * 0.034; c.fillStyle = alpha(D ? "#8fa0b8" : "#eaf4f2", 0.55); rrect(c, x - s * 0.5, sy - s * 1.5, s, s * 1.5, 3); c.fill(); box(c, k, x - s * 0.42, sy - s * 0.95, s * 0.84, s * 0.88); box(c, P.ironD, x - s * 0.52, sy - s * 1.65, s * 1.04, s * 0.24); box(c, alpha("#ffffff", 0.4), x - s * 0.36, sy - s * 1.35, s * 0.12, s * 1.1); }
    { const x = R + rw * 0.74, y = sy + h * 0.012; c.strokeStyle = D ? "#a88a5c" : "#e0c386"; c.lineWidth = h * 0.007; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, y + h * 0.045, h * (0.025 + i * 0.006), h * (0.036 + i * 0.006), 0, 0, TAU); c.stroke(); } }
  }
  /* ---- The window, its panes, its sill, and the bird. */
  box(c, alpha("#1a0e08", 0.25), wx - fr + 3, wy - fr + 5, ww + fr * 2, wh + fr * 2.6); box(c, P.frame, wx - fr, wy - fr, ww + fr * 2, wh + fr * 2); garden(c, P, D, wx, wy, ww, wh, r);
  c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip(); for (let i = 0; i < 3; i++) { const x = wx + ww * (0.1 + i * 0.34); poly(c, alpha("#ffffff", D ? 0.05 : 0.13), [[x, wy], [x + ww * 0.07, wy], [x + ww * 0.0, wy + wh], [x - ww * 0.07, wy + wh]]); } c.restore();
  const panes = n ? 3 : 4; for (let i = 1; i < panes; i++) { const x = wx + (ww * i) / panes; box(c, P.frame, x - fr * 0.36, wy, fr * 0.72, wh); box(c, P.frameD, x + fr * 0.2, wy, fr * 0.18, wh); } box(c, P.frame, wx, wy + wh * 0.4, ww, fr * 0.55); box(c, P.frameD, wx, wy + wh * 0.4 + fr * 0.42, ww, fr * 0.15); box(c, P.frameD, wx, wy, ww, fr * 0.2); box(c, P.frame, wx - fr * 1.8, wy + wh, ww + fr * 3.6, fr * 1.1); box(c, P.frameD, wx - fr * 1.8, wy + wh + fr * 1.1, ww + fr * 3.6, fr * 0.45);
  robin(c, D, wx + ww * (n ? 0.5 : 0.44), wy + wh + 1, h * 0.062);
  /* ---- Under the bench: the wall in shade, the floor, and what is kept there. */
  const fl = h * 0.76; c.fillStyle = grad(c, 0, bF, 0, fl, P.underD, P.under); c.fillRect(0, bF, w, fl - bF); for (let x = 0; x < w; x += bw) line(c, alpha(P.underD, 0.7), 1.4, [[x, bF], [x, fl]]); box(c, P.underD, 0, fl - h * 0.012, w, h * 0.014);
  c.fillStyle = grad(c, 0, fl, 0, h, P.floorD, P.floor, P.floorL); c.fillRect(0, fl, w, h - fl); for (let i = -14; i <= 14; i++) line(c, alpha(P.floorD, 0.7), 1.2, [[cx + i * h * 0.1, fl], [cx + i * h * 0.19, h]]); for (let i = 0; i < 16; i++) { const x = r() * w, y = lerp(fl, h, r()); line(c, alpha(P.floorD, 0.35), 1, [[x, y], [x + (x - cx) * 0.03, y + h * 0.03]]); }
  if (!n) {
    /* A crate of wood and shavings on the left; a rug and the dog on the right. */
    const x = w * 0.075, y = h * 0.875, q = h * 0.2; disc(c, alpha("#0a0608", 0.4), x + q * 0.62, y, q * 0.8, q * 0.08); for (let i = 0; i < 6; i++) { const a = x + q * (0.14 + i * 0.19), t = y - q * (0.72 + (i % 3) * 0.14); poly(c, i % 2 ? P.benchL : P.bench, [[a - q * 0.06, y - q * 0.4], [a - q * 0.02 + i, t], [a + q * 0.09 + i, t + 2], [a + q * 0.08, y - q * 0.4]]); } for (let i = 0; i < 3; i++) { box(c, P.benchD, x, y - q * (0.18 + i * 0.2), q * 1.25, q * 0.18); box(c, mix(P.bench, P.benchD, 0.25), x, y - q * (0.18 + i * 0.2), q * 1.25, q * 0.15); } for (const a of [0, 1.13]) box(c, P.benchL, x + q * a, y - q * 0.6, q * 0.12, q * 0.6);
    disc(c, P.rugL, w * 0.845, h * 0.9, h * 0.25, h * 0.058); disc(c, P.rug, w * 0.845, h * 0.9, h * 0.235, h * 0.05); c.strokeStyle = P.rugL; c.lineWidth = 2; c.beginPath(); c.ellipse(w * 0.845, h * 0.9, h * 0.2, h * 0.039, 0, 0, TAU); c.stroke(); dog(c, P, w * 0.845, h * 0.905, h * 0.27);
  }
  for (const f of n ? [0.03, 0.97] : [0.035, 0.965]) { const x = w * f, q = h * 0.028; box(c, P.benchD, x - q, bF, q * 2, h * 0.225); box(c, mix(P.bench, P.benchD, 0.4), x - q, bF, q * 1.3, h * 0.225); }
  /* ---- The bench top: boards running across, and the light on it. */
  c.fillStyle = grad(c, 0, bB, 0, bF, mix(P.bench, P.benchD, 0.25), P.bench, mix(P.bench, P.benchL, 0.45)); c.fillRect(0, bB, w, bF - bB); box(c, alpha("#1a0e08", 0.3), 0, bB, w, h * 0.01);
  for (const v of [0.22, 0.5, 0.8]) { const y = lerp(bB, bF, v); box(c, alpha(P.benchD, 0.75), 0, y, w, 1.6); box(c, alpha(P.benchL, 0.5), 0, y + 1.6, w, 1); } for (let i = 0; i < 46; i++) { const x = r() * w, y = lerp(bB, bF, r()); line(c, alpha(P.benchD, 0.25), 1, [[x, y], [x + w * 0.04, y + 1], [x + w * (0.07 + r() * 0.06), y - 0.5]]); }
  if (!D) { c.save(); c.beginPath(); c.rect(0, bB, w, bF - bB); c.clip(); for (let i = 0; i < panes; i++) { const a = wx + (ww * i) / panes + fr, b = wx + (ww * (i + 1)) / panes - fr, s = -h * 0.12; poly(c, alpha(P.light, 0.36), [[a + s * 0.2, bB], [b + s * 0.2, bB], [b + s * 1.5, bF], [a + s * 1.5, bF]]); } c.restore(); }
  const lx = n ? w * 0.885 : cx + h * 0.72, ly = h * 0.385; if (D) { c.save(); c.beginPath(); c.rect(0, bB, w, bF - bB + h * 0.035); c.clip(); c.translate(lx, ly + h * 0.03); c.scale(1, 0.42); rad(0, 0, h * 0.75, "#ffd27c", 0.75); c.restore(); }
  c.fillStyle = grad(c, 0, bF, 0, bF + h * 0.035, P.benchL, P.bench, P.benchD); c.fillRect(0, bF, w, h * 0.035); box(c, mix(P.benchL, "#ffffff", 0.3), 0, bF, w, Math.max(1.2, h * 0.004)); c.fillStyle = grad(c, 0, bF + h * 0.035, 0, bF + h * 0.1, "rgba(10,6,8,0.5)", "rgba(10,6,8,0)"); c.fillRect(0, bF + h * 0.035, w, h * 0.065);
  /* What stands on it. */
  kettle(c, P, D, n ? w * 0.13 : cx - h * 0.76, n ? h * 0.38 : h * 0.43, h * (n ? 0.095 : 0.135)); lamp(c, P, D, lx, ly + (n ? -0.005 : 0.03) * h, h * (n ? 0.15 : 0.21));
  if (!n) { const x = cx - h * 0.76, y = h * 0.535; for (const [o, k] of [[-0.06, D ? "#4d7fa0" : "#4f8fb4"], [0.06, D ? "#a87f3c" : "#e0b04a"]]) { const a = x + o * h, q = h * 0.036; disc(c, alpha("#1a0e08", 0.3), a + 3, y, q * 0.95, q * 0.25); c.strokeStyle = k; c.lineWidth = q * 0.22; c.beginPath(); c.arc(a + q * 0.75, y - q * 0.62, q * 0.32, 0, TAU); c.stroke(); poly(c, k, [[a - q * 0.72, y - q * 1.2], [a + q * 0.72, y - q * 1.2], [a + q * 0.55, y], [a - q * 0.55, y]]); disc(c, mix(k, "#ffffff", 0.4), a, y - q * 1.2, q * 0.72, q * 0.2); disc(c, "#4a2a18", a, y - q * 1.18, q * 0.58, q * 0.14); }
    const bx = cx + h * 0.69, by = h * 0.555; for (let i = 0; i < 9; i++) { const a = bx + (r() - 0.5) * h * 0.16, b = by - r() * h * 0.05; c.strokeStyle = D ? "#b98a55" : "#f3d39a"; c.lineWidth = h * 0.006; c.beginPath(); c.arc(a, b, h * 0.011, r() * 3, r() * 3 + 4.4); c.stroke(); } const px = bx + h * 0.05, py = by - h * 0.012; c.fillStyle = P.benchD; rrect(c, px - h * 0.075, py - h * 0.036, h * 0.15, h * 0.036, 3); c.fill(); c.fillStyle = P.benchL; rrect(c, px - h * 0.075, py - h * 0.04, h * 0.15, h * 0.03, 3); c.fill(); poly(c, P.iron, [[px - h * 0.005, py - h * 0.038], [px + h * 0.02, py - h * 0.07], [px + h * 0.032, py - h * 0.065], [px + h * 0.018, py - h * 0.036]]); disc(c, P.bench, px - h * 0.05, py - h * 0.05, h * 0.013, h * 0.017); }
  /* ---- The keyboard: two halves, a clear line between, a mark on every key. */
  const KW = Math.min(w * 0.94, h * 1.24), y0 = h * 0.392, y1 = h * 0.585, at = (u, v) => { const s = lerp(0.9, 1, v); return [cx + (u - 0.5) * KW * s, lerp(y0, y1, v < 0 ? v : Math.pow(v, 0.93))]; }, lift = h * 0.011;
  poly(c, alpha("#140a06", 0.4), [at(-0.012, 0), at(1.02, 0), [at(1.03, 1)[0], at(1, 1)[1] + h * 0.02], [at(-0.015, 1)[0], at(0, 1)[1] + h * 0.02]]);
  { const a = at(-0.012, 1.02), b = at(1.012, 1.02); box(c, P.boardD, a[0], a[1] - 1, b[0] - a[0], h * 0.014); poly(c, grad(c, 0, y0, 0, y1, P.board, P.boardL), [at(-0.012, -0.03), at(1.012, -0.03), at(1.012, 1.02), at(-0.012, 1.02)]); line(c, alpha(P.rim, 0.55), 1.2, [at(-0.012, -0.03), at(1.012, -0.03)]); }
  const cap = (u0, u1, v0, v1, k, kd, hot) => { const a = at(u0, v0), b = at(u1, v0), d = at(u1, v1), e = at(u0, v1); poly(c, P.boardD, [[a[0] - 1, a[1]], [b[0] + 1, b[1]], [d[0] + 1.5, d[1] + 1.5], [e[0] - 1.5, e[1] + 1.5]]); poly(c, kd, [a, b, d, e]); const ix = (b[0] - a[0]) * 0.075, t = [[a[0] + ix, a[1] - lift * 0.55], [b[0] - ix, b[1] - lift * 0.55], [d[0] - ix, d[1] - lift], [e[0] + ix, e[1] - lift]]; poly(c, k, t); line(c, alpha("#ffffff", D ? 0.35 : 0.8), 1, [t[0], t[1]]); if (hot) { c.strokeStyle = P.mark; c.lineWidth = Math.max(2, h * 0.0048); c.lineJoin = "miter"; c.beginPath(); t.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.stroke(); } return [(t[0][0] + t[1][0] + t[2][0] + t[3][0]) / 4, (t[0][1] + t[2][1]) / 2]; };
  const mk = (sq, x, y) => { const s = h * (n ? 0.0085 : 0.0115); c.fillStyle = P.mark; if (sq) c.fillRect(x - s, y - s * 0.72, s * 2, s * 1.44); else { c.beginPath(); c.ellipse(x, y, s * 1.1, s * 0.82, 0, 0, TAU); c.fill(); } };
  const row = (i) => [0.025 + i * 0.245, 0.025 + i * 0.245 + 0.222], U = (sd, i) => (sd ? 0.518 : 0.012) + i * 0.0942;
  if (D) { const p = at(U(1, 2) + 0.045, row(0)[0] + 0.1); rad(p[0], p[1], h * 0.12, "#ffd35c", 0.6); }
  for (let i = 0; i < 3; i++) for (let sd = 0; sd < 2; sd++) for (let j = 0; j < 5; j++) { const hot = sd && i === 0 && j === 2, [v0, v1] = row(i), p = cap(U(sd, j), U(sd, j) + 0.0888, v0, v1, hot ? P.hot : sd ? P.keyR : P.keyL, hot ? P.hotD : sd ? P.keyRd : P.keyLd, hot); mk(sd, p[0], p[1]); }
  { const [v0, v1] = row(3); for (const sd of [0, 1]) { const o = sd ? 1 : 0, p = cap(o ? 0.518 : 0.2, o ? 0.8 : 0.483, v0, v1, o ? P.keyR : P.keyL, o ? P.keyRd : P.keyLd); mk(sd, p[0], p[1]); for (let j = 0; j < 2; j++) { const u = o ? 0.8006 + j * 0.0942 : 0.012 + j * 0.0942; cap(u, u + 0.0888, v0, v1, mix(P.board, P.boardL, 0.8), P.boardD); } } }
  { const a = at(0.5, -0.03), b = at(0.5, 1.02), q = h * 0.0045; poly(c, P.boardD, [[a[0] - q * 1.9, a[1]], [a[0] + q * 1.9, a[1]], [b[0] + q * 1.9, b[1]], [b[0] - q * 1.9, b[1]]]); poly(c, P.brassL, [[a[0] - q, a[1]], [a[0] + q, a[1]], [b[0] + q, b[1]], [b[0] - q, b[1]]]); }
  /* ---- The light of the lamp, over the bench and the wall. */
  if (D) { rad(lx, ly - h * 0.08, h * 0.62, "#ffbf62", 0.42); rad(lx, ly - h * 0.09, h * 0.16, "#fff0b8", 0.5); } else { c.save(); c.globalCompositeOperation = "screen"; for (let i = 0; i < panes; i++) { const a = wx + (ww * i) / panes + fr, b = wx + (ww * (i + 1)) / panes - fr, g = c.createLinearGradient(0, wy + wh, 0, h * 0.95); g.addColorStop(0, alpha(P.light, 0.13)); g.addColorStop(1, alpha(P.light, 0)); poly(c, g, [[a, wy + wh], [b, wy + wh], [b - h * 0.26, h * 0.95], [a - h * 0.26, h * 0.95]]); } c.restore(); for (let i = 0; i < 44; i++) disc(c, alpha("#fffbe6", 0.25 + r() * 0.45), r() * w, h * (0.3 + r() * 0.45), 0.6 + r() * 1.1); }
  /* ---- The two of them, on one seat, shoulder to shoulder. */
  const Z = h * 0.955, bx = cx - h * 0.165, sx = cx + h * 0.158, B = h * 0.4, S = h * 0.285;
  { const a = bx - B * 0.55, b = sx + S * 0.6; disc(c, alpha("#0a0608", 0.4), (a + b) / 2, h * 1.0, (b - a) * 0.55, h * 0.03); for (const x of [a + h * 0.05, b - h * 0.07]) box(c, P.benchD, x, Z, h * 0.026, h * 0.05); }
  reach(c, P, [bx - B * 0.36, h * 0.8], [bx - B * 0.82, h * 0.7], [...at(0.215, 0.74)], n ? [at(0.105, 0.5), at(0.18, 0.43), at(0.255, 0.43), at(0.325, 0.5)] : [at(0.138, 0.52), at(0.185, 0.45), at(0.233, 0.45), at(0.279, 0.51)], at(n ? 0.345 : 0.292, 0.8), h * (n ? 0.088 : 0.1));
  reach(c, P, [sx + S * 0.34, h * 0.86], [sx + S * 0.86, h * 0.735], [...at(0.785, 0.73)], n ? [at(0.755, 0.22), at(0.815, 0.44), at(0.87, 0.5)] : [at(0.753, 0.22), at(0.797, 0.46), at(0.829, 0.52)], at(n ? 0.7 : 0.738, 0.8), h * (n ? 0.066 : 0.074));
  { const a = bx - B * 0.55, b = sx + S * 0.62; c.fillStyle = grad(c, 0, Z, 0, Z + h * 0.026, P.benchL, P.bench, P.benchD); rrect(c, a, Z, b - a, h * 0.024, h * 0.006); c.fill(); }
  sitter(c, P, bx, Z, B, 1, "#d0432c", "#96291c"); sitter(c, P, sx, Z, S, -1, "#efc02f", "#b3850f");
  if (n) dog(c, P, w * 0.875, h * 0.985, h * 0.15);
  const g = c.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.5, w / 2, h * 0.5, Math.hypot(w, h) * 0.56); g.addColorStop(0, "rgba(10,8,24,0)"); g.addColorStop(1, D ? "rgba(6,5,18,0.55)" : "rgba(60,30,8,0.28)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
}

/* A still is painted once for a size and a theme, and shown again after. */
let kept = null, key = "";
export function paint(c, w, h, t, D) {
  const k = clamp(devicePixelRatio || 1, 1, 2), now = [w, h, D, k].join();
  if (now !== key) { key = now; kept = document.createElement("canvas"); kept.width = Math.round(w * k); kept.height = Math.round(h * k); const o = kept.getContext("2d"); o.setTransform(k, 0, 0, k, 0, 0); scene(o, w, h, D); }
  c.drawImage(kept, 0, 0, w, h);
}
