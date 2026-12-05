/* Checks the hand, foot and wrist gear: every item builds on every pose
   and every ape without NaN; the gear adds under 3 KB to a pose; every
   color at an item's outer edge keeps 3:1 against both pages.
   node art/avatars/gear-extremities-check.mjs prints PASS or lists the
   failures and exits 1. */
import { svg, POSES } from "./body.mjs";
import { apeSvg, HEADS } from "./apes.mjs";
import { VARS } from "../quarters/kit.mjs";
import { GEAR_EXTREMITIES, wearFor, combine } from "./gear-extremities.mjs";
import { PAGES, THEME } from "./gear-extremities-board.mjs";

const lum = (hex) => {
  const c = hex.replace("#", "").match(/../g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
/* an edge color: "ink" is the theme's ink; anything else a kit variable */
const edgeHex = (e, m) => (e === "ink" ? THEME[m].ink : VARS[m][e]);

let bad = 0;
const seenFail = new Set();
const fail = (m) => { bad++; const k = m.replace(/ (idle|walk\d|type|read|stretch|wave|cheer|sleep)( back)? (192|48|24)/, ""); if (!seenFail.has(k)) { seenFail.add(k); console.log("FAIL " + m); } };
const BUDGET = 3 * 1024;
const OUTFITS = [["gauntlets", "hiking-boots", "keycap-bracelet"], ["gala-gloves", "high-tops", "field-watch"]].map((ids) => ids.map((id) => GEAR_EXTREMITIES.find((i) => i.id === id)));
const seen = new Set();
let worst = ["", 0];
for (const it of GEAR_EXTREMITIES) {
  if (seen.has(it.id)) fail(`${it.id}: duplicate id`);
  seen.add(it.id);
  if (!it.name || !["Standard", "Rare"].includes(it.grade) || !["hands", "feet", "wrist"].includes(it.slot)) fail(`${it.id}: name, grade or slot`);
  let big = 0;
  for (const name of Object.keys(POSES)) for (const back of [false, true]) for (const size of [192, 48, 24]) {
    const w = wearFor(it, size);
    const s = svg(name, { back, wear: w }), base = svg(name, { back });
    const gear = s.replace(/style="[^"]*"/, "");
    if (/NaN|undefined/.test(gear)) fail(`${it.id} ${name}${back ? " back" : ""} ${size}: NaN or undefined`);
    for (const m of gear.matchAll(/(?:fill|stroke)="([^"]+)"/g)) if (!/^var\(|^none$/.test(m[1])) fail(`${it.id}: typed color ${m[1]}`);
    const add = Buffer.byteLength(s) - Buffer.byteLength(base);
    if (size === 192) big = Math.max(big, add);
    if (add > BUDGET) fail(`${it.id} ${name}${back ? " back" : ""} ${size}: gear adds ${(add / 1024).toFixed(2)} KB`);
  }
  for (const kind of Object.keys(HEADS)) for (const warm of [false, true]) {
    const s = apeSvg(kind, "wave", { warm, wear: wearFor(it, 192) });
    if (/NaN|undefined/.test(s.replace(/style="[^"]*"/, ""))) fail(`${it.id} on ${kind}${warm ? " warm" : ""}: NaN or undefined`);
  }
  if (big > worst[1]) worst = [it.id, big];
  // the outer edge: the ink keyline must really be drawn, and keep 3:1 on both pages
  if (!/stroke="var\(--ink-c\)"/.test(svg("wave", { wear: it.wear }))) fail(`${it.id}: no keyline drawn at the outer edge`);
  for (const e of it.edge) for (const m of ["light", "dark"]) {
    const hex = edgeHex(e, m);
    if (!hex) { fail(`${it.id}: unknown edge color ${e}`); continue; }
    const r = ratio(hex, PAGES[m]);
    if (r < 3) fail(`${it.id}: edge ${e} on the ${m} page ${r.toFixed(2)}`);
  }
}
let outfitMax = 0;
for (const outfit of OUTFITS) for (const name of Object.keys(POSES)) {
  const s = svg(name, { wear: combine(...outfit) });
  const add = Buffer.byteLength(s) - Buffer.byteLength(svg(name));
  if (/NaN|undefined/.test(s.replace(/style="[^"]*"/, ""))) fail(`outfit ${outfit.map((i) => i.id)}: NaN`);
  outfitMax = Math.max(outfitMax, Buffer.byteLength(s));
  if (Buffer.byteLength(s) > 24 * 1024) fail(`outfit ${outfit.map((i) => i.id).join("+")} ${name}: whole figure ${(Buffer.byteLength(s) / 1024).toFixed(1)} KB (24 KB budget)`);
}
console.log(`largest figure in a three-item outfit ${(outfitMax / 1024).toFixed(1)} KB`);
console.log(`${GEAR_EXTREMITIES.length} items; largest add ${(worst[1] / 1024).toFixed(2)} KB (${worst[0]})`);
console.log(bad ? `${bad} failed` : "PASS");
process.exit(bad ? 1 : 0);
