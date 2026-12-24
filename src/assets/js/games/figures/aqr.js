/* The Water Bearer, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { within, head, fist, person } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Aqr", `
  e Some say that the Water Bearer is Deucalion.
  b In his time a flood covered all but the top of one mountain.
  a People rowed where they had plowed, and caught fish in the elms.
  g Dolphins swam in the woods, and wolves among the sheep.
  z Birds looked for land until they fell into the sea.
  h One little boat came to rest on Mount Parnassus,
  q with Deucalion in it, and Pyrrha his wife.
  l Triton blew his great shell, and the waters turned back.
  t There was no one left on earth but those two,
  d and Deucalion wept to find it so quiet.`,
  "In the Water Bearer is the Helix, a ring of gas thrown off by a dying star. It looks nearly half as wide as the full moon, but it takes binoculars and a dark sky to see it.");

/* The Water Bearer. */
export function draw(k) {
  /* A cloth from the far hand. */
  k.solid([P("88,6 98,12 96,30 104,50! 94,46 90,60! 84,46 74,50! 80,30 80,14")], { deep: 0.6, lean: 80 }); k.ink(["90,16 88,34 90,52", "94,16 96,34 100,46"], { width: 0.8 });
  person(k, { sl: [-17, -40], sr: [32, -18], hl: [-10, 28], hr: [18, 34], al: [[-40, -8], [-56, -28]], ar: [[62, 2], [87, 10]], ll: [[-30, 74], [-24, 116], [-44, 120]], lr: [[34, 78], [30, 120], [48, 124]], far: ["lr", "ar"], hem: 0.7, neck: [18, -50] });
  fist(k, 88, 10, 30, 1);
  /* The water, from the jar to the ground. */
  const water = [[-74, -44, 4], [-88, -32, 6], [-92, -6, 7.4], [-88, 20, 8.6], [-92, 46, 10], [-86, 70, 11], [-92, 92, 9]];
  k.solid([T(water)], { deep: 0.6, lean: 90, fill: 1.2 }); k.ink([-4, 0, 4].map((o) => water.slice(1).map(([x, y]) => `${x + o},${y}`).join(" ")), { width: 0.9 });
  k.solid([P("-128,102 -112,94 -92,92 -66,94 -48,102 -56,112 -82,116 -110,114")], { deep: 0.5, fill: 1.1, lean: 4 }); k.ink(["-116,102 -100,98 -84,103 -66,99", "-104,108 -90,105 -74,109"], { width: 0.9 });
  /* The jar. */
  const j = within(k, -55, -46, 0.62, -74); j.solid([j.T("-12,-24,2.6 -26,-16,2.4 -24,2,2.4"), j.T("12,-24,2.6 26,-16,2.4 24,2,2.4")], { deep: 0.3 }); j.solid([j.P("-13,-34! 13,-34! 9,-22 24,-6 26,14 14,34 8,40! -8,40! -14,34 -26,14 -24,-6 -9,-22")], { deep: 1, lean: 20 }); j.solid([j.T("-14,-34,3 14,-34,3")], { deep: 0.2, fill: 1.4, shade: "none" }); j.ink(["-23,-2 0,4 23,-2", "-25,8 0,14 25,8", "-20,3 -12,9 -6,5 0,11 6,5 12,9 20,3"], { width: 0.8 });
  k.solid([T("-17,-40,8.6 -32,-20,7.4 -40,-8,6.2 -50,-18,5.8 -57,-30,4")], { deep: 0.5 }); fist(k, -58, -33, -70, 1);
  head(within(k, 20, -68, 0.84, 18, true), {});
}
