/* A frozen copy of parts/qwerty.mjs as it was before the corner fix (28 November 2026), kept only so the slots board can show the corners before and after. */
/* The full QWERTY keyboard (the owner, November 28, 2026: "I was thinking
   a full qwerty keyboard"). Every key of a real layout in its true place
   and stagger:

     60 percent  ` 1 to 0 - = Backspace; Tab Q to P [ ] \; Caps A to L ; '
                 Enter; Shift Z to M , . / Shift; Ctrl Win Alt, the
                 spacebar, Alt Win Menu Ctrl (escape takes the ` key's
                 place, as on most 60 percent boards)
     75 percent  adds the function row (Esc, F1 to F12, Delete), a column
                 of Home, Page Up, Page Down and End, and the arrows

   The keyboard stays in the body, as today's mark has it (the owner,
   November 28, 2026: "No keyboard in the gorillas hands just in the
   body"). A full board is three times as wide as it is tall and today's G
   holds a window about four keys wide, so the body is widened a little
   (2.5 units at the back, 3 at the chest and the front legs; the head, the
   legs and the stance are today's) and the case becomes a wide plate set
   into the lower body: its top right corner the G's curve, hugging the
   chin and the chest, and the G's bar a notch in the right bezel, where it
   cuts no key. With bar false the plate has no notch.

   Options: layout ("60" or "75"), colorway (a COLORWAYS id or colors;
   "ink" is the logo's own two values), legends, legendColor, artisan
   (null, "gorilla", "banana"), stand (0 to 12 degrees: the keycaps' front
   walls and the plate's front lip), bar (the G's bar, true by default).

   The ladder, by the key's pitch as shown:
     7 px and up    sculpted keycaps (skirt, top face, lit edge) with their
                    legends (192 px and up)
     3.5 to 7 px    every key with its front wall
     2 to 3.5 px    every key flat, on whole pixels, a pixel apart
     under 2 px     the case and the rows

   Keycaps of one width and kind are drawn once and placed with <use>, and
   each legend is drawn once, so a board of 61 to 84 keys stays small. */

import { path, rect, f, ell as ellipse } from "../parts/geom.mjs";
import { LAYERS } from "../parts/mark-points.mjs";
import { legendParts } from "../parts/legends.mjs";
import { COLORWAYS, ARTISAN, fixedTones, contrast, CASES, CABLES, RESTS, mix } from "../tokens.mjs";

const ALPHA = (s) => s.split(" ").map((c) => [c, 1, "a"]);
export const QWERTY = {
  60: {
    name: "60 percent", U: 15,
    rows: [
      [["esc", 1, "x"], ...ALPHA("1 2 3 4 5 6 7 8 9 0 - ="), ["back", 2, "m"]],
      [["tab", 1.5, "m"], ...ALPHA("Q W E R T Y U I O P [ ]"), ["bslash", 1.5, "m"]],
      [["caps", 1.75, "m"], ...ALPHA("A S D F G H J K L ; '"), ["enter", 2.25, "x"]],
      [["shift", 2.25, "m"], ...ALPHA("Z X C V B N M , . /"), ["shift", 2.75, "m"]],
      [["ctrl", 1.25, "m"], ["win", 1.25, "m"], ["alt", 1.25, "m"], ["", 6.25, "s"], ["alt", 1.25, "m"], ["win", 1.25, "m"], ["menu", 1.25, "m"], ["ctrl", 1.25, "m"]],
    ],
  },
  75: {
    name: "75 percent", U: 16,
    frow: [["esc", 1, "x"], [null, 0.5], ["F1", 1, "m"], ["F2", 1, "m"], ["F3", 1, "m"], ["F4", 1, "m"], [null, 0.5], ["F5", 1, "m"], ["F6", 1, "m"], ["F7", 1, "m"], ["F8", 1, "m"], [null, 0.5], ["F9", 1, "m"], ["F10", 1, "m"], ["F11", 1, "m"], ["F12", 1, "m"], [null, 0.5], ["", 1, "m"]],
    rows: [
      [["tilde", 1, "a"], ...ALPHA("1 2 3 4 5 6 7 8 9 0 - ="), ["back", 2, "m"], ["", 1, "m"]],
      [["tab", 1.5, "m"], ...ALPHA("Q W E R T Y U I O P [ ]"), ["bslash", 1.5, "m"], ["", 1, "m"]],
      [["caps", 1.75, "m"], ...ALPHA("A S D F G H J K L ; '"), ["enter", 2.25, "x"], ["", 1, "m"]],
      [["shift", 2.25, "m"], ...ALPHA("Z X C V B N M , . /"), ["shift", 1.75, "m"], ["up", 1, "m"], ["", 1, "m"]],
      [["ctrl", 1.25, "m"], ["win", 1.25, "m"], ["alt", 1.25, "m"], ["", 6.25, "s"], ["alt", 1, "m"], ["fn", 1, "m"], ["ctrl", 1, "m"], ["left", 1, "m"], ["down", 1, "m"], ["right", 1, "m"]],
    ],
  },
};

