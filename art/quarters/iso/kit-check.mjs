/* node art/quarters/iso/kit-check.mjs : the checks for the kit's shared rules, measured on every board's
   things and rooms. Prints PASS or the failures.

   1. Grounding. Every placed thing (a solid marked `shadow` or `mount`, every view) has a contact shadow
      that touches its base: a floor or desk thing's contact hull holds the middle of its base; a hung
      thing's shadow lies on its wall. The darkest part of the shadow (the contact over the cast) parts
      from the surface it lies on at 1.15:1 or better in both themes; a thing alone casts onto the page,
      #f4f1ea by day and #1d1c1a by night.
   2. Line weight by rank (art/STANDARD.md, section 5). In every drawing the faces are stroked at the inner
      weight, 60 percent of the outline; seams at the inner weight and fine marks at 40 percent, or left
      out where they would show under 1 px; every thing has its outline ring, and the outer edge (a face's
      stroke and the ring) comes to the full outline, never under 1 px; the outsides draw with the rooms'
      weights. */
import { render, rot, area2 } from "./kit.mjs";
import { VARS } from "../kit.mjs";
import { STEPS, buildRoom } from "./room.mjs";
import { HERO, show as heroShow } from "./hero.mjs";
import { DESK_THINGS, show as deskShow } from "./desk-things.mjs";
import { FLOOR_THINGS, show as floorShow, lodgeScene } from "./floor-things.mjs";
import { ALL_THINGS, show as wallShow } from "./wall-things.mjs";

const fails = [];
let checked = 0;
const PAGE = { light: "#f4f1ea", dark: "#1d1c1a" };

/* ---- colour ---- */
const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const rgba = (s) => { const m = s.match(/rgba?\(([^)]*)\)/); if (!m) return [...hex(s), 1]; const v = m[1].split(",").map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; };
export const resolve = (c, mode) => { for (let i = 0; i < 6 && /^var\(/.test(c); i++) { const m = c.match(/^var\(--([\w-]+)(?:,(.*))?\)$/); c = VARS[mode][m[1]] ?? m[2]; } return c; };
const over = (top, under) => { const [r, g, b, a] = top; return under.map((u, i) => [r, g, b][i] * a + u * (1 - a)); };
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const matTone = (m, k) => (Array.isArray(m) ? m[k] : typeof m === "string" ? `var(--vb-${m}${k === 0 ? "-hi" : k === 2 ? "-lo" : ""})` : null);

/* ---- what should be grounded in a scene ---- */
function expected(sc, view) {
  const out = [];
  const walk = (list, top) => { for (const n of list || []) { if (n.shade || n.ao) continue; const auto = top && sc.autoGround && n.shadow !== false && n.bb[2] <= 0.05 && n.layer !== "ground"; if (n.shadow || auto) out.push({ id: n.id, kind: "floor" }); else if (n.mount) out.push({ id: n.id, kind: "wall", mount: n.mount }); if (n.items) walk(n.items, false); } };
  walk(sc.solids, true);
  return out;
}
const inside = (h, p) => { let s = 0; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (Math.abs(c) < 1e-9) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } return true; };

