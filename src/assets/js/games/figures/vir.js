/* The Maiden, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { feathers, within, head, fist } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Vir", `
  n In the first age of the world, no one needed a law or a judge.
  b It was always spring, and grain grew in fields no one had plowed.
  h Honey dripped from the green oaks.
  g In the second age came winter, and people first lived in houses.
  d The third was fierce, and quick to go to war.
  e The last was the age of iron, and of lies and theft.
  q Men dug up iron and gold, and went to war with both.
  a One after another the gods went away.
  i The last of them to go was the maiden Astraea.
  m Some call her Justice, and put the Scales in her hands.
  z In the sky she holds an ear of wheat,
  t and at night she still lets people see her.`,
  "Among her stars is a crowd of some 2,000 galaxies. The greatest of them, M87, holds several trillion stars.");

/* The Maiden, winged, with an ear of wheat. She lies along the sky, as her
   stars do. */
export function draw(k) {
  /* The far wing. */
  k.solid(feathers([[52, -22], [30, -26], [14, -22]], [[60, -92], [8, -92], [-34, -66]], 11, 5), { deep: 0.4, far: true });
  /* The gown to the feet. */
  k.solid([T("-84,22,4.6 -98,26,4 -108,18,2.6"), T("-82,4,4.6 -98,4,4 -108,-4,2.6")], { deep: 0.4 });
  k.solid([P("66,-18 58,-24 40,-18 22,-16 6,-22 -20,-22 -52,-14 -80,-10 -94,-8! -90,0 -95,8! -90,14 -96,20! -89,27 -94,36! -70,34 -40,32 -14,30 6,22 22,12 40,16 58,20 66,14")], { deep: 1.15, lean: 8 });
  k.ink(["18,-12 -20,-14 -84,-3", "16,-4 -24,-2 -86,10", "18,4 -16,12 -88,22", "14,12 -20,22 -86,30", "60,-14 40,-6 22,-4", "58,14 42,6 24,4", "-30,-18 -50,-4 -70,0", "-26,26 -48,18 -70,24"], { width: 0.85 });
  k.solid([T("20,-17,2.7 17,-2,3 20,13,2.7")], { shade: "none", fill: 1.5, deep: 0.3 });
  k.solid([T("60,-2,7 74,-6,6.6")], { deep: 0.4 });
  /* The near wing. */
  k.solid(feathers([[56, -14], [36, -18], [20, -14]], [[34, -106], [-16, -88], [-44, -50]], 13, 5.6), { deep: 0.5 }); k.solid(feathers([[58, -12], [38, -16], [22, -13]], [[38, -62], [6, -56], [-10, -36]], 11, 5), { deep: 0.4 }); k.solid([T("60,-12,5.4 40,-19,6.4 20,-14,4.4")], { deep: 0.4 });
  /* One hand to her side, and the other with the wheat. */
  k.solid([T("58,15,7.4 40,34,6.2 24,40,5.4 4,42,3.8")], { deep: 0.5 }); k.ink(["44,24 36,30"], { width: 0.8 });
  k.ink(["22,34 -2,44 -34,50 -62,62"], { width: 1.7, even: true });
  for (let i = 0; i < 7; i++) { const x = -14 - i * 7, y = 46 + i * 2; k.solid([T([[x, y - 1, 0.8], [x - 6, y - 7, 3], [x - 13, y - 8, 0.6]]), T([[x - 2, y + 2, 0.8], [x - 7, y + 8, 3], [x - 14, y + 10, 0.6]])], { shade: "none", deep: 0.2, fill: 1.5 }); k.ink([`${x - 12},${y - 8} ${x - 22},${y - 13}`, `${x - 13},${y + 10} ${x - 23},${y + 15}`], { width: 0.6 }); }
  k.solid([T("-60,60,1 -70,64,3.2 -80,66,0.6")], { shade: "none", deep: 0.2, fill: 1.5 }); fist(k, 2, 42, 180, 1);
  head(within(k, 91, -13, 0.72, 84), { hair: "long", band: true });
}
