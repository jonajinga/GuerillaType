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
/* Thick with stars: half as many again as a recipe asks for. */
const ball = (few, size = 1, second = 0, n = Math.round(few * 1.5)) => Array.from({ length: n }, (_, i) => { const z = 1 - (2 * i + 1) / n, r = Math.sqrt(1 - z * z), a = i * 2.39996; return [Math.cos(a) * r * size, Math.sin(a) * r * size, second]; });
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

/* Our own constellations, by hand: the brightest stars where the eye should
   go first. */
/* The figures of the true sky wait for a star catalog whose own terms allow
   any use; until then there are ours alone. */
const FIGURES = [];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const OURS = [
  { id: "gorilla", name: "The Gorilla", stars: [[0, -1, 1.2], [-0.52, -0.84, 2.4], [0.52, -0.84, 2.4], [-0.8, -0.34, 2], [0.8, -0.34, 2], [-0.98, 0, 3], [0.98, 0, 3], [-0.7, 0.4, 2.6], [0.7, 0.4, 2.6], [-0.4, 0.84, 2.4], [0.4, 0.84, 2.4], [-0.44, -0.3, 2.8], [0, -0.16, 2.8], [0.44, -0.3, 2.8], [-0.25, -0.02, 0.6, 1], [0.25, -0.02, 0.6, 1], [-0.12, 0.32, 3.4], [0.12, 0.32, 3.4], [0, 0.6, 3]], links: [[0, 1], [1, 3], [3, 5], [5, 7], [7, 9], [9, 10], [10, 8], [8, 6], [6, 4], [4, 2], [2, 0], [11, 12], [12, 13], [16, 17], [16, 18], [17, 18]] },
  { id: "keycap", name: "The Key", stars: [[-0.7, -0.76, 1.4], [0.7, -0.76, 1.4], [0.94, 0.72, 1.8], [-0.94, 0.72, 1.8], [-0.52, -0.56, 3], [0.52, -0.56, 3], [0.6, 0.38, 3], [-0.6, 0.38, 3], [0.2, -0.3, 2.4], [-0.2, -0.24, 2.4], [-0.22, 0.16, 2.4], [0.2, 0.18, 2.4], [0.2, -0.04, 1, 1], [0, -0.04, 2.6]], links: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13]] },
  { id: "beret", name: "The Beret", stars: [[-0.96, 0.18, 1.8], [-0.7, -0.36, 2.2], [-0.1, -0.62, 1.6], [0.56, -0.5, 2.2], [0.98, -0.02, 1.4], [0.7, 0.3, 2.4], [0.1, 0.44, 2.6], [-0.5, 0.44, 2.4], [-0.02, -0.86, 2.8], [-0.46, 0.06, 0.8, 1]], links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [2, 8]] },
  { id: "typewriter", name: "The Typewriter", stars: [[-0.94, 0.72, 1.6], [0.94, 0.72, 1.6], [0.76, 0.06, 2], [-0.76, 0.06, 2], [-0.92, -0.18, 2.2], [0.92, -0.18, 2.2], [-0.52, -0.2, 2.6], [0.52, -0.2, 2.6], [-0.46, -0.92, 2], [0.46, -0.92, 2], [-0.5, 0.34, 3], [-0.17, 0.34, 1.2, 1], [0.17, 0.34, 3], [0.5, 0.34, 3], [-0.34, 0.56, 3], [0.34, 0.56, 3]], links: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [6, 8], [8, 9], [9, 7], [4, 3], [5, 2], [10, 11], [11, 12], [12, 13], [14, 15]] },
].map((f) => ({ ...f, ours: true }));
export const FIGURE = Object.freeze(Object.fromEntries([...FIGURES, ...OURS].map((f) => [f.id, f])));
/* The figures of a month's evening sky: those that stand highest that month
   or one to either side. */
