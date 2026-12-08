/* Checks the gorilla's body: every pose builds without NaN, every color
   is a variable, each pose is under the character budget of 16 KB, and
   the chosen colors on the board keep 3:1 at the outer edge on both
   pages (art/STANDARD.md, sections 1 and 6). */
import { chromium } from "playwright";
import { svg, POSES, layout, HANDS, VIEW, viewOf } from "./body.mjs";
import { gaps, RESTING } from "./body-contact.mjs";
/* The other apes (apes.mjs) stay on the art branch: their heads need that branch's art/primates/draw.mjs, which differs from
   this one's. Here the gorilla alone is checked; the loop below keeps its shape so the apes can join when the branches meet. */
const HEADS = {}, apeSvg = null;
import { CHOSEN, PAGES } from "./body-board.mjs";
import { findIslands, armClearance, digitsOf, wantDigits } from "./pose-checks.mjs";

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
for (const [name, pose] of Object.entries(POSES)) {
  const { worst, covered } = armClearance(layout(pose));
  if (covered) fail(`${name}: the near arm covers ${covered} of the G's keys`);
  if (worst < 0) fail(`${name}: the near arm crosses the face by ${(-worst).toFixed(0)} units`);
  console.log(`${name.padEnd(8)} near arm clear of the face by ${worst.toFixed(0)}`);
}
for (const c of CHOSEN) for (const [page, bg] of Object.entries(PAGES)) {
  const r = ratio(c.ink, bg);
  if (r < 3) fail(`${c.name} ink on ${page}: ${r.toFixed(2)}`);
  console.log(`${c.name.padEnd(8)} ink on ${page}: ${r.toFixed(2)}`);
}
/* Every pose that stands or sits has its feet flat on the ground: the
   ankle at y 436 puts the sole on y 450. A pose on all fours and the one
   lying down (whose legs rest on the slab's own height) are left out. */
for (const [name, p] of Object.entries(POSES)) {
  if (!p.up || p.pitch === 90 || p.footAngle !== undefined) continue; // (feet turned toes up have no flat sole)
  for (const [i, f] of p.feet.entries()) if (f[1] !== 436) fail(`${name}: foot ${i} at y ${f[1]}, not on the ground (436)`);
}
// every hand a pose names is a hand the rig draws
for (const [name, p] of Object.entries(POSES)) for (const h of p.hands) if (!HANDS[h.kind]) fail(`${name}: no hand kind ${h.kind}`);
/* The poses that bring a thing with them: the pet reaches a dog's head
   about 60 units above the floor, the throw holds a ball in the near
   hand and lets it go in the follow-through, and the armchair seat
   stands 85 units high. */
const near = (name) => POSES[name].hands[0];
if (near("throw").kind !== "ball") fail("throw: the near hand does not hold the ball");
if (near("throw2").kind === "ball") fail("throw2: the ball is still in the hand");
if (450 - POSES.sitChair.hip[1] !== 85) fail(`sitChair: the seat is ${450 - POSES.sitChair.hip[1]} units high, want 85`);
// Every open hand shows five digits: four fingers and a thumb. The
// knuckle hand shows its four curled fingers (one pad, three notches) and
// hides the thumb on its inner side, so it must show exactly four.
for (const kind of Object.keys(HANDS)) {
  const digits = digitsOf(kind), want = wantDigits(kind);
  if (digits !== want) fail(`${kind} hand: ${digits} digits, want ${want}`);
}
/* No stray islands. Each pose, on the gorilla and every ape, is rendered
   to a PNG with Playwright (ink black, paper white, on a clear ground,
   2 px to the unit). The pixels are split by color into connected
   islands. An island of ink, paper or any color smaller than 12 square
   units fails unless it is a named part drawn whole: the shape painted
   there (found with elementFromPoint) shows at least half of itself in
   the island, as an eye, a nostril or a slit does. A sliver of a bigger
   shape peeking past another, or a wisp of a limb beside a keyline, is a
   small piece of a large shape and fails. */
const SCALE = 2, MIN = 12 * SCALE * SCALE;
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
const page = await browser.newPage({ viewport: { width: VIEW[2] * SCALE, height: VIEW[3] * SCALE } });
/* Every resting hand meets its surface within 3 units: the floor or the
   mattress line, the top of a thigh, a dog's head. */
for (const name of Object.keys(RESTING)) for (const g of await gaps(page, name)) {
  if (Math.abs(g.gap) > 3) fail(`${name}: hand ${g.hand} is ${g.gap.toFixed(1)} units from the ${g.on}`);
  else console.log(`${name.padEnd(8)} hand ${g.hand} rests on the ${g.on} (gap ${g.gap.toFixed(1)})`);
}
const sizeOf = (v) => ({ width: Math.ceil(v[2] * SCALE), height: Math.ceil(v[3] * SCALE) });
let islands = 0;
for (const kind of ["gorilla", ...Object.keys(HEADS)]) for (const name of Object.keys(POSES)) {
  const view = viewOf(name);
  await page.setViewportSize(sizeOf(view));
  const o = { size: view[2] * SCALE, view, ink: "#000000", paper: "#ffffff" };
  const s = kind === "gorilla" ? svg(name, o) : apeSvg(kind, name, o);
  await page.setContent(`<body style="margin:0;background:transparent">${s}</body>`);
  // the lying pose is long and low; it must stay inside its own view
  if (kind === "gorilla") {
    const bb = await page.evaluate(() => { const b = document.querySelector("svg > g").getBBox(); return [b.x, b.y, b.width, b.height]; });
    if (name === "lie" && bb[2] < 1.8 * bb[3]) fail(`lie: the box is ${bb[2].toFixed(0)} by ${bb[3].toFixed(0)}, want long and low`);
    if (bb[0] < view[0] - 1 || bb[1] < view[1] - 1 || bb[0] + bb[2] > view[0] + view[2] + 1 || bb[1] + bb[3] > view[1] + view[3] + 1) fail(`${name}: the figure leaves its view (${bb.map(Math.round)})`);
  }
  const png = await page.locator("svg").screenshot({ omitBackground: true });
  const found = await findIslands(page, s, png);
  for (const f of found) { islands++; fail(`${kind} ${name}: a stray island of ${f.color}, ${f.units} square units (${f.near} of its shape nearby), at ${f.at} in the view (${f.part})`); }
}
await browser.close();
console.log(`stray islands: ${islands}`);
console.log(bad ? `${bad} failed` : "PASS");
process.exit(bad ? 1 : 0);
