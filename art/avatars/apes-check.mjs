/* Checks the apes: no NaN, every fill a variable except the fixed colors
   the owner allows (the orangutan's warm hair and the mandrill's red,
   blue and gold), every pose under 16 KB, and those fixed colors at 3:1
   against both pages. node art/avatars/apes-check.mjs */
import { POSES } from "./body.mjs";
import { apeSvg, HEADS, WARM, MANDRILL_COLORS, MANDRILL_GOLD } from "./apes.mjs";

const PAGES = { light: "#f4f1ea", dark: "#1d1c1a" };
const FIXED = new Set([WARM, ...Object.values(MANDRILL_COLORS), MANDRILL_GOLD].map((c) => c.toLowerCase()));
const lum = (hex) => {
  const c = hex.replace("#", "").match(/../g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

let bad = 0;
const fail = (m) => { bad++; console.log("FAIL " + m); };
let biggest = 0;
for (const kind of Object.keys(HEADS)) for (const name of Object.keys(POSES)) for (const back of [false, true]) for (const warm of [false, true]) for (const eyes of [undefined, "shut"]) {
  const tag = `${kind} ${name}${back ? " back" : ""}${warm ? " warm" : ""}${eyes ? " shut" : ""}`;
  const s = apeSvg(kind, name, { back, warm, eyes });
  if (/NaN|undefined/.test(s.replace(/style="[^"]*"/, ""))) fail(`${tag}: NaN or undefined`);
  if (/NaN/.test(s)) fail(`${tag}: NaN in style`);
  const body = s.replace(/style="[^"]*"/, "");
  for (const m of body.matchAll(/(?:fill|stroke)="([^"]+)"/g)) if (!/^var\(|^none$/.test(m[1]) && !FIXED.has(m[1].toLowerCase())) fail(`${tag}: typed color ${m[1]}`);
  const kb = Buffer.byteLength(s) / 1024;
  biggest = Math.max(biggest, kb);
  if (kb > 16) fail(`${tag}: ${kb.toFixed(1)} KB`);
}
console.log(`largest pose ${biggest.toFixed(1)} KB`);
/* Outer-edge colors are measured against the page; interior accents
   against the body color they sit on, which is the ink of each theme. */
const INKS = { light: "#1d1c1a", dark: "#f4f1ea" };
const OUTER = [["warm hair", WARM], ["mandrill red (nose tip)", MANDRILL_COLORS.red]];
const INTERIOR = [["mandrill blue", MANDRILL_COLORS.blue], ["mandrill red", MANDRILL_COLORS.red], ["mandrill gold", MANDRILL_GOLD]];
for (const [name, c] of OUTER) for (const [page, bg] of Object.entries(PAGES)) {
  const r = ratio(c, bg);
  if (r < 3) fail(`${name} ${c} on ${page} page: ${r.toFixed(2)}`);
  console.log(`${name.padEnd(24)} on ${page} page: ${r.toFixed(2)}`);
}
for (const [name, c] of INTERIOR) for (const [page, ink] of Object.entries(INKS)) {
  const r = ratio(c, ink);
  if (r < 3) fail(`${name} ${c} on ${page} body: ${r.toFixed(2)}`);
  console.log(`${name.padEnd(24)} on ${page} body: ${r.toFixed(2)}`);
}
console.log(bad ? `${bad} failed` : "PASS");
process.exit(bad ? 1 : 0);
