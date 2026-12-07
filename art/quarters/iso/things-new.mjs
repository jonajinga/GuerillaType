/* The first set of new things for the wave (plans/wave-quarters.md, answer 29): twenty things across the three
   grades, chosen to fill the gaps in a person's room.

     Standard (8)  a stool, a bench, a coat rack, a snake plant, a round rug, a picnic blanket for the yard,
                   a round mirror, and a cabinet of drawers
     Rare (6)      a leather armchair, a wardrobe, a fiddle leaf fig, a woven runner, a brass wall lamp
                   (switchable), and a pigeonhole rack for the desk
     Unique (6)    each has something alive in it, drawn as states or frames:
                     aquarium            three frames: the fish swim, the bubbles rise
                     mantel clock        three frames: tick, tock, and the chime on the hour
                     stained glass lamp  off and on: the shade glows and lays a pool (switchable)
                     record player       off, and three frames of the record turning with the arm down (switchable)
                     stone fireplace     off, and three frames of fire in which a log settles (switchable)
                     brass orrery        three frames: the planets travel round the sun

   NEW_DATA is the data table: each thing's name and its one line in the site's voice (plain, no dashes). Things are
   drawn with things-lib.mjs, in the kit's materials, in the same frame as the other modules. Heights follow the
   scale of plans/wave-quarters.md, answer 23: a seat 0.3, a desk or cabinet top about 0.6, the gorilla 1.4. */

import { rotVec, box, cyl, revolve, V, tri, flat, fl, hi, GLOW, leaf, face, facing, two, ngon, prismPlan, prismXZ, prismYZ, rod, annulusXZ, ball, xf, turnZ, tipX, tipY, shift, pool, wallPool, halo, flame, G, mkThing } from "./things-lib.mjs";

const B = (x0, y0, z0, x1, y1, z1, mat, o) => box(x0, y0, z0, x1 - x0, y1 - y0, z1 - z0, mat, o);
const sw = (s) => ({ ...s, part: "switch" });
const SHEEN = flat("var(--q-sheen)");

export const NEW_DATA = {
  "floor-stool": { name: "Wooden stool", grade: "standard", place: "floor", desc: "A round seat on three legs, low enough for your feet to reach the floor." },
  "floor-bench": { name: "Cushioned bench", grade: "standard", place: "floor", desc: "A long seat with a red cushion and a low back. Two can sit on it." },
  "floor-rack": { name: "Coat rack", grade: "standard", place: "floor", desc: "A pole with four hooks and a hat on one of them. It stands by the door." },
  "floor-snake": { name: "Snake plant", grade: "standard", place: "floor", desc: "Tall, stiff leaves in a clay pot. It asks for almost no water." },
  "floor-rug-round": { name: "Braided round rug", grade: "standard", place: "floor", desc: "Rope braided in rings, one inside the next." },
  "yard-blanket": { name: "Picnic blanket", grade: "standard", place: "yard", desc: "A red and cream check for the grass. A good place to rest after a long practice." },
  "wall-mirror": { name: "Round mirror", grade: "standard", place: "wall", desc: "A brass ring with glass in it. You can check that your bandana is straight." },
  "floor-drawers": { name: "Drawer cabinet", grade: "standard", place: "floor", desc: "Three drawers with brass pulls, built to stand beside your desk." },
  "floor-wingback": { name: "Leather armchair", grade: "rare", place: "floor", desc: "A deep seat with high wings and a row of brass studs." },
  "floor-wardrobe": { name: "Wardrobe", grade: "rare", place: "floor", desc: "A tall cabinet with two doors and room for everything you own." },
  "floor-fig": { name: "Fiddle leaf fig", grade: "rare", place: "floor", desc: "A small tree with big round leaves, in a copper tub." },
  "floor-runner": { name: "Woven runner", grade: "rare", place: "floor", desc: "A long rug with a border and a row of diamonds down the middle." },
  "wall-sconce": { name: "Brass wall lamp", grade: "rare", place: "light", desc: "A glass shade on a brass arm. Pull the chain to light it." },
  "desk-pigeonholes": { name: "Pigeonhole rack", grade: "rare", place: "desk", desc: "Nine small cubbies for letters, notes and a few little books." },
  "pet-aquarium": { name: "Aquarium", grade: "unique", place: "pet", desc: "A glass tank on a stand. The fish swim from side to side and bubbles rise." },
  "desk-mantel-clock": { name: "Mantel clock", grade: "unique", place: "desk", desc: "A wooden clock with a pendulum that swings. On the hour it chimes." },
  "light-glass-lamp": { name: "Stained glass lamp", grade: "unique", place: "light", desc: "A lamp with a shade of colored glass. At night the glass glows." },
  "desk-record-player": { name: "Record player", grade: "unique", place: "desk", desc: "The record turns on the platter while the arm rides the groove." },
  "floor-fireplace": { name: "Stone fireplace", grade: "unique", place: "floor", desc: "A stone hearth with a mantel. Turn the knob and the fire lights, and now and then a log settles." },
  "lib-orrery": { name: "Brass orrery", grade: "unique", place: "library", desc: "Three small planets travel round a bright sun on brass arms." },
};

/* ======================================================================
   STANDARD */

/* The wooden stool: a round seat on three splayed legs and a ring of stretchers. */
function stool() {
  const p = [], c = 0.275;
  p.push(cyl(c, c, 0.26, 0.24, 0.04, "wood"), cyl(c, c, 0.25, 0.2, 0.012, "woodDark"));
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4, ca = Math.cos(a), sa = Math.sin(a); p.push(rod([c + ca * 0.13, c + sa * 0.13, 0.25], [c + ca * 0.22, c + sa * 0.22, 0.0], 0.026, "woodDark")); }
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4, b = a + 2.094, k = 0.17; p.push(rod([c + Math.cos(a) * k, c + Math.sin(a) * k, 0.1], [c + Math.cos(b) * k, c + Math.sin(b) * k, 0.1], 0.012, "wood")); }
  return G(p, "floor-stool");
}

