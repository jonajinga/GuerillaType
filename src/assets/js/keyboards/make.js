/* A keyboard made real (plans/keyboards-free.md, release 10): the places of a
   board (viz/free-board.js) as files a maker can use, and as paper to lay a hand
   on. A key is KEY_MM wide, the size nearly every full keyboard shares.

     keyName(key)            what a key is called in these files: its plain US name
     toKeys(places, name)    the open JSON format for key positions that keyboard
                             makers share: one row to a key, turned about its middle
     fromKeys(text)          the same read back, into places
     plateSvg(places)        a plate for a cutter, in millimeters: a square hole
                             for each switch and the outline of the case
     paperPages(places, name)  the board at its true size as one or more sheets,
                             each with a 100 mm rule
     caseStl(places), capStl(w, name)  solids for a 3D printer, in millimeters

   Pure: no DOM, no storage. */
import { UNIT, corners, KEYS_MAX } from "../viz/free-board.js";
import { plainKeys } from "../viz/board-forms.js";

export const KEY_MM = 19.05, HOLE_MM = 14;
const f3 = (v) => String(Math.round(v * 1000) / 1000), mm = (v) => (v / UNIT) * KEY_MM;

/* ---- the open format ---- */
const SIGNS = { diamond: "Meta", up: "Up", down: "Down", left: "Left", right: "Right" };
export function keyName(key) {
  const m = /^(?:Key([A-Z])|Digit(\d))$/.exec(key); if (m) return m[1] || m[2];
  const mark = Object.keys(MARKS).find((c) => MARKS[c] === key); if (mark) return mark;
  const k = plainKeys().get(key.replace(/\.\d$/, "")); if (!k) return key === "IntlBackslash" ? "<" : "";
  return k.kind === "space" ? "Space" : k.sym ? SIGNS[k.sym] || "" : k.pad && k.id !== "_npenter" ? `Num ${k.label}` : (k.label || "").replace(/^./, (c) => c.toUpperCase());
}
let NAMES = null;
/* Every key by its own name here, so a board saved here comes back whole. */
function namesOf() { if (!NAMES) { NAMES = new Map(); for (const k of [...plainKeys().keys(), "_space.2", "IntlBackslash"]) { const n = keyName(k); if (n) NAMES.set(n, [...(NAMES.get(n) || []), k]); } } return NAMES; }
export function toKeys(places, name, nameOf = keyName) {
  return JSON.stringify([{ name }, ...places.map((p) => [{ r: p.r, rx: p.x / UNIT, ry: p.y / UNIT, x: -p.w / UNIT / 2, y: -p.h / UNIT / 2, w: p.w / UNIT, h: p.h / UNIT }, nameOf(p.key)])], null, 1);
}
/* The names a legend may go by, to the site's own for the key. */
const WORDS = { esc: "Escape", escape: "Escape", tab: "_tab", capslock: "_caps", caps: "_caps", enter: "_enter", return: "_enter", backspace: "_backspace", back: "_backspace", bksp: "_backspace", shift: ["_shift-l", "_shift-r"], ctrl: ["ControlLeft", "ControlRight"], control: ["ControlLeft", "ControlRight"], alt: ["AltLeft", "AltRight"], altgr: "AltRight", win: "MetaLeft", meta: "MetaLeft", cmd: "MetaLeft", super: "MetaLeft", os: "MetaLeft", system: "MetaLeft", fn: "Fn", menu: "ContextMenu", space: ["_space", "_space.2"], "": ["_space", "_space.2"], insert: "Insert", ins: "Insert", delete: "Delete", del: "Delete", home: "Home", end: "End", pgup: "PageUp", pageup: "PageUp", pgdn: "PageDown", pagedown: "PageDown", up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight", "↑": "ArrowUp", "↓": "ArrowDown", "←": "ArrowLeft", "→": "ArrowRight", prtsc: "PrintScreen", prt: "PrintScreen", printscreen: "PrintScreen", scrolllock: "ScrollLock", scr: "ScrollLock", pause: "Pause", pse: "Pause", numlock: "NumLock", num: "NumLock", "<": "IntlBackslash" };
const MARKS = { "`": "Backquote", "-": "Minus", "=": "Equal", "[": "BracketLeft", "]": "BracketRight", "\\": "Backslash", ";": "Semicolon", "'": "Quote", ",": "Comma", ".": "Period", "/": "Slash" };
function keysOfLegend(text) {
  const own = namesOf().get(String(text || "")); if (own) return own;
  for (const t of String(text || "").replace(/<[^>]*>/g, "\n").split("\n").reverse().map((x) => x.trim()).concat(String(text || "").trim() ? [] : [""])) {
    if (/^[a-z]$/i.test(t)) return [`Key${t.toUpperCase()}`];
    if (/^\d$/.test(t)) return [`Digit${t}`, `Numpad${t}`];
    if (MARKS[t]) return [MARKS[t]];
    if (/^f([1-9]|1\d|2[0-4])$/i.test(t)) return [t.toUpperCase()];
    const w = WORDS[t.toLowerCase().replace(/[\s_-]/g, "")]; if (w && (t || !String(text || "").trim())) return [].concat(w);
  }
  return [];
}
/* Places from a file in that format, or null. A key whose legend says nothing
   the site knows takes a spare key's name, while there are any. */
export function fromKeys(text) {
  let rows; try { rows = JSON.parse(text); } catch {
    /* The same format as people often pass it on: no outer brackets, and bare names. */
    try { rows = JSON.parse(`[${String(text).replace(/"(?:[^"\\]|\\.)*"|([{,]\s*)([a-z]\w*)\s*:/gi, (all, a, b) => (b ? `${a}"${b}":` : all)).trim().replace(/,$/, "")}]`); } catch { return null; }
  }
  if (!Array.isArray(rows)) return null;
  const out = [], used = new Set(), spare = Array.from({ length: 12 }, (_, i) => `F${i + 13}`);
  let x = 0, y = 0, cx = 0, cy = 0, r = 0;
  const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
  for (const row of rows) {
    if (!Array.isArray(row)) continue;
    let w = 1, h = 1, decal = false;
    for (const it of row) {
      if (typeof it === "string") {
        if (!decal && out.length < KEYS_MAX) {
          const a = (r * Math.PI) / 180, dx = x + w / 2 - cx, dy = y + h / 2 - cy;
          const key = [...keysOfLegend(it), ...spare].find((k) => !used.has(k));
          if (key) { used.add(key); out.push({ key, x: Math.round((cx + dx * Math.cos(a) - dy * Math.sin(a)) * UNIT), y: Math.round((cy + dx * Math.sin(a) + dy * Math.cos(a)) * UNIT), w: Math.round(w * UNIT), h: Math.round(h * UNIT), r: Math.round(r) }); }
        }
        x += w; w = h = 1; decal = false;
      } else if (it && typeof it === "object") {
        if (num(it.r) !== undefined) r = it.r;
        if (num(it.rx) !== undefined) { cx = it.rx; x = cx; y = cy; }
        if (num(it.ry) !== undefined) { cy = it.ry; x = cx; y = cy; }
        x += num(it.x) || 0; y += num(it.y) || 0; w = num(it.w) || 1; h = num(it.h) || 1; decal = it.d === true;
      }
    }
    y += 1; x = cx;
  }
  return out.length ? out : null;
}

/* ---- on paper and for a cutter ---- */
/* A place grown on every side, for the case round it, in millimeters. */
const grown = (p, by) => corners({ ...p, w: p.w + (2 * by * UNIT) / KEY_MM, h: p.h + (2 * by * UNIT) / KEY_MM }).map(([x, y]) => [x * KEY_MM, y * KEY_MM]);
const edge = (places, by) => { const all = places.flatMap((p) => grown(p, by)), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const poly = (pts) => `M${pts.map(([x, y]) => `${f3(x)} ${f3(y)}`).join("L")}Z`;
const RIM = 8;
export function plateSvg(places) {
  const b = edge(places, RIM), holes = places.map((p) => poly(corners({ ...p, w: (HOLE_MM / KEY_MM) * UNIT, h: (HOLE_MM / KEY_MM) * UNIT }).map(([x, y]) => [x * KEY_MM, y * KEY_MM])));
  /* A wide key needs its two stabilizers' holes, 3.3 by 14 mm, on either side of the switch. */
  const stab = (p) => { const wide = Math.max(p.w, p.h) / UNIT; return wide >= 6 ? 50 : wide >= 2 ? 11.938 : 0; };
  for (const p of places) { const s = stab(p); if (!s) continue; const tall = p.h > p.w, a = ((p.r + (tall ? 90 : 0)) * Math.PI) / 180; for (const d of [-s, s]) holes.push(poly(corners({ x: p.x + ((d * Math.cos(a)) / KEY_MM) * UNIT, y: p.y + ((d * Math.sin(a)) / KEY_MM) * UNIT, w: (3.3 / KEY_MM) * UNIT, h: (14 / KEY_MM) * UNIT, r: p.r + (tall ? 90 : 0) }).map(([x, y]) => [x * KEY_MM, y * KEY_MM]))); }
  /* The outline is every key's piece of the case; a drawing program joins them with one Union. */
  const rim = places.map((p) => `<path d="${poly(grown(p, RIM))}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${f3(b.w + 4)}mm" height="${f3(b.h + 4)}mm" viewBox="${f3(b.x - 2)} ${f3(b.y - 2)} ${f3(b.w + 4)} ${f3(b.h + 4)}"><title>Plate</title><g id="outline" fill="#dddddd" stroke="none">${rim}</g><g id="holes" fill="#ffffff" stroke="#ff0000" stroke-width="0.1"><path d="${holes.join("")}"/></g></svg>`;
}
/* Sheets a person can print: landscape, 250 by 170 mm each, which both common
   sizes of paper hold, with 10 mm of the next one on each. */
export const SHEET = { w: 250, h: 170, over: 10 };
export function paperPages(places, nameOf = keyName) {
  const b = edge(places, 3), nx = Math.max(1, Math.ceil((b.w - SHEET.over) / (SHEET.w - SHEET.over))), ny = Math.max(1, Math.ceil((b.h - SHEET.over) / (SHEET.h - 12 - SHEET.over))), out = [];
  const keys = places.map((p) => { const [x, y] = [mm(p.x), mm(p.y)], t = nameOf(p.key); return `<g transform="translate(${f3(x)} ${f3(y)}) rotate(${p.r})"><rect x="${f3(-mm(p.w) / 2 + 0.5)}" y="${f3(-mm(p.h) / 2 + 0.5)}" width="${f3(mm(p.w) - 1)}" height="${f3(mm(p.h) - 1)}" rx="1.5" fill="none" stroke="#000" stroke-width="0.35"/><text y="1.8" text-anchor="middle" font-family="sans-serif" font-size="${t.length > 1 ? 3 : 5}">${esc(t)}</text></g>`; }).join("");
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = b.x + i * (SHEET.w - SHEET.over) - (nx === 1 ? (SHEET.w - b.w) / 2 : 0), y = b.y + j * (SHEET.h - 12 - SHEET.over), foot = y + SHEET.h - 4;
    out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${SHEET.w}mm" height="${SHEET.h}mm" viewBox="${f3(x)} ${f3(y)} ${SHEET.w} ${SHEET.h}"><clipPath id="c${out.length}"><rect x="${f3(x)}" y="${f3(y)}" width="${SHEET.w}" height="${SHEET.h - 12}"/></clipPath><g clip-path="url(#c${out.length})">${keys}</g><path d="M${f3(x + 2)} ${f3(foot - 2)}v4m0-2h100m0-2v4" fill="none" stroke="#000" stroke-width="0.35"/><text font-family="sans-serif" font-size="3.4"><tspan x="${f3(x + 106)}" y="${f3(foot - 1)}">This line is 100 mm long. If it is not, print again at 100 percent.</tspan>${nx * ny > 1 ? `<tspan x="${f3(x + 106)}" y="${f3(foot + 3)}">Sheet ${out.length + 1} of ${nx * ny}. Each sheet repeats 10 mm of the one before.</tspan>` : ""}</text></svg>`);
  }
  return out;
}

/* ---- for a 3D printer: STL, its triangles as numbers ---- */
function stl(tris) {
  const b = new DataView(new ArrayBuffer(84 + tris.length * 50)); b.setUint32(80, tris.length, true); let o = 84;
  for (const [a, c, d] of tris) { const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; for (const p of [n.map((x) => x / l), a, c, d]) for (const x of p) { b.setFloat32(o, x, true); o += 4; } o += 2; }
  return b.buffer;
}
/* A prism on an outline that goes round counterclockwise, seen from above. */
function prism(pts, z0, z1, top = pts) {
  const t = [], n = pts.length;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = [...pts[i], z0], b = [...pts[j], z0], c = [...top[j], z1], d = [...top[i], z1]; t.push([a, b, c], [a, c, d]); }
  for (let i = 1; i + 1 < n; i++) { t.push([[...top[0], z1], [...top[i], z1], [...top[i + 1], z1]], [[...pts[0], z0], [...pts[i + 1], z0], [...pts[i], z0]]); }
  return t;
}
/* y goes down the page and up the print, so an outline is turned over. */
const over = (pts) => pts.map(([x, y]) => [x, -y]).reverse();
export const boxPts = (w, h, cx = 0, cy = 0) => [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];
/* A tray: a floor under every key, and a wall round each piece that stands
   outside all the others. The pieces overlap, and a slicer joins them. */
export function caseStl(places) {
  const t = [], FLOOR = 3, WALL = 3, HIGH = 12;
  for (const p of places) t.push(...prism(over(grown(p, RIM)), 0, FLOOR));
  const inner = (x, y) => places.some((p) => { const a = (-p.r * Math.PI) / 180, dx = x - mm(p.x), dy = y - mm(p.y), u = Math.abs(dx * Math.cos(a) - dy * Math.sin(a)), v = Math.abs(dx * Math.sin(a) + dy * Math.cos(a)); return u < mm(p.w) / 2 + RIM - WALL && v < mm(p.h) / 2 + RIM - WALL; });
  /* The wall is set out in short posts along each piece's edge, wherever that edge is the case's own. */
  for (const p of places) {
    const c = grown(p, RIM - WALL / 2);
    for (let i = 0; i < 4; i++) {
      const [x0, y0] = c[i], [x1, y1] = c[(i + 1) % 4], len = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(len / 2), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
      for (let k = 0; k < n; k++) { const s = (k * len) / n, e = ((k + 1) * len) / n, m = (s + e) / 2; if (inner(x0 + ux * m, y0 + uy * m)) continue; const h = WALL / 2, q = [[s - 0.02, -h], [e + 0.02, -h], [e + 0.02, h], [s - 0.02, h]].map(([a, b]) => [x0 + ux * a - uy * b, y0 + uy * a + ux * b]); const area = q.reduce((z, [a, b], j) => z + a * q[(j + 1) % 4][1] - q[(j + 1) % 4][0] * b, 0); t.push(...prism(over(area > 0 ? q : q.slice().reverse()), FLOOR - 0.5, HIGH)); }
    }
  }
  return stl(t);
}
/* One cap, `w` keys wide: a hollow shell and the cross that takes a switch's
   stem, printed top down. The cross is 4.1 by 1.25 mm in a post 5.6 mm wide. */
export function capStl(w = 1) {
  const W = w * KEY_MM - 0.95, D = KEY_MM - 0.95, H = 9, SKIN = 1.4, TOP = 1.6, IN = 3, t = [], out0 = boxPts(W, D), out1 = boxPts(W - 2 * IN, D - 2 * IN), in0 = boxPts(W - 2 * SKIN, D - 2 * SKIN), in1 = boxPts(W - 2 * IN - 2 * SKIN + 0.8, D - 2 * IN - 2 * SKIN + 0.8);
  /* z = 0 is the top of the cap, on the printer's bed. */
  const ring = (a, za, b, zb, flip) => { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, p = [...a[i], za], q = [...a[j], za], r = [...b[j], zb], s = [...b[i], zb]; t.push(...(flip ? [[p, r, q], [p, s, r]] : [[p, q, r], [p, r, s]])); } };
  const lid = (a, z, flip) => t.push(...(flip ? [[[...a[0], z], [...a[2], z], [...a[1], z]], [[...a[0], z], [...a[3], z], [...a[2], z]]] : [[[...a[0], z], [...a[1], z], [...a[2], z]], [[...a[0], z], [...a[2], z], [...a[3], z]]]));
  lid(out1, 0, true); ring(out1, 0, out0, H); ring(out0, H, in0, H); ring(in0, H, in1, TOP); lid(in1, TOP);
  const posts = (x) => { const R = 2.8, A = 4.1 / 2, B = 1.25 / 2; for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const q = boxPts(R - B, R - B, x + (sx * (R + B)) / 2, (sy * (R + B)) / 2); t.push(...prism(q, TOP - 0.3, H - 1.5)); } for (const s of [1, -1]) { t.push(...prism(boxPts(R - A, 2 * B + 0.1, x + (s * (R + A)) / 2, 0), TOP - 0.3, H - 1.5), ...prism(boxPts(2 * B + 0.1, R - A, x, (s * (R + A)) / 2), TOP - 0.3, H - 1.5)); } };
  posts(0); if (w >= 6) { posts(-50); posts(50); } else if (w >= 2) { posts(-11.938); posts(11.938); }
  return stl(t);
}
/* Is every edge of a solid shared by two of its triangles, each way once? For the gate. */
export function closed(buffer) {
  const v = new DataView(buffer), n = v.getUint32(80, true), seen = new Map(); let vol = 0;
  for (let i = 0; i < n; i++) { const p = [0, 1, 2].map((k) => [0, 1, 2].map((a) => v.getFloat32(84 + i * 50 + 12 + k * 12 + a * 4, true))); vol += (p[0][0] * (p[1][1] * p[2][2] - p[1][2] * p[2][1]) - p[0][1] * (p[1][0] * p[2][2] - p[1][2] * p[2][0]) + p[0][2] * (p[1][0] * p[2][1] - p[1][1] * p[2][0])) / 6; const s = p.map((q) => q.map((x) => x.toFixed(3)).join(",")); for (let k = 0; k < 3; k++) { const e = `${s[k]}|${s[(k + 1) % 3]}`, back = `${s[(k + 1) % 3]}|${s[k]}`; if (seen.get(back)) { seen.set(back, seen.get(back) - 1); } else seen.set(e, (seen.get(e) || 0) + 1); } }
  return { open: [...seen.values()].reduce((a, b) => a + b, 0), volume: vol, triangles: n };
}