/* The figures of our own, for a volley set off at its most. */
export const OUR_FIGURES = Object.freeze(OURS.map((f) => `sky-${f.id}`));
export const inMonth = (m) => FIGURES.filter((f) => Math.min((f.month - m + 12) % 12, (m - f.month + 12) % 12) <= 1);
/* A figure with as many stars as a word has letters, or null. */
export const figureOf = (n, rand) => { const all = [...FIGURES, ...OURS].filter((f) => f.stars.length === n); return all.length ? all[Math.floor(rand() * all.length)] : null; };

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
  S("whirlpool", "Whirlpool", "turning", "A whole ball that turns", (k) => [shell(k, { dots: ball(76), swirl: 0.3 * (k.rand() < 0.5 ? -1 : 1), tail: 0.3, fall: 0.06, life: 1.9, pitch: 0.92, voices: ["whirr"] })]),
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
  S("comet", "Comet", "ground", "One bright head with a long tail", (k) => { const up = k.lift * 1.5, at = (p) => [k.from + (k.x - k.from) * p, k.foot + (k.y - k.r * 0.4 - k.foot) * (1 - (1 - p) ** 1.9)]; return [spray(k, k.t, 190, (i) => { const p = i / 190, [x, y] = at(p); return [x + some(k, -3, 3), y, some(k, -16, 16), some(k, 6, 46), p * up, 0.5 + p * 0.9, i % 3 ? k.c1 : C.GOLD]; }, { fall: 0.12, tail: 0.12, voices: ["rush"], loud: 0.45 }), spray(k, k.t + up, 16, (i) => { const [x, y] = at(1), a = (i / 16) * TAU; return [x, y, Math.cos(a) * k.r * 0.24, Math.sin(a) * k.r * 0.24, 0, 0.7, C.WHITE]; }, { fall: 0.1, voices: ["pop"], loud: 0.5 })]; }),
  S("candles", "Roman candles", "ground", "Stars thrown one after another", (k) => [spray(k, k.t, 9 * 9, (i) => { const n = 9, s = i % n, q = Math.floor(i / n), a = -TAU / 4 + (s / (n - 1) - 0.5) * 0.9, v = k.h * 0.72 * (1 - q * 0.012); return [k.x + (k.rand() - 0.5) * 2, k.foot, Math.cos(a) * v, Math.sin(a) * v, s * 0.17 + q * 0.012, 1.25, q < 2 ? C.WHITE : [k.c1, k.c2, k.c3][s % 3]]; }, { fall: 0.42, tail: 0.05, pops: Array.from({ length: 9 }, (_, i) => i * 0.17), voices: ["thumps"], loud: 0.5 })]),
  S("mine", "Mine", "ground", "A fan of sparks, all at once", (k) => [{ kind: "mine", t: k.t, x: k.x, r: k.u * 0.62, c1: k.c1, c2: k.c2, voices: ["thump"], loud: 0.7 }, spray(k, k.t, 60, () => { const a = -TAU / 4 + some(k, -0.4, 0.4), v = k.h * some(k, 0.3, 0.7); return [k.x, k.foot, Math.cos(a) * v, Math.sin(a) * v, 0, some(k, 0.8, 1.5), k.rand() < 0.4 ? k.c2 : k.c1]; }, { fall: 0.4, tail: 0.12 })]),
  S("fountain", "Fountain", "ground", "Pours upward for two seconds", (k) => [spray(k, k.t, 180, (i) => { const p = i / 180, a = -TAU / 4 + (k.rand() + k.rand() - 1) * 0.3, v = k.h * (0.62 + 0.4 * Math.sin(p * Math.PI)) * some(k, 0.7, 1.1); return [k.x, k.foot - 4, Math.cos(a) * v, Math.sin(a) * v, p * 2.1, some(k, 0.9, 1.5), k.rand() < 0.25 ? k.c1 : k.rand() < 0.3 ? C.WHITE : C.GOLD]; }, { fall: 0.62, tail: 0.1, lasts: 2.6, voices: ["roar"], loud: 0.4 })]),
  S("wheel", "Fire wheel", "ground", "Spins on a post and throws its sparks", (k) => { const y = k.foot - k.u * 0.16, rr = k.u * 0.07; return [spray(k, k.t, 220, (i) => { const p = i / 220, a = p * TAU * 3 + (i % 4) * (TAU / 4), v = k.u * some(k, 0.16, 0.3); return [k.x + Math.cos(a) * rr, y + Math.sin(a) * rr, Math.cos(a + 1.35) * v, Math.sin(a + 1.35) * v, p * 2.2, some(k, 0.35, 0.65), i % 4 === 0 ? k.c1 : i % 9 ? C.GOLD : C.WHITE]; }, { fall: 0.24, tail: 0.1, lasts: 2.3, voices: ["whirr", "roar"], loud: 0.35 })]; }),
  S("waterfall", "Waterfall", "ground", "A curtain of silver let down across the sky", (k) => { const wide = Math.min(k.w * 0.8, k.u * 1.5), y = k.h * 0.3; return [spray(k, k.t, 420, (i) => [k.w / 2 + (k.rand() - 0.5) * wide, y + some(k, -3, 3), some(k, -6, 6), some(k, 6, 40), k.rand() * 2.4, some(k, 1.0, 1.9), k.rand() < 0.2 ? C.WHITE : k.rand() < 0.2 ? k.c1 : C.SILVER], { fall: 0.44, tail: 0.16, lasts: 3.2, voices: ["roar"], loud: 0.45 })]; }),
  S("fans", "Fans", "ground", "Five fans along the front, from the middle out", (k) => [spray(k, k.t, 5 * 26, (i) => { const j = i % 5, q = Math.floor(i / 5), a = -TAU / 4 + (q / 25 - 0.5) * 1.1, v = k.u * 0.5 * some(k, 0.9, 1.05); return [k.w * (0.14 + 0.18 * j), k.foot, Math.cos(a) * v, Math.sin(a) * v, Math.abs(j - 2) * 0.28, 1.15, [k.c1, k.c2, C.GOLD][Math.abs(j - 2)]]; }, { fall: 0.34, tail: 0.2, pops: [0, 0.28, 0.28, 0.56, 0.56], voices: ["thumps"], loud: 0.6, lasts: 1.4, wide: true })]),
  S("chase", "Chase", "ground", "Runs along the front from one end to the other", (k) => { const n = 13, d = k.rand() < 0.5 ? 1 : -1; return [spray(k, k.t, n * 9, (i) => { const j = i % n, q = Math.floor(i / n), a = -TAU / 4 + d * 0.32, v = k.u * 0.62 * (1 - q * 0.03), x = (j + 0.5) / n; return [k.w * (d > 0 ? x : 1 - x), k.foot, Math.cos(a) * v, Math.sin(a) * v, j * 0.11 + q * 0.013, 1.1, q < 2 ? C.WHITE : j % 2 ? k.c1 : k.c2]; }, { fall: 0.4, tail: 0.08, pops: Array.from({ length: n }, (_, i) => i * 0.11), voices: ["thumps"], loud: 0.45, lasts: 1.9, wide: true })]; }),
  S("crossing", "Crossed swords", "ground", "Two rows that cross over the crowd", (k) => [spray(k, k.t, 12 * 10, (i) => { const j = i % 12, q = Math.floor(i / 12), s = j % 2 ? 1 : -1, a = -TAU / 4 + s * 0.52, v = k.u * 0.72 * (1 - q * 0.02); return [k.w / 2 - s * k.w * (0.1 + 0.066 * j), k.foot, Math.cos(a) * v, Math.sin(a) * v, Math.floor(j / 2) * 0.16 + q * 0.012, 1.3, q < 2 ? C.WHITE : s > 0 ? k.c1 : k.c2]; }, { fall: 0.36, tail: 0.1, pops: Array.from({ length: 6 }, (_, i) => i * 0.16), voices: ["thumps"], loud: 0.5, lasts: 1.9, wide: true })]),
  S("row", "Row of fountains", "ground", "Nine together, the tallest in the middle", (k) => [spray(k, k.t, 9 * 44, (i) => { const j = i % 9, p = Math.floor(i / 9) / 44, tall = 1 - Math.abs(j - 4) * 0.13, a = -TAU / 4 + (k.rand() + k.rand() - 1) * 0.2, v = k.u * 0.5 * tall * (0.6 + 0.5 * Math.sin(p * Math.PI)) * some(k, 0.75, 1.05); return [k.w * (0.1 + 0.1 * j), k.foot, Math.cos(a) * v, Math.sin(a) * v, Math.abs(j - 4) * 0.12 + p * 2.3, some(k, 0.7, 1.05), k.rand() < 0.3 ? C.WHITE : j % 2 ? k.c1 : C.GOLD]; }, { fall: 0.6, tail: 0.1, lasts: 3, voices: ["roar"], loud: 0.5, wide: true })]),
  S("whirls", "Whirls", "ground", "Five that spin and skate along the ground", (k) => [spray(k, k.t, 5 * 64, (i) => { const j = i % 5, q = Math.floor(i / 5) / 64, d = j % 2 ? 1 : -1, x = k.w * (0.16 + 0.17 * j) + d * k.u * 0.26 * q + Math.sin(q * 9 + j) * k.u * 0.03, a = d * q * TAU * 7 + j, v = k.u * 0.1; return [x, k.foot + k.u * 0.012 * Math.sin(q * 6 + j), Math.cos(a) * v, Math.sin(a) * v * 0.5 - v * 0.25, j * 0.16 + q * 1.8, 0.45, i % 3 ? [k.c1, k.c2, k.c3, k.c1, k.c2][j] : C.WHITE]; }, { fall: 0.12, tail: 0.07, lasts: 2.6, voices: ["whirls"], loud: 0.6, wide: true })]),
  S("wall", "Wall of fire", "ground", "The whole front at once", (k) => [spray(k, k.t, 520, (i) => { const p = i / 520, a = -TAU / 4 + some(k, -0.12, 0.12), v = k.u * some(k, 0.2, 0.42) * (0.5 + Math.sin(p * Math.PI) * 0.6); return [k.w * k.rand(), k.foot + 3, Math.cos(a) * v, Math.sin(a) * v, p * 2.2, some(k, 0.45, 0.85), k.rand() < 0.45 ? C.RED : k.rand() < 0.5 ? C.ORANGE : C.GOLD]; }, { fall: 0.02, tail: 0.13, lasts: 2.7, voices: ["roar"], loud: 0.6, wide: true })]),
  S("set-piece", "Set piece", "ground", "Your word on a frame, lit a letter at a time", (k) => { const word = String(k.word || "bravo").replace(/[^A-Za-z]/g, "").slice(0, 12) || "bravo", n = word.length, each = Math.min(k.u * 0.17 * Math.min(1, k.size), (k.w * 0.86) / n), y = k.foot - k.u * 0.2 - each * 0.4, x0 = k.w / 2 - (n * each) / 2; const dots = [...word].flatMap((ch, i) => letterDots(ch, 1, 0.15).map(([x, yy]) => [x0 + each * (i + 0.5) + x * each * 0.5, y + yy * each * 0.5, i])); const reps = 11; return [{ kind: "board", t: k.t, x: x0 - each * 0.25, y: y - each * 0.78, w: n * each + each * 0.5, h: each * 1.56, foot: k.foot, lasts: 4.4 }, spray(k, k.t, dots.length * reps, (i) => { const [x, yy, l] = dots[i % dots.length], q = Math.floor(i / dots.length); return [x, yy, some(k, -2, 2), some(k, -1, 3), 0.2 + l * 0.12 + q * 0.3 + k.rand() * 0.06, 0.62, q === 10 ? C.WHITE : l % 2 ? k.c1 : C.GOLD]; }, { fall: 0.012, tail: 0.02, lasts: 4, pops: [...word].map((_, i) => 0.2 + i * 0.12), voices: ["lances"], loud: 0.6, wide: true }), spray(k, k.t, 90, () => { const [x, yy, l] = dots[Math.floor(k.rand() * dots.length)]; return [x, yy, some(k, -12, 12), some(k, 0, 12), 0.4 + l * 0.12 + k.rand() * 2.4, some(k, 0.4, 0.9), C.GOLD]; }, { fall: 0.4, tail: 0.1 })]; }),
  /* Each on something that stands in its place: at(x, up) turns the place's
     own units into the stage's (games/scenery/places.js). */
  S("bandstand", "Round the bandstand", "town", "The bandstand wears a ring of fountains", (k) => [spray(k, k.t, 360, (i) => { const j = i % 9, p = Math.floor(i / 9) / 40, [x, y] = k.at(-30 + (j - 4) * 14, 128 + (4 - Math.abs(j - 4)) * 4), a = -TAU / 4 + (j - 4) * 0.14 + some(k, -0.08, 0.08), v = k.u * 0.26 * some(k, 0.75, 1.05) * (0.7 + 0.4 * Math.sin(p * Math.PI)); return [x, y, Math.cos(a) * v, Math.sin(a) * v, p * 2.4, some(k, 0.6, 0.95), k.rand() < 0.3 ? C.WHITE : j % 2 ? k.c1 : C.GOLD]; }, { fall: 0.5, tail: 0.1, lasts: 3, voices: ["roar", "chime"], loud: 0.45, foot: true })]),
  S("pier-fall", "Off the pier", "harbor", "Silver runs from the pier into the water", (k) => [spray(k, k.t, 420, () => { const [x, y] = k.at(112 + k.rand() * 206, 132); return [x, y, some(k, -5, 5), some(k, 4, 26), k.rand() * 2.4, some(k, 0.42, 0.62), k.rand() < 0.25 ? k.c1 : k.rand() < 0.3 ? C.WHITE : C.SILVER]; }, { fall: 0.42, tail: 0.13, lasts: 3, voices: ["roar"], loud: 0.4, foot: true })]),
  S("skaters", "Skaters", "harbor", "They float, and skate about on the water", (k) => [spray(k, k.t, 6 * 60, (i) => { const j = i % 6, q = Math.floor(i / 6) / 60, a0 = j * 1.05 + q * (j % 2 ? 5 : -5), [x, y] = k.at(-150 + j * 62 + Math.cos(a0) * 30, 88 + (j % 3) * 9 + Math.sin(a0) * 7), a = q * TAU * 6 + j, v = k.u * 0.085; return [x, y, Math.cos(a) * v, -Math.abs(Math.sin(a)) * v, j * 0.12 + q * 2.4, 0.42, i % 4 ? [k.c1, C.TEAL, k.c2][j % 3] : C.WHITE]; }, { fall: 0.2, tail: 0.07, lasts: 3, voices: ["whirls"], loud: 0.5, foot: true })]),
  S("wheel-rim", "Rim of the wheel", "fair", "The big wheel throws fire as it turns", (k) => [spray(k, k.t, 460, (i) => { const p = i / 460, a = (i % 12) * (TAU / 12) + p * 2.2, [x, y] = k.at(128 + Math.cos(a) * 104, 222 - Math.sin(a) * 104), v = k.u * some(k, 0.1, 0.2); return [x, y, Math.cos(a + 1.1) * v, Math.sin(a + 1.1) * v, p * 2.7, some(k, 0.4, 0.75), i % 12 % 3 ? k.c1 : i % 5 ? C.GOLD : C.WHITE]; }, { fall: 0.24, tail: 0.1, lasts: 3.2, voices: ["whirr", "roar"], loud: 0.4, foot: true })]),
  S("viaduct-fall", "From the viaduct", "endless", "The whole bridge pours", (k) => { const half = k.w / 2 / k.at.scale; return [spray(k, k.t, 520, () => { const [x, y] = k.at((k.rand() - 0.5) * 2 * half, 198); return [x, y, some(k, -4, 4), some(k, 4, 22), k.rand() * 2.6, some(k, 0.5, 0.78), k.rand() < 0.22 ? k.c1 : k.rand() < 0.3 ? C.WHITE : C.SILVER]; }, { fall: 0.34, tail: 0.14, lasts: 3.3, voices: ["roar"], loud: 0.45, foot: true })]; }),
  /* ---- constellations ---- */
  ...[...FIGURES, ...OURS].map((f) => S(`sky-${f.id}`, f.name, "stars", f.ours ? "One of our own, drawn as the old ones are" : `${f.stars.length} stars, highest in ${MONTHS[f.month - 1]}${f.south ? ", from the south" : ""}`, (k) => ((r) => [{ kind: "constellation", t: k.t, lift: k.lift, from: k.from, x: Math.max(r + 14, Math.min(k.w - r - 14, k.x)), y: Math.max(r + 18, Math.min(k.y, k.h * 0.34)), r, life: 5.6, stars: f.stars, links: f.links, name: k.named ? f.name : "" }])(Math.min(k.r * 1.25, k.w * 0.42, k.h * 0.27)))),
]);
export const SHELL = Object.freeze(Object.fromEntries(SHELLS.map((s) => [s.id, s])));

