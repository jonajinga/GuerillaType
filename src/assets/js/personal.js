/* The writers for social-lite (M9): tags, presets, favourites and
   ratings. The fixed lists and the readers are in
   engine/social.js, which is pure; this file is the one that saves.

   Every writer goes through updateActive(), like every other write of
   the profile, so sync hears about it, and each one stamps what it
   changed with the time, because these are all things a person can
   change on two devices while they are apart and the fold in
   sync/merge.js has to know which change came last:

     tagDefs       one stamp per tag ({ on, at })
     session.tags  one stamp per run (tagsAt)
     session.note  one stamp per run (noteAt); an emptied note keeps its stamp
     presets       one stamp per slot; a deleted slot keeps its stamp
     favorites     one stamp per favourite; un-favouriting leaves a
                   reset note ("fav:<id>") that travels like any reset
     ratings       one stamp per quote; clearing writes r: 0 with a stamp
     itemFavorites, itemRatings   the same two for a poem, an idiom or
                   a parable, each entry named "<kind>:<id>"; un-favouriting
                   leaves "fav:<kind>:<id>"

   Each returns what updateActive returns: the saved profile, or null
   when the browser refused the write (a full localStorage), so a
   caller can say "not saved" instead of pretending. */

import { getActive, updateActive, markReset } from "./profiles.js";
import {
  isTagId, enabledTags, tagDefsOf, cleanTags, TAGS_MAX_ENABLED, TAGS_PER_RUN,
  ownTagId, ownTagsOf, runTagsOf, OWN_TAGS_CAP,
  isPresetSlot, capturePreset, cleanPreset, practiceById,
  isQuoteId, favoritesOf, FAVORITES_CAP, isRating,
  isItemKey, itemKey, itemFavoritesOf,
} from "./engine/social.js";
import { cleanNote, noteOf } from "./engine/run-note.js";

const nowIso = () => new Date().toISOString();

/* ---- tags ---- */

/* Switch one tag on or off in Settings. Refuses (returns false) to
   switch a seventeenth on; the caller says why. */
export function setTagEnabled(id, on) {
  if (!isTagId(id)) return null;
  let refused = false;
  const saved = updateActive((p) => {
    if (on && !enabledTags(p).includes(id) && enabledTags(p).length >= TAGS_MAX_ENABLED) { refused = true; return p; }
    p.tagDefs = { ...tagDefsOf(p), [id]: { on: !!on, at: nowIso() } };
    return p;
  });
  return refused ? false : saved;
}

/* Put a run's tags. `tags` is the whole new set (the card toggles one
   and sends the lot), cleaned to known ids, at most eight. A run that
   is not in the profile (it aged out, or the write that filed it was
   refused) is left alone. */
export function setSessionTags(sessionId, tags) {
  if (typeof sessionId !== "string" || !sessionId) return null;
  const clean = cleanTags(tags).slice(0, TAGS_PER_RUN);
  let found = false;
  const saved = updateActive((p) => {
    const list = Array.isArray(p.sessions) ? p.sessions : [];
    const i = list.findIndex((s) => s && s.id === sessionId);
    if (i < 0) return p;
    found = true;
    // A new object, not an edit in place: the list may be shared with a
    // caller that read the profile before this write.
    list[i] = { ...list[i], tags: clean, tagsAt: nowIso() };
    return p;
  });
  return found ? saved : null;
}

/* Put a run's note, a few words of the person's own (engine/run-note.js).
   Blank takes it off. Answers as the others do; a run not in the profile is
   left alone, and so is one whose note is already this. */
export function setSessionNote(sessionId, text) {
  if (typeof sessionId !== "string" || !sessionId) return null;
  const note = cleanNote(text), run = (getActive().sessions || []).find((s) => s && s.id === sessionId);
  if (!run) return null;
  if (noteOf(run) === note) return getActive();
  return updateActive((p) => {
    p.sessions = (p.sessions || []).map((s) => (s && s.id === sessionId ? { ...s, note, noteAt: nowIso() } : s));
    return p;
  });
}

/* The tags chosen before a test (the owner, December 13, 2026): the
   whole new set, cleaned, at most eight. They are a preference, so
   profiles.js stamps the change and sync settles it as it settles any
   other preference: the device that changed it last. */
export function setRunTags(tags) {
  const clean = cleanTags(tags).slice(0, TAGS_PER_RUN);
  return updateActive((p) => {
    p.preferences = { ...(p.preferences || {}), runTags: clean };
    return p;
  });
}

/* Write a tag of your own. Returns { id } when it is kept (or was
   already), or { error } with a sentence that says why not. `on` also
   puts it on the runs to come. */
