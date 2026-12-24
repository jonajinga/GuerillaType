/* The Great Bear, for Star by Star: its story and its picture. */
import { T, E } from "../constellations-draw.js";
import { claws } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("UMa", `
  a Callisto lived in the mountains of Arcadia,
  b and hunted there with the goddess Artemis.
  g When she was to have a child by Zeus, the goddess was angry,
  d and turned the huntress into a bear.
  e The bear had a son, and his name was Arcas.
  z Goatherds caught them both, and gave them to her father.
  h Some time later she walked into a holy place of Zeus.
  o No one was allowed in, but how could a bear know the law?
  u The people came to kill her, and her own son was with them.
  q Zeus saved her, and set her among the stars.
  i Homer says that she turns in one place,
  k and never goes down into the sea.
  c A goddess told Odysseus to keep her on his left
  y as he sailed for home.
  l The first two stars you lit point to the North Star.
  m Follow them on any clear night,
  n and you will know which way is north.`,
  "Seven of her stars are the Big Dipper. Homer says that people called the Bear the Wagon too.");

export function draw(k) {
  const fur = (lean, deep = 1) => ({ shade: "fur", lean, deep });
  k.solid([T("32,-28,16 40,-8,11 43,6,8.6 50,15,7 58,17,5.6")], { ...fur(70), far: true });
  k.solid([T("-6,-10,17 6,10,13 20,22,9.6 32,26,8 42,25,7.4 48,27,5.8")], fur(40)); k.ink(claws(47, 25, 1), { width: 1.1 });
  k.solid([T("-24,-34,10 -36,-39,8 -50,-41,6.6 -64,-42,5.8 -77,-37,5.4 -88,-29,4.6 -93,-24,2.6")], fur(190, 0.6));
  k.solid([T("-24,-24,20 0,-34,25 24,-38,29 44,-44,24 57,-51,18"), T("-20,-18,21 -20,4,16 -14,24,11 -9,42,8 -6,56,7.6 2,63,7.2 9,64,5.6"), T("44,-32,19 57,-18,12.6 70,-10,9.4 82,-9,8 92,-8,6.2"), T("52,-50,18 64,-58,14.6 75,-60,10.6 85,-60,8 93,-58,6"), E(60, -73, 5.8, 6.8, -14), E(70.5, -72.5, 5, 5.8, 16)], fur(28, 1.1));
  k.ink([...claws(9, 62, 1), ...claws(92, -10, 1)], { width: 1.1 });
  k.ink(["38,-60 32,-46 36,-28 48,-16", "-8,-46 -4,-28 -8,-8 0,8", "-30,-2 -22,10 -20,26", "30,-14 14,-10 2,-14", "57,-74 60,-77 63,-73", "68,-73 71,-76 73,-72", "78,-54 86,-53.4 94,-54.6", "80,-66 84,-67.4 88,-66", "57,-44 66,-46 74,-51"]);
  k.dot(80, -62.6, 1.7); k.dot(79.6, -62.8, 0.8, 1, true); k.solid([E(95, -60.4, 3, 2.5, -10)], { shade: "none", fill: 0.2 });
}
