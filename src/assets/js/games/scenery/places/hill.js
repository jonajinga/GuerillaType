/* The hill the sky is seen from: mountains, a lake that holds the stars, an
   observatory with its slit open, and a few people with a telescope. A place
   for the scenery's painter (games/scenery/engine.js), kept low, since the
   sky is the stage in Star by Star. Lamps stand among the people, and their
   light falls on whoever is near (over), so that nobody is dark on dark. */
import { poly, pine, lamp, shade, TAU } from "../kit.js";

const ridge = (p, base, high, step, k, salt) => { const c = p.c, at = (x) => -base - high * (0.5 + 0.5 * Math.sin(x / step + salt)) * (0.6 + 0.4 * Math.sin(x / (step * 2.7) + salt * 3)); p.f(k); c.beginPath(); c.moveTo(-p.half, 60); for (let x = -p.half; x <= p.half + 10; x += 10) c.lineTo(x, at(x)); c.lineTo(p.half, 60); c.fill(); return at; };
function observatory(p, x, y) {
  const c = p.c, w = 74, r = 40;
  p.f("#8d8a96"); c.fillRect(x - w / 2, y - 44, w, 50); p.f("#6f6c7a"); c.fillRect(x + w * 0.18, y - 44, w * 0.32, 50); p.f("#b9b6c2"); c.fillRect(x - w / 2 - 4, y - 49, w + 8, 6);
  p.f("#d9dae4"); c.beginPath(); c.arc(x, y - 49, r, Math.PI, 0); c.fill(); p.f("#a9abbc"); c.beginPath(); c.moveTo(x + 14, y - 49); c.arc(x, y - 49, r, 0, -1.15, true); c.quadraticCurveTo(x + 22, y - 68, x + 14, y - 49); c.fill();
  /* The slit, its warm light, and the telescope that looks out of it. */
  c.save(); c.beginPath(); c.arc(x, y - 49, r, Math.PI, 0); c.clip(); p.f("#2a2434"); poly(c, [[x - 2, y - 47], [x - 25, y - 96], [x - 7, y - 98], [x + 11, y - 47]]); c.fill(); p.lamp((k) => { const g = c.createLinearGradient(0, y - 90, 0, y - 48); g.addColorStop(0, `rgba(255,150,84,${0.25 * k})`); g.addColorStop(1, `rgba(255,186,110,${0.95 * k})`); c.fillStyle = g; poly(c, [[x - 2, y - 47], [x - 25, y - 96], [x - 7, y - 98], [x + 11, y - 47]]); c.fill(); }); c.restore();
  p.s("#c9c6d4", 7); c.lineCap = "butt"; c.beginPath(); c.moveTo(x + 1, y - 56); c.lineTo(x - 21, y - 101); c.stroke(); p.s("#8d8a96", 2); c.beginPath(); c.moveTo(x + 2, y - 60); c.lineTo(x - 17, y - 100); c.stroke();
  p.f("#5b4a44"); c.fillRect(x - 25, y - 22, 13, 28); p.lamp((k) => { c.fillStyle = `rgba(255,200,120,${k})`; c.fillRect(x - 3, y - 30, 9, 11); c.fillRect(x + 16, y - 30, 9, 11); p.glow(x, y - 58, 62, 0.4); p.glow(x + 6, y - 24, 40, 0.3); });
}
/* A telescope on three legs, and who is with it. */
function scope(p, x, y, d = 1) { const c = p.c; p.s("#8a6a48", 2.6); c.lineCap = "round"; c.beginPath(); for (const q of [-11, 1, 12]) { c.moveTo(x, y - 27); c.lineTo(x + q, y); } c.stroke(); p.s("#c9ccd8", 6.4); c.beginPath(); c.moveTo(x - d * 13, y - 19); c.lineTo(x + d * 20, y - 46); c.stroke(); p.s("#8f94a8", 8.4); c.beginPath(); c.moveTo(x + d * 14, y - 41); c.lineTo(x + d * 21, y - 47); c.stroke(); }
function rug(p, x, y, k, folk) { const c = p.c; p.f(k); poly(c, [[x - 30, y], [x - 20, y - 10], [x + 28, y - 10], [x + 34, y]]); c.fill(); p.f(shade(k, 1.4)); poly(c, [[x - 30, y], [x - 27, y - 3], [x + 33, y - 3], [x + 34, y]]); c.fill(); for (const [dx, coat, hair, s] of folk) { p.f(coat); c.beginPath(); c.ellipse(x + dx, y - 13 * s, 7.4 * s, 10.5 * s, 0, 0, TAU); c.fill(); p.f("#d9a27c"); c.beginPath(); c.arc(x + dx + 1.4 * s, y - 28 * s, 4.7 * s, 0, TAU); c.fill(); p.f(hair); c.beginPath(); c.arc(x + dx - 0.6 * s, y - 28.6 * s, 4.9 * s, 0, TAU); c.fill(); } }

