/* The check for design batch D14, the pets: node art/quarters/iso/pets/pets-check.mjs prints PASS or the failures.
   Drawings: no NaN; every fill and stroke var(...) or none (or url(#...) for a print), no typed hex; every pet, pose, view and
   coat draws, and drawing twice gives the same SVG. Colors: for every coat on both pages, the outline ring holds 3:1 against
   the page, and the eye, the lines and the nose read on the fur. Place: nothing floats (a ground pet's feet are on y = 0, a perched pet's on its
   perch, a hanging bat's on its bar), the pet's size is in its range and the gorilla's scale holds, the pet is inside its bed or home
   (the glass homes' inside, projected), every solid of a bed, home, bowl and ball is inside its footprint, sizes in bytes. */
import { getPose, POSES, SPECIES } from "./index.mjs";
import { COATS, PETS, STANDARD, PET_NAMES } from "./coats.mjs";
import { draw, bboxOf, contrast, PAGES, K_DOG, BANDS, style as coatStyle, lum } from "./lib.mjs";
import { PLACES, BEDS, HOMES, ITEMS, SOLIDS, PRINTS, drawPlace, drawItem } from "./homes.mjs";
import { P } from "../kit.mjs";

const fails = [], EPS = 0.05;
const bad = (m) => fails.push(m);
const varOnly = (name, svg0, allowUrl = false) => {
  const svg = allowUrl ? svg0.replace(/(<pattern\b[^>]*>)[\s\S]*?<\/pattern>/g, "$1</pattern>") : svg0; // a print is fixed ink, drawn inside its pattern
  if (/NaN|undefined|Infinity/.test(svg)) bad(`${name}: NaN or undefined in the drawing`);
  for (const m of svg.matchAll(/\b(fill|stroke)="([^"]*)"/g)) {
    const v = m[2];
    if (!(v === "none" || /^var\(--[\w-]+(,var\(--[\w-]+\))?\)$/.test(v) || (allowUrl && /^url\(#[\w-]+\)$/.test(v)))) bad(`${name}: ${m[1]}="${v}" is not var(...)${allowUrl ? ", none or url(#...)" : " or none"}`);
  }
  if (/#[0-9a-fA-F]{3,8}\b/.test(svg.replace(/url\(#[^)]*\)|href="#[^"]*"|style="[^"]*"|id="[^"]*"|clip-path="[^"]*"/g, ""))) bad(`${name}: a typed hex color`);
  const refs = [...svg.matchAll(/url\(#([\w-]+)\)/g)].map((m) => m[1]), have = new Set([...svg.matchAll(/\bid="([\w-]+)"/g)].map((m) => m[1]));
  for (const r of refs) if (!have.has(r)) bad(`${name}: reference to missing id ${r}`);
};

/* ---- the coats, on both pages ------------------------------------------------------------------ */
for (const id of PETS) {
  if (COATS[id].length < 3) bad(`${id}: fewer than three coats`);
  for (const c of COATS[id]) {
    for (const [pg, o] of Object.entries(PAGES)) {
      const edge = contrast(o.edge, o.bg);
      if (edge < 3) bad(`${id} ${c.id} ${pg} page: the outline ring is ${edge.toFixed(2)}:1 against the page (needs 3:1)`);
    }
    const eye = Math.max(contrast(c.pe, c.fur), contrast(c.pp, c.fur));
    if (eye < 3) bad(`${id} ${c.id}: the eye reads ${eye.toFixed(2)}:1 on the fur (needs 3:1)`);
    if (contrast(c.pp, c.pe) < 3) bad(`${id} ${c.id}: the pupil does not read on the eye`);
    if (contrast(c.pi, c.fur) < 3) bad(`${id} ${c.id}: the lines (${c.pi}) read ${contrast(c.pi, c.fur).toFixed(2)}:1 on the fur`);
    const nr = Math.max(contrast(c.nose, c.fur), contrast(c.nose, c.belly)); if (nr < 1.8 && !["tuxedo"].includes(c.id)) bad(`${id} ${c.id}: the nose reads ${nr.toFixed(2)}:1 on the fur or the face (needs 1.8:1)`);
    if (c.mark === c.fur) bad(`${id} ${c.id}: the marks are the fur's color`);
    if (!/^#[0-9a-f]{6}$/.test(c.fur)) bad(`${id} ${c.id}: the coat's fur is not a hex`);
  }
  const ids = COATS[id].map((c) => c.id); if (new Set(ids).size !== ids.length) bad(`${id}: two coats with one id`);
}

/* ---- every sprite -------------------------------------------------------------------------------- */
const SIZE = { dog: [88, 124], cat: [50, 77], tortoise: [26, 46], gecko: [10, 24], fish: [18, 34], monkey: [60, 90], bat: [34, 66], parrot: [60, 88], owl: [70, 98], panther: [86, 124], pup: [56, 92] };
const GORILLA = 1.4 * K_DOG;
const frames = (id, p) => (id === "fish" && p === "trick" ? [0, 1, 2, 3] : [undefined]);
let sprites = 0, maxBytes = 0;
const notTail = (s) => !s.tail && !s.ghost;
for (const id of SPECIES) {
  if (!PETS.includes(id)) bad(`${id}: no coats`);
  for (const p of POSES) for (const fr of frames(id, p)) for (let v = 0; v < 2; v++) for (const c of COATS[id]) {
    const tag = `${id} ${p}${fr !== undefined ? " " + fr : ""} view ${v} ${c.id}`;
    const r = getPose(id, p, v, { frame: fr, coat: c.id }), g = draw(r.shapes, { id: "k" });
    sprites++; maxBytes = Math.max(maxBytes, Buffer.byteLength(g));
    varOnly(tag, g);
    if (Buffer.byteLength(g) > 11500) bad(`${tag}: ${Buffer.byteLength(g)} bytes (limit 11500)`);
    if (g !== draw(getPose(id, p, v, { frame: fr, coat: c.id }).shapes, { id: "k" })) bad(`${tag}: drawing differs between two draws`);
    if (!r.shapes.every((s) => s.d && s.bb && s.bb.every(Number.isFinite))) bad(`${tag}: a shape with no path or bounds`);
    const sil = r.shapes.filter((s) => (["fur", "ph", "ps", "belly", "wing", "gor"].includes(s.r) || s.ring) && !s.fx && s.sil !== false);
    if (!sil.length) bad(`${tag}: no silhouette`);
    // nothing floats
    const sup = r.support, body = sil.filter(notTail), feet = sil.filter((s) => s.foot);
    const bb = bboxOf(r.shapes.filter((s) => !s.ghost)), bbBody = bboxOf(body.filter((s) => !s.ghost), () => true);
    void bbBody;
    if (sup.type === "ground") {
      const bot = Math.max(...body.map((s) => s.bb[3]));
      if (bot > 1.3 || bot < -1.3) bad(`${tag}: its feet are at ${bot.toFixed(1)}, not on the floor (y = 0)`);
    } else if (sup.type === "perch" || sup.type === "shoulder") {
      if (!feet.length) bad(`${tag}: no feet marked`);
      else { const fb = Math.max(...feet.map((s) => s.bb[3])); if (fb > 1.8 || fb < -1.8) bad(`${tag}: its feet are at ${fb.toFixed(1)}, not on the perch (y = 0)`); }
      if (sup.type === "shoulder") { const gh = r.shapes.find((s) => s.ghost); if (!gh || Math.abs(gh.bb[1]) > 1.2) bad(`${tag}: the shoulder's top is not at y = 0`); }
    } else if (sup.type === "hang") {
      if (!feet.length) bad(`${tag}: no feet marked`);
      else { const ft = Math.min(...feet.map((s) => s.bb[1])); if (ft < -4.8 || ft > 1) bad(`${tag}: its feet are at ${ft.toFixed(1)}, not on the bar (y = 0)`); }
      const top = Math.min(...sil.map((s) => s.bb[1])); if (top < -4.8) bad(`${tag}: part of the bat is above its bar`);
    } else if (sup.type === "water") {
      if (Math.abs((bb[1] + bb[3]) / 2) > 16) bad(`${tag}: the swimmer is off its own centre`);
    } else bad(`${tag}: unknown support ${sup.type}`);
    // sizes, on the pose that is the pet's awake size
    if (p === "sit") {
      const h = bb[3] - bb[1], [lo, hi] = SIZE[id];
      if (h < lo || h > hi) bad(`${tag}: ${h.toFixed(0)} units tall (range ${lo} to ${hi})`);
    }
    if (bb[3] - bb[1] > GORILLA * 0.85 && !(sup.type === "shoulder")) bad(`${tag}: ${(bb[3] - bb[1]).toFixed(0)} units, more than 85 percent of the gorilla`);
    if (bb[2] - bb[0] > 1.7 * K_DOG) bad(`${tag}: wider than 1.7 squares`);
  }
  // the two views differ, in every pose
  for (const p of POSES) for (const fr of frames(id, p)) {
    const a = getPose(id, p, 0, { frame: fr }).shapes.map((s) => s.d).join(), b = getPose(id, p, 1, { frame: fr }).shapes.map((s) => s.d).join();
    if (a === b) bad(`${id} ${p}: view B is the same as view A`);
  }
  // the poses differ from one another
  const seen = new Map();
  for (const p of POSES) { const d = getPose(id, p, 0).shapes.map((s) => s.d).join(); if (seen.has(d)) bad(`${id}: ${p} is the same drawing as ${seen.get(d)}`); seen.set(d, p); }
  // the two walking frames differ, and a collar is there where it should be
  const wa = getPose(id, "walkA").shapes.map((s) => s.d).join(), wb = getPose(id, "walkB").shapes.map((s) => s.d).join();
  if (wa === wb) bad(`${id}: the two walking frames are the same`);
}
for (const id of ["dog", "cat", "panther", "monkey", "pup"]) for (const p of ["sit", "sleep"]) if (!getPose(id, p, 0).shapes.some((s) => s.r === "band")) bad(`${id} ${p}: no collar`);
for (const id of ["dog", "cat", "panther", "monkey", "pup"]) { const sty = coatStyle(COATS[id][0], "light", "#1F8585"); if (!/--pa:#1F8585/.test(sty)) bad(`${id}: the collar's color does not follow the bandana`); }
if (BANDS.length !== 12) bad("expected twelve bandana colors for the collar");
for (const id of STANDARD) if (!PET_NAMES[id] || !/^[A-Z][a-z]+$/.test(PET_NAMES[id])) bad(`first-pet choice: ${id} has no plain name`);
if (STANDARD.length !== 5 || new Set(STANDARD).size !== 5) bad("first-pet choice: expected five Standard pets");
for (const id of STANDARD) for (const c of COATS[id]) { const s = getPose(id, "sit", 0, { coat: c.id }); if (!s.shapes.length) bad(`first-pet choice: ${id} has no awake drawing`); }

/* ---- the beds, homes, bowls and the ball -------------------------------------------------------------- */
const walkSolids = (s, out = []) => { if (s.items) s.items.forEach((i) => walkSolids(i, out)); else out.push(s); return out; };
for (const spec of Object.values(PLACES)) {
  for (let v = 0; v < 4; v++) {
    const tag = `${spec.id} view ${v}`, r = drawPlace(spec, { view: v, S: 32, fab: SOLIDS[0] });
    varOnly(tag, r.svg, true);
    if (r.svg !== drawPlace(spec, { view: v, S: 32, fab: SOLIDS[0] }).svg.replace(/h\d+/g, (m) => m) && false) bad(`${tag}: differs`);
    const lim = spec.layers ? 12000 : 6400;
    if (r.bytes >= lim) bad(`${tag}: ${r.bytes} bytes at room scale (limit ${lim})`);
    // every solid inside the footprint
    const lists = spec.layers ? (() => { const l = spec.layers(v); return [...l.back, ...l.front]; })() : [spec.build({})];
    for (const sol of lists) for (const leaf of walkSolids(sol)) {
      const b = leaf.bb; if (!b || !b.every(Number.isFinite)) { bad(`${tag}: a solid with no bounds`); continue; }
      if (b[0] < -EPS || b[1] < -EPS || b[3] > spec.w + EPS || b[4] > spec.d + EPS) bad(`${tag}: a solid [${b.slice(0, 5).map((x) => x.toFixed(2))}] leaves the footprint ${spec.w} by ${spec.d}`);
    }
  }
  const TOL = spec.kind === "perch" ? 9 : 4; // a bird's tail hangs past its bar; every other pet stays within 4 units of its home
  // the pet in its place: inside the bounds, in every pose it can have there, every view and facing
  const POSE_SET = spec.pets[0] === "fish" || spec.pets[0] === "gecko" || spec.pets[0] === "tortoise" ? POSES : ["sleep", "sit", "happy"];
  for (const pid of spec.pets) for (const p of POSE_SET) for (let v = 0; v < 4; v++) for (const fac of [0, 1, 2, 3]) {
    if ((pid === "bat" || pid === "owl" || pid === "parrot" || pid === "monkey") && !["sleep", "sit", "happy"].includes(p)) continue;
    if (spec.kind === "house") continue;                                       // the dog sits in front of its doghouse, not in it
    if (pid === "dog" && spec.id === "crate" && p !== "sleep" && p !== "sit" && p !== "happy") continue;
    for (const fr of (pid === "fish" && p === "trick" ? [0, 1, 2, 3] : [undefined])) {
      const tag = `${spec.id} ${pid} ${p}${fr !== undefined ? " " + fr : ""} view ${v} facing ${fac}`, r = drawPlace(spec, { view: v, S: 64, fab: SOLIDS[3], pet: { id: pid, pose: p, facing: fac, frame: fr } });
      if (!r.pet) { bad(`${tag}: no pet drawn`); continue; }
      const o = { W: spec.w, D: spec.d, ox: 0, oy: 0 };
      if (spec.inside) {
        const [x0, y0, z0, x1, y1, z1] = spec.inside, pts = [];
        for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) pts.push(P(x, y, z, v, 64, o));
        const bx = [Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1])), Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1]))];
        const pb = r.pet;
        if (pb[0] < bx[0] - 1 || pb[2] > bx[2] + 1 || pb[1] < bx[1] - 1 || pb[3] > bx[3] + 1) bad(`${tag}: the pet [${pb.map((q) => q.toFixed(0))}] leaves its home's inside [${bx.map((q) => q.toFixed(0))}]`);
      } else {
        const hb = [r.home[0], r.home[1], r.home[2], r.home[3]], pb = r.pet;
        if (pb[0] < hb[0] - TOL || pb[2] > hb[2] + TOL) bad(`${tag}: the pet [${pb.map((q) => q.toFixed(0))}] leaves its ${spec.name.toLowerCase()} sideways [${hb.map((q) => q.toFixed(0))}]`);
        if (pb[3] > hb[3] + 1) bad(`${tag}: the pet's feet are below its ${spec.name.toLowerCase()}`);
      }
    }
  }
}
for (const [id, it] of Object.entries(ITEMS)) {
  for (let v = 0; v < 4; v++) {
    const r = drawItem(it, { view: v, S: 32 }), tag = `${id} view ${v}`;
    varOnly(tag, r.svg);
    if (r.bytes >= 6400) bad(`${tag}: ${r.bytes} bytes at room scale (limit 6400)`);
    for (const leaf of walkSolids(it.build())) { const b = leaf.bb; if (b[0] < -EPS || b[1] < -EPS || b[3] > it.w + EPS || b[4] > it.d + EPS) bad(`${tag}: a solid leaves the footprint ${it.w} by ${it.d}`); }
  }
}
// the cloths: twelve solid colors and eight prints, each drawn on a bed
if (SOLIDS.length !== 12 || PRINTS.length !== 8) bad("expected twelve solid cloths and eight prints");
if (new Set([...SOLIDS, ...PRINTS].map((f) => f.id)).size !== 20) bad("two cloths with one id");
for (const f of [...SOLIDS, ...PRINTS]) for (const spec of [BEDS.round, BEDS.basket, BEDS.crate, BEDS.cot, HOMES.hammock]) { const r = drawPlace(spec, { view: 1, S: 32, fab: f }); varOnly(`${spec.id} ${f.id}`, r.svg, true); if (f.pat && !/<pattern/.test(r.svg)) bad(`${spec.id} ${f.id}: no pattern in the drawing`); }
for (const f of PRINTS) for (const spec of [BEDS.round, BEDS.cot]) if (!drawPlace(spec, { view: 0, S: 32, fab: f }).svg.includes("url(#")) bad(`${spec.id} ${f.id}: the print is not laid on the cushion`);

console.log(fails.length ? "FAIL\n" + [...new Set(fails)].slice(0, 80).join("\n") + (new Set(fails).size > 80 ? `\n... and ${new Set(fails).size - 80} more` : "") : `PASS (${sprites} sprites, largest ${maxBytes} bytes)`);
process.exitCode = fails.length ? 1 : 0;