/* The cushioned bench: planks on four legs, a red cushion with piping, a low back. */
function bench() {
  const p = [];
  for (const [x, y] of [[0.08, 0.1], [1.45, 0.1], [0.08, 0.44], [1.45, 0.44]]) p.push(B(x, y, 0, x + 0.07, y + 0.07, 0.26, "woodDark"));
  p.push(B(0.04, 0.06, 0.2, 1.56, 0.56, 0.26, "wood", { boards: 0.3, lineMat: "woodDark" }));
  p.push(B(0.08, 0.1, 0.26, 1.52, 0.52, 0.33, "red"), B(0.08, 0.1, 0.325, 1.52, 0.52, 0.335, "rose"));
  p.push(B(0.08, 0.06, 0.26, 0.15, 0.12, 0.66, "woodDark"), B(1.45, 0.06, 0.26, 1.52, 0.12, 0.66, "woodDark"), B(0.08, 0.07, 0.4, 1.52, 0.11, 0.48, "wood"), B(0.08, 0.07, 0.54, 1.52, 0.11, 0.62, "wood"));
  return G(p, "floor-bench");
}

/* The coat rack: a crossed foot, a pole, four hooks, a felt hat and a scarf. */
function rack() {
  const p = [], c = 0.3;
  p.push(B(c - 0.28, c - 0.035, 0, c + 0.28, c + 0.035, 0.05, "woodDark"), B(c - 0.035, c - 0.28, 0, c + 0.035, c + 0.28, 0.05, "woodDark"));
  p.push(cyl(c, c, 0.05, 0.03, 1.6, "wood"), cyl(c, c, 1.65, 0.045, 0.06, "woodDark"));
  const hooks = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  hooks.forEach(([dx, dy], i) => { const z = 1.5 - (i % 2) * 0.1; p.push(rod([c + dx * 0.03, c + dy * 0.03, z], [c + dx * 0.15, c + dy * 0.15, z + 0.05], 0.014, "brass"), ball(c + dx * 0.15, c + dy * 0.15, z + 0.065, 0.02, "brass")); });
  p.push(revolve(c + 0.15, c, 1.4, [[0.1, 0.0], [0.1, 0.012], [0.055, 0.02], [0.05, 0.1], [0.0, 0.11]], "red", { n: 12 }), cyl(c + 0.15, c, 1.405, 0.052, 0.014, "night"));
  p.push(B(c - 0.17, c - 0.02, 1.2, c - 0.12, c + 0.02, 1.5, "pumpkin"), B(c - 0.17, c - 0.02, 1.2, c - 0.07, c + 0.02, 1.26, "marigold"));
  return G(p, "floor-rack");
}

/* The snake plant: a clay pot and nine tall pointed leaves, striped, leaning every way. */
function snake(o) {
  const p = [], c = 0.35;
  p.push(revolve(c, c, 0, [[0.2, 0.3], [0.21, 0.26], [0.17, 0.1], [0.12, 0.0]], "clay", { n: 12 }), cyl(c, c, 0.255, 0.2, 0.045, "clay"), cyl(c, c, 0.3, 0.185, 0.01, "dirt"));
  const L = [[0, 0.9, 0.05, "pine"], [1.1, 0.78, 0.1, "leaf"], [2.1, 0.95, 0.12, "pine"], [3.0, 0.7, 0.14, "leaf"], [3.9, 0.85, 0.1, "pine"], [4.8, 0.62, 0.18, "leaf"], [5.6, 0.8, 0.08, "pine"], [0.6, 0.55, 0.22, "pine"], [2.8, 0.5, 0.2, "leaf"]];
  L.forEach(([a, h, tilt, m]) => {
    const w = 0.045, poly = [[-w, 0], [w, 0], [w * 0.9, h * 0.6], [0, h], [-w * 0.9, h * 0.6]];
    const lines = o.hero ? [[[-w * 0.2, 0.08], [-w * 0.1, h * 0.5]], [[w * 0.3, 0.1], [w * 0.2, h * 0.45]]] : undefined;
    let l = prismXZ(poly.map(([x, z]) => [x, z + 0.3]), -0.008, 0.016, m, lines ? { lines: lines.map((q) => q.map(([x, z]) => [x, z + 0.3])), lineMat: tri("moss") } : {});
    l = tipY(l, 0, 0.3, tilt);
    p.push(turnZ(shift(l, c, c + 0.0, 0), c, c, a));
  });
  return G(p, "floor-snake");
}

/* The braided round rug: six rings of rope, cream and red, laid flat. */
function roundRug() {
  const p = [], c = 0.85, rings = [[0.85, "rope"], [0.72, "cream"], [0.6, "red"], [0.47, "rope"], [0.34, "cream"], [0.2, "red"]];
  rings.forEach(([r, m], i) => p.push(cyl(c, c, 0, r, 0.02 + i * 0.002, m)));
  return G(p, "floor-rug-round", { shadow: false });
}

/* The picnic blanket: cream cloth with red squares, a folded corner, a loaf and a cup on it. */
function blanket(o) {
  const p = [];
  p.push(B(0.05, 0.05, 0, 1.75, 1.35, 0.025, "cream"));
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0) p.push(B(0.05 + i * 0.34, 0.05 + j * 0.325, 0.025, 0.05 + (i + 1) * 0.34, 0.05 + (j + 1) * 0.325, 0.03, "red"));
  p.push(B(1.45, 1.05, 0.03, 1.75, 1.35, 0.045, "cream"), B(1.45, 1.05, 0.045, 1.6, 1.2, 0.05, "red"));
  if (o.hero) p.push(B(0.7, 0.5, 0.03, 1.0, 0.7, 0.12, "straw"), cyl(1.2, 0.8, 0.03, 0.07, 0.1, "steel"));
  return G(p, "yard-blanket", { shadow: false });
}

