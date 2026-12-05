/* node art/quarters/iso/kit-check.mjs : the checks for the kit's shared rules, measured on every board's
   things and rooms. Prints PASS or the failures.

   1. Grounding. Every placed thing (a solid marked `shadow` or `mount`, every view) has a contact shadow
      that touches its base: a floor or desk thing's contact hull holds the middle of its base; a hung
      thing's shadow lies on its wall. The darkest part of the shadow (the contact over the cast) parts
      from the surface it lies on at 1.15:1 or better in both themes; a thing alone casts onto the page,
      #f4f1ea by day and #1d1c1a by night. */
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
void heroShow; void deskShow; void floorShow; void wallShow; void rot;

console.log(fails.length ? "FAIL\n" + [...new Set(fails)].join("\n") : `PASS (${checked} shadows measured)`);
process.exit(fails.length ? 1 : 0);
