/* Site search's texts, off the page's thread (owner, 17 November 2026:
   "Search still takes too long on second key press"). This module
   worker fetches and reads the files, makes the entries, keeps their
   index and answers every search of them, so the page only draws:
   before it, handing the lists to the page held a phone for a quarter
   of a second, and each key scored thousands of entries there.

   The files come in two steps (plans/search.md, section 5), each asked
   for by search.js when it is wanted:
     { load: "titles" }  reads /data/search-titles.json (every title and
                          author, no text) and makes a small index; the
                          answer is { ready: "titles" }.
     { load: "texts" }   reads the texts' files and makes the full index,
                          which holds all the titles too and so takes the
                          small one's place; the answer is { ready: "texts" }.
   Then { id, q, top } (the dialog), { id, q, per } (the search page:
   each kind's first `per` and its count) and { id, q, kind, from } (Show
   all) are answered { id, ... } as search-core.js's answer() says, from
   the newest index; add `fix: true` and a query that finds nothing is
   answered with the query set right, as `corrected`. { id, skip: true }
   answers a question asked before any index is made. { failed: true }
   means the files could not be read. search.js does all of this itself
   where a module worker cannot run. */
import { readFiles, readTitles, textEntries, titleEntries, makeIndex, answer } from "./search-core.js";
import { setDataBase, dataUrl } from "./engine/data-url.js";

let index = null, full = false;
const started = { titles: false, texts: false };
self.onmessage = async (e) => {
  const m = e.data || {};
  if (m.load) {
    /* The reading data's base, which a worker cannot read from the page
       (engine/data-url.js): the texts' files include the encyclopedia's
       titles. */
    if (m.base) setDataBase(m.base);
    const step = m.load === "texts" ? "texts" : "titles";
    if (started[step]) return;
    started[step] = true;
    try {
      if (step === "titles") {
        const d = await readTitles();
        if (!d) throw new Error("titles");
        /* The full index may have come first: it holds these already. */
        if (!full) index = makeIndex([...titleEntries(d)]);
      } else {
        const { sources } = await readFiles(dataUrl);
        index = makeIndex([...textEntries(sources)]);
        full = true;
      }
      self.postMessage({ ready: step });
    } catch {
      self.postMessage({ failed: true });
    }
    return;
  }
  if (m.id == null) return;
  if (!index) { self.postMessage({ id: m.id, skip: true }); return; }
  self.postMessage({ id: m.id, ...answer(index, m) });
};