function grounding(name, sc, view, o = {}) {
  const r = render(sc, { view, S: 32 }), by = new Map(r.grounds.map((g) => [g.of, g]));
  for (const e of expected(sc, view)) {
    const g = by.get(e.id), tag = `${name}: ${e.id}`;
    if (e.kind === "wall") {
      if (!g) { if (o.wall) fails.push(`${tag}: hangs on a wall but casts no shadow on it`); continue; }
    } else if (!g) { fails.push(`${tag}: no contact shadow`); continue; }
    if (g.kind === "floor") {
      if (!g.contact || g.contact.length < 3 || area2(g.contact) <= 0) { fails.push(`${tag}: the contact shadow is empty`); continue; }
      const cx = g.base.reduce((a, p) => a + p[0], 0) / g.base.length, cy = g.base.reduce((a, p) => a + p[1], 0) / g.base.length;
      if (!inside(g.contact, [cx, cy])) fails.push(`${tag}: the contact shadow does not touch its base`);
    }
    // visible: contact over cast over the surface, both themes
    for (const mode of ["light", "dark"]) {
      let surf;
      if (g.surface && g.surface.mat) { const t = g.kind === "wall" ? 1 : 0; surf = resolve(matTone(g.surface.mat, t), mode); }
      else if (!g.surface) surf = PAGE[mode];
      if (!surf || /url\(/.test(surf)) continue; // a finish's pattern: measured on its ground elsewhere
      const base = rgba(surf).slice(0, 3), dark = over(rgba(resolve("var(--q-contact)", mode)), over(rgba(resolve("var(--q-cast)", mode)), base));
      const k = ratio(dark, base); checked++;
      if (k < 1.15) fails.push(`${tag} (${mode}): its shadow is ${k.toFixed(2)}:1 against ${g.surface ? "its surface" : "the page"} (needs 1.15:1)`);
    }
  }
  return r;
}

/* rooms: every step inside, every view */
for (const st of STEPS) for (const view of [0, 1, 2, 3]) grounding(`${st.id} view ${view}`, buildRoom(st.id, { view, mode: "inside" }), view);
for (const view of [0, 1, 2, 3]) grounding(`lodge with floor things view ${view}`, lodgeScene(view), view);
/* things alone: the floor things on the page, the desk things on the desk's wood, the hero things, the wall things on their wall */
const sceneOf = (sol, W, D, extra = []) => ({ W, D, floor: [], back: [], ground: sol.layer === "ground" ? [sol] : [], solids: sol.layer === "ground" ? extra : [...extra, sol] });
import { box, place } from "./kit.mjs";
for (const spec of Object.values(FLOOR_THINGS)) for (const view of [0, 1, 2, 3]) {
  const sol = place(spec.build({}), 0, spec.w, spec.d, 0, 0);
  if (sol.layer === "ground") continue; // a rug lies flat: it casts nothing
  grounding(`${spec.id} view ${view}`, sceneOf(sol, spec.w, spec.d), view);
}
for (const spec of Object.values(DESK_THINGS)) for (const view of [0, 1, 2, 3]) {
  const sol = spec.draw(0, 0, 0, { view, W: spec.w, D: spec.d });
  grounding(`${spec.id} view ${view}`, sceneOf(sol, spec.w, spec.d, [box(-0.04, -0.04, -0.03, spec.w + 0.08, spec.d + 0.08, 0.03, "wood")]), view);
}
for (const spec of Object.values(HERO)) for (const view of [0, 1, 2, 3]) {
  if (spec.doorway) continue;
  const sol = spec.draw(0, 0, 0, { view, W: spec.w, D: spec.d, z: spec.hung ? 1 : 0 });
  const wall = spec.hung ? [box(-0.2, -0.25, 0.6, spec.w + 0.4, 0.25, 1.6, "wood")] : [];
  grounding(`${spec.id} view ${view}`, sceneOf(sol, spec.w, spec.d, wall), view, { wall: spec.hung && (view === 0 || view === 3) });
}
for (const spec of Object.values(ALL_THINGS)) for (const view of [0, 3]) {
  // the wall things' own board scenery: a piece of wall behind (views 0 and 3 face the room)
  const z0 = spec.window ? 0.7 : spec.hang - 0.1, z1 = spec.window ? 2.7 : spec.hang + spec.h + 0.1, x0 = spec.window ? -0.85 : -0.12, x1 = spec.window ? 2.05 : spec.w + 0.12;
  const sol = spec.draw(0, 0, 0, { view, W: spec.w, D: spec.d });
  grounding(`${spec.id} view ${view}`, sceneOf(sol, spec.w, spec.d, [box(x0, -0.25, z0, x1 - x0, 0.25, z1 - z0, "wood")]), view, { wall: true });
}
/* ---- 2. line weight by rank ---- */
import { lineWeights, RANK } from "./kit.mjs";
import { buildTree, renderQ } from "./outside-tree.mjs";
import * as MT from "./outside-mountain.mjs";
let weighed = 0;
function weights(name, r, sw0, things = 1) {
  weighed++;
  const sw = r.weights ? r.weights.outline : sw0, svg = r.svg, L = lineWeights(sw, 1), near = (a, b) => Math.abs(a - b) < 0.011;
  const g = svg.match(/^<svg[^>]*><g stroke="[^"]*" stroke-width="([\d.]+)"/);
  if (!g) { fails.push(`${name}: no outer group with the inner stroke weight`); return; }
  const inner = +g[1];
  if (!near(inner, Math.round(RANK.inner * sw * 100) / 100) && sw > 1) fails.push(`${name}: faces stroked at ${inner}, not 60 percent of the ${sw} outline`);
  for (const m of svg.matchAll(/fill="none" stroke="[^"]*" stroke-width="([\d.]+)"/g)) { const w = +m[1]; if (!near(w, inner) && !(L.fine && near(w, Math.round(L.fine * 100) / 100))) fails.push(`${name}: a line at ${w}, neither inner (${L.inner.toFixed(2)}) nor fine (${L.fine ? L.fine.toFixed(2) : "dropped"})`); }
  const rings = (svg.match(/<g filter="url\(#qol/g) || []).length, rad = svg.match(/<feMorphology[^>]*radius="([\d.]+)"/);
  if (rings < things) fails.push(`${name}: ${rings} outline rings for ${things} things`);
  if (rings && rad) { const outer = inner / 2 + +rad[1] + inner / 2; if (outer < sw - 0.011) fails.push(`${name}: the outer edge is ${outer.toFixed(2)}, under the ${sw} outline`); if (outer < 1 - 0.011) fails.push(`${name}: the outer edge is under 1 px`); }
}
for (const st of STEPS) for (const view of [0, 2]) weights(`${st.id} inside view ${view}`, render(buildRoom(st.id, { view }), { view, S: 32 }), 1);
for (const spec of Object.values(FLOOR_THINGS)) for (const px of [0, 192]) { const r = floorShow(spec, {}, 0, px), k = px ? Math.max(1, px / Math.max(floorShow(spec, {}, 0, 0).w, floorShow(spec, {}, 0, 0).h)) : 1; weights(`${spec.id} at ${px || "room scale"}`, r, k); }
for (const spec of Object.values(HERO)) weights(`${spec.id} room scale`, heroShow(spec, { surround: false }, 0, 0), 1);
for (const spec of Object.values(ALL_THINGS)) weights(`${spec.id} room scale`, wallShow(spec, {}, 0, 0), 1);
for (const spec of Object.values(DESK_THINGS)) weights(`${spec.id} room scale`, deskShow(spec, {}, 0, 0), 0.6);
// the outsides draw with the rooms' weights at the same scale
for (const view of [0, 1]) {
  const room = render(buildRoom("lodge", { view, mode: "outside" }), { view, S: 32 }), tree = renderQ(buildTree(3, view), view, 32), mt = MT.render(MT.STEPS[2].build(view), { view, S: 32 });
  weights(`lodge outside view ${view}`, room, 1); weights(`treehouse view ${view}`, tree, 1); weights(`mountain view ${view}`, mt, 1);
  const w = (r) => r.svg.match(/stroke-width="([\d.]+)"/)[1] + "/" + (r.svg.match(/radius="([\d.]+)"/) || [0, "-"])[1];
  if (w(tree) !== w(room) || w(mt) !== w(room)) fails.push(`outsides view ${view}: weights ${w(tree)}, ${w(mt)} differ from the rooms' ${w(room)}`);
}

/* ---- 3. materials (iso/kit.mjs, QM) --------------------------------- */
/* Glass is translucent and carries a pale streak, never an opaque panel; metal carries its shine above
   the room scale; cloth has no hard inner line (its edges are drawn in its own shadow tone). */
let matched = 0;
{
  const g = heroShow(HERO.shelfGlass, { surround: false }, 0, 192).svg;
  const gl = [...g.matchAll(/<path d="[^"]*" fill="var\(--vb-glass[^"]*\)"([^>]*)\/>/g)];
  if (!gl.length) fails.push("glass case: no glass drawn");
  for (const m of gl) if (!/fill-opacity="0\.[0-9]+"/.test(m[1])) fails.push("glass case: an opaque glass face");
  if (!g.includes("var(--q-glass-streak)")) fails.push("glass case: no streak on the glass at 192 px");
  const b = heroShow(HERO.shelfBrass, { surround: false }, 0, 192).svg;
  if (!b.includes("var(--q-shine-warm)")) fails.push("brass rail shelf: no warm shine on the brass at 192 px");
  for (const spec of [...Object.values(HERO), ...Object.values(FLOOR_THINGS)]) {
    const show = HERO[Object.keys(HERO).find((k) => HERO[k] === spec)] ? heroShow : floorShow;
    const svg = show(spec, { surround: false }, 0, 192).svg;
    for (const m of svg.matchAll(/fill="var\(--vb-(cloth|canvas)[^"]*\)" stroke="([^"]*)"/g)) if (!/^var\(--vb-(cloth|canvas)-lo\)$/.test(m[2])) fails.push(`${spec.id}: a hard line inside ${m[1]}`);
    matched++;
  }
}

void heroShow; void deskShow; void floorShow; void wallShow; void rot;

console.log(fails.length ? "FAIL\n" + [...new Set(fails)].join("\n") : `PASS (${checked} shadows measured, ${weighed} drawings weighed, ${matched} drawings checked for materials)`);
process.exit(fails.length ? 1 : 0);
