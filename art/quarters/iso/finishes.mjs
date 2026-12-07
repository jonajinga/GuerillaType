/* The finishes for the isometric quarters (design batch D9): the eight wallpapers and six floorings
   laid on the inside faces of the walls and on the floor, in true isometric perspective.

   A finish is an SVG <pattern> drawn in the plane's own units (one unit = one floor square, u across,
   v down; a wall's v runs down from its top at z = 3). One <g> holds the drawing; a <pattern> for each
   plane it lands on holds only a <use> of that <g> and a patternTransform that carries the unit square
   to the screen with the iso projection P (kit.mjs): the floor takes the rhombus, a wall running along
   x or along y takes its own skew in each of the four views, and u always runs to the right on screen,
   so a pattern is never mirrored. The tone of a face is an overlay inside the pattern (the lo variant
   adds hole-black at 22 percent), never a different color. Every color is a var(...) token.

   Seams: each pattern holds its own ground, so no face needs an under-fill; tile edges are covered by
   drawing every shape that crosses an edge again on the other side.

   The room does not have to change. finishScene() walks a scene built by buildRoom (room.mjs) and
   swaps the `mat` of the wall faces and floor tops for a three-fill array of url(#...) (kit.mjs
   tones() passes an array through), then render() paints it as usual; drawFinished() does both and
   puts the <defs> into the svg. */

import { C } from "../kit.mjs";
import { WALLPAPERS, FLOORINGS } from "../room.mjs";
import { P, rotVec, rot, render, toneOf } from "./kit.mjs";
import { buildRoom, STEPS, ROOMS } from "./room.mjs";

export { WALLPAPERS, FLOORINGS };

/* ---- small writers ------------------------------------------------- */
const n = (v) => String(Math.round(v * 1000) / 1000).replace(/^(-?)0\./, "$1.");
const R = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
const ELL = (cx, cy, rx, ry) => `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0z`;
const LOL = (x, y, w, h, t) => `M${n(x + w - t)} ${n(y)}h${n(t)}v${n(h)}h${n(-w)}v${n(-t)}h${n(w - t)}z`; // right and bottom
const HIL = (x, y, w, h, t) => `M${n(x)} ${n(y)}h${n(w)}v${n(t)}h${n(t - w)}v${n(h - t)}h${n(-t)}z`; // top and left
/* a layered drawing: f(fill, d, opacity) paints, s(stroke, width, d, opacity) strokes; neighbours of one kind merge */
function layers() {
  const a = [];
  const f = (fill, d, op) => { const l = a[a.length - 1]; if (l && l.k === "f" && l.c === fill && l.o === op) l.d += d; else a.push({ k: "f", c: fill, o: op, d }); };
  const s = (col, w, d, op) => { const l = a[a.length - 1]; if (l && l.k === "s" && l.c === col && l.w === w && l.o === op) l.d += d; else a.push({ k: "s", c: col, w, o: op, d }); };
  const out = () => a.map((l) => l.k === "f" ? `<path d="${l.d}" fill="${l.c}"${l.o ? ` fill-opacity="${l.o}"` : ""}/>` : `<path d="${l.d}" fill="none" stroke="${l.c}" stroke-width="${n(l.w)}"${l.o ? ` stroke-opacity="${l.o}"` : ""}/>`).join("");
  return { f, s, out };
}
/* shapes that cross a tile's edge are drawn again on the far side */
const each = (tw, th, bx, by, bw, bh, fn) => { let o = ""; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const dx = i * tw, dy = j * th; if (bx + dx < tw && bx + dx + bw > 0 && by + dy < th && by + dy + bh > 0) o += fn(dx, dy); } return o; };

