/* Saturn, from the one of its large moons whose path leans, so that the rings
   are seen open and not from their edge. True of it: from there Saturn looks
   about four times as wide as our Moon does to us, and its rings more than
   twice as wide again; the rings are ice, with a dark gap; the world casts
   its shadow across them; half of that moon is dark as coal and half bright as
   snow; a ridge of mountains runs along its middle; and things hardly fall. */
import { dome, module, dish, rover } from "../parts.js";
import { shade, strung, TAU } from "../kit.js";
import { steadyStars } from "./moon.js";

/* Saturn: the far half of the rings, the world, the near half. */
function saturn(g, x, y, r) {
  const tilt = -0.36, flat = 0.27, RINGS = [[1.24, 1.52, "150,138,120", 0.4], [1.53, 1.94, "232,214,178", 0.95], [2.03, 2.26, "206,190,160", 0.8]];
  const half = (near) => { g.save(); g.beginPath(); g.rect(-r * 3, near ? 0 : -r * 3, r * 6, r * 3); g.clip(); for (const [a, b, c, o] of RINGS) { const n = 9; for (let i = 0; i < n; i++) { const m = a + ((b - a) * (i + 0.5)) / n; g.strokeStyle = `rgba(${c},${o * (0.68 + 0.32 * Math.sin(i * 2.7 + a * 9))})`; g.lineWidth = (r * (b - a)) / n + 0.5; g.beginPath(); g.ellipse(0, 0, r * m, r * m * flat, 0, 0, TAU); g.stroke(); } } g.restore(); };
  const halo = g.createRadialGradient(x, y, r * 0.8, x, y, r * 3); halo.addColorStop(0, "rgba(240,216,166,.2)"); halo.addColorStop(1, "rgba(240,216,166,0)"); g.fillStyle = halo; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  g.save(); g.translate(x, y); g.rotate(tilt); half(false);
  /* Its shadow, over the rings behind it. */
  g.save(); g.beginPath(); g.rect(-r * 3, -r * 3, r * 6, r * 3); g.clip(); g.beginPath(); g.ellipse(0, 0, r * 2.28, r * 2.28 * flat, 0, 0, TAU); g.clip(); g.fillStyle = "rgba(6,7,14,.9)"; g.beginPath(); g.moveTo(r * 0.24, -r * 0.1); g.lineTo(r * 1.3, -r * 0.86); g.lineTo(r * 2.1, -r * 0.42); g.lineTo(r * 0.98, 0); g.fill(); g.restore();
  g.save(); g.beginPath(); g.ellipse(0, 0, r, r * 0.91, 0, 0, TAU); g.clip(); const K = ["#b9a27a", "#d8c08e", "#ecd9aa", "#dcc493", "#f2e2b8", "#cfb27e", "#e8d2a0", "#c2a676", "#a8946e"]; for (let i = 0; i < 9; i++) { g.fillStyle = K[i]; g.beginPath(); g.ellipse(0, -r * 0.96 + i * r * 0.235, r * 1.3, r * 0.3, 0, 0, TAU); g.fill(); } g.fillStyle = "rgba(70,56,40,.42)"; g.beginPath(); g.ellipse(0, -r * 0.06, r * 1.24, r * 0.35, 0, 0, Math.PI); g.ellipse(0, -r * 0.14, r * 1.24, r * 0.34, 0, Math.PI, 0, true); g.fill(); const d = g.createLinearGradient(-r * 0.5, -r * 0.2, r, r * 0.4); d.addColorStop(0, "rgba(8,8,16,0)"); d.addColorStop(0.5, "rgba(8,8,16,.4)"); d.addColorStop(1, "rgba(8,8,16,.95)"); g.fillStyle = d; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
  half(true); g.restore();
}
/* Hills worn round, that go from coal to snow across the stage. */
function halves(p, y, amp, seed, deep, seam) { const c = p.c, at = (x) => -y - amp * Math.pow(0.5 + 0.5 * Math.sin(x / 170 + seed), 1.5) - amp * 0.3 * Math.sin(x / 71 + seed * 2), line = () => { c.beginPath(); c.moveTo(-p.half, 90); for (let x = -p.half; x <= p.half + 8; x += 8) c.lineTo(x, at(x)); c.lineTo(p.half, 90); c.closePath(); }; p.f("#d9dde4"); line(); c.fill(); c.save(); line(); c.clip(); p.f("#4a3d36"); c.beginPath(); c.moveTo(-p.half, -400); c.lineTo(seam, -400); for (let v = -400; v < 100; v += 12) c.lineTo(seam + Math.sin(v * 0.09 + seed) * 26 + (p.rand() - 0.5) * 30, v); c.lineTo(-p.half, 100); c.fill(); for (let i = 0; i < p.W / 9; i++) { const q = p.rand() ** 1.6, dark = p.rand() < 0.5, x = seam + (dark ? 1 : -1) * q * 330, v = at(x) + 3 + p.rand() * deep; p.f(dark ? "#4a3d36" : "#c9cdd6"); c.beginPath(); c.ellipse(x, v, 4 + (1 - q) * 13, 1.6 + (1 - q) * 2.6, 0, 0, TAU); c.fill(); } for (let x = -p.half; x < p.half; x += 6) { const up = at(x + 6) - at(x); if (up > 0) { p.f(x < seam ? "#362c28" : "#aab2c2"); c.beginPath(); c.moveTo(x, at(x)); c.lineTo(x + 6.5, at(x + 6.5)); c.lineTo(x + 6.5, at(x) + up * 6 + 5); c.lineTo(x, at(x) + up * 5 + 4); c.fill(); } } c.restore(); return at; }
function pit(p, x, y, r, dark) { const c = p.c; p.f(dark ? "#241d1b" : "#8e97aa"); c.beginPath(); c.ellipse(x, y, r, r * 0.26, 0, 0, TAU); c.fill(); p.f(dark ? "#6a5a50" : "#f4f6fa"); c.beginPath(); c.ellipse(x, y, r, r * 0.26, 0, 0, TAU); c.ellipse(x - r * 0.05, y - r * 0.03, r * 0.88, r * 0.19, 0, 0, TAU, true); c.fill("evenodd"); if (dark) { p.f("#cfd4dd"); c.beginPath(); c.ellipse(x + r * 0.5, y + r * 0.08, r * 0.3, r * 0.05, -0.2, 0, TAU); c.fill(); } }

