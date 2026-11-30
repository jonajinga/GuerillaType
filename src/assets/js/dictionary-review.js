/* The dictionary's schedule of missed words, kept in the profile
   (release 249; the owner, November 30, 2026: "sync all three").

   engine/dictionary.js keeps the schedule's rules and reads and writes
   it through a store with getItem and setItem, as it did localStorage.
   This is that store, backed by the open profile's `dictionaryReview`:

     { <word id>: { step, due, len, at } }   a word on the schedule
     { <word id>: { at, done: true } }       a word learned, kept so
                                             another device cannot
                                             bring it back

   `at` is when the word was last reviewed, so sync (sync/merge.js)
   keeps, per word, the later review, and every word either device has.

   A copy of the schedule stays in localStorage under the old key, for
   the practice page's early script (partials/practice/early-data.njk),
   which picks a due word before anything else loads. It is written each
   time the schedule is read or changed here.

   The first time this runs on a device, the schedule that device kept
   on its own before release 249 is moved into the open profile, merged
   word by word with what the profile already has: each word's last
   review is worked out from when it is due and its step. */

import { getActive, updateActive } from "./profiles.js";
import { REVIEW_KEY, REVIEW_DAYS } from "./engine/dictionary.js";
import { nowIso } from "./util/clock.js";

export const MOVED_KEY = "tt:dictionary-review-moved";
const DAY_MS = 86400000;
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const later = (x, y) => (!x ? y : !y ? x : String(y.at) > String(x.at) ? y : x);

/* The words on the schedule, as engine/dictionary.js reads them. */
export function liveOf(map) {
  const out = {};
  for (const [id, v] of Object.entries(obj(map))) {
    if (!v || v.done || !Number.isFinite(Number(v.due))) continue;
    out[id] = { step: Number(v.step) || 0, due: Number(v.due), len: v.len };
  }
  return out;
}

function mirror(live) {
  try { localStorage.setItem(REVIEW_KEY, JSON.stringify(live)); } catch { /* private window: the early script picks at random */ }
}

/* A schedule from before release 249, as profile records. */
export function recordsFromOld(old) {
  const out = {};
  for (const [id, v] of Object.entries(obj(old))) {
    const due = Number(v && v.due), step = Number(v && v.step) || 0;
    if (!Number.isFinite(due) || typeof (v && v.len) !== "string") continue;
    const at = new Date(due - (REVIEW_DAYS[step] || REVIEW_DAYS[0]) * DAY_MS).toISOString();
    out[id] = { step, due, len: v.len, at };
  }
  return out;
}

export function moveOnce() {
  try { if (localStorage.getItem(MOVED_KEY)) return; } catch { return; }
  let old = {};
  try { old = JSON.parse(localStorage.getItem(REVIEW_KEY) || "{}"); } catch { old = {}; }
  const recs = recordsFromOld(old);
  if (Object.keys(recs).length) {
    const saved = updateActive((p) => {
      const m = { ...obj(p.dictionaryReview) };
      for (const [id, r] of Object.entries(recs)) m[id] = later(m[id], r);
      p.dictionaryReview = m;
      return p;
    });
    if (!saved) return;   // tried again on the next page
  }
  try { localStorage.setItem(MOVED_KEY, "1"); } catch {}
}

/* The store engine/dictionary.js reads and writes. */
export function reviewStore() {
  moveOnce();
  return {
    getItem(key) {
      if (key !== REVIEW_KEY) return null;
      const live = liveOf((getActive() || {}).dictionaryReview);
      mirror(live);
      return JSON.stringify(live);
    },
    setItem(key, json) {
      if (key !== REVIEW_KEY) return;
      let next = {};
      try { next = obj(JSON.parse(json)); } catch { return; }
      const at = nowIso();
      updateActive((p) => {
        const cur = obj(p.dictionaryReview);
        const was = liveOf(cur);
        const out = { ...cur };
        for (const [id, v] of Object.entries(next)) if (JSON.stringify(was[id]) !== JSON.stringify(v)) out[id] = { ...v, at };
        for (const id of Object.keys(was)) if (!(id in next)) out[id] = { at, done: true };
        p.dictionaryReview = out;
        return p;
      });
      mirror(next);
    },
  };
}