export const GROUPS = Object.freeze([["round", "Round"], ["rings", "Rings"], ["falling", "Falling"], ["trees", "Trees"], ["turning", "Turning"], ["breaking", "Breaking"], ["sparkling", "Sparkling"], ["pictures", "Pictures"], ["town", "Town square's own"], ["harbor", "Harbor's own"], ["fair", "Hill fair's own"], ["endless", "Endless's own"], ["ground", "From the ground"], ["stars", "Constellations"]]);

/* Color sets that sit well together: first, second, and the one it turns to. */
export const SETS = Object.freeze([
  [0, 4, 1], [1, 0, 4], [2, 0, 3], [3, 4, 5], [5, 8, 3], [6, 0, 1], [7, 4, 3], [8, 4, 5], [9, 3, 7], [10, 1, 4], [3, 1, 4], [2, 5, 0],
  [1, 3, 5], [0, 5, 8], [7, 6, 0], [8, 7, 4], [4, 2, 7], [6, 3, 9], [5, 2, 7], [1, 7, 0], [3, 8, 0], [2, 1, 4], [9, 8, 5], [0, 7, 2],
]);

/* Pieces that burn on the ground, so in front of the houses. */
export const LOW = new Set([...SHELLS.filter((v) => v.group === "ground" && v.id !== "waterfall").map((v) => v.id), "bandstand", "pier-fall", "skaters", "wheel-rim", "viaduct-fall"]);

