/* The Northern Crown, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { at } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("CrB", `
  q Ariadne was the daughter of Minos, king of Crete.
  b She gave Theseus a thread to follow
  a out of the maze where the Minotaur lived.
  g He sailed away with her, and then left her on an island.
  d The god Bacchus found her there in tears.
  e He sent her crown up into the sky, and on the way
  i each jewel began to burn, and became a star.`,
  "The ring of the crown is not closed. The old Arabs saw a dish in it, and the Persians called it the Broken Platter.");

/* Ariadne's crown: gold leaves on a band that does not close, a jewel at
   each star. */
export function draw(k) {
  const band = [[48, -94], [65, -69], [84, -42], [95, -11], [84, 26], [57, 52], [11, 64], [-29, 69], [-75, 47], [-94, 8], [-95, -31], [-84, -64]], mid = [2, -8];
  const leaf = (x, y, l, r) => { const a = Math.atan2(y - mid[1], x - mid[0]), c = Math.cos(a), s = Math.sin(a), p = (u, v) => `${(x + u * c - v * s).toFixed(1)},${(y + u * s + v * c).toFixed(1)}`; k.solid([P(`${p(-2, -r)} ${p(l * 0.45, -r * 1.05)} ${p(l, 0)}! ${p(l * 0.45, r * 1.05)} ${p(-2, r)}`)], { deep: 0.6, lean: (a * 180) / Math.PI + 50 }); k.ink([`${p(2, 0)} ${p(l * 0.5, 0.6)} ${p(l * 0.88, 0)}`, `${p(l * 0.3, 0)} ${p(l * 0.5, r * 0.6)}`, `${p(l * 0.3, 0)} ${p(l * 0.5, -r * 0.6)}`], { width: 0.7 }); };
  /* Ribbons at the two ends. */
  k.solid([T("48,-94,4 34,-104,4.4 18,-96,4.2 6,-106,3.6 -8,-100,2.4")], { deep: 0.5 }); k.solid([T("48,-94,4 48,-114,4 58,-126,3.4 50,-140,2.2")], { deep: 0.5 }); k.solid([T("-84,-64,4 -74,-84,4.2 -54,-84,4 -42,-98,3.2 -26,-94,2.2")], { deep: 0.5 }); k.solid([T("-84,-64,4 -90,-88,4 -80,-104,3.4 -88,-120,2.2")], { deep: 0.5 });
  const L = Array.from({ length: 27 }, (_, i) => at(band, i / 26)); L.forEach(([x, y], i) => { if (i % 2) leaf(x, y, 24, 6.4); }); L.forEach(([x, y], i) => { if (!(i % 2)) leaf(x, y, 34, 7.6); });
  k.solid([T(band.map(([x, y], i) => [x, y, i && i < band.length - 1 ? 7 : 5]))], { deep: 0.6, lean: 48 });
  const rim = (o) => band.map(([x, y]) => { const l = Math.hypot(x - mid[0], y - mid[1]); return [x + ((x - mid[0]) / l) * o, y + ((y - mid[1]) / l) * o]; }); k.ink([rim(4.6), rim(-4.6)], { width: 0.7, even: true });
  for (const [x, y, r] of [[65, -69, 5], [95, -11, 6], [57, 52, 8.4], [11, 63, 6], [-29, 69, 5], [-75, 47, 5], [-95, -31, 5]]) { k.solid([E(x, y, r, r)], { deep: 0.4, shade: "none", fill: 1.7 }); k.ink([E(x, y, r * 0.62, r * 0.62)], { width: 0.6, even: true }); }
}
