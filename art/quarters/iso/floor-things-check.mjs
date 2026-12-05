/* The check for design batch D6: node art/quarters/iso/floor-things-check.mjs prints PASS or the failures.
   No NaN; every fill and stroke var(...) or none; every item and view under 6 KB at S = 32; every solid
   inside its footprint; no depth-order cycle in the Lodge scene (four views). */
import { FLOOR_THINGS, show, lodgeScene, resolve } from "./floor-things.mjs";
import { rbb, sep, screenOverlap } from "./kit.mjs";
import { place } from "./kit.mjs";

const fails = [], LIMIT = 6000, EPS = 1e-6;
for (const spec of Object.values(FLOOR_THINGS)) {
  for (const hero of [0, 192]) for (let v = 0; v < 4; v++) {
    const r = show(spec, {}, v, hero), tag = `${spec.id} view ${v}${hero ? " hero" : ""}`;
    if (/NaN|undefined|Infinity/.test(r.svg)) fails.push(`${tag}: NaN or undefined`);
    for (const m of r.svg.matchAll(/(?:fill|stroke)="([^"]*)"/g)) if (!/^(var\(--[\w-]+(,var\(--[\w-]+\))?\)|none)$/.test(m[1])) fails.push(`${tag}: not var(...) or none: ${m[1]}`);
    if (/#[0-9a-fA-F]{3,8}\b/.test(r.svg)) fails.push(`${tag}: a typed hex`);
    if (!hero && r.bytes >= LIMIT) fails.push(`${tag}: ${r.bytes} bytes at room scale (limit ${LIMIT})`);
  }
  // footprint: every solid (a lathe by its radius) inside [0, w] by [0, d]
  for (const hero of [false, true]) {
    const sol = place(spec.build({ hero }), 0, spec.w, spec.d, 0, 0);
    const walk = (s) => {
      if (s.items) return s.items.forEach(walk);
      let b = s.bb;
      if (s.lathe) { const [x, y] = s.polys[0].pts[0], r = s.lathe.r; b = [x - r, y - r, 0, x + r, y + r, 0]; }
      if (b[0] < -EPS || b[1] < -EPS || b[3] > spec.w + EPS || b[4] > spec.d + EPS) fails.push(`${spec.id}${hero ? " hero" : ""}: a solid [${b.slice(0, 5).map((v) => v.toFixed(2))}] leaves the footprint ${spec.w} by ${spec.d}`);
    };
    walk(sol);
  }
}
/* a cycle among the scene's solids: edges where a plane separates one way only, then look for a loop */
function cycle(items, view, W, D) {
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
for (let v = 0; v < 4; v++) {
  const sc = lodgeScene(v);
  if (cycle(sc.solids, v, sc.W, sc.D)) fails.push(`Lodge scene view ${v}: a depth-order cycle among the solids`);
  if (cycle(sc.ground, v, sc.W, sc.D)) fails.push(`Lodge scene view ${v}: a depth-order cycle among the ground things`);
  for (const s of sc.solids) if (s.items && cycle(s.items, v, sc.W, sc.D)) fails.push(`Lodge scene view ${v}: a cycle inside ${s.id}`);
}
console.log(fails.length ? "FAIL\n" + fails.join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