/* The body for a full keyboard: widened (the back and the hind legs out
   2.5 units, the chest and the front legs 3; the head as it is), its back
   one smooth curve rising from the shoulder into the head, as a gorilla's
   back does (no flat top behind the head), and the slits between the legs
   2.4 units lower, so the keyboard can reach the top of the legs. */
export const WIDEN = { back: 2.5, front: 3.0, split: 47, below: 47 };
const shift = (q) => (q[0] < WIDEN.split ? [q[0] - WIDEN.back, q[1], ...q.slice(2)] : q[1] > WIDEN.below ? [q[0] + WIDEN.front, q[1], ...q.slice(2)] : q);
const BACK = [[10.28, 49.5, "t", -Math.PI / 2], [11.3, 41.0], [14.5, 34.2], [19.9, 29.4], [26.9, 26.5], [34.4, 24.9], [41.3, 23.8], [46.8, 22.6]];
export function widenBody(pts, i) {
  // the outline: today's from the back of the head round the face, the
  // chest, the legs and up the back edge, then the new curve of the back
  if (pts.length > 20) {
    const w = pts.map(shift), n = w.length;
    return [...w.slice(3, n - 5), ...BACK];
  }
  // the slits between the legs, lower
  return pts.map(shift).map((q) => [q[0], q[1] + 2.4, ...q.slice(2)]);
}

/* The plate (the case): it fills the body, from under the chin and the
   chest to the top of the legs, from near the back edge to near the front,
   a thin margin of fur round it. Its top right corner, the G's curve, rounds
   under the chin and the neck. */
export const PLATE = { x: 12.0, y: 47.6, w: 71.2, h: 27.8, r: 2.2, arc: { cx: 66, cy: 60.6, rx: 17.2, ry: 13 }, lip: 1.0 };
const BEZ = 1.6;
export function plateD(P = PLATE) {
  const { x, y, w, h, r, arc } = P, X = x + w, Y = y + h;
  return `M${x + r},${y} H${arc.cx} A${arc.rx},${arc.ry} 0 0 1 ${X},${arc.cy} V${Y - r} A${r},${r} 0 0 1 ${X - r},${Y} H${x + r} A${r},${r} 0 0 1 ${x},${Y - r} V${y + r} A${r},${r} 0 0 1 ${x + r},${y} Z`;
}
/* The plate's right edge inside its curve at height yy. */
const rightAt = (yy) => {
  const { x, w, arc } = PLATE;
  if (yy >= arc.cy) return x + w;
  const v = (arc.cy - yy) / arc.ry;
  return v >= 1 ? arc.cx : arc.cx + arc.rx * Math.sqrt(1 - v * v);
};

/* Where every key goes: the largest pitch at which the whole board fits
   under the plate's curve, its rows resting on the plate's foot. Keys:
   { x, y, w, h, legend, kind, row, wu }. */
