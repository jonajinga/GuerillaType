/* Perseus, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { feathers, within, head, fist } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Per", `
  h Perseus had to bring King Polydectes the head of a Gorgon.
  g Snakes grew in Medusa's hair, and those who saw her face
  a were turned to stone, the wild beasts too.
  d He came while she and her snakes were fast asleep,
  e and looked only at her reflection in his shield
  x as he cut off her head.
  z The wings on his feet carried him over the whole world.
  o He showed the head to the giant Atlas, who became a mountain.
  k In the sky Perseus still holds it in his left hand.
  b Algol, the demon's head, is a star that fades for some hours
  r and then comes back. It fades again in just under three days.`,
  "A companion goes around Algol and cuts off some of its light. Look too for the Double Cluster, a hazy patch about halfway from Perseus to Cassiopeia, which binoculars part in two.");

/* Perseus, with wings at his heels, and the head of Medusa in his left hand. */
export function draw(k) {
  /* The cloak. */
  k.solid([P("16,-66 -4,-60 -26,-58 -52,-66 -78,-58 -96,-40! -80,-40 -86,-22! -66,-28 -66,-8! -44,-20 -20,-24 6,-34")], { deep: 1, lean: 20 }); k.ink(["2,-54 -24,-48 -50,-54 -76,-48", "0,-46 -24,-38 -46,-42 -68,-30", "-6,-38 -26,-30 -44,-32"]);
  /* The far leg, trailing. */
  k.solid([T("0,-6,13 18,18,12 26,44,8.6 40,62,8 54,80,5.4 60,90,4.8"), P("54,86 64,84 70,92 80,98 84,104! 62,104 54,98")], { deep: 0.9 });
  /* The near leg: the knee at one star, the heel at two. */
  k.solid([T("-14,-8,14 -30,12,12.6 -39,32,9 -42,48,9.4 -40,66,7.6 -33,84,5.2"), P("-39,82 -28,80 -24,88 -14,92 -6,98! -8,102! -40,102! -41,92")], { deep: 0.9 });
  const wing = (x, y, m) => { const h = within(k, x, y, 0.42, 0, m); for (const f of feathers([[0, 0], [2, 8], [6, 14]], [[-44, -34], [-50, -10], [-40, 12]], 7, 5)) h.solid([h.map(f)], { deep: 0.2, shade: "none", fill: 1.3 }); };
  wing(-38, 84, false); wing(56, 86, false);
  k.ink(["-46,30 -39,26 -32,31", "-45,38 -39,42 -33,38", "-40,50 -38,62 -34,74", "20,40 26,38 32,42", "30,52 40,66 50,78", "-41,86 -26,83", "-41,90 -25,87", "53,88 64,86", "-40,99 -8,99", "56,101 82,101"], { width: 0.9 });
  /* The arm that holds the sword. */
  k.solid([P("-20,-122 -28,-138 -44,-150 -64,-152 -80,-142 -88,-124! -74,-132 -60,-138 -46,-136 -34,-128 -26,-116")], { deep: 0.7, lean: 110 }); k.ink(["-26,-126 -40,-142 -60,-146 -78,-136"], { width: 0.7 });
  k.solid([T("12,-62,9.4 -8,-76,8.4 -20,-88,7 -20,-102,5.8 -18,-112,4.8")], { deep: 0.6 }); k.solid([T("-10,-110,2 -30,-120,2")], { shade: "none", fill: 1.5 }); k.solid([T("-14,-104,2 -22,-118,2.2")], { deep: 0.2 }); fist(k, -18, -112, -70, 1);
  /* The body, and the tunic. */
  k.solid([P("26,-72 10,-70 2,-58 -2,-40 -12,-24 -20,-12! -4,2 14,8! 20,-8 28,-26 40,-44 44,-60 38,-70"), T("32,-68,7 38,-80,6.4")], { deep: 0.9 });
  k.ink(["18,-60 24,-46 34,-44", "16,-46 14,-34 6,-22", "26,-38 20,-28 14,-16", "4,-42 10,-38 16,-38", "0,-30 6,-26 12,-26"]);
  k.solid([P("-14,-24 -2,-14 18,-6! 24,8 28,26! 20,22 14,32! 6,22 -2,30! -10,18 -20,24! -24,12 -36,12! -30,-6")], { deep: 1, lean: 74 }); k.ink(["-20,-14 -26,0 -30,10", "-10,-12 -16,4 -18,20", "0,-6 0,10 -2,24", "8,-2 12,12 13,26", "15,0 21,12 25,22"]);
  k.solid([T("-17,-25,3 0,-15,3.4 21,-9,3")], { shade: "none", fill: 1.5, deep: 0.2 });
  k.solid([T("8,-68,1.8 20,-44,2 28,-22,1.8")], { shade: "none", fill: 1.3, deep: 0.2 });
  head(within(k, 42, -94, 0.62, 12)); k.solid([P("28,-100 32,-112 44,-116 56,-108 58,-98! 48,-104 38,-104")], { deep: 0.6, lean: 70 }); for (const f of feathers([[33, -106], [35, -102], [37, -99]], [[14, -122], [12, -112], [16, -104]], 5, 2.6)) k.solid([f], { deep: 0.2, shade: "none", fill: 1.4 });
  /* The other arm, and what it carries. */
  k.solid([T("38,-60,8.6 48,-42,7.6 44,-24,6 33,-10,4.8")], { deep: 0.6 }); k.ink(["52,-46 52,-38 49,-30"]);
  const snakes = ["27,10 14,4 4,10 -6,4", "24,16 12,16 4,24 -8,22", "24,26 14,32 10,42 -2,44", "28,34 20,44 22,54 14,62", "40,10 52,2 62,8 72,2", "43,17 56,16 62,25 74,22", "43,27 54,32 56,42 68,46", "39,35 48,44 46,55 54,62", "30,8 24,-2 16,-6 10,-14", "38,8 48,-6 58,-8 62,-16"];
  for (const s of snakes) { const L = s.split(" ").map((v) => v.split(",").map(Number)); k.solid([T(L.map(([x, y], i) => [x, y, 2.6 - i * 0.35])), E(...L.at(-1), 2.9, 2.1, (Math.atan2(L[3][1] - L[2][1], L[3][0] - L[2][0]) * 180) / Math.PI)], { shade: "none", deep: 0.2 }); k.dot(...L.at(-1), 0.7); }
  k.solid([P("20,20 21,9 28,2 34,0 41,3 46,11 46,24 43,34 37,41 30,41 24,34")], { deep: 0.7, lean: 60 });
  k.ink(["25,15 28.6,12.4 32,15.4", "35,15.4 38.6,12.4 42.4,15", "26,19 29,17.4 32,19.4 29,20.6 26,19", "36,19.4 39,17.4 42,19 39,20.6 36,19.4", "32.6,16 32,24 30.6,27 36,27", "28,32.6 33.6,30.6 39.6,32.6 33.6,35.4 28,32.6"], { width: 0.95 }); k.dot(29.4, 19.2, 1); k.dot(38.6, 19.2, 1);
  k.ink(["34,2 33,-6 36,-12", "30,3 30,-5 32,-10", "38,3 37,-6 34,-10"], { width: 1 }); fist(k, 33, -8, 90, 0.95);
}
