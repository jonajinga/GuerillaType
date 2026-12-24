/* The word games' modes, each as one picture for its start screen: 640 by 400,
   the thing itself large and in the middle, since a folded row shows only the
   middle 640 by 256. Drawn from the parts the games' own places are made of. */
import { FRUIT, crate, leaf } from "../../../src/assets/js/games/word/orchard.js";
import { tower, cloudShape } from "../../../src/assets/js/games/word/headland.js";
import { rocks } from "../../../src/assets/js/games/scenery/parts.js";

const TAU = Math.PI * 2, W = 640, H = 400, same = (c) => c;
const kit = (c, seed = 5) => { let s = seed; return { c, L: {}, half: W, W: W * 2, f(k) { c.fillStyle = k; }, s(k, w) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = "round"; }, rand: () => (s = (s * 16807) % 2147483647) / 2147483647, lamp: (fn) => fn(1), glow(x, y, r, a) { glow(c, x, y, r, a); } }; };
const glow = (c, x, y, r, a, k = "255,206,120") => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const down = (c, list, y0 = 0, y1 = H) => { const g = c.createLinearGradient(0, y0, 0, y1); list.forEach((k, i) => g.addColorStop(i / (list.length - 1), k)); return g; };
const round = (c, x, y, w, h, r, k) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const at = (c, x, y, a, s, fn) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); fn(); c.restore(); };
const fruit = (c, kind, x, y, r, a = 0) => at(c, x, y, a, r / 20, () => FRUIT[kind](c, same, 0, 0, 20));

/* A stopwatch: a mode that lasts a minute. */
function watch(c, x, y, r, left) {
  c.fillStyle = "rgba(20,12,8,.22)"; c.beginPath(); c.ellipse(x + 6, y + r * 1.1, r * 0.8, r * 0.1, 0, 0, TAU); c.fill();
  round(c, x - r * 0.13, y - r * 1.34, r * 0.26, r * 0.36, 4, "#8a6420"); round(c, x - r * 0.24, y - r * 1.5, r * 0.48, r * 0.22, 7, "#e8c36c");
  at(c, x, y, 0.72, 1, () => { round(c, -r * 0.08, -r * 1.2, r * 0.16, r * 0.24, 3, "#8a6420"); round(c, -r * 0.14, -r * 1.29, r * 0.28, r * 0.14, 4, "#e8c36c"); });
  c.fillStyle = "#8a6420"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = "#e8c36c"; c.beginPath(); c.arc(x - r * 0.03, y - r * 0.03, r * 0.95, 0, TAU); c.fill();
  c.fillStyle = "#fff6e2"; c.beginPath(); c.arc(x, y, r * 0.8, 0, TAU); c.fill();
  c.fillStyle = "#e07a4a"; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r * 0.66, -TAU / 4, -TAU / 4 + TAU * left); c.fill();
  c.strokeStyle = "#3a2a22"; c.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, q = i % 3 ? 0.7 : 0.62; c.lineWidth = r * (i % 3 ? 0.03 : 0.055); c.beginPath(); c.moveTo(x + Math.sin(a) * r * q, y - Math.cos(a) * r * q); c.lineTo(x + Math.sin(a) * r * 0.74, y - Math.cos(a) * r * 0.74); c.stroke(); }
  c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(TAU * left) * r * 0.6, y - Math.cos(TAU * left) * r * 0.6); c.stroke(); c.fillStyle = "#3a2a22"; c.beginPath(); c.arc(x, y, r * 0.08, 0, TAU); c.fill();
  c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = r * 0.05; c.beginPath(); c.arc(x, y, r * 0.88, 3.5, 4.3); c.stroke();
}

