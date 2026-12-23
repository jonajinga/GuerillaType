/* A keyboard whose keys stand anywhere (plans/keyboards-free.md, release 3).

   A person's own board is a list of PLACES: which key stands where, how wide
   and tall it is, and how it is turned. It is kept as one short line,

     "KeyQ,96,64;KeyW,160,64,64,64,5;_space,400,300,384"

   for each key its name, the middle of the key across and down, and, where it
   is not one key wide, one tall, and straight, its width, height, and turn.
   Sizes are in 64ths of a key and turns in whole degrees. The names are the
   browser's own for a physical key, or the site's (_enter, _shift-l) where a
   key has none, so nothing a person types is ever in it, and what stands on a
   letter's key is whatever the layout puts there.

   preferences.freeBoards holds them, { "free-ab12c": "<the line>" }, at most
   FREE_MAX. A build wears one as it wears any board, by its id in `parts`, and
   a page from before these existed keeps the id and draws the plain keyboard.

   boardCaps() (viz/board-forms.js) draws one like any other form once its line
   is known here: know() tells it, from the profile (keyboards/parts.js) or
   from another person's public page.

   Pure: no DOM, no storage. */

export const UNIT = 64, FREE_MAX = 6, KEYS_MIN = 10, KEYS_MAX = 120, LINE_MAX = 4096;
export const isFreeId = (id) => typeof id === "string" && /^free-[a-z0-9]{4,12}$/.test(id);
const NAME = /^[A-Za-z_][A-Za-z0-9_-]{0,23}(\.\d)?$/;
const REACH = 40 * UNIT;

const LINES = new Map();   // id -> the line
const READ = new Map();    // the line -> its places
/* Tell the drawing of a board: null forgets it. */
export function know(id, line) { if (isFreeId(id)) { if (typeof line === "string" && readPlaces(line)) LINES.set(id, line); else LINES.delete(id); } }
export const lineOf = (id) => LINES.get(id) || "";
export const isKnown = (id) => LINES.has(id);

const int = (s) => (/^-?\d{1,5}$/.test(s) ? Number(s) : NaN);
/* The places of a line, or null when it is not one: { key, x, y, w, h, r },
   x and y the middle of the key. */
export function readPlaces(line) {
  if (typeof line !== "string" || line.length > LINE_MAX) return null;
  if (READ.has(line)) return READ.get(line);
  const out = [], seen = new Set();
  for (const part of line.split(";")) {
    const [key, xs, ys, ws = "64", hs = "64", rs = "0", more] = part.split(",");
    const x = int(xs), y = int(ys), w = int(ws), h = int(hs), r = int(rs);
    if (more !== undefined || !NAME.test(key) || seen.has(key) || [x, y, w, h, r].some(Number.isNaN)) return null;
    if (Math.abs(x) > REACH || Math.abs(y) > REACH || w < 32 || w > 8 * UNIT || h < 32 || h > 4 * UNIT || Math.abs(r) > 180) return null;
    seen.add(key);
    out.push(Object.freeze({ key, x, y, w, h, r }));
  }
  if (out.length < KEYS_MIN || out.length > KEYS_MAX) return null;
  READ.set(line, Object.freeze(out));
  return READ.get(line);
}
export function writePlaces(places) {
  return places.map(({ key, x, y, w, h, r }) => {
    const v = [Math.round(x), Math.round(y), Math.round(w), Math.round(h), Math.round(r) || 0];
    const rest = v[4] ? v.slice(2) : v[3] !== 64 ? v.slice(2, 4) : v[2] !== 64 ? v.slice(2, 3) : [];
    return [key, v[0], v[1], ...rest].join(",");
  }).join(";");
}
/* What a profile holds, cleaned: real lines under real ids, FREE_MAX at most. */
export function cleanFree(raw) {
  const out = {};
  if (raw && typeof raw === "object" && !Array.isArray(raw)) for (const [id, line] of Object.entries(raw)) { if (Object.keys(out).length >= FREE_MAX) break; if (isFreeId(id) && readPlaces(line)) out[id] = line; }
  return out;
}
export function knowAll(prefs) { const all = cleanFree(prefs && prefs.freeBoards); for (const id of [...LINES.keys()]) if (!all[id] && !SHOWN.has(id)) LINES.delete(id); for (const [id, line] of Object.entries(all)) LINES.set(id, line); return all; }
/* Another person's, on their page, is known beside the reader's own. */
const SHOWN = new Set();
export function knowShown(id, line) { know(id, line); if (LINES.has(id)) SHOWN.add(id); return LINES.has(id); }

/* The corners of a place, in key widths. */
export function corners({ x, y, w, h, r }) {
  const a = (r * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), X = w / 2, Y = h / 2;
  return [[-X, -Y], [X, -Y], [X, Y], [-X, Y]].map(([p, q]) => [(x + p * c - q * s) / UNIT, (y + p * s + q * c) / UNIT]);
}
export function bounds(places) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of places) for (const [x, y] of corners(p)) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
}
/* Turn places together about a point, as one hand is turned. */
export function turned(places, deg, cx, cy) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return places.map((p) => { const x = p.x - cx, y = p.y - cy; return { ...p, x: cx + x * c - y * s, y: cy + x * s + y * c, r: p.r + deg }; });
}
/* Do two keys cover one another? By the axes of each. A hair's touch is not. */
export function cover(a, b) {
  if (Math.hypot(a.x - b.x, a.y - b.y) > (Math.hypot(a.w, a.h) + Math.hypot(b.w, b.h)) / 2) return false;
  const A = corners(a), B = corners(b);
  for (const p of [a, b]) for (const d of [p.r, p.r + 90]) {
    const c = Math.cos((d * Math.PI) / 180), s = Math.sin((d * Math.PI) / 180), on = (Q) => { const v = Q.map(([x, y]) => x * c + y * s); return [Math.min(...v), Math.max(...v)]; };
    const [a0, a1] = on(A), [b0, b1] = on(B);
    if (Math.min(a1, b1) - Math.max(a0, b0) < 0.1) return false;
  }
  return true;
}
