/* The Little Bear, for Star by Star: its story and its picture. */
import { T, E } from "../constellations-draw.js";
import { claws } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("UMi", `
  a The North Star is the tip of the Little Bear's tail.
  d It hardly moves, and the other stars seem to go around it.
  e The sailors of Phoenicia steered by the Little Bear,
  z while the Greeks still looked to the Great Bear.
  b Then a wise man named Thales, they say,
  g told the Greeks that the small one was the better guide.`,
  "Homer and Hesiod never speak of the Little Bear. The Greeks had no such constellation until about 600 B.C.");

/* The Little Bear, whose long tail ends in the pole star. */
export function draw(k) {
  const fur = (lean, deep = 1) => ({ shade: "fur", lean, deep });
  k.solid([T("-10,-102,3 -16,-82,5.4 -23,-60,7 -29,-34,8.2 -29,-12,9.2 -22,14,10.4 -10,36,12")], fur(100, 0.7)); k.ink(["-13,-88 -21,-62 -26,-30", "-24,-20 -20,8 -10,30"], { width: 0.8 });
  k.solid([T("0,62,13 -10,82,9.4 -8,100,7.2 2,106,5.4"), T("48,64,12 58,86,8.4 58,102,6.6 68,106,5")], { ...fur(80), far: true });
  k.solid([T("-6,48,20 14,54,23 36,56,21 52,48,16"), T("8,62,17 6,84,11 12,102,8 24,108,5.8"), T("42,60,15 38,84,9.8 42,102,7.6 54,108,5.6")], fur(24)); k.ink([...claws(24, 107, 1), ...claws(54, 107, 1)], { width: 1 });
  k.ink(["-14,44 -4,62 -2,72", "28,62 32,76 30,90", "20,42 34,44 46,38"], { width: 0.8 });
  k.solid([T("50,48,15 64,36,13")], fur(-40, 0.7));
  k.solid([E(56, 14, 6, 6.6, -20), E(80, 14, 6, 6.6, 20)], fur(40, 0.4)); k.solid([E(70, 28, 17, 15.6, 8), T("76,34,9 88,38,7.4 95,39,5.4")], fur(20, 0.7));
  k.solid([E(98, 36, 3.8, 3, 10)], { shade: "none", fill: 1.7, deep: 0.1 }); k.dot(76, 26, 1.7); k.dot(88, 28, 1.5); k.ink(["72,22 76,20.6 80,22", "92,43 86,46 80,44", "57,14 57,18", "80,13 80,17"], { width: 0.8 });
}