/* ---- the eight wallpapers (u across, v down, units of a floor square) ---- */
const WALL = {
  "wall-whitewash": { tw: 3, th: 2, draw(pre, L) {
    L.f(C("plaster", 0), R(0, 0, 3, 2));
    let d = "";
    for (let i = 0; i < 9; i++) { const cx = (i * 1.13) % 3, cy = 0.15 + ((i * 0.77) % 1.7), rx = 0.3 + (i % 3) * 0.12; d += each(3, 2, cx - rx, cy - 0.1, 2 * rx, 0.2, (dx, dy) => ELL(cx + dx, cy + dy, rx, 0.09)); }
    L.f(C("plaster", 1), d, 0.55);
    let d2 = ""; for (let i = 0; i < 5; i++) { const cx = (i * 1.7 + 0.5) % 3, cy = (i * 0.61 + 0.3) % 2; d2 += each(3, 2, cx - 0.3, cy - 0.1, 0.6, 0.2, (dx, dy) => ELL(cx + dx, cy + dy, 0.22, 0.05)); }
    L.f(C("cream", 0), d2, 0.5);
  } },
  "wall-bamboo": { tw: 1.12, th: 2.1, draw(pre, L) {
    L.f(C("bamboo", 1), R(0, 0, 1.12, 2.1));
    let lo = "", hi = "", nl = "", nh = "";
    for (let k = 0; k < 4; k++) {
      const x = k * 0.28; lo += R(x, 0, 0.045, 2.1); hi += R(x + 0.08, 0, 0.07, 2.1);
      for (let m = 0; m < 2; m++) { const y = (k * 0.53 + 0.2) % 1.05 + m * 1.05; nl += R(x, y, 0.28, 0.05); nh += R(x + 0.05, y + 0.05, 0.2, 0.03); }
    }
    L.f(C("bamboo", 0), hi); L.f(C("bamboo", 2), lo + nl); L.f(C("bamboo", 0), nh);
  } },
  "wall-palms": { tw: 1.25, th: 2.5, draw(pre, L) {
    L.f(C("cream", 1), R(0, 0, 1.25, 2.5));
    const leaf = (a, l) => { const r = (a * Math.PI) / 180, p = (da, k) => `${n(Math.cos(r + da) * l * k)} ${n(Math.sin(r + da) * l * k)}`; return `M0 0Q${p(-0.4, 0.6)} ${p(0, 1)}Q${p(0.4, 0.6)} 0 0z`; };
    L.def = `<path id="${pre}pc" d="${[[-120, 0.44], [-70, 0.5], [-20, 0.41], [200, 0.375]].map(([a, l]) => leaf(a, l)).join("")}"/>`;
    let u = ""; for (const [cx, cy] of [[0.31, 0.5], [0.935, 1.75]]) u += each(1.25, 2.5, cx - 0.55, cy - 0.55, 1.1, 1.1, (dx, dy) => `<use href="#${pre}pc" x="${n(cx + dx)}" y="${n(cy + dy)}"/>`);
    L.raw = `<g fill="${C("leaf", 0)}">${u}</g>`;
  } },
  "wall-maps": { tw: 3, th: 3, draw(pre, L) {
    L.f(C("cream", 1), R(0, 0, 3, 3));
    L.f(C("cream", 2), R(0, 0, 0.03, 3) + R(1.5, 0, 0.03, 3) + R(0, 0, 3, 0.03) + R(0, 1.5, 3, 0.03));
    L.def = `<path id="${pre}mb" d="M0 0c.31-.25.75-.19.88.06c.25-.06.44.19.25.38c.13.25-.25.44-.5.25c-.31.19-.69-.06-.63-.25c-.25-.06-.25-.38 0-.44z"/>`;
    let u = ""; for (const [x, y] of [[0.2, 0.55], [1.9, 0.5], [0.9, 2.1], [2.3, 2.45]]) u += each(3, 3, x - 0.05, y - 0.3, 1.3, 1, (dx, dy) => `<use href="#${pre}mb" x="${n(x + dx)}" y="${n(y + dy)}"/>`);
    L.raw = `<g fill="${C("cream", 2)}" fill-opacity=".8">${u}</g>`;
    L.f(C("cream", 0), R(0.2, 1.62, 0.5, 0.025) + R(2.1, 0.12, 0.4, 0.025) + R(1.8, 2.7, 0.55, 0.025), 0.7);
  } },
  "wall-ticking": { tw: 0.4375, th: 1, draw(pre, L) {
    L.f(C("cloth", 0), R(0, 0, 0.4375, 1));
    L.f(C("blue", 1), R(0.125, 0, 0.075, 1) + R(0.25, 0, 0.035, 1));
  } },
  "wall-camo": { tw: 4, th: 3, draw(pre, L) {
    L.f(C("canvas", 1), R(0, 0, 4, 3));
    const cols = [C("canvas", 2), C("olive", 1), C("leather", 1)];
    const sh = ["M0 0c.32-.24.73-.16.81.08c.24 0 .32.32.08.4c-.16.24-.57.24-.73.08c-.32.08-.49-.32-.16-.57z", "M0 0c.4-.1.9-.1 1.02.16c.12.3-.3.5-.7.46c-.4.1-.8-.1-.8-.3z", "M0 0c.2-.3.6-.3.7-.05c.3.1.3.45.05.55c-.1.3-.5.3-.65.1c-.3 0-.3-.3-.1-.6z"];
    L.def = `<path id="${pre}c" d="${sh[1]}"/>`;
    const g = [[], [], []];
    for (let i = 0; i < 6; i++) {
      const x = ((i * 67) % 128) / 32, y = ((i * 41 + 13) % 96) / 32, c = i % 3, k = (i * 7) % 3;
      each(4, 3, x - 0.2, y - 0.2, 1.1, 0.7, (dx, dy) => { g[c].push(`<use href="#${pre}c" transform="translate(${n(x + dx)} ${n(y + dy)}) rotate(${k * 70}) scale(${1 + k * 0.25})"/>`); return ""; });
    }
    L.raw = cols.map((c, k) => `<g fill="${c}">${g[k].join("")}</g>`).join("");
  } },
  "wall-planks": { tw: 1, th: 3, draw(pre, L) {
    L.f("var(--vb-pine)", R(0, 0, 1, 3)); L.f("var(--vb-water)", R(0, 0, 1, 3), 0.55);
    L.f("var(--vb-snow)", R(0.06, 0, 0.05, 3) + R(0.56, 0, 0.05, 3), 0.3);
    L.f("var(--vb-pine-lo)", R(0, 0, 0.035, 3) + R(0.5, 0, 0.035, 3) + R(0.04, 1.0, 0.46, 0.03) + R(0.54, 2.1, 0.46, 0.03), 0.8);
  } },
  "wall-stone": { tw: 2, th: 1.125, draw(pre, L) {
    L.f(C("stone", 2), R(0, 0, 2, 1.125));
    const rh = 0.5625, ins = 0.03, bodies = [[], []], lo = [], hi = [];
    [[0, [0, 1]], [rh, [-0.5, 0.5, 1.5]]].forEach(([y, xs], r) => xs.forEach((x, i) => each(2, 1.125, x, y, 1, rh, (dx, dy) => {
      const bx = x + dx + ins, by = y + dy + ins, bw = 1 - 2 * ins, bh = rh - 2 * ins;
      bodies[(r + i + (dx ? 1 : 0)) % 2 === 0 ? 0 : 1].push(R(bx, by, bw, bh)); lo.push(LOL(bx, by, bw, bh, 0.05)); hi.push(HIL(bx, by, bw, bh, 0.03)); return "";
    })));
    L.f(C("stone", 1), bodies[0].join("")); L.f(C("stone", 0), bodies[1].join("")); L.f(C("stone", 2), lo.join("")); L.f(C("stone", 0), hi.join(""));
  } },
};

