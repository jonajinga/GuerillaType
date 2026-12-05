/* Checks the gorilla's body: every pose builds without NaN, every color
   is a variable, each pose is under the character budget of 16 KB, and
   the chosen colors on the board keep 3:1 at the outer edge on both
   pages (art/STANDARD.md, sections 1 and 6). */
import { svg, POSES } from "./body.mjs";
import { CHOSEN, PAGES } from "./body-board.mjs";

const lum = (hex) => {
  const c = hex.replace("#", "").match(/../g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

let bad = 0;
const fail = (m) => { bad++; console.log("FAIL " + m); };
for (const name of Object.keys(POSES)) {
  const s = svg(name);
  if (/NaN|undefined/.test(s)) fail(`${name}: NaN or undefined`);
  const body = s.replace(/style="[^"]*"/, "");
  for (const m of body.matchAll(/(?:fill|stroke)="([^"]+)"/g)) if (!/^var\(|^none$/.test(m[1])) fail(`${name}: typed color ${m[1]}`);
  const kb = Buffer.byteLength(s) / 1024;
  if (kb > 16) fail(`${name}: ${kb.toFixed(1)} KB`);
  console.log(`${name.padEnd(8)} ${kb.toFixed(1)} KB`);
}
for (const c of CHOSEN) for (const [page, bg] of Object.entries(PAGES)) {
  const r = ratio(c.ink, bg);
  if (r < 3) fail(`${c.name} ink on ${page}: ${r.toFixed(2)}`);
  console.log(`${c.name.padEnd(8)} ink on ${page}: ${r.toFixed(2)}`);
}
console.log(bad ? `${bad} failed` : "PASS");
process.exit(bad ? 1 : 0);
