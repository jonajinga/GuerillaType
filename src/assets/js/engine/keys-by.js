/* Weak keys and slow pairs for one layout and one kind of input (release
   483; the owner, December 13, 2026).

   The typing model (`perKey`, `perBigram`; engine/adaptive.js) is one
   table for the whole profile: presses on a phone and on a keyboard, on
   QWERTY and on Dvorak, all land in it. So a key that is weak only on the
   phone was named to a person at their keyboard.

   The profile already keeps a table for each layout and each kind of
   input: the skill track (engine/skill.js; `skill.tracks`), fed by every
   run and kept on every device with the profile. This file reads one track
   as the two maps the rankers take (engine/weak-keys.js,
   stats/slow-pairs.js), so the Coach and its drills rank the keys of the
   keyboard in front of the person, by the one ranking the site has.

   Nothing new is stored. A track holds, for a key or a pair,
   [n, err, expErr, ms, expMs, at]: presses and misses as they were, and
   time as a ratio to the pace of the runs it came from. The time of a
   press here is that ratio at the track's pace now.

   Pure: plain objects in and out, no storage, no page, no clock. */

import { pace, keyEstimate, trackId, PARAMS } from "./skill.js";

/* A track speaks for itself once it is no longer provisional (the level
   system's own line: 800 presses). Under that, the whole profile's table
   is read, as before. */
export const SCOPE_MIN = PARAMS.PROVISIONAL_KEYS;

const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const six = (e) => Array.isArray(e) && e.length === 6 && e.every((v) => Number.isFinite(v));

/* One entry as the rankers read it: { n, errors, sumMs }. `at` is the
   time of a press on this key at the pace the ratio is read against. */
function entry(e, atMs) {
  const n = e[0];
  const ratio = e[4] > 0 && e[3] > 0 ? e[3] / e[4] : 0;
  const ms = ratio > 0 && atMs > 0 ? atMs * ratio : 0;
  return { n, errors: Math.max(0, Math.min(n, e[1])), sumMs: ms * n };
}

/* The track's id for a layout, a kind of input and a script. */
export const scopeId = (layout, touch, script) => trackId(layout, touch ? "touch" : "keyboard", script || "latn");

/* { perKey, perBigram, id, presses } for one layout and input, or null
   when the profile keeps no track for it or the track is still
   provisional. */
export function scopedMaps(profile, { layout, touch = false, script = "latn" } = {}) {
  const tracks = isObj(profile) && isObj(profile.skill) && isObj(profile.skill.tracks) ? profile.skill.tracks : null;
  if (!tracks) return null;
  const id = scopeId(layout, touch, script);
  const t = Object.hasOwn(tracks, id) ? tracks[id] : null;
  if (!isObj(t) || !isObj(t.keys) || !Array.isArray(t.pace)) return null;
  const pc = pace(t);
  if (!(pc.n >= SCOPE_MIN)) return null;
  const perKey = {};
  for (const ch of Object.keys(t.keys)) {
    const e = t.keys[ch];
    if (!six(e) || !(e[0] > 0) || Array.from(ch).length !== 1) continue;
    perKey[ch] = entry(e, pc.ms);
  }
  const perBigram = {};
  const cache = {};
  const bg = isObj(t.bg) ? t.bg : {};
  for (const ab of Object.keys(bg)) {
    const e = bg[ab];
    if (!six(e) || !(e[0] > 0) || Array.from(ab).length !== 2) continue;
    /* A pair's time is kept against its second key's. */
    const b = ab.slice(-1);
    const kb = cache[b] || (cache[b] = keyEstimate(t, b, PARAMS, pc));
    perBigram[ab] = entry(e, kb.ms);
  }
  return { perKey, perBigram, id, presses: pc.n };
}

/* The two maps to rank from: the track's when it can speak, else the
   profile's own. `scoped` says which. */
export function keyMaps(profile, scope) {
  const s = scopedMaps(profile, scope);
  if (s) return { perKey: s.perKey, perBigram: s.perBigram, scoped: true, id: s.id };
  const p = isObj(profile) ? profile : {};
  return { perKey: isObj(p.perKey) ? p.perKey : {}, perBigram: isObj(p.perBigram) ? p.perBigram : {}, scoped: false, id: null };
}
