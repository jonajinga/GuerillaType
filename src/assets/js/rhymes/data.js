/* The rhymes' and the tongue twisters' words (the owner's decisions of
   8 November 2026; notes/rhymes.md). Each is kept as the songs are
   (songs/data.js): no page or file of its own, but a few files,
   /data/rhymes/<n>.json and /data/twisters/<n>.json, each an object of
   items by id, an item in file shardOf(id). scripts/import-rhymes.mjs
   writes the files with the same function and the same counts; change
   both together.

   An item as the files keep it:
     { id, title, writer, year, yearIs?, kind? (a rhyme's), source,
       printed, rights, sourceRef, sourceUrl, answer? (a riddle's),
       words, chapters: [{ title, paragraphs: [{ id, text }] }] }
   A riddle's answer is never in its chapters: the reader shows it when
   asked, and the practice page once the riddle is typed. */

import { RHYME_ID } from "../engine/book-structure.js";

/* kind -> what the pages need of it. `param` names it in the reader's
   address (/read/?rhyme=<id>), `prefix` on the practice page
   (?book=rhyme:<id>), and `mode` is its runs' mode. */
export const SETS = {
  rhyme: { dir: "rhymes", shards: 4, list: "/rhymes/", noun: "rhyme", nouns: "rhymes", Noun: "Rhyme", group: "Rhymes", unit: "verse" },
  twister: { dir: "twisters", shards: 1, list: "/tongue-twisters/", noun: "tongue twister", nouns: "tongue twisters", Noun: "Tongue twister", group: "Tongue twisters", unit: "verse" },
};
export const KINDS = Object.keys(SETS);

export function shardOf(id, shards) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % shards;
}

export const isItemId = (id) => typeof id === "string" && id.length <= 80 && RHYME_ID.test(id);

const files = new Map();
function file(kind, n) {
  const key = `${kind}/${n}`;
  if (!files.has(key)) {
    const p = fetch(`/data/${SETS[kind].dir}/${n}.json`, { cache: "default" }).then((r) => {
      if (!r.ok) throw Object.assign(new Error(`${kind} ${n}: HTTP ${r.status}`), { kind: "offline" });
      return r.json();
    });
    p.catch(() => files.delete(key));
    files.set(key, p);
  }
  return files.get(key);
}

/* The item, or null when there is none by that id. Throws (kind
   "offline") when its file cannot be had. */
export async function loadItem(kind, id) {
  if (!SETS[kind] || !isItemId(id)) return null;
  const all = await file(kind, shardOf(id, SETS[kind].shards));
  const s = all && Object.prototype.hasOwnProperty.call(all, id) ? all[id] : null;
  return s && Array.isArray(s.chapters) ? s : null;
}

/* Every item of a kind, for the list page's search over the words. */
export function loadAll(kind) {
  const set = SETS[kind];
  return Promise.all(Array.from({ length: set.shards }, (_, n) => fetch(`/data/${set.dir}/${n}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}))))
    .then((all) => Object.assign({}, ...all));
}

/* The line under a title: who wrote it and when. */
export function byline(s) {
  if (!s) return "";
  const when = !s.year ? "" : s.yearIs === "collection" ? `published ${s.year}` : String(s.year);
  return [s.writer, when].filter(Boolean).join(" · ");
}

export const readUrl = (kind, id, ch) => `/read/?${kind}=${encodeURIComponent(id)}${ch ? `&ch=${ch}` : ""}`;
export const typeUrl = (kind, id) => `/practice/?book=${encodeURIComponent(`${kind}:${id}`)}`;
