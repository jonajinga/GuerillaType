/* The shells of Fireworks: every one by name, with how it is drawn and how
   it is heard (the owner, December 23, 2026: "world class/best in class/sky
   is the limit fireworks effects too with tons of available variations").

   A SHELL IS A RECIPE. make(k) is given the moment, the place, the size, the
   colors and a stream of chances, and gives back the events that the sky
   draws (fx/shell-sky.js) and the mixer sounds (fx/shell-sound.js). So one
   recipe is never the same twice, and every shell can be played again from
   its seed.

     k   { t, lift, from, x, y, r, u, w, h, c1, c2, c3, wind, letter, rand }
         lengths in CSS pixels, times in seconds; u is the stage's size

   IN THE ROUND. A burst is a ball of stars seen from one side, and a ring is
   a hoop that leans. Both are worked out in three dimensions and then laid
   flat, with a lean of their own each time.

   LIGHT. `glow` is asked for here and granted by lights() below: no two
   within a third of a second, so the sky can never flash three times in one.

   Pure: no page, no canvas. */

import { going, drop } from "../fx/shell-sky.js";

const TAU = Math.PI * 2;
/* Places in the stage's colors. */
export const C = Object.freeze({ GOLD: 0, RED: 1, GREEN: 2, BLUE: 3, WHITE: 4, VIOLET: 5, ORANGE: 6, TEAL: 7, ROSE: 8, SILVER: 9, AMBER: 10 });
export const NIGHT_COLORS = Object.freeze([[255, 203, 82], [255, 92, 74], [84, 222, 142], [108, 168, 255], [255, 244, 214], [190, 128, 255], [255, 148, 58], [70, 220, 214], [255, 128, 178], [206, 220, 240], [255, 170, 60]]);
export const DAY_COLORS = Object.freeze([[178, 115, 0], [207, 61, 32], [20, 128, 79], [42, 97, 200], [106, 74, 28], [122, 60, 190], [201, 92, 10], [12, 122, 126], [196, 48, 110], [88, 100, 122], [168, 98, 4]]);

/* ── drawing in the round ── */
const lean = (rand) => { const a = rand() * TAU, b = 0.25 + rand() * 0.9; return [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]; };
const turned = ([x, y, z], [ca, sa, cb, sb]) => { const y1 = y * cb - z * sb; return [x * ca - y1 * sa, x * sa + y1 * ca, y * sb + z * cb]; };
const ball = (n, size = 1, second = 0) => Array.from({ length: n }, (_, i) => { const z = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - z * z), a = i * 2.39996; return [Math.cos(a) * r * size, Math.sin(a) * r * size, second]; });
const hoop = (n, size, tilt, second = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, [x, y] = turned([Math.cos(a) * size, Math.sin(a) * size, 0], tilt); return [x, y, second]; });
const round = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i)).flat();
const line = (corners, gap, second = 0) => {
  const out = [];
  let left = 0;
  for (let i = 1; i < corners.length; i++) {
    const [ax, ay] = corners[i - 1], [bx, by] = corners[i], len = Math.hypot(bx - ax, by - ay);
    let d = left;
    for (; d < len; d += gap) out.push([ax + ((bx - ax) * d) / len, ay + ((by - ay) * d) / len, second]);
    left = d - len;
  }
  return out;
};
const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const arc = (cx, cy, rx, ry, a, b, n = 16) => curve(n, (p) => [cx + Math.cos((a + (b - a) * p) * TAU) * rx, cy + Math.sin((a + (b - a) * p) * TAU) * ry]);

/* Every letter in a few strokes, on a grid 4 wide and 6 tall. */
const LETTERS = {
  a: "06 20 46|14 34", b: "00 06 36 45 44 33 03|33 42 41 30 00", c: "41 30 10 01 05 16 36 45", d: "00 06 26 44 42 20 00", e: "40 00 06 46|03 33", f: "40 00 06|03 33",
  g: "41 30 10 01 05 16 36 45 43 23", h: "00 06|40 46|03 43", i: "10 30|20 26|16 36", j: "40 45 36 16 05", k: "00 06|40 03 46", l: "00 06 46", m: "06 00 23 40 46",
  n: "06 00 46 40", o: "10 30 41 45 36 16 05 01 10", p: "06 00 30 41 42 33 03", q: "10 30 41 45 36 16 05 01 10|24 46", r: "06 00 30 41 42 33 03|23 46",
  s: "41 30 10 01 02 13 33 44 45 36 16 05", t: "00 40|20 26", u: "00 05 16 36 45 40", v: "00 26 40", w: "00 16 23 36 40", x: "00 46|40 06", y: "00 23 40|23 26", z: "00 40 06 46",
};
export const letterDots = (ch, size = 1, gap = 0.19, second = 0) => (LETTERS[String(ch).toLowerCase()] || LETTERS.g).split("|").flatMap((s) => line(s.split(" ").map((p) => [((+p[0] - 2) / 3) * size, ((+p[1] - 3) / 3) * size]), gap, second));

/* ── events ── */
const shell = (k, o = {}) => ({ kind: "shell", t: k.t, lift: k.lift, from: k.from, x: k.x, y: k.y, r: k.r, c1: k.c1, c2: k.c2, life: 1.5, loud: 0.55, glow: true, wind: k.wind, smoke: true, ...o });
/* A second burst in the air: no rocket, and a quieter crack. */
const next = (k, late, o = {}) => shell(k, { t: k.t + k.lift + late, lift: 0, bare: true, loud: 0.35, smoke: false, ...o });
/* Sparks with a start of their own; `each` gives [x, y, dx, dy, born, life, color, swirl]. */
const spray = (k, t, n, each, o = {}) => {
  const list = [];
  for (let i = 0; i < n; i++) { const s = each(i, n); if (s) list.push(s[0], s[1], s[2], s[3], s[4], s[5], s[6], k.rand(), s[7] || 0); }
  return { kind: "spray", t, x: k.x, y: k.y, r: k.r, c1: k.c1, wind: k.wind, list: Float32Array.from(list), ...o };
};
const opens = (k) => k.t + k.lift;
const some = (k, a, b) => a + (b - a) * k.rand();
const whole = (k, a, b) => Math.floor(some(k, a, b + 0.999));
/* A line drawing thrown open: it holds its form, so nothing is loose. */
const sign = (k, dots, o = {}) => [shell(k, { dots, loose: 0, holds: true, fall: 0.03, tail: 0.1, life: 1.9, glitter: 0.8, voices: ["bell"], ...o })];
/* Where the sparks of a burst are when it is `a` seconds old. */
const spots = (k, dots, r, a, fall) => dots.map(([x, y]) => [k.x + x * r * going(a) + (k.wind || 0) * a, k.y + y * r * going(a) + drop(a) * fall * k.u * 0.62]);