/* ---- Catch the Word: an afternoon in the orchard. */
function orchard(c, bough = true) {
  c.fillStyle = down(c, ["#79b4d3", "#c9ddd0", "#e6d9ac"], 0, 300); c.fillRect(0, 0, W, H);
  c.fillStyle = "#c8b48c"; c.beginPath(); c.moveTo(0, 262); c.quadraticCurveTo(170, 216, 340, 250); c.quadraticCurveTo(500, 280, W, 236); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  c.fillStyle = "#8fa04a"; c.beginPath(); c.moveTo(0, 298); c.quadraticCurveTo(320, 268, W, 298); c.lineTo(W, H); c.lineTo(0, H); c.fill(); c.fillStyle = "#c98d53"; c.fillRect(0, 336, W, 64); c.fillStyle = "#dba768"; c.fillRect(0, 336, W, 5);
  for (const [x, s] of [[58, 1], [132, 0.8], [520, 0.84], [592, 1.05]]) at(c, x, 306, 0, s, () => { c.fillStyle = "#6b4d38"; c.fillRect(-4, -26, 8, 30); for (const [a, b, r, k] of [[0, -48, 27, "#54793a"], [-16, -40, 18, "#54793a"], [17, -40, 18, "#4a6d34"], [-7, -56, 17, "#6d9447"]]) { c.fillStyle = k; c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); } c.fillStyle = "#d8433b"; for (const [a, b] of [[-14, -44], [8, -58], [13, -36], [-2, -34]]) { c.beginPath(); c.arc(a, b, 3.2, 0, TAU); c.fill(); } });
  if (!bough) return; let s = 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.strokeStyle = "#5a3b2a"; c.lineWidth = 15; c.beginPath(); c.moveTo(-10, 26); c.quadraticCurveTo(320, 48, 650, 18); c.stroke();
  for (let i = 0; i < 150; i++) { const x = r() * 660 - 10; c.fillStyle = ["#3f6b2d", "#587f36", "#7d9a42", "#2f5626", "#d98a3a"][Math.floor(r() * 4.25)]; leaf(c, x, r() * 52 + 4, 24 + r() * 10, r() * 1.6 + 0.8); }
}
const box = (c, x, y, w, h) => { c.fillStyle = "rgba(20,12,10,.25)"; c.beginPath(); c.ellipse(x + w / 2, y + 2, w * 0.56, 11, 0, 0, TAU); c.fill(); crate(c, (k) => { c.fillStyle = k; }, x, y, w, h); };
export const catchClassic = (c) => { orchard(c); for (const [k, x, y, a] of [["plum", 262, 206, -0.2], ["pear", 382, 200, 0.2], ["grapes", 322, 190, 0], ["apple", 232, 228, -0.1], ["apple", 292, 224, 0.1], ["cherry", 352, 226, 0], ["plum", 410, 230, 0.2]]) fruit(c, k, x, y, 33, a); box(c, 188, 354, 264, 114); fruit(c, "apple", 320, 112, 35, 0.16); };
export const catchSprint = (c) => { orchard(c); watch(c, 320, 214, 92, 0.72); fruit(c, "apple", 148, 170, 38, -0.3); fruit(c, "plum", 206, 268, 32, 0.2); fruit(c, "pear", 492, 178, 37, 0.3); fruit(c, "cherry", 436, 276, 32, 0); };
export const catchDefuse = (c) => {
  orchard(c); const x = 320, y0 = 40, y = 214; c.lineCap = "round"; c.strokeStyle = "#8b5f3a"; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, 94); c.moveTo(x, 118); c.lineTo(x, 150); c.stroke();
  /* The thread is nearly through. */
  c.lineWidth = 2; for (const [a, b] of [[-2.4, -15], [-0.6, -5], [1, 9], [2.4, 17]]) { c.beginPath(); c.moveTo(x + a, 92); c.quadraticCurveTo(x + a, 100, x + b, 106); c.moveTo(x + a, 120); c.quadraticCurveTo(x + a, 112, x - b * 0.8, 104); c.stroke(); } c.beginPath(); c.moveTo(x, 90); c.lineTo(x, 122); c.stroke();
  fruit(c, "apple", x, y, 74, 0.05);
};

