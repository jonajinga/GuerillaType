/* Measures the whole family against art/icons/STANDARD.md and exits 1 on a failure.
   node art/icons/check-family.mjs [--json file] */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const sharp = createRequire(import.meta.url)("sharp");
const FAM = JSON.parse(readFileSync(new URL("./family.json", import.meta.url))), J = Object.fromEntries(Object.entries(FAM).map(([k, v]) => [k, v.d])), ids = Object.keys(J), places = ids.filter((i) => FAM[i].kind === "place");
/* A plain sign (a check, a dot, a minus) is as light as it must be, so only the places are held to
   the ink, the size, the two states, and the likeness. */
const isPlace = (i) => FAM[i].kind === "place";
const Z = 8; // samples to a pixel
/* A round brush also takes the point off every corner, so a drawing with many corners loses a
   little with nothing thin in it: thin allows for that. The rest are the standard's figures. */
const LIMIT = { ink: { rest: [0.15, 0.52], on: [0.22, 0.78] }, center: 0.085, line: 1, thin: 0.026, gap: 0.7, tight: 0.018, states: 0.15, apart: 0.06, bytes: 3000 };
async function raster(d, s, z = Z) {
  const n = s * z, { data } = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 ${s} ${s}"><path fill-rule="evenodd" d="${d}"/></svg>`)).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  return { n, a: Uint8Array.from(data, (v) => (v > 127 ? 1 : 0)), g: data };
}
/* Wear a shape away by a round brush, then grow it back: what is gone was thinner than the brush. */
function brush(r) { const o = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) o.push([x, y]); return o; }
function morph(a, n, o, want, out = 0) { const b = new Uint8Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let hit = !want; for (const [i, j] of o) { const X = x + i, Y = y + j, v = X < 0 || Y < 0 || X >= n || Y >= n ? out : a[Y * n + X]; if (v === (want ? 1 : 0)) { hit = want; break; } } b[y * n + x] = hit ? 1 : 0; } return b; }
/* out: what lies beyond the drawing's box, none for ink and open ground for a gap. */
const opened = (a, n, px, out = 0) => { const o = brush(Math.floor((px * Z) / 2)); return morph(morph(a, n, o, false, out), n, o, true, 0); };
const share = (a, b) => { let c = 0; for (let i = 0; i < a.length; i++) c += a[i] !== b[i]; return c / a.length; };
let bad = 0; const rows = [], fail = (m) => { bad++; console.log("  FAIL  " + m); };
await Promise.all(ids.flatMap((id) => [16, 20, 24].flatMap((s) => (isPlace(id) ? ["", "on"] : [""]).map(async (st) => {
  const d = J[id][s + st], { n, a } = await raster(d, s); let ink = 0, sx = 0, sy = 0, x0 = n, x1 = 0, y0 = n, y1 = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (a[y * n + x]) { ink++; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const inv = a.map((v) => 1 - v), r = { id, size: s, state: st || "rest", ink: ink / a.length, box: [(x1 - x0 + 1) / Z, (y1 - y0 + 1) / Z], off: [((x0 + x1 + 1) / 2 / n - 0.5), ((y0 + y1 + 1) / 2 / n - 0.5)], thin: share(a, opened(a, n, LIMIT.line)), tight: share(inv, opened(inv, n, LIMIT.gap, 1)), bytes: d.length };
  rows.push(r);
  const w = `${id} ${s} ${r.state}: `;
  if (isPlace(id) && (r.ink < LIMIT.ink[r.state][0] || r.ink > LIMIT.ink[r.state][1])) fail(`${w}ink ${(r.ink * 100).toFixed(0)} percent`);
  if (isPlace(id) && Math.max(...r.off.map(Math.abs)) > LIMIT.center) fail(`${w}off center by ${r.off.map((v) => (v * s).toFixed(1))} px`);
  if (r.thin > LIMIT.thin) fail(`${w}${(r.thin * 100).toFixed(1)} percent is thinner than ${LIMIT.line} px`);
  if (r.tight > LIMIT.tight) fail(`${w}${(r.tight * 100).toFixed(1)} percent is gaps under ${LIMIT.gap} px`);
  if (isPlace(id) && Math.max(...r.box) < s * 0.79) fail(`${w}too small, ${r.box.map((v) => v.toFixed(1))}`);
  if (r.bytes > LIMIT.bytes) fail(`${w}${r.bytes} bytes`);
}))));
/* No two alike at 16 px, softened as a tired eye sees them; and the two states told apart. */
const soft = Object.fromEntries(await Promise.all(ids.map(async (id) => [id, (await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 16 16"><path fill-rule="evenodd" d="${J[id][16]}"/></svg>`)).ensureAlpha().extractChannel(3).blur(4).raw().toBuffer())])));
const pairs = []; places.forEach((a, i) => places.slice(i + 1).forEach((b) => { let c = 0; for (let k = 0; k < 4096; k++) c += Math.abs(soft[a][k] - soft[b][k]); pairs.push([c / 4096 / 255, a, b]); }));
pairs.sort((x, y) => x[0] - y[0]); for (const [v, a, b] of pairs) if (v < LIMIT.apart) fail(`${a} and ${b} differ by only ${(v * 100).toFixed(0)} percent at 16 px`);
await Promise.all(places.flatMap((id) => [20, 24].map(async (s) => { const [x, y] = await Promise.all([raster(J[id][s], s, 4), raster(J[id][s + "on"], s, 4)]); const v = (share(x.a, y.a) * x.a.length) / x.a.reduce((m, k) => m + k, 0); if (v < LIMIT.states) fail(`${id} ${s}: filling it changes only ${(v * 100).toFixed(0)} percent of its ink`); })));
const span = (f) => { const v = rows.map(f); return [Math.min(...v), Math.max(...v)]; };
/* One place, one drawing: no address twice, and no drawing twice. */
const seen = new Map(); for (const id of places) for (const h of FAM[id].at) { if (seen.has(h)) fail(`${id} and ${seen.get(h)} both stand for ${h}`); seen.set(h, id); }
const drawn = new Map(); for (const id of ids) { const d = J[id][24]; if (drawn.has(d)) fail(`${id} and ${drawn.get(d)} are one drawing`); drawn.set(d, id); }
const sum = { icons: ids.length, places: places.length, addresses: seen.size, drawings: rows.length, fails: bad, closest: pairs.slice(0, 6) };
console.log(JSON.stringify(sum));
if (process.argv[2] === "--json") writeFileSync(process.argv[3], JSON.stringify(sum));
process.exit(bad ? 1 : 0);