export function layoutFull(layout = "60") {
  const L = QWERTY[layout], rowsU = L.rows.length + (L.frow ? 1.25 : 0);
  const left = PLATE.x + BEZ, bottom = PLATE.y + PLATE.h - BEZ - PLATE.lip;
  // keycaps seen a little from above read a little wider than tall: the
  // pitch across may be up to 15 percent more than the pitch down, so a
  // 75 percent fills the plate's width as a 60 percent does
  let best = { px: 0, py: 0 };
  for (let top = PLATE.y + BEZ; top < bottom - 10; top += 0.05) {
    const right = Math.min(PLATE.x + PLATE.w - BEZ, rightAt(top - 0.9) - 0.9);
    const py = (bottom - top) / rowsU, px = Math.min((right - left) / L.U, py * 1.15);
    if (px * Math.min(py, px) > best.px * Math.min(best.py, best.px)) best = { px, py: Math.min(py, px) };
  }
  const { px, py } = best, p = py, x0 = left, y0 = bottom - rowsU * py;
  const g = py * 0.1, keys = [];
  let y = y0, row = 0;
  const putRow = (keysU) => {
    let x = x0;
    for (const [legend, wu, kind] of keysU) {
      if (legend !== null) keys.push({ x, y, w: wu * px - g, h: py - g, legend, kind, row, wu });
      x += wu * px;
    }
    y += py; row++;
  };
  if (L.frow) { putRow(L.frow); y += py * 0.25; }
  for (const R of L.rows) putRow(R);
  // a board that cannot reach the plate's right edge (the 75 percent, held
  // in by the curve) gets a plate that closes in to fit it, its curve moved
  // with its edge, so no empty strip of plate is left
  const keysRight = Math.max(...keys.map((k) => k.x + k.w));
  let plate = PLATE;
  if (keysRight < PLATE.x + PLATE.w - BEZ - 0.8) {
    const w = keysRight + BEZ - PLATE.x, shift = PLATE.x + PLATE.w - (PLATE.x + w);
    plate = { ...PLATE, w, arc: { ...PLATE.arc, cx: PLATE.arc.cx - shift } };
  }
  return { keys, p, plate };
}

/* A colorway's fills, and legends that always read (3 to 1). */
export function fills(cw, t) {
  let c = typeof cw === "string" ? (COLORWAYS[cw] || COLORWAYS.ink).colors : cw;
  if (!c) {
    const I = [t.ink, t.ink, t.ink], Pp = [t.paper, t.paper, t.paper];
    return { two: true, case: Pp, plate: t.paper, a: I, m: I, x: I, s: I, legend: { a: t.paper, m: t.paper, x: t.paper, s: t.paper } };
  }
  const readable = (want, bg) => (want && contrast(want, bg) >= 3 ? want : contrast("#161616", bg) >= contrast("#FAFAF7", bg) ? "#161616" : "#FAFAF7");
  c = { ...c, legend: readable(c.legend, c.alphas), modLegend: readable(c.modLegend || c.legend, c.mods), accentLegend: readable(c.accentLegend || c.legend, c.accent) };
  const T = fixedTones;
  return { two: false, case: T(c.case), plate: T(c.case)[2], a: T(c.alphas), m: T(c.mods), x: T(c.accent), s: T(c.space || c.mods), legend: { a: c.legend, m: c.modLegend, x: c.accentLegend, s: c.legend } };
}

const t1 = (v) => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");
const t2 = (v) => String(Math.round(v * 100) / 100).replace(/^(-?)0\./, "$1.");

/* On whole pixels, a pixel apart (2 to 3.5 px a key). */
export function snapKeys(keys, ppu) {
  const byRow = {};
  for (const k of keys) (byRow[k.row] ||= []).push(k);
  const rows = Object.values(byRow).sort((a, b) => a[0].y - b[0].y);
  const out = [];
  let lastBottom = -Infinity;
  for (const ks of rows) {
    const y0 = Math.max(Math.round(ks[0].y * ppu), lastBottom + 1), y1 = Math.max(y0 + 1, Math.round((ks[0].y + ks[0].h) * ppu));
    let lastRight = -Infinity;
    for (const k of ks) {
      const x0 = Math.max(Math.round(k.x * ppu), lastRight + 1), x1 = Math.max(x0 + 1, Math.round((k.x + k.w) * ppu));
      out.push({ ...k, x: x0 / ppu, y: y0 / ppu, w: (x1 - x0) / ppu, h: (y1 - y0) / ppu });
      lastRight = x1;
    }
    lastBottom = y1;
  }
  return out;
}
/* The rows alone (under 2 px a key): as many rows as fit with a pixel of
   bar and a pixel of gap, spread evenly on whole pixels. */
