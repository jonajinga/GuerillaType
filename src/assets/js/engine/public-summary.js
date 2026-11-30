/* What a public profile publishes, built from one profile (M4).

   The server never reads sync blobs. So a public profile page cannot be
   worked out on the server from what this browser uploads for sync; it
   is published on purpose, by this browser, as this small object, while
   "Show a public profile" is on, as it starts (the Account card;
   sync/publish.js sends it).

   This file decides what is in it, and it is the list the design gives
   and nothing more:

     { skill: { level, xp, layout, input, script? }, streakDays,
       bests: { "time:60": { wpm, acc }, "words:50": ... },
       achievements: <a count>,
       activity: { "YYYY-MM-DD": <sessions that day> } }

   No free text of any kind. Not the profile's name, not a list or text
   name, not a word typed: every value is a number, a layout id from the
   site's fixed list, or "keyboard" or "touch", and every key is a date
   or a "mode:length" pair. The old XP and level (a count of practice,
   removed in schema 8) are not sent. The Worker validates the same shape
   again (workers/api/src/profile/routes.ts, cleanSummary), drops what it
   does not know and clamps what it does, so this file is the first of
   two fences, not the only one. The settings page says the same list
   in words, and the two must move together.

   Pure: a profile and a clock in, an object out. scripts/check-xp.mjs
   and scripts/check-public-profile.mjs both read it. */

import { mainTrack, parseTrackId } from "./skill-summary.js";
import { localDayIso } from "../util/format.js";
import { parseTestKey } from "./test-rules.js";
import { isOutsideLibrarySlug } from "./book-structure.js";
import { speedByLength } from "./endurance-analysis.js";
import { defaultPicture } from "../util/default-picture.js";

/* What a public page shows (release 23, plans/stats-and-profiles.md,
   section 3): the person chooses each part in Settings, under Account.
   Every part starts on (the owner, 23 November 2026: every feature
   starts on, including what shows a person to others), and a part the
   person turned off stays off. A part that is off is not sent at all:
   the summary carries only what the page shows. Release 36 added two:
   the speed-duration curve (the best speed held for each of the six
   lengths, from Stats, Endurance) and the places on the leaderboards,
   which the account service works out itself, so the switch is all
   this browser sends. Unset means on: showOf reads a part the profile
   does not hold as SHOW_DEFAULT says. */
export const SHOW_PARTS = ["records", "activity", "library", "achievements", "favorites", "curve", "ranks", "quarters"];
export const SHOW_DEFAULT = Object.freeze({ records: true, activity: true, library: true, achievements: true, favorites: true, curve: true, ranks: true, quarters: true });
export const MAX_LIBRARY = 24;
export const MAX_PINNED = 3;
export const MAX_FAV_MODS = 3;
export function showOf(prefs) {
  const v = (prefs && prefs.publicShow && typeof prefs.publicShow === "object") ? prefs.publicShow : {};
  return Object.fromEntries(SHOW_PARTS.map((k) => [k, typeof v[k] === "boolean" ? v[k] : SHOW_DEFAULT[k]]));
}

/* How many bests the Worker keeps (MAX_BESTS there), and which come
   first when a profile has more: the standard lengths, in the order a
   reader looks for them, then anything else in key order. */
export const MAX_BESTS = 16;
const PREFERRED = ["time:15", "time:30", "time:60", "time:120", "words:10", "words:25", "words:50", "words:100"];
const BEST_KEY = /^(time|words):\d{1,4}$/;

/* The server keeps the last 365 days; this sends the last 365 local
   days, today included. */
export const ACTIVITY_DAYS = 365;

const int = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n > 0 ? n : 0; };
const two = (v) => { const n = Number(v); return Number.isFinite(n) ? Math.round(n * 100) / 100 : null; };

/* The streak as of `now`, not as of the last run. lifetime.streakDays is
   only rewritten when a run is recorded, so somebody who stopped a week
   ago still carries the streak they had then; published as it stands it
   would be a number that is no longer true. A streak is alive if the
   last active day is today or yesterday (the recorder's own rule for
   "extends"), and 0 otherwise.

   From the day buckets when the profile has them (release 242): the
   days in a row up to the last day with a run, as sync works it out
   (sync/merge.js, recomputeStreak). A last day later than today is a
   run typed in a time zone ahead of this one, before flying west, and
   counts as today, so the streak neither drops to 0 nor restarts. */
