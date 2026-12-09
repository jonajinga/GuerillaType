/* Where things stand in your quarters, on your public page (plans/world.md, phase 2, part 6): the layout of
   preferences.quarters.layout (world/layout.js) as the public summary carries it, ids and small whole numbers only.

     layout: { v: 1, step, things: [ { id, room, at: [i, j], r }      on the floor
                                    | { id, room, wall, k, z10 }     on a wall, z10 its height in tenths
                                    | { id, desk: [i, j] } ] }       on the desk

   The same function cleans it in the browser (engine/quarters-public.js) and in the account service
   (workers/api/src/profile/routes.ts, cleanQuarters), so neither keeps anything else. What a thing is and whether the
   person owns it are the page's to judge when it reads the layout (world/layout.js readLayout). Pure, with no imports.
   Written fresh for the site. */

export const LAYOUT_PUBLIC_V = 1;
const MAX_THINGS = 128;
const ID = /^[a-z0-9-]{1,40}$/, ROOM = /^[a-z]{1,12}$/, SIDES = ["N", "E", "S", "W"];
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

/* one entry, or null. A wall entry may come with z (the layout's own) or z10 (the summary's). */
function entryOf(e) {
  if (!e || typeof e !== "object" || Array.isArray(e) || typeof e.id !== "string" || !ID.test(e.id)) return null;
  if (Array.isArray(e.desk)) return e.desk.length === 2 && whole(e.desk[0], 0, 9) && whole(e.desk[1], 0, 9) ? { id: e.id, desk: [e.desk[0], e.desk[1]] } : null;
  if (typeof e.room !== "string" || !ROOM.test(e.room)) return null;
  if (e.wall != null) {
    const z10 = e.z10 != null ? e.z10 : typeof e.z === "number" ? Math.round(e.z * 10) : NaN;
    return SIDES.includes(e.wall) && whole(e.k, 0, 63) && whole(z10, 0, 40) ? { id: e.id, room: e.room, wall: e.wall, k: e.k, z10 } : null;
  }
  return Array.isArray(e.at) && e.at.length === 2 && whole(e.at[0], 0, 63) && whole(e.at[1], 0, 63) && whole(e.r ?? 0, 0, 3)
    ? { id: e.id, room: e.room, at: [e.at[0], e.at[1]], r: e.r ?? 0 } : null;
}

/* The public layout of a layout (or of a public layout already made), or undefined when there is none worth sending. */
export function publicLayout(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw) || raw.v !== LAYOUT_PUBLIC_V || !whole(raw.step, 1, 5) || !Array.isArray(raw.things)) return undefined;
  const seen = new Set(), things = [];
  for (const r of raw.things.slice(0, MAX_THINGS * 2)) {
    const e = entryOf(r);
    if (!e || seen.has(e.id)) continue;
    seen.add(e.id);
    things.push(e);
    if (things.length >= MAX_THINGS) break;
  }
  return things.length ? { v: LAYOUT_PUBLIC_V, step: raw.step, things } : undefined;
}

/* The public layout as world/layout.js reads it: z10 back to z. */
export const layoutOfPublic = (pub) => (pub && Array.isArray(pub.things)
  ? { v: pub.v, step: pub.step, things: pub.things.map(({ z10, ...e }) => (z10 != null ? { ...e, z: z10 / 10 } : e)) } : null);
