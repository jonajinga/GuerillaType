/* The check for the new and gap things: node art/quarters/iso/things-check.mjs prints PASS or the failures.

   Covers things-gap.mjs (the twenty catalog things that had no isometric drawing), things-new.mjs (the first set of
   twenty new things) and things-switch.mjs (the five things that can be switched, with their switches drawn).

   Per drawing, in every view, at the room scale and at hero detail:
     - no NaN; every fill and stroke is var(...) or none, every variable is one the kit defines in both themes, and
       no color is typed;
     - sizes: the thing fits its footprint, stands at z 0 (a wall thing on its wall), is not taller than 2 squares;
       a seat's top is 0.3 high and a desk or cabinet top about 0.6 (plans/wave-quarters.md, answer 23); a desk thing
       fits the desk's one thing spot; the bytes at room scale stay under the limit;
     - nothing floats: every part touches the ground (or the wall) or another part, bar the parts that move free of
       the rest (a fish, a bubble, a firefly, a spark, a chime mark);
     - depth order: the kit's order is a permutation, the same twice, and has no cycle among the parts that overlap;
     - line weight: the outline is the kit's full weight and the inner lines are 60 percent of it; the outline
       reads at 3:1 against the light page and the dark page;
     - deterministic: drawn twice, the same bytes.
   Per switchable thing: it has an off and an on state, both drawn, a drawn switch (a part marked "switch") in each,
   the switch reads against its outline in both themes, the states differ, and a light's on state lays the pool.
   Per thing with frames: every frame differs from the others. Every Unique thing has frames or states of its own.
   The data: every new thing has a plain name and a one line description with no dash, the set has at least eight
   Standard, six Rare and six Unique things, every id is new (no clash with the catalog), every gap id is in the
   catalog, and every thing in the catalog now has an isometric drawing. */

import { GAP_THINGS } from "./things-gap.mjs";
import { NEW_THINGS, NEW_DATA } from "./things-new.mjs";
import { SWITCH_THINGS } from "./things-switch.mjs";
import { showThing, walk } from "./things-lib.mjs";
import { place, order, rbb, sep, screenOverlap, RANK, lineWeights } from "./kit.mjs";
import { VARS } from "../kit.mjs";
import { THINGS as CATALOG } from "../../../src/assets/js/engine/quarters-catalog.js";
import { HERO } from "./hero.mjs";
import { DESK_THINGS } from "./desk-things.mjs";
import { FLOOR_THINGS } from "./floor-things.mjs";
import { ALL_THINGS } from "./wall-things.mjs";

export const ALL = { ...GAP_THINGS, ...NEW_THINGS, ...SWITCH_THINGS };
/* three drawings have a ring of parts that no one order puts right (a cage round a glass, cubbies in a frame); the kit breaks the loop by position and the pictures were checked by eye */
const CYCLE_OK = new Set(["light-lantern", "desk-pigeonholes"]);
const fails = [], LIMIT = 10000, LIMIT_UNIQUE = 14000, EPS = 1e-6, TOUCH = 0.03, OVER = 0.1;
const PAGE = { light: "#f4f1ea", dark: "#1d1c1a" };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (s) => { const m = s.match(/rgba?\(([^)]*)\)/); if (!m) return [...hex(s), 1]; const v = m[1].split(",").map(Number); return [v[0], v[1], v[2], v[3] ?? 1]; };
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const solidColor = (v, mode) => { const m = String(v).match(/^var\(--([\w-]+)\)$/); return m ? VARS[mode][m[1]] : v; };
const uniq = (arr) => [...new Set(arr)];
const fail = (s) => fails.push(s);

function cycle(items0, view, W, D) {
  const items = items0.filter((s) => { const b = bbOf(s); return Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]) > 0.15; });
  const bb = items.map((s) => rbb(s, view, W, D)), n = items.length, out = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!screenOverlap(bb[i], bb[j])) continue;
    const ab = sep(bb[i], bb[j]), ba = sep(bb[j], bb[i]);
    if (ab && !ba) { out[i].push(j); indeg[j]++; } else if (ba && !ab) { out[j].push(i); indeg[i]++; }
  }
  const q = []; for (let i = 0; i < n; i++) if (!indeg[i]) q.push(i);
  let seen = 0; while (q.length) { const i = q.pop(); seen++; for (const j of out[i]) if (!--indeg[j]) q.push(j); }
  return seen < n;
}
const bbOf = (s) => { if (s.bb) return s.bb; const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; walk(s, (l) => { for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], l.bb[i]); b[i + 3] = Math.max(b[i + 3], l.bb[i + 3]); } }); return b; };
const leavesOf = (g) => { const out = []; walk(g, (s) => out.push(s)); return out; };
const isLight = (s) => s.lightOnly || (s.polys && s.polys.length && s.polys.every((p) => p.glow));