/* ---- the six floorings (u along world x, v along world y) ------------ */
const FLOOR = {
  "floor-planks": { tw: 1.8, th: 2, draw(pre, L) {
    L.f(C("floor", 1), R(0, 0, 1.8, 2));
    let sm = "", hi = "", jt = "", gr = "";
    for (let k = 0; k < 4; k++) {
      const y = k * 0.5, jx = ((k * 0.7) % 1.8) + 0.3;
      sm += R(0, y, 1.8, 0.035); hi += R(0, y + 0.035, 1.8, 0.05); jt += R(jx, y, 0.035, 0.5);
      gr += R((jx + 0.5 + k * 0.3) % 1.4, y + 0.22 + (k % 2) * 0.1, 0.4, 0.02);
    }
    L.f(C("floor", 0), hi); L.f(C("floor", 2), sm + jt); L.f(C("floor", 2), gr, 0.6);
  } },
  "floor-reed": { tw: 1, th: 1, draw(pre, L) {
    L.f(C("straw", 1), R(0, 0, 1, 1));
    let h = "", v = "", hh = "", vh = "";
    for (const [bx, by, horiz] of [[0, 0, 1], [0.5, 0, 0], [0, 0.5, 0], [0.5, 0.5, 1]]) for (let i = 1; i < 4; i++) {
      if (horiz) { h += `M${n(bx)} ${n(by + i * 0.125)}h.5`; hh += `M${n(bx)} ${n(by + i * 0.125 - 0.045)}h.5`; } else { v += `M${n(bx + i * 0.125)} ${n(by)}v.5`; vh += `M${n(bx + i * 0.125 - 0.045)} ${n(by)}v.5`; }
    }
    L.s(C("straw", 0), 0.03, hh + vh, 0.7); L.s(C("straw", 2), 0.035, h + v); L.s(C("straw", 2), 0.05, "M0 0v1M.5 0v1M0 0h1M0 .5h1");
  } },
  "floor-tile": { tw: 2, th: 2, draw(pre, L) {
    L.f(C("clay", 1), R(0, 0, 2, 2));
    L.f(C("clay", 0), R(1, 0, 1, 1), 0.3); L.f(C("clay", 2), R(0, 1, 1, 1), 0.25);
    L.s(C("clay", 0), 0.035, "M.06 .97V.06H.97M1.06 .97V.06H1.97M.06 1.97V1.06H.97M1.06 1.97V1.06H1.97", 0.8);
    L.s(C("clay", 2), 0.05, "M0 0v2M1 0v2M0 0h2M0 1h2");
  } },
  "floor-check": { tw: 1, th: 1, draw(pre, L) {
    L.f(C("cream", 1), R(0, 0, 1, 1)); L.f("var(--vb-pine-lo)", R(0, 0, 0.5, 0.5) + R(0.5, 0.5, 0.5, 0.5));
    L.f(C("cream", 0), R(0.5, 0, 0.5, 0.03) + R(0, 0.5, 0.5, 0.03), 0.8);
  } },
  "floor-flag": { tw: 3, th: 2.4, draw(pre, L) {
    L.f(C("stone", 2), R(0, 0, 3, 2.4));
    const rows = [[1.0, 0.8, 1.2], [0.7, 1.3, 1.0], [1.1, 0.9, 1.0], [0.9, 1.2, 0.9]], rh = 0.6, ins = 0.035, b = [[], []], lo = [], hi = [];
    rows.forEach((ws, r) => { let x = (r * 0.55) % 3; ws.forEach((w, i) => { each(3, 2.4, x, r * rh, w, rh, (dx, dy) => { const bx = x + dx + ins, by = r * rh + dy + ins, bw = w - 2 * ins, bh = rh - 2 * ins; b[(r + i) % 3 === 0 ? 1 : 0].push(R(bx, by, bw, bh)); lo.push(LOL(bx, by, bw, bh, 0.05)); hi.push(HIL(bx, by, bw, bh, 0.035)); return ""; }); x += w; }); });
    L.f(C("stone", 1), b[0].join("")); L.f(C("stone", 0), b[1].join("")); L.f(C("stone", 2), lo.join("")); L.f(C("stone", 0), hi.join(""), 0.8);
  } },
  "floor-herring": { tw: 1, th: 1, draw(pre, L) {
    L.f(C("wood", 2), R(0, 0, 1, 1));
    const w = 0.25, g = 0.018, H = [], V = [], hl = [], seen = new Set();
    const add = (x, y, bw, bh, arr, hiArr) => { x *= w; y *= w; bw *= w; bh *= w; if (x >= 1 - 1e-6 || y >= 1 - 1e-6 || x + bw <= 1e-6 || y + bh <= 1e-6) return; arr.push(R(x + g, y + g, bw - 2 * g, bh - 2 * g)); hiArr.push(R(x + g, y + g, bw - 2 * g, 0.03)); };
    for (let m = -4; m <= 4; m++) for (let k = -10; k <= 10; k++) { add(k + 2 * m, k - 2 * m, 2, 1, H, hl); add(k + 2 + 2 * m, k - 1 - 2 * m, 1, 2, V, hl); }
    L.f(C("wood", 1), H.join("")); L.f(C("wood", 0), V.join("")); L.f(C("wood", 0), hl.join(""), 0.5);
  } },
};
export const FINISH = { ...WALL, ...FLOOR };
/* the drawing helpers, for the modules that add finishes (kind-insides.mjs registers its own in FINISH) */
export { n, R, ELL, LOL, HIL, layers, each };
export const kindOf = (id) => (id in WALL || /^wall-/.test(id) ? "wall" : "floor");

