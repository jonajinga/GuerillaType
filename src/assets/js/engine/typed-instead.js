/* What you type instead (release 256; the owner's decision of November
   30, 2026): for each key, the keys typed in its place, with counts.

   profile.typedInstead is { "e": { "r": 12, "w": 3 } }: under the text's
   character, each key typed where it should have been and how often.
   Counted at a run's end from its keystroke log (engine/error-kinds.js,
   typedInstead), added to what the profile holds, and summed across
   devices by sync like the per-key counts (sync/merge.js, ADDITIVE).
   Characters only, never a word. "Reset adaptive model" clears it with
   the rest of the key model.

   The map is trimmed to the TYPED_INSTEAD_TOP keys typed most in each
   key's place, and to the TYPED_INSTEAD_KEYS keys with the most, by
   count with the key as the tiebreak, so every device trims to the same
   map. Stats shows the top four. */

import { TYPED_INSTEAD_TOP, TYPED_INSTEAD_KEYS } from "./limits.js";

/* One character (a letter, a mark, a digit; a letter outside the basic
   plane is one character too). */
export const isOneChar = (k) => typeof k === "string" && k.length > 0 && k.length <= 2 && Array.from(k).length === 1 && k !== " ";

const whole = (v) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.round(v) : 0);

/* The map, cleaned and trimmed. Never changes what it is given. */
export function trimTyped(map) {
  const src = map && typeof map === "object" && !Array.isArray(map) ? map : {};
  const rows = [];
  for (const a of Object.keys(src)) {
    if (!isOneChar(a)) continue;
    const inner = src[a] && typeof src[a] === "object" && !Array.isArray(src[a]) ? src[a] : {};
    const typed = Object.keys(inner).filter((b) => isOneChar(b) && b !== a && whole(inner[b]) > 0)
      .map((b) => [b, whole(inner[b])])
      .sort((x, y) => (y[1] - x[1]) || (x[0] < y[0] ? -1 : 1))
      .slice(0, TYPED_INSTEAD_TOP);
    if (!typed.length) continue;
    rows.push([a, typed, typed.reduce((n, x) => n + x[1], 0)]);
  }
  rows.sort((x, y) => (y[2] - x[2]) || (x[0] < y[0] ? -1 : 1));
  const out = {};
  for (const [a, typed] of rows.slice(0, TYPED_INSTEAD_KEYS)) out[a] = Object.fromEntries(typed);
  return out;
}

/* The stored map with one run's [[a, b, n]] added, trimmed. */
export function addTyped(stored, tx) {
  const out = {};
  const src = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
  for (const a of Object.keys(src)) out[a] = { ...(src[a] || {}) };
  for (const x of Array.isArray(tx) ? tx : []) {
    if (!Array.isArray(x) || x.length !== 3) continue;
    const [a, b, n] = x;
    if (!isOneChar(a) || !isOneChar(b) || a === b || !whole(n)) continue;
    out[a] = out[a] || {};
    out[a][b] = whole(out[a][b]) + whole(n);
  }
  return trimTyped(out);
}

/* The keys typed in place of `ch` (and of its other case, for a letter
   key shown as one key: `also`), most first, at most `k`, as
   [{ ch, n }], with `total`: every count kept for it. */
export function typedFor(map, ch, { also = null, k = 4 } = {}) {
  const src = map && typeof map === "object" ? map : {};
  const sum = new Map();
  for (const a of [ch, also]) {
    if (!a || !src[a] || typeof src[a] !== "object") continue;
    for (const [b, n] of Object.entries(src[a])) {
      /* z typed for Z is the case of one key, not another key. */
      if (also && (b === ch || b === also)) continue;
      if (isOneChar(b) && whole(n)) sum.set(b, (sum.get(b) || 0) + whole(n));
    }
  }
  const rows = [...sum].map(([b, n]) => ({ ch: b, n })).sort((x, y) => (y.n - x.n) || (x.ch < y.ch ? -1 : 1));
  return { rows: rows.slice(0, k), total: rows.reduce((t, r) => t + r.n, 0) };
}

/* "r 12, w 3": the words for a key's row; "" with none. */
export function typedText(rows) {
  return (rows || []).map((r) => `${r.ch} ${r.n.toLocaleString("en-US")}`).join(", ");
}

/* When each slip was last made (release 272): profile.typedInsteadDay
   is { "e": { "r": 20788 } }, the same keys as typedInstead, and under
   each the day that key was last typed in the other's place, as a day
   number: whole days since January 1, 1970, in UTC, so every device
   counts the same days. A day is a max field: sync keeps the latest any
   device has seen (sync/merge.js, ADDITIVE), and only the pairs
   typedInstead still holds are kept (keepDays). engine/confusions.js
   fades a pair's count by the time since it last slipped. A pair
   counted before this release has no day. */
export const DAY_MS = 86400000;
export const dayNumber = (ms = Date.now()) => Math.floor(ms / DAY_MS);
const dayOf = (v) => (typeof v === "number" && Number.isFinite(v) && v >= 1 ? Math.floor(v) : 0);

/* The map of days, cleaned: one character each, two different keys, a
   whole day number. Never changes what it is given. */
export function cleanDays(map) {
  const src = map && typeof map === "object" && !Array.isArray(map) ? map : {};
  const out = {};
  for (const a of Object.keys(src)) {
    if (!isOneChar(a)) continue;
    const inner = src[a] && typeof src[a] === "object" && !Array.isArray(src[a]) ? src[a] : {};
    const row = {};
    for (const b of Object.keys(inner)) if (isOneChar(b) && b !== a && dayOf(inner[b])) row[b] = dayOf(inner[b]);
    if (Object.keys(row).length) out[a] = row;
  }
  return out;
}

/* The days of the pairs `typed` (the typedInstead map) still holds, so
   the days never outgrow the counts. */
export function keepDays(days, typed) {
  const t = typed && typeof typed === "object" ? typed : {};
  const src = cleanDays(days);
  const out = {};
  for (const a of Object.keys(src)) {
    const row = {};
    for (const b of Object.keys(src[a])) if (t[a] && typeof t[a] === "object" && whole(t[a][b])) row[b] = src[a][b];
    if (Object.keys(row).length) out[a] = row;
  }
  return out;
}

/* The stored days with one run's [[a, b, n]] marked as slipped on
   `day`, kept to the pairs of `typed` (the map after the run). */
export function addDays(stored, tx, day, typed) {
  const out = cleanDays(stored);
  const d = dayOf(day);
  if (d) {
    for (const x of Array.isArray(tx) ? tx : []) {
      if (!Array.isArray(x) || x.length !== 3) continue;
      const [a, b, n] = x;
      if (!isOneChar(a) || !isOneChar(b) || a === b || !whole(n)) continue;
      out[a] = out[a] || {};
      out[a][b] = Math.max(dayOf(out[a][b]), d);
    }
  }
  return keepDays(out, typed);
}
