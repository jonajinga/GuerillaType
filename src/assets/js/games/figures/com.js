/* Berenice's Hair, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Com", `
  a A queen vowed her hair to the gods, if her king came home.
  b He came, and she gave it. Then it was stolen from the temple.
  g Conon, who knew the stars, found it shining in the sky.`,
  "In Berenice's Hair is the Black Eye, a galaxy with a dark band of dust. Its outer gas turns one way, and its inner gas and stars the other.");

/* A long tress, tied with a ribbon, falling through the sky. */
export function draw(k) {
  /* Locks, each along its own way, the back ones first. */
  const way = (o, r, e = 0) => [[78, -76 + o * 0.3, r * 0.7], [44, -84 + o * 0.8, r], [6, -86 + o, r * 1.1], [-34, -80 + o * 1.1, r * 1.15], [-66 + o * 0.7, -58 + o * 0.9, r * 1.15], [-80 + o, -22 + o * 0.3, r * 1.1], [-74 + o * 1.1, 16, r], [-60 + o + e * 0.4, 48, r * 0.85], [-64 + o + e, 78, r * 0.5], [-78 + o + e * 1.6, 92 - Math.abs(e) * 0.5, 0.6]];
  for (const [o, r, e] of [[34, 7, 22], [-6, 7, -14], [26, 8, 12], [2, 8, -6], [18, 8.6, 6], [9, 9, 0]]) { const L = way(o, r, e); k.solid([T(L)], { deep: 0.7, lean: 24 }); k.ink([-0.55, -0.15, 0.25, 0.6].map((v) => L.slice(0, 9).map(([x, y, q], i) => [x + (i < 4 ? 0 : q * v), y + (i < 4 ? q * v : q * v * 0.3)].map((n) => n.toFixed(1)).join(",")).join(" ")), { width: 0.7, alpha: 0.85 }); }
  /* Two curls that have come loose. */
  for (const c of ["-24,-74,0.6 -14,-44,3.2 -26,-22,3 -40,-24,2 -36,-34,0.6", "-46,6,0.6 -26,40,3 -20,66,2.8 -32,78,1.8 -40,70,0.6"]) { k.solid([T(c)], { deep: 0.4, lean: 40 }); }
  /* The knot, and the ends of the ribbon. */
  k.solid([T("66,-70,3 74,-48,5 88,-34,5.4 90,-14,1"), T("64,-68,3 58,-46,5 64,-28,5.2 56,-10,1")], { shade: "hatch", lean: 100, deep: 0.5, fill: 1.35 });
  k.solid([P("66,-76 82,-98 102,-104 104,-88 88,-76 70,-70"), P("66,-76 48,-58 44,-44 60,-48 70,-66")], { deep: 0.5, lean: 60, fill: 1.35 });
  k.solid([P("58,-88 70,-88 76,-76 74,-62 62,-62 58,-74")], { shade: "none", deep: 0.3, fill: 1.6 });
  k.ink(["72,-78 88,-92 100,-98", "64,-66 54,-54 50,-48", "63,-84 66,-76 64,-66", "70,-84 72,-74 69,-65", "76,-46 86,-32", "60,-44 61,-26"], { width: 0.8 });
}