export function rowBars(keys, ppu) {
  const byRow = {};
  for (const k of keys) (byRow[k.row] ||= []).push(k);
  const rows = Object.values(byRow).sort((a, b) => a[0].y - b[0].y);
  const top = Math.round(rows[0][0].y * ppu), bot = Math.round((rows[rows.length - 1][0].y + rows[rows.length - 1][0].h) * ppu);
  const avail = bot - top, n = Math.max(2, Math.min(rows.length, Math.floor((avail + 1) / 2)));
  const pick = Array.from({ length: n }, (_, i) => rows[Math.round((i * (rows.length - 1)) / (n - 1))]);
  const step = (avail + 1) / n, hpx = Math.max(1, Math.floor(step - 1));
  return pick.map((ks, i) => {
    const y = top + Math.floor(i * step), x0 = Math.round(ks[0].x * ppu), x1 = Math.round((ks[ks.length - 1].x + ks[ks.length - 1].w) * ppu);
    return [x0 / ppu, y / ppu, (x1 - x0) / ppu, hpx / ppu];
  });
}

/* The artisan key: a little drawing on the escape key's top face. */
export function artisan(kind, k, t) {
  const cx = k.x + k.w / 2, cy = k.y + k.h * 0.45, r = Math.min(k.w, k.h) * 0.38;
  if (kind === "coin") {
    // a GuerillaCoin in brass, its rim and a stamped G
    return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="#8A6609"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.86)}" fill="#CFA032"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.66)}" fill="none" stroke="#8A6609" stroke-width="${f(r * 0.08)}"/>`
      + `<path d="M${f(cx + r * 0.32)},${f(cy - r * 0.28)} A${f(r * 0.4)},${f(r * 0.4)} 0 1 0 ${f(cx + r * 0.4)},${f(cy + r * 0.05)} H${f(cx + r * 0.08)}" fill="none" stroke="#6A5007" stroke-width="${f(r * 0.14)}" stroke-linecap="round"/>`;
  }
  if (kind === "leaf") {
    // a jungle leaf with its midrib
    return `<path d="M${f(cx - r)},${f(cy + r * 0.6)} C${f(cx - r * 0.6)},${f(cy - r * 0.9)} ${f(cx + r * 0.6)},${f(cy - r)} ${f(cx + r)},${f(cy - r * 0.7)} C${f(cx + r * 0.7)},${f(cy + r * 0.4)} ${f(cx - r * 0.2)},${f(cy + r * 0.9)} ${f(cx - r)},${f(cy + r * 0.6)} Z" fill="#4E8A3A"/>`
      + `<path d="M${f(cx - r * 0.9)},${f(cy + r * 0.55)} Q${f(cx)},${f(cy - r * 0.1)} ${f(cx + r * 0.9)},${f(cy - r * 0.65)}" fill="none" stroke="#2F5A22" stroke-width="${f(r * 0.1)}" stroke-linecap="round"/>`;
  }
  if (kind === "banana") {
    const [y1, y2] = ARTISAN.banana;
    return `<path d="M${f(cx - r)},${f(cy - r * 0.2)} C${f(cx - r * 0.5)},${f(cy + r * 0.9)} ${f(cx + r * 0.7)},${f(cy + r * 0.8)} ${f(cx + r)},${f(cy - r * 0.6)} C${f(cx + r * 0.5)},${f(cy + r * 0.25)} ${f(cx - r * 0.4)},${f(cy + r * 0.3)} ${f(cx - r)},${f(cy - r * 0.2)} Z" fill="${y1}" stroke="${y2}" stroke-width="${f(r * 0.08)}" stroke-linejoin="round"/>`;
  }
  // the mark's own head in miniature: outline, tails, band line, muzzle
  const sc = Math.min(k.w, k.h) * 0.92 / 45, ox = cx - (40.6 + 22.5) * sc, oy = k.y + k.h * 0.02 - 3.4 * sc;
  const P2 = (id) => path(LAYERS[id].subs[0]);
  const thin = (pts) => pts.filter((q, i) => q[2] !== undefined || i % 2 === 0);
  const head = path(thin([...LAYERS.body.subs[0].slice(2, 20), [64.4, 47.4], [57.6, 46.6], [51.4, 43.2], [46.8, 37.8], [44.8, 32.4], [45.6, 27.6]]));
  return `<g transform="translate(${f(ox)} ${f(oy)}) scale(${sc.toFixed(4)})"><path d="${head} ${P2("tail-upper")} ${P2("tail-lower")}" fill="${t.ink}"/><path d="${P2("band-line")} ${path(thin(LAYERS.muzzle.subs[0]))}" fill="${t.paper}"/></g>`;
}

