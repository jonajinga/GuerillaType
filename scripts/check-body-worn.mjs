/* What is worn, on a body: does each thing that lies on the fur stand out
   from it? (plans/gorilla-body.md, section 11: measured before release 1.)

   Things on the head and the face lie on the head's own drawing, as they
   always have. What is new with a body is fur under the things at the
   neck and under the back's things that now sit at the hip and on the
   chest. For each of those, on the theme's ink and on the orangutan's
   hair, in both themes, this draws the body with the thing and without
   it, finds the thing's pixels by the difference, and walks the thing's
   edge where it touches fur. At each step it takes the thing's own line
   or its body just inside the line, whichever stands further from the
   fur, as the art standard words it: "the body, the outline or the rim is
   told apart at 3:1 or better" (art/STANDARD.md, section 11).

   A thing passes when at least 80 in 100 of that edge stands 3 to 1 or
   better from the fur. The rest is left for the places where an arm or
   the head passes in front of the thing: that edge is the arm's, not the
   thing's own, and this gate cannot tell the two apart. Without the rim
   of paper that body-figure.js draws round each of these things, the
   most any of them reached on the orangutan's hair was 69 in 100.

     npm run body-worn            (starts no server; it draws in a browser)
*/
import { chromium } from "./lib/gate-browser.mjs";
import { bodyFigureSvgWith } from "../lib/og/body-figure.js";
import { outfitSvg } from "../lib/og/outfit.js";
import { DEPOT_ART } from "../lib/og/depot-art.js";
import { COATS } from "../lib/og/body.js";

const ITEMS = Object.keys(DEPOT_ART).filter((i) => /^(head|face|neck|back|flag)-/.test(i));
const THEMES = { light: ["#111111", "#ffffff"], dark: ["#ededed", "#111111"] };
const WHO = { gorilla: null, orangutan: "#B0521F" };
const SIZE = 420;
let pass = 0, fail = 0;
const chk = (ok, what, detail = "") => { ok ? pass++ : fail++; console.log(`  ${ok ? "PASS" : "FAIL"}  ${what}${detail ? "  " + detail : ""}`); };

const jobs = [];
for (const [th, [ink, paper]] of Object.entries(THEMES)) for (const [who, hair] of Object.entries(WHO)) for (const id of ITEMS) {
  const draw = (worn) => bodyFigureSvgWith(outfitSvg, { who, worn, size: SIZE, ink, paper, band: "red", seed: "w" }).svg;
  jobs.push({ th, who, id, fur: hair || ink, a: draw([id]), b: draw([]) });
}
/* Every coat (release 2 of the body): a coat colors the head too, so here
   every thing a picture can wear is measured, on the head as well, on
   the coat's own fur for each theme. */
const ALL = Object.keys(DEPOT_ART).filter((i) => /^(head|face|neck|back|flag)-/.test(i));
for (const [th, [ink, paper]] of Object.entries(THEMES)) for (const coat of Object.keys(COATS)) for (const id of ALL) {
  const draw = (worn) => bodyFigureSvgWith(outfitSvg, { who: "gorilla", worn, size: SIZE, ink, paper, band: "red", seed: "w", dark: th === "dark", body: `b1:oak:kkkkk:${coat}:-:-:ready` }).svg;
  jobs.push({ th, who: `${COATS[coat].name} coat`, id, fur: COATS[coat][th], a: draw([id]), b: draw([]) });
}
/* The wider measure (BODY_WORN_WIDE=1; about a quarter of an hour): the
   two ends of the builds, Boulder and Reed, and Oak with each slider at
   both ends, on the ink, on the orangutan's hair, and on the two coats
   that come nearest to failing on Oak, sand and russet. Run it when a
   build, a slider, a coat, or a thing worn changes. */
if (process.env.BODY_WORN_WIDE === "1") {
  const ends = ["boulder:kkkkk", "reed:kkkkk", ...[0, 1, 2, 3, 4].flatMap((i) => ["a", "u"].map((c) => `oak:${"kkkkk".slice(0, i)}${c}${"kkkkk".slice(i + 1)}`))];
  for (const [th, [ink, paper]] of Object.entries(THEMES)) for (const bd of ends) for (const fr of ["ink", "orangutan", "sand", "russet"]) for (const id of ALL) {
    const who = fr === "orangutan" ? "orangutan" : "gorilla", coat = COATS[fr] ? fr : "ink";
    const draw = (worn) => bodyFigureSvgWith(outfitSvg, { who, worn, size: SIZE, ink, paper, band: "red", seed: "w", dark: th === "dark", body: `b1:${bd}:${coat}:-:-:ready` }).svg;
    jobs.push({ th, who: `${bd} on ${fr}`, id, fur: fr === "orangutan" ? WHO.orangutan : COATS[fr] ? COATS[fr][th] : ink, a: draw([id]), b: draw([]) });
  }
}
/* The other three stances (BODY_WORN_STANCES=1; about half an hour): the
   same ends of the builds and the sliders, typing, proud, and relaxed, on
   the ink and on sand, the coat nearest to failing. */
