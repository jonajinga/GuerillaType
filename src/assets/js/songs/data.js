/* The songs' words (the owner's decisions of 8 November 2026; notes/songs.md).

   No song has a page or a file of its own: the songs are kept in a few
   files, /data/songs/<n>.json, each an object of songs by id, and a song
   is in file songShard(id). scripts/import-songs.mjs writes the files
   with the same function; change both together.

   A song as the files keep it:
     { id, title, writer, music?, work?, year, yearIs?, kind, country, source,
       sourceRef, sourceUrl, words, chapters: [{ title, paragraphs: [{ id, text }] }] }
   Its chapters are the book format (engine/book-structure.js): one
   chapter, or a few parts for a long ballad; a paragraph is a verse,
   its lines joined by "\n". */

import { SONG_ID } from "../engine/book-structure.js";

export const SHARDS = 16;

export function songShard(id) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % SHARDS;
}

export const isSongId = (id) => typeof id === "string" && id.length <= 80 && SONG_ID.test(id);

const files = new Map();
function shard(n) {
  if (!files.has(n)) {
    const p = fetch(`/data/songs/${n}.json`, { cache: "default" }).then((r) => {
      if (!r.ok) throw Object.assign(new Error(`songs ${n}: HTTP ${r.status}`), { kind: "offline" });
      return r.json();
    });
    p.catch(() => files.delete(n));
    files.set(n, p);
  }
  return files.get(n);
}

/* The song, or null when there is no song by that id. Throws (kind
   "offline") when its file cannot be had. */
export async function loadSong(id) {
  if (!isSongId(id)) return null;
  const all = await shard(songShard(id));
  const s = all && Object.prototype.hasOwnProperty.call(all, id) ? all[id] : null;
  return s && Array.isArray(s.chapters) ? s : null;
}

/* The line under a song's title: who wrote it and when. */
export function songByline(s) {
  if (!s) return "";
  const who = s.writer === "Traditional" ? "Traditional"
    : s.music ? (s.writer === "Anonymous" ? `Words anonymous, music by ${s.music}` : `Words by ${s.writer}, music by ${s.music}`)
    : s.writer;
  const when = !s.year ? "" : s.yearIs === "written" ? `written by ${s.year}` : s.yearIs === "collection" ? `published ${s.year}` : String(s.year);
  return [who, s.work, when].filter(Boolean).join(" · ");
}

export const songReadUrl = (id, ch) => `/read/?song=${encodeURIComponent(id)}${ch ? `&ch=${ch}` : ""}`;