/* The round mirror: a brass ring and a pale glass face with a bright streak, on a brass hook. */
function mirror() {
  const p = [], c = 0.4;
  p.push(prismXZ(ngon(c, c, 0.35, 20), 0.0, 0.03, "cream"));
  p.push(annulusXZ(c, c, 0.32, 0.4, 0.0, 0.06, "brass", 20));
  p.push(prismXZ(ngon(c, c, 0.325, 20), 0.032, 0.02, "glass"));
  p.push(B(c - 0.04, 0, 0.77, c + 0.04, 0.05, 0.84, "brass"));
  return G(p, "wall-mirror", { mount: true });
}

/* The drawer cabinet: a wood body, a darker top, three drawers with brass pulls, the middle one drawn open. */
function drawers() {
  const p = [];
  p.push(B(0.0, 0.0, 0.0, 0.8, 0.62, 0.05, "woodDark"), B(0.02, 0.02, 0.05, 0.78, 0.6, 0.54, "wood"), B(-0.0, -0.0, 0.54, 0.8, 0.66, 0.6, "woodDark"));
  const z = [[0.08, 0.2], [0.22, 0.34], [0.36, 0.5]];
  z.forEach(([a, b], i) => {
    const out = i === 1 ? 0.12 : 0;
    p.push(B(0.05, 0.6 + out, a, 0.75, 0.62 + out, b, "woodDark"));
    if (i === 1) p.push(B(0.06, 0.6, a + 0.02, 0.07, 0.6 + out, b - 0.01, "wood"), B(0.73, 0.6, a + 0.02, 0.74, 0.6 + out, b - 0.01, "wood"), B(0.07, 0.6, a, 0.73, 0.6 + out, a + 0.02, "wood"));
    p.push(B(0.33, 0.62 + out, (a + b) / 2 - 0.012, 0.47, 0.645 + out, (a + b) / 2 + 0.012, "brass"));
  });
  return G(p, "floor-drawers");
}

/* ======================================================================
   RARE */

/* The leather armchair: a deep seat, high wings and a rolled back, brass studs, wood feet. */
function wingback() {
  const p = [];
  for (const [x, y] of [[0.08, 0.08], [0.82, 0.08], [0.08, 0.82], [0.82, 0.82]]) p.push(B(x, y, 0, x + 0.1, y + 0.1, 0.07, "woodDark"));
  p.push(B(0.05, 0.05, 0.07, 0.95, 0.95, 0.2, "leather"));
  p.push(B(0.1, 0.18, 0.2, 0.9, 0.95, 0.3, "leather"), B(0.1, 0.18, 0.3, 0.9, 0.9, 0.305, "leather"));
  p.push(B(0.05, 0.05, 0.2, 0.95, 0.24, 1.0, "leather"), B(0.05, 0.05, 0.98, 0.95, 0.24, 1.08, "leather"));
  p.push(B(0.05, 0.1, 0.2, 0.2, 0.95, 0.58, "leather"), B(0.8, 0.1, 0.2, 0.95, 0.95, 0.58, "leather"), B(0.05, 0.1, 0.58, 0.2, 0.95, 0.66, "leather"), B(0.8, 0.1, 0.58, 0.95, 0.95, 0.66, "leather"));
  p.push(B(0.05, 0.05, 0.78, 0.2, 0.2, 0.98, "leather"), B(0.8, 0.05, 0.78, 0.95, 0.2, 0.98, "leather"));
  for (let i = 0; i < 6; i++) p.push(B(0.2 + i * 0.12, 0.236, 0.5 + (i % 2) * 0.16, 0.23 + i * 0.12, 0.246, 0.53 + (i % 2) * 0.16, "gold"));
  for (let i = 0; i < 5; i++) p.push(B(0.955, 0.2 + i * 0.15, 0.3, 0.965, 0.23 + i * 0.15, 0.33, "gold"));
  return G(p, "floor-wingback");
}

/* The wardrobe: a tall cabinet, two panelled doors with brass pulls, a crown and a plinth; one door ajar. */
function wardrobe() {
  const p = [];
  p.push(B(0.0, 0.0, 0.0, 1.1, 0.55, 0.1, "woodDark"), B(0.04, 0.04, 0.1, 1.06, 0.55, 1.78, "wood", { boards: 0.5, lineMat: "wood" }), B(-0.02, 0.0, 1.78, 1.12, 0.6, 1.9, "woodDark"));
  p.push(B(0.08, 0.55, 0.16, 0.54, 0.575, 1.72, "woodDark"), B(0.58, 0.55, 0.16, 1.02, 0.575, 1.72, "woodDark"));
  for (const [x0, x1] of [[0.14, 0.48], [0.64, 0.96]]) p.push(B(x0, 0.575, 0.26, x1, 0.585, 0.9, "wood"), B(x0, 0.575, 1.0, x1, 0.585, 1.62, "wood"));
  p.push(B(0.46, 0.575, 0.88, 0.5, 0.62, 1.02, "gold"), B(0.58, 0.575, 0.88, 0.62, 0.62, 1.02, "gold"));
  return G(p, "floor-wardrobe");
}

