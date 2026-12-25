/* Copied unchanged from src/assets/js/games/fireworks-shapes.js */
/* The bursts of Fireworks (games/fireworks-sky.js), each a drawing in
   dots: where its sparks come to rest, in a circle of radius 1 around
   the burst, y down. The sky throws sparks at these places, a still
   burst (reduced motion) shows the dots themselves, and the end card
   draws a shell from the same dots, so a shell looks the same
   everywhere.

   A dot is [x, y, second]: `second` takes the burst's second color.
   `fall` is how hard the sparks droop, `hang` how long they last beside
   a plain burst, `tail` how long a streak each leaves.

   Pure: no page, no canvas. */

const TAU = Math.PI * 2;
const round = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i));
const at = (a, r, second = 0) => [Math.cos(a) * r, Math.sin(a) * r, second];
/* Dots spaced evenly along a line of corners, closed or open. */
function along(corners, gap, second = 0) {
  const out = [];
  let left = 0;
  for (let i = 1; i < corners.length; i++) {
    const [ax, ay] = corners[i - 1], [bx, by] = corners[i];
    const len = Math.hypot(bx - ax, by - ay);
    let d = left;
    for (; d < len; d += gap) out.push([ax + ((bx - ax) * d) / len, ay + ((by - ay) * d) / len, second]);
    left = d - len;
  }
  return out;
}
const closed = (pts) => [...pts, pts[0]];

function plain() {
  /* Three loose rings: evenly spread, so it reads as a ball. */
  return [...round(18, (a) => at(a, 1)), ...round(12, (a) => at(a + 0.2, 0.68)), ...round(7, (a) => at(a + 0.1, 0.36, 1))];
}
const SHAPES = {
  plain: { dots: plain(), fall: 0.1, hang: 1, tail: 1 },
  wide: { dots: [...round(26, (a) => at(a, 1)), ...round(5, (a) => at(a, 0.16, 1))], fall: 0.08, hang: 1, tail: 1 },
  ring: { dots: [...round(24, (a) => at(a, 1)), ...round(14, (a) => at(a + 0.2, 0.52, 1))], fall: 0.08, hang: 1.1, tail: 0.7 },
  willow: {
    dots: round(11, (a) => [0.45, 0.7, 0.95].map((r, k) => [Math.cos(a) * r, Math.sin(a) * r * 0.6 - 0.3 + r * r * 0.55, k === 2 ? 1 : 0])).flat(),
    fall: 0.34, hang: 1.9, tail: 2.4,
  },
  palm: {
    dots: [
      ...[-1, -0.68, -0.3, 0.3, 0.68, 1].flatMap((side) => [0.3, 0.55, 0.8, 1].map((t) => [side * t, -0.95 * Math.sin(t * 2.3) * (1.1 - 0.35 * Math.abs(side)) + 0.12, 0])),
      ...[0.1, 0.35, 0.6, 0.85].map((y) => [0.05 * Math.sin(y * 4), 0.05 + y, 1]),
    ],
    fall: 0.2, hang: 1.5, tail: 1.8,
  },
  crown: { dots: round(12, (a) => [at(a, 0.55, 1), at(a, 0.8), at(a, 1.05)]).flat(), fall: 0.12, hang: 1.3, tail: 1.3 },
  comet: {
    dots: [-1, -0.5, 0, 0.5, 1].flatMap((side) => [0.15, 0.32, 0.49, 0.66, 0.83, 1].map((t) => [side * t, 0.75 - (2.9 - 0.5 * Math.abs(side)) * t + (1.6 + 0.7 * Math.abs(side)) * t * t, t === 1 ? 1 : 0])),
    fall: 0.14, hang: 1.3, tail: 1.5,
  },
  lantern: {
    dots: [
      ...round(20, (a) => [Math.cos(a) * 0.72, Math.max(-0.78, Math.min(0.78, Math.sin(a) * 0.98)), 0]),
      ...[-0.28, 0.28].flatMap((x) => [-0.55, -0.2, 0.2, 0.55].map((y) => [x * Math.sqrt(1 - y * y * 0.8), y, 1])),
      [0, -1, 1], [0, 1, 1],
    ],
    fall: 0.05, hang: 1.4, tail: 0.6,
  },
  cross: {
    dots: round(4, (a) => [0.25, 0.45, 0.65, 0.85, 1.05].map((r) => at(a, r)).concat([at(a + 0.24, 0.95, 1), at(a - 0.24, 0.95, 1)])).flat(),
    fall: 0.05, hang: 1.3, tail: 1,
  },
  pinwheel: { dots: round(6, (a, i) => [0.2, 0.36, 0.52, 0.68, 0.84, 1].map((r) => at(a + r * 1.3, r, i % 2))).flat(), fall: 0.05, hang: 1.3, tail: 0.7 },
  star: { dots: along(closed(round(10, (a, i) => at(a - Math.PI / 2, i % 2 ? 0.43 : 1.05))), 0.2), fall: 0.05, hang: 1.4, tail: 0.6 },
  flower: {
    dots: [...along(closed(round(60, (a) => at(a - Math.PI / 2, 0.36 + 0.66 * Math.abs(Math.cos(a * 2.5))))), 0.21), [0, 0, 1], [0.13, 0.08, 1], [-0.13, 0.08, 1], [0, -0.14, 1]],
    fall: 0.05, hang: 1.4, tail: 0.6,
  },
  moon: {
    dots: along([
      ...Array.from({ length: 21 }, (_, i) => at(0.9 + (i / 20) * (TAU - 1.8), 0.98)),
      ...Array.from({ length: 15 }, (_, i) => { const a = -1.15 - (i / 14) * (TAU - 2.3); return [0.38 + Math.cos(a) * 0.76, Math.sin(a) * 0.8]; }),
    ], 0.2),
    fall: 0.05, hang: 1.4, tail: 0.6,
  },
  bell: {
    dots: [...along(closed([[-0.9, 0.62], [-0.66, 0.36], [-0.56, -0.15], [-0.4, -0.55], [0, -0.8], [0.4, -0.55], [0.56, -0.15], [0.66, 0.36], [0.9, 0.62]]), 0.19), [0, 0.9, 1], [-0.12, 0.86, 1], [0.12, 0.86, 1], [0, -1, 1]],
    fall: 0.05, hang: 1.4, tail: 0.6,
  },
};
export const shapeOf = (id) => SHAPES[id] || SHAPES.plain;
export const SHAPE_IDS = Object.freeze(Object.keys(SHAPES));

/* A shell as a picture for the end card: its dots in a 40 by 40 box.
   The colors are the stylesheet's (currentColor). */
export function shellSvg(id) {
  const n = (v) => (Math.round(v * 10) / 10);
  const dots = shapeOf(id).dots.map(([x, y, s]) => `<circle cx="${n(20 + x * 14)}" cy="${n(20 + y * 14)}" r="${s ? 1.1 : 1.5}"/>`).join("");
  return `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g fill="currentColor">${dots}</g></svg>`;
}