/* The catalog. `group` is its shelf in the book. `pitch` tunes its boom, and
   `voices` are the sounds it has beside the crack and the boom. */
const S = (id, name, group, look, make) => ({ id, name, group, look, make });
export const SHELLS = Object.freeze([
  /* ---- round ---- */
  S("peony", "Peony", "round", "A ball of color, and nothing behind the stars", (k) => [shell(k, { dots: [...ball(whole(k, 58, 74)), ...ball(14, 0.34, 1)], tail: 0.05, fall: 0.1, loose: 0.05, pitch: 1 })]),
  S("chrysanthemum", "Chrysanthemum", "round", "The same ball, each star with a long petal", (k) => [shell(k, { dots: ball(whole(k, 54, 66)), tail: 0.32, fall: 0.11, loose: 0.04, life: 1.7, pitch: 0.94 })]),
  S("dahlia", "Dahlia", "round", "A few large stars, far apart", (k) => [shell(k, { dots: [...round(10, (a) => [[Math.cos(a), Math.sin(a), 0], [Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0], [Math.cos(a + 0.05) * 0.93, Math.sin(a + 0.05) * 0.93, 1]]), ...round(6, (a) => [[Math.cos(a + 0.4) * 0.5, Math.sin(a + 0.4) * 0.5, 1]])], tail: 0.16, fall: 0.12, turn: k.rand() * TAU, pitch: 0.82 })]),
  S("eye", "Eye", "round", "A ball inside a ball", (k) => [shell(k, { dots: [...ball(56), ...ball(30, 0.42, 1)], tail: 0.18, loose: 0.03, pitch: 1.12 })]),
  S("harlequin", "Harlequin", "round", "One half of each color", (k) => { const a = k.rand() * TAU; return [shell(k, { dots: ball(72).map(([x, y]) => [x, y, x * Math.cos(a) + y * Math.sin(a) > 0 ? 1 : 0]), tail: 0.2, pitch: 1.06 })]; }),
  S("turncoat", "Turncoat", "round", "Changes color as it hangs", (k) => [shell(k, { dots: ball(68), tail: 0.2, c3: k.c3, turns: 0.4, life: 1.9, pitch: 0.9, voices: ["turn"] })]),
  S("lighthouse", "Lighthouse", "round", "Its light goes slowly round it", (k) => [shell(k, { dots: ball(84), tail: 0.16, sweep: some(k, 0.7, 1.1) * (k.rand() < 0.5 ? -1 : 1), life: 2.3, glitter: 0.9, pitch: 0.86, voices: ["hum"] })]),
  S("spider", "Spider", "round", "Fast, thin, straight legs", (k) => [shell(k, { dots: round(17, (a) => { const v = some(k, 0.86, 1.16); return [[Math.cos(a) * v, Math.sin(a) * v, 0]]; }), speed: 1.9, tail: 0.46, fall: 0.05, life: 1.15, pitch: 1.3 })]),
  S("anemone", "Anemone", "round", "A bright middle with long arms that wave", (k) => [shell(k, { dots: ball(40, 0.36, 1), tail: 0.05, pitch: 1.18 }), next(k, 0.02, { dots: round(18, (a) => [[Math.cos(a), Math.sin(a), 0]]), tail: 0.5, swirl: 0.09 * (k.rand() < 0.5 ? -1 : 1), loud: 0, glow: false })]),
  /* ---- rings ---- */
  S("hoop", "Hoop", "rings", "One ring, and it leans", (k) => [shell(k, { dots: hoop(34, 1, lean(k.rand)), tail: 0.06, fall: 0.06, loose: 0, pitch: 1.25 })]),
  S("two-hoops", "Two hoops", "rings", "Two rings, crossed", (k) => [shell(k, { dots: ((a) => [...hoop(34, 1, [Math.cos(a), Math.sin(a), 0.3, 0.954]), ...hoop(34, 1, [Math.cos(a + 1.5), Math.sin(a + 1.5), 0.3, 0.954], 1)])(k.rand() * TAU), tail: 0.05, fall: 0.05, loose: 0, pitch: 1.2 })]),
  S("saturn", "Saturn", "rings", "A ball with a ring round it", (k) => { const a = some(k, -0.5, 0.5); return [shell(k, { dots: [...ball(46, 0.52), ...round(40, (b) => { const x = Math.cos(b) * 1.15, y = Math.sin(b) * 0.3; return [[x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), 1]]; })], tail: 0.07, fall: 0.05, loose: 0.01, life: 1.8, pitch: 0.88 })]; }),
  S("ripple", "Ripple", "rings", "Rings that open one after another", (k) => [0, 0.17, 0.34].map((late, i) => (i ? next(k, late, { dots: hoop(26 - i * 6, 1 - i * 0.28, [1, 0, 1, 0], i % 2), loose: 0, tail: 0.05, fall: 0.05, glow: false, loud: 0.3, pitch: 1.2 + i * 0.25 }) : shell(k, { dots: hoop(30, 1, [1, 0, 1, 0]), loose: 0, tail: 0.05, fall: 0.05, pitch: 1.2 })))),
  S("crown", "Crown", "rings", "A ring whose stars bend over and fall", (k) => [shell(k, { dots: round(22, (a) => [[Math.cos(a), Math.sin(a) * 0.42 - 0.34, 0], [Math.cos(a) * 0.9, Math.sin(a) * 0.38 - 0.3, 1]]), tail: 0.42, fall: 0.3, life: 2.1, pitch: 0.8 })]),
  /* ---- falling ---- */
  S("willow", "Willow", "falling", "Long gold threads that bend to the ground", (k) => [shell(k, { shape: "willow", c1: C.GOLD, c2: C.WHITE, r: k.r * 1.15, pitch: 0.72, voices: ["sizzle"] })]),
  S("silver-willow", "Silver willow", "falling", "The same tree by moonlight, and slower", (k) => [shell(k, { dots: ball(80, 0.95), c1: C.SILVER, c2: C.BLUE, r: k.r * 1.15, tail: 0.6, fall: 0.27, life: 2.9, loose: 0.12, glitter: 0.7, pitch: 0.68, voices: ["sizzle"] })]),
  S("brocade", "Brocade", "falling", "A heavy cloth of gold", (k) => [shell(k, { dots: ball(104, 1), rich: 30, c1: C.AMBER, c2: C.GOLD, r: k.r * 1.2, tail: 0.44, fall: 0.2, life: 2.6, loose: 0.1, glitter: 0.35, loud: 0.8, pitch: 0.62, voices: ["sizzle"] })]),
  S("golden-rain", "Golden rain", "falling", "A small burst that rains for a long while", (k) => { const at = opens(k); return [shell(k, { dots: ball(26, 0.4), c1: C.GOLD, tail: 0.1, life: 0.8, pitch: 0.95 }), spray(k, at, 90, () => { const a = k.rand() * TAU, v = Math.sqrt(k.rand()) * k.r; return [k.x, k.y, Math.cos(a) * v, Math.sin(a) * v * 0.5, k.rand() * 0.5, some(k, 1.4, 2.5), k.rand() < 0.2 ? C.WHITE : C.GOLD]; }, { fall: 0.32, tail: 0.3 })]; }),
  S("horsetail", "Horsetail", "falling", "Rises a little, then pours", (k) => [shell(k, { dots: Array.from({ length: 58 }, () => [some(k, -0.42, 0.42), some(k, -0.72, -0.2), k.rand() < 0.3 ? 1 : 0]), tail: 0.55, fall: 0.42, life: 2, loose: 0, pitch: 0.78, voices: ["sizzle"] })]),
  S("umbrella", "Umbrella", "falling", "An open top with a fringe that drops", (k) => [shell(k, { dots: [...round(26, (a) => (Math.sin(a) < 0.15 ? [[Math.cos(a), Math.sin(a) * 0.62, 0], [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0]] : [])), ...Array.from({ length: 9 }, (_, i) => [-1 + i / 4, 0.12, 1])], tail: 0.34, fall: 0.2, life: 2, loose: 0.01, pitch: 1.02 })]),
  /* ---- trees ---- */
  S("palm", "Palm", "trees", "A few thick arms on a trunk of light", (k) => { const n = whole(k, 7, 9), at = opens(k); return [shell(k, { dots: ball(16, 0.2, 1), life: 0.8, tail: 0.05, pitch: 0.76 }), spray(k, at, n * 13, (i) => { const arm = i % n, q = Math.floor(i / n), a = (arm / n) * TAU + 0.2, v = k.r * (1 - q * 0.012); return [k.x + (k.rand() - 0.5) * 3, k.y, Math.cos(a) * v, Math.sin(a) * v * 0.8 - k.r * 0.25, q * 0.03, 1.7 - q * 0.05, q < 2 ? k.c2 : k.c1]; }, { fall: 0.26, tail: 0.24 }), spray(k, k.t + k.lift * 0.35, 26, (i) => { const p = i / 26; return [k.from + (k.x - k.from) * (0.4 + p * 0.6) + (k.rand() - 0.5) * 5, k.h + (k.y - k.h) * (1 - (1 - (0.4 + p * 0.6)) ** 1.9), some(k, -8, 8), some(k, 4, 20), p * k.lift * 0.6, 1.1, C.GOLD]; }, { fall: 0.06, tail: 0.1 })]; }),
  S("grove", "Grove", "trees", "Three small palms from one shell", (k) => { const at = opens(k); return [shell(k, { dots: ball(14, 0.3), life: 0.6, tail: 0.1, pitch: 0.9 }), ...[-1, 0, 1].map((s, j) => spray(k, at + 0.18 + j * 0.1, 40, (i) => { const n = 6, a = ((i % n) / n) * TAU + j, q = Math.floor(i / n), v = k.r * 0.46; return [k.x + s * k.r * 0.72, k.y + Math.abs(s) * k.r * 0.2, Math.cos(a) * v, Math.sin(a) * v * 0.8 - v * 0.25, q * 0.03, 1.3, [k.c1, C.GOLD, k.c2][j]]; }, { fall: 0.24, tail: 0.2, voices: ["pop"], loud: 0.3 }))]; }),
  S("fern", "Fern", "trees", "Fronds that uncurl", (k) => [spray(k, opens(k), 126, (i) => { const n = 7, arm = i % n, q = Math.floor(i / n), a = -Math.PI * (0.08 + 0.84 * (arm / (n - 1))), v = k.r * (1.05 - q * 0.02), side = q % 3 - 1; return [k.x, k.y + k.r * 0.2, Math.cos(a + side * 0.16) * v * (side ? 0.8 : 1), Math.sin(a + side * 0.16) * v * (side ? 0.8 : 1), q * 0.035, 1.7, side ? C.GREEN : C.GOLD, side * 0.6]; }, { fall: 0.16, tail: 0.18 }), shell(k, { dots: ball(8, 0.14), life: 0.6, pitch: 1.1 })]),
  /* ---- turning ---- */
  S("pinwheel", "Pinwheel", "turning", "Arms that wind round as they open", (k) => [shell(k, { dots: round(6, (a, i) => Array.from({ length: 9 }, (_, q) => { const r = (q + 1) / 9; return [Math.cos(a + r * 0.9) * r, Math.sin(a + r * 0.9) * r, i % 2]; })), swirl: 0.34 * (k.rand() < 0.5 ? -1 : 1), tail: 0.14, fall: 0.05, loose: 0, life: 1.8, pitch: 1.15, voices: ["whirr"] })]),
  S("whirlpool", "Whirlpool", "turning", "A whole ball that turns", (k) => [shell(k, { dots: ball(76), swirl: 0.5 * (k.rand() < 0.5 ? -1 : 1), tail: 0.4, fall: 0.06, life: 1.8, pitch: 0.92, voices: ["whirr"] })]),
  S("swarm", "Swarm", "turning", "Stars that lose their way", (k) => [shell(k, { dots: ball(12, 0.3), life: 0.5, pitch: 1.35 }), spray(k, opens(k), 46, () => { const a = k.rand() * TAU, v = k.r * some(k, 0.4, 1.05); return [k.x, k.y, Math.cos(a) * v, Math.sin(a) * v, k.rand() * 0.2, some(k, 1.1, 1.9), k.rand() < 0.4 ? k.c2 : k.c1, some(k, 1.2, 2.6) * (k.rand() < 0.5 ? -1 : 1)]; }, { fall: 0.1, tail: 0.2, voices: ["bees"], loud: 0.4 })]),
  S("whistlers", "Whistlers", "turning", "Six that climb and scream", (k) => [shell(k, { dots: ball(10, 0.2), life: 0.5, loud: 0.3, pitch: 1.4 }), spray(k, opens(k), 6 * 24, (i) => { const n = 6, a = -Math.PI * (0.1 + 0.8 * ((i % n) / (n - 1))), q = Math.floor(i / n); return [k.x, k.y, Math.cos(a) * k.r * 1.25, Math.sin(a) * k.r * 1.25, q * 0.018, 1.25 - q * 0.02, i % n % 2 ? C.SILVER : k.c1, 1.5 * (i % 2 ? 1 : -1)]; }, { fall: 0.06, tail: 0.06, voices: ["whistle"], loud: 0.5 })]),
  /* ---- breaking ---- */
  S("crossette", "Crossette", "breaking", "Each star flies out, then splits in four", (k) => { const n = whole(k, 9, 12), dots = round(n, (a, i) => [[Math.cos(a) * (i % 2 ? 0.95 : 0.6), Math.sin(a) * (i % 2 ? 0.95 : 0.6), 0]]), cut = 0.62, at = spots(k, dots, k.r, cut, 0.06); return [shell(k, { dots, loose: 0, tail: 0.34, fall: 0.06, life: cut, glitter: 1, pitch: 1.1 }), spray(k, opens(k) + cut, n * 8, (i) => { const [x, y] = at[i % n], a = (Math.floor(i / n) % 4) * (TAU / 4) + 0.78, v = k.r * (i >= n * 4 ? 0.2 : 0.34); return [x, y, Math.cos(a) * v, Math.sin(a) * v, 0, 0.85, k.c2]; }, { fall: 0.1, tail: 0.16, voices: ["snap"], loud: 0.6 })]; }),
  S("two-breaks", "Two breaks", "breaking", "A second burst through the first", (k) => [shell(k, { dots: ball(56), tail: 0.2, pitch: 0.95 }), next(k, 0.42, { dots: ball(40, 0.62, 1), tail: 0.12, loud: 0.5, pitch: 1.2 })]),
  S("three-breaks", "Three breaks", "breaking", "Three, each higher than the last", (k) => [0, 1, 2].map((i) => { const o = { dots: ball(44 - i * 6), tail: 0.16, y: k.y + (1 - i) * k.r * 0.62, r: k.r * (0.78 - i * 0.12), c1: [k.c1, k.c2, k.c3][i], pitch: 0.9 + i * 0.2 }; return i ? next(k, i * 0.4, { ...o, loud: 0.45 }) : shell(k, { ...o, lift: k.lift }); })),
  S("blossoms", "A hundred blossoms", "breaking", "One burst, then small ones all over it", (k) => { const at = opens(k), n = 15, from = Array.from({ length: n }, (_, i) => { const a = i * 2.4, v = Math.sqrt((i + 0.6) / n) * k.r * 1.05; return [k.x + Math.cos(a) * v, k.y + Math.sin(a) * v * 0.85 + k.r * 0.06, 0.42 + k.rand() * 0.75, [k.c1, k.c2, k.c3, C.WHITE][i % 4]]; }); return [shell(k, { dots: ball(34, 0.9), tail: 0.24, life: 0.8, pitch: 0.84 }), spray(k, at, n * 13, (i) => { const [x, y, b, c] = from[i % n], a = Math.floor(i / n) * (TAU / 13), v = k.r * 0.2; return [x, y, Math.cos(a) * v, Math.sin(a) * v, b, 0.75, c]; }, { fall: 0.08, tail: 0.1, pops: from.map((f) => f[2]), voices: ["pops"], loud: 0.5 })]; }),
  S("shells", "Shell of shells", "breaking", "Its stars are peonies themselves", (k) => { const n = 7, dots = round(n, (a) => [[Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0]]), cut = 0.5, at = spots(k, dots, k.r, cut, 0.05); return [shell(k, { dots, loose: 0, tail: 0.3, fall: 0.05, life: cut, glitter: 1, pitch: 0.88 }), spray(k, opens(k) + cut, n * 22, (i) => { const [x, y] = at[i % n], j = Math.floor(i / n), z = 1 - (2 * j + 1) / 22, q = Math.sqrt(1 - z * z), a = j * 2.4, v = k.r * 0.4; return [x, y, Math.cos(a) * q * v, Math.sin(a) * q * v, (i % n) * 0.05, 1.1, i % n % 2 ? k.c1 : k.c2]; }, { fall: 0.1, tail: 0.14, pops: Array.from({ length: n }, (_, i) => i * 0.05), voices: ["pops"], loud: 0.7 })]; }),
  /* ---- sparkling ---- */
  S("glitter", "Glitter", "sparkling", "Each star comes and goes at its own time", (k) => [shell(k, { dots: ball(96, 1), tail: 0.03, fall: 0.12, glitter: 0.08, life: 2.4, loose: 0.12, c2: C.WHITE, pitch: 1.05, voices: ["sizzle"] })]),
  S("popcorn", "Popcorn", "sparkling", "Dark for a breath, then it crackles", (k) => [shell(k, { dots: ball(60), tail: 0.1, crackle: true, life: 1.7, pitch: 0.98 })]),
  S("embers", "Embers", "sparkling", "Red coals that snap as they fall", (k) => [shell(k, { dots: ball(70, 0.9), c1: C.RED, c2: C.ORANGE, tail: 0.04, fall: 0.24, crackle: true, life: 2.2, loose: 0.14, glitter: 0.3, pitch: 0.7 })]),
  S("stardust", "Stardust", "sparkling", "Fine silver, very wide and very quiet", (k) => [shell(k, { dots: ball(120, 1.2), c1: C.SILVER, c2: C.WHITE, tail: 0.02, fall: 0.05, glitter: 0.12, life: 2.6, loose: 0.2, loud: 0.25, pitch: 1.5, voices: ["shimmer"] })]),
  /* ---- pictures ---- */
  S("star", "Star", "pictures", "Five points", (k) => sign(k, line([...round(10, (a, i) => [[Math.cos(a - TAU / 4) * (i % 2 ? 0.43 : 1.05), Math.sin(a - TAU / 4) * (i % 2 ? 0.43 : 1.05)]]), [0, -1.05]], 0.15), { pitch: 1.26 })),
  S("heart", "Heart", "pictures", "A heart", (k) => sign(k, line(curve(60, (p) => { const a = p * TAU; return [(16 * Math.sin(a) ** 3) / 17, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17]; }), 0.14), { c1: k.c1 === C.GREEN ? C.ROSE : k.c1, pitch: 0.96 })),
  S("moon", "Moon", "pictures", "A new moon", (k) => sign(k, line([...arc(0, 0, 0.98, 0.98, 0.14, 0.86, 30), ...arc(0.38, 0, 0.76, 0.8, 0.82, 0.18, 24)], 0.14), { c1: C.WHITE, pitch: 0.84 })),
  S("flower", "Flower", "pictures", "Five petals and a middle", (k) => sign(k, [...line(round(60, (a) => { const r = 0.36 + 0.66 * Math.abs(Math.cos(a * 2.5)); return [[Math.cos(a - TAU / 4) * r, Math.sin(a - TAU / 4) * r]]; }), 0.15), ...ball(9, 0.16, 1)], { pitch: 1.14 })),
  S("butterfly", "Butterfly", "pictures", "Four wings, and it leans", (k) => { const a = some(k, -0.35, 0.35); return sign(k, [...line(arc(0.5, -0.36, 0.44, 0.44, 0.4, 1.36, 22), 0.15), ...line(arc(-0.5, -0.36, 0.44, 0.44, 0.1, -0.86, 22), 0.15), ...line(arc(0.38, 0.42, 0.3, 0.36, 0.6, 1.5, 18), 0.15, 1), ...line(arc(-0.38, 0.42, 0.3, 0.36, 0.9, 0, 18), 0.15, 1), ...line([[0, -0.4], [0, 0.6]], 0.14, 1), ...line([[0, -0.4], [0.18, -0.85]], 0.16, 1), ...line([[0, -0.4], [-0.18, -0.85]], 0.16, 1)].map(([x, y, s]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), s]), { pitch: 1.4 }); }),
  S("banana", "Banana", "pictures", "The gorilla asked for one", (k) => sign(k, [...line([...arc(0.1, -0.75, 1.15, 1.35, 0.42, 0.12, 22), [0.98, 0.02], ...arc(0.18, -0.8, 0.86, 0.95, 0.12, 0.42, 20), [-0.95, -0.12]], 0.13), ...line([[0.98, 0.02], [1.06, -0.2]], 0.1, 1)], { c1: C.GOLD, c2: C.GREEN, pitch: 1.02 })),
  S("keycap", "Keycap", "pictures", "A key, with the letter you pressed last", (k) => sign(k, [...line([[-0.82, -1], [0.82, -1], [1, -0.82], [1, 0.82], [0.82, 1], [-0.82, 1], [-1, 0.82], [-1, -0.82], [-0.82, -1]], 0.17), ...letterDots(k.letter, 0.56, 0.13, 1)], { life: 2.2, pitch: 1.2 })),
  S("letter", "Letter", "pictures", "The letter alone, as tall as the burst", (k) => sign(k, letterDots(k.letter, 1.05, 0.14), { life: 2.2, pitch: 1.32 })),
  /* ---- the places' own ---- */
  S("clock", "Town clock", "town", "Strikes the hour as it opens", (k) => { const h = Math.floor(k.rand() * 12), a = (h / 12) * TAU - TAU / 4; return sign(k, [...round(12, (b) => [[Math.cos(b), Math.sin(b), 1], [Math.cos(b) * 0.88, Math.sin(b) * 0.88, 1]]), ...hoop(44, 1.06, [1, 0, 1, 0]), ...line([[0, 0], [Math.cos(a) * 0.5, Math.sin(a) * 0.5]], 0.1), ...line([[0, 0], [0, -0.76]], 0.1)], { life: 2.3, pitch: 0.78, voices: ["chime"] }); }),
  S("lantern", "Lantern", "town", "A paper lamp that drifts up", (k) => sign(k, [...line([...arc(0, 0, 0.72, 0.9, 0, 1, 40)], 0.15), ...[-0.3, 0.3].flatMap((x) => line(arc(0, 0, x, 0.86, 0.3, 0.7, 12), 0.18, 1)), ...line([[-0.26, 0.96], [0.26, 0.96]], 0.13, 1), ...line([[-0.26, -0.96], [0.26, -0.96]], 0.13, 1)], { c1: C.ORANGE, c2: C.GOLD, fall: -0.05, life: 2.5, pitch: 0.9 })),
  S("bell", "Bell", "town", "Rings twice", (k) => sign(k, [...line([[-0.9, 0.62], [-0.66, 0.36], [-0.56, -0.15], [-0.4, -0.55], [0, -0.8], [0.4, -0.55], [0.56, -0.15], [0.66, 0.36], [0.9, 0.62], [-0.9, 0.62]], 0.14), ...ball(6, 0.13).map(([x, y]) => [x, y + 0.84, 1]), [0, -0.98, 1]], { c1: C.GOLD, c2: C.WHITE, pitch: 1, voices: ["chime"] })),
  S("sailboat", "Sailboat", "harbor", "Two sails and a hull", (k) => sign(k, [...line([[0.06, -1], [0.06, 0.3], [0.86, 0.3], [0.06, -1]], 0.15), ...line([[-0.1, -0.7], [-0.1, 0.3], [-0.7, 0.3], [-0.1, -0.7]], 0.15), ...line([[-0.95, 0.46], [0.98, 0.46], [0.66, 0.84], [-0.62, 0.84], [-0.95, 0.46]], 0.14, 1)], { c1: C.WHITE, c2: k.c1, pitch: 0.86 })),
  S("anchor", "Anchor", "harbor", "Drops as it fades", (k) => sign(k, [...line(arc(0, -0.82, 0.18, 0.18, 0, 1, 12), 0.13), ...line([[0, -0.62], [0, 0.88]], 0.14), ...line([[-0.42, -0.4], [0.42, -0.4]], 0.14), ...line(arc(0, 0.18, 0.78, 0.72, 0.02, 0.48, 20), 0.14), ...line([[-0.92, 0.42], [-0.77, 0.16], [-0.56, 0.36]], 0.13, 1), ...line([[0.92, 0.42], [0.77, 0.16], [0.56, 0.36]], 0.13, 1)], { c1: C.TEAL, c2: C.WHITE, fall: 0.12, pitch: 0.66 })),
  S("fish", "Fish", "harbor", "A shoal that swims off", (k) => [shell(k, { dots: ball(8, 0.2), life: 0.45, loud: 0.35, pitch: 1.3 }), spray(k, opens(k), 7 * 15, (i) => { const n = 7, a = ((i % n) / n) * TAU + 0.3, ca = Math.cos(a), sa = Math.sin(a), b = Math.floor(i / n), z = k.r * 0.2, [fx, fy] = b < 11 ? [Math.cos((b / 11) * TAU) * 1.1, Math.sin((b / 11) * TAU) * 0.5] : [[-1.7, -0.55], [-1.7, 0.55], [-1.4, 0], [0.6, -0.1]][b - 11]; return [k.x, k.y, ca * k.r * 1.05 + (fx * ca - fy * sa) * z, sa * k.r * 0.85 + (fx * sa + fy * ca) * z, 0, 2, b === 14 ? C.WHITE : i % n % 2 ? C.TEAL : k.c1, 0.24]; }, { fall: 0.03, tail: 0.05, voices: ["bees"], loud: 0.25 })]),
  S("big-wheel", "Big wheel", "fair", "Spokes, cars, and it turns", (k) => sign(k, [...hoop(40, 1, [1, 0, 1, 0]), ...round(8, (a) => [...[0.25, 0.42, 0.59, 0.76].map((r) => [Math.cos(a) * r, Math.sin(a) * r, 0]), [Math.cos(a) * 1.16, Math.sin(a) * 1.16, 1], [Math.cos(a + 0.05) * 1.16, Math.sin(a + 0.05) * 1.16, 1]])], { swirl: 0.13, life: 2.6, pitch: 0.92, voices: ["whirr"] })),
  S("balloon", "Balloon", "fair", "Lets go and rises", (k) => sign(k, [...line(arc(0, -0.25, 0.68, 0.78, 0, 1, 34), 0.15), ...line([[0, 0.54], [0.1, 0.72], [-0.08, 0.9], [0.06, 1.1]], 0.13, 1), [-0.22, -0.6, 1], [-0.32, -0.45, 1]], { c1: k.c1, c2: C.WHITE, fall: -0.09, life: 2.4, pitch: 1.24 })),
  S("candy", "Candy", "fair", "A twist in paper", (k) => { const a = some(k, -0.5, 0.5); return sign(k, [...line(arc(0, 0, 0.5, 0.5, 0, 1, 26), 0.14), ...line(curve(16, (p) => [Math.cos(p * 7) * p * 0.4, Math.sin(p * 7) * p * 0.4]), 0.13, 1), ...line([[0.5, 0], [1.02, -0.32], [0.94, 0], [1.02, 0.32], [0.5, 0]], 0.13), ...line([[-0.5, 0], [-1.02, -0.32], [-0.94, 0], [-1.02, 0.32], [-0.5, 0]], 0.13)].map(([x, y, s]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), s]), { c1: C.ROSE, c2: C.WHITE, pitch: 1.36 }); }),
  S("comet-moon", "Comet and moon", "endless", "One passes the other", (k) => [...sign(k, line([...arc(0, 0, 0.5, 0.5, 0.14, 0.86, 22), ...arc(0.2, 0, 0.38, 0.4, 0.82, 0.18, 18)], 0.11), { c1: C.WHITE, life: 2.4, pitch: 0.7, voices: ["shimmer"] }), spray(k, opens(k) + 0.25, 60, (i) => { const p = i / 60; return [k.x - k.r * 1.25 + p * k.r * 2.5, k.y + k.r * 0.5 - Math.sin(p * 2.2) * k.r * 1.05, some(k, -14, -2), some(k, -6, 10), p * 0.9, 0.9, i % 5 ? C.BLUE : C.WHITE]; }, { fall: 0.05, tail: 0.08 })]),
  S("milky-way", "Milky way", "endless", "Two slow arms of dust", (k) => [shell(k, { dots: round(2, (a) => Array.from({ length: 70 }, (_, i) => { const p = (i + 1) / 70, b = a + p * 3.4; return [Math.cos(b) * p * 1.25 + some(k, -0.09, 0.09), Math.sin(b) * p * 0.62 + some(k, -0.07, 0.07), k.rand() < 0.3 ? 1 : 0]; })), c1: C.VIOLET, c2: C.WHITE, loose: 0, tail: 0.02, fall: 0.015, swirl: 0.12, glitter: 0.25, life: 3.2, loud: 0.4, pitch: 0.6, voices: ["shimmer"] })]),
  /* ---- from the ground ---- */
  S("comet", "Comet", "ground", "One bright head with a long tail", (k) => { const up = k.lift * 1.5, at = (p) => [k.from + (k.x - k.from) * p, k.h + (k.y - k.r * 0.4 - k.h) * (1 - (1 - p) ** 1.9)]; return [spray(k, k.t, 190, (i) => { const p = i / 190, [x, y] = at(p); return [x + some(k, -3, 3), y, some(k, -16, 16), some(k, 6, 46), p * up, 0.5 + p * 0.9, i % 3 ? k.c1 : C.GOLD]; }, { fall: 0.12, tail: 0.12, voices: ["rush"], loud: 0.45 }), spray(k, k.t + up, 16, (i) => { const [x, y] = at(1), a = (i / 16) * TAU; return [x, y, Math.cos(a) * k.r * 0.24, Math.sin(a) * k.r * 0.24, 0, 0.7, C.WHITE]; }, { fall: 0.1, voices: ["pop"], loud: 0.5 })]; }),
  S("candles", "Roman candles", "ground", "Stars thrown one after another", (k) => [spray(k, k.t, 9 * 9, (i) => { const n = 9, s = i % n, q = Math.floor(i / n), a = -TAU / 4 + (s / (n - 1) - 0.5) * 0.9, v = k.h * 0.72 * (1 - q * 0.012); return [k.x + (k.rand() - 0.5) * 2, k.h, Math.cos(a) * v, Math.sin(a) * v, s * 0.17 + q * 0.012, 1.25, q < 2 ? C.WHITE : [k.c1, k.c2, k.c3][s % 3]]; }, { fall: 0.42, tail: 0.05, pops: Array.from({ length: 9 }, (_, i) => i * 0.17), voices: ["thumps"], loud: 0.5 })]),
  S("mine", "Mine", "ground", "A fan of sparks, all at once", (k) => [{ kind: "mine", t: k.t, x: k.x, r: k.u * 0.62, c1: k.c1, c2: k.c2, voices: ["thump"], loud: 0.7 }, spray(k, k.t, 60, () => { const a = -TAU / 4 + some(k, -0.4, 0.4), v = k.h * some(k, 0.3, 0.7); return [k.x, k.h, Math.cos(a) * v, Math.sin(a) * v, 0, some(k, 0.8, 1.5), k.rand() < 0.4 ? k.c2 : k.c1]; }, { fall: 0.4, tail: 0.12 })]),
  S("fountain", "Fountain", "ground", "Pours upward for two seconds", (k) => [spray(k, k.t, 240, (i) => { const p = i / 240, a = -TAU / 4 + (k.rand() + k.rand() - 1) * 0.3, v = k.h * (0.62 + 0.4 * Math.sin(p * Math.PI)) * some(k, 0.7, 1.1); return [k.x, k.h - 4, Math.cos(a) * v, Math.sin(a) * v, p * 2.1, some(k, 0.9, 1.5), k.rand() < 0.25 ? k.c1 : k.rand() < 0.3 ? C.WHITE : C.GOLD]; }, { fall: 0.62, tail: 0.1, lasts: 2.6, voices: ["roar"], loud: 0.4 })]),
  S("wheel", "Fire wheel", "ground", "Spins on a post and throws its sparks", (k) => { const y = k.h * 0.72, rr = k.u * 0.07; return [spray(k, k.t, 300, (i) => { const p = i / 300, a = p * TAU * 5 + (i % 4) * (TAU / 4), v = k.u * some(k, 0.16, 0.3); return [k.x + Math.cos(a) * rr, y + Math.sin(a) * rr, Math.cos(a + 1.35) * v, Math.sin(a + 1.35) * v, p * 2.2, some(k, 0.35, 0.65), i % 4 === 0 ? k.c1 : i % 9 ? C.GOLD : C.WHITE]; }, { fall: 0.24, tail: 0.1, lasts: 2.3, voices: ["whirr", "roar"], loud: 0.35 })]; }),
  S("waterfall", "Waterfall", "ground", "A curtain of silver let down across the sky", (k) => { const wide = Math.min(k.w * 0.8, k.u * 1.5), y = k.h * 0.3; return [spray(k, k.t, 420, (i) => [k.w / 2 + (k.rand() - 0.5) * wide, y + some(k, -3, 3), some(k, -6, 6), some(k, 6, 40), k.rand() * 2.4, some(k, 1.0, 1.9), k.rand() < 0.2 ? C.WHITE : k.rand() < 0.2 ? k.c1 : C.SILVER], { fall: 0.44, tail: 0.16, lasts: 3.2, voices: ["roar"], loud: 0.45 })]; }),
]);
export const SHELL = Object.freeze(Object.fromEntries(SHELLS.map((s) => [s.id, s])));

