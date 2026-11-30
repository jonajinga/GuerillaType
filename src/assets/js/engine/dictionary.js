/* Dictionary mode (release 90, plans/boards.md, "Release 90, Webster's
   words and Dictionary mode"): one sense of Webster's Revised Unabridged
   Dictionary (1913) a test, its headword, part of speech, the sense's
   number when the entry has more than one, and the definition, typed as
   one line:

     lucid (adj.) 1: Shining; bright; resplendent.
     emulate (v.): To strive to equal or to excel in qualities or actions.

   Since release 236 (the owner, November 30, 2026) the mode holds every
   sense of the source, names, phrases and old senses among them, but
   what the word filter holds back, cross-references, and senses a key
   cannot type (scripts/import-webster.mjs, buildFull).

   scripts/import-webster.mjs writes the senses in DICTIONARY_SHARDS
   files, /data/dictionary/<n>.json, each an array, a sense in file
   dictionaryShardOf(id). A test reads one file and types one sense of
   the chosen length from it, so the page never fetches them all.

   A sense: { id ("lucid", "bear-2", "bear-2-s3"), w (the headword), p
   (its part of speech: n., adj., v., adv., prep., conj., interj.,
   pron., or what the source prints, "imp.", or none), n (its number,
   when its entry has more than one), d (the definition, the source's
   labels at its end, "[Obs.]"), t (1 for the senses the mode held
   before release 236, which today's word is drawn from) }.

   The lengths are by the characters of the line typed: short under 60,
   medium under 110, long the rest. A test drawn at random leaves out a
   line with a word over DICTIONARY_WORD_MAX characters, which a 320 px
   phone's line cannot hold at the widest text settings; Type on the
   dictionary's page still opens it. The early script on the practice
   page (partials/practice/typing-shell.njk, early-data.njk) holds hand
   copies of the shard function, the line, the lengths and the draw:
   change them together. Used by the import too, so it imports nothing
   of the browser's. */

export const DICTIONARY_SHARDS = 256;
export const DICTIONARY_LENGTHS = ["short", "medium", "long"];
export const DICTIONARY_CHOICES = ["short", "medium", "long", "any"];
export const DICTIONARY_WORD_MAX = 14;
const CUTS = { short: 60, medium: 110 };
export const DICTIONARY_CREDIT = "Webster’s Revised Unabridged Dictionary (1913)";

export function dictionaryShardOf(id) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % DICTIONARY_SHARDS;
}

/* The line a test types. */
export function dictionaryLine(item) {
  return item ? `${item.w}${item.p ? ` (${item.p})` : ""}${item.n ? ` ${item.n}` : ""}: ${item.d}` : "";
}
export function dictionaryBucket(item) {
  const n = dictionaryLine(item).length;
  if (n < CUTS.short) return "short";
  if (n < CUTS.medium) return "medium";
  return "long";
}
/* Whether a test drawn at random may type it. */
export function dictionaryDrawable(item) {
  return !!(item && item.w && item.d) && !dictionaryLine(item).split(" ").some((w) => [...w].length > DICTIONARY_WORD_MAX);
}
export function inDictionaryBand(item, choice) {
  if (!dictionaryDrawable(item)) return false;
  if (!DICTIONARY_LENGTHS.includes(choice)) return true;
  return dictionaryBucket(item) === choice;
}

/* -- the word of the day ---------------------------------------------- */

/* The same for everyone on the same UTC day, as Today's quote is
   (engine/quotes.js): the day is mixed first, with a salt of its own so
   the word is no guide to the quote, its low bits pick the file and the
   rest the entry in it. `now` is for the gates. */
