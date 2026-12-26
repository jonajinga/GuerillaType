/* The Sea Goat, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { scales, within } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Cap", `
  a The giant Typhoeus came up out of the earth, and the gods ran.
  b They ran until they came to Egypt and the Nile.
  y There they hid in the shapes of animals.
  w Jupiter became a ram, and Juno a cow as white as snow.
  z Diana hid as a cat, and Apollo as a crow.
  e Pan jumped into the river in a panic,
  d and was half changed into a fish.
  g So the Sea Goat has the head and body of a goat,
  i and the tail of a fish.
  q A Syrian seal and a Babylonian gem show him the same way.`,
  "In the Sea Goat is Messier 30, a ball of mostly old stars about 27,500 light-years away. It formed about 13 billion years ago.");

/* A goat in front, and a fish behind. */
export function draw(k) {
  const L = [[4, 4, 27], [-20, 10, 24], [-42, 14, 18], [-62, 6, 13], [-76, -8, 9.6], [-80, -24, 7]];
  /* The fluke, and a fin along the back. */
  k.solid([P("-86,-20 -104,-28 -118,-46 -118,-64! -106,-50 -94,-46 -86,-58! -80,-70 -66,-80! -66,-60 -62,-44 -66,-28 -74,-18")], { deep: 0.6, lean: 100 });
  k.ink(["-84,-26 -100,-38 -114,-58", "-80,-30 -90,-40 -92,-46", "-76,-28 -76,-48 -69,-72"], { width: 0.85 });
  k.solid([P("-6,-22 -16,-40! -24,-26 -38,-38! -42,-16 -54,-22! -54,-6 -34,-4")], { deep: 0.5, lean: 80 }); k.ink(["-15,-34 -14,-20", "-35,-32 -32,-14", "-50,-18 -46,-8"], { width: 0.8 });
  /* The far leg. */
  k.solid([T("34,14,10 54,30,7.4 48,50,5 38,62,3.6")], { deep: 0.6, far: true });
  k.solid([T(L)], { deep: 0.9, lean: 30 }); k.ink(scales(L.slice(1), 22).map((q) => T(q.map(([x, y]) => [x, y, 0.35]))), { width: 0.6, alpha: 0.75 });
  /* Chest, neck, and the near leg. */
  k.solid([T("0,4,26 24,0,24 44,-14,18 58,-30,13.4")], { shade: "fur", lean: 220, deep: 0.8 });
  k.solid([T("26,12,12 34,30,8.6 24,44,6 16,58,4.4")], { shade: "fur", lean: 110, deep: 0.6 });
  k.solid([P("11,54 21,56 22,66! 8,66!"), P("33,58 42,61 42,70! 29,70!")], { deep: 0.4, shade: "none", fill: 0.7 });
  k.ink(["-4,-20 4,-6 0,20", "44,-26 52,-12 46,2", "36,-20 42,-6 36,10", "30,16 36,28 28,40"], { width: 0.8 });
  /* The head, with its beard and its long horns. */
  const h = within(k, 72, -44, 1, -6);
  h.solid([h.T("-4,-12,4.8 -8,-34,4.4 -22,-52,3.4 -40,-58,0.8")], { deep: 0.4, shade: "none", fill: 0.85 });
  h.solid([h.P("-10,-6 -24,-4 -34,4! -22,6 -8,2")], { deep: 0.5 });
  h.solid([h.P("-12,8 -12,-6 -4,-15 8,-13 18,-3 30,5 35,12 32,19 22,20 10,18 0,20")], { shade: "fur", lean: 30, deep: 0.6 });
  h.solid([h.P("12,18 24,20 22,32 15,46! 13,34 7,26")], { shade: "fur", lean: 95, deep: 0.5 });
  h.solid([h.T("4,-12,5 4,-34,4.6 -8,-54,3.6 -26,-64,0.8")], { deep: 0.3, shade: "none", fill: 1.15 });
  h.ink(["-1,-20 8,-21", "-1,-28 9,-29", "-2,-36 8,-39", "-6,-44 4,-48", "-12,-51 -5,-57", "24,16 32,15", "30,9 32,11", "4,-6 9,-8 13,-4"], { width: 0.8 }); h.dot(9, -3.6, 1.9); h.dot(9.3, -3.6, 0.8, 1, true);
  /* The river. */
  k.ink(["-96,62 -84,56 -74,64 -62,58 -50,66", "-34,54 -22,48 -10,56 0,52", "-20,78 -8,72 4,80 16,74 28,82", "56,74 68,68 78,76 90,70"], { width: 1 });
}