export const GROUPS = Object.freeze([["round", "Round"], ["rings", "Rings"], ["falling", "Falling"], ["trees", "Trees"], ["turning", "Turning"], ["breaking", "Breaking"], ["sparkling", "Sparkling"], ["pictures", "Pictures"], ["town", "Town square's own"], ["harbor", "Harbor's own"], ["fair", "Hill fair's own"], ["endless", "Endless's own"], ["ground", "From the ground"]]);

/* Color sets that sit well together: first, second, and the one it turns to. */
export const SETS = Object.freeze([
  [0, 4, 1], [1, 0, 4], [2, 0, 3], [3, 4, 5], [5, 8, 3], [6, 0, 1], [7, 4, 3], [8, 4, 5], [9, 3, 7], [10, 1, 4], [3, 1, 4], [2, 5, 0],
  [1, 3, 5], [0, 5, 8], [7, 6, 0], [8, 7, 4], [4, 2, 7], [6, 3, 9], [5, 2, 7], [1, 7, 0], [3, 8, 0], [2, 1, 4], [9, 8, 5], [0, 7, 2],
]);

/* One shell, thrown: its events, each as chance has it. `o` fixes what the
   caller has decided. */
export function throwShell(id, { t = 0, x, y, w, h, u, rand, colors = SETS[Math.floor(rand() * SETS.length)], size = 1, letter = "g", wind = 0, lift = 0, from = null }) {
  const up = lift || 0.62 + rand() * 0.22, [c1, c2, c3] = colors;
  const k = { t, lift: up, x, y, w, h, u, rand, c1, c2, c3, letter, wind, from: from ?? x + (rand() - 0.5) * u * 0.24, r: u * 0.27 * size * (0.9 + rand() * 0.22) };
  return (SHELL[id] || SHELL.peony).make(k).map((e) => ({ ...e, shell: id }));
}