const dayMs = (k) => Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
export function currentStreak(profile, now = new Date()) {
  const lt = (profile && profile.lifetime) || {};
  const today = localDayIso(now);
  const yesterday = localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const daily = (profile && profile.daily) || {};
  const days = Object.keys(daily).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && daily[k] && Number(daily[k].sessions) > 0).sort();
  /* The recorder's count, while its last day is today, yesterday or
     later. */
  const kept = lt.lastDay && (lt.lastDay >= yesterday) ? int(lt.streakDays) : 0;
  if (!days.length) return kept;
  const last = days[days.length - 1];
  if (last < yesterday) return kept;
  let run = 1;
  for (let i = days.length - 1; i > 0 && dayMs(days[i]) - dayMs(days[i - 1]) === 86400000; i--) run++;
  /* The longer of the two: a profile whose buckets began after its
     streak did keeps the recorder's count, and one whose count the
     recorder reset after a flight west keeps the days'. */
  return Math.max(run, kept);
}

/* The shape of a picture id (lib/og/picture.js; the Worker's
   profile/routes.ts holds the same): "m:<cut>:<face>:<bandana>", with a
   fifth field for a character other than the gorilla, or
   "bg:<background or cover id>". scripts/check-pictures.mjs keeps the
   three alike. */
/* The picture a summary carries: the one chosen, or the default. */
function publicPicture(p, prefs) {
  const pic = typeof prefs.picture === "string" ? prefs.picture : p && p.id ? defaultPicture(p.id) : "";
  return PICTURE_RE.test(pic) ? pic : "";
}
export const PICTURE_RE = /^(?:m:[a-z]{2,12}:[a-z]{2,16}:[a-z0-9-]{2,24}(?::[a-z0-9-]{2,24})?|bg:[A-Za-z0-9_-]{1,80}(?::[A-Za-z0-9_-]{1,80})?)$/;