/* ---- Punctuation Storm: the light on what is written in the storm. */
function headland(c) {
  c.fillStyle = down(c, ["#121c36", "#22395a", "#4a6f86"], 0, 320); c.fillRect(0, 0, W, H);
  for (const [x, y, q, k] of [[90, 60, 80, "#1b2946"], [330, 40, 96, "#1f2f4e"], [560, 70, 84, "#1a2744"], [220, 18, 70, "#2b3d5e"], [470, 12, 74, "#2a3b5b"]]) { c.fillStyle = k; cloudShape(c, x, y, q, x, 0.3); c.fill(); }
  for (const [y, k] of [[306, "#35637a"], [330, "#2c5469"], [360, "#234659"]]) { c.fillStyle = k; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= W; x += 40) c.quadraticCurveTo(x + 20, y - 9, x + 40, y); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }
}
function storm(c, marks, face = "500", family = "Marks") {
  headland(c); const lx = 104, ly = 148; c.save(); c.globalCompositeOperation = "lighter"; for (const [q, v] of [[0.38, 0.2], [0.27, 0.3]]) { const g = c.createRadialGradient(lx, ly, 10, lx, ly, 620); g.addColorStop(0, `rgba(255,226,150,${v * 2})`); g.addColorStop(1, `rgba(255,220,150,${v * 0.7})`); c.fillStyle = g; c.beginPath(); c.moveTo(lx, ly - 8); c.lineTo(lx + 700, ly + 50 - 700 * q); c.lineTo(lx + 700, ly + 50 + 700 * q); c.lineTo(lx, ly + 8); c.fill(); } c.restore();
  c.strokeStyle = "rgba(200,220,240,.32)"; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 90; i++) { const x = ((i * 0.618) % 1) * 680, y = ((i * 0.755) % 1) * 400; c.moveTo(x, y); c.lineTo(x - 7, y + 22); } c.stroke();
  const p = kit(c); at(c, lx, 330, 0, 1.06, () => { tower(p, 0, 0, -140); }); glow(c, lx, ly + 2, 90, 0.6); rocks(p, 20, 216, 352, 22, "#454c60");
  c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
  for (const [t, x, y, size, a = 0] of marks) at(c, x, y, a, 1, () => { c.font = `${face} ${size}px ${family}`; c.strokeStyle = "#182238"; c.lineWidth = Math.min(20, size * 0.17); c.strokeText(t, 0, 0); c.strokeStyle = c.fillStyle = "#fff3d0"; c.lineWidth = Math.min(5, size * 0.045); c.strokeText(t, 0, 0); c.fillText(t, 0, 0); });
}
export const stormMixed = (c) => storm(c, [["{", 246, 250, 128, -0.08], [";", 330, 226, 124], ["%", 424, 262, 122, 0.06], ["?", 526, 236, 136, 0.08]]);
export const stormProse = (c) => storm(c, [["\u201c", 274, 364, 330, -0.04], [",", 390, 262, 260], ["\u201d", 506, 364, 330, 0.04]], "700", "Book");
export const stormCode = (c) => storm(c, [["{", 272, 256, 176], ["=", 366, 238, 104], [">", 420, 238, 104], ["}", 512, 256, 176]]);
export const stormNumbers = (c) => storm(c, [["3.14", 384, 192, 108, -0.03], ["1/2", 298, 298, 88, 0.03], ["50%", 480, 300, 88, 0.02]]);

