/* The Crab, for Star by Star: its story and its picture. */
import { T, P } from "../constellations-draw.js";
import { within } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Cnc", `
  a Hercules was fighting the Hydra in the marsh of Lerna,
  d when a crab came and pinched his toes.
  g He crushed it.
  i Juno lifted the crab up to the sky.
  b No other figure of the zodiac stands out so little.`,
  "In the Crab is the Beehive, about 1,000 stars made from one cloud of gas. It is one of the nearest clusters of its kind, about 600 light-years away.");

/* A crab, seen from above, with its claws toward you. */
export function draw(k) {
  /* Four legs to a side, the last of them raised to the farthest star. */
  const legs = [
    ["22,-32,6 44,-54,5.2 42,-78,3.6 30,-94,1", "-36,-34,6 -50,-56,5 -38,-76,3.6 -20,-90,1.2"],
    ["32,-22,6.4 62,-38,5.4 74,-62,3.6 70,-80,1", "-52,-24,6.4 -80,-38,5.4 -92,-60,3.6 -90,-78,1"],
    ["36,-8,6.6 70,-12,5.6 92,-28,3.6 98,-46,1", "-56,-8,6.6 -90,-10,5.6 -110,-24,3.6 -116,-42,1"],
    ["34,6,6.4 66,16,5.4 88,14,3.6 102,4,1", "-54,6,6.4 -84,18,5.4 -106,18,3.6 -120,8,1"],
  ];
  k.solid(legs.flat().map((t) => T(t)), { deep: 0.55, lean: 70, fill: 0.95 });
  k.ink(["42,-54 46,-48", "-50,-58 -54,-50", "62,-42 60,-33", "-80,-42 -78,-33", "71,-17 69,-7", "-90,-15 -89,-5", "66,11 65,21", "-84,13 -85,23"], { width: 0.9 });
  /* The arms and the claws. */
  for (const [arm, x, y, d, f, s] of [["-40,14,9 -66,26,8.6 -66,44,8", -58, 56, 152, false, 1], ["20,16,9 50,28,8.8 56,50,8.4", 54, 68, 206, true, 1.16]]) {
    k.solid([T(arm)], { deep: 0.6, lean: 20 }); const c = within(k, x, y, s, d, f);
    c.solid([c.P("-12,12 -18,-4 -14,-20 -4,-34 6,-44! 4,-30 4,-18! 8,-12 13,-2 10,12")], { deep: 0.8, lean: 60 });
    c.solid([c.P("6,-4 12,-16 16,-30 13,-42! 7,-32 3,-20 3,-8")], { deep: 0.5, lean: 60 });
    c.ink(["-10,4 -11,-10 -5,-24", "4,-16 1,-14", "5,-24 2,-23", "5,-32 3,-31", "-6,10 2,6 9,8"], { width: 0.8 });
  }
  /* The shell. */
  k.solid([T("-22,22,2.6 -24,33,3.4"), T("0,22,2.6 2,33,3.4")], { deep: 0.2, shade: "none", fill: 1.3 });
  k.solid([P("-10,-42 14,-38 34,-26 42,-8! 36,4 26,16 10,24 0,20 -10,24 -20,20 -32,24 -46,16 -56,4 -62,-8! -54,-26 -34,-38")], { deep: 0.9, lean: 38 });
  k.ink(["-52,-10 -36,-26 -10,-31 16,-26 32,-10", "-30,-14 -24,-4 -26,8", "10,-14 4,-4 6,8", "-18,-18 -10,-14 -2,-18", "-16,2 -10,6 -4,2", "-46,2 -40,8", "26,2 20,8"], { width: 0.85 });
  for (const [x, y] of [[-40, -14], [-34, -22], [20, -14], [14, -22], [-10, -24]]) k.dot(x, y, 1.1); k.dot(-24, 33, 1.9); k.dot(2, 33, 1.9);
}