/* ---- the projection of a plane ------------------------------------- */
const LO = "var(--vb-hole)", LO_OP = ".22";
/* matrix of the unit square of a plane: a wall running along world "x" or "y", or the "f"loor */
export function planeMatrix(axis, view, S, W, D, at = [0, 0]) {
  const O = { W, D, ox: 0, oy: 0 }, vec = (x, y) => { const q = P(x, y, 0, view, S, O), o = P(0, 0, 0, view, S, O); return [q[0] - o[0], q[1] - o[1]]; };
  if (axis === "f") { const a = vec(1, 0), b = vec(0, 1), o = P(at[0], at[1], 0, view, S, O); return [a[0], a[1], b[0], b[1], o[0], o[1]]; }
  let u = axis === "x" ? vec(1, 0) : vec(0, 1); if (u[0] < 0) u = [-u[0], -u[1]]; // u always runs to the right on screen
  const o = P(at[0], at[1], 3, view, S, O); return [u[0], u[1], 0, S, o[0], o[1]];
}

/* ---- a registry of what a scene needs ------------------------------ */
export function finisher({ view = 0, S = 32, W = 5, D = 4, pre = "f" } = {}) {
  const need = new Map(); // pattern id -> { id (finish), axis, lo, at }
  const code = (id) => pre + id[0] + id.replace(/^(wall|floor)-/, "").replace(/-/g, "").slice(0, 6); // wall and floor of one name stay apart
  const c2 = (v) => Math.round(v * 100);
  /* the fill of one face: url(#...) of the finish's pattern on its plane, in the face's tone.
     A wall (axis "x" or "y" is the way it runs): c is the plane's coordinate across, room the room it
     looks into: u = 0 at the room's far corner for this view and v = 0 at the wall top (z = 3), so bands,
     stripes and courses meet at the corner at one height and run on across a doorway. A floor: c is
     [x, y] of the room's min corner. */
  function fill(id, axis, lo, c = 0, room = null) {
    let at;
    if (axis === "f") at = Array.isArray(c) ? c : [0, 0];
    else {
      const ends = axis === "x" ? [[room.x0, c], [room.x1, c]] : [[c, room.y0], [c, room.y1]];
      const far = ends.map((q) => { const [rx, ry] = rot(q[0], q[1], view, W, D); return rx + ry; });
      at = ends[far[0] <= far[1] ? 0 : 1];
    }
    const pid = `${code(id)}${axis}${lo ? "l" : ""}${c2(at[0])}_${c2(at[1])}`.replace(/-/g, "m");
    need.set(pid, { id, axis, lo, at }); return `url(#${pid})`;
  }
  function defs() {
    const used = new Set([...need.values()].map((v) => v.id)); let s = "";
    for (const id of used) { const L = layers(), F = FINISH[id]; F.draw(code(id), L); s += `${L.def || ""}<g id="${code(id)}">${L.out()}${L.raw || ""}</g>`; }
    for (const [pid, v] of need) {
      const F = FINISH[v.id], m = planeMatrix(v.axis, view, S, W, D, v.at).map((q) => n(q)).join(" ");
      s += `<pattern id="${pid}" width="${n(F.tw)}" height="${n(F.th)}" patternUnits="userSpaceOnUse" patternTransform="matrix(${m})"><use href="#${code(v.id)}"/>${v.lo ? `<rect width="${n(F.tw)}" height="${n(F.th)}" fill="${LO}" fill-opacity="${LO_OP}"/>` : ""}</pattern>`;
    }
    return `<defs>${s}</defs>`;
  }
  /* the drawings alone (shared by every plane) and one plane's pattern */
  const content = (id) => { const L = layers(); FINISH[id].draw(code(id), L); return `${L.def || ""}<g id="${code(id)}">${L.out()}${L.raw || ""}</g>`; };
  return { fill, defs, code, need, content };
}