export function addOwnTag(words, on = true) {
  const id = ownTagId(words);
  if (!id) return { error: "A tag is 1 to 16 letters, numbers, or spaces." };
  const p0 = getActive();
  const own = ownTagsOf(p0);
  const had = own.find((t) => t.toLowerCase() === id.toLowerCase());
  if (!had && own.length >= OWN_TAGS_CAP) return { error: `You can keep up to ${OWN_TAGS_CAP} tags of your own. Remove one first.` };
  const use = had || id;
  const run = runTagsOf(p0);
  if (on && !run.includes(use) && run.length >= TAGS_PER_RUN) return { error: `A run can carry up to ${TAGS_PER_RUN} tags. Turn one off first.` };
  const saved = updateActive((p) => {
    const prefs = { ...(p.preferences || {}) };
    if (!had) prefs.ownTags = [...ownTagsOf(p), use];
    if (on && !runTagsOf(p).includes(use)) prefs.runTags = cleanTags([...runTagsOf(p), use]);
    p.preferences = prefs;
    return p;
  });
  return saved ? { id: use } : { error: "Not saved: this browser has no room left for it." };
}

/* Remove a tag of your own from the list, and from the runs to come.
   Runs already tagged with it keep it. */
export function removeOwnTag(id) {
  return updateActive((p) => {
    const prefs = { ...(p.preferences || {}) };
    prefs.ownTags = ownTagsOf(p).filter((t) => t !== id);
    prefs.runTags = runTagsOf(p).filter((t) => t !== id);
    p.preferences = prefs;
    return p;
  });
}

/* ---- presets ---- */

/* Save the settings as they are now into a slot (A..H), for a practice
   from the fixed list. `auto` names it for that practice instead of by
   its letter. */
export function savePreset(slot, practice, auto) {
  if (!isPresetSlot(slot) || !practiceById(practice)) return null;
  return updateActive((p) => {
    const rec = capturePreset(p, practice, auto, nowIso());
    p.presets = { ...presetMap(p), [slot]: rec };
    return p;
  });
}

/* Delete a slot. The slot keeps a stamp, { at, deleted: true }, rather
   than disappearing: without it, the next fold would bring the preset
   straight back from any device that still has it. */
export function deletePreset(slot) {
  if (!isPresetSlot(slot)) return null;
  return updateActive((p) => {
    p.presets = { ...presetMap(p), [slot]: { at: nowIso(), deleted: true } };
    return p;
  });
}

/* Apply a preset: copy its values over the current settings. Goes
   through updateActive like the Settings controls do, so each value
   changed is stamped by profiles.js stampChanges and syncs as an
   ordinary change of that setting. */
export function applyPreset(slot) {
  return updateActive((p) => {
    const rec = cleanPreset(presetMap(p)[slot]);
    if (!rec || rec.deleted) return p;
    p.settings = { ...(p.settings || {}), ...rec.settings };
    p.preferences = { ...(p.preferences || {}), ...rec.preferences };
    return p;
  });
}

function presetMap(p) {
  const raw = p && p.presets;
  return raw && typeof raw === "object" && !Array.isArray(raw) ? { ...raw } : {};
}

/* ---- favourites ---- */

/* Favourite or un-favourite a quote. Returns the saved profile, or null.
   Un-favouriting records a reset note against "fav:<id>" in the same
   write, which is what keeps the quote un-favourited on a device that
   still has the old favourite (sync/merge.js drops a favourite made
   before a note that covers it). */
export function setFavorite(id, on) {
  if (!isQuoteId(id)) return null;
  return updateActive((p) => {
    const list = favoritesOf(p).filter((f) => f.id !== id);
    if (on) {
      list.unshift({ id, at: nowIso() });
      p.favorites = list.slice(0, FAVORITES_CAP);
      return p;
    }
    p.favorites = list;
    return markReset(p, "fav:" + id);
  });
}

/* Rate a quote 1..5, or 0 to clear the rating. */
export function setRating(id, r) {
  if (!isQuoteId(id) || !isRating(r)) return null;
  return updateActive((p) => {
    const cur = p.ratings && typeof p.ratings === "object" && !Array.isArray(p.ratings) ? p.ratings : {};
    p.ratings = { ...cur, [id]: { r, at: nowIso() } };
    return p;
  });
}

/* ---- a poem's, an idiom's or a parable's favourite and rating ----
   The same rules as a quote's, under keys of their own
   (engine/social.js, itemFavoritesOf). */
export function setItemFavorite(kind, id, on) {
  const key = itemKey(kind, id);
  if (!isItemKey(key)) return null;
  return updateActive((p) => {
    const list = itemFavoritesOf(p).filter((f) => f.id !== key);
    if (on) {
      list.unshift({ id: key, at: nowIso() });
      p.itemFavorites = list.slice(0, FAVORITES_CAP);
      return p;
    }
    if (list.length) p.itemFavorites = list; else delete p.itemFavorites;
    return markReset(p, "fav:" + key);
  });
}

/* Rate a poem, an idiom, or a parable 1..5, or 0 to clear the rating. */
export function setItemRating(kind, id, r) {
  const key = itemKey(kind, id);
  if (!isItemKey(key) || !isRating(r)) return null;
  return updateActive((p) => {
    const cur = p.itemRatings && typeof p.itemRatings === "object" && !Array.isArray(p.itemRatings) ? p.itemRatings : {};
    p.itemRatings = { ...cur, [key]: { r, at: nowIso() } };
    return p;
  });
}
