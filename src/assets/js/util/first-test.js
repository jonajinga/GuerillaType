/* The practice page draws its first paint before any module loads,
   from tt:first-test (partials/practice/typing-shell.njk), and keeps
   that record up to date at every visit. A change made in Settings, or
   with the command line in Search on any other page, reaches it at
   once through here, so the next practice page paints the text as it
   will stay, with no color change or growing box when its script
   arrives. (The practice page writes the whole record itself.) */

import { getActive, liveSpeedOn } from "../profiles.js";
import { fingerColorsOf } from "../keyboards/aids.js";
import { firstPaintLook } from "./text-look.js";
import { firstPaintCursor } from "./cursor-look.js";

const FIRST_PAINT_KEYS = ["v", "a", "z", "f", "nf", "fm", "r", "h", "b", "c", "x", "xc", "tm", "lc", "lo", "g", "hg"];

export function patchFirstTest() {
  try {
    const KEY = "tt:first-test";
    const had = localStorage.getItem(KEY);
    const rec = JSON.parse(had || "{}") || {};
    for (const k of FIRST_PAINT_KEYS) delete rec[k];
    Object.assign(rec, firstPaintLook(getActive().preferences || {}, { speed: liveSpeedOn(getActive()), fingers: fingerColorsOf(getActive()) }));
    /* The cursor: its shape, look and own color (util/cursor-look.js).
       A line, the shape the first paint draws when told nothing, is
       left out, so choosing nothing still stores nothing. */
    Object.assign(rec, firstPaintCursor(getActive().preferences || {}, getActive().settings || {}));
    if (rec.c === "line") delete rec.c;
    const json = JSON.stringify(rec);
    if (json === (had || "{}") || (had == null && json === "{}")) return;
    localStorage.setItem(KEY, json);
  } catch {}
}