/* The fill of one wall or floor face in a view: { defs, fill }.
   face: { n: [nx, ny, nz] outward world normal }; the tone comes from the rotated normal as in render(). */
export function finishFill(id, face, view = 0, S = 32, o = {}) {
  const fr = finisher({ view, S, W: o.W ?? 5, D: o.D ?? 4, pre: o.pre || "f" });
  const [nx, ny] = rotVec(face.n[0], face.n[1], view);
  let f;
  if (kindOf(id) === "floor") f = fr.fill(id, "f", false);
  else { const lo = nx > 0.5 && ny < 0.5 ? true : false; f = fr.fill(id, Math.abs(face.n[0]) > Math.abs(face.n[1]) ? "y" : "x", lo, o.c ?? 0, o.room || { x0: 0, y0: 0, x1: o.W ?? 5, y1: o.D ?? 4 }); }
  return { defs: fr.defs(), fill: f };
}

/* ---- laying a finish on a scene ------------------------------------- */
const leaves = (list, out = []) => { for (const s of list || []) { if (s.items) leaves(s.items, out); else out.push(s); } return out; };
const inRect = (r, x, y) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1;
const bbKey = (s) => s.bb.map((v) => Math.round(v * 100)).join(",");
/* Swap the mats of the wall faces that look into a room and of the floor tops. Mutates the scene and
   returns the <defs>. o.wall, o.floor: finish ids or null; o.view, o.S; o.wallKeys: a Set of bbKey of the
   wall leaves (default: a leaf at least 0.25 thick and 0.25 high); o.interior(x, y); o.pre. */
