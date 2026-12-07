/* node art/quarters/iso/outside-things-check.mjs : checks for the fifteen things placed outside (outside-things.mjs).

   1. Every id draws alone in the four views, both themes, summer and winter, without throwing; nothing NaN; every color
      a var() or none (the mark's cut-out mask keeps its own black and white, inside <mask>).
   2. Placed on the Bungalow (step 3) and headquarters (step 5), each sits inside the outside's frame (its picture inside
      the outside's viewBox; a yard thing's footprint inside the plot and the fence, clear of the house and of every
      fixed thing standing on the lawn).
   3. No placed thing is hidden behind the house at the default view: of the points on the faces it shows, at most 10
      percent may be covered by the house, both in the world (a ray from the point toward the camera meets a face of
      the house) and in the painter's order (a part of the house drawn after it covers the point on screen).
   4. No depth-order cycle involves a placed thing.
   5. The fullest outside (every combination of one door, one roof and one yard thing) stays at or under 1,600
      elements at night in summer, the season the site draws; the other seasons are reported.
   6. With no things placed, both outsides draw byte for byte what they drew before (the outside modules as they are on
      OUTSIDE_BASE, origin/art/quarters-wave by default), in every season.

   The headquarters' outside imports scene/inside.mjs, which imports the avatar body from another checkout; run with a
   resolve hook when that checkout is absent (see NOTES.md). */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { OUTSIDE_THING_IDS, PLACES, ANCHORS, aloneScene, ready, draw } from "./outside-things.mjs";
