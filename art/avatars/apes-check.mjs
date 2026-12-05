/* Checks the apes: no NaN, every fill a variable except the fixed colors
   the owner allows (the orangutan's warm hair and the mandrill's red,
   blue and gold), every pose under 16 KB, those fixed colors at 3:1
   against both pages, and then every ape in every pose passes what the
   gorilla passes (body-check.mjs): the near arm clear of the face and the
   G's keys, five digits on an open hand and the thumb hidden on a knuckle
   or a fist, every resting hand on its surface within 3 units, no stray
   islands, the feet on the ground, the figure inside its view, and the G
   board on the back. node art/avatars/apes-check.mjs */
import { chromium } from "playwright";
import { POSES, HANDS, layout, viewOf, svg as gorillaSvg, G_CASE, G_KEYS } from "./body.mjs";
import { gaps, RESTING } from "./body-contact.mjs";
import { findIslands, armClearance, digitsOf, wantDigits, inkBounds, SCALE } from "./pose-checks.mjs";
import { apeSvg, apePose, apeOpts, HEADS, WARM, MANDRILL_COLORS, MANDRILL_GOLD } from "./apes.mjs";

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

/* Every ape in every pose, as the gorilla is checked. */
for (const [kind, h] of Object.entries(HANDS)) {
  const digits = digitsOf(kind);
  if (digits !== wantDigits(kind)) fail(`${kind} hand: ${digits} digits, want ${wantDigits(kind)}`);
}
const browser = await chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" });
const page = await browser.newPage({ viewport: { width: 600, height: 600 } });
let islands = 0, contacts = 0;
/* the lowest drawn pixel of the gorilla in a pose, in world y */
const grounds = {};
async function groundOf(name) {
  if (grounds[name] !== undefined) return grounds[name];
  const view = viewOf(name);
  await page.setViewportSize({ width: Math.ceil(view[2] * SCALE), height: Math.ceil(view[3] * SCALE) });
  await page.setContent(`<body style="margin:0;background:transparent">${gorillaSvg(name, { size: view[2] * SCALE, view, ink: "#000000", paper: "#ffffff" })}</body>`);
  return (grounds[name] = (await inkBounds(page, await page.locator("svg").screenshot({ omitBackground: true }), view)).box[3]);
}
// APES=mandrill,chimpanzee limits the run while working on one
for (const kind of Object.keys(HEADS).filter((k) => !process.env.APES || process.env.APES.split(",").includes(k))) {
  let worstFace = Infinity;
  for (const name of Object.keys(POSES)) {
    const pose = apePose(kind, name), view = pose.view ?? viewOf(name), tag = `${kind} ${name}`;
    const o = { pose, ...apeOpts(kind, name) };
    // every hand is a hand the rig draws, and shows the digits it should
    for (const [i, hand] of pose.hands.entries()) if (!HANDS[hand.kind]) fail(`${tag}: hand ${i} has no kind ${hand.kind}`);
    // the near arm: clear of the face, off the G's keys
    const { worst, covered } = armClearance(layout(pose, o));
    worstFace = Math.min(worstFace, worst);
    if (worst < 0) fail(`${tag}: the near arm crosses the face by ${(-worst).toFixed(0)} units`);
    if (covered) fail(`${tag}: the near arm covers ${covered} of the G's keys`);
    // a resting hand touches its surface
    for (const g of await gaps(page, name, o)) {
      contacts++;
      if (Math.abs(g.gap) > 3) fail(`${tag}: hand ${g.hand} is ${g.gap.toFixed(1)} units from the ${g.on}`);
    }
    // feet on the ground (a pose lying down or with the foot turned up has no flat sole)
    if (pose.up && pose.pitch !== 90 && pose.footAngle === undefined) for (const [i, ft] of pose.feet.entries()) if (ft[1] !== 436) fail(`${tag}: foot ${i} at y ${ft[1]}, not on the ground (436)`);
    // render: stray islands, the figure in its view, the sole on the ground
    const low = await groundOf(name);
    await page.setViewportSize({ width: Math.ceil(view[2] * SCALE), height: Math.ceil(view[3] * SCALE) });
    const s = apeSvg(kind, name, { size: view[2] * SCALE, view, ink: "#000000", paper: "#ffffff" });
    await page.setContent(`<body style="margin:0;background:transparent">${s}</body>`);
    const png = await page.locator("svg").screenshot({ omitBackground: true });
    const { box, edges } = await inkBounds(page, png, view);
    const cut = Object.entries(edges).filter(([, v]) => v).map(([k]) => k);
    if (cut.length) fail(`${tag}: the figure is cut off at the ${cut.join(" and ")} of its view`);
    // the sole is on the ground: the lowest pixel is where the gorilla's is (hair never hangs below the feet)
    if (Math.abs(box[3] - low) > 2) fail(`${tag}: the lowest point is at y ${box[3].toFixed(1)}, the gorilla's is ${low.toFixed(1)}`);
    for (const f of await findIslands(page, s, png)) { islands++; fail(`${tag}: a stray island of ${f.color}, ${f.units} square units, at ${f.at} (${f.part})`); }
    // from behind: the G board stays, whole
    const back = apeSvg(kind, name, { back: true, size: 192 });
    if (!back.includes(G_CASE) || (back.match(/<rect /g) ?? []).length < G_KEYS.length) fail(`${tag}: the G board is missing from the back`);
  }
  console.log(`${kind.padEnd(18)} near arm clear of the face by at least ${worstFace.toFixed(0)}`);
}
await browser.close();
console.log(`resting hands measured: ${contacts}; stray islands: ${islands}`);
console.log(bad ? `${bad} failed` : "PASS");
process.exit(bad ? 1 : 0);
