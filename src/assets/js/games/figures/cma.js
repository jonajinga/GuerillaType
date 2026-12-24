/* The Great Dog, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { tale } from "../constellations-rules.js";

export const story = tale("CMa", `
  b Mirzam, the announcer, rises just before Sirius.
  a Sirius is the brightest star in the night sky.
  g The Greeks long ago called this Orion's dog,
  i or Laelaps, a hound that belonged to Cephalus.
  o He ran so fast that Jupiter set him in the sky.
  d In old Egypt, when Sirius came up just before the summer sun,
  e the new year began, and the Nile started to rise.
  h The Romans blamed the star for the heat of the dog days.`,
  "Sirius has a companion, the small, faint remains of a star that used up its fuel. The two go around each other every 50 years.");

/* The Great Dog, up on his hind legs behind his master, with Sirius at his
   mouth and Mirzam on the paw he reaches with. */
export function draw(k) {
  /* The far legs. */
  k.solid([T("-2,-22,11 22,-12,8 42,-12,5.8 58,-3,5 66,-1,4.6")], { deep: 1 });
  k.solid([T("-34,40,17 -52,58,11.5 -52,76,7.4 -64,94,5.4 -56,108,4.6 -44,110,4.4")], { deep: 1 });
  k.ink(["60,-5 68,-3", "60,-1 67,1", "-48,107 -40,109", "-49,111 -41,112"], { width: 0.8 });
  /* The tail. */
  k.solid([T("-44,44,6 -56,58,5.6 -71,70,5.2 -88,72,4.6 -101,62,3.6 -104,48,2.4 -98,38,1.2")], { shade: "fur", lean: 40, deep: 0.5 });
  k.ink(["-58,62 -72,74 -88,76", "-92,68 -101,58 -101,46"]);
  /* The body, long in the back and deep in the chest, and the near legs. */
  k.solid([P("-24,-60 -8,-52 6,-42 14,-26 12,-6 2,12 -6,30 -8,48 -20,60 -38,60 -50,48 -50,30 -44,10 -42,-12 -40,-34 -36,-52"), T("4,-32,13 28,-34,9 48,-32,6.4 62,-41,5.2 71,-44,5"), T("-28,44,19 -13,62,13.5 -15,76,8.6 -30,94,6 -24,109,5.2 -10,112,5")], { shade: "fur", lean: 78, deep: 0.85 });
  k.ink(["8,-20 2,-2 -8,14", "-2,-30 -8,-8 -16,12", "-14,-34 -20,-12 -26,8", "-30,-40 -34,-16 -36,4", "-10,34 -22,40 -36,38", "-6,54 -14,46 -26,46", "-20,70 -12,66 -6,70", "-28,90 -22,96", "18,-40 26,-32 24,-24", "44,-37 48,-31", "-40,20 -42,34 -46,44"]);
  k.ink(["70,-49 78,-47", "71,-44 79,-43", "70,-40 77,-39", "-14,108 -4,110", "-14,112 -4,113"], { width: 0.8 });
  /* The head: the ear is laid back, and the mouth is open to the star. */
  k.solid([P("-40,-58 -38,-72 -28,-80 -16,-79 -8,-72 4,-68 16,-65 20,-61 17,-57! 6,-56 0,-54 8,-51 13,-48! 6,-45 -6,-46 -16,-44 -26,-46 -36,-50")], { shade: "fur", lean: 12, deep: 0.4 });
  k.solid([P("-26,-76 -38,-74 -50,-64 -56,-50! -44,-52 -34,-60 -25,-68")], { shade: "fur", lean: 130, deep: 0.9 });
  k.ink(["-32,-71 -42,-64 -50,-55", "-15,-71 -10,-70 -7,-67 -13,-67 -15,-71", "0,-56 -6,-57 -10,-54", "2,-62 10,-61", "-20,-62 -16,-56 -18,-50", "4,-54 2,-51"]); k.dot(-11, -69, 1.3, 1); k.dot(18, -62, 2, 1);
  k.ink(["4,-54.6 6,-52.6", "8,-56 9,-53.8", "12,-56.4 12.6,-54.4"], { width: 0.8 });
  /* The collar. */
  k.solid([T("-40,-46,3.4 -28,-39,3.6 -12,-38,3.4")], { shade: "none", fill: 0.95 }); for (const [x, y] of [[-35, -43], [-26, -39], [-16, -38]]) k.dot(x, y, 1.1, 0.9);
}
