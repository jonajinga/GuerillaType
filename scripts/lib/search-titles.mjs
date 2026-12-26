/* /data/search-titles.json (plans/search.md, section 5): every author,
   book, story, speech, poem, song, rhyme, tongue twister, letter, myth,
   fable and idiom by its title and what comes under it, and no text, so
   search can answer from the first key without the library's words.
   Written at the end of the build from the built files in _site/data,
   by the same functions that make the texts' entries (textEntries in
   src/assets/js/search-core.js), so the two cannot drift. Shape:
   { kinds: [...], at: [[start, end], ...], rows: [[kind's place in kinds,
   title, sub, name], ...] }: an address is its kind's start and end
   around the name, and a name the title makes is left out, which saves
   some 30% of the file. titleRows (search-core.js) gives the addresses
   back whole, and each row is tried against it here. */
import fs from "node:fs";
import path from "node:path";
import { isMoved, offSite, outRoot } from "../../lib/data-origin.js";
import { TEXT_URLS, sourcesFrom, textEntries, titleRows } from "../../src/assets/js/search-core.js";

/* What stays out: the kinds found only by their words. */
const LEFT_OUT = new Set(["Quote", "Self-talk", "Fact", "Encyclopedia article"]);

export function searchTitles(siteDir) {
  const read = (u) => {
    /* A moved file (lib/data-origin.js) is in the data host's folder in
       the production build. */
    const dir = isMoved(u) && offSite() ? outRoot() : siteDir;
    try { return JSON.parse(fs.readFileSync(path.join(dir, u), "utf8")); } catch { return []; }
  };
  const sources = sourcesFrom(TEXT_URLS.map(read));
  /* A poem's and a fable's words stay out of the file. */
  for (const k of ["poetry", "parables"]) sources[k] = sources[k].map((p) => ({ ...p, text: "" }));
  const kinds = [], rows = [];
  for (const e of textEntries(sources)) {
    if (LEFT_OUT.has(e.kind)) continue;
    let k = kinds.indexOf(e.kind);
    if (k < 0) k = kinds.push(e.kind) - 1;
    rows.push([k, e.title, e.sub || "", e.url]);
  }
  const at = kinds.map((_, k) => around(rows.filter((r) => r[0] === k).map((r) => r[3])));
  const packed = rows.map((r) => {
    const [start, end] = at[r[0]], bare = [r[0], r[1], r[2]], full = [...bare, r[3].slice(start.length, r[3].length - end.length)];
    for (const p of [bare, full]) if (titleRows({ at, rows: [p] })[0][3] === r[3]) return p;
    throw new Error(`no address for ${r[1]}`);
  });
  return { kinds, at, rows: packed };
}

/* What every address of a kind starts and ends with. */
function around(urls) {
  const same = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(0, i); };
  const back = (s) => [...s].reverse().join("");
  const start = urls.reduce(same);
  return [start, back(urls.map((u) => back(u.slice(start.length))).reduce(same))];
}

export function writeSearchTitles(siteDir) {
  const out = searchTitles(siteDir);
  fs.mkdirSync(path.join(siteDir, "data"), { recursive: true });
  fs.writeFileSync(path.join(siteDir, "data", "search-titles.json"), JSON.stringify(out));
  return out;
}