/* One shell, thrown: its events, each as chance has it. `o` fixes what the
   caller has decided. */
export function throwShell(id, { t = 0, x, y, w, h, u, rand, colors = SETS[Math.floor(rand() * SETS.length)], size = 1, letter = "g", word = "", named = false, wind = 0, lift = 0, from = null, foot = h, at = null }) {
  const up = lift || 0.62 + rand() * 0.22, [c1, c2, c3] = colors;
  const k = { t, lift: up, x, y, w, h, u, rand, c1, c2, c3, letter, word, named, wind, size, foot, at: at || Object.assign((a, b) => [w / 2 + a * (h / 720), h - b * (h / 720)], { scale: h / 720 }), from: from ?? x + (rand() - 0.5) * u * 0.24, r: u * 0.31 * size * (0.9 + rand() * 0.22) };
  return (SHELL[id] || SHELL.peony).make(k).map((e) => ({ ...(e.kind === "shell" ? { ...e, heart: e.holds || e.r < 30 ? 0 : 0.8, tail: e.tail > 0.1 && !e.holds ? e.tail * 1.35 : e.tail } : e), shell: id, low: LOW.has(id) }));
}

/* The lights: a burst may light the air only when none has for GLOW_GAP
   seconds, whatever asked for it. `last` is the time of the one before. */
