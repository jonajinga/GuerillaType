/* node art/quarters/iso/outside-17-check.mjs : the checks for design batch D17 (the Treehouse village and
   the Houseboat outsides). Prints PASS and exits 0, or lists the failures and exits 1. */
import { buildTree, renderQ } from "./outside-tree.mjs";
import { buildBoat } from "./outside-boat.mjs";
import { rbb, sep, screenOverlap } from "./kit.mjs";

const fails = [];
const count = (svg) => (svg.match(/<(?!\/)[a-zA-Z]/g) || []).length;
function look(name, svg) {
  if (/NaN|undefined|Infinity/.test(svg)) fails.push(`${name}: NaN or undefined in the output`);
  for (const m of svg.matchAll(/ d="([^"]*)"/g)) if (!/^[MmLlHhVvAaZz0-9 .,-]*$/.test(m[1])) fails.push(`${name}: bad path data`);
  if (/#[0-9a-fA-F]{3,8}\b/.test(svg)) fails.push(`${name}: a typed hex color`);
  if ((svg.match(/(fill|stroke)="([^"]*)"/g) || []).some((a) => !/="(var\(--[\w-]+\)|none)"$/.test(a))) fails.push(`${name}: a fill or stroke that is not var(...) or none`);
}
/* A depth-order cycle: the edges the painter's sort uses (a pair a plane separates one way only, whose
   screen shadows overlap) must form no loop, among the solids and inside every group. */
function cycles(name, items, view, W, D) {
  const n = items.length, bb = items.map((s) => rbb(s, view, W, D)), out = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!screenOverlap(bb[i], bb[j])) continue;
    const ab = sep(bb[i], bb[j]), ba = sep(bb[j], bb[i]);
    if (ab && !ba) out[i].push(j); else if (ba && !ab) out[j].push(i);
  }
  const st = new Array(n).fill(0);
  const dfs = (u, path) => {
    st[u] = 1;
    for (const v of out[u]) { if (st[v] === 1) { fails.push(`${name}: depth-order cycle through ${[...path, u, v].map((k) => items[k].id).slice(-4).join(" > ")}`); return true; } if (st[v] === 0 && dfs(v, [...path, u])) return true; }
    st[u] = 2; return false;
  };
  for (let u = 0; u < n; u++) if (st[u] === 0 && dfs(u, [])) break;
  for (const s of items) if (s.items) cycles(name + " > " + s.id, s.items, view, W, D);
}
const KB = 68 * 1000; // 60 KB until the kit grounded every standing thing and every deck held up (shadows, about 5 KB) and ringed each for its outline
for (const [kind, build] of [["tree", buildTree], ["boat", buildBoat]]) for (let step = 1; step <= 5; step++) for (let view = 0; view < 4; view++) {
  const name = `${kind} step ${step} view ${view}`, sc = build(step, view), r = renderQ(sc, view, 32);
  look(name, r.svg);
  if (count(r.svg) >= 1200) fails.push(`${name}: ${count(r.svg)} SVG elements (limit 1,200)`);
  if (r.bytes >= KB) fails.push(`${name}: ${r.bytes} bytes (limit 68 KB)`);
  cycles(name, sc.ground, view, sc.W, sc.D); cycles(name, sc.solids, view, sc.W, sc.D);
  const again = renderQ(build(step, view), view, 32);
  if (again.svg !== r.svg) fails.push(`${name}: drawing differs between two draws`);
}
console.log(fails.length ? "FAIL\n" + [...new Set(fails)].join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
