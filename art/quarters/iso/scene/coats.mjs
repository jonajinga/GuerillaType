/* Coats: fur in any color. node art/quarters/iso/scene/coats.mjs -> stills/coats-{light,dark}.svg, coats-board.html.
   A coat sets --body-c, which the body uses for its fur (torso, limbs, hands, feet, head); the G board's bar and keys,
   the muzzle, the eyes and the bandana keep their own colors. The face and the G case use a fixed paper (#f4f1ea) and
   ink (#1d1c1a) in both themes, because a coat does not change with the page.
   Rule (art/STANDARD.md section 1): the outer edge holds 3:1 against both pages. A coat that cannot wears a keyline:
   a thin outline of the opposite tone, drawn only on the page where it is needed. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { POSES, gorilla } from "./figures.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
export const PAGE = { light: "#f4f1ea", dark: "#1d1c1a" };
const INK = "#1d1c1a", PAPER = "#f4f1ea", BAND = "#C8372D";

const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
export const lum = (h) => { const n = parseInt(h.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
export const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mix = (a, b, t) => { const p = (h) => [16, 8, 0].map((s) => (parseInt(h.slice(1), 16) >> s) & 255); const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };

export const COATS = [
  { name: "Charcoal", group: "Natural", hex: "#2b2a28" },
  { name: "Silverback", group: "Natural", hex: "#868a8f" },
  { name: "Brown", group: "Natural", hex: "#85694f" },
  { name: "Chestnut", group: "Natural", hex: "#a84f2c" },
  { name: "Russet", group: "Natural", hex: "#a8702f" },
  { name: "Cream", group: "Natural", hex: "#e3d3b0" },
  { name: "Olive", group: "Bold", hex: "#717a40" },
  { name: "Blue", group: "Bold", hex: "#55709f" },
  { name: "Rose", group: "Bold", hex: "#a5546c" },
  { name: "Teal", group: "Bold", hex: "#3a8180" },
  { name: "Plum", group: "Bold", hex: "#82608f" },
  { name: "Slate", group: "Bold", hex: "#61737f" },
];
/* analysis */
for (const c of COATS) {
  c.rl = ratio(c.hex, PAGE.light); c.rd = ratio(c.hex, PAGE.dark);
  c.key = { light: c.rl < 3, dark: c.rd < 3 };
  c.keyColor = { light: INK, dark: PAPER };
  c.face = ratio(c.hex, PAPER);          // muzzle and eyes against the coat
  c.lightCoat = c.face < 3;               // the face would vanish: ink-edge the paper parts
  c.band = ratio(c.hex, BAND);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log("coat".padEnd(11), "hex".padEnd(8), "light".padEnd(6), "dark".padEnd(6), "keyline".padEnd(14), "face", " vs-band");
  for (const c of COATS) console.log(c.name.padEnd(11), c.hex.padEnd(8), c.rl.toFixed(2).padEnd(6), c.rd.toFixed(2).padEnd(6), (c.key.light ? "yes (light)" : c.key.dark ? "yes (dark)" : "no").padEnd(14), c.face.toFixed(2), " ", c.band.toFixed(2));
}