export function buildSummary(profile, now = new Date()) {
  const p = profile && typeof profile === "object" ? profile : {};

  /* Bests: only timed and word-count tests, the two whose "best" means
     the same thing on everybody's profile. Quote bests are about a
     text, and a text is not something this object ever names. They come
     from profile.testBests, which keeps a best per setup (word list,
     extras, rules, layout; engine/test-rules.js): each "mode:length"
     here is the fastest of them, leaving out assisted runs, whose
     assists make a test easier, so a best published here was typed
     under standard rules or harder ones. Only counted tests set a best
     there, and never a flagged run (session-recorder.js). The old mode
     bests are not read: schema 7 removed them. */
  const bests = {};
  const mb = {};
  const tb = p.testBests && typeof p.testBests === "object" ? p.testBests : {};
  for (const [key, rec] of Object.entries(tb)) {
    const setup = parseTestKey(key);
    if (!setup || (setup.mode !== "time" && setup.mode !== "words") || setup.rule === "assisted") continue;
    if (!rec || typeof rec !== "object" || !Number.isFinite(Number(rec.wpm))) continue;
    const k = `${setup.mode}:${setup.length}`;
    const cur = mb[k];
    if (!cur || Number(rec.wpm) > Number(cur.wpm) || (Number(rec.wpm) === Number(cur.wpm) && String(rec.at || "") < String(cur.at || ""))) mb[k] = rec;
  }
  const keys = Object.keys(mb).filter((k) => BEST_KEY.test(k));
  keys.sort((a, b) => {
    const ia = PREFERRED.indexOf(a), ib = PREFERRED.indexOf(b);
    if (ia !== ib) return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib);
    return a < b ? -1 : a > b ? 1 : 0;
  });
  for (const k of keys) {
    if (Object.keys(bests).length >= MAX_BESTS) break;
    const wpm = two(mb[k].wpm), acc = two(mb[k].acc);
    if (wpm == null || acc == null) continue;
    bests[k] = { wpm, acc };
  }

  /* Activity: the number of sessions on each of the last 365 local
     days, and only days that had any. Time typed and characters stay
     home; how often somebody practises is the thing the calendar on the
     public page draws, and it needs nothing more. */
  const activity = {};
  const daily = p.daily && typeof p.daily === "object" ? p.daily : {};
  const from = localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (ACTIVITY_DAYS - 1)));
  const today = localDayIso(now);
  for (const day of Object.keys(daily).sort()) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day < from || day > today) continue;
    const n = int(daily[day] && daily[day].sessions);
    if (n) activity[day] = n;
  }

  /* The level, its XP, and the layout and kind of input it is on, from
     the track used most lately (engine/skill.js): "Level 13 on QWERTY".
     Left out until a track has a level. A layout is an id from the
     site's fixed list, never words; the Worker checks it against the
     same list. */
  const out = {};
  const tid = mainTrack(p, now.getTime());
  const cur = tid && p.skill.tracks[tid].cur;
  if (cur && cur.l >= 1) {
    const t = parseTrackId(tid);
    out.skill = { level: int(cur.l), xp: int(cur.x), layout: t.layout, input: t.input };
    /* The alphabet, only when it is not the Latin one: a level in
       Cyrillic is "Level 4 on QWERTY (US) in Cyrillic". */
    if (t.script !== "latn") out.skill.script = t.script;
  }
  const prefs = p.preferences || {};
  const show = showOf(prefs);
  const ach = Array.isArray(p.achievements) ? [...new Set(p.achievements.filter((a) => typeof a === "string" && /^[a-z0-9-]{1,60}$/.test(a)))].sort() : [];
  const extra = {};
  /* The library: the books of the library typed in, most recent first,
     each as its slug, how many paragraphs are typed, and whether it was
     read to its end. The page names them from the library's own list. */
  if (show.library) {
    const bp = p.bookProgress && typeof p.bookProgress === "object" ? p.bookProgress : {};
    const lastAt = (b) => Object.values((b && b.typed) || {}).reduce((m, t) => Math.max(m, typeof t === "number" ? t : Date.parse(t && t.at) || 0), 0);
    /* Read to its end in the reader (engine/reading.js, "book:<slug>"). */
    const read = new Set(Object.entries(p.reading && typeof p.reading === "object" ? p.reading : {}).filter(([k, r]) => k.startsWith("book:") && r && typeof r.done === "string" && r.done).map(([k]) => k.slice(5)));
    extra.library = Object.keys(bp)
      .filter((slug) => /^[a-z0-9-]{1,80}$/.test(slug) && !isOutsideLibrarySlug(slug) && bp[slug] && bp[slug].typed && Object.keys(bp[slug].typed).length)
      .sort((a, b) => lastAt(bp[b]) - lastAt(bp[a]))
      .slice(0, MAX_LIBRARY)
      .map((slug) => ({ s: slug, n: Object.keys(bp[slug].typed).length, ...(read.has(slug) ? { r: true } : {}) }));
  }
  if (show.achievements) {
    extra.ach = ach;
    extra.pinned = (Array.isArray(prefs.publicPinned) ? prefs.publicPinned : []).filter((id) => ach.includes(id)).slice(0, MAX_PINNED);
  }
  /* Favorites: ids from the site's own lists, never words. */
  if (show.favorites) {
    const f = prefs.publicFav && typeof prefs.publicFav === "object" ? prefs.publicFav : {};
    const fav = {};
    if (typeof f.book === "string" && /^[a-z0-9-]{1,80}$/.test(f.book)) fav.book = f.book;
    if (typeof f.layout === "string" && /^[a-z0-9-]{1,40}$/.test(f.layout)) fav.layout = f.layout;
    if (typeof f.lang === "string" && /^[a-z]{2,3}$/.test(f.lang)) fav.lang = f.lang;
    if (Array.isArray(f.mods)) fav.mods = f.mods.filter((m) => typeof m === "string" && /^[A-Za-z0-9]{1,24}$/.test(m)).slice(0, MAX_FAV_MODS);
    extra.fav = fav;
  }
  /* The speed-duration curve (release 36): each length in minutes with
     a best, as a number; lengths with none are left out. */
  if (show.curve) {
    const curve = {};
    for (const pt of speedByLength(Array.isArray(p.sessions) ? p.sessions : [])) {
      const v = Number(pt.wpm);
      if (pt.wpm != null && Number.isFinite(v) && v > 0) curve[String(pt.minutes)] = Math.round(v * 10) / 10;
    }
    extra.curve = curve;
  }
  /* Your quarters (release 196 on, plans/quarters.md, Q2b): the part
     itself is engine/quarters-public.js's, added by sync/publish.js,
     so that this file, which every page loads for the streak, never
     loads the quarters' and the Depot's catalogs. */
  return {
    ...out,
    streakDays: currentStreak(p, now),
    bests: show.records ? bests : {},
    achievements: ach.length,
    activity: show.activity ? activity : {},
    show,
    ...extra,
    /* Your picture (release 38, A10): an id from the site's own drawings
       and pictures, never an upload, so it shows only while this profile
       is public. None is left out, and the person shows as the letter. A
       profile that never chose carries the default one (23 November
       2026, util/default-picture.js), as it shows here. */
    ...(publicPicture(p, prefs) ? { pic: publicPicture(p, prefs) } : {}),
  };
}