export function finishScene(scene, o = {}) {
  const { view = 0, S = 32, wall = null, floor = null, pre = "f" } = o;
  const fr = finisher({ view, S, W: scene.W, D: scene.D, pre });
  const roomAt = o.roomAt || ((x, y) => (o.room && inRect(o.room, x, y) ? o.room : (scene.plan || []).find((r) => inRect(r, x, y)) || null));
  const interior = o.interior || ((x, y) => !!roomAt(x, y));
  if (wall) for (const s of leaves(scene.solids)) {
    if (!s.polys || !s.polys.length) continue;
    const dx = s.bb[3] - s.bb[0], dy = s.bb[4] - s.bb[1], dz = s.bb[5] - s.bb[2];
    const isWall = Math.min(dx, dy) > 0.25 - 1e-6 && dz >= 0.25 && (!o.wallKeys || o.wallKeys.has(bbKey(s)));
    if (!isWall) continue;
    for (const p of s.polys) {
      if (p.n[2] !== 0) continue;
      const [rx, ry] = rotVec(p.n[0], p.n[1], view); if (rx + ry <= 1e-6) continue; // turned away: not drawn
      const cx = p.pts.reduce((a, q) => a + q[0], 0) / p.pts.length + p.n[0] * 0.06, cy = p.pts.reduce((a, q) => a + q[1], 0) / p.pts.length + p.n[1] * 0.06;
      if (!interior(cx, cy)) continue;
      const axis = Math.abs(p.n[0]) > Math.abs(p.n[1]) ? "y" : "x", rm = roomAt(cx, cy) || { x0: 0, y0: 0, x1: scene.W, y1: scene.D };
      const c = axis === "x" ? p.pts[0][1] : p.pts[0][0], t = toneOf([rx, ry, 0]), u = fr.fill(wall, axis, t === 2, c, rm);
      p.mat = [u, u, u]; delete p.lines; delete p.lineMat;
    }
  }
  if (floor) for (const s of leaves(scene.floor)) {
    if (!s.polys || s.bb[2] > -0.1 || s.bb[5] > 0.01) continue;
    for (const p of s.polys) if (p.n[2] === 1 && p.mat && p.mat !== "grass" && !(Array.isArray(p.mat) && /grass|url\(/.test(p.mat[1]))) /* a floor top: a material name, or the room tones (an array of three) */ { const u = fr.fill(floor, "f", false, [s.bb[0], s.bb[1]]); p.mat = [u, u, u]; delete p.lines; delete p.lineMat; }
  }
  return fr.defs();
}
/* put <defs> just inside the svg element */
export const withDefs = (r, defs) => { const svg = r.svg.replace(/(<svg[^>]*>)/, `$1${defs}`); return { ...r, svg, bytes: Buffer.byteLength(svg), defs }; };

/* A house step drawn with a wallpaper and a flooring: { svg, elements, bytes, defs, ... }. */
export function drawFinished(stepId, { view = 0, mode = "inside", S = 32, wall = null, floor = null, pre = "f" } = {}) {
  const sc = buildRoom(stepId, { view, mode });
  const keys = new Set(leaves(buildRoom(stepId, { view, mode, things: false }).solids).map(bbKey));
  const defs = finishScene(sc, { view, S, wall, floor, pre, wallKeys: keys });
  const r = withDefs(render(sc, { view, S }), defs);
  return { ...r, total: (r.svg.match(/<[a-zA-Z]/g) || []).length };
}
export { STEPS, ROOMS };