import { renderer, sorted, leaves } from "./scene/lib.mjs";
import { svgDoc } from "./scene/doc.mjs";
import { drawThing as hqDraw } from "./scene-hq/hq-lib.mjs";
import { rbb, sep, screenOverlap } from "./kit.mjs";
import * as BUNG from "./scene/outside.mjs";
import * as HQ from "./scene-hq/outside-hq.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
await ready();
const fails = [], fail = (m) => fails.push(m), notes = [];
const els = (s) => (s.match(/<[a-zA-Z]/g) || []).length;
const colorOk = (v) => /^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none|url\(#[\w-]+\))$/.test(v);
const noMask = (s) => s.replace(/<mask[^]*?<\/mask>/g, "");

/* ---- 1. alone ---- */
for (const id of OUTSIDE_THING_IDS) for (const season of ["summer", "winter"]) for (const view of [0, 1, 2, 3]) {
  let sc;
  try { sc = aloneScene(id, { view, season, renderer, S: 48 }); } catch (e) { fail(`${id} ${season} view ${view}: throws ${e.message}`); continue; }
  const { R } = sc;
  let body = "";
  for (const g of sc.ground) body += R.drawThing(g, { edge: "var(--vb-line)" }).svg;
  for (const n of sorted(sc.solids, view, sc.W, sc.D)) body += hqDraw(R, n, {}).svg;
  for (const mode of ["light", "dark"]) {
    const svg = svgDoc(body, [R.B.x0, R.B.y0, R.B.x1 - R.B.x0, R.B.y1 - R.B.y0], { mode, time: mode === "dark" ? "night" : "day" });
    const name = `${id} alone, ${season}, view ${view}, ${mode}`;
    if (/NaN|undefined|Infinity/.test(svg)) fail(`${name}: NaN or undefined`);
    for (const m of noMask(body).matchAll(/ (fill|stroke)="([^"]*)"/g)) if (!colorOk(m[2])) { fail(`${name}: ${m[1]} ${m[2]} is not var(...) or none`); break; }
    if (!/<path/.test(body)) fail(`${name}: draws nothing`);
  }
}

/* ---- the outsides ---- */
const KINDS = { bungalow: BUNG, hq: HQ };
const build = (kind, things, season = "summer", S = 40) => { const M = KINDS[kind], o = M.buildOutside({ S, season, pre: "o", things }); return { o, p: M.paintOutside(o) }; };
const docOf = (kind, p, time = "night") => { let body = p.body; if (p.doorFrames) body = body.replace(/<g class="dfs"([^>]*)><\/g>/, (x, a) => `<g class="dfs"${a}>${p.doorFrames[0]}</g>`); return svgDoc(body, p.vb, { mode: "light", time, on: time === "day" ? [] : ["porch"], cls: "dr-0", extra: kind === "hq" ? HQ.YARD_CSS : "" }); };

/* the house's faces in the world, and its nodes */
const houseNodes = (o) => o.nodes.map((q) => q.node).filter((n) => n.id === "house" || n.housePart);
function houseFaces(o) {
  const out = [];
  for (const n of houseNodes(o)) if (n.items) for (const l of leaves(n.items)) for (const p of l.polys || []) if (p.mat != null && p.pts.length >= 3) out.push(p);
  return out;
}
/* sample points on the faces of a thing that the camera sees (view 0 looks along -(1, 1, 1)) */
function samples(node, front = null) {
  const pts = [];
  const walk = (s) => { if (s.items) return s.items.forEach(walk); for (const p of s.polys || []) { if (p.n[0] + p.n[1] + p.n[2] <= 1e-6 || p.glow) continue; if (front && p.n[0] * front[0] + p.n[1] * front[1] < 0.7) continue; const c = [0, 1, 2].map((i) => p.pts.reduce((a, q) => a + q[i], 0) / p.pts.length); pts.push(c); for (const q of p.pts) pts.push(q.map((v, i) => c[i] + (v - c[i]) * 0.7)); } if (s.cyl) { const c = s.cyl; pts.push([c.cx, c.cy, c.z + c.h], [c.cx + c.r * 0.7, c.cy, c.z + c.h * 0.5], [c.cx, c.cy + c.r * 0.7, c.z + c.h * 0.5]); } };
  walk(node);
  return pts;
}
/* does the ray from p toward the camera, (1, 1, 1), meet the face? */
function rayHits(p, f) {
  const d = [1, 1, 1], n = f.n, a = f.pts[0], den = n[0] * d[0] + n[1] * d[1] + n[2] * d[2];
  if (Math.abs(den) < 1e-9) return false;
  const t = (n[0] * (a[0] - p[0]) + n[1] * (a[1] - p[1]) + n[2] * (a[2] - p[2])) / den;
  if (t < 0.02) return false;
  const q = [p[0] + t, p[1] + t, p[2] + t], ax = [Math.abs(n[0]), Math.abs(n[1]), Math.abs(n[2])], drop = ax.indexOf(Math.max(...ax)), [i, j] = [0, 1, 2].filter((k) => k !== drop);
  return inPoly([q[i], q[j]], f.pts.map((v) => [v[i], v[j]]));
}
function inPoly([x, y], poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
function cycleWith(nodes, ids) {
  const n = nodes.length, bb = nodes.map((s) => rbb(s, 0, 5, 4)), out = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (!screenOverlap(bb[i], bb[j])) continue; const ab = sep(bb[i], bb[j]), ba = sep(bb[j], bb[i]); if (ab && !ba) { out[i].push(j); indeg[j]++; } else if (ba && !ab) { out[j].push(i); indeg[i]++; } }
  const q = []; for (let i = 0; i < n; i++) if (!indeg[i]) q.push(i);
  while (q.length) { const a = q.pop(); for (const b of out[a]) if (!--indeg[b]) q.push(b); }
  return nodes.filter((s, i) => indeg[i] > 0 && ids.includes(s.id)).map((s) => s.id);
}

const hidden = {};
for (const kind of Object.keys(KINDS)) {
  const A = ANCHORS[kind];
  for (const id of OUTSIDE_THING_IDS) {
    const { o, p } = build(kind, [id]);
    const R = o.R, mine = o.nodes.filter((q) => q.node.thing === id).map((q) => q.node), name = `${kind} ${id}`;
    const isFrame = kind === "hq" && id !== "door-bell" && PLACES.door.includes(id);
    if (isFrame) {
      if (!o.doorThing || o.doorThing.id !== id) { fail(`${name}: not given to the door's frames`); continue; }
      const op = A.door.opening;
      for (const t of [0, 90]) { const g = o.doorThing.leafAt(t), b = g.bb; const tol = id === "door-beads" ? 0.03 : 0.09; // the bead curtain's rod runs into the jambs, as a rod does
        if (t === 0 && (b[1] < op.y0 + tol || b[4] > op.y1 - tol || b[0] < op.x0 - 0.01 || b[3] > op.x1 + 0.01 || b[5] > 2.2)) fail(`${name}: the shut leaf ${b.map((v) => v.toFixed(2))} leaves the opening`); }
      if (!p.doorFrames.every((f, i) => f.length > 40)) fail(`${name}: a door frame is empty`);
      continue;
    }
    if (mine.length !== 1) { fail(`${name}: ${mine.length} nodes`); continue; }
    const node = mine[0], g = draw(id, { R, view: 0, season: "summer", at: A });
    // 2. inside the frame
    const vb = p.vb, b = node.bb;
    for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) { const [sx, sy] = R.pj(x, y, z); if (sx < vb[0] || sx > vb[0] + vb[2] || sy < vb[1] || sy > vb[1] + vb[3]) { fail(`${name}: outside the viewBox at (${x}, ${y}, ${z})`); break; } }
    if (PLACES.yard.includes(id)) {
      if (b[0] < -8.7 || b[1] < -1.4 || b[3] > 9.6 || b[4] > (kind === "hq" ? 9.1 : 7.6)) fail(`${name}: footprint ${b.slice(0, 2)}..${b.slice(3, 5)} leaves the plot inside the fence`);
      const fp = node.solid;
      for (const q of o.nodes) {
        const n = q.node; if (n === node || n.id === "ground" || n.solid === null || n.plate || n.id === "doorstep") continue;
        const ob = n.housePart || n.id === "house" ? null : (n.solid || n.bb);
        const boxes = ob ? [ob] : leaves(n.items || []).filter((l) => l.bb[2] < 0.5 && l.bb[5] > 0.2).map((l) => l.bb);
        if (boxes.some((c) => fp[0] < c[3] - 0.02 && c[0] < fp[3] - 0.02 && fp[1] < c[4] - 0.02 && c[1] < fp[4] - 0.02)) fail(`${name}: stands in ${n.id}`);
      }
    }
    // 3. hidden behind the house
    // a door thing stands in its doorway: its face to the yard is what must show (the reveal hides its edges, as it should)
    const pts = samples(g, PLACES.door.includes(id) && id !== "door-bell" ? [1, 0] : null), faces = houseFaces(o);
    let geo = 0; for (const s of pts) if (faces.some((f) => rayHits(s, f))) geo++;
    const order = sorted(o.nodes.map((q) => q.node).filter((q) => !q.hidden), 0, 5, 4), after = order.slice(order.indexOf(node) + 1).filter((n) => n.id === "house" || n.housePart);
    const scr = after.flatMap((n) => leaves(n.items || []).flatMap((l) => (l.polys || []).filter((pp) => pp.mat != null && pp.n[0] + pp.n[1] + pp.n[2] > 1e-6).map((pp) => pp.pts.map((v) => R.pj(...v)))));
    let paint = 0; for (const s of pts) { const q = R.pj(...s); if (scr.some((poly) => inPoly(q, poly))) paint++; }
    const fg = geo / pts.length, fpnt = paint / pts.length;
    hidden[name] = [fg, fpnt];
    if (fg > 0.1) fail(`${name}: ${(fg * 100).toFixed(0)} percent of it is behind the house (in the world)`);
    if (fpnt > 0.1) fail(`${name}: ${(fpnt * 100).toFixed(0)} percent of it is painted over by the house`);
    // 4. depth cycles
    const c = cycleWith(o.nodes.map((q) => q.node).filter((q) => !q.hidden), [node.id]); if (c.length) fail(`${name}: in a depth-order cycle`);
  }
}

