/* Runs kept until they can be recorded (plans/front-page-speed.md, step 1;
   the owner's decision of December 24, 2026: a run is saved whole, and
   counted once, though the line is cut after its last key).

   The recorder comes after the page does. A run that ends before it has come
   is written here at once, as the plain data the recorder reads, under the
   number the run will have in the history. The page that typed it takes it out
   as it records it (pages/practice-boot.js). One that was left, or whose page
   was closed, is recorded by the next page that opens (main.js,
   engine/held-settle.js). The number says whether it was recorded already.

   A held run: { id, at, model, link, opts, result, prefs, once, text, left,
   points }. `left`: its page has gone on, so any page may record it. */
export const HELD_KEY = "tt:held-runs";
/* A run whose page never said it was left (the browser was stopped) is taken
   after this. */
const ALONE_MS = 10 * 60000;
/* As many as are kept: more than anybody types before a line comes back. */
const MOST = 40;

export const newRunId = () => "s_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export function heldRuns() {
  try { const v = JSON.parse(localStorage.getItem(HELD_KEY) || "[]"); return Array.isArray(v) ? v.filter((h) => h && typeof h.id === "string" && h.result && typeof h.result === "object") : []; } catch { return []; }
}
function write(list) {
  try { if (list.length) localStorage.setItem(HELD_KEY, JSON.stringify(list.slice(-MOST))); else localStorage.removeItem(HELD_KEY); return true; } catch { return false; }
}
/* With no room for the keys of the run, its numbers alone. */
export function holdRun(h) {
  const rest = heldRuns().filter((x) => x.id !== h.id);
  return write([...rest, h]) || write([...rest, { ...h, model: null, result: { ...h.result, keylog: [], skillPresses: [] } }]);
}
export function dropHeld(id) { const all = heldRuns(); if (all.some((h) => h.id === id)) write(all.filter((h) => h.id !== id)); }
export function leaveHeld(id, more = {}) { write(heldRuns().map((h) => (h.id === id ? { ...h, ...more, left: true } : h))); }
export const readyToSettle = (now = Date.now()) => heldRuns().filter((h) => h.left || now - Date.parse(h.at) > ALONE_MS || !(Date.parse(h.at) <= now + ALONE_MS));
