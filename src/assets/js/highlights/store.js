/* Where highlights and notes are kept: IndexedDB, in a database of their
   own (gt-highlights), one set of records per profile (the owner's
   answer 8: no set limit beyond the browser's storage). Not in the
   profile's one localStorage value, which is sized against a 5 MB origin
   quota (engine/limits.js).

   One object store, "items", keyed [profile id, record id], with an
   index on the profile. The records are highlights/fold.js's.

   Every change is announced on the window as gt:highlights-saved with
   { id: profile id, text }, so the sync engine marks the profile for
   upload (only for a text that syncs) and an open page can draw again.
   Every failure is a rejection the caller turns into a message. */

import { dbName } from "../room.js";
import { cleanRecord, fold, forSync, foldRemote, live, newId, noteId, isTextNote } from "./fold.js";

const DB_NAME = "gt-highlights";
const DB_VERSION = 1;
const STORE = "items";

let dbPromise = null;

export function supported() {
  try { return typeof indexedDB !== "undefined" && indexedDB !== null; } catch { return false; }
}

function openDb() {
  if (dbPromise) return dbPromise;
  const p = new Promise((resolve, reject) => {
    if (!supported()) { reject(new Error("This browser cannot store highlights.")); return; }
    let req;
    try { req = indexedDB.open(dbName(DB_NAME), DB_VERSION); } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const s = db.createObjectStore(STORE, { keyPath: ["p", "id"] });
        s.createIndex("p", "p", { unique: false });
      }
    };
    req.onsuccess = () => {
      const db = req.result;
      /* Delete everything, in another tab, deletes this database: let it. */
      db.onversionchange = () => { try { db.close(); } catch {} if (dbPromise === p) dbPromise = null; };
      resolve(db);
    };
    req.onerror = () => reject(req.error || new Error("The highlights could not be opened."));
    req.onblocked = () => reject(new Error("The highlights are busy in another tab. Close it, then try again."));
  });
  dbPromise = p;
  p.catch(() => { if (dbPromise === p) dbPromise = null; });
  return p;
}

function tx(mode, fn) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    let t;
    try { t = db.transaction(STORE, mode); } catch (e) { reject(e); return; }
    let out;
    try { out = fn(t.objectStore(STORE)); } catch (e) { try { t.abort(); } catch {} reject(e); return; }
    t.oncomplete = () => resolve(typeof out === "function" ? out() : out);
    t.onabort = t.onerror = () => reject(t.error || new Error("The highlight could not be saved. The browser may be out of room."));
  }));
}

const strip = (row) => { if (!row) return null; const { p, ...r } = row; return r; };

/* Every record of one profile, deletion records included. */
export function allOf(pid) {
  return tx("readonly", (s) => {
    const req = s.index("p").getAll(IDBKeyRange.only(String(pid)));
    return () => (req.result || []).map(strip);
  });
}

/* The live records of one profile, or of one text. */
export async function listFor(pid, text) {
  const all = live(await allOf(pid));
  return text ? all.filter((r) => r.text === text) : all;
}

function announce(pid, text) {
  /* `synced`: a change the profile's copy in the account may carry. Any
     text's may now, a person's own included while it is in the account
     (release 41c); the copy itself leaves out the rest (forSync). */
  try { window.dispatchEvent(new CustomEvent("gt:highlights-saved", { detail: { id: pid, text, synced: true } })); } catch {}
}

/* Save one record (a highlight or a text's note) for a profile. Stamps
   `at`; a highlight without an id gets one. Resolves to what was saved. */
export async function save(pid, rec) {
  const now = new Date().toISOString();
  const r = { ...rec, at: now };
  if (!r.id) r.id = newId();
  if (!r.made) r.made = now;
  const clean = cleanRecord(r);
  if (!clean) throw new Error("This highlight could not be saved.");
  await tx("readwrite", (s) => { s.put({ ...clean, p: String(pid) }); return true; });
  announce(pid, clean.text);
  return clean;
}

/* A text's note: an empty one is a delete. */
export function saveTextNote(pid, text, note, meta = {}) {
  if (!String(note || "").trim()) return remove(pid, { id: noteId(text), text });
  return save(pid, { ...meta, id: noteId(text), text, note });
}

/* Delete: leaves a deletion record, so the delete reaches the person's
   other devices; one of a text kept on this device only never leaves it
   (forSync). Resolves to the record as it was, for Undo. */