/* A walnut case: its grain, and the dovetail joints where its side boards
   meet its front and back boards, seen in the bezel at the left and right
   ends: a row of tails in the side's lighter end grain, flaring outward,
   between the darker pins, with a dark line where they meet. */
function woodGrain(P, M, inCase) {
  let g = "";
  for (let i = 0; i < 7; i++) {
    const y = P.y + 2 + i * 3.7, a = 0.6 + (i % 3) * 0.35;
    g += `<path d="M${t1(P.x)},${t1(y)} C${t1(P.x + 18)},${t1(y - a)} ${t1(P.x + 40)},${t1(y + a)} ${t1(P.x + P.w)},${t1(y - a * 0.5)}" fill="none" stroke="${M.grain}" stroke-width=".22" stroke-opacity=".7"/>`;
  }
  return inCase(g);
}
function dovetails(P, M, inCase) {
  const band = 1.25;
  const strip = (x0, dir, yA, yB) => {
    const n = 5, h = (yB - yA) / n;
    let t = `<rect x="${t2(dir > 0 ? x0 : x0 - band)}" y="${t2(yA)}" width="${band}" height="${t2(yB - yA)}" fill="${M.grain}"/>`;
    for (let i = 0; i < n; i++) {
      const y0 = yA + i * h + h * 0.16, y1 = yA + (i + 1) * h - h * 0.16, x1 = x0 + dir * band;
      t += `<path d="M${t2(x0)},${t2(y0 + h * 0.14)} L${t2(x1)},${t2(y0 - h * 0.06)} L${t2(x1)},${t2(y1 + h * 0.06)} L${t2(x0)},${t2(y1 - h * 0.14)} Z" fill="${M.end}" stroke="#3E2816" stroke-width=".12" stroke-linejoin="round"/>`;
    }
    return t;
  };
  return inCase(strip(P.x, 1, P.y + P.h - 10, P.y + P.h - 0.6) + strip(P.x, 1, P.y + 0.8, P.y + 9) + strip(P.x + P.w, -1, P.y + P.h - 10, P.y + P.h - 0.6));
}

/* A wrist rest in front of the board, over the top of the legs: walnut
   with its grain, or leather with its stitching. An ink ring and a paper
   hair keep it apart from the fur and the ground. */
function wristRest(R, P, t, ppu) {
  const x = P.x + 2.5, y = P.y + P.h + 0.9, w = P.w - 5, h = 3.4, r = 1.6;
  const ring = Math.max(0.45, 1 / ppu);
  const shape = `<rect x="${t2(x)}" y="${t2(y)}" width="${t2(w)}" height="${h}" rx="${r}"`;
  let s = `${shape} fill="none" stroke="${t.ink}" stroke-width="${t2(ring * 4)}"/>${shape} fill="none" stroke="${t.paper}" stroke-width="${t2(ring * 2)}"/>`;
  const T = fixedTones(R.color);
  s += `${shape} fill="${T[1]}"/><rect x="${t2(x + 0.4)}" y="${t2(y + h - 1.1)}" width="${t2(w - 0.8)}" height=".8" rx=".4" fill="${T[2]}"/><path d="M${t2(x + r)},${t2(y + 0.45)} H${t2(x + w - r)}" stroke="${T[0]}" stroke-width=".35" stroke-linecap="round"/>`;
  if (ppu >= 1.6) {
    if (R.stitch) s += `<rect x="${t2(x + 0.7)}" y="${t2(y + 0.7)}" width="${t2(w - 1.4)}" height="${t2(h - 1.4)}" rx="${t2(r - 0.6)}" fill="none" stroke="${R.stitch}" stroke-width=".18" stroke-dasharray=".6 .45"/>`;
    if (R.grain) for (let i = 0; i < 3; i++) s += `<path d="M${t2(x + 1 + i * 3)},${t2(y + 1.1 + i * 0.5)} C${t2(x + w * 0.3)},${t2(y + 0.7 + i * 0.6)} ${t2(x + w * 0.6)},${t2(y + 1.6 + i * 0.4)} ${t2(x + w - 1)},${t2(y + 1.2 + i * 0.5)}" fill="none" stroke="${R.grain}" stroke-width=".18" stroke-opacity=".75"/>`;
  }
  return s;
}

