/* Checks the gorilla's body: every pose builds without NaN, every color
   is a variable, each pose is under the character budget of 16 KB, and
   the chosen colors on the board keep 3:1 at the outer edge on both
   pages (art/STANDARD.md, sections 1 and 6). */
import { svg, POSES, layout, HANDS } from "./body.mjs";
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
/* The near arm and hand must never cross the face: the distance from
   the face's outline to each bone, less the bone's half width, stays
   above zero in every pose. */
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const inPoly = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
for (const [name, pose] of Object.entries(POSES)) {
  const L = layout(pose);
  const samples = [];
  for (const [a, b, ra, rb] of L.arm) for (let t = 0; t <= 1.0001; t += 0.1) samples.push([[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ra + (rb - ra) * t]);
  samples.push([L.hand[0], L.hand[1]]);
  let worst = Infinity;
  for (const [p, r] of samples) {
    const inside = inPoly(p, L.face);
    const d = Math.min(...L.face.map((q, i) => segDist(p, q, L.face[(i + 1) % L.face.length])));
    worst = Math.min(worst, inside ? -d - r : d - r);
  }
  // and no key of the G board may lie under the arm or hand
  const covered = L.keys.filter((k) => samples.some(([p, r]) => Math.hypot(k[0] - p[0], k[1] - p[1]) < r + 4)).length;
  if (covered) fail(`${name}: the near arm covers ${covered} of the G's keys`);
  if (worst < 0) fail(`${name}: the near arm crosses the face by ${(-worst).toFixed(0)} units`);
  console.log(`${name.padEnd(8)} near arm clear of the face by ${worst.toFixed(0)}`);
}
for (const c of CHOSEN) for (const [page, bg] of Object.entries(PAGES)) {
  const r = ratio(c.ink, bg);
  if (r < 3) fail(`${c.name} ink on ${page}: ${r.toFixed(2)}`);
  console.log(`${c.name.padEnd(8)} ink on ${page}: ${r.toFixed(2)}`);
}
// Five digits on every hand: four fingers and a thumb. A knuckle hand's
// fingers are one curled pad, parted by three notches.
for (const [kind, h] of Object.entries(HANDS)) {
  const digits = kind === "knuckle" ? h.slits.length + 1 + (h.parts.length - 2) : h.parts.length - 1;
  if (digits !== 5) fail(`${kind} hand: ${digits} digits`);
}
console.log(bad ? `${bad} failed` : "PASS");
process.exit(bad ? 1 : 0);