/* ---- drawing ---- */
const RK = 5; // keyline width in mark units
let UID = 0;
/* one gorilla in a coat, on a page; ox, oy, scale place it. Returns an svg fragment (a <g>). */
export function coatGorilla(c, mode, pose = POSES.idle, { x = 0, y = 0, k = 0.4, hipX = 160 } = {}) {
  const id = `ck${UID++}`;
  let b = gorilla(pose, "plain");
  let slit = PAPER;
  if (c.lightCoat) {
    // the paper parts of a pale coat are edged in ink so the face and the G case still read; the slits become a darker tone of the coat
    b = b.replace(/fill="var\(--paper-c\)"/g, `fill="var(--paper-c)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"`);
    slit = mix(c.hex, INK, 0.38);
  }
  const keyOn = c.key[mode], kc = c.keyColor[mode];
  const filt = keyOn ? `<filter id="${id}" filterUnits="userSpaceOnUse" x="-120" y="-220" width="760" height="760"><feMorphology in="SourceAlpha" operator="dilate" radius="${RK}" result="d"/><feFlood flood-color="${kc}"/><feComposite in2="d" operator="in" result="k"/><feMerge><feMergeNode in="k"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` : "";
  const style = `--ink-c:${INK};--paper-c:${PAPER};--band-c:${BAND};--body-c:${c.hex}`;
  b = b.replace(/stroke="var\(--paper-c\)" stroke-width="(14|5)"/g, `stroke="${slit}" stroke-width="$1"`);
  return `<g transform="translate(${x} ${y}) scale(${k}) translate(${-hipX} -450)" style="${style}">${filt}<g${keyOn ? ` filter="url(#${id})"` : ""}>${b}</g></g>`;
}
const F = `font-family="Inter,system-ui,sans-serif"`;
/* a grid of the coats on one page */
export function grid(mode, { cols = 6, cw = 176, ch = 225 } = {}) {
  const ink = INK === "" ? "" : mode === "light" ? INK : PAPER, bg = PAGE[mode];
  const rows = Math.ceil(COATS.length / cols), W = cols * cw, H = rows * ch + 8;
  let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  COATS.forEach((c, i) => {
    const cx = (i % cols) * cw + cw / 2, gy = Math.floor(i / cols) * ch + 172;
    s += coatGorilla(c, mode, POSES.idle, { x: cx - 52, y: gy, k: 0.4 });
    s += `<text x="${cx}" y="${gy + 30}" text-anchor="middle" ${F} font-size="14" fill="${ink}">${c.name}</text>`;
    const tag = c.key[mode] ? "keyline" : "";
    if (tag) s += `<text x="${cx}" y="${gy + 46}" text-anchor="middle" ${F} font-size="11" fill="${ink}" fill-opacity=".6">${tag}</text>`;
  });
  return { body: s, w: W, h: H };
}
/* three coats seated in a room */
export function room(mode, names = ["Blue", "Cream", "Chestnut", "Silverback"]) {
  const W = 720, H = 210; const ink = mode === "light" ? INK : PAPER;
  let s = `<rect width="${W}" height="${H}" fill="#2f5f5c"/><rect y="150" width="${W}" height="60" fill="#c99a63"/>`;
  names.forEach((n, i) => { const c = COATS.find((q) => q.name === n); s += `<ellipse cx="${70 + i * 170 + 72}" cy="187" rx="64" ry="7" fill="#000" fill-opacity=".22"/>` + coatGorilla(c, "room", POSES.idle, { x: 70 + i * 170, y: 185, k: 0.34 }); });
  return { body: s, w: W, h: H };
}
const svgWrap = (b, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${b}</svg>`;
const stillDoc = (mode) => { const g = grid(mode); return svgWrap(g.body, g.w, g.h); };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.mkdirSync(path.join(here, "stills"), { recursive: true });
  for (const m of ["light", "dark"]) fs.writeFileSync(path.join(here, "stills", `coats-${m}.svg`), stillDoc(m));
  const r = room("light");
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Coats: fur in any color</title><style>
body{margin:0;background:${PAGE.light};color:${INK};font-family:Inter,system-ui,sans-serif;padding:28px 32px 36px;width:1068px}
h1{font-size:28px;margin:0 0 6px;font-weight:600}p{margin:0 0 20px;font-size:16px;color:#4a4742}h2{font-size:15px;font-weight:600;margin:22px 0 8px}
.pg{border-radius:10px;overflow:hidden;display:block}svg{display:block}
</style><h1>Coats: fur in any color</h1><p>Each coat is tested to read on both pages; the face, bandana and G board never change.</p>
<h2>On the light page</h2><div class="pg">${svgWrap(grid("light").body, grid("light").w, grid("light").h)}</div>
<h2>On the dark page</h2><div class="pg">${svgWrap(grid("dark").body, grid("dark").w, grid("dark").h)}</div>
<h2>In a room</h2><div class="pg">${svgWrap(r.body, r.w, r.h)}</div></html>`;
  fs.writeFileSync(path.join(here, "coats-board.html"), html);
}