const LAMPS = [-20, 218, -396, 470, -700, 740];
/* The lamps' light on what is near them: colors that are there are made
   brighter, and the dark stays dark. */
function lit(g, e) { g.save(); g.globalCompositeOperation = "color-dodge"; for (const x of LAMPS) { const X = e.w / 2 + x * e.S + (e.reduced ? 0 : Math.sin(e.t * 0.05) * 7 * e.S), Y = e.h - 40 * e.S, r = 165 * e.S; if (X < -r || X > e.w + r) continue; const q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, "rgba(148,130,104,.95)"); q.addColorStop(0.45, "rgba(140,120,92,.6)"); q.addColorStop(1, "rgba(130,108,80,0)"); g.fillStyle = q; g.fillRect(X - r, Y - r, r * 2, r * 2); } g.restore(); }

export default {
  id: "hill", name: "The hill", seed: 71, foot: 40, moon: [2, 2], falls: false, over: lit,
  planes: [
    { up: 104, far: 0.92, drift: 1.4, tall: 150, paint(p) { const c = p.c; for (const [x, h, w] of [[-560, 66, 230], [-300, 84, 240], [-96, 54, 180], [130, 92, 250], [390, 62, 210], [640, 86, 240], [-820, 80, 250], [900, 70, 230]]) { p.f("#5b6f8a"); poly(c, [[x - w, 8], [x - w * 0.42, -h * 0.58], [x, -h], [x + w * 0.4, -h * 0.6], [x + w, 8]]); c.fill(); p.f("#7d90ab"); poly(c, [[x, -h], [x - w * 0.42, -h * 0.58], [x - w, 8], [x - w * 0.26, 8], [x - w * 0.12, -h * 0.5]]); c.fill(); p.f("#dfe8f2"); poly(c, [[x, -h], [x - w * 0.15, -h * 0.82], [x - w * 0.06, -h * 0.86], [x + w * 0.02, -h * 0.76], [x + w * 0.08, -h * 0.85], [x + w * 0.14, -h * 0.82]]); c.fill(); } } },
    { up: 102, far: 0.6, drift: 2.4, tall: 120, paint(p) { const at = ridge(p, 2, 16, 96, "#33544e", 0.8); for (let i = 0; i < p.W / 9; i++) { const x = -p.half + p.rand() * p.half * 2; pine(p, x, at(x) + 5, 13 + p.rand() * 17); } } },
    { up: 0, far: 0.22, drift: 4, tall: 230, water: 102, paint(p) { const c = p.c; for (const s of [-1, 1]) { p.f("#33583c"); c.beginPath(); c.moveTo(s * (p.half + 20), 60); c.lineTo(s * (p.half + 20), -112); c.quadraticCurveTo(s * 340, -108, s * 236, -98); c.quadraticCurveTo(s * 176, -90, s * 250, -72); c.quadraticCurveTo(s * 330, -54, s * 210, -26); c.lineTo(s * 200, 60); c.fill(); } for (const x of [-262, -300, -352, -410, -480, -566, -640, 268, 306, 372, 420, 512, 590, 700]) pine(p, x, -88 + p.rand() * 16, 44 + p.rand() * 34); } },
    { up: 0, far: 0, drift: 7, tall: 220, paint(p) {
      const c = p.c, at = (x) => -26 - 30 * Math.exp(-(((x + 190) / 130) ** 2)) - 10 * Math.cos(x / 260);
      p.f(p.L.grass[0]); c.beginPath(); c.moveTo(-p.half, 60); for (let x = -p.half; x <= p.half + 8; x += 8) c.lineTo(x, at(x)); c.lineTo(p.half, 60); c.fill();
      p.f(p.L.grass[1]); for (let i = 0; i < p.W / 2.8; i++) { const x = -p.half + p.rand() * p.half * 2, y = at(x) + 3 + p.rand() * 60; poly(c, [[x, y], [x + 1.3, y - 4 - p.rand() * 4], [x + 2.6, y]]); c.fill(); }
      observatory(p, -178, at(-178) + 5); for (const x of [-246, -276, -330, 330, 372, 560, -620, -700, 760]) pine(p, x, at(x) + 7, 62 + p.rand() * 40);
      scope(p, 62, -16, -1); rug(p, 146, -10, "#a63a34", [[-10, "#3f5670", "#2a1f1c", 1], [7, "#c98a2e", "#8a5a34", 1], [20, "#5aa0c8", "#c39a5a", 0.72]]); rug(p, -64, -8, "#2f5d73", [[-6, "#77324a", "#4b3022", 1], [12, "#b7b08a", "#1c1a20", 1]]); for (const x of LAMPS) lamp(p, x, at(x) + 12, 62); scope(p, -430, -14); scope(p, 440, -16, -1); rug(p, 500, -8, "#6b4a7c", [[0, "#d8b48a", "#2a1f1c", 1]]);
    } },
  ],
  crowd: { on: 3, from: 8, deep: 16, size: 45 },
};
