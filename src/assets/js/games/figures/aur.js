/* The Charioteer, for Star by Star: its story and its picture. */
import { T } from "../constellations-draw.js";
import { within, head, fist, person } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Aur", `
  a Erichthonius was an early king of Athens, and he was lame.
  b He needed an easy way to go about,
  q so he made the first chariot with four horses.
  Tau:b Zeus so admired his skill that he gave him a place in the sky.
  i Most old maps show him with a whip, but with no chariot.
  h A goat leans on his shoulder, and her kids lie on his wrist.
  e Some say that she is the goat who nursed Zeus.`,
  "The goat is the bright star Capella. The small stars close beside her are the Kids.");

/* The Charioteer, with his whip, the goat and her kids. */
export function draw(k) {
  /* The whip. */
  k.solid([T("-64,2,2 -70,-26,1.8 -78,-54,1.4")], { deep: 0.3 }); k.ink(["-78,-54 -92,-84 -112,-88 -118,-66 -106,-46 -112,-22 -124,-10"], { width: 1.4, even: true });
  person(k, { sl: [-44, -70], sr: [12, -72], hl: [-28, -2], hr: [2, -2], al: [[-74, -40], [-64, -4]], ar: [[42, -34], [14, -22]], ll: [[-20, 46], [0, 92], [-18, 100]], lr: [[42, 18], [64, 62], [82, 62]], far: ["lr"], hem: 0.75 });
  k.ink(["-46,-62 -18,-34 0,-6", "6,-64 -16,-36 -28,-8"], { width: 1.3 });
  fist(k, -64, -2, 90, 1);
  /* The goat on his shoulder. */
  const fur = { shade: "fur", lean: 24, deep: 0.7 };
  k.solid([T("22,-60,4.4 14,-44,3.4 10,-34,2.6"), T("48,-54,4.6 54,-38,3.2 50,-28,2.6")], { ...fur, far: true });
  k.solid([T("18,-72,11 34,-68,12.6 52,-64,11"), T("18,-74,8 14,-88,6.4 14,-98,6"), T("58,-66,4 66,-74,3.2 68,-82,1.4")], fur);
  k.solid([T("14,-100,7 4,-96,5.4 -5,-92,3.6"), T("20,-102,2.6 30,-100,3 36,-94,1")], { ...fur, lean: 160 }); k.solid([T("12,-106,2.6 18,-118,2.2 30,-124,1.6 40,-118,0.7"), T("8,-105,2.4 12,-118,2 22,-128,1.5 32,-126,0.7")], { deep: 0.4, shade: "none", fill: 1.3 });
  k.ink(["-1,-88 -2,-80", "2,-88 2,-79", "5,-89 6,-81"], { width: 0.7 }); k.dot(9, -100, 1.3); k.ink(["-6,-91 -2,-90"], { width: 0.7 });
  /* The kids on his arm. */
  for (const [x, y, z, d] of [[52, -42, 0.8, 8], [34, -20, 0.8, -6]]) { const c = within(k, x, y, z, d); c.solid([c.T("-14,0,7 2,-2,7.6 14,0,6"), c.T("-12,2,3 -16,12,2 -14,18,1.8"), c.T("12,2,3 15,12,2 12,18,1.8"), c.T("13,-3,5 19,-12,4.4")], { shade: "fur", lean: 10, deep: 0.5 }); c.solid([c.T("19,-13,5 27,-10,3.6 32,-8,2.4"), c.T("16,-16,1.8 9,-20,2.2 5,-18,0.7"), c.T("20,-17,1.4 20,-23,0.8")], { shade: "none", deep: 0.3 }); c.dot(23, -13, 1.1); }
  k.solid([T("44,-32,5.6 30,-24,5.4 14,-20,4")], { deep: 0.4 }); fist(k, 11, -20, 180, 1);
  head(within(k, -17, -112, 0.84, 0, true), { band: true });
}