/* ---- 5. elements ---- */
const counts = {};
for (const kind of Object.keys(KINDS)) {
  let max = 0, at = null;
  for (const d of PLACES.door) for (const r of PLACES.roof) for (const y of PLACES.yard) {
    const { p } = build(kind, [d, r, y]), svg = docOf(kind, p, "night"), n = els(svg);
    if (n > max) { max = n; at = [d, r, y]; }
    if (/NaN|undefined/.test(svg)) fail(`${kind} ${[d, r, y]}: NaN or undefined`);
  }
  counts[kind] = { summer: [max, at] };
  if (max > 1600) fail(`${kind}: the fullest outside is ${max} elements at night (${at.join(", ")}), over 1,600`);
  for (const season of ["spring", "autumn", "winter", "rain"]) { const e0 = els(docOf(kind, build(kind, [], season).p)), e1 = els(docOf(kind, build(kind, at, season).p)); counts[kind][season] = [e1, e0]; }
  counts[kind].empty = els(docOf(kind, build(kind, []).p));
}

/* ---- 6. unchanged with no things ----
   Each outside is drawn in a fresh process, the seasons in order, once from the module as it is on BASE and once as it
   is here: the kit numbers its solids as it makes them and one id (the doormat's) shows that number, so two drawings
   compare byte for byte only from the same start. */
