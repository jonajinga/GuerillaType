/* Self-talk lines and facts (notes/self-talk.md, notes/facts.md; the
   owner's decisions of 8 November 2026). Each is opened as a song is: no
   page of its own, the reader at /read/?selftalk=<id> or /read/?fact=<id>
   and the practice page at ?book=selftalk:<id> or ?book=fact:<id>, typed
   as a book of one chapter that holds one paragraph.

   Their records are kept in a few files, /data/self-talk/<n>.json and
   /data/facts/<n>.json, each an object of records by id, and a record is
   in file shortShard(kind, id). scripts/import-self-talk.mjs and
   scripts/import-facts.mjs write the files with the same function, and
   lib/og/resolve.js keeps its own copy; change them together.

   A self-talk line as its file keeps it:
     { id, text, words, theme, writer, work, translator?, year?, chapter?,
       printing, ebook, sourceUrl, checkedAgainst? }
   A fact:
     { id, text, words, topic, source: { title, publisher, url, checked } }
   This module only reads them; it touches no page when it is imported,
   so the scripts can import it too. */

import { SONG_ID } from "../engine/book-structure.js";
import { dataUrl } from "../engine/data-url.js";

export const SHORTS = {
  selftalk: { kind: "selftalk", dir: "self-talk", shards: 2, list: "/self-talk/", listName: "self-talk", one: "line", many: "lines", mode: "selftalk" },
  fact: { kind: "fact", dir: "facts", shards: 4, longDir: "long-facts", list: "/facts/", listName: "facts", one: "fact", many: "facts", mode: "fact" },
};

export const THEMES = [["calm", "Calm"], ["courage", "Courage"], ["persistence", "Persistence"], ["focus", "Focus"], ["kindness", "Kindness"], ["growth", "Growth"]];
export const TOPICS = [
  ["space", "Space"], ["body", "The human body"], ["animals", "Animals"], ["plants", "Plants"],
  ["fossils", "Fossils"], ["earth", "The earth and weather"], ["oceans", "Oceans"], ["physics", "Physics"], ["chemistry", "Chemistry"],
  ["numbers", "Numbers and mathematics"], ["language", "Language and words"], ["inventions", "Inventions"], ["flight", "Flight"], ["geography", "Geography"], ["history", "History"], ["arts", "The arts"],
];
const TOPIC_NAME = new Map(TOPICS);

export function shortShard(kind, id) {
  const n = SHORTS[kind] ? SHORTS[kind].shards : 1;
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % n;
}

/* A long fact (plans/rating-and-competition.md, "Long facts") is a fact
   whose id starts "lf-" and names its topic: "lf-space-0012". The long
   facts are kept by topic, on the data host (engine/data-url.js), in files
   of up to LONG_PART numbers each: /data/long-facts/<topic>.json, then
   <topic>-2.json and on. A file is { parts, facts }: how many the topic
   has, and its records by id in the list's order
   (scripts/import-long-facts.mjs). */
export const LONG_PART = 150;
export const longPart = (id) => Math.ceil(Number(String(id).split("-").pop()) / LONG_PART);
export const longFile = (topic, part) => (part > 1 ? `${topic}-${part}` : topic);
/* A topic too large for one page has a second shelf: [id, name, topic]. A
   fact on it names it (`shelf`); its id, its topic and its file stay. */
export const SHELVES = [["small-animals", "Insects and other small animals", "animals"]];
export const shelfOf = (r) => r.shelf || r.topic;
export const isLongId = (id) => typeof id === "string" && id.startsWith("lf-");
export const longTopic = (id) => { const m = /^lf-([a-z]+)-\d+$/.exec(String(id)); return m && TOPIC_NAME.has(m[1]) ? m[1] : null; };

export const isShortId = (id) => typeof id === "string" && id.length <= 80 && SONG_ID.test(id);

const files = new Map();
function shard(kind, n, long = false) {
  const key = `${kind}${long ? "-long" : ""}:${n}`;
  if (!files.has(key)) {
    const p = fetch(long ? dataUrl(`/data/long-facts/${n}.json`) : `/data/${SHORTS[kind].dir}/${n}.json`, { cache: "default" }).then((r) => {
      if (!r.ok) throw Object.assign(new Error(`${kind} ${n}: HTTP ${r.status}`), { kind: "offline" });
      return r.json();
    });
    p.catch(() => files.delete(key));
    files.set(key, p);
  }
  return files.get(key);
}

/* The record as a book of one chapter and one paragraph, or null when
   there is none by that id. Throws (kind "offline") when its file cannot
   be had. */
export async function loadShort(kind, id) {
  if (!SHORTS[kind] || !isShortId(id)) return null;
  const long = kind === "fact" && isLongId(id);
  if (long && !longTopic(id)) return null;
  const file = await shard(kind, long ? longFile(longTopic(id), longPart(id)) : shortShard(kind, id), long);
  const all = long ? file.facts : file;
  const r = all && Object.prototype.hasOwnProperty.call(all, id) ? all[id] : null;
  if (!r || typeof r.text !== "string") return null;
  return { ...r, kind, title: shortTitle(kind, r), chapters: [{ title: "", paragraphs: [{ id: "p0", text: r.text }] }] };
}

/* One file of a topic's long facts: { parts, facts }, the facts of one
   shelf in the list's order. Throws as loadShort does. */
export async function longFacts(topic, part, shelf) {
  const file = await shard("fact", longFile(topic, part), true);
  return { parts: file.parts, facts: Object.values(file.facts).filter((r) => shelfOf(r) === shelf) };
}
/* The long facts about one, on its shelf: its own file's, with the file
   before or after when it stands at an end. */
async function longNear(id) {
  const topic = longTopic(id), part = longPart(id);
  const file = await shard("fact", longFile(topic, part), true);
  const shelf = file.facts[id] ? shelfOf(file.facts[id]) : topic;
  let { facts } = await longFacts(topic, part, shelf);
  for (let k = part + 1; k <= file.parts && facts.at(-1)?.id === id; k++) facts = [...facts, ...(await longFacts(topic, k, shelf)).facts];
  for (let k = part - 1; k >= 1 && facts[0]?.id === id; k--) facts = [...(await longFacts(topic, k, shelf)).facts, ...facts];
  return facts;
}

/* What Next and Previous go through, each row { id, text }: a line's whole
   list, and for a fact its own topic's, long or short (a long one's shelf). */
export async function siblingRows(kind, id) {
  if (kind === "fact" && isLongId(id)) return longNear(id);
  const r = await fetch(`/data/${SHORTS[kind].dir}.json`, { cache: "default" });
  const rows = r.ok ? await r.json() : [];
  if (!Array.isArray(rows)) return [];
  const me = kind === "fact" ? rows.find((x) => x && x.id === id) : null;
  return me ? rows.filter((x) => x.topic === me.topic) : rows;
}

export const topicName = (t) => TOPIC_NAME.get(t) || "Fact";

/* What the reader and the practice page put over it: a line's writer,
   a fact's topic. */
export function shortTitle(kind, r) {
  if (!r) return "";
  return kind === "fact" ? topicName(r.topic) : r.writer || "Self-talk";
}

/* The line under the title: a line's work and where in it, a fact's
   kind. The edition is named after a run, in the results card's Details,
   and on the license page, not where the line is read or typed. */
export function shortByline(kind, r) {
  if (!r) return "";
  if (kind === "fact") return "A fact";
  const by = r.translator ? `translated by ${r.translator}` : "";
  return [r.work, by, r.chapter].filter(Boolean).join(" · ");
}

export const shortReadUrl = (kind, id) => `/read/?${kind}=${encodeURIComponent(id)}`;
