/* The Scales, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Lib", `
  a Once these stars were the claws of the Scorpion.
  b The Romans said that they added the Scales to eleven older signs.
  g Some say the Scales weigh the day against the night,
  s since the sun stood here when the two are equal.
  u Virgil said that the Scorpion had drawn in his claws
  t to make room for an emperor among the stars.`,
  "In the Scales is one of the oldest stars known, and binoculars show it.");

/* A pair of scales, held up by its ring. */
export function draw(k) {
  const pan = (x, y, r, ends) => {
    /* The chains, link by link, and the dish. */
    for (const [u, v] of ends) k.solid(Array.from({ length: 11 }, (_, i) => { const t = (i + 0.5) / 11; return E(ends.top[0] + (x + u - ends.top[0]) * t, ends.top[1] + (y + v - ends.top[1]) * t, 1.5, 3.8, (Math.atan2(y + v - ends.top[1], x + u - ends.top[0]) * 180) / Math.PI - 90); }), { shade: "none", deep: 0, fill: 1.4, edge: 0.7 });
    k.solid([E(x, y, r, r * 0.26)], { deep: 0.5, lean: 10, fill: 0.7 });
    k.solid([P(`${x - r},${y} ${x - r * 0.5},${y + r * 0.2} ${x},${y + r * 0.26} ${x + r * 0.5},${y + r * 0.2} ${x + r},${y}! ${x + r * 0.8},${y + r * 0.4} ${x + r * 0.36},${y + r * 0.62} ${x},${y + r * 0.68} ${x - r * 0.36},${y + r * 0.62} ${x - r * 0.8},${y + r * 0.4}`)], { deep: 0.9, lean: 38 });
    k.ink([`${x - r * 0.86},${y + r * 0.24} ${x - r * 0.4},${y + r * 0.42} ${x + r * 0.4},${y + r * 0.42} ${x + r * 0.86},${y + r * 0.24}`], { width: 0.9 });
  };
  const hang = (top, list) => Object.assign(list, { top });
  pan(-46, 76, 31, hang([-45, -38], [[-29, 0], [29, 0], [2, 7]]));
  pan(40, 48, 31, hang([48, -27], [[-29, 0], [29, 0], [2, 7]]));
  /* The beam, a little lower on one side, and its tongue. */
  k.solid([T("-6,-86,2.4 -4,-60,3 1,-36,4.6")], { deep: 0.3, shade: "none", fill: 1.2 });
  k.solid([P("-6,-74 -1,-52 1,-38 -8,-40! -9,-54")], { deep: 0.3, shade: "none", fill: 1.7 });
  k.solid([T("-47,-41,3 -36,-41,3.6 -20,-42,5 0,-36,7.4 20,-36,5 38,-31,3.6 50,-28,3")], { deep: 0.6, lean: 60 });
  k.solid([E(1, -35.6, 9.4, 9.4)], { deep: 0.7 }); k.solid([E(1, -35.6, 3.6, 3.6)], { shade: "none", fill: 1.7, deep: 0.2 });
  k.solid([E(-46, -41, 5.6), E(49, -28, 5.6)], { deep: 0.3, shade: "none", fill: 1.4 });
  /* The ring. */
  k.solid([T(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return [-6 + Math.cos(a) * 8.4, -95 + Math.sin(a) * 8.4, 2.3]; }))], { shade: "none", fill: 1.4, deep: 0.2 });
  k.ink(["-30,-43 -18,-44 -10,-41", "12,-39 22,-37 32,-34", "-3,-70 -1,-48"], { width: 0.8 });
}
