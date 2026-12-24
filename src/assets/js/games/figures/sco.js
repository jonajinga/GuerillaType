/* The Scorpion, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Sco", `
  a Antares, at the heart, means the rival of Mars.
  s Beside it is a ball of many thousand stars.
  d The scorpion's claws once took in the stars of the Scales.
  b The Earth sent this scorpion against Orion,
  p the hunter who meant to kill every animal.
  t It was very large, and he died of its sting.
  e Artemis and Leto asked Zeus to set him in the sky,
  m and Zeus set the scorpion there as well.
  z In old China it was part of a great dragon,
  h the Azure Dragon, who stood for spring and the east,
  q and Antares was called the Great Fire.
  i Arab astronomers saw a sting in the tail,
  k and their word for it most likely lives on
  l in Shaula, the bright star that marks it.`,
  "With a small telescope, the ball of stars beside Antares is a soft spot of light. July is the best month to look for it.");

export function draw(k) {
  const legs = [["36,-18 48,-8 56,4 54,18 50,28", 2.6], ["28,-8 41,4 46,20 43,36 38,45", 2.6], ["21,2 32,16 34,32 30,48 25,55", 2.4], ["15,13 24,28 25,44 20,58", 2.2], ["26,-46 16,-60 4,-70 -8,-72 -17,-68", 2.6], ["16,-40 4,-52 -10,-58 -22,-55 -29,-48", 2.6], ["7,-29 -6,-39 -20,-42 -31,-36 -36,-28", 2.4], ["0,-16 -13,-24 -26,-24 -36,-16", 2.2]];
  for (const [t, r] of legs) { const L = t.split(" ").map((v) => v.split(",").map(Number)); k.solid([T(L.map(([x, y], i) => [x, y, r * (1.25 - (i / L.length) * 1.1)]))], { deep: 0.4, shade: "none" }); L.slice(1, -1).forEach(([x, y]) => k.dot(x, y, 1.5, 0.75)); }
  /* The claws. */
  k.solid([T("42,-44,5 52,-52,5.4 60,-58,5.4 64,-64,5"), P("58,-62 56,-74 60,-86 70,-96 77,-104! 80,-92 77,-82 71,-75! 78,-70 86,-74 95,-80! 95,-67 87,-57 76,-53 66,-54")], { deep: 0.7 });
  k.solid([T("46,-30,5 56,-31,5.4 66,-30,5.2 70,-28,4.8"), P("66,-36 76,-41 87,-41 97,-33! 88,-30 82,-28! 89,-23 97,-14! 85,-13 74,-17 66,-24")], { deep: 0.7 });
  k.ink(["62,-66 62,-78 70,-90", "78,-60 86,-64", "72,-34 82,-36", "72,-24 80,-20", "48,-49 55,-55", "50,-31 60,-31"]);
  /* The tail, a joint at a time, from the tip up to the body. */
  const path = [[-57, 37, 7], [-65, 46, 6.8], [-71, 57, 7], [-66, 69, 7.6], [-55, 76, 8], [-42, 77, 8.2], [-28, 75, 8.6], [-15, 70, 9], [-8, 60, 9.4], [-5, 48, 9.8], [-3, 35, 10.2], [-1, 21, 10.8]];
  k.solid([P("-58,30 -50,30 -44,24 -36,20! -37,30 -44,39 -52,45 -60,44")], { deep: 0.6 });
  path.forEach(([x, y, r], i) => { const q = path[Math.min(path.length - 1, i + 1)], a = path[Math.max(0, i - 1)], deg = (Math.atan2(q[1] - a[1], q[0] - a[0]) * 180) / Math.PI; k.solid([E(x, y, r * 0.98, r, deg)], { deep: 0.75, lean: deg + 70 }); });
  /* The body, ringed. */
  k.solid([P("44,-50 50,-42 50,-32 43,-22 33,-14 26,-4 18,10 10,22 -2,24 -12,18 -12,4 -6,-12 3,-28 14,-41 28,-51")], { lean: 116, deep: 1.1 });
  k.ink(["12,-39 24,-34 38,-18", "4,-28 17,-22 30,-9", "-3,-16 9,-10 23,1", "-9,-4 3,2 16,12", "-12,8 -2,14 8,21"]); k.ink(["22,-32 12,-14 2,8"], { width: 0.7, alpha: 0.6 });
  k.dot(41, -44, 1.8); k.dot(45.4, -38.6, 1.8); k.ink(["48,-46 54,-46 57,-44", "50,-38 55,-36 57,-38"]);
}