/* The fiddle leaf fig: a copper tub, a bare trunk with a few bends, big round leaves in layers. */
function fig() {
  const p = [], c = 0.45;
  p.push(revolve(c, c, 0, [[0.3, 0.42], [0.3, 0.36], [0.26, 0.1], [0.22, 0.0]], "copper", { n: 12 }), cyl(c, c, 0.38, 0.3, 0.04, "copper"), cyl(c, c, 0.41, 0.26, 0.012, "dirt"));
  const tr = [[c, c, 0.42], [c + 0.02, c, 0.8], [c - 0.02, c + 0.02, 1.15], [c + 0.01, c, 1.5]];
  for (let i = 0; i < 3; i++) p.push(rod(tr[i], tr[i + 1], 0.025 - i * 0.004, "woodDark"));
  p.push(rod(tr[3], [c + 0.01, c, 1.72], 0.014, "woodDark"));
  const leaves = [[0.85, 0.0, 0.2], [0.95, 2.4, 0.3], [1.2, 4.2, 0.25], [1.28, 1.2, 0.35], [1.5, 3.2, 0.3], [1.55, 5.4, 0.25], [1.72, 0.6, 0.15]];
  leaves.forEach(([z, a, up], i) => {
    const ln = ngon(0.13, 0, 0.13, 9, 0, 0.1).map(([x, y]) => [x, y]);
    let lf = prismPlan(ln, 0, 0.012, i % 2 ? "leaf" : "pine");
    lf = tipX(lf, 0, 0, up);
    lf = shift(lf, c + 0.01, c, z);
    p.push(turnZ(lf, c, c, a), turnZ(shift(rod([0, 0, 0], [0.12, 0, 0.02 + up * 0.1], 0.008, "woodDark"), c, c, z - 0.01), c, c, a));
  });
  return G(p, "floor-fig");
}

/* The woven runner: a long mat with a border in two colors and a row of diamonds. */
function runner() {
  const p = [];
  p.push(B(0.05, 0.05, 0, 2.55, 0.85, 0.022, "red"), B(0.12, 0.12, 0.022, 2.48, 0.78, 0.026, "cream"), B(0.2, 0.2, 0.026, 2.4, 0.7, 0.03, "blue"));
  for (let i = 0; i < 6; i++) { const x = 0.45 + i * 0.37, y = 0.45; p.push(prismPlan([[x, y - 0.17], [x + 0.17, y], [x, y + 0.17], [x - 0.17, y]], 0.03, 0.004, i % 2 ? "gold" : "rope"), prismPlan([[x, y - 0.07], [x + 0.07, y], [x, y + 0.07], [x - 0.07, y]], 0.034, 0.004, "red")); }
  for (let i = 0; i < 7; i++) p.push(B(0.0, 0.05 + i * 0.13, 0.0, 0.05, 0.07 + i * 0.13, 0.014, "cream"), B(2.55, 0.05 + i * 0.13, 0.0, 2.6, 0.07 + i * 0.13, 0.014, "cream"));
  return G(p, "floor-runner", { shadow: false });
}

/* The brass wall lamp: a back plate, a curved arm, a frosted glass shade, a pull chain with a bead. On: a lit bulb, a halo, a pool on the wall. */
function sconce(o) {
  const on = !!o.on, p = [], c = 0.2;
  p.push(B(c - 0.07, 0, 0.45, c + 0.07, 0.03, 0.8, "brass"), B(c - 0.05, 0.03, 0.55, c + 0.05, 0.1, 0.62, "brass"), rod([c, 0.09, 0.58], [c, 0.22, 0.6], 0.016, "brass"));
  p.push(rod([c, 0.22, 0.6], [c, 0.25, 0.5], 0.014, "brass"), cyl(c, 0.26, 0.45, 0.04, 0.06, "brass"));
  p.push(revolve(c, 0.26, 0.5, [[0.045, 0.0], [0.07, 0.07], [0.09, 0.2], [0.095, 0.3], [0.08, 0.3], [0.06, 0.2]].slice(0, 5), on ? hi("cream") : "cream", { n: 12 }));
  p.push(cyl(c, 0.26, 0.52, 0.02, 0.04, on ? "lit" : "cream"));
  const chain = [], x = c + 0.075; for (let i = 0; i < 6; i++) chain.push(B(x - 0.004, 0.25, 0.48 - i * 0.04 - 0.03, x + 0.004, 0.262, 0.48 - i * 0.04, "brass"));
  p.push(...chain, sw(ball(x, 0.256, 0.2, 0.024, "gold")));
  if (on) p.push(...halo(c, 0.62, 0.28, 0.26, c + 0.02, 0.2), wallPool(c, 0.5, 0, 0.55, 0.5));
  return G(p, "wall-sconce", { mount: true });
}

/* The pigeonhole rack: a wooden frame of nine cubbies with letters, small books and a brass label. */
function pigeon() {
  const p = [];
  p.push(B(0.02, 0.05, 0, 0.43, 0.1, 0.38, "woodDark"), B(0.02, 0.05, 0, 0.05, 0.3, 0.38, "wood"), B(0.4, 0.05, 0, 0.43, 0.3, 0.38, "wood"));
  for (const z of [0, 0.125, 0.25, 0.35]) p.push(B(0.02, 0.05, z, 0.43, 0.3, z + 0.03, "wood"));
  for (const x of [0.16, 0.29]) p.push(B(x, 0.05, 0.03, x + 0.02, 0.3, 0.35, "wood"));
  p.push(B(0.07, 0.1, 0.03, 0.13, 0.28, 0.1, "cream"), B(0.07, 0.12, 0.03, 0.09, 0.26, 0.11, "page"), B(0.19, 0.12, 0.155, 0.22, 0.28, 0.23, "red"), B(0.22, 0.12, 0.155, 0.26, 0.28, 0.215, "blue"), B(0.33, 0.12, 0.28, 0.37, 0.28, 0.34, "pine"), B(0.33, 0.12, 0.03, 0.38, 0.27, 0.07, "gold"), B(0.07, 0.12, 0.28, 0.13, 0.28, 0.34, "cream"));
  p.push(B(0.19, 0.3, 0.1, 0.27, 0.305, 0.12, "brass"));
  return G(p, "desk-pigeonholes");
}

