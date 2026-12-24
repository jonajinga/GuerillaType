/* Town square. The planes run from far to near (../engine.js). */
import { band, bandFront, bandstand, bench, cat, church, clockTower, cobbles, dog, faraway, hands, hills, row, vane } from "../parts.js";
import { tree, lamp, strung, TAU } from "../kit.js";

export default {
  id: "square", name: "Town square", seed: 11, foot: 54, moon: [0.82, 0.15],
  planes: [
    { up: 118, far: 0.86, drift: 3, tall: 160, paint(p) { const at = hills(p, 34, 44, 1.4, "#4a6a5e", 13); faraway(p, at, -p.half, p.half, Math.round(p.W / 34)); } },
    { up: 92, far: 0.44, drift: 6, tall: 390, paint(p) { row(p, -1240, -478, { min: 86, max: 132 }); church(p, -420, 0); row(p, -362, 150, { min: 78, max: 118 }); clockTower(p, 196, 0); row(p, 232, 1240, { min: 86, max: 136 }); },
      live(g, e) { hands(g, e, 196, -180, 21.5); vane(g, e, 196, -350); } },
    { up: 64, far: 0.14, drift: 9, tall: 400, paint(p) { bandstand(p, -30, 0); row(p, -1260, -158, { min: 108, max: 150, shops: 0.75, rise: 0.05, lit: 0.62 }); row(p, 262, 1260, { min: 108, max: 150, shops: 0.75, rise: 0.05, lit: 0.62 }); }, live(g, e) { band(g, e, -30, 0); cat(g, e, -236, -158); } },
    { up: 0, far: 0, drift: 13, tall: 260, wet: { from: 62, much: 0.13 }, paint(p) { cobbles(p, 62); bandFront(p, -30, -64); for (const x of [-560, -205, 178, 560, 940, -940]) lamp(p, x, -40, 104, { three: true }); for (const [x, h] of [[-330, 128], [330, 134], [-760, 140], [760, 130], [-1120, 134], [1120, 140]]) { p.f("#6d6872"); p.c.beginPath(); p.c.ellipse(x, -44, 22, 5, 0, 0, TAU); p.c.fill(); tree(p, x, -45, h); } for (const [a, b] of [[-940, -560], [-560, -205], [-205, 178], [178, 560], [560, 940]]) { strung(p, a, -144, b, -144, 26); strung(p, a, -132, b, -132, 34, { flags: true }); } bench(p, -96, -40); bench(p, 92, -42); }, live(g, e) { dog(g, e, 62, -22); } },
  ],
  crowd: { on: 3, from: 3, deep: 30, size: 50 },
};