if (process.env.BODY_WORN_STANCES === "1") {
  const ends = ["boulder:kkkkk", "reed:kkkkk", ...[0, 1, 2, 3, 4].flatMap((i) => ["a", "u"].map((c) => `oak:${"kkkkk".slice(0, i)}${c}${"kkkkk".slice(i + 1)}`))];
  for (const [th, [ink, paper]] of Object.entries(THEMES)) for (const st of ["typing", "proud", "relaxed"]) for (const bd of ends) for (const fr of ["ink", "sand"]) for (const id of ALL) {
    const draw = (worn) => bodyFigureSvgWith(outfitSvg, { who: "gorilla", worn, size: SIZE, ink, paper, band: "red", seed: "w", dark: th === "dark", body: `b1:${bd}:${fr}:-:-:${st}` }).svg;
    jobs.push({ th, who: `${bd} ${st} on ${fr}`, id, fur: COATS[fr] ? COATS[fr][th] : ink, a: draw([id]), b: draw([]) });
  }
}
const browser = await chromium.launch(), page = await browser.newPage();
const measure = (jobs) => page.evaluate(async (jobs) => {
  const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (x, y) => (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  const pixels = (svg) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0); res(g.getImageData(0, 0, c.width, c.height)); }; im.onerror = rej; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });
  const rows = [];
  for (const j of jobs) {
    const A = await pixels(j.a), B = await pixels(j.b), w = A.width, h = A.height, d = A.data, e = B.data;
    const fur = [1, 3, 5].map((i) => parseInt(j.fur.slice(i, i + 2), 16)), furL = lum(...fur);
    const differs = (i) => Math.abs(d[i] - e[i]) + Math.abs(d[i + 1] - e[i + 1]) + Math.abs(d[i + 2] - e[i + 2]) + Math.abs(d[i + 3] - e[i + 3]) > 24;
    /* A thing is where the two drawings differ. Where a part of the thing
       has the very color of the fur under it (a brass badge on a sand
       coat), the drawings do not differ there, and the speck would be
       taken for fur showing through. So a small island that does not
       differ, wholly inside the thing, is counted as the thing. */
    const mask = new Uint8Array(w * h); for (let q = 0; q < w * h; q++) mask[q] = differs(q * 4) ? 1 : 0;
    { const seen = new Uint8Array(w * h), stack = [];
      for (let q0 = 0; q0 < w * h; q0++) { if (mask[q0] || seen[q0]) continue;
        const isle = []; let open = false; stack.push(q0); seen[q0] = 1;
        while (stack.length) { const q = stack.pop(); if (isle.length < 160) isle.push(q); else open = true; const x = q % w, y = (q - x) / w;
          if (x === 0 || y === 0 || x === w - 1 || y === h - 1) open = true;
          for (const k of [q - 1, q + 1, q - w, q + w]) { if (k < 0 || k >= w * h || mask[k] || seen[k]) continue; if ((k === q - 1 && x === 0) || (k === q + 1 && x === w - 1)) continue; seen[k] = 1; stack.push(k); } }
        if (!open) for (const q of isle) mask[q] = 1; } }
    const isItem = (i) => mask[i >> 2] === 1;
    const isFur = (i) => d[i + 3] > 250 && Math.abs(d[i] - fur[0]) + Math.abs(d[i + 1] - fur[1]) + Math.abs(d[i + 2] - fur[2]) < 12;
    let edge = 0, good = 0, item = 0; const R = 5;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = (y * w + x) * 4; if (!isItem(i) || d[i + 3] < 250) continue; item++;
      let touches = false; for (const k of [i - 4, i + 4, i - w * 4, i + w * 4]) if (!isItem(k) && isFur(k)) { touches = true; break; }
      if (!touches) continue; edge++;
      /* The thing's own line, or its body just inside the line: the best of what lies within a few pixels. */
      let best = 0; for (let dy = -R; dy <= R && best < 3; dy++) for (let dx = -R; dx <= R; dx++) { const k = ((y + dy) * w + x + dx) * 4; if (y + dy < 0 || y + dy >= h || x + dx < 0 || x + dx >= w || !isItem(k) || d[k + 3] < 250) continue; const c = ratio(lum(d[k], d[k + 1], d[k + 2]), furL); if (c > best) best = c; }
      if (best >= 3) good++; }
    rows.push({ th: j.th, who: j.who, id: j.id, item, edge, good });
  }
  return rows;
}, jobs);
const out = [];
for (let i = 0; i < jobs.length; i += 60) out.push(...(await measure(jobs.slice(i, i + 60))));
await browser.close();

console.log(`What is worn, on a body: ${ITEMS.length} things that lie on fur, on the theme's ink and on the orangutan's hair, and all ${ALL.length} things on each of ${Object.keys(COATS).length} coats, in both themes`);
const by = {};
for (const r of out) (by[`${r.th}, ${r.who}`] ||= []).push(r);
for (const [k, rows] of Object.entries(by)) {
  const drawn = rows.filter((r) => r.item > 0), bad = drawn.filter((r) => r.edge >= 12 && r.good / r.edge < 0.8);
  chk(drawn.length === rows.length, `${k}: every thing is in the drawing (${rows.length})`, rows.filter((r) => !r.item).map((r) => r.id).join(" "));
  chk(!bad.length, `${k}: each stands 3 to 1 from the fur along 80 in 100 of the edge that touches it`, bad.map((r) => `${r.id} ${Math.round((100 * r.good) / r.edge)} in 100`).join(", "));
}
/* The measure passes at 80 in 100 and not at 100, for a reason: where the
   head, a hand, or a lock of fur lies over a thing, the test cannot tell
   that crossing from the thing's own edge, and a small thing mostly under
   the board has little edge to count. Everything under 90 is named here,
   so that a thing that slips is seen before it fails. */
{ const sc = (r) => Math.round((100 * r.good) / r.edge), low = {}; for (const r of out) if (r.item > 0 && r.edge >= 12 && sc(r) < 90) (low[r.id] ||= []).push(sc(r));
  console.log(`\nUnder 90 in 100 (${out.length} drawings): ${Object.entries(low).map(([id, v]) => `${id} ${v.length} times, lowest ${Math.min(...v)}`).join("; ") || "none"}`); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
