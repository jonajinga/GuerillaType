/* What First keys keeps (plans/young-children.md, "What is kept"): which
   stops of the path are done, and nothing else. One line of localStorage,
   gt:first-keys:

     { done: ["name", "find-amoste"] }

   There is no key pressed in it, no time, no count, and no name. It is in
   no profile, so it is never synced, sent, or written in a backup; a
   child's place has its own, as it has its own of everything kept in this
   browser (room-move.js). Whether the voice and the sounds are on are two
   preferences, as before. */

export const KEY_FIRST_KEYS = "gt:first-keys";
const MOST = 60;

export function readDone() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY_FIRST_KEYS) || "null");
    return Array.isArray(o && o.done) ? o.done.filter((x) => typeof x === "string" && x.length < 80).slice(0, MOST) : [];
  } catch { return []; }
}
/* Marks a stop done, and gives back all that are. */
export function markDone(id) {
  const done = readDone();
  if (!done.includes(id)) {
    done.push(id);
    try { localStorage.setItem(KEY_FIRST_KEYS, JSON.stringify({ done })); } catch { /* a full or closed store: the path is as it was */ }
  }
  return done;
}
