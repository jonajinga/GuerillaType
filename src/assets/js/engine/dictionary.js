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
import { dataUrl } from "./data-url.js";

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

/* The same for everyone on the same UTC day, by the hash Today's
   quote uses (engine/quotes.js; the quote's own day is the reader's
   date since December 12, 2026): the day is mixed first, with a salt of its own so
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

/* -- missed words: a spaced schedule, kept in the profile ---------------- */

/* A word is missed when its line was typed under REVIEW_ACCURACY percent
   accuracy, or left unfinished. It comes back REVIEW_DAYS[0] days later;
   typed at that accuracy or better when it does, it comes back after the
   next step, and after the last it is learned and leaves the schedule.
   Missed again on a review, it starts over. The functions below read
   and write it through a store with getItem and setItem under
   REVIEW_KEY: { [id]: { step, due (ms), len (its length, so a test of
   that length or of any brings it back) } }. Since release 249 the
   practice page hands them the profile's schedule, which syncs with the
   profile (dictionary-review.js), and the early script reads its copy
   under REVIEW_KEY in localStorage; without a store they use
   localStorage itself, as the gates do. */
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
    const p = fetch(dataUrl(`/data/dictionary/${n}.json`), { cache: "default" }).then((r) => {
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

/* -- the A to Z order (release 214, release 236) --------------------------

   The dictionary's page, /library/dictionary/, reads alphabetical files
   that lib/dictionary-az.js writes at build time: for each letter,
   /data/dictionary/az/<l>.json, its pages' first keys and counts
   ([[key, senses], ...]), and /data/dictionary/az/<l>-<n>.json, the
   pages, each a run of whole entries { e, w, p, s: [[suffix, d]] }. The
   order is by key (azKeyOf), then by the entry's number. An id's key is
   its letters before "-s3" and, where it ends in one, before "-2"
   (azIdKeys), so the page an id is on comes from its letter's file
   alone. lib/dictionary-az.js and pages/dictionary-page.js use these. */

export const AZ_LETTERS = "abcdefghijklmnopqrstuvwxyz";
export const azKeyOf = (w) => String(w).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export const azEntryOf = (id) => String(id).replace(/-s\d+$/, "");
export const azIdKeys = (id) => { const e = azEntryOf(id); const k = e.replace(/-\d+$/, ""); return k !== e ? [k, e] : [e]; };
/* The pages of a letter's file that may hold a key: from the last whose
   first key comes before it, to the last whose first key is it. */
export function azPagesForKey(index, k) {
  let lo = 0;
  for (let n = 0; n < index.length; n++) if (index[n][0] < k) lo = n;
  const out = [lo];
  for (let n = lo + 1; n < index.length && index[n][0] <= k; n++) out.push(n);
  return out;
}
/* A page's senses, in order, with their entry's headword and number. */
export const azSenses = (page) => page.flatMap((g) => g.s.map(([suf], i) => ({ id: g.e + suf, w: g.w, n: g.s.length > 1 ? i + 1 : 0 })));

/* The sense after `id` in that order for which `shows(id)` holds, on
   into the next letter at a letter's end: { id, word } ("lucid, sense
   2" when its entry has several), { last: true } after the last, or
   null when the order did not load or does not hold `id`. `keep`, a set
   of ids, is the view when it is a short list (favorites, the ones
   typed): only their own pages are read. `get(name)` fetches
   /data/dictionary/az/<name>.json, null for a letter with no file. */
export async function azAfter(id, { shows = () => true, keep = null, get }) {
  const word = (x) => (x.n ? `${x.w}, sense ${x.n}` : x.w);
  /* Where an id is: [letter, page, place], with its sense. */
  async function locate(x) {
    const keys = azIdKeys(x);
    const l = keys[0][0];
    const L = AZ_LETTERS.indexOf(l);
    if (L < 0) return null;
    const index = await get(l);
    if (!Array.isArray(index)) return null;
    const ns = [...new Set(keys.flatMap((k) => azPagesForKey(index, k)))].sort((a, b) => a - b);
    for (const n of ns) {
      const page = await get(`${l}-${n}`);
      if (!Array.isArray(page)) return null;
      const ss = azSenses(page);
      const k = ss.findIndex((s) => s.id === x);
      if (k >= 0) return { at: [L, n, k], s: ss[k] };
    }
    return null;
  }
  const before = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  const me = await locate(id);
  if (!me) return null;
  if (keep) {
    const mine = azIdKeys(id)[0];
    const cands = [...keep].filter((x) => x !== id && shows(x) && azIdKeys(x)[0] >= mine).sort((a, b) => (azIdKeys(a)[0] < azIdKeys(b)[0] ? -1 : azIdKeys(a)[0] > azIdKeys(b)[0] ? 1 : 0));
    let best = null;
    for (const x of cands) {
      const k = azIdKeys(x)[0];
      if (best && k > best.key) break;
      const where = await locate(x);
      if (where && before(where.at, me.at) > 0 && (!best || before(where.at, best.at) < 0)) best = { ...where, key: k };
    }
    return best ? { id: best.s.id, word: word(best.s) } : { last: true };
  }
  for (let L = me.at[0]; L < AZ_LETTERS.length; L++) {
    const l = AZ_LETTERS[L];
    const index = await get(l);
    if (index === null) continue;
    if (!Array.isArray(index)) return null;
    for (let n = L === me.at[0] ? me.at[1] : 0; n < index.length; n++) {
      const page = await get(`${l}-${n}`);
      if (!Array.isArray(page)) return null;
      const ss = azSenses(page);
      for (let k = L === me.at[0] && n === me.at[1] ? me.at[2] + 1 : 0; k < ss.length; k++) if (shows(ss[k].id)) return { id: ss[k].id, word: word(ss[k]) };
    }
  }
  return { last: true };
}