export default {
  id: "rings", name: "Saturn's rings", group: "worlds", seed: 137, foot: 48, falls: false, always: { hour: "night", season: "summer", weather: "clear" },
  hours: { night: { sky: ["#030309", "#06070f", "#0d0e18"], haze: "#10111b", on: [0.46, 0.46, 0.54], lamps: 1, stars: 1 } },
  pull: 0.023, long: 1.6,
  heaven(g, e) { steadyStars(g, e); const R = Math.min(62 * Math.max(0.74, e.S), e.w * 0.15); saturn(g, e.w * (e.w < 600 ? 0.6 : 0.7), e.h * 0.25, R); g.fillStyle = "#f0d9a6"; g.beginPath(); g.arc(e.w * 0.24, e.h * 0.13, 3.1 * Math.max(0.8, e.S), 0, TAU); g.fill(); g.fillStyle = "#eef0f4"; for (const [x, y] of [[0.36, 0.3], [0.47, 0.09]]) { g.beginPath(); g.arc(e.w * x, e.h * y, 1.7 * Math.max(0.8, e.S), 0, TAU); g.fill(); } },
  planes: [
    /* The ridge: a wall of peaks along the whole of the far ground. */
    { up: 126, far: 0.4, drift: 1, tall: 260, paint(p) { const c = p.c, pts = []; for (let x = -p.half - 30; x < p.half + 50; x += 46 + p.rand() * 44) pts.push([x, 74 + p.rand() * 58, 54 + p.rand() * 30]); for (const [x, h, w] of pts) { const dark = x < -60; p.f(dark ? "#463a34" : "#c2c8d4"); c.beginPath(); c.moveTo(x - w * 1.3, 14); c.quadraticCurveTo(x - w * 0.4, -h * 0.5, x - 8, -h); c.quadraticCurveTo(x, -h - 5, x + 9, -h + 2); c.quadraticCurveTo(x + w * 0.5, -h * 0.5, x + w * 1.4, 14); c.fill(); p.f(dark ? "#6b5a50" : "#f0f3f8"); c.beginPath(); c.moveTo(x - w * 1.3, 14); c.quadraticCurveTo(x - w * 0.4, -h * 0.5, x - 8, -h); c.quadraticCurveTo(x - 2, -h - 5, x + 2, -h - 2); c.quadraticCurveTo(x - w * 0.12, -h * 0.4, x - w * 0.5, 14); c.fill(); } } },
    { up: 100, far: 0.18, drift: 3, tall: 240, paint(p) { const at = halves(p, 4, 32, 0.9, 40, -40); dish(p, 250, at(250) + 4, 27); dish(p, -330, at(-330) + 4, 24); for (const [x, r] of [[110, 26], [440, 34], [-170, 26], [-520, 36], [760, 30], [-820, 30]]) pit(p, x, at(x) + 18, r, x < -40); } },
    { up: 56, far: 0.06, drift: 6, tall: 280, paint(p) { halves(p, 32, 6, 2.2, 40, 24); module(p, -210, -34, 124); dome(p, -44, -32, 54, "garden"); module(p, 16, -34, 110); dome(p, 172, -32, 42, "room"); module(p, 330, -34, 128); dome(p, 508, -32, 52, "garden"); module(p, -480, -34, 122); dome(p, -300, -32, 46, "garden"); dome(p, -620, -32, 50, "room"); module(p, 690, -34, 120); dome(p, 870, -32, 48, "garden"); module(p, -900, -34, 130); }, live(g, e) { rover(g, e, -300, 300, -8); } },
    { up: 0, far: 0, drift: 10, tall: 200, paint(p) { const at = halves(p, 52, 7, 1.2, 52, 60), c = p.c; pit(p, 214, at(214) + 18, 32, false); pit(p, -270, at(-270) + 18, 36, true); pit(p, 560, at(560) + 18, 40, false); pit(p, -700, at(-700) + 16, 36, true); for (const x of [-234, 230, 640, -660, 1030, -1030]) { const y = at(x) + 12; p.f("#8d93a2"); c.fillRect(x - 1.6, y - 84, 3.2, 84); p.f("#d3d8e2"); c.fillRect(x - 9, y - 88, 18, 5); p.lamp((k) => { c.fillStyle = `rgba(255,236,200,${k})`; c.fillRect(x - 8, y - 84, 16, 2.6); p.glow(x, y - 82, 62, 0.42); }); } strung(p, -234, at(-234) - 70, 230, at(230) - 70, 26); } },
  ],
  crowd: { on: 3, from: 4, deep: 28, size: 50, suits: true, hop: 22 },
};