/* ======================================================================
   UNIQUE */

const FISH = (cx, cz, dir, L, mat, y) => {
  const body = [[0, 0], [0.3, 0.45], [0.7, 0.45], [1.0, 0.1], [1.3, 0.55], [1.3, -0.45], [1.0, -0.1], [0.7, -0.45], [0.3, -0.45]].map(([a, b]) => [cx + dir * (a - 0.5) * L * 0.5, cz + b * L * 0.28]);
  return leaf(prismXZ(body, y, 0.012, mat).polys, { id: "fish", free: true });
};
/* The aquarium: a wood stand and an open glass tank of blue water, with gravel, stones and plants; three bright fish swim and bubbles rise (frame 0 to 2). */
function aquarium(o) {
  const f = o.frame || 0, p = [], z0 = 0.4;
  for (const [x, y] of [[0.05, 0.05], [1.15, 0.05], [0.05, 0.45], [1.15, 0.45]]) p.push(B(x, y, 0, x + 0.1, y + 0.1, z0, "woodDark"));
  p.push(B(0.04, 0.04, 0.08, 1.26, 0.58, 0.12, "wood"), B(0.0, 0.0, z0, 1.3, 0.62, z0 + 0.06, "woodDark"));
  const t0 = z0 + 0.06, t1 = t0 + 0.58, wl = t1 - 0.06;
  /* the water shows as blue on the three far walls only; the near walls are clear glass, so the fish show through */
  const near = (dx, dy) => { const r = rotVec(dx, dy, o.view || 0); return r[0] + r[1] > 0; };
  if (!near(0, -1)) p.push(B(0.06, 0.06, t0, 1.24, 0.1, t1, "water"));
  if (!near(-1, 0)) p.push(B(0.06, 0.1, t0, 0.1, 0.56, t1, "water"));
  if (!near(1, 0)) p.push(B(1.2, 0.1, t0, 1.24, 0.56, t1, "water"));
  if (!near(0, 1)) p.push(B(0.06, 0.56, t0, 1.24, 0.6, t1, "water"));
  p.push(B(0.1, 0.1, t0, 1.2, 0.56, t0 + 0.08, "sand"));
  for (const [x, y] of [[0.2, 0.46], [0.55, 0.5], [0.8, 0.47], [1.05, 0.5], [0.4, 0.2], [0.95, 0.18]]) p.push(B(x, y, t0 + 0.08, x + 0.05, y + 0.04, t0 + 0.105, "stone"));
  p.push(B(0.3, 0.3, t0 + 0.08, 0.5, 0.44, t0 + 0.18, "stone"), B(0.36, 0.33, t0 + 0.18, 0.48, 0.42, t0 + 0.26, "stone"), B(0.92, 0.22, t0 + 0.08, 1.08, 0.38, t0 + 0.15, "stone"));
  for (const [x, y, h, m] of [[0.16, 0.2, 0.36, "pine"], [0.24, 0.3, 0.46, "leaf"], [0.13, 0.4, 0.26, "leaf"], [1.12, 0.42, 0.4, "pine"], [1.18, 0.3, 0.3, "leaf"], [0.7, 0.2, 0.24, "pine"], [0.66, 0.4, 0.18, "leaf"]]) p.push(rod([x, y, t0 + 0.08], [x + 0.03, y, t0 + 0.08 + h], 0.03, m, { tip: 0.06 }));
  const X = [[0.3, 0.85, 0.55], [0.6, 0.55, 0.95], [0.9, 0.3, 0.7]][f], Z = [t0 + 0.42, t0 + 0.3, t0 + 0.2];
  p.push(FISH(X[0], Z[0], 1, 0.9, "marigold", 0.3), FISH(X[1], Z[1], -1, 0.8, "pumpkin", 0.38), FISH(X[2], Z[2], f === 1 ? -1 : 1, 0.7, "rose", 0.26));
  [0, 1, 2, 3, 4].forEach((i) => { const z = t0 + 0.14 + ((i * 0.11 + f * 0.15) % 0.4); p.push(leaf(ball(0.66 + (i % 2) * 0.05, 0.34, z, 0.032 + (i % 2) * 0.008, fl("eye-white")).polys, { id: "bubble", free: true })); });
  p.push(B(0.06, 0.1, t0, 1.24, 0.56, wl, "glass"));
  for (const [a, b, c, d] of [[0.0, 0.0, 1.3, 0.04], [0.0, 0.58, 1.3, 0.62], [0.0, 0.04, 0.04, 0.58], [1.26, 0.04, 1.3, 0.58]]) p.push(B(a, b, t1, c, d, t1 + 0.04, "woodDark"));
  p.push(B(0.2, 0.04, t1 + 0.04, 1.1, 0.14, t1 + 0.1, "iron"), B(0.9, 0.58, t1, 1.02, 0.6, t1 + 0.03, "brass"));
  return G(p, "pet-aquarium");
}

