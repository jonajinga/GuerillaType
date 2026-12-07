/* Checks for the inside of each kind (WQ10 phase 2): node art/quarters/iso/kind-insides-check.mjs prints PASS or lists failures.
   It asserts: all thirteen kinds, a wall and a floor each; only var() colors; the tiles seamless (rendered, then each edge
   compared with the edge across it); the night bands of kit.mjs (WALL_NIGHT, FLOOR_NIGHT); the floor under the wall at night
   and a wall and floor that part by day; a quiet pattern (its tones close to its mean); each in a room under the element budget. */
import { createRequire } from "node:module";
import { VARS, WALL_NIGHT, FLOOR_NIGHT } from "../kit.mjs";
import { FINISH, finisher, kindOf, drawFinished } from "./finishes.mjs";
import { KIND_FINISHES, KINDS } from "./kind-insides.mjs";

const fails = [], notes = [], SPREAD = 0.09;
const WANT = ["field", "tree", "boat", "cave", "mountain", "desert", "lighthouse", "train", "airship", "sub", "castle", "observatory", "ruin"];
for (const k of WANT) if (!KIND_FINISHES[k]?.wall || !KIND_FINISHES[k]?.floor) fails.push(`${k}: no wall and floor`);
if (KINDS.length !== 13) fails.push(`expected 13 kinds, found ${KINDS.length}`);
const ids = KINDS.flatMap((k) => [KIND_FINISHES[k].wall, KIND_FINISHES[k].floor]);
if (new Set(ids).size !== ids.length) fails.push("two kinds share a finish");
KINDS.forEach((k) => { if (kindOf(KIND_FINISHES[k].wall) !== "wall" || kindOf(KIND_FINISHES[k].floor) !== "floor") fails.push(`${k}: a finish is on the wrong plane`); });

