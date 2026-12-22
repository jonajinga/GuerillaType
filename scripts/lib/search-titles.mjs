/* /data/search-titles.json (plans/search.md, section 5): every author,
   book, story, speech, poem, song, rhyme, tongue twister, letter, myth,
   fable and idiom by its title and what comes under it, and no text, so
   search can answer from the first key without the library's words.
   Written at the end of the build from the built files in _site/data,
   by the same functions that make the texts' entries (textEntries in
   src/assets/js/search-core.js), so the two cannot drift. Shape:
   { kinds: [...], rows: [[kind's place in kinds, title, sub, url], ...] }.
   Search reads it back with titleEntries. */
import fs from "node:fs";
import path from "node:path";
import { isMoved, offSite, outRoot } from "../../lib/data-origin.js";
import { TEXT_URLS, sourcesFrom, textEntries } from "../../src/assets/js/search-core.js";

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
  return { kinds, rows };
}

export function writeSearchTitles(siteDir) {
  const out = searchTitles(siteDir);
  fs.mkdirSync(path.join(siteDir, "data"), { recursive: true });
  fs.writeFileSync(path.join(siteDir, "data", "search-titles.json"), JSON.stringify(out));
  return out;
}