export function dayOf(now = Date.now()) {
  return Math.floor(now / 86400000);
}
export function wordOfDayHash(day = dayOf()) {
  let h = Math.imul(day ^ 0x5bd1e995, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/* -- missed words: a spaced schedule kept on this device ---------------- */

/* A word is missed when its line was typed under REVIEW_ACCURACY percent
   accuracy, or left unfinished. It comes back REVIEW_DAYS[0] days later;
   typed at that accuracy or better when it does, it comes back after the
   next step, and after the last it is learned and leaves the schedule.
   Missed again on a review, it starts over. The schedule is this
   device's own (localStorage, REVIEW_KEY), as the remembered test is:
   { [id]: { step, due (ms), len (its length, so a test of that length
   or of any brings it back; the early script reads it too) } }. */
export const REVIEW_KEY = "tt:dictionary-review";
export const REVIEW_ACCURACY = 95;
export const REVIEW_DAYS = [1, 3, 7];
const DAY_MS = 86400000;

export function readReview(store = globalThis.localStorage) {
  try {
    const v = JSON.parse((store && store.getItem(REVIEW_KEY)) || "{}");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}
function writeReview(map, store = globalThis.localStorage) {
  try { if (store) store.setItem(REVIEW_KEY, JSON.stringify(map)); } catch { /* private window: no schedule */ }
}
/* The ids due now for a test of `choice` (a length, or "any"), the
   longest overdue first. */
export function dueReviews(choice = "any", now = Date.now(), store) {
  const map = readReview(store);
  return Object.entries(map)
    .filter(([, v]) => v && Number(v.due) <= now && (choice === "any" || v.len === choice))
    .sort((a, b) => Number(a[1].due) - Number(b[1].due))
    .map(([id]) => id);
}
/* After a run of `item` ({ id, len }): what the schedule does, and
   when the word is due, { what, due }. `what` is "missed" (back in a
   day), "next" (a review passed, back after the next step), "learned"
   (the last step passed) or "" (a word typed well that was not on the
   schedule, or not due yet). */
export function recordReview(item, accuracy, finished, now = Date.now(), store) {
  const id = item && item.id;
  if (!id) return { what: "", due: 0 };
  const len = DICTIONARY_LENGTHS.includes(item.len) ? item.len : "medium";
  const map = readReview(store);
  const was = map[id];
  const ok = finished && Number(accuracy) >= REVIEW_ACCURACY;
  let what = "";
  if (!ok) {
    map[id] = { step: 0, due: now + REVIEW_DAYS[0] * DAY_MS, len };
    what = "missed";
  } else if (was && Number(was.due) <= now) {
    const step = (Number(was.step) || 0) + 1;
    if (step >= REVIEW_DAYS.length) { delete map[id]; what = "learned"; }
    else { map[id] = { step, due: now + REVIEW_DAYS[step] * DAY_MS, len }; what = "next"; }
  } else return { what: "", due: was ? Number(was.due) : 0 };
  writeReview(map, store);
  return { what, due: map[id] ? map[id].due : 0 };
}

/* -- loading -------------------------------------------------------------- */

const shards = new Map();
function loadShard(n) {
  if (!shards.has(n)) {
    const p = fetch(`/data/dictionary/${n}.json`, { cache: "default" }).then((r) => {
      if (!r.ok) throw new Error(`dictionary ${n}: HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => shards.delete(n));
    shards.set(n, p);
  }
  return shards.get(n);
}

/* One entry by its id, or null when there is none. */
export async function dictionaryById(id) {
  if (!id) return null;
  try {
    const all = await loadShard(dictionaryShardOf(id));
    return (Array.isArray(all) ? all : []).find((x) => x && x.id === id) || null;
  } catch { return null; }
}

/* Today's word: the entry the day's hash picks, among its file's
   senses marked t, the ones the mode held before release 236. Those
   passed the modern check (a headword printed in lower case in at least
   ten Standard Ebooks editions, with a part of speech the test names
   and a sense in living use), so today's word stays a sensible modern
   word while a test may draw any sense. */
export function todaysPick(items, h) {
  const pool = (Array.isArray(items) ? items : []).filter((x) => x && x.t);
  return pool.length ? pool[Math.floor(h / DICTIONARY_SHARDS) % pool.length] : null;
}
export async function wordOfTheDay(now = Date.now()) {
  const h = wordOfDayHash(dayOf(now));
  try {
    return todaysPick(await loadShard(h % DICTIONARY_SHARDS), h);
  } catch { return null; }
}

/* One of a length, at random, never `excludeId` when there is another:
   from a file picked at random (or `first`, the one the early script
   drew from), and the next one if that file has none. */
export async function randomDictionary(choice, excludeId, first = -1) {
  const start = first >= 0 && first < DICTIONARY_SHARDS ? first : Math.floor(Math.random() * DICTIONARY_SHARDS);
  for (let i = 0; i < DICTIONARY_SHARDS; i++) {
    let items = [];
    try { items = await loadShard((start + i) % DICTIONARY_SHARDS); } catch { continue; }
    let pool = (Array.isArray(items) ? items : []).filter((x) => inDictionaryBand(x, choice));
    if (excludeId && pool.length > 1) pool = pool.filter((x) => x.id !== excludeId);
    if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
  }
  return null;
}
