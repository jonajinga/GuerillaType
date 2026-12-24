/* The Sea Monster, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { scales } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Cet", `
  a There was a roar from the sea, and a monster raised its head.
  g It drove the water before it, as a ship does with its bow.
  d Perseus flew up, and it struck at his shadow.
  z Then he dropped on its back, as an eagle takes a snake.
  q It reared, and dived, and turned about like a hunted boar.
  h The spray wet his wings, and he dared not trust them any longer.
  i He held to a rock with his left hand,
  b and drove his sword into the monster again and again.
  t All along the shore, the people shouted for joy.`,
  "In the Sea Monster is M77, a galaxy with a very bright heart, where a great black hole is drawing matter in.");

/* The Sea Monster, half beast and half fish. */
export function draw(k) {
  /* The tail, in a coil, and its fluke. */
  const L = [[-22, 16, 25], [2, 14, 24], [24, 14, 20], [42, 24, 16], [56, 42, 13], [72, 46, 11], [84, 32, 8.6], [87, 12, 6.4], [84, -8, 4.6]];
  k.solid([P("84,-4 72,-22 56,-28 48,-44! 68,-42 82,-28! 92,-46 112,-52! 108,-34 96,-20 89,-4")], { deep: 0.6, lean: 70 }); k.ink(["84,-10 72,-28 56,-38", "87,-12 94,-32 106,-46", "84,-14 78,-26 66,-34"], { width: 0.8 });
  k.solid([T(L)], { deep: 0.9, lean: 30 }); k.ink(scales(L.slice(1), 22).map((q) => T(q.map(([x, y]) => [x, y, 0.35]))), { width: 0.6, alpha: 0.75 });
  /* A fin along the back. */
  k.solid([P("-26,-8 -20,-30! -10,-18 -2,-34! 8,-18 18,-30! 24,-14 38,-20! 40,4 24,-2 0,-6")], { deep: 0.5, lean: 80 }); k.ink(["-20,-24 -16,-8", "-3,-28 0,-8", "17,-25 18,-6", "36,-16 34,0"], { width: 0.8 });
  /* The neck and the paddles. */
  k.solid([T("-6,30,12 -4,46,10 -14,62,7.4 -30,72,4")], { deep: 0.7, lean: 60, far: true });
  k.solid([T("-14,14,25 -34,4,20 -50,-14,15 -58,-32,13.6")], { shade: "fur", lean: 230, deep: 0.9 }); k.ink(["-44,-28 -36,-10 -18,-2", "-68,-26 -58,-2 -36,16", "-30,26 -14,32 4,32"], { width: 0.85 });
  k.solid([T("-34,22,13 -46,40,10.4 -62,50,7 -78,50,3.4")], { deep: 0.7, lean: 150 }); k.ink(["-46,38 -60,46 -74,48", "-42,42 -56,52 -68,53"], { width: 0.8 });
  /* A mane like weed. */
  k.solid([[-46, -46, -28, -52, -16, -46], [-42, -38, -24, -40, -12, -32], [-38, -28, -20, -28, -8, -18]].map(([a, b, c, d, e, f]) => T([[a, b, 5], [c, d, 4], [e, f, 0.8]])), { deep: 0.4, lean: 10 });
  /* The head: a hound's, with a long jaw. */
  k.solid([P("-58,-32 -72,-28 -90,-24 -104,-28! -96,-18 -78,-14 -60,-18")], { deep: 0.4 });
  k.solid([T("-54,-58,4.6 -44,-72,4.6 -34,-82,1.2"), T("-62,-60,4.4 -58,-76,4.2 -52,-88,1.2")], { deep: 0.4 });
  k.solid([P("-46,-36 -48,-52 -58,-62 -70,-60 -78,-52 -92,-50 -106,-46 -110,-38! -100,-36 -84,-35 -70,-32 -58,-24")], { shade: "fur", lean: 170, deep: 0.7 });
  k.solid([-104, -96, -88].map((x) => P(`${x},-37! ${x + 2},-30! ${x + 4},-36.4!`)).concat([-98, -90, -82].map((x) => P(`${x},-26! ${x + 2},-32! ${x + 4},-26!`))), { shade: "none", fill: 1.8, deep: 0, edge: 0.6 });
  k.ink(["-80,-49 -73,-52 -67,-49", "-106,-43 -102,-43", "-62,-46 -56,-40 -56,-32"], { width: 0.8 }); k.dot(-73, -47, 2); k.dot(-73.4, -47, 0.9, 1, true);
  /* The sea. */
  k.ink(["-112,66 -100,60 -90,68 -78,62 -66,70", "-50,78 -38,72 -26,80 -14,74 -2,82 10,76", "24,66 36,60 46,68 58,62"], { width: 1 });
}