/* ---- Ciphers: the desk under its lamp. */
function desk(c) {
  c.fillStyle = "#31504f"; c.fillRect(0, 0, W, 96); c.fillStyle = "#3a5c5a"; for (let x = 20; x < W; x += 62) c.fillRect(x, 0, 3, 96); c.fillStyle = down(c, ["#96623b", "#6a4227"], 96, H); c.fillRect(0, 96, W, H - 96); c.fillStyle = "#c08a58"; c.fillRect(0, 96, W, 4);
  c.strokeStyle = "rgba(70,38,20,.5)"; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 18; i++) { const x = ((i * 0.618) % 1) * 640 - 60, y = 116 + ((i * 0.377) % 1) * 280; c.moveTo(x, y); c.bezierCurveTo(x + 50, y + 5, x + 110, y - 5, x + 180, y + 1); } c.stroke();
  c.save(); c.globalCompositeOperation = "lighter"; glow(c, 320, 210, 380, 0.42, "255,190,104"); c.restore();
}
const letter = (c, t, x, y, size, k) => { c.textAlign = "center"; c.textBaseline = "middle"; c.font = `500 ${size}px Marks`; c.fillStyle = c.strokeStyle = k; c.lineWidth = size * 0.04; c.lineJoin = "round"; c.strokeText(t, x, y + size * 0.04); c.fillText(t, x, y + size * 0.04); };
function sheet(c, x, y, w, h, a, rows) { at(c, x, y, a, 1, () => { round(c, -w / 2 + 6, -h / 2 + 8, w, h, 4, "rgba(30,14,6,.35)"); round(c, -w / 2, -h / 2, w, h, 4, "#f4e8cc"); c.fillStyle = "#e4d3ab"; c.fillRect(-w / 2, h / 2 - 5, w, 5); rows && rows(); }); }
/* The machine: brass, with its drums, each a letter and what it stands for. */
export const cipherClassic = (c) => {
  desk(c); round(c, 122, 112, 408, 206, 20, "rgba(30,14,6,.4)"); round(c, 114, 98, 408, 210, 20, "#6e4c16"); round(c, 114, 98, 408, 202, 20, "#c99a40"); round(c, 126, 108, 384, 180, 14, "#e3bd68"); round(c, 140, 120, 356, 156, 10, "#271a12");
  const pairs = ["QT", "XH", "MI", "DS"]; pairs.forEach(([a, b], i) => { const x = 188 + i * 87; const g = c.createLinearGradient(0, 124, 0, 272); g.addColorStop(0, "#8d7a56"); g.addColorStop(0.28, "#f4e8cc"); g.addColorStop(0.72, "#f4e8cc"); g.addColorStop(1, "#8d7a56"); round(c, x - 37, 126, 74, 144, 7, g); c.fillStyle = "rgba(90,60,30,.4)"; c.fillRect(x - 37, 196, 74, 3); letter(c, a, x, 164, 46, "#8a5a34"); letter(c, b, x, 234, 56, "#1c2a44"); });
  for (const [x, y] of [[130, 112], [506, 112], [130, 284], [506, 284]]) { c.fillStyle = "#8a6420"; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.fill(); } round(c, 524, 176, 30, 16, 4, "#8a6420"); round(c, 546, 150, 15, 72, 7, "#a93428"); round(c, 549, 154, 4, 62, 2, "#e0604a");
};
export const cipherSprint = (c) => { desk(c); sheet(c, 204, 236, 250, 150, -0.13, () => ["XQM", "DAB"].forEach((t, j) => [...t].forEach((l, i) => letter(c, l, -70 + i * 60, -32 + j * 62, 46, "#8a5a34")))); watch(c, 392, 212, 92, 0.72); };
export const cipherDaily = (c) => {
  desk(c); sheet(c, 214, 226, 220, 150, -0.12, () => { c.strokeStyle = "#cbb588"; c.lineWidth = 4; c.beginPath(); c.moveTo(-108, -72); c.lineTo(0, 12); c.lineTo(108, -72); c.stroke(); c.fillStyle = "#a93428"; c.beginPath(); c.arc(0, 12, 25, 0, TAU); c.fill(); c.fillStyle = "#d8604a"; c.beginPath(); c.arc(-2, 10, 18, 0, TAU); c.fill(); letter(c, "?", -1, 11, 27, "#7a1f1f"); });
  /* A calendar of days, with one of them ringed. */
  sheet(c, 412, 208, 206, 206, 0.05, () => { round(c, -103, -103, 206, 48, 4, "#c2402f"); for (const x of [-52, 52]) { c.fillStyle = "#7a1f1f"; c.beginPath(); c.arc(x, -78, 8, 0, TAU); c.fill(); round(c, x - 4, -118, 8, 42, 4, "#e8c36c"); } for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) round(c, -86 + i * 36, -40 + j * 34, 26, 24, 4, i === 2 && j === 1 ? "#f0b84c" : j * 5 + i < 7 ? "#c9b78f" : "#dfd0a9"); c.strokeStyle = "#c2402f"; c.lineWidth = 6; c.beginPath(); c.ellipse(-1, 6, 25, 23, 0.2, 0, TAU); c.stroke(); });
};
export const ALL = { "catch-mode-classic": catchClassic, "catch-mode-sprint": catchSprint, "catch-mode-defuse": catchDefuse, "storm-mode-mixed": stormMixed, "storm-mode-prose": stormProse, "storm-mode-code": stormCode, "storm-mode-numbers": stormNumbers, "ciphers-mode-classic": cipherClassic, "ciphers-mode-sprint": cipherSprint, "ciphers-mode-daily": cipherDaily };
