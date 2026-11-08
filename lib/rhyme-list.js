/* The rows the rhymes' and the tongue twisters' list pages read
   (src/_data/rhymes.js, twisters.js): each item's facts from its list
   (scripts/lib/rhymes.json, twisters.json), with its first line, its
   length and its parts from its words (src/data/<rhymes|twisters>/), and
   for a tongue twister the sounds it drills. Never a riddle's answer. */

import fs from "node:fs";
import path from "node:path";

const SETS = {
  rhyme: { manifest: "scripts/lib/rhymes.json", key: "rhymes", dir: "src/data/rhymes" },
  twister: { manifest: "scripts/lib/twisters.json", key: "twisters", dir: "src/data/twisters" },
};

/* The sounds a tongue twister drills, from its words: the starts of its
   words (a pair of letters that make one sound, "sh", "ch", "th", "wh",
   "ph", or else the first letter) that begin at least three words and a
   third of the words that carry meaning, and the ends ("-sts", "-st",
   "-ng" and a few more) that end half of them; the two most common at
   most. An end is named with its hyphen: "-sts". */
const SMALL = new Set("a an the and of to in on at by for with his her its is was he she it as or if i my our your their be not that this from so but did do does where whats wheres who whose had has have".split(" "));
const PAIRS = ["sh", "ch", "th", "wh", "ph"];
const ENDS = ["sts", "sks", "ths", "st", "sh", "ch", "th", "ng", "ck", "ss"];
export function soundsOf(text) {
  const words = (String(text).toLowerCase().replace(/[’']/g, "").match(/[a-z]+/g) || []).filter((w) => w.length > 1 && !SMALL.has(w));
  if (!words.length) return [];
  const n = {};
  for (const w of words) {
    const k = PAIRS.find((p) => w.startsWith(p)) || w[0];
    n[k] = (n[k] || 0) + 1;
    const e = ENDS.find((x) => w.length > x.length + 1 && w.endsWith(x));
    if (e) n[`-${e}`] = (n[`-${e}`] || 0) + 1;
  }
  return Object.entries(n)
    .filter(([k, c]) => c >= 3 && c / words.length >= (k[0] === "-" ? 1 / 2 : 1 / 3))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 2).map(([k]) => k);
}
/* "P", "Sh", or "Ending -sts". */
export const soundLabel = (k) => (k[0] === "-" ? `Ending ${k}` : k[0].toUpperCase() + k.slice(1));

export function loadSet(kind) {
  const set = SETS[kind];
  const dir = path.resolve(set.dir);
  if (!fs.existsSync(set.manifest) || !fs.existsSync(dir)) return [];
  const words = {};
  for (const f of fs.readdirSync(dir)) {
    if (!/^\d+\.json$/.test(f)) continue;
    Object.assign(words, JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
  }
  const m = JSON.parse(fs.readFileSync(set.manifest, "utf8"));
  const sortKey = (t) => t.replace(/^[^A-Za-z]+/, "").replace(/^(The|A|An) /, "");
  return m[set.key]
    .map((it) => {
      const s = words[it.id];
      if (!s) return null;
      const src = m.sources[it.src];
      const text = s.chapters.flatMap((c) => c.paragraphs.map((p) => p.text)).join("\n");
      return {
        id: it.id,
        title: it.title,
        writer: it.writer,
        year: it.year,
        yearIs: it.yearIs || "published",
        kind: it.kind || kind,
        riddle: !!it.answer,
        collection: it.src,
        source: src.book,
        by: src.by,
        printed: src.printed,
        ebook: src.ebook || null,
        /* Where the printing is read: its ebook, or its scan. */
        url: src.ia ? `https://archive.org/details/${src.ia}` : `https://www.gutenberg.org/ebooks/${src.ebook}`,
        where: src.ia ? "Internet Archive scan" : `ebook #${src.ebook}`,
        words: s.words,
        paras: s.chapters.reduce((n, c) => n + c.paragraphs.length, 0),
        first: text.split("\n")[0],
        ...(kind === "twister" ? { sounds: soundsOf(text) } : {}),
      };
    })
    .filter(Boolean)
    .sort((a, b) => sortKey(a.title).localeCompare(sortKey(b.title)));
}