/* The mantel clock: a wooden case with a brass bezel, a cream face with two hands and a pendulum window. Frame 0 and 1: tick and tock (the pendulum at each side). Frame 2: the hour, hands at twelve and the chime marked. */
function mantelClock(o) {
  const f = o.frame || 0, p = [], cx = 0.225, fz = 0.27, ang = (d, len, w) => { const a = (d * Math.PI) / 180, dx = Math.sin(a), dz = Math.cos(a), px = -dz, pz = dx; return [[cx + px * w, fz + pz * w], [cx + dx * len + px * w * 0.3, fz + dz * len + pz * w * 0.3], [cx + dx * len - px * w * 0.3, fz + dz * len - pz * w * 0.3], [cx - px * w, fz - pz * w]]; };
  p.push(B(0.03, 0.06, 0, 0.42, 0.36, 0.06, "woodDark"), B(0.07, 0.1, 0.06, 0.38, 0.32, 0.4, "wood"), B(0.05, 0.08, 0.4, 0.4, 0.34, 0.44, "woodDark"));
  p.push(prismXZ([[0.07, 0.44], [0.38, 0.44], [0.34, 0.5], [0.285, 0.54], [0.225, 0.55], [0.165, 0.54], [0.11, 0.5]], 0.1, 0.22, "woodDark"));
  p.push(ball(cx, 0.21, 0.58, 0.022, "gold"));
  p.push(annulusXZ(cx, fz, 0.09, 0.115, 0.32, 0.016, "brass", 16), prismXZ(ngon(cx, fz, 0.09, 16), 0.322, 0.006, "cream"));
  const t = [[10, 0.05, 0.012], [2, 0.075, 0.008]];
  const hands = f === 2 ? [[0, 0.05, 0.012], [0, 0.078, 0.008]] : [[300, 0.052, 0.012], [60, 0.078, 0.008]];
  for (const [d, len, w] of hands) p.push(prismXZ(ang(d, len, w), 0.328, 0.005, "iron"));
  void t;
  for (let i = 0; i < 12; i += 3) { const a = (i * 30 * Math.PI) / 180; p.push(prismXZ([[cx + Math.sin(a) * 0.074 - 0.005, fz + Math.cos(a) * 0.074 - 0.005], [cx + Math.sin(a) * 0.074 + 0.005, fz + Math.cos(a) * 0.074 - 0.005], [cx + Math.sin(a) * 0.074 + 0.005, fz + Math.cos(a) * 0.074 + 0.005], [cx + Math.sin(a) * 0.074 - 0.005, fz + Math.cos(a) * 0.074 + 0.005]], 0.327, 0.004, "iron")); }
  p.push(prismXZ([[0.12, 0.09], [0.33, 0.09], [0.33, 0.2], [0.12, 0.2]], 0.32, 0.006, "hole"));
  const bx = [0.17, 0.28, 0.225][f];
  p.push(prismXZ([[cx - 0.004, 0.2], [cx + 0.004, 0.2], [bx + 0.004, 0.12], [bx - 0.004, 0.12]], 0.328, 0.004, "brass"), annulusXZ(bx, 0.115, 0.0, 0.03, 0.327, 0.006, "gold", 10, { noInner: true }));
  if (f === 2) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x = cx + s * (0.2 + k * 0.035), z = 0.36 + k * 0.04, g = leaf(prismXZ([[x - 0.006, z - 0.012], [x + 0.006, z - 0.012], [x + 0.006, z + 0.012], [x - 0.006, z + 0.012]], 0.33, 0.004, "lit").polys, { id: "chime", free: true }); p.push(g); }
  return G(p, "desk-mantel-clock");
}

/* The stained glass lamp: a brass vase, a stem, a dome of colored panes in lead lines, a pull chain. Off: the glass is a color. On: the panes glow, with a halo and a pool. */
function glassLamp(o) {
  const on = !!o.on, p = [], cx = 0.225, cy = 0.2;
  p.push(revolve(cx, cy, 0, [[0.1, 0.02], [0.08, 0.04], [0.045, 0.1], [0.03, 0.2], [0.04, 0.24]], "brass", { n: 12 }), cyl(cx, cy, 0.24, 0.04, 0.03, "brass"));
  p.push(cyl(cx, cy, 0.27, 0.014, 0.1, "brass"));
  const cols = ["red", "marigold", "blue", "pine", "rose", "gold"], rows = [[0.19, 0.3], [0.165, 0.37], [0.115, 0.43], [0.04, 0.48]], n = 12, P = [];
  const at = (r, z, k) => { const a = (k / n) * 6.2832; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]; };
  for (let r = 0; r < 3; r++) for (let k = 0; k < n; k++) {
    const m = cols[(k + r * 2) % cols.length], pts = [at(rows[r][0], rows[r][1], k), at(rows[r][0], rows[r][1], k + 1), at(rows[r + 1][0], rows[r + 1][1], k + 1), at(rows[r + 1][0], rows[r + 1][1], k)];
    P.push(face(pts, on ? hi(m) : tri(m), [cx, cy, 0.3], { soft: false }));
  }
  p.push(leaf(P, { id: "shade" }));
  p.push(revolve(cx, cy, 0.29, [[0.2, 0.012], [0.2, 0.0], [0.18, 0.0]], "brass", { n: 12 }), cyl(cx, cy, 0.48, 0.03, 0.025, "brass"));
  p.push(rod([cx + 0.1, cy + 0.07, 0.3], [cx + 0.12, cy + 0.09, 0.2], 0.004, "brass"), sw(ball(cx + 0.12, cy + 0.09, 0.185, 0.018, "gold")));
  if (on) p.push(...halo(cx, 0.38, cy + 0.02, cy, cx + 0.02, 0.16), pool(cx, cy, 0, 0.44, 0.36));
  return G(p, "light-glass-lamp");
}

