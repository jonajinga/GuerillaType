/* The songs (notes/songs.md; the owner's decisions of 8 November 2026):
   scripts/lib/songs.json lists them, and src/data/songs/<n>.json holds
   their words (scripts/import-songs.mjs). This is what the list at
   /songs/ and the search's /data/songs.json read of each: its facts, its
   first line, its length in words and its parts, never the words
   themselves, which the reader and the practice page fetch.

   A DEFAULT EXPORT ONLY (see quotes.js). */

import fs from "node:fs";
import path from "node:path";

const MANIFEST = path.resolve("scripts/lib/songs.json");
const DIR = path.resolve("src/data/songs");

function load() {
  if (!fs.existsSync(MANIFEST) || !fs.existsSync(DIR)) return [];
  const words = {};
  for (const f of fs.readdirSync(DIR)) {
    if (!/^\d+\.json$/.test(f)) continue;
    Object.assign(words, JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")));
  }
  const sortKey = (t) => t.replace(/^[^A-Za-z]+/, "").replace(/^(The|A|An) /, "");
  return JSON.parse(fs.readFileSync(MANIFEST, "utf8"))
    .map((m) => {
      const s = words[m.id];
      if (!s) return null;
      const first = (s.chapters[0].paragraphs[0].text || "").split("\n")[0];
      return {
        id: m.id,
        title: m.title,
        writer: m.writer,
        music: m.music || null,
        work: m.work || null,
        year: m.year,
        yearIs: m.yearIs || "published",
        kind: m.kind,
        country: m.country,
        source: m.source.book,
        printed: m.source.printed,
        ebook: m.source.ebook,
        words: s.words,
        parts: s.chapters.length,
        paras: s.chapters.reduce((n, c) => n + c.paragraphs.length, 0),
        /* Its length in characters, for a shelf's typing times (shelves.js). */
        chars: s.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + p.text.length, 0), 0),
        first,
      };
    })
    .filter(Boolean)
    .sort((a, b) => sortKey(a.title).localeCompare(sortKey(b.title)));
}

export default load();
