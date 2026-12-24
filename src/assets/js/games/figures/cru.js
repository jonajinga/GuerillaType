/* The Southern Cross, for Star by Star: its story and its picture. */
import { E } from "../constellations-draw.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Cru", `
  g Four bright stars and a faint one make the Cross.
  a Its long arm points toward the south pole of the sky.
  b It stands almost upright when it is highest, and then it leans,
  d so people who knew it could tell the hour by it.
  e In South America, guides saw it lean and said midnight was past.`,
  "It is best seen from the south of the world, and it is on the flags of Australia and New Zealand.");

export function draw(k) {
  /* A cross such as a shipwright would carve, and the line it is steered by. */
  const c = [2, -29], ends = [[-2, -114, 9], [80, -48, 8], [22, 118, 9], [-79, -10, 8]];
  k.solid([...ends.map(([x, y, r]) => { const l = Math.hypot(x - c[0], y - c[1]), u = [(x - c[0]) / l, (y - c[1]) / l], n = [-u[1], u[0]], p = (a, b) => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b]; return [p(0, 9), p(l * 0.55, 7), p(l * 0.84, 8.4), p(l * 0.9, 15), p(l * 0.99, 12), p(l * 1.0, 6), p(l * 1.09, 0), p(l * 1.0, -6), p(l * 0.99, -12), p(l * 0.9, -15), p(l * 0.84, -8.4), p(l * 0.55, -7), p(0, -9)]; }), E(c[0], c[1], 17)], { deep: 0.9, lean: 48 });
  for (const [x, y] of ends) { const l = Math.hypot(x - c[0], y - c[1]), u = [(x - c[0]) / l, (y - c[1]) / l], n = [-u[1], u[0]], p = (a, b) => [c[0] + u[0] * a + n[0] * b, c[1] + u[1] * a + n[1] * b]; k.ink([[p(18, 4), p(l * 0.5, 3), p(l * 0.84, 3.6)], [p(18, -4), p(l * 0.5, -3), p(l * 0.84, -3.6)]], { width: 0.7 }); }
  k.solid([E(c[0], c[1], 12)], { deep: 0.5 }); k.ink(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.2832; return [[c[0] + Math.cos(a) * 3, c[1] + Math.sin(a) * 3], [c[0] + Math.cos(a) * (i % 2 ? 7 : 11), c[1] + Math.sin(a) * (i % 2 ? 7 : 11)]]; }), { width: 0.8 });
}
