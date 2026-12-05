/* Checks the gorilla's body: every pose builds without NaN, every color
   is a variable, each pose is under the character budget of 16 KB, and
   the chosen colors on the board keep 3:1 at the outer edge on both
   pages (art/STANDARD.md, sections 1 and 6). */
import { chromium } from "playwright";
import { svg, POSES, layout, HANDS, VIEW, viewOf } from "./body.mjs";
import { gaps, RESTING } from "./body-contact.mjs";
import { apeSvg, HEADS } from "./apes.mjs";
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
const SHOWS = { knuckle: 4, ball: 4, rest: 4 };
for (const [kind, h] of Object.entries(HANDS)) {
  const digits = kind === "rest" ? h.slits.length + 1 : kind === "knuckle" ? h.slits.length + 1 + (h.parts.length - 2) : h.parts.length - 1;
  const want = SHOWS[kind] ?? 5;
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
  const found = await page.evaluate(async ({ b64, MIN, SCALE, colors }) => {
    const im = new Image();
    await new Promise((r) => { im.onload = r; im.src = "data:image/png;base64," + b64; });
    const w = im.width, h = im.height, cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const g = cv.getContext("2d");
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, w, h).data;
    // a pixel belongs to one of the drawing's own colors when it is close
    // to it; the blend on an anti-aliased edge belongs to none
    // colors closer than a step apart (the bandana's red and the
    // mandrill's) are one color here: their meeting is an edge, not an island
    const raw = colors.map((c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
    const same = raw.map((a, i) => raw.findIndex((b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 < 400));
    const pal = colors.map((c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
    const key = new Int32Array(w * h).fill(-1);
    for (let i = 0; i < w * h; i++) {
      if (d[i * 4 + 3] < 128) continue;
      let best = 0, bd = Infinity;
      pal.forEach(([r, gg, b], n) => { const e = (d[i * 4] - r) ** 2 + (d[i * 4 + 1] - gg) ** 2 + (d[i * 4 + 2] - b) ** 2; if (e < bd) { bd = e; best = n; } });
      if (bd <= 1600) key[i] = same[best];
    }
    const palette = { has: () => true };
    const seen = new Uint8Array(w * h), big = new Uint8Array(w * h), small = [], out = [];
    const svgEl = document.querySelector("svg"), box = svgEl.getBoundingClientRect();
    for (let i = 0; i < w * h; i++) {
      if (seen[i] || key[i] < 0 || !palette.has(key[i])) continue;
      const k = key[i], stack = [i], px = [];
      seen[i] = 1;
      while (stack.length) {
        const j = stack.pop(); px.push(j);
        const x = j % w, y = (j / w) | 0;
        for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const n = ny * w + nx;
          if (!seen[n] && key[n] === k) { seen[n] = 1; stack.push(n); }
        }
      }
      if (px.length >= MIN) { for (const j of px) big[j] = 1; continue; }
      // under two square units is the tapered tip of a line breaking into
      // pixels (under a pixel at 192 px), not a shape
      if (px.length >= 2 * SCALE * SCALE) small.push([k, px]);
    }
    // a small piece cut off from its own shape only by an anti-aliased
    // edge (within 3 px of a large island of its color) is that shape
    for (const [k, px] of small) {
      let near = false;
      for (const j of px) {
        const x0 = j % w, y0 = (j / w) | 0;
        for (let dy = -3; dy <= 3 && !near; dy++) for (let dx = -3; dx <= 3 && !near; dx++) {
          const x = x0 + dx, y = y0 + dy;
          if (x >= 0 && y >= 0 && x < w && y < h && big[y * w + x] && key[y * w + x] === k) near = true;
        }
        if (near) break;
      }
      if (near) continue;
      // the shape painted at the island's middle pixel
      const m = px[px.length >> 1], x = (m % w) + 0.5, y = ((m / w) | 0) + 0.5;
      const el = document.elementFromPoint(box.left + x, box.top + y);
      // How much of that shape lies right around the island, shown or not.
      // A part drawn whole (a slit, a groove, a nostril) shows all of it
      // there; a sliver is the edge of a shape that goes on, hidden, under
      // its neighbor.
      let area = Infinity;
      if (el && el instanceof SVGGeometryElement) {
        const inv = el.getScreenCTM().inverse(), stroke = getComputedStyle(el).fill === "none";
        let x0 = w, y0 = h, x1 = 0, y1 = 0;
        for (const j of px) { const xx = j % w, yy = (j / w) | 0; x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); }
        area = 0;
        for (let yy = y0 - 8; yy <= y1 + 8; yy++) for (let xx = x0 - 8; xx <= x1 + 8; xx++) {
          const q = new DOMPoint(box.left + xx + 0.5, box.top + yy + 0.5).matrixTransform(inv);
          if (stroke ? el.isPointInStroke(q) : el.isPointInFill(q)) area++;
        }
      }
      const isEye = (e) => e && (e.closest(".eye") || e.closest('[clip-path^="url(#eye"]'));
      // the eyes are named parts: the iris parts the white of the eye, and
      // the rims of near and far eye may pinch off the skin between them
      let named = isEye(el);
      for (let n = 0; n < px.length && !named; n += Math.max(1, px.length >> 4)) {
        const qx = (px[n] % w) + 0.5, qy = ((px[n] / w) | 0) + 0.5;
        for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (isEye(document.elementFromPoint(box.left + qx + dx, box.top + qy + dy))) named = true;
      }
      if (!named && px.length < area * 0.6) out.push({ at: [Math.round(x / SCALE), Math.round(y / SCALE)], units: +(px.length / SCALE / SCALE).toFixed(1), near: +(area / SCALE / SCALE).toFixed(1), color: colors[k], part: el ? el.tagName + " " + (el.getAttribute("d") || "").slice(0, 24) : "none" });
    }
    return out;
  }, { b64: png.toString("base64"), MIN, SCALE, colors: [...new Set([...s.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toLowerCase()))] });
  for (const f of found) { islands++; fail(`${kind} ${name}: a stray island of ${f.color}, ${f.units} square units (${f.near} of its shape nearby), at ${f.at} in the view (${f.part})`); }
}
await browser.close();
console.log(`stray islands: ${islands}`);
console.log(bad ? `${bad} failed` : "PASS");
process.exit(bad ? 1 : 0);
