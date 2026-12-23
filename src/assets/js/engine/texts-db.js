/* Where your texts are kept, version 2 (plans/your-texts.md, release 4).

   A NEW database, "tt-texts", beside the old one ("tt-custom",
   engine/custom-store.js). Not a new version of the old one, on
   purpose:

     - the old database is never opened for upgrade, so a tab still
       running last week's script (the service worker serves it until
       the page is reloaded) goes on reading its texts instead of
       failing on a version it does not know;
     - nothing in the old database is changed or deleted by the move,
       so every text exists twice until a later release confirms the
       move, and the old copy is the way back.

   Two stores, written together in one transaction so a text is never
   half there:

     docs   { id, chapters: [{ title, paragraphs: [{ id, text }] }] }
            The text as its paragraphs, with its chapter marks. No cut
            segments: a part to type is worked out from the paragraphs,
            so its length can change without the text being stored
            again.
     texts  the text's record (title, counts, switches), a copy of the
            one the list keeps in localStorage. The list is still read
            from localStorage, because half the site reads it without
            waiting; this copy is what brings a text back onto the list
            if the browser clears localStorage and leaves the database.

   Promise-based, and every failure is a rejection the caller reports,
   as in custom-store.js. */

import { dbName } from "../room.js";

const DB_NAME = "tt-texts";
const DB_VERSION = 1;
const DOCS = "docs";
const RECS = "texts";

let _db = null;

function openDb() {
  if (_db) return _db;
  const p = new Promise((resolve, reject) => {
    let req;
    try {
      if (typeof indexedDB === "undefined" || indexedDB === null) throw new Error("IndexedDB is not available in this browser.");
      req = indexedDB.open(dbName(DB_NAME), DB_VERSION);
    } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DOCS)) db.createObjectStore(DOCS, { keyPath: "id" });
      if (!db.objectStoreNames.contains(RECS)) db.createObjectStore(RECS, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Could not open the text database."));
    req.onblocked = () => reject(new Error("The text database is blocked by another tab."));
  });
  _db = p;
  p.catch(() => { if (_db === p) _db = null; });
  return p;
}

function tx(stores, mode, fn) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    let t, out;
    try { t = db.transaction(stores, mode); out = fn(t); }
    catch (e) { reject(e); return; }
    t.oncomplete = () => resolve(typeof out === "function" ? out() : out);
    t.onabort = t.onerror = () => reject(t.error || new Error("The text database refused the write."));
  }));
}

/* A text's words and its record, together or not at all. */
export function putText(id, chapters, record) {
  const key = String(id);
  return tx([DOCS, RECS], "readwrite", (t) => {
    t.objectStore(DOCS).put({ id: key, chapters: chapters || [] });
    if (record) t.objectStore(RECS).put({ ...record, id: key });
    return true;
  });
}

/* The words alone: the import worker writes them, and the page writes
   the record when it has made one (custom-text.js, saveText). */
export function putDoc(id, chapters) {
  return putText(id, chapters, null);
}

export function putRecord(record) {
  return tx([RECS], "readwrite", (t) => { t.objectStore(RECS).put({ ...record, id: String(record.id) }); return true; });
}

/* The chapters of one text, or null when it is not in this database. */
export function getDoc(id) {
  return tx([DOCS], "readonly", (t) => {
    const req = t.objectStore(DOCS).get(String(id));
    return () => (req.result && Array.isArray(req.result.chapters) && req.result.chapters.length ? req.result.chapters : null);
  });
}

export function deleteText(id) {
  const key = String(id);
  return tx([DOCS, RECS], "readwrite", (t) => { t.objectStore(DOCS).delete(key); t.objectStore(RECS).delete(key); return true; });
}

export function listRecords() {
  return tx([RECS], "readonly", (t) => {
    const req = t.objectStore(RECS).getAll();
    return () => (Array.isArray(req.result) ? req.result : []);
  });
}

export function listDocIds() {
  return tx([DOCS], "readonly", (t) => {
    const req = t.objectStore(DOCS).getAllKeys();
    return () => (Array.isArray(req.result) ? req.result.map(String) : []);
  });
}

export function clearAll() {
  return tx([DOCS, RECS], "readwrite", (t) => { t.objectStore(DOCS).clear(); t.objectStore(RECS).clear(); return true; });
}
