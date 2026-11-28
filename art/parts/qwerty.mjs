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

import { path, rect, f, ell as ellipse } from "./geom.mjs";
import { LAYERS } from "./mark-points.mjs";
import { legendParts } from "./legends.mjs";
import { COLORWAYS, ARTISAN, fixedTones, contrast } from "../tokens.mjs";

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
function artisan(kind, k, t) {
  const cx = k.x + k.w / 2, cy = k.y + k.h * 0.45, r = Math.min(k.w, k.h) * 0.38;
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

/* The keyboard: a drawing function (ctx, theme, ppu) for markBody. */
export function qwerty(opts = {}) {
  const o = { layout: "60", colorway: "ink", legends: true, artisan: null, stand: 4, ...opts };
  const draw = (ctx, t, ppu) => {
    const F = fills(o.colorway, t);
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
    s += use(`fill="${F.case[1]}"`);
    if (!F.two && pitch >= 3.5) {
      const bottom = plate.y + plate.h;
      s += inCase(`${use(`fill="${F.case[0]}"`)}${use(`fill="${F.case[1]}" transform="translate(.8 .8)"`)}<path d="M0,${t2(bottom - 0.9 - o.stand * 0.17)} H96 V96 H0 Z" fill="${F.case[2]}"/>`);
      const byRow = {};
      for (const k of keys) (byRow[k.row] ||= []).push(k);
      s += `<g fill="${F.plate}">${Object.values(byRow).map((r) => { const a = r[0], z = r[r.length - 1]; return `<rect x="${t1(a.x - p * 0.12)}" y="${t1(a.y - p * 0.12)}" width="${t1(z.x + z.w - a.x + p * 0.24)}" height="${t1(a.h + p * 0.24)}" rx="${t2(p * 0.12)}"/>`; }).join("")}</g>`;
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
    return s;
  };
  // the body this keyboard sits in (markBody widens the fur with it)
  draw.widen = widenBody;
  return draw;
}
