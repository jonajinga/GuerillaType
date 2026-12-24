/* The people of the trial: made-up players in what the Supply Depot has. */
import { figureSvgWith } from "../../../lib/og/figure.js";
import { outfitSvg } from "../../../lib/og/outfit.js";
const INK = "#0b0f0e", PAPER = "#f1ead8";
export const person = (who, band, color, worn) => ({ color, fur: who.startsWith("orangutan") ? "#B0521F" : INK, headOf: (face) => outfitSvg({ who, band, worn, face, ink: INK, paper: PAPER, cut: "head", size: 200, seed: "tug" }), figureOf: (o) => { try { return figureSvgWith(outfitSvg, { who, band, worn, ink: INK, paper: PAPER, seed: "bout", ...o }); } catch { return null; } } });
export const PEOPLE = [
  person("gorilla", "red", "#e0533f", []),
  person("female", "teal", "#35b3ad", ["head-headphones"]),
  person("orangutan", "gold", "#e0b02c", ["face-round"]),
  person("gorilla", "blue", "#5b93f0", ["head-beret-olive"]),
  person("chimpanzee", "green", "#58b56c", ["head-beanie"]),
  person("gorilla", "purple", "#a67be6", ["neck-scarf"]),
  person("female-tuft", "pink", "#e87aa0", ["head-boonie"]),
  person("gorilla", "orange", "#ee8a3c", ["face-aviators"]),
];