/* The record player: a wood case, a platter with a black record, red label and a bright sheen, a tonearm, a start button. Off: the arm rests. On: the arm is down and the record is shown turned (frame 0 to 2). */
function recordPlayer(o) {
  const on = !!o.on, f = o.frame || 0, p = [], cx = 0.2, cy = 0.2, z0 = 0.09, th = (f * 0.9);
  p.push(B(0.02, 0.04, 0, 0.43, 0.38, 0.09, "wood"), B(0.02, 0.04, 0.09, 0.43, 0.38, 0.1, "woodDark"));
  p.push(cyl(cx, cy, 0.1, 0.15, 0.012, "steel"), cyl(cx, cy, 0.112, 0.138, 0.008, "lacquer"));
  const rz = 0.12;
  const sect = (a0, a1, r0, r1, mat) => { const pts = []; for (let i = 0; i <= 6; i++) { const a = a0 + (a1 - a0) * i / 6; pts.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); } for (let i = 6; i >= 0; i--) { const a = a0 + (a1 - a0) * i / 6; pts.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]); } return { pts: pts.map(([x, y]) => [x, y, rz]), n: [0, 0, 1], mat }; };
  p.push(leaf([sect(th + 0.2, th + 0.75, 0.05, 0.135, SHEEN), sect(th + 3.34, th + 3.89, 0.05, 0.135, SHEEN)], { id: "sheen", glow: true }));
  p.push(cyl(cx, cy, 0.12, 0.05, 0.004, "red"), cyl(cx + Math.cos(th + 1) * 0.03, cy + Math.sin(th + 1) * 0.03, 0.124, 0.008, 0.003, "cream"), cyl(cx, cy, 0.124, 0.008, 0.012, "brass"));
  const px = 0.37, py = 0.1;
  p.push(cyl(px, py, 0.1, 0.03, 0.04, "brass"));
  const tip = on ? [cx + 0.02, cy - 0.1] : [0.33, 0.27], head = on ? [cx + 0.05, cy - 0.12] : [0.35, 0.3];
  void head;
  p.push(rod([px, py, 0.15], [tip[0], tip[1], 0.135], 0.007, "steel"), B(tip[0] - 0.015, tip[1] - 0.015, 0.123, tip[0] + 0.015, tip[1] + 0.015, 0.138, "iron"));
  if (!on) p.push(B(0.31, 0.27, 0.1, 0.35, 0.31, 0.125, "iron"));
  p.push(sw(B(0.06, 0.38, 0.03, 0.12, 0.395, 0.06, on ? "gold" : "red")), B(0.14, 0.38, 0.03, 0.2, 0.39, 0.05, "brass"));
  return G(p, "desk-record-player");
}

/* The stone fireplace: stone pillars and lintel, a mantel board, a chimney breast, a hearth, iron grate and logs, a brass knob (the switch).
   Off: cold logs and ash. On: flames, a glow in the opening and a pool on the floor; frame 0 to 2 settle the top log. */
function fireplace(o) {
  const on = !!o.on, f = o.frame || 0, p = [];
  const SB = { courses: [0.25, 0.5, 0.75, 1.0], lineMat: "stone" };
  p.push(B(0.0, 0.0, 0.0, 0.4, 0.7, 1.25, "stone", SB), B(1.4, 0.0, 0.0, 1.8, 0.7, 1.25, "stone", SB), B(0.0, 0.0, 1.25, 1.8, 0.7, 1.4, "stone"), B(0.4, 0.0, 0.0, 1.4, 0.04, 1.25, "stone", SB), B(0.4, 0.04, 0.0, 1.4, 0.12, 1.25, "hole"));
  p.push(B(-0.06, -0.0, 1.4, 1.86, 0.82, 1.48, "wood"), B(0.32, 0.0, 1.48, 1.48, 0.46, 1.9, "stone", SB));
  p.push(B(0.35, 0.1, 0.0, 1.45, 0.88, 0.06, "stone"), B(0.4, 0.1, 0.06, 1.4, 0.6, 0.07, "hole"));
  p.push(rod([0.5, 0.2, 0.0], [0.5, 0.2, 0.14], 0.02, "iron"), rod([1.3, 0.2, 0.0], [1.3, 0.2, 0.14], 0.02, "iron"), rod([0.5, 0.6, 0.0], [0.5, 0.6, 0.14], 0.02, "iron"), rod([1.3, 0.6, 0.0], [1.3, 0.6, 0.14], 0.02, "iron"));
  for (const y of [0.22, 0.4, 0.58]) p.push(B(0.46, y - 0.015, 0.13, 1.34, y + 0.015, 0.16, "iron"));
  const lz = [0.34, 0.27, 0.2][on ? f : 0];
  p.push(B(0.52, 0.2, 0.17, 1.28, 0.34, 0.31, "woodDark"), B(0.56, 0.44, 0.17, 1.24, 0.58, 0.3, "wood"));
  p.push(f === 1 && on ? B(0.6, 0.3, 0.3, 1.2, 0.44, 0.44, "woodDark") : rod([0.6, 0.38, lz + 0.05], [1.2, 0.34, lz + 0.09 - (on && f === 2 ? 0.02 : 0)], 0.07, "woodDark", { cap: true }));
  p.push(sw(B(1.5, 0.7, 0.78, 1.62, 0.74, 0.9, on ? "gold" : "red")));
  if (on) {
    // big flames, so they still read when the room is drawn 16 px to a floor square: a tall tongue in the middle, two beside it
    // and a low bright bed of fire along the logs. Each frame lowers the fire as the log settles.
    const h = [0.8, 0.64, 0.5][f];
    p.push(flame(0.72, 0.4, 0.3, h * 0.78, 0.4), flame(1.2, 0.4, 0.3, h * 0.7, 0.38), flame(0.96, 0.4, 0.28, h * 1.08, 0.5, "pumpkin", "marigold"), flame(0.84, 0.36, 0.3, h * 0.55, 0.3, "marigold", "lit"), flame(1.08, 0.36, 0.3, h * 0.6, 0.3, "marigold", "lit"));
    for (let i = 0; i < (f === 2 ? 5 : 2); i++) p.push(leaf(ball(0.7 + i * 0.12, 0.36, 0.4 + h + (i % 2) * 0.1, 0.015, hi("lit")).polys, { id: "spark", free: true }));
    p.push(pool(0.9, 1.1, 0, 1.25, 0.8), wallGlow(0.9, 0.62, 0.52, 0.58));
  }
  return G(p, "floor-fireplace");
}
/* a soft light in the opening of the firebox (a flat glow on its back) */
const wallGlow = (x, zc, rx = 0.5, rz = 0.5) => leaf([{ pts: ngon(x, 0, rx, 14, 0, rz).map(([a, b]) => [a, 0.121, zc + b]), n: [0, 1, 0], mat: GLOW, glow: true }], { id: "glow", glow: true });