/* The lights: a burst may light the air only when none has for GLOW_GAP
   seconds, whatever asked for it. `last` is the time of the one before. */
export const GLOW_GAP = 0.36;
export function lights(events, last = -9) {
  const at = (e) => e.t + (e.lift || 0);
  for (const e of [...events].filter((v) => v.glow).sort((a, b) => at(a) - at(b))) {
    if (at(e) - last >= GLOW_GAP) last = at(e); else e.glow = false;
  }
  return last;
}

/* ── which shell a word sends up ──
   So a player learns to compose. Length sets the shelf, from a comet for a
   word of one or two letters to a shell of shells for ten and more. Then:

     fast    a word typed well over the pace sends one that turns
     chain   the sixth clean word in a row, when every fuse is lit, sends
             the place's own; every other third one a picture
     capital the first word of a sentence sends its letter
     rare    a word with j, q, x or z in it sends that key
     period  the end of a sentence is answered from the ground, by how many
             of its words were clean

   Among the shells a word may send, one the player has not seen comes
   first, so the book fills by playing. */
const BY_LENGTH = [
  ["comet", "hoop", "spider"], ["peony", "hoop", "dahlia"], ["chrysanthemum", "crown", "two-hoops", "eye"], ["harlequin", "palm", "ripple", "popcorn"],
  ["turncoat", "umbrella", "saturn", "crossette"], ["willow", "glitter", "two-breaks", "anemone"], ["silver-willow", "horsetail", "three-breaks", "grove"],
  ["golden-rain", "brocade", "lighthouse", "fern"], ["blossoms", "shells", "embers", "stardust"],
];
const TURNING = ["pinwheel", "whirlpool", "swarm", "whistlers"], PICTURES = ["star", "heart", "moon", "flower", "butterfly", "banana"];
export const OWN = Object.freeze({ square: ["clock", "lantern", "bell"], harbor: ["sailboat", "anchor", "fish"], fair: ["big-wheel", "balloon", "candy"], endless: ["comet-moon", "milky-way"] });
const GROUND = ["mine", "candles", "fountain", "wheel", "waterfall"];
export function shellFor(word, { fast = false, chain = 0, first = false, place = "square", seen = new Set(), rand }) {
  const pick = (ids) => { const fresh = ids.filter((i) => !seen.has(i)), from = fresh.length ? fresh : ids; return from[Math.floor(rand() * from.length)]; };
  const plain = String(word).toLowerCase().replace(/[^a-z]/g, "");
  if (chain && chain % 6 === 0) return { id: pick(OWN[place] || OWN.square), why: "six clean words in a row" };
  if (chain && chain % 6 === 3) return { id: pick(PICTURES), why: "three clean words in a row" };
  const rare = /[jqxz]/.exec(plain);
  if (rare) return { id: "keycap", letter: rare[0], why: `a word with ${rare[0].toUpperCase()} in it` };
  if (first && plain) return { id: "letter", letter: plain[0], why: "the first word of a sentence" };
  if (fast) return { id: pick(TURNING), why: "a fast word" };
  return { id: pick(BY_LENGTH[Math.max(0, Math.min(8, plain.length - 2))]), why: plain.length > 9 ? "ten letters or more" : plain.length < 3 ? "one or two letters" : `${plain.length} letters` };
}
export const groundFor = (share) => GROUND[Math.max(0, Math.min(4, Math.floor(share * 4.99)))];

