/* The import worker for /texts/add/: reading a file and drawing its
   preview, off the page's own thread.

   A 5 MB book took the page away for about five seconds on a slow
   phone: reading it, finding its paragraphs and chapters, the scanner
   check and the cutting into segments all ran in one task, and nothing
   on the page could move until it ended. Here they run beside the page,
   which stays free to scroll, type and show progress. The book itself
   stays here too (engine/import-session.js has the requests and why).

   Messages in:  { id, op, args }
   Messages out: { id, progress: { done, total, unit } } while working,
                 then { id, result } or { id, error }. */
import { handle } from "../engine/import-session.js";

self.onmessage = async (e) => {
  const { id, op, args } = e.data || {};
  const progress = (done, total, unit) => self.postMessage({ id, progress: { done, total, unit } });
  try {
    self.postMessage({ id, result: await handle(op, args, progress) });
  } catch (err) {
    self.postMessage({ id, error: (err && err.message) || "This file could not be read." });
  }
};
