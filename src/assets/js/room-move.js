/* Moving from one room of this browser to the other (room.js).

   The adult's things are moved, never deleted. In order:
   1. the other tabs are told to go, and given a moment to finish writing;
   2. every key of the open room is copied into a database of its own and
      read back, and nothing goes on unless the copy is whole;
   3. `to` is written: from here the move can only be finished, by this
      page or by the next one to load, however this one ends;
   4. the keys are cleared and the other room's put in their place, in one
      step that no other script can come between. If the browser has no
      room for them, the open room's are put back from the copy, and
      nothing has changed.

   The copy of the room now open is then dropped, so there is always one
   of everything. */

import { KEY_LAST, KEY_ROOM, adultsOnly, fence, raw, readRoom } from "./room.js";

const DB = "gt-rooms", STORE = "rooms";
/* What belongs to the browser and not to a person: the room itself, the
   device's id, the two choices about being counted, which an adult
   makes for the whole computer, the picture books begun together, which
   anyone there may finish (story/book.js), the two names of a race at
   one keyboard (games/two/rules.js), and the counts of a child's
   letters, which the adult's page of a family reads (key-weeks.js). */
const STAYS = new Set([KEY_ROOM, KEY_LAST, "tt:device-id", "tt:count-visits", "tt:count-passages", "gt:books", "gt:two", "gt:key-weeks"]);

function db() {
  return new Promise((resolve, reject) => {
    let req;
    try { req = indexedDB.open(DB, 1); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = req.onblocked = () => reject(req.error || new Error("blocked"));
  });
}
async function run(mode, fn) {
  const d = await db();
  try {
    return await new Promise((resolve, reject) => {
      const t = d.transaction(STORE, mode, mode === "readwrite" ? { durability: "strict" } : undefined);
      const req = fn(t.objectStore(STORE));
      t.oncomplete = () => resolve(req && req.result);
      t.onerror = t.onabort = () => reject(t.error || new Error("aborted"));
    });
  } finally { d.close(); }
}
/* A room put aside: { keys: { name: text }, highlights? }. */
export const readAside = async (room) => (await run("readonly", (s) => s.get(room))) || null;
export const writeAside = (room, value) => run("readwrite", (s) => s.put(value, room));
export const dropAside = (room) => run("readwrite", (s) => s.delete(room));

export function keysNow() {
  const out = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && !STAYS.has(k)) out[k] = localStorage.getItem(k);
  }
  return out;
}
export function writeRoom(patch) {
  const next = { ...(readRoom() || { at: "own", kids: [] }), ...patch };
  for (const k of Object.keys(next)) if (next[k] === undefined || next[k] === null) delete next[k];
  /* A little space kept for this line itself, which grows while a move is
     on: a browser that is full can still put a place away. */
  if (next.to || next.leave) delete next.pad; else next.pad = " ".repeat(600);
  localStorage.setItem(KEY_ROOM, JSON.stringify(next));
  return next;
}
export const asideNames = () => run("readonly", (s) => s.getAllKeys());

/* What stands under "own" while the adult's place is open. A move marks
   what it puts there (`moved`), so a marked one is only the copy of a move
   that was cut short: the things themselves are in the browser. One with no
   mark was put aside before there were marks, and never put back, and so is
   any where nothing says that a child's place exists. Those get a name of
   their own (room-recover.js finds them), and "own" is let go only once the
   new copy has been read back. */
export async function keepStray() {
  const old = await readAside("own");
  if (!old || (old.moved && readRoom())) return;
  const have = await asideNames(), name = `stray-${Date.now()}-${have.length}`;
  await writeAside(name, old);
  const back = await readAside(name);
  if (!back || JSON.stringify(back) !== JSON.stringify(old)) { await dropAside(name).catch(() => {}); throw new Error("copy"); }
  await dropAside("own");
}
/* From the adult's place alone: with the line gone, a place put aside
   could not be found again. What may be left under "own" by then is the
   copy of a move cut short, since keepStray has kept anything else. */
export const forgetRooms = async () => { adultsOnly(); await keepStray(); localStorage.removeItem(KEY_ROOM); localStorage.removeItem(KEY_LAST); for (const room of ["child", "own"]) await dropAside(room).catch(() => {}); };
/* All of it, with what waits to be put back (room-recover.js). */
export const forgetAside = () => { adultsOnly(); return new Promise((done) => { try { const r = indexedDB.deleteDatabase(DB); r.onsuccess = r.onerror = r.onblocked = () => done(); } catch { done(); } }); };

/* The adult's notifications: the service has dropped this device once it
   knows (auth/place.ts), and until then the browser itself forgets the
   address they come to, and takes down any already showing. */
async function quietNotices() {
  try {
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if (!reg) return;
    const work = (async () => {
      for (const n of await reg.getNotifications()) n.close();
      const sub = reg.pushManager && await reg.pushManager.getSubscription();
      if (sub) await sub.unsubscribe();
    })();
    await Promise.race([work, wait(1500)]);
  } catch { /* the service's own drop stands */ }
}

const alone = (fn) => (navigator.locks && navigator.locks.request ? navigator.locks.request("gt-rooms", fn) : fn());
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* The whole of a room's keys in place of what is there, or false. */
export function put(keys) {
  try {
    for (const k of Object.keys(keysNow())) raw.remove(k);
    for (const [k, v] of Object.entries(keys)) raw.set(k, v);
  } catch { return false; }
  return Object.entries(keys).every(([k, v]) => localStorage.getItem(k) === v);
}

export const FULL = "full";
/* Steps 3 and 4 from `to` on. Safe to run again after any failure. */
export function finishMove() {
  return alone(async () => {
    const r = readRoom();
    if (!r || !r.to) return;
    const aside = await readAside(r.to), was = await readAside(r.at);
    if (!put((aside && aside.keys) || {})) {
      if (was && put(was.keys)) writeRoom({ to: undefined, then: undefined, leave: undefined });
      throw Object.assign(new Error("There is no room."), { code: FULL });
    }
    writeRoom({ ...r.then, at: r.to, to: undefined, then: undefined, leave: undefined });
    if (aside) {
      if (aside.highlights) await writeAside("highlights", aside.highlights).catch(() => {});
      await dropAside(r.to).catch(() => {});
    }
  });
}

/* `patch`: what else to write in the room's own line once it has changed. */
export async function moveTo(to, patch = {}) {
  const from = (readRoom() || { at: "own" }).at;
  if (from === to) { writeRoom(patch); return; }
  fence(from);
  writeRoom({ leave: Date.now() });
  await Promise.all([wait(300), from === "own" ? quietNotices() : null]);
  try {
    await alone(async () => {
      if (from === "own") await keepStray();
      /* The copy is compared with what is there now, not with what was
         there when it was made: something may have been written since,
         and then it is made again. From the last comparison to `to`, which
         shuts the fence, nothing else can run. */
      for (let i = 0; ; i++) {
        await writeAside(from, { keys: keysNow(), moved: true });
        const back = await readAside(from), keys = keysNow(), names = Object.keys(keys);
        if (back && Object.keys(back.keys).length === names.length && names.every((k) => back.keys[k] === keys[k])) break;
        if (i > 8) throw new Error("copy");
      }
      writeRoom({ to, then: patch });
    });
  } catch (e) { writeRoom({ leave: undefined }); throw e; }
  await finishMove();
}

/* A child's highlights that came with the profile (who-page.js), put in
   the child's own database the first time that room is open. */
export async function settleHighlights() {
  const kept = await readAside("highlights").catch(() => null);
  if (!kept) return;
  await (await import("./highlights/store.js")).importAll(kept);
  await dropAside("highlights");
}
