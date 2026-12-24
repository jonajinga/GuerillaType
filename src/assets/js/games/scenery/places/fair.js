/* Hill fair. The planes run from far to near (../engine.js). */
import { bigWheel, carousel, dog, faraway, grass, hills, rug, stall, tent } from "../parts.js";
import { tree, lamp, strung } from "../kit.js";

export default {
  id: "fair", name: "Hill fair", seed: 37, foot: 50, moon: [0.2, 0.14],
  planes: [
    { up: 88, far: 0.88, drift: 2, tall: 190, paint(p) { hills(p, 54, 50, 5.2, "#4a6478"); const at = hills(p, 14, 26, 2.2, "#3f5f56", 10); faraway(p, at, -p.half, p.half, Math.round(p.W / 15)); const c = p.c; p.s("#8fb4d0", 5); c.beginPath(); c.moveTo(-300, 6); c.quadraticCurveTo(-120, -12, -40, -4); c.quadraticCurveTo(60, 6, 210, -10); c.stroke(); } },
    { up: 70, far: 0.24, drift: 6, tall: 360, paint(p) { const at = grass(p, 6, 26); for (const x of [-1090, -960, -640, 560, 700, 1010, 1130]) tree(p, x, at(x) + 4, 110 + p.rand() * 30); for (const [x, w, h, a] of [[-318, 116, 112, "#2f5d73"], [-520, 138, 128, "#b8382f"], [352, 124, 118, "#6b4a7c"], [-820, 126, 118, "#c98a2e"], [866, 138, 126, "#2f7a78"]]) tent(p, x, at(x) + 4, w, h, a); }, behind: null, live(g, e) { bigWheel(g, e, 128, -152, 104); } },
    { up: 40, far: 0.08, drift: 9, tall: 300, paint(p) { const at = grass(p, 2, 22); for (const [x, k] of [[-20, "#b8382f"], [238, "#2f5d73"], [-226, "#c98a2e"], [420, "#4b7a4f"], [-440, "#6b4a7c"], [640, "#b8382f"], [-680, "#2f7a78"], [900, "#c98a2e"], [-930, "#b8382f"]]) stall(p, x, at(x) + 5, k, Math.abs(Math.round(x / 40))); for (const x of [-560, -172, 176, 540, 1000, -1000]) { p.f("#5b3a2a"); p.c.fillRect(x - 2, at(x) - 108, 4, 112); } for (const [a, b] of [[-1000, -560], [-560, -172], [-172, 176], [176, 540], [540, 1000]]) { strung(p, a, at(a) - 106, b, at(b) - 106, 24); strung(p, a, at(a) - 94, b, at(b) - 94, 30, { flags: true }); } }, live(g, e) { carousel(g, e, -112, -20); } },
    { up: 0, far: 0, drift: 13, tall: 220, paint(p) { const at = grass(p, 36, 16); rug(p, 86, -14, "#a63a34", [[-12, "#3f7050", "#2a1f1c", 1], [4, "#c98a2e", "#8a5a34", 1], [16, "#5aa0c8", "#c39a5a", 0.7]]); rug(p, -150, -10, "#2f5d73", [[-10, "#77324a", "#4b3022", 1], [8, "#b7b08a", "#1c1a20", 1]]); rug(p, 420, -16, "#6b4a7c", [[-8, "#d8b48a", "#2a1f1c", 1], [10, "#3f5670", "#6e6a68", 1]]); rug(p, -500, -14, "#c98a2e", [[0, "#8a3b34", "#4b3022", 1]]); for (const x of [-250, 236, -760, 740]) { p.f("#e9e4d2"); p.c.beginPath(); p.c.roundRect(x - 5, -30, 10, 14, 3); p.c.fill(); p.lamp((k) => { p.c.fillStyle = `rgba(255,214,130,${k})`; p.c.beginPath(); p.c.roundRect(x - 5, -30, 10, 14, 3); p.c.fill(); p.glow(x, -23, 60, 0.5); }); } }, live(g, e) { dog(g, e, 24, -8); } },
  ],
  crowd: { on: 3, from: 16, deep: 26, size: 48 },
};