export const GLOW_GAP = 0.6;
export function lights(events, last = -9) {
  const at = (e) => e.t + (e.lift || 0);
  for (const e of [...events].filter((v) => v.glow).sort((a, b) => at(a) - at(b))) {
    if (at(e) - last >= GLOW_GAP) last = at(e); else e.glow = false;
  }
  return last;
}

/* Room between openings. Each large shell brightens what it crosses and lets
   it go dark again, so three over one part of the sky within a second would
   be three flashes there. No part gets more than ONE_PLACE in a second: a
   shell too many moves to the emptiest part, or waits. A shell's own events
   go together. A shell of long threads, or a thick one, counts for more, since
   its threads cross whatever is behind them. `held` are openings already
   sent, as space() gave them back. `signs`: pictures move too; the finale's
   letters may not, or its word would not read. */
const heavy = (e) => (e.shape === "willow" || (e.tail || 0) > 0.38 ? 1.4 : (e.dots || []).length > 110 ? 1.2 : 1);
export const ONE_PLACE = 2;
export function space(events, { w, u, held = [], most = ONE_PLACE, signs = false }) {
  const groups = new Map(), done = [...held], opensAt = (e) => e.t + (e.lift || 0);
  for (const e of events) { const k = e.group ?? e; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); }
  const big = (g) => g.find((e) => e.kind === "shell" && (signs || !e.holds) && !e.low && e.r > u * 0.1);
  for (const g of [...groups.values()].filter(big).sort((a, b) => opensAt(big(a)) - opensAt(big(b)))) {
    const e = big(g), much = heavy(e), near = (x, at) => done.reduce((n, d) => n + (Math.abs(d.at - at) < 1.15 && Math.abs(d.x - x) < (d.r + e.r) * 0.7 ? d.much : 0), much);
    let x = e.x, late = 0;
    for (let i = 0; i < 14 && near(x, opensAt(e) + late) > most; i++) {
      const spots = Array.from({ length: 11 }, (_, q) => w * (0.06 + 0.088 * q)).map((v) => [near(v, opensAt(e) + late), Math.abs(v - e.x), v]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      if (spots[0][0] <= most) x = spots[0][2]; else late += 0.22;
    }
    const dx = x - e.x;
    for (const v of g) { v.t += late; if (v.low) continue; v.x += dx; if (v.from != null) v.from += dx; if (v.list && dx) for (let i = 0; i < v.list.length; i += 9) v.list[i] += dx; }
    done.push({ at: opensAt(e), x: e.x, r: e.r, much });
  }
  return done;
}