/* A coiled cable from the board's back edge out past the gorilla's back,
   coiling down to an aviator connector (a knurled ring and a sleeve) and
   on to the ground. Its color keeps its color; an ink ring reads it on
   both grounds. */
function coiledCable(c, P, t, ppu) {
  const T = fixedTones(c), ring = Math.max(0.4, 0.9 / ppu);
  const x0 = P.x, y0 = P.y + 6, cx = 5.2;
  const run = `M${t2(x0 + 1)},${t2(y0)} C${t2(x0 - 3)},${t2(y0)} ${t2(cx + 1.5)},${t2(y0 - 1)} ${t2(cx)},${t2(y0 + 3)}`;
  const tail = `M${t2(cx)},${t2(y0 + 18.2)} C${t2(cx)},${t2(y0 + 28)} ${t2(cx - 1.2)},${t2(y0 + 31)} ${t2(cx - 1)},${t2(y0 + 36.5)}`;
  let s = "";
  const line = (d, w, col) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${t2(w)}" stroke-linecap="round"/>`;
  s += line(run, 1.1 + ring * 2, t.ink) + line(tail, 1.1 + ring * 2, t.ink);
  // the coil: loops down the side, each an ellipse seen edge on
  const loops = [];
  for (let i = 0; i < 9; i++) loops.push([cx + (i % 2 ? 0.2 : -0.2), y0 + 3.6 + i * 1.75]);
  s += loops.map(([x, y]) => `<ellipse cx="${t2(x)}" cy="${t2(y)}" rx="2.1" ry=".85" fill="none" stroke="${t.ink}" stroke-width="${t2(0.9 + ring * 2)}"/>`).join("");
  s += line(run, 1.1, T[1]) + line(tail, 1.1, T[1]);
  s += loops.map(([x, y], i) => `<ellipse cx="${t2(x)}" cy="${t2(y)}" rx="2.1" ry=".85" fill="none" stroke="${i % 2 ? T[1] : T[0]}" stroke-width=".9"/>`).join("");
  // the aviator connector, partway down the tail
  const ay = y0 + 26.5;
  const sleeve = `<rect x="${t2(cx - 1.25)}" y="${t2(ay)}" width="2.5" height="4.2" rx=".5"`;
  s += `${sleeve} fill="none" stroke="${t.ink}" stroke-width="${t2(ring * 2)}"/>${sleeve} fill="#B9BEC4"/>`;
  s += `<rect x="${t2(cx - 1.5)}" y="${t2(ay + 1.2)}" width="3" height="1.5" rx=".3" fill="#8C949B"/>`;
  if (ppu >= 1.6) for (let i = 0; i < 5; i++) s += `<path d="M${t2(cx - 1.2 + i * 0.6)},${t2(ay + 1.3)} V${t2(ay + 2.6)}" stroke="#5F666C" stroke-width=".14"/>`;
  s += `<rect x="${t2(cx - 0.9)}" y="${t2(ay + 0.25)}" width=".35" height="3.6" rx=".17" fill="#E4E7EA"/>`;
  return s;
}

