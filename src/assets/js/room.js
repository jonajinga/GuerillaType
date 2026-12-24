/* Which room of this browser is open (plans/families.md, "The lock").

   On a computer that people share, an adult may make a place for a child.
   The browser then has two rooms: "own", the adult's, and "child". Every
   key this site keeps in localStorage belongs to the room it was written
   in, and changing rooms moves them all aside at once (room-move.js). So
   a page in a child's place finds only the child's own things, and no
   page has to remember not to look at the adult's.

   This file holds only what every page may need. It loads nothing. */

export const KEY_ROOM = "gt:room";

/* { at: "own" | "child", to?, leave?, who: { user, handle }, salt?, ref?,
     owed?, kids: [{ id, name }] }, or null where nobody has made a
   child's place, which is almost everywhere. */
export function readRoom() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY_ROOM) || "null");
    return r && (r.at === "own" || r.at === "child") ? { ...r, kids: Array.isArray(r.kids) ? r.kids : [] } : null;
  } catch { return null; }
}

/* The room this page was drawn for (html[data-child], set by the layout's
   first script), which is not always the one now open: a page of the
   adult's may still be finishing something as its place is put away. */
export const pageRoom = () => (typeof document !== "undefined" && document.documentElement?.hasAttribute?.("data-child") ? "child" : "own");
export const inChildRoom = () => pageRoom() === "child";
/* Whether an act that reaches past one place must be refused: on a page of
   a child's place, on one of the adult's still open while a child's is, and
   while a move is on. The acts themselves ask, so it holds however one was
   begun: a button, the command line, another tab. */
export const childsPlace = () => { const r = readRoom(); return inChildRoom() || !!(r && (r.at === "child" || r.to)); };
export const NOT_HERE = "That is not part of a child's place.";
export function adultsOnly() { if (childsPlace()) throw Object.assign(new Error(NOT_HERE), { code: "child" }); }

/* The fence. A page may write in localStorage only while its own room is
   open and no move is on. So a sync that ends a moment too late, in this
   tab or another, cannot put the adult's things back among the child's.
   Only the move itself writes past it (raw; room-move.js), and only the
   room's own line, gt:room, is outside it. main.js puts it up on every
   page of a browser with a child's place, and on a page already open the
   moment the first is made. */
const store = typeof Storage === "undefined" ? null : { set: Storage.prototype.setItem, remove: Storage.prototype.removeItem, clear: Storage.prototype.clear };
export const raw = {
  set: (k, v) => store.set.call(localStorage, k, v),
  remove: (k) => store.remove.call(localStorage, k),
};
let fenced = false;
export function fence(at = pageRoom()) {
  if (fenced || !store) return;
  fenced = true;
  const open = () => { const r = readRoom(); return r ? r.at === at && !r.to : at === "own"; };
  const may = (area, k) => area !== localStorage || String(k).startsWith(KEY_ROOM) || open();
  Storage.prototype.setItem = function (k, v) { if (may(this, k)) store.set.call(this, k, v); };
  Storage.prototype.removeItem = function (k) { if (may(this, k)) store.remove.call(this, k); };
  Storage.prototype.clear = function () { if (may(this, "")) store.clear.call(this); };
}

/* The name of a database in this page's room. Texts, replays,
   highlights, and pictures are kept in databases, which cannot be moved
   aside, so a child's place has its own of each. */
export const dbName = (base) => (inChildRoom() ? `${base}-child` : base);

/* An adult's place is put away by itself after this long with no key
   pressed, no press, and no scrolling. */
export const IDLE_MS = 30 * 60 * 1000;
export const KEY_LAST = "gt:room-last";
