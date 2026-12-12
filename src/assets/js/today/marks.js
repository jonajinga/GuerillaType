/* The marks of the day's set (plans/todays-picks.md, "Marks, and where
   they are kept"; T3). A pick is marked when its run is finished and
   saved. The marks are kept in the profile on the device, as runs are:

     profile.todayPicks = { "2026-12-12.short": { wpm, at }, ... }

   one entry for a pick of a day, by the day and the slot, holding the
   speed of its fastest run (in wpm, shown in the person's unit) and
   when. They travel only as the rest of the profile does: where an
   account keeps the profile the same on other devices, the faster run
   of a pick is kept (sync/merge.js, as for the other bests). Marks of
   the last KEEP_DAYS days are kept, enough for the week and a month's
   view.

   A run knows it is a pick by its address: the Today page adds
   pick=<day>.<slot> to each row's link (pickParam), and the practice
   page marks that pick when the run is typed to its end and saved.

   No DOM here, and no profile storage: the callers hand the profile in. */

import { SLOTS, SET_SIZE, parseDay, dayNumber } from "./set.js";

export const KEEP_DAYS = 35;
const SLOT_IDS = SLOTS.map((s) => s.id);

export const pickKey = (day, slot) => `${day}.${slot}`;
/* "2026-12-12.short", for a row's address. */
export const pickParam = (day, slot) => `pick=${pickKey(day, slot)}`;
/* A row's address with its pick named in it. */
export const withPick = (href, day, slot) => `${href}${String(href).includes("?") ? "&" : "?"}${pickParam(day, slot)}`;

/* { day, slot } from "2026-12-12.short", or null where it names no real
   day or no slot of the set. */
export function parsePick(text) {
  const m = /^(\d{4}-\d{2}-\d{2})\.([a-z]+)$/.exec(String(text || ""));
  return m && parseDay(m[1]) && SLOT_IDS.includes(m[2]) ? { day: m[1], slot: m[2] } : null;
}

const all = (profile) => (profile && profile.todayPicks && typeof profile.todayPicks === "object" ? profile.todayPicks : {});

/* The marks of one day: { slot: { wpm, at } }, only real slots. */
export function marksOf(profile, day) {
  const out = {};
  for (const slot of SLOT_IDS) {
    const m = all(profile)[pickKey(day, slot)];
    if (m && typeof m === "object" && Number(m.wpm) >= 0) out[slot] = m;
  }
  return out;
}
/* How many picks of a day are typed. */
export const countOf = (profile, day) => Object.keys(marksOf(profile, day)).length;
/* "2/6", as the site writes a count of a set. */
export const countText = (n) => `${n}/${SET_SIZE}`;
/* The same for a screen reader: "2 of 6 typed". */
export const countSpoken = (n) => `${n} of ${SET_SIZE} typed`;
/* The first slot of the set not yet typed, in the page's order, or null
   when every one is. */
export const nextSlot = (marks) => SLOT_IDS.find((s) => !marks[s]) || null;

/* Mark a pick on a profile (in place): the faster run of the two is
   kept, and marks older than KEEP_DAYS before `today` are dropped.
   Returns true where the mark is new. */
export function markPick(profile, day, slot, wpm, today = day, at = new Date().toISOString()) {
  if (!profile || !parseDay(day) || !SLOT_IDS.includes(slot)) return false;
  const marks = { ...all(profile) };
  const key = pickKey(day, slot), had = marks[key];
  const speed = Math.max(0, Number(wpm) || 0);
  if (!had || !(Number(had.wpm) >= speed)) marks[key] = { wpm: speed, at };
  const oldest = dayNumber(today) - KEEP_DAYS;
  for (const k of Object.keys(marks)) {
    const p = parsePick(k);
    if (!p || dayNumber(p.day) < oldest) delete marks[k];
  }
  profile.todayPicks = marks;
  return !had;
}
