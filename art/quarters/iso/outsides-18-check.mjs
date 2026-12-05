/* node art/quarters/iso/outsides-18-check.mjs : checks for design batch D18 (Mountain cabin, Desert outpost). */
import * as MT from "./outside-mountain.mjs";
import * as DS from "./outside-desert.mjs";
import { rbb, sep, screenOverlap } from "./kit.mjs";

const fails = [];
const colorOk = (v) => /^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none)$/.test(v);
/* a draw-order cycle: build the graph of one-way separations among overlapping boxes and look for a cycle */
function cycle(items, view, W, D) {
  const n = items.length, bb = items.map((s) => rbb(s, view, W, D)), out = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!screenOverlap(bb[i], bb[j])) continue;
    const ab = sep(bb[i], bb[j]), ba = sep(bb[j], bb[i]);
    if (ab && !ba) { out[i].push(j); indeg[j]++; } else if (ba && !ab) { out[j].push(i); indeg[i]++; }
  }
  const q = []; for (let i = 0; i < n; i++) if (!indeg[i]) q.push(i);
  let seen = 0; while (q.length) { const a = q.pop(); seen++; for (const b of out[a]) if (!--indeg[b]) q.push(b); }
  return seen < n ? items.filter((_, i) => indeg[i] > 0).map((s) => s.id) : null;
}
function depth(name, items, view, W, D) {
  const c = cycle(items, view, W, D); if (c) fails.push(`${name}: depth-order cycle among ${c.slice(0, 6).join(", ")}`);
  for (const s of items) if (s.items) depth(name + " > " + s.id, s.items, view, W, D);
}
for (const [label, M] of [["mountain", MT], ["desert", DS]]) for (const st of M.STEPS) for (const view of [0, 1, 2, 3]) {
  const name = `${st.id} (${st.name}) view ${view}`, sc = st.build(view), r = M.render(sc, { view, S: 32 });
  if (/NaN|undefined|Infinity/.test(r.svg)) fails.push(`${name}: NaN or undefined in the output`);
  if (/#[0-9a-fA-F]{3,8}\b/.test(r.svg)) fails.push(`${name}: a typed hex color`);
  for (const m of r.svg.matchAll(/ (fill|stroke)="([^"]*)"/g)) if (!colorOk(m[2])) { fails.push(`${name}: ${m[1]} ${m[2]} is not var(...) or none`); break; }
  if (r.elements >= 1200) fails.push(`${name}: ${r.elements} elements (limit 1,200)`);
  if (r.bytes >= 68000) fails.push(`${name}: ${r.bytes} bytes (limit 68 KB)`); // 60 KB until the kit grounded every standing thing and ringed each for its outline
  for (const k of ["floor", "ground", "solids"]) depth(`${name} ${k}`, sc[k] || [], view, sc.W, sc.D);
  if (M.render(st.build(view), { view, S: 32 }).svg !== r.svg) fails.push(`${name}: drawing differs between two draws`);
}
console.log(fails.length ? "FAIL\n" + fails.join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