/* ── what a word sends up ──
   So a player learns to compose, and the sky and the ground answer
   different things:

     short   a word of one to three letters is answered from the ground, and
             one letter may be written in the sky
     long    from four letters on, from the sky: a peony for four, a shell of
             shells for ten and more
     stars   the first long word of a line lights a constellation as it is
             typed, a letter to a star (figureOf), when one has as many
             stars as the word has letters
     fast    a word typed well over the pace sends one that turns
     chain   the sixth clean word in a row, when every fuse is lit, sends the
             place's own; every other third one a picture
     rare    a word with j, q, x or z in it sends that key
     line    a line finished is a set piece: with every word clean, its
             longest word in fire on a frame; else a piece by how many were

   Among those a word may send, one the player has not seen comes first, so
   the book fills by playing. */
const BY_LENGTH = [
  ["letter", "comet", "mine", "candles"], ["mine", "candles", "fans"], ["candles", "whirls", "fountain", "crossing"],
  ["peony", "hoop", "dahlia", "chrysanthemum"], ["harlequin", "palm", "crown", "two-hoops", "eye"], ["turncoat", "umbrella", "saturn", "crossette", "popcorn"], ["willow", "glitter", "two-breaks", "anemone", "ripple"],
  ["silver-willow", "horsetail", "three-breaks", "grove", "spider"], ["golden-rain", "brocade", "lighthouse", "fern"], ["blossoms", "shells", "embers", "stardust"],
];
const TURNING = ["pinwheel", "whirlpool", "swarm", "whistlers"], PICTURES = ["star", "heart", "moon", "flower", "butterfly", "banana"];
export const OWN = Object.freeze({ square: ["clock", "bandstand", "lantern", "bell"], harbor: ["skaters", "sailboat", "pier-fall", "anchor", "fish"], fair: ["wheel-rim", "big-wheel", "balloon", "candy"], endless: ["viaduct-fall", "comet-moon", "milky-way"] });
const LINE = ["mine", "fans", "chase", "row", "wall"];
/* `locked`: shells still to be earned, which no word sends. */
export function shellFor(word, { fast = false, chain = 0, place = "square", seen = new Set(), locked = new Set(), rand }) {
  const pick = (all) => { const open = all.filter((i) => !locked.has(i)), ids = open.length ? open : ["peony"]; const fresh = ids.filter((i) => !seen.has(i)), from = fresh.length ? fresh : ids; return from[Math.floor(rand() * from.length)]; };
  const plain = String(word).toLowerCase().replace(/[^a-z]/g, ""), n = plain.length;
  if (chain && chain % 6 === 0) return { id: pick(OWN[place] || OWN.square), why: "six clean words in a row" };
  if (chain && chain % 6 === 3) return { id: pick(PICTURES), why: "three clean words in a row" };
  const rare = /[jqxz]/.exec(plain);
  if (rare) return { id: "keycap", letter: rare[0], why: `a word with ${rare[0].toUpperCase()} in it` };
  if (fast && n > 3) return { id: pick(TURNING), why: "a fast word" };
  /* With every shell of its length seen, a word may send its neighbors'. */
  const at = Math.max(0, Math.min(9, n - 1)), own = BY_LENGTH[at], near = own.some((i) => !seen.has(i) && !locked.has(i)) ? own : [...own, ...(at === 3 ? [] : BY_LENGTH[at - 1] || []), ...(at === 2 ? [] : BY_LENGTH[at + 1] || [])];
  return { id: pick(near), why: n < 4 ? "a short word, so the ground answers" : n > 9 ? "ten letters or more" : `${n} letters` };
}
/* A line's end: how many of its words were clean, as a share. */
/* The pieces for a clean line between one word in fire and the next. */
export const LINE_PIECES = Object.freeze(["fans", "waterfall", "row", "wheel", "crossing", "chase", "wall"]);
export const lineFor = (share) => (share >= 1 ? "set-piece" : LINE[Math.max(0, Math.min(4, Math.floor(share * 4.99)))]);

