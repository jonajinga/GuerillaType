/* The Serpent, for Star by Star: its story and its picture. */
import { T } from "../constellations-draw.js";
import { within, scales } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Ser", `
  b A sickness had come to Rome, and no doctor could end it.
  g The oracle told the Romans to send for the son of Apollo.
  k They sailed to Epidaurus to ask for Aesculapius, the healer.
  i Many there did not want to part with him.
  d That night he came to a Roman in a dream,
  a and said that he would take the shape of a serpent.
  e In the morning a great golden serpent rose up in the temple.
  m He looked back at his old altars,
  n and went down through the city to the ship.
  x He laid his neck on the stern and looked at the blue water.
  h At Rome he chose an island in the river for his home,
  q and the sickness came to an end.`,
  "In the Serpent are the Pillars of Creation, towers of gas and dust where new stars are made. They are about 7,000 light-years away.");

/* A great serpent with a crest, in long folds. */
export function draw(k) {
  const L = [[-116, -30, 0.8], [-104, -22, 3], [-87, -10, 5], [-70, 2, 6.6], [-55, 17, 8], [-39, 40, 9], [-20, 57, 9.8], [-2, 52, 10.4], [8, 34, 10.8], [10, 10, 11], [14, -14, 11], [28, -26, 11], [42, -16, 11], [44, 8, 11], [47, 30, 11], [60, 38, 11], [74, 24, 10.8], [77, 0, 10.2], [82, -22, 9.4], [78, -44, 9]];
  k.solid([T(L)], { deep: 0.9, lean: 40 }); k.ink(scales(L.slice(1), 66).map((q) => T(q.map(([x, y]) => [x, y, 0.35]))), { width: 0.6, alpha: 0.75 });
  /* The head, from above and a little to the side. */
  const h = within(k, 75, -52, 1.02, -112);
  h.solid([h.P("-14,-10 -22,-24! -6,-18 -2,-32! 8,-18 20,-26! 18,-12 8,-6")], { deep: 0.4, lean: 80, shade: "none", fill: 1.4 });
  h.solid([h.P("-16,10 -20,0 -14,-12 0,-16 14,-13 28,-7 38,0 36,7 22,11 4,14")], { deep: 0.7, lean: 20 });
  h.ink(["16,8 28,5 37,2", "-10,-2 -2,2 -4,10", "30,-3 33,-2", "6,-10 13,-10 18,-6"], { width: 0.8 }); h.dot(12, -5.6, 2.3); h.dot(12.4, -5.6, 1, 1, true);
  h.ink(["38,3 50,4", "50,4 60,-2", "50,4 60,11"], { width: 1 });
}
