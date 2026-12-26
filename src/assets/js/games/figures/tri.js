/* The Triangle, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Tri", `
  a This is Sicily, an island with three corners.
  b Ceres begged Jupiter to set its likeness in the sky.
  g In Sicily a man found the first small planet, and named it Ceres.`,
  "In the Triangle is a galaxy about half the size of ours, about 3 million light-years away.");

/* An island with three corners, and a mountain that smokes. No map: only the
   shape the stars make. */
export function draw(k) {
  k.solid([P("70,76! 58,68 44,54 38,40 20,26 14,12 -4,0 -10,-12 -28,-18 -40,-30 -58,-34 -72,-46! -60,-56 -46,-58 -38,-68 -24,-78! -12,-64 -10,-50 4,-38 6,-22 22,-10 26,8 44,20 46,36 60,48 62,62")], { deep: 0.8, lean: 38 });
  /* The mountain. */
  k.solid([P("-32,-27! -22,-38 -15,-52 -12,-59! -7,-57! -2,-59! 2,-48 8,-37 15,-26! 2,-19 -16,-20")], { deep: 0.9, lean: 62 });
  k.ink(["-10,-55 -13,-43 -21,-32", "-7,-55 -6,-42 -9,-28", "-3,-55 1,-42 8,-32", "-18,-24 -8,-22 4,-23"], { width: 0.8 });
  k.solid([T("-7,-62,2.4 -3,-73,5 -9,-86,7 1,-100,8 20,-107,4.6 34,-105,1")], { deep: 0.3, lean: 10, fill: 1.4 }); k.ink(["-6,-72 -10,-85 -1,-97 14,-104", "-1,-80 1,-91 12,-99"], { width: 0.8 });
  /* Hills, a wood, and ears of grain for Ceres. */
  k.ink(["-56,-46 -48,-52 -42,-46", "-48,-40 -40,-46 -32,-40", "30,30 38,24 44,30", "10,6 18,0 24,6", "40,42 47,36 52,42"], { width: 0.9 });
  const ear = (x, y, s, l) => { k.ink([`${x},${y} ${x + l * 0.4},${y - 12 * s} ${x + l},${y - 22 * s}`], { width: 0.9 }); k.solid(Array.from({ length: 7 }, (_, i) => E(x + l * (0.62 + i * 0.09) + (i % 2 ? 2 : -2) * s, y - (15 + i * 2.6) * s, 1.5 * s, 3 * s, i % 2 ? 28 : -28)), { shade: "none", fill: 1.7, deep: 0.1, edge: 0.6 }); };
  ear(26, 22, 0.9, 3); ear(20, 18, 1, -3); ear(33, 24, 0.8, 7);
  /* The sea about it. */
  k.ink(["-100,-10 -88,-16 -78,-8 -66,-14 -54,-6", "-72,16 -60,10 -50,18 -38,12", "-40,44 -28,38 -18,46 -6,40 4,48", "-8,74 4,68 14,76 26,70", "56,-40 68,-46 78,-38 90,-44", "62,-6 74,-12 84,-4 96,-10", "78,34 90,28 100,36", "-110,-52 -100,-58 -90,-50"], { width: 1 });
}