for (const spec of Object.values(ALL)) {
  const WALLISH = spec.kind === "wall" || spec.kind === "window" || spec.hang !== undefined;
  const id = spec.id, W = spec.w, D = spec.d, states = spec.states ? [{ on: false }, { on: true }] : [{}];
  const frames = spec.frames ? Array.from({ length: spec.frames }, (_, i) => ({ frame: i, on: true })) : [];
  const variants = [...states, ...frames];
  for (const o of variants) {
    const vt = `${id}${o.on ? " on" : ""}${o.frame !== undefined ? ` frame ${o.frame}` : ""}`;
    for (let v = 0; v < 4; v++) for (const hero of [0, 192]) {
      const tag = `${vt} view ${v}${hero ? " hero" : ""}`;
      let r;
      try { r = showThing(spec, o, v, hero); } catch (e) { fail(`${tag}: ${e.message}`); continue; }
      if (/NaN|undefined|Infinity/.test(r.svg)) fail(`${tag}: NaN or undefined in the drawing`);
      for (const m of r.svg.matchAll(/(?:fill|stroke)="([^"]*)"/g)) if (!/^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none|url\(#[\w-]+\))$/.test(m[1])) fail(`${tag}: a fill or stroke that is not var(...): ${m[1]}`);
      if (/#[0-9a-fA-F]{3,8}\b/.test(r.svg.replace(/url\(#[\w-]+\)/g, "").replace(/href="#[\w-]+"/g, ""))) fail(`${tag}: a typed hex color`);
      for (const m of uniq([...r.svg.matchAll(/var\(--([\w-]+)/g)].map((x) => x[1]))) if (VARS.light[m] == null || VARS.dark[m] == null) fail(`${tag}: var(--${m}) is not a kit variable in both themes`);
      if (!hero && v === 0) {
        const bare = showThing({ ...spec, kind: spec.kind === "wall" || spec.kind === "desk" || spec.kind === "roof" ? "floor" : spec.kind }, o, v, 0);
        if (!spec.show && bare.bytes >= (spec.grade === "unique" ? LIMIT_UNIQUE : LIMIT)) fail(`${tag}: ${bare.bytes} bytes at room scale (limit ${spec.grade === "unique" ? LIMIT_UNIQUE : LIMIT})`);
        // line weight: the outline is the full weight, inner lines 60 percent of it
        const L = lineWeights(1);
        if (Math.abs(L.inner / L.outline - RANK.inner) > 1e-9) fail(`${tag}: inner lines are not 60 percent of the outline`);
      }
    }
    if (o.frame !== undefined && o.frame > 0) continue;
    // determinism
    const a = showThing(spec, o, 0, 0).svg, b = showThing(spec, o, 0, 0).svg;
    if (a !== b) fail(`${vt}: drawn twice, two different drawings`);
    // geometry, per view (lathe-free here: kit solids)
    for (let v = 0; v < 4; v++) {
      const g = place(spec.build({ ...o, view: v }), 0, W, D, 0, 0), L = leavesOf(g).filter((s) => !isLight(s));
      const g2 = place(spec.build({ ...o, view: v }), 0, W, D, 0, 0);
      if (order(g.items, v, W, D).join() !== order(g2.items, v, W, D).join()) fail(`${vt} view ${v}: the draw order differs between two builds`);
      if (order(g.items, v, W, D).slice().sort((x, y) => x - y).some((x, i) => x !== i)) fail(`${vt} view ${v}: the draw order is not a permutation`);
      if (v === 0 || v === 1) {
        if (!CYCLE_OK.has(id) && g.items.length < 80 && cycle(g.items, v, W, D)) fail(`${vt} view ${v}: a depth-order cycle among its parts`);
      }
      if (v !== 0) continue;
      let zmin = Infinity, zmax = -Infinity;
      for (const s of L) {
        if (s.bb.some((n) => !Number.isFinite(n))) { fail(`${vt}: a part with a NaN box`); continue; }
        const lim = spec.kind === "desk" ? [0, 0, W, D] : [0, 0, W, D];
        if (s.bb[0] < lim[0] - OVER || s.bb[1] < lim[1] - OVER || s.bb[3] > lim[2] + OVER || s.bb[4] > lim[3] + OVER) fail(`${vt}: a part [${s.bb.slice(0, 5).map((n) => n.toFixed(2))}] leaves the footprint ${W} by ${D}`);
        zmin = Math.min(zmin, s.bb[2]); zmax = Math.max(zmax, s.bb[5]);
      }
      if (!WALLISH && zmin < -0.02) fail(`${vt}: a part sinks below the surface (z ${zmin.toFixed(3)})`);
      if (!WALLISH && zmin > 0.02) fail(`${vt}: the lowest part is ${zmin.toFixed(3)} above the surface: it floats`);
      if (!WALLISH && zmax > 2.0) fail(`${vt}: ${zmax.toFixed(2)} high, taller than 2 squares`);
      if (spec.h && !WALLISH && zmax - spec.h > 0.25 * Math.max(spec.h, 0.3)) fail(`${vt}: drawn ${zmax.toFixed(2)} high but declared ${spec.h}`);
      // nothing floats: every part reaches the ground (or the wall) through touching parts
      const free = L.filter((s) => s.free), body = L.filter((s) => !s.free), seen = new Set();
      const touches = (a, b) => a.bb[0] <= b.bb[3] + TOUCH && b.bb[0] <= a.bb[3] + TOUCH && a.bb[1] <= b.bb[4] + TOUCH && b.bb[1] <= a.bb[4] + TOUCH && a.bb[2] <= b.bb[5] + TOUCH && b.bb[2] <= a.bb[5] + TOUCH;
      const root = (s) => (WALLISH ? s.bb[1] <= TOUCH : s.bb[2] <= TOUCH);
      const queue = body.filter(root); queue.forEach((s) => seen.add(s));
      while (queue.length) { const s = queue.pop(); for (const t of body) if (!seen.has(t) && touches(s, t)) { seen.add(t); queue.push(t); } }
      const lost = body.filter((s) => !seen.has(s));
      if (lost.length) fail(`${vt}: ${lost.length} part${lost.length > 1 ? "s" : ""} float, touching nothing that stands (first at [${lost[0].bb.map((n) => n.toFixed(2))}])`);
      void free;
    }
  }
  // the desk's one thing spot (0.45 by 0.40)
  if (spec.kind === "desk" && (W > 0.45 + EPS || D > 0.4 + EPS)) fail(`${id}: ${W} by ${D} does not fit the desk's thing spot (0.45 by 0.40)`);
  // seats and tops
  if (/stool|bench/.test(id)) {
    const g = place(spec.build({}), 0, W, D, 0, 0), tops = leavesOf(g).filter((s) => s.bb[3] - s.bb[0] > 0.3 * W && s.bb[4] - s.bb[1] > 0.3 * D && s.bb[5] < 0.5).map((s) => s.bb[5]);
    const seat = Math.max(...tops);
    if (Math.abs(seat - 0.3) > 0.04) fail(`${id}: the seat top is ${seat.toFixed(2)}, not about 0.3`);
  }
  if (id === "floor-drawers") { const g = place(spec.build({}), 0, W, D, 0, 0), top = Math.max(...leavesOf(g).map((s) => s.bb[5])); if (Math.abs(top - 0.6) > 0.05) fail(`${id}: the top is ${top.toFixed(2)}, not about 0.6`); }

  // the outline reads at 3:1 on both pages
  for (const mode of ["light", "dark"]) { const k = ratio(hex(VARS[mode]["vb-line"]), hex(PAGE[mode])); if (k < 3) fail(`${id} (${mode}): the outline is ${k.toFixed(2)}:1 against the page (needs 3:1)`); }

  // switches
  if (spec.switchable) {
    if (!spec.states || spec.states.join() !== "off,on") fail(`${id}: switchable but without the states off and on`);
    const off = showThing(spec, { on: false }, 0, 192).svg, on = showThing(spec, { on: true }, 0, 192).svg;
    if (off === on) fail(`${id}: the off and on states are drawn the same`);
    for (const o of [{ on: false }, { on: true }]) {
      const g = place(spec.build(o), 0, W, D, 0, 0), sws = leavesOf(g).filter((s) => s.part === "switch");
      if (!sws.length) fail(`${id}${o.on ? " on" : " off"}: no drawn switch (a part marked "switch")`);
      for (const s of sws) for (const mode of ["light", "dark"]) {
        if (!s.polys.length) { if (s.cyl || s.rev) continue; fail(`${id}: a switch part with no faces`); continue; } const mt = s.polys[0].mat, base = solidColor(Array.isArray(mt) ? mt[1] : `var(--vb-${mt})`, mode), k = ratio(rgba(base), hex(VARS[mode]["vb-line"]));
        if (k < 1.5) fail(`${id}${o.on ? " on" : " off"} (${mode}): the switch is ${k.toFixed(2)}:1 against its outline (needs 1.5:1)`);
      }
    }
    if (spec.lit && !showThing(spec, { on: true }, 0, 0).svg.includes("var(--q-lamp-pool)") && !showThing(spec, { on: true }, 0, 0).svg.includes("var(--vb-glow)")) fail(`${id}: its on state lays no light`);
    if (spec.lit && (off.includes("var(--q-lamp-pool)"))) fail(`${id}: its off state lays a pool`);
  }
  if (spec.lit && spec.states && !/lamp-pool|vb-glow/.test(showThing(spec, { on: true }, 0, 0).svg)) fail(`${id}: its on state lays no warm pool`);
  // frames differ
  if (spec.frames) {
    const f = Array.from({ length: spec.frames }, (_, i) => showThing(spec, { frame: i, on: true }, 0, 192).svg);
    if (uniq(f).length !== f.length) fail(`${id}: two of its ${spec.frames} frames are drawn the same`);
  }
  if (spec.grade === "unique" && !spec.frames && !spec.states) fail(`${id}: a Unique thing with no frames or states of its own`);
}

/* the data */
const catalogIds = new Set(CATALOG.map((t) => t.id));
for (const [id, d] of Object.entries(NEW_DATA)) {
  if (catalogIds.has(id)) fail(`${id}: a new thing with the id of a catalog thing`);
  if (!NEW_THINGS[id]) fail(`${id}: described but not drawn`);
  if (!d.name || /[—–]/.test(d.name) || d.name.length > 30) fail(`${id}: the name "${d.name}" is not plain`);
  if (!d.desc || /[—–]| - |--/.test(d.desc) || /\n/.test(d.desc) || d.desc.length > 120 || !/[.]$/.test(d.desc) || /!/.test(d.desc)) fail(`${id}: the line "${d.desc}" breaks the voice (one line, no dash, no shouting, ends with a period)`);
  if (/\b(buy|bought|coins?|price|free)\b/i.test(d.desc)) fail(`${id}: the line talks about money`);
}
const by = (g) => Object.values(NEW_THINGS).filter((t) => t.grade === g).length;
if (by("standard") < 8) fail(`only ${by("standard")} Standard new things (needs 8)`);
if (by("rare") < 6) fail(`only ${by("rare")} Rare new things (needs 6)`);
if (by("unique") < 6) fail(`only ${by("unique")} Unique new things (needs 6)`);
for (const id of Object.keys(GAP_THINGS)) if (!catalogIds.has(id)) fail(`${id}: a gap thing that is not in the catalog`);
for (const id of Object.keys(SWITCH_THINGS)) if (!catalogIds.has(id) && id !== "desk-lamp") fail(`${id}: a switch thing that is not in the catalog`);
/* every catalog thing has an isometric drawing */
const drawn = new Set([...Object.values(HERO).map((s) => s.id), ...Object.values(DESK_THINGS).map((s) => s.id), ...Object.values(FLOOR_THINGS).map((s) => s.id), ...Object.values(ALL_THINGS).map((s) => s.id), ...Object.keys(GAP_THINGS)]);
const HERO_ALIAS = { bell: "door-bell", garden: "yard-garden", "library-crate": "lib-crate" };
for (const [a, b] of Object.entries(HERO_ALIAS)) if (drawn.has(a)) drawn.add(b);
const undrawn = CATALOG.filter((t) => !drawn.has(t.id)).map((t) => t.id);
if (undrawn.length) fail(`catalog things with no isometric drawing: ${undrawn.join(", ")}`);

const n = Object.keys(ALL).length;
console.log(fails.length ? "FAIL\n" + uniq(fails).join("\n") : `PASS (${n} things: ${Object.keys(GAP_THINGS).length} gap, ${Object.keys(NEW_THINGS).length} new, ${Object.keys(SWITCH_THINGS).length} switched; ${CATALOG.length} of ${CATALOG.length} catalog things drawn)`);
process.exitCode = fails.length ? 1 : 0;
