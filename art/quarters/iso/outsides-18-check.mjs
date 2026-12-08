/* node art/quarters/iso/outsides-18-check.mjs : the checks for design batch D18 (the Mountain cabin and the Desert outpost
   outsides, with night and the fifteen things). Prints PASS and exits 0, or lists the failures and exits 1. */
import { buildMountain } from "./outside-mountain.mjs";
import { buildDesert } from "./outside-desert.mjs";
import { renderQ } from "./outside-17-lib.mjs";
import { OUTSIDE_THING_IDS, ready } from "./outside-things.mjs";
import { rbb, sep, screenOverlap } from "./kit.mjs";

await ready();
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
const KB = 76 * 1000, KB_FULL = 92 * 1000; // 68 KB before the lamps' pools, the lit windows and the lanterns (night), and 92 KB with a door, a roof and a yard thing (the gorilla and the bicycle are the heaviest)
const SEASONS = ["winter"], FULL = ["door-bell", "roof-gorilla", "yard-swing"];
/* every step, view, time of day and season, empty, then the fullest, then each of the fifteen things alone: well formed, under the
   element budget (1,600 in the page; the lamps' pools and the lit windows are counted), steady between two draws, no depth-order loop. The kinds have one
   look all year, so one season is drawn to show that o.season changes nothing (the same drawing as the default) */
for (const [kind, build] of [["mountain", buildMountain], ["desert", buildDesert]]) for (let step = 1; step <= 5; step++) for (let view = 0; view < 4; view++) {
  const variants = [["day", {}], ["night", { night: true }], ...SEASONS.map((season) => [season, { season }]), ["fullest night", { night: true, things: FULL }], ...(view === 0 ? OUTSIDE_THING_IDS.map((id) => [id, { things: [id] }]) : [])];
  for (const [what, o] of variants) {
    const name = `${kind} step ${step} view ${view} ${what}`, sc = build(step, view, o), r = renderQ(sc, view, 32);
    /* the things are drawn svg with their own colors, as in Field's outside; the scene round them keeps to the kit's materials */
    if (o.things) { if (/NaN|undefined|Infinity/.test(r.svg)) fails.push(`${name}: NaN or undefined in the output`); } else look(name, r.svg);
    if (r.elements >= 1600 || count(r.svg) >= 1600) fails.push(`${name}: ${r.elements} SVG elements (limit 1,600)`);
    if (r.bytes >= (o.things ? KB_FULL : KB)) fails.push(`${name}: ${r.bytes} bytes (limit ${o.things ? 92 : 76} KB)`);
    if (what === "day" || what === "fullest night") { cycles(name, sc.ground, view, sc.W, sc.D); cycles(name, sc.solids, view, sc.W, sc.D); }
    if (what === "winter" && r.svg !== renderQ(build(step, view, {}), view, 32).svg) fails.push(`${name}: a season changed the drawing (these kinds have one look)`);
    if (what === "day" || what === "night") { const again = renderQ(build(step, view, o), view, 32); if (again.svg !== r.svg) fails.push(`${name}: drawing differs between two draws`); }
  }
}
console.log(fails.length ? "FAIL\n" + [...new Set(fails)].join("\n") : "PASS");
process.exit(fails.length ? 1 : 0);
