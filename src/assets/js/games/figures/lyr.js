/* The Lyre, for Star by Star: its story and its picture. */
import { T, P, E } from "../constellations-draw.js";
import { at } from "../constellations-pencil.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Lyr", `
  a Vega is the brightest star of a small harp.
  z Hermes made the first one from the shell of a tortoise,
  d with seven strings, and he sang as he tried them.
  g That evening he stole the cattle of Apollo.
  b Apollo was angry until he heard Hermes play,
  e and Hermes gave him the harp, and they became friends.`,
  "Vega was the pole star about 14,000 years ago, and in 12,000 years it will be the pole star again.");

export function draw(k) {
  /* Strings behind the bar. */
  const top = [[-32, -38], [27, -61]], low = [[-40, 64], [-14, 62]];
  k.solid([T("-46,58,7 -58,44,7.4 -63,24,7.4 -58,4,7.4 -46,-12,7 -36,-28,6.4 -33,-46,5.6 -40,-58,4.8 -50,-62,4 -58,-58,3 -58,-52,2")], { lean: 100 });
  k.solid([T("-8,56,7 8,44,7.4 18,28,7.4 20,10,7.4 16,-8,7 14,-26,6.6 20,-44,6 34,-55,5.4 48,-60,4.8 58,-62,4.4 64,-56,3.4 62,-50,2.2")], { lean: 80 });
  k.ink(["-55,40 -58,24 -53,8 -42,-8 -32,-26", "4,44 13,28 15,10 11,-8 9,-26", "-40,-52 -46,-56", "36,-50 48,-55"], { width: 0.8 });
  k.ink(Array.from({ length: 7 }, (_, i) => { const a = at(top, 0.12 + i * 0.127), b = at(low, i / 6); return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b]; }), { width: 0.8, even: true, alpha: 0.95 });
  k.solid([T("-42,-33,3.4 -4,-48,4 36,-64,3.4")], { deep: 0.5 }); k.solid([E(-43, -32.6, 4.4), E(37, -64.4, 4.4)], { deep: 0.4 }); for (let i = 0; i < 7; i++) { const a = at(top, 0.12 + i * 0.127); k.solid([T([[a[0] - 1.6, a[1] - 7, 1.7], [a[0] + 0.8, a[1] + 2, 1.7]])], { shade: "none", fill: 1.4 }); }
  /* The tortoise's shell. */
  k.solid([P("-64,62 -68,76 -63,92 -50,102 -32,104 -13,99 2,87 8,72 4,58 -8,50 -28,49 -50,52")], { deep: 1.3, lean: 30 });
  k.ink(["-46,66 -34,61 -20,63 -16,74 -26,84 -40,83 -47,75 -46,66", "-46,66 -58,60", "-34,61 -34,51", "-20,63 -8,54", "-16,74 6,74", "-26,84 -18,98", "-40,83 -46,99", "-47,75 -65,80", "-38,69 -30,66 -23,70 -27,77 -36,77 -38,69", "-60,66 -60,80 -52,93 -34,97 -14,92 -2,80 0,64"], { width: 0.85 });
  k.solid([T("-44,58,2.4 -27,56,2.8 -9,56,2.4")], { deep: 0.2, shade: "none", fill: 1.5 });
}
