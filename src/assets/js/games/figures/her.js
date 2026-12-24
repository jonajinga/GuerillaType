/* Hercules, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { within, head, fist, person } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Her", `
  g Juno grew tired of giving him orders before he tired of them.
  b He crushed the lion of Nemea in his arms.
  d When he cut a head from the Hydra, two grew in its place,
  a but he killed it all the same.
  z He beat the boar that laid Arcadia waste,
  e and took a great bull by the horns.
  p In Thrace there were horses that were fed on human flesh.
  h He killed them, and their master too.
  r He won a belt worked with gold from the river Thermodon,
  q and the apples that a sleepless dragon guarded.
  i He drove off the cattle of Geryon, who had three bodies,
  s and was not afraid of Cerberus, the dog with three heads.
  t For a while he even held up the sky,
  f and his neck did not give way.`,
  "With binoculars you can find a small patch of light in him. It is M13, a swarm of more than 100,000 stars.");

/* Hercules on one knee, with the club and the apples. He is upside down in
   the sky, and so here. */
export function draw(k) {
  /* The lion's skin hangs behind him. */
  k.solid([P("-14,40 -36,30 -48,8 -44,-14 -56,-22! -40,-26 -30,-12 -20,8 0,24 30,34 52,36 66,20 70,-6 84,-14! 78,4 78,26 62,48 44,56")], { shade: "fur", lean: 100, deep: 0.7 });
  /* The club. */
  k.solid([T("74,72,3.6 86,92,4.6 98,114,7 106,134,9.4 109,142,9")], { deep: 0.8, lean: 60 }); k.ink(["80,84 92,106 100,128", "88,88 98,108 108,130"], { width: 0.8 }); for (const [x, y] of [[96, 118], [104, 126], [103, 138], [92, 104]]) k.dot(x, y, 1.3, 0.8);
  person(k, { sl: [41, 46], sr: [-14, 34], hl: [22, -40], hr: [-8, -34], al: [[66, 58], [78, 78]], ar: [[-46, 48], [-72, 26]], ll: [[46, -86], [90, -74], [98, -90]], lr: [[-56, -44], [-34, -90], [-50, -100]], dress: "bare", s: 1.08, neck: [-4, 66] });
  k.solid([P("26,-32! 8,-26 -12,-26! -20,-40 -34,-52! -12,-60 10,-56 34,-66! 40,-54 34,-42")], { shade: "fur", lean: 70, deep: 0.7 }); k.ink(["-10,-30 8,-31 26,-36"], { width: 1.1 });
  fist(k, 78, 78, 60, 1.1);
  /* The bough of golden apples. */
  k.ink(["-62,34 -78,20 -96,2 -104,-20", "-82,16 -98,18 -110,12", "-92,6 -88,-10 -92,-20"], { width: 1.5, even: true });
  for (const [x, y, a] of [[-84, 26, 200], [-104, 24, 150], [-76, 4, -40], [-108, -6, 190], [-98, -30, 250], [-84, -16, -30]]) k.solid([E(x, y, 7, 2.6, a)], { shade: "none", deep: 0.2, fill: 1.1 });
  for (const [x, y] of [[-94, 28], [-114, 10], [-88, -24], [-108, -26]]) { k.solid([E(x, y, 6.6, 6.2)], { deep: 0.5, fill: 1.5 }); k.ink([`${x - 2},${y - 5} ${x},${y - 2}`], { width: 0.6 }); }
  fist(k, -73, 26, 200, 1.1);
  const h = within(k, -8, 82, 0.86, 186); head(h, { beard: true });
}
