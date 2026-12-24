/* The Herdsman, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { within, head, fist, person } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Boo", `
  a Farmers once told the season by Arcturus, his bright star.
  e Sixty days after midwinter it rose from the sea at dusk,
  d and that was the time to prune the vines.
  b When dawn found it in the sky, the grapes were ripe.
  g They lay ten days in the sun, and five in the shade,
  r and on the sixth the juice was drawn off into jars.
  h Odysseus watched the Herdsman too, to steer his raft by night.`,
  "Arcturus is the fourth brightest star in the sky. Its light takes about 37 years to reach us.");

/* A herdsman with his crook, and a sickle for the grapes. */
export function draw(k) {
  k.solid([T("-128,-112,2 -126,-126,2.4 -114,-134,2.6 -102,-126,2.8 -103,-112,2.8 -101,-60,2.8 -92,10,2.8 -82,84,2.6")], { deep: 0.3 }); k.ink(["-100,-50 -92,8 -84,70"], { width: 0.6 });
  const b = person(k, { sl: [-60, -31], sr: [-4, -57], hl: [-22, 17], hr: [4, 5], al: [[-86, -16], [-100, -46]], ar: [[28, -76], [44, -108]], ll: [[4, 54], [24, 96], [42, 104]], lr: [[40, 34], [62, 78], [82, 80]], far: ["lr"], hem: 0.66 });
  /* His cloak, pinned at one shoulder and blown back. */
  k.solid([P("-66,-34 -44,-46 -16,-46 4,-60! 10,-44 -6,-28 -34,-20 -56,-8! -70,6 -82,30! -88,14 -98,22! -92,-6 -80,-24")], { deep: 0.9, lean: 70 }); k.ink(["-60,-32 -72,-12 -84,18", "-50,-36 -30,-34 -2,-50", "-66,-22 -78,0 -92,16"], { width: 0.8 }); k.solid([E(3, -53, 3.4, 3.4)], { shade: "none", fill: 1.6, deep: 0.2 });
  fist(k, -100, -50, -30, 1);
  k.solid([T("40,-104,2 48,-118,2.2 52,-124,2"), P("50,-122 60,-136 80,-140 96,-128 100,-110! 90,-122 76,-128 62,-124 55,-116!")], { deep: 0.35, shade: "none", fill: 1.3 }); k.ink(["58,-128 76,-134 92,-122"], { width: 0.6 }); fist(k, 46, -110, -70, 1);
  const h = within(k, -45, -86, 0.8, -22); head(h, { beard: true });
  /* A traveler's hat. */
  h.solid([h.P("-32,-10 -16,-18 0,-20 16,-17 32,-8! 18,-9 0,-12 -18,-10"), h.P("-16,-16 -14,-28 -4,-34 8,-32 15,-24 16,-15")], { deep: 0.6, lean: 30 }); h.ink(["-15,-19 0,-22.6 16,-18"], { width: 0.8 });
}