/* The keyboard: a drawing function (ctx, theme, ppu) for markBody. */
export function qwerty(opts = {}) {
  const o = { layout: "60", colorway: "ink", legends: true, artisan: null, stand: 4, case: null, cable: null, rest: null, ...opts };
  const draw = (ctx, t, ppu) => {
    const F = fills(o.colorway, t);
    // a case material (an add-on) replaces the colorway's case
    const M = o.case && CASES[o.case];
    if (M) {
      F.two = false;
      F.case = fixedTones(M.color);
      F.plate = M.kind === "acrylic" ? "#9FB3BA" : F.case[2];
    }
    const { keys, p, plate } = layoutFull(o.layout);
    const pitch = p * ppu;
    let s = "";
    // ---- the case: the plate set into the body ----
    const caseD = plateD(plate);
    const cid = ctx.def(caseD);
    const use = (attrs) => `<use href="#${cid}" ${attrs}/>`;
    const inCase = (body) => { const id = ctx.id(); ctx.defs.push(`<clipPath id="${id}">${use("")}</clipPath>`); return `<g clip-path="url(#${id})">${body}</g>`; };
    // a hair of paper parts a colored case from the fur
    if (!F.two) s += use(`fill="none" stroke="${t.paper}" stroke-width="${t2(Math.min(1.6, Math.max(0.9, 1.4 / ppu)))}"`);
    s += M && M.kind === "acrylic" ? use(`fill="${M.color}" fill-opacity=".55"`) : use(`fill="${F.case[1]}"`);
    if (!F.two && pitch >= 3.5 && !(M && M.kind === "acrylic")) {
      const bottom = plate.y + plate.h;
      s += inCase(`${use(`fill="${F.case[0]}"`)}${use(`fill="${F.case[1]}" transform="translate(.8 .8)"`)}<path d="M0,${t2(bottom - 0.9 - o.stand * 0.17)} H96 V96 H0 Z" fill="${F.case[2]}"/>`);
      const byRow = {};
      for (const k of keys) (byRow[k.row] ||= []).push(k);
      if (M && M.kind === "metal") s += inCase(`<path d="M${t2(plate.x + 1.2)},${t2(plate.y + 0.55)} H${t2(plate.x + plate.w - 12)}" stroke="${mix(M.color, "#FFFFFF", 0.55)}" stroke-width=".35" stroke-linecap="round"/>`);
      if (M && M.kind === "wood") s += woodGrain(plate, M, inCase);
      s += `<g fill="${F.plate}">${Object.values(byRow).map((r) => { const a = r[0], z = r[r.length - 1]; return `<rect x="${t1(a.x - p * 0.12)}" y="${t1(a.y - p * 0.12)}" width="${t1(z.x + z.w - a.x + p * 0.24)}" height="${t1(a.h + p * 0.24)}" rx="${t2(p * 0.12)}"/>`; }).join("")}</g>`;
    }
    // the dovetails, in the bezel, over the plate's edge
    if (M && M.kind === "wood" && pitch >= 3.5) s += dovetails(plate, M, inCase);
    if (M && M.kind === "acrylic" && pitch >= 1.9) {
      // clear acrylic: the fur shows through, the plate under the keys is
      // seen, and its edges catch the light
      const byRow = {};
      for (const k of keys) (byRow[k.row] ||= []).push(k);
      s += `<g fill="${F.plate}">${Object.values(byRow).map((r) => { const a = r[0], z = r[r.length - 1]; return `<rect x="${t1(a.x - p * 0.12)}" y="${t1(a.y - p * 0.12)}" width="${t1(z.x + z.w - a.x + p * 0.24)}" height="${t1(a.h + p * 0.24)}" rx="${t2(p * 0.12)}"/>`; }).join("")}</g>`;
      s += inCase(use(`fill="none" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="${t2(Math.max(0.5, 1 / ppu))}" transform="translate(.35 .35)"`));
    }
    // ---- the keys ----
    const kindT = (k) => F[k.kind] || F.a;
    if (pitch < 1.9) {
      s += `<g fill="${F.a[1]}">${rowBars(keys, ppu).map(([x, y, w, h]) => `<rect x="${t2(x)}" y="${t2(y)}" width="${t2(w)}" height="${t2(h)}"/>`).join("")}</g>`;
    } else if (pitch < 3.5) {
      const by = {};
      for (const k of snapKeys(keys, ppu)) (by[kindT(k)[1]] ||= []).push(`<rect x="${t2(k.x)}" y="${t2(k.y)}" width="${t2(k.w)}" height="${t2(k.h)}"/>`);
      s += Object.entries(by).map(([c, r]) => `<g fill="${c}">${r.join("")}</g>`).join("");
    } else {
      // a keycap drawn once for each width and kind, then placed
      const caps = new Map();
      const sculpt = pitch >= 7;
      const capId = (k) => {
        const key = `${k.wu}|${k.kind}`;
        if (caps.has(key)) return caps.get(key);
        const T = kindT(k), id = ctx.id(), w = k.w, h = k.h, r = Math.min(w, h) * 0.16;
        let c;
        if (!sculpt) c = F.two ? `<g><rect width="${t2(w)}" height="${t2(h)}" rx="${t2(r)}" fill="${T[1]}"/></g>` : `<g><rect width="${t2(w)}" height="${t2(h)}" rx="${t2(r)}" fill="${T[2]}"/><rect width="${t2(w)}" height="${t2(h * (0.82 - o.stand * 0.02))}" rx="${t2(r)}" fill="${T[1]}"/></g>`;
        else {
          const front = h * (0.18 + o.stand * 0.02), side = w > h * 1.6 ? h * 0.12 : w * 0.12;
          const tx = side * 0.45, ty = h * 0.06, tw = w - side * 1.35, th = h - front - h * 0.06, rr = r * 0.8;
          c = `<rect width="${t2(w)}" height="${t2(h)}" rx="${t2(r)}" fill="${T[2]}"/><rect x="${t2(tx)}" y="${t2(ty)}" width="${t2(tw)}" height="${t2(th)}" rx="${t2(rr)}" fill="${T[1]}"`
            + (F.two ? ` stroke="${t.paper}" stroke-width="${t2(Math.max(0.7 / ppu, p * 0.05))}"/>` : `/>`);
          if (!F.two) { const e = Math.max(0.3, p * 0.07), q = Math.max(0, rr - e / 2); c += `<path d="M${t2(tx + e / 2)},${t2(ty + th - r)} V${t2(ty + e / 2 + q)} A${t2(q)},${t2(q)} 0 0 1 ${t2(tx + e / 2 + q)},${t2(ty + e / 2)} H${t2(tx + tw - r)}" fill="none" stroke="${T[0]}" stroke-width="${t2(e)}" stroke-linecap="round"/>`; }
          c = `<g>${c}</g>`;
          caps.set(key + "|face", { tx, ty, tw, th });
        }
        ctx.defs.push(c.replace(/^<g/, `<g id="${id}"`));
        caps.set(key, id);
        return id;
      };
      s += keys.map((k) => `<use href="#${capId(k)}" x="${t1(k.x)}" y="${t1(k.y)}"/>`).join("");
      // the legends: each drawn once, at its size, and placed
      if (sculpt && o.legends) {
        // each glyph once, on its own grid; placed in one scaled group for
        // each legend size and color
        const glyphs = new Map(), groups = {};
        for (const k of keys) {
          if (!k.legend || (o.artisan && k.legend === "esc")) continue;
          const face = caps.get(`${k.wu}|${k.kind}|face`);
          const sym = k.legend.length > 1 && !/^F\d/.test(k.legend);
          const lh = (/^F\d/.test(k.legend) ? 0.24 : k.legend === "esc" ? 0.2 : sym ? 0.3 : 0.34) * p;
          const L = legendParts(k.legend, 0, 0, 6, 0.12);
          if (!L) continue;
          if (!glyphs.has(k.legend)) { const id = ctx.id(); ctx.defs.push(`<path id="${id}" d="${L.d}" fill="none"/>`); glyphs.set(k.legend, { id, half: -Number(L.transform.match(/translate\(([^ ]+)/)[1]) }); }
          const G = glyphs.get(k.legend), col = o.legendColor || F.legend[k.kind] || F.legend.a, sc = lh / 6;
          const cx = k.x + face.tx + Math.min(face.tw, p * 0.86) / 2, cy = k.y + face.ty + face.th * 0.48;
          (groups[`${col}|${sc.toFixed(4)}`] ||= []).push(`<use href="#${G.id}" x="${t1(cx / sc - G.half)}" y="${t1(cy / sc - 3)}"/>`);
        }
        s += Object.entries(groups).map(([key, us]) => { const [col, sc] = key.split("|"); return `<g transform="scale(${sc})" fill="none" stroke="${col}" stroke-width=".72" stroke-linecap="round" stroke-linejoin="round">${us.join("")}</g>`; }).join("");
      }
      if (sculpt && o.artisan) {
        const k = keys.find((q) => q.legend === "esc"), face = caps.get(`${k.wu}|${k.kind}|face`);
        s += artisan(o.artisan, { x: k.x + face.tx, y: k.y + face.ty, w: face.tw, h: face.th }, t);
      }
    }
    // ---- the add-ons outside the case: the wrist rest (from 48 px) and
    // the coiled cable (from 96 px); below that they drop out ----
    if (o.rest && RESTS[o.rest] && pitch >= 1.9) s += wristRest(RESTS[o.rest], plate, t, ppu);
    if (o.cable && CABLES[o.cable] && ppu >= 0.95) s = coiledCable(CABLES[o.cable], plate, t, ppu) + s;
    return s;
  };
  // the body this keyboard sits in (markBody widens the fur with it)
  draw.widen = widenBody;
  return draw;
}
