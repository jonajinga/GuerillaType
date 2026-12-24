/* Cepheus, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { within, head, fist, person } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Cep", `
  a Cepheus was king of the Ethiopians.
  b The god Ammon made the king's daughter pay for her mother's words.
  g He could only weep, and hold her where she was chained to a rock.
  i Perseus said that he would save her if he might marry her,
  z and the king said yes, and promised him the kingdom too.`,
  "The pole of the sky moves slowly among the stars. About the year 7500 it will be near Alderamin, the king's brightest star.");

/* King Cepheus in his robe and crown. He stands on his head in the sky, and
   so here. */
export function draw(k) {
  k.solid([T("88,28,2.4 84,-10,2.4 78,-52,2.2")], { deep: 0.3 }); k.solid([E(89, 34, 6, 6), P("84,40 89,56! 94,40")], { deep: 0.3, fill: 1.5 });
  k.solid([T("-34,-88,4.8 -44,-96,4.4 -56,-96,2.8"), T("4,-90,4.8 0,-100,4.4 -10,-104,2.8")], { deep: 0.4 });
  person(k, { sl: [40, 42], sr: [-34, 26], hl: [20, -28], hr: [-18, -34], al: [[72, 38], [84, 2]], ar: [[-64, 44], [-84, 72]], dress: "robe", hem: 1.92, s: 1.06 });
  /* A mantle over both shoulders. */
  k.solid([P("44,54 14,44 -36,36! -52,20 -50,-20 -62,-58! -46,-54 -38,-14 -26,14 4,26 26,28 34,-4 34,-46 46,-58! 56,-10 58,30")], { deep: 0.8, lean: 78 }); k.ink(["48,40 48,0 42,-46", "-42,24 -44,-14 -54,-50", "38,46 12,38 -30,30"], { width: 0.8 });
  for (const [x, y] of [[-24, -78], [-10, -80], [4, -80], [18, -79]]) k.solid([E(x - 5, y, 2.6, 2.6)], { shade: "none", fill: 1.7, deep: 0.1, edge: 0.7 });
  fist(k, 85, 0, 80, 1.05); k.solid([E(-87, 77, 6.4, 4.6, 130), T("-88,80,1.8 -96,88,1.4"), T("-91,77,1.8 -100,83,1.4"), T("-84,82,1.8 -88,93,1.4"), T("-82,76,1.8 -78,86,1.5")], { deep: 0.3 });
  const h = within(k, -7, 84, 0.86, 190); head(h, { beard: true, cap: true, band: true });
}