/* ── the finale ──
   Made from the show that was typed, so no two are alike. `typed` is what
   went up, in order: [{ id, word, colors }].

     1  the ground opens, from the edges in
     2  the show again in small, faster and faster, left and right by turns
     3  the longest clean word, written across the sky a letter at a time
     4  everything: the ground, three great willows of gold, one over all
     5  stardust, and quiet

   Gives back the events and how long it lasts. */
export function finale(typed, { w, h, u, rand, t = 0 }) {
  const out = [], word = typed.map((v) => String(v.word || "").replace(/[^A-Za-z]/g, "")).filter((v) => v.length <= 9).sort((a, b) => b.length - a.length)[0] || "";
  const send = (id, at, x, y, o = {}) => out.push(...throwShell(id, { t: Math.max(0, at), x: x * w, y: y * h, w, h, u, rand, ...o }));
  let at = t;
  for (const [i, x] of [0.08, 0.92, 0.24, 0.76].entries()) send("mine", at + i * 0.16, x, 1, { colors: SETS[(i * 5) % SETS.length] });
  at += 0.5;
  const again = typed.filter((v) => SHELL[v.id] && SHELL[v.id].group !== "ground").slice(-12);
  for (const [i, v] of again.entries()) {
    const side = i % 2 ? 1 : -1;
    send(v.id, at, 0.5 + side * (0.16 + 0.24 * rand()), 0.2 + 0.26 * rand(), { colors: v.colors, size: 0.72, letter: v.letter || "g", lift: 0.6 });
    at += Math.max(0.17, 0.46 - i * 0.03);
  }
  at += 0.9;
  if (word) {
    const n = word.length, wide = Math.min(0.86, (n * u * 0.17) / w), each = (wide * w) / n;
    [...word].forEach((ch, i) => { out.push({ kind: "shell", t: at + i * 0.13, lift: 0.5, from: w * (0.5 - wide / 2) + each * (i + 0.5), x: w * (0.5 - wide / 2) + each * (i + 0.5), y: h * 0.3, r: each * 0.5, dots: letterDots(ch, 1.05, 0.15), loose: 0, holds: true, fall: 0.012, tail: 0.08, hang: 1.35, life: 2.6 - i * 0.1, glitter: 0.88, c1: C.GOLD, c2: C.WHITE, loud: 0.3, glow: i === 0, pitch: 1.1 + i * 0.06, voices: ["bell"], shell: "letter" }); });
    at += 1.9 + n * 0.13;
  }
  for (const [i, x] of [0.06, 0.94, 0.2, 0.8, 0.35, 0.65].entries()) send(i % 3 === 2 ? "candles" : "mine", at + i * 0.09, x, 1, { colors: SETS[(i * 7 + 3) % SETS.length] });
  send("silver-willow", at + 0.2, 0.24, 0.32, { size: 1.25, lift: 0.7 }); send("silver-willow", at + 0.36, 0.76, 0.32, { size: 1.25, lift: 0.7 });
  for (let i = 0; i < 7; i++) send(["chrysanthemum", "eye", "two-hoops", "peony"][i % 4], at + 0.7 + i * 0.16, 0.12 + 0.76 * rand(), 0.14 + 0.3 * rand(), { size: 0.7, lift: 0.55 });
  send("brocade", at + 1.35, 0.5, 0.3, { size: 1.9, lift: 0.85 });
  send("popcorn", at + 2.0, 0.5, 0.32, { size: 1.5, lift: 0.7, colors: [C.GOLD, C.WHITE, C.WHITE] });
  send("stardust", at + 3.6, 0.5, 0.3, { size: 1.6, lift: 0.8 });
  lights(out);
  return { events: out, lasts: at - t + 7.2, word };
}
