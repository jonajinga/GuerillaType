// node check-ends.mjs out.html [clothed], then node check-ends.cjs out.html
// Every worn thing on every kind and build at the far ends of the sliders: is each piece inside the figure's box?
import { whole, defs } from "./draw.mjs";
import { BUILD_IDS, SLIDERS } from "./rig.mjs";
import { DEPOT_ART } from "../../lib/og/depot-art.js";
import fs from "fs";
const ITEMS = Object.keys(DEPOT_ART).filter((i) => /^(face|neck|back|flag)-/.test(i));
const WHO = ["gorilla", "female", "female-tuft", "orangutan", "orangutan-pads", "chimpanzee"];
const all = (v) => Object.fromEntries(Object.keys(SLIDERS).map((k) => [k, v]));
const ENDS = [all(-1), all(1), { height: 1, shoulders: -1, belly: 1, arms: -1, legs: 1 }, { height: -1, shoulders: 1, belly: -1, arms: 1, legs: -1 }];
let h = defs(WHO.map((who) => ({ who })), ITEMS), n = 0;
for (const who of WHO) for (const b of BUILD_IDS) for (const [e, shape] of ENDS.entries()) for (const id of ITEMS) { h += whole({ who, build: b, shape, worn: [id], wear: process.argv[3] === "clothed" ? ["jacket", "belt", "boots", "gloves", "sash"] : [], size: 60 }).svg.replace("<svg ", `<svg data-k="${who} ${b} end${e} ${id}" `); n++; }
fs.writeFileSync(process.argv[2], `<body style="--f:#111;--p:#fff;--ink-c:#111;--paper-c:#fff">${h}</body>`); console.log(n, "figures");