const BASE = process.env.OUTSIDE_BASE || "origin/art/quarters-wave";
const tmp = [];
const HASHER = `import { createHash } from "node:crypto"; const M = await import(process.argv[1]); const out = {};
for (const season of M.SEASONS) { const p = M.paintOutside(M.buildOutside({ S: 40, season, pre: "o" })); out[season] = createHash("sha256").update(JSON.stringify({ body: p.body, vb: p.vb, f: p.doorFrames, nav: p.nav })).digest("hex"); }
console.log(JSON.stringify(out));`;
const hashes = (file) => JSON.parse(execFileSync(process.execPath, [...process.execArgv, "--input-type=module", "-e", HASHER, file], { cwd: here, encoding: "utf8", maxBuffer: 1 << 26 }).trim().split("\n").pop());
try {
  for (const [kind, rel] of [["bungalow", "scene/outside.mjs"], ["hq", "scene-hq/outside-hq.mjs"]]) {
    const src = execFileSync("git", ["show", `${BASE}:art/quarters/iso/${rel}`], { cwd: here, encoding: "utf8" });
    const f = path.join(here, path.dirname(rel), `.base-${process.pid}-${path.basename(rel)}`);
    fs.writeFileSync(f, src); tmp.push(f);
    const a = hashes(pathToFileURL(f).href), b = hashes(pathToFileURL(path.join(here, rel)).href);
    for (const season of Object.keys(a)) if (a[season] !== b[season]) fail(`${kind} ${season}: the empty outside differs from ${BASE}`);
    notes.push(`${kind}: the empty outside matches ${BASE} in ${Object.keys(a).length} seasons`);
  }
} catch (e) { fail(`could not compare with ${BASE}: ${e.message}`); }
finally { for (const f of tmp) fs.rmSync(f, { force: true }); }

console.log("elements at night (summer: the fullest combination; other seasons: that combination, then the empty outside):");
for (const [k, c] of Object.entries(counts)) console.log(`  ${k}: empty ${c.empty}; fullest ${c.summer[0]} (${c.summer[1].join(", ")}); ` + ["spring", "autumn", "winter", "rain"].map((s) => `${s} ${c[s][0]} (empty ${c[s][1]})`).join(", "));
console.log("hidden by the house (world, painter), worst three:", Object.entries(hidden).sort((a, b) => Math.max(...b[1]) - Math.max(...a[1])).slice(0, 3).map(([n, [g, q]]) => `${n} ${(g * 100).toFixed(0)}%/${(q * 100).toFixed(0)}%`).join("; "));
for (const n of notes) console.log(n);
if (fails.length) { console.log(`${fails.length} failures:\n  ` + fails.slice(0, 60).join("\n  ")); process.exit(1); }
console.log(`outside things: ${OUTSIDE_THING_IDS.length} things, every check passed`);