/* ── the finale ──
   Made from the show that was typed, so no two are alike. `typed` is what
   went up, in order: [{ id, word, colors }]. It builds, and never lets the
   sky go empty: something broad and slow always hangs behind what is quick.

     1  the ground opens, from the edges in, and the place's own piece burns
     2  the show again, faster and faster, in two depths: large and near,
        small and far, with a willow behind every third
     3  the longest clean word, written across the sky a letter at a time,
        over the last of the gold
     4  brocades from edge to edge, then color all through them, then a second
        row above, and the ground and a wall of fire under it all
     5  one over everything, a third of the stage and more, that crackles
     6  stardust, and quiet

   Broad shells of gold fill a sky without a flash, which is why they carry
   it. Gives back the events, how long it lasts, and `swell`: [time, how full
   the show is, 0 to 1], by which the town dims its windows. */
export function finale(typed, { w, h, u, rand, t = 0, foot = h, at: put = null, place = "square" }) {
  const out = [], word = typed.map((v) => String(v.word || "").replace(/[^A-Za-z]/g, "")).filter((v) => v.length <= 9).sort((a, b) => b.length - a.length)[0] || "";
  let one = 0;
  const send = (id, at, x, y, o = {}) => { one++; out.push(...throwShell(id, { t: Math.max(0, at), x: x * w, y: y * h, w, h, u, rand, foot, at: put, ...o }).map((e) => ({ ...e, group: one }))); };
  /* A wide stage wants more shells across it than a phone does. */
  const wide = Math.max(1, Math.min(2.1, w / u)), thin = wide < 1.3, GOLDS = [[C.AMBER, C.GOLD, C.WHITE], [C.GOLD, C.WHITE, C.WHITE], [C.SILVER, C.WHITE, C.BLUE]];
  let at = t;
  for (const [i, x] of [0.08, 0.92, 0.24, 0.76].entries()) send("mine", at + i * 0.16, x, 1, { colors: SETS[(i * 5) % SETS.length] });
  send((OWN[place] || OWN.square).find((i) => LOW.has(i)), at + 0.3, 0.5, 1);
  send("silver-willow", at + 0.2, 0.3, 0.3, { size: 1.15, lift: 0.7 }); send("willow", at + 0.55, 0.7, 0.28, { size: 1.15, lift: 0.7 });
  at += thin ? 1.7 : 2;
  const kept = typed.filter((v) => SHELL[v.id] && !LOW.has(v.id) && SHELL[v.id].group !== "stars" && SHELL[v.id].group !== "ground"), again = (kept.length ? kept : [{ id: "peony", colors: SETS[0] }]).slice(thin ? -10 : -14);
  while (again.length < (thin ? 10 : 12)) again.push(again[again.length % Math.max(1, kept.length)]);
  for (const [i, v] of again.entries()) {
    const side = i % 2 ? 1 : -1, x = 0.5 + side * (0.08 + 0.34 * ((i * 0.618) % 1));
    send(v.id, at, x, 0.2 + 0.2 * rand(), { colors: v.colors, size: 0.95 + 0.2 * rand(), letter: v.letter || "g", lift: 0.6 });
    for (let j = 0; j < Math.round(wide); j++) send(["peony", "hoop", "eye", "spider"][(i + j) % 4], at + 0.1 + 0.2 * j, 0.5 - side * (0.1 + 0.36 * rand()), 0.36 + 0.12 * rand(), { size: 0.42, lift: 0.5, colors: SETS[(i * 3 + j * 7) % SETS.length] });
    if (i % 3 === 2) send(i % 2 ? "willow" : "brocade", at + 0.05, 0.5 - side * 0.24, 0.26, { size: 1.15, lift: 0.7, colors: GOLDS[i % 3] });
    at += thin ? 0.52 : Math.max(0.4, 0.5 - i * 0.024);
  }
  at += 1.3;
  if (word) {
    const n = word.length, span = Math.min(0.88, (n * u * 0.18) / w), each = (span * w) / n;
    [...word].forEach((ch, i) => { const x = w * (0.5 - span / 2) + each * (i + 0.5); out.push({ kind: "shell", t: at + i * 0.13, lift: 0.5, from: x, x, y: h * 0.26, r: each * 0.5, dots: letterDots(ch, 1.05, 0.13), loose: 0, holds: true, fall: 0.012, tail: 0.08, hang: 1.35, life: 2.6 - i * 0.1, glitter: 0.88, c1: C.GOLD, c2: C.WHITE, loud: 0.3, glow: i === 0, pitch: 1.1 + i * 0.06, voices: ["bell"], shell: "letter" }); });
    at += 1.5 + n * 0.13;
  }
  const full = at;
  for (const [i, x] of [0.06, 0.94, 0.2, 0.8, 0.35, 0.65].entries()) send(i % 3 === 2 ? "candles" : "mine", at + i * 0.09, x, 1, { colors: SETS[(i * 7 + 3) % SETS.length] });
  /* A row of gold from the middle to both edges, and another over it. */
  const row = Math.max(3, Math.round(2.4 * wide)) | 1, mid = (row - 1) / 2, spread = (i) => 0.5 + ((i - mid) / Math.max(1, mid)) * 0.42;
  for (let i = 0; i < row; i++) send(i % 2 ? "silver-willow" : "brocade", at + 0.2 + Math.abs(i - mid) * (wide < 1.3 ? 0.75 : 0.4), spread(i), 0.32, { size: 1.35, lift: 0.7, colors: GOLDS[i % 3] });
  send("wall", at + 0.9, 0.5, 1);
  /* On a narrow stage everything stands over everything else, so there it
     takes longer and there is less at once. */
  const many = thin ? 5 : Math.round(7 * wide);
  for (let i = 0; i < many; i++) send(["chrysanthemum", "eye", "harlequin", "peony", "turncoat", "crossette"][i % 6], at + (thin ? 1.4 : 1.0) + i * (3.4 / many), 0.06 + 0.88 * ((i * 0.618 + 0.13) % 1), 0.12 + 0.28 * ((i * 0.377) % 1), { size: thin ? 0.75 : 0.95, lift: 0.55, colors: SETS[(i * 5 + 1) % SETS.length] });
  for (let i = 0; i < row - 1; i++) send(i % 2 ? "brocade" : "willow", at + 2.6 + i * (thin ? 0.8 : 0.34), spread(i + 0.5), 0.2, { size: 1.4, lift: 0.75, colors: GOLDS[(i + 1) % 3] });
  send("blossoms", at + 2.6, 0.26, 0.3, { size: 1.2 }); send("blossoms", at + 2.9, 0.74, 0.3, { size: 1.2 });
  send("brocade", at + 4.4, 0.5, 0.3, { size: Math.min(2.1, 1.3 + wide * 0.4), lift: 0.9, colors: GOLDS[0] });
  send("popcorn", at + 5.3, 0.5, 0.32, { size: 1.8, lift: 0.7, colors: [C.GOLD, C.WHITE, C.WHITE] });
  send("stardust", at + 6.9, 0.5, 0.3, { size: 1.9, lift: 0.8 });
  space(out, { w, u }); lights(out);
  return { events: out, lasts: Math.max(at - t + 9.4, ...out.map((e) => e.t - t + (e.lift || 0) + 3.4)), word, swell: [[0, 0], [t + 1.5, 0.25], [full - 0.4, 0.5], [full + 1.6, 1], [full + 6.4, 1], [full + 9.4, 0]] };
}
