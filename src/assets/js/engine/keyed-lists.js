/* Lists that are settled item by item (release 245).

   Your collections, saved outfits (kits), saved themes and the history
   page's saved filters are each a list in the profile. They used to be
   settled as one value, the whole list going to the device that changed
   it last, so a collection made on a laptop while the phone changed
   another was lost when the two met. Now each item carries the time it
   was last changed, and an item taken out leaves a record of that, as a
   preset's slot or a pin does (sync/merge.js, lwwById):

     profile.listStamps = { <path>: { <key>: { at, gone? } } }

   `path` names the list ("collections", "preferences.kits", ...) and
   `key` the item within it (a collection's or theme's id, a kit's or a
   filter's name). profiles.js stampChanges writes the stamps whenever a
   list changes; sync/merge.js folds the lists with mergeKeyedList.

   While no copy of a list has stamps (every copy from before release
   245, until the list is next changed), the old whole-list rule stands.
   Once one has, a copy without stamps (a device on an older build, or
   one whose list has not changed since) counts each item as changed at
   the time its whole list was (collectionsAt, or the preference's
   stamp), and removes nothing: an item missing from its list may only
   be one it never saw, and dropping it would be the loss this file
   exists to prevent.

   Pure: no DOM, no storage. */

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);
const str = (v) => (typeof v === "string" ? v : "");

/* The lists, where each lives, and what tells two of their items apart. */
export const KEYED_LISTS = Object.freeze({
  collections: { get: (p) => p.collections, whole: (p) => str(p.collectionsAt), key: (c) => str(obj(c).id) },
  "preferences.kits": { pref: "kits", key: (k) => str(obj(k).name).trim().toLowerCase() },
  "preferences.customThemes": { pref: "customThemes", key: (t) => str(obj(t).id) },
  "preferences.historyPresets": { pref: "historyPresets", key: (h) => str(obj(h).name).trim() },
  /* Presets of the whole set of settings (setting-presets.js, release
     518), by name, with no regard to capitals. */
  "preferences.settingPresets": { pref: "settingPresets", key: (h) => str(obj(h).name).trim().toLowerCase() },
  /* Named mixes of word lists (word-mixes.js, release 616), by their lists. */
  "preferences.wordMixes": { pref: "wordMixes", key: (m) => str(obj(m).id) },
});
const spec = (path) => KEYED_LISTS[path];
export const listOf = (p, path) => {
  const s = spec(path);
  return arr(s.pref ? obj(obj(p).preferences)[s.pref] : s.get(obj(p)));
};
export const wholeOf = (p, path) => {
  const s = spec(path);
  return s.pref ? str(obj(obj(p).preferencesAt)[s.pref]) : s.whole(obj(p));
};

/* A record of an item taken out is kept a year, and at most this many
   a list, the newest first: enough for any device that is still in use
   to have heard of it. */
const GONE_KEEP_MS = 365 * 24 * 3600 * 1000;
const GONE_CAP = 200;

/* Stamp what changed between two copies of one list: an item added or
   changed is stamped `now`; one taken out leaves { at: now, gone: true }.
   An item that did not change and has no stamp yet takes the list's
   earlier whole stamp (`wholeBefore`), so a later change to another item
   does not make it look new. Returns the new stamps for the list. */
export function stampList(stamps, before, after, keyOf, now, wholeBefore) {
  const out = { ...obj(stamps) };
  const was = new Map(arr(before).map((x) => [keyOf(x), JSON.stringify(x)]).filter(([k]) => k));
  const is = new Map(arr(after).map((x) => [keyOf(x), JSON.stringify(x)]).filter(([k]) => k));
  for (const [k, j] of is) {
    if (was.get(k) !== j) out[k] = { at: now };
    else if (!out[k] || out[k].gone) out[k] = { at: str(wholeBefore) };
  }
  for (const k of was.keys()) if (!is.has(k)) out[k] = { at: now, gone: true };
  return pruneGone(out, now);
}
function pruneGone(stamps, now) {
  const nowMs = Date.parse(now) || Date.now();
  const gone = Object.entries(stamps).filter(([, s]) => s && s.gone)
    .sort((a, b) => str(b[1].at).localeCompare(str(a[1].at)) || (a[0] < b[0] ? -1 : 1));
  for (let i = 0; i < gone.length; i++) {
    const [k, s] = gone[i];
    if (i >= GONE_CAP || nowMs - (Date.parse(s.at) || 0) > GONE_KEEP_MS) delete stamps[k];
  }
  return stamps;
}

/* Fold copies of one list. `sides`: [{ list, stamps, whole }] where
   `stamps` is that copy's map for the list (or null for an older build)
   and `whole` its stamp for the list as a whole. Per key, the copy
   changed last wins; a record of the item taken out wins over a copy no
   later than it. The order is that of the copy changed last as a whole,
   then the items only the others hold, oldest change first. `cap`
   keeps the first so many. Returns { list, stamps }. */
export function mergeKeyedList(sides, keyOf, cap = Infinity, now = new Date().toISOString()) {
  const best = new Map();   // key -> { item, at, json }
  const gone = new Map();   // key -> at
  for (const s of sides) {
    const stamps = s.stamps ? obj(s.stamps) : null;
    for (const item of arr(s.list)) {
      const k = keyOf(item);
      if (!k) continue;
      const own = stamps && stamps[k] && !stamps[k].gone ? str(stamps[k].at) : "";
      const at = own || str(s.whole);
      const json = JSON.stringify(item);
      const cur = best.get(k);
      if (!cur || at > cur.at || (at === cur.at && json > cur.json)) best.set(k, { item, at, json });
    }
    if (stamps) for (const [k, st] of Object.entries(stamps)) {
      if (st && st.gone && str(st.at) && (!gone.has(k) || str(st.at) > gone.get(k))) gone.set(k, str(st.at));
    }
  }
  const outStamps = {};
  const kept = new Map();
  for (const [k, b] of best) {
    const g = gone.get(k);
    if (g && g >= b.at) { outStamps[k] = { at: g, gone: true }; continue; }
    kept.set(k, b);
    outStamps[k] = { at: b.at };
  }
  for (const [k, g] of gone) if (!best.has(k)) outStamps[k] = { at: g, gone: true };
  /* The order of the copy changed last as a whole (ties: the larger
     list as JSON, so every device picks the same one). */
  const lead = sides.slice().sort((a, b) => (str(b.whole).localeCompare(str(a.whole))) || (JSON.stringify(arr(b.list)) > JSON.stringify(arr(a.list)) ? 1 : -1))[0];
  const order = [];
  const seen = new Set();
  for (const item of arr(lead && lead.list)) { const k = keyOf(item); if (kept.has(k) && !seen.has(k)) { order.push(k); seen.add(k); } }
  const rest = [...kept.keys()].filter((k) => !seen.has(k)).sort((a, b) => kept.get(a).at.localeCompare(kept.get(b).at) || (a < b ? -1 : 1));
  const list = [...order, ...rest].slice(0, cap).map((k) => kept.get(k).item);
  return { list, stamps: pruneGone(outStamps, now) };
}