export async function remove(pid, rec) {
  const at = new Date().toISOString();
  const key = [String(pid), String(rec.id)];
  let was = null;
  await tx("readwrite", (s) => {
    const req = s.get(key);
    req.onsuccess = () => {
      was = req.result ? strip(req.result) : null;
      const text = (was && was.text) || rec.text;
      if (!text) return;
      s.put({ id: String(rec.id), text, at, deleted: true, p: String(pid) });
    };
    return true;
  });
  if (was || rec.text) announce(pid, (was && was.text) || rec.text);
  return was && !was.deleted ? was : null;
}

/* Undo a delete: the record again, with a new time, so it beats the
   deletion record everywhere. */
export function restore(pid, rec) {
  return save(pid, rec);
}

/* Several records at once (re-anchoring after a text changed, Import). */
export async function saveMany(pid, recs, { stamp = true } = {}) {
  const now = new Date().toISOString();
  const out = [];
  const texts = new Set();
  for (const rec of recs) {
    const c = cleanRecord(stamp ? { ...rec, at: now } : rec);
    if (c) { out.push(c); texts.add(c.text); }
  }
  if (!out.length) return [];
  await tx("readwrite", (s) => { for (const r of out) s.put({ ...r, p: String(pid) }); return true; });
  for (const t of texts) announce(pid, t);
  return out;
}

/* What this device sends to the account for a profile: the records of
   texts that sync, deletion records included (sync/engine.js).
   `inAccount`: the ids of the person's own texts that are in the account. */
export async function forAccount(pid, inAccount) {
  try { return forSync(await allOf(pid), { inAccount }); } catch { return null; }
}

/* Fold other devices' records in, in one transaction, so a highlight made
   in another tab in the meantime is not lost. Resolves to whether
   anything changed. */
export async function foldIn(pid, remoteLists) {
  const lists = (remoteLists || []).filter(Array.isArray);
  if (!lists.length) return false;
  let changed = false;
  const texts = new Set();
  await tx("readwrite", (s) => {
    const req = s.index("p").getAll(IDBKeyRange.only(String(pid)));
    req.onsuccess = () => {
      const local = (req.result || []).map(strip);
      const before = new Map(local.map((r) => [r.id, JSON.stringify(r)]));
      const merged = foldRemote(local, lists);
      const keep = new Set(merged.map((r) => r.id));
      for (const r of merged) {
        if (before.get(r.id) === JSON.stringify(r)) continue;
        s.put({ ...r, p: String(pid) });
        changed = true;
        texts.add(r.text);
      }
      /* A deletion record past its year is dropped by the fold. */
      for (const r of local) if (!keep.has(r.id)) { s.delete([String(pid), r.id]); changed = true; }
    };
    return true;
  });
  if (changed) {
    try { window.dispatchEvent(new CustomEvent("gt:highlights-folded", { detail: { id: pid, texts: [...texts] } })); } catch {}
  }
  return changed;
}

/* A profile is deleted: its highlights go with it. */
export function removeProfile(pid) {
  return tx("readwrite", (s) => {
    const req = s.index("p").getAllKeys(IDBKeyRange.only(String(pid)));
    req.onsuccess = () => { for (const k of req.result || []) s.delete(k); };
    return true;
  });
}

/* Delete everything (Settings): the whole database. */
export function clearAll() {
  return new Promise((resolve) => {
    if (!supported()) { resolve(); return; }
    const close = dbPromise ? dbPromise.then((db) => { try { db.close(); } catch {} }, () => {}) : Promise.resolve();
    dbPromise = null;
    close.then(() => {
      let req;
      try { req = indexedDB.deleteDatabase(dbName(DB_NAME)); } catch { resolve(); return; }
      req.onsuccess = req.onerror = req.onblocked = () => resolve();
    });
  });
}

/* The backup file (profiles.js exportJson): every profile's live records. */
export async function exportAll(pids) {
  const out = {};
  for (const pid of pids) {
    try {
      const list = live(await allOf(pid));
      if (list.length) out[pid] = list;
    } catch {}
  }
  return out;
}

/* And back (profiles.js importJson): folded in, so a file never undoes
   a later change made here. */
export async function importAll(map) {
  let n = 0;
  for (const [pid, list] of Object.entries(map || {})) {
    if (!Array.isArray(list)) continue;
    const clean = fold([list]).filter((r) => !r.deleted);
    if (!clean.length) continue;
    await tx("readwrite", (s) => {
      const req = s.index("p").getAll(IDBKeyRange.only(String(pid)));
      req.onsuccess = () => {
        const local = (req.result || []).map(strip);
        const merged = fold([local, clean]);
        const before = new Map(local.map((r) => [r.id, JSON.stringify(r)]));
        for (const r of merged) if (before.get(r.id) !== JSON.stringify(r)) { s.put({ ...r, p: String(pid) }); n++; }
      };
      return true;
    });
    announce(pid, clean[0].text);
  }
  return n;
}

export { isTextNote };
