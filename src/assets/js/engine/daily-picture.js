/* A new picture behind the page each day (plans/background-pictures.md;
 * the owner, December 23, 2026: "On, unless one is chosen").
 *
 * Who gets one. preferences.dailyPicture says, once a person has used the
 * switch: true or false. Until then it is on for a profile that has never
 * chosen a picture, None or a random picture after each run, and off for
 * every other. preferences.background has no value until something is
 * chosen, and "" once None is, so the two are told apart.
 *
 * Which one. The build writes the coming days' pictures into
 * /data/picture-days.json (src/_data/pictureDays.js), about 4 KB, so a
 * page never reads the whole list to show one. They are the same for
 * everyone. A person who has asked for one kind, or for light or dark
 * ones, gets the day's choice from those (pickOfDay over the catalog).
 *
 * The choice for a day is the picture whose name and day hash highest, so
 * adding pictures to the list changes few days.
 *
 * Runs in the browser and in Node: no window or document at the top level. */

/* A library picture as preferences.background holds it: "pic:<id>-<v>".
   The version is part of the name, so its files are found with no list. */
export const LIBRARY_PREFIX = "pic:";
export const isLibraryBackground = (id) => typeof id === "string" && /^pic:[a-z][a-z0-9-]{0,70}-[0-9]+$/.test(id);
export const libraryKey = (id) => (isLibraryBackground(id) ? id.slice(LIBRARY_PREFIX.length) : "");
export const LIBRARY_DIR = "/assets/img/pictures/";
/* The museum pictures' folder. backdrop.js puts the data host before either. */
export const MUSEUM_DIR = "/assets/img/backgrounds/";

export function dailyOn(prefs) {
  const p = prefs || {};
  if (p.dailyPicture === true || p.dailyPicture === false) return p.dailyPicture;
  return p.background == null && (p.randomBackground == null || p.randomBackground === "off");
}

/* The day by the device's own clock, as a whole number. */
export const dayOf = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);

function hash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return h >>> 0;
}
/* One name from `names` for the day, none of those in `skip`; "" for an
   empty list. */
export function pickOfDay(names, day, skip) {
  let best = "", top = -1;
  for (const n of names) {
    if (skip && skip.has(n)) continue;
    const h = hash(`${day}/${n}`);
    if (h > top || (h === top && n < best)) { top = h; best = n; }
  }
  return best;
}
/* The pictures of `count` days from `from`, none shown twice within
   `apart` days (or half the list, when it is short). Always counted from
   the first day, so every build agrees about a day. A picture in `rare`
   (the early photographs) comes at most one day in any five. */
export const RARE_KIND = "photographs", RARE_DAYS = 5;
export const FIRST_DAY = Math.round(Date.UTC(2026, 11, 1) / 864e5);
export function dayPlan(names, from, count, apart = 120, rare = new Set()) {
  const gap = Math.min(apart, Math.floor(names.length / 2)), all = [];
  for (let d = FIRST_DAY; d < from + count; d++) {
    const skip = new Set(gap ? all.slice(-gap) : []);
    if (all.slice(1 - RARE_DAYS).some((n) => rare.has(n))) for (const n of rare) skip.add(n);
    all.push(pickOfDay(names, d, skip));
  }
  return all.slice(Math.max(0, from - FIRST_DAY));
}
/* The picture a plan names for a day. A day the plan does not reach (a
   site not built for months, a clock set wrong) takes one from it in turn. */
export function fromPlan(plan, day) {
  const n = plan && Array.isArray(plan.days) ? plan.days.length : 0;
  return n ? plan.days[(((day - plan.from) % n) + n) % n] : "";
}
