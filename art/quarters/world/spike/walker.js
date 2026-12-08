/* The walker, a stand-in for the gorilla in the spike: two boxes, drawn like a thing (shared by spike.js and bake.mjs). */
import { box, group } from "/src/assets/js/quarters/iso/art/kit.js";
export const WALKER = { id: "__walker", w: 0.5, d: 0.5, h: 1.3, draw: (x, y) => group([box(x + 0.07, y + 0.07, 0, 0.36, 0.36, 0.9, "leather"), box(x + 0.12, y + 0.12, 0.9, 0.26, 0.26, 0.32, "woodDark")], { id: "walker", shadow: true }) };
