/* The Dolphin, for Star by Star: its story and its picture. */
import { P, E } from "../constellations-draw.js";
import { tale } from "../constellations-rules.js";

export const story = tale("Del", `
  e Arion, a harper, was sailing back to Corinth
  b when the crew planned to throw him over for his money.
  a He asked to sing one last time, and then he jumped.
  d A dolphin took him on its back and carried him to land.
  g He appeared before the crew as they were lying about him.`,
  "Herodotus wrote the story down. He says that a small bronze of a man on a dolphin stood at Tainaron, where Arion came ashore.");

export function draw(k) {
  k.solid([P("4,-93 14,-108 32,-117! 30,-98 31,-80 22,-78")], { deep: 0.6, lean: 100 });
  k.solid([P("-88,-91 -78,-98 -66,-101 -56,-108 -42,-111 -20,-108 2,-98 22,-83 38,-63 50,-38 57,-10 58,18 56,44 55,62 50,72 43,66 38,46 30,24 16,3 0,-14 -18,-27 -34,-40 -48,-55 -58,-66 -70,-75 -84,-82")], { deep: 1.5, lean: 58 });
  k.solid([P("54,60 64,70 80,74 94,87! 77,90 62,87 52,81 42,91 29,104 13,107! 18,91 30,78 42,65")], { deep: 0.8, lean: 120 });
  k.solid([P("-24,-36 -8,-24 -8,-8 -18,8 -33,14! -30,-4 -33,-20 -34,-32")], { deep: 0.8, lean: 100 });
  k.ink(["-86,-86 -72,-87 -60,-88 -52,-92", "-46,-62 -26,-60 -4,-48 16,-28 31,-3 41,24 47,54", "-40,-56 -20,-52 2,-38 20,-16 33,10 42,38", "-30,-98 -27,-93 -30,-88", "12,-100 20,-104 27,-110", "-20,-26 -20,-10 -28,6", "-14,-20 -14,-8 -22,4", "58,74 70,78 84,84", "44,76 34,90 20,101", "-62,-95 -56,-99 -48,-101"]);
  k.solid([E(-49, -91, 3.4, 2.7, 10)], { shade: "none", fill: 1.6 }); k.dot(-48.4, -91, 1.5, 1, true);
  /* The sea it left. */
  const wave = (y, a, b) => Array.from({ length: 49 }, (_, i) => { const x = a + ((b - a) * i) / 48, q = (x / 19) % 1; return [x, y - Math.abs(Math.sin(x / 9.5)) * 5 + Math.sin(x / 31) * 2 + q * 0.1]; });
k.ink([wave(118, -112, 118), wave(125, -92, 100), wave(131, -66, 74), wave(136, -34, 44)], { width: 1.05 }); k.ink(["30,113 26,102 30,95", "40,113 44,101 40,93", "20,114 12,105 11,99", "50,114 57,104 60,100"], { width: 1 });
}