/* The brass orrery: a brass tripod, a central sun, three arms with planets on brass rings (frame 0 to 2: they travel). */
function orrery(o) {
  const f = o.frame || 0, p = [], c = 0.4;
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.6; p.push(rod([c, c, 0.34], [c + Math.cos(a) * 0.3, c + Math.sin(a) * 0.3, 0.02], 0.022, "brass"), cyl(c + Math.cos(a) * 0.3, c + Math.sin(a) * 0.3, 0, 0.035, 0.03, "brass")); }
  p.push(cyl(c, c, 0.3, 0.1, 0.05, "brass"), cyl(c, c, 0.35, 0.04, 0.3, "brass"), cyl(c, c, 0.65, 0.07, 0.03, "gold"));
  p.push(ball(c, c, 0.84, 0.075, hi("lit")), rod([c, c, 0.68], [c, c, 0.76], 0.014, "gold"));
  const ring = (r, z) => revolve(c, c, z, [[r - 0.007, 0.01], [r + 0.007, 0.01], [r + 0.007, 0.0], [r - 0.007, 0.0]], "brass", { n: 20 });
  const orbit = [[0.22, 0.64, 0.5 + f * 1.0, "blue", 0.038], [0.31, 0.7, 2.6 + f * 0.7, "red", 0.048], [0.38, 0.76, 4.4 + f * 0.5, "moss", 0.034]];
  orbit.forEach(([r, z, a, m, pr], i) => {
    p.push(ring(r, z - 0.01));
    const px = c + Math.cos(a) * r, py = c + Math.sin(a) * r;
    p.push(rod([c, c, z], [px, py, z], 0.007, "brass"), ball(px, py, z + pr * 0.4, pr, m));
    if (i === 1) p.push(ball(px + 0.06, py + 0.02, z + pr + 0.02, 0.016, "cream"));
  });
  p.push(...halo(c, 0.84, c + 0.02, c, c + 0.02, 0.15));
  return G(p, "lib-orrery");
}

/* ---- the specs ---------------------------------------------------------------------------------- */
const ST = ["off", "on"];
const m = (id, kind, w, d, h, build, ex = {}) => mkThing({ id, ...NEW_DATA[id], kind, w, d, h, build, ...ex });
export const NEW_THINGS = {
  "floor-stool": m("floor-stool", "floor", 0.55, 0.55, 0.3, stool),
  "floor-bench": m("floor-bench", "floor", 1.6, 0.62, 0.68, bench),
  "floor-rack": m("floor-rack", "floor", 0.6, 0.6, 1.72, rack),
  "floor-snake": m("floor-snake", "floor", 0.7, 0.7, 1.2, snake),
  "floor-rug-round": m("floor-rug-round", "floor", 1.7, 1.7, 0.03, roundRug, { flat: true }),
  "yard-blanket": m("yard-blanket", "yard", 1.8, 1.4, 0.07, blanket, { flat: true }),
  "wall-mirror": m("wall-mirror", "wall", 0.8, 0.1, 0.85, mirror, { hang: 0.7 }),
  "floor-drawers": m("floor-drawers", "floor", 0.8, 0.74, 0.6, drawers),
  "floor-wingback": m("floor-wingback", "floor", 1.0, 1.0, 1.1, wingback),
  "floor-wardrobe": m("floor-wardrobe", "floor", 1.14, 0.62, 1.9, wardrobe),
  "floor-fig": m("floor-fig", "floor", 0.9, 0.9, 1.75, fig),
  "floor-runner": m("floor-runner", "floor", 2.6, 0.9, 0.03, runner, { flat: true }),
  "wall-sconce": m("wall-sconce", "wall", 0.4, 0.35, 0.8, sconce, { hang: 1.3, states: ST, switchable: true, switchName: "pull chain", lit: true }),
  "desk-pigeonholes": m("desk-pigeonholes", "desk", 0.45, 0.4, 0.38, pigeon),
  "pet-aquarium": m("pet-aquarium", "floor", 1.3, 0.64, 1.1, aquarium, { frames: 3, frameNames: ["fish right, bubbles low", "fish turned, bubbles mid", "fish apart, bubbles high"] }),
  "desk-mantel-clock": m("desk-mantel-clock", "desk", 0.45, 0.4, 0.6, mantelClock, { frames: 3, frameNames: ["tick", "tock", "the chime"] }),
  "light-glass-lamp": m("light-glass-lamp", "desk", 0.45, 0.4, 0.52, glassLamp, { states: ST, switchable: true, switchName: "pull chain", lit: true }),
  "desk-record-player": m("desk-record-player", "desk", 0.45, 0.4, 0.2, recordPlayer, { states: ST, switchable: true, switchName: "start button", frames: 3, frameNames: ["record turned 0", "record turned 1", "record turned 2"] }),
  "floor-fireplace": m("floor-fireplace", "floor", 1.86, 0.9, 1.9, fireplace, { states: ST, switchable: true, switchName: "brass knob", frames: 3, lit: true, frameNames: ["log high, flames tall", "log settled, flames lower", "embers and sparks"] }),
  "lib-orrery": m("lib-orrery", "floor", 0.8, 0.8, 0.92, orrery, { frames: 3, frameNames: ["planets at the start", "a little round", "further round"] }),
};
export const NEW_IDS = Object.keys(NEW_THINGS);