/* only var() colors, nothing missing, no hex */
const look = (name, s) => {
  if (/NaN|undefined|Infinity/.test(s)) fails.push(`${name}: NaN or undefined in the drawing`);
  for (const m of s.matchAll(/\b(fill|stroke)="([^"]*)"/g)) { const v = m[2]; if (!(v === "none" || /^var\(--[\w-]+\)$/.test(v) || /^url\(#[\w-]+\)$/.test(v))) fails.push(`${name}: ${m[1]}="${v}" is not var(...), none or url(#...)`); }
  for (const m of s.matchAll(/var\(--([\w-]+)\)/g)) if (VARS.light[m[1]] == null || VARS.dark[m[1]] == null) fails.push(`${name}: --${m[1]} is not a token`);
  const refs = [...s.matchAll(/url\(#([\w-]+)\)|href="#([\w-]+)"/g)].map((m) => m[1] || m[2]), have = new Set([...s.matchAll(/\bid="([\w-]+)"/g)].map((m) => m[1]));
  for (const r of refs) if (!have.has(r)) fails.push(`${name}: reference to missing id ${r}`);
  if (/#[0-9a-fA-F]{3,8}\b/.test(s.replace(/href="#[^"]*"|url\(#[^)]*\)/g, ""))) fails.push(`${name}: a hex color`);
};
for (const id of ids) for (const view of [0, 1, 2, 3]) {
  const fr = finisher({ view, S: 32, W: 5, D: 4, pre: "t" });
  if (kindOf(id) === "wall") for (const a of ["x", "y"]) for (const lo of [false, true]) fr.fill(id, a, lo, 0, { x0: 0, y0: 0, x1: 5, y1: 4 }); else fr.fill(id, "f", false);
  look(`${id} view ${view} defs`, fr.defs());
}
for (const id of ids) { const c = finisher({ pre: "t" }).content(id); if (c.length >= 3072) fails.push(`${id}: drawing ${c.length} bytes (limit 3072)`); notes.push([id, c.length]); }
/* each kind in the Hut-step room, all four views: elements within the room's budget, deterministic */
const sizes = {};
for (const k of KINDS) for (const view of [0, 1, 2, 3]) {
  const { wall, floor } = KIND_FINISHES[k], name = `hut ${k} view ${view}`, r = drawFinished("hut", { view, wall, floor, pre: "k" });
  look(name, r.svg);
  for (const pat of r.defs.match(/<pattern[\s\S]*?<\/pattern>/g) || []) if (pat.length >= 440) fails.push(`${name}: a pattern is ${pat.length} bytes`);
  if (r.total > 460) fails.push(`${name}: ${r.total} elements (limit 460)`);
  if (r.svg !== drawFinished("hut", { view, wall, floor, pre: "k" }).svg) fails.push(`${name}: drawing differs between two draws`);
  sizes[k] = Math.max(sizes[k] || 0, r.total);
}

/* ---- the raster: mean luminance, seams, quiet ---------------------------------------------------- */
const { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch().catch(() => chromium.launch({ executablePath: process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium" }));
const pg = await b.newPage();
const PX = 80; // pixels to a unit
const tileSvg = (id, mode) => {
  const F = FINISH[id], fr = finisher({ pre: "r" }), vars = Object.entries(VARS[mode]).map(([k, v]) => `--${k}:${v}`).join(";");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${F.tw} ${F.th}" width="${Math.round(F.tw * PX)}" height="${Math.round(F.th * PX)}" style="${vars}"><defs>${fr.content(id)}</defs><use href="#${fr.code(id)}"/></svg>`;
};
const measure = (svg, w, h) => pg.evaluate(async ([svg, w, h]) => {
  const img = new Image(); img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg))); await img.decode();
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const S = new Float32Array(w * h); let sum = 0, sg = 0;
  for (let i = 0; i < w * h; i++) { const l = 0.2126 * lin(d[i * 4]) + 0.7152 * lin(d[i * 4 + 1]) + 0.0722 * lin(d[i * 4 + 2]); S[i] = Math.sqrt(l); sum += l; sg += S[i]; }
  const mean = sum / (w * h), mg = sg / (w * h); let vr = 0;
  for (let i = 0; i < w * h; i++) vr += (S[i] - mg) ** 2;
  return { mean, sd: Math.sqrt(vr / (w * h)) };
}, [svg, w, h]);
/* Seams. A tile is seamless when every shape that reaches over an edge is drawn again across it: for every subpath, each copy shifted by
   one tile that still overlaps the tile must be in the drawing too (finishes.mjs each() does this). Boxes of the subpaths are read from the path data. */
function boxes(d) {
  const out = []; let cur = null, x = 0, y = 0;
  const add = (px, py) => { cur.x0 = Math.min(cur.x0, px); cur.x1 = Math.max(cur.x1, px); cur.y0 = Math.min(cur.y0, py); cur.y1 = Math.max(cur.y1, py); };
  for (const m of d.matchAll(/([MmLlHhVvQqAaZz])([^MmLlHhVvQqAaZz]*)/g)) {
    const c = m[1], v = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number), rel = c === c.toLowerCase(), C = c.toUpperCase();
    const ar = { M: 2, L: 2, H: 1, V: 1, Q: 4, A: 7, Z: 0 }[C];
    if (C === "Z") continue;
    for (let i = 0; i < v.length; i += ar) {
      const a = v.slice(i, i + ar);
      if (C === "M") { x = rel ? x + a[0] : a[0]; y = rel ? y + a[1] : a[1]; cur = { x0: x, x1: x, y0: y, y1: y }; out.push(cur); }
      else if (C === "L") { x = rel ? x + a[0] : a[0]; y = rel ? y + a[1] : a[1]; add(x, y); }
      else if (C === "H") { x = rel ? x + a[0] : a[0]; add(x, y); }
      else if (C === "V") { y = rel ? y + a[0] : a[0]; add(x, y); }
      else if (C === "Q") { add(rel ? x + a[0] : a[0], rel ? y + a[1] : a[1]); x = rel ? x + a[2] : a[2]; y = rel ? y + a[3] : a[3]; add(x, y); }
      else if (C === "A") { const ex = rel ? x + a[5] : a[5], ey = rel ? y + a[6] : a[6], cx = (x + ex) / 2, cy = (y + ey) / 2; add(cx - a[0], cy - a[1]); add(cx + a[0], cy + a[1]); x = ex; y = ey; }
    }
  }
  return out;
}
function seams(id) {
  const F = FINISH[id], { tw, th } = F, content = finisher({ pre: "s" }).content(id), bad = new Set(), E = 0.0021;
  for (const m of content.matchAll(/<path d="([^"]*)"/g)) {
    const bs = boxes(m[1]), has = (b, dx, dy) => bs.some((o) => Math.abs(o.x0 - (b.x0 + dx)) < E && Math.abs(o.x1 - (b.x1 + dx)) < E && Math.abs(o.y0 - (b.y0 + dy)) < E && Math.abs(o.y1 - (b.y1 + dy)) < E);
    for (const b of bs) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
      const x0 = b.x0 + i * tw, x1 = b.x1 + i * tw, y0 = b.y0 + j * th, y1 = b.y1 + j * th;
      if (x1 > E && x0 < tw - E && y1 > E && y0 < th - E && !has(b, i * tw, j * th)) bad.add(`${id}: a shape at ${b.x0.toFixed(2)},${b.y0.toFixed(2)} reaches over an edge and is not drawn again across it (shift ${i},${j})`);
    }
  }
  return [...bad];
}
const rat = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const M = {};
for (const id of ids) fails.push(...seams(id));
for (const id of ids) for (const mode of ["light", "dark"]) {
  const F = FINISH[id], w = Math.round(F.tw * PX), h = Math.round(F.th * PX), m = await measure(tileSvg(id, mode), w, h);
  M[id + mode] = m;
  // quiet: tones close to the mean (the spread of the square root of luminance, 0 to 1)
  if (m.sd > SPREAD) fails.push(`${id} ${mode}: too busy (spread ${m.sd.toFixed(3)}, limit ${SPREAD})`);
}
if (process.env.VERBOSE) { const { WALLPAPERS, FLOORINGS } = await import("./finishes.mjs"); for (const f of [...WALLPAPERS, ...FLOORINGS]) { const F = FINISH[f.id]; if (!F) continue; const m = await measure(tileSvg(f.id, "light"), Math.round(F.tw * PX), Math.round(F.th * PX), 0); console.log("existing", f.id, "sd", m.sd.toFixed(3)); } }
await b.close();
const T = 0.012; // a mean of marks and tints may stray a little from the band that the ground sits in
for (const k of KINDS) {
  const w = M[KIND_FINISHES[k].wall + "dark"].mean, f = M[KIND_FINISHES[k].floor + "dark"].mean;
  if (w < WALL_NIGHT[0] - T || w > WALL_NIGHT[1] + T) fails.push(`${k}: the wall is ${w.toFixed(3)} at night (band ${WALL_NIGHT.join(" to ")})`);
  if (f > FLOOR_NIGHT + 0.004) fails.push(`${k}: the floor is ${f.toFixed(3)} at night (at most ${FLOOR_NIGHT})`);
  if (!(f < w) || rat(f, w) < 1.25) fails.push(`${k}: at night the floor is ${rat(f, w).toFixed(2)}:1 against the wall (it must sit under it, 1.25:1 or more)`);
  const wl = M[KIND_FINISHES[k].wall + "light"].mean, fl = M[KIND_FINISHES[k].floor + "light"].mean;
  if (rat(wl, fl) < 1.15) fails.push(`${k}: by day the wall and floor are ${rat(wl, fl).toFixed(2)}:1 (at least 1.15:1)`);
  notes.push([k, `day ${rat(wl, fl).toFixed(2)}:1, night wall ${w.toFixed(3)} floor ${f.toFixed(3)} ${rat(f, w).toFixed(2)}:1`]);
}
if (process.env.VERBOSE) { console.log(notes.map((q) => q.join("  ")).join("\n")); console.log(Object.entries(M).map(([k, m]) => `${k} sd ${m.sd.toFixed(3)}`).join("\n")); }
console.log(fails.length ? "FAIL\n" + [...new Set(fails)].join("\n") : `PASS (13 kinds, ${ids.length} finishes, most elements in a Hut room ${Math.max(...Object.values(sizes))})`);
process.exit(fails.length ? 1 : 0);
