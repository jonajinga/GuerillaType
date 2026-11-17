/* Site search's texts, off the page's thread (owner, 17 November 2026:
   "Search still takes too long on second key press"). This module
   worker fetches and reads the files, makes the ~13,000 texts' entries,
   keeps their index and answers every search of them, so the page only
   draws: before it, handing the lists to the page held a phone for a
   quarter of a second, and each key scored thousands of entries there.

   search.js asks { load: true } once. The answer is { pages: [the
   generated pages] } as soon as the files are read, then { ready: true }
   once the index is made. Then { id, q, top } (the dialog), { id, q,
   per } (the search page: each kind's first `per` and its count) and
   { id, q, kind, from } (Show all) are answered { id, ... } as
   search-core.js's answer() says; { failed: true } if the files could
   not be read. search.js does all of this itself where a module worker
   cannot run. */
import { readFiles, textEntries, makeIndex, answer } from "./search-core.js";

let index = null, asked = false;
self.onmessage = async (e) => {
  const m = e.data || {};
  if (m.load) {
    if (asked) return;
    asked = true;
    try {
      const { generated, sources } = await readFiles();
      self.postMessage({ pages: generated });
      index = makeIndex([...textEntries(sources)]);
      self.postMessage({ ready: true });
    } catch {
      self.postMessage({ failed: true });
    }
    return;
  }
  if (!index || m.id == null) return;
  self.postMessage({ id: m.id, ...answer(index, m) });
};
