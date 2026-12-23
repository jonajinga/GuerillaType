/* Your own font file (the owner's request of 9 November 2026: "add as
 * many fonts as you can"; plans/options.md, a local font
 * file): a font from a file on the device, for the text you
 * type, kept in this browser and nowhere else, as your own background
 * picture is (own-picture.js).
 *
 * Where it lives: IndexedDB, in its own database (gt-own-font), one
 * record per profile, keyed by the profile's id. Not in the profile, so
 * it is never in a sync upload, a backup, a settings file, a preset or a
 * share link. Nothing here talks to a network: the file is read, tried
 * as a font, and kept. The profile holds only the choice
 * (preferences.typingFont "file"); a profile on another device has the
 * choice and no file, and shows the default font until one is chosen
 * there.
 *
 * What is kept: the file's bytes, its name without the extension (shown
 * in Settings, so you know which font it is), and the width of its n,
 * measured here, which the cursor and the line width need
 * (engine/typing-fonts.js, `advance`).
 *
 * Settings > Text and cursor > Typing font chooses, replaces and
 * deletes it; Delete everything, and deleting the profile, delete it
 * too. No IndexedDB (a private window in some browsers): saving fails
 * with a sentence that says so, and loading finds nothing. */

import { dbName } from "./room.js";
import { OWN_FONT_FAMILY } from "./engine/typing-fonts.js";

export const FONT_EXTENSIONS = ["woff2", "woff", "ttf", "otf"];
export const FONT_TYPE_NAMES = "WOFF2, WOFF, TTF or OTF";
export const MAX_FONT_MB = 10;

const DB_NAME = "gt-own-font";
const DB_VERSION = 1;
const STORE = "fonts";

let dbPromise = null;
function openDb() {
  if (dbPromise) return dbPromise;
  const p = new Promise((resolve, reject) => {
    let req;
    try {
      if (typeof indexedDB === "undefined" || !indexedDB) throw new Error("no IndexedDB");
      req = indexedDB.open(dbName(DB_NAME), DB_VERSION);
    } catch (e) { reject(e); return; }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Could not open the font store."));
    req.onblocked = () => reject(new Error("The font store is blocked by another tab."));
  });
  dbPromise = p;
  p.catch(() => { if (dbPromise === p) dbPromise = null; });
  return p;
}
function tx(mode, fn) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    let t, out;
    try { t = db.transaction(STORE, mode); out = fn(t.objectStore(STORE)); }
    catch (e) { reject(e); return; }
    t.oncomplete = () => resolve(out && typeof out === "object" && "result" in out ? out.result : out);
    t.onabort = t.onerror = () => reject(t.error || new Error("The font store refused the change."));
  }));
}

/* The record for a profile, or null: { id, data, name, advance, at }. */
export function loadOwnFont(profileId) {
  if (!profileId) return Promise.resolve(null);
  return tx("readonly", (store) => store.get(profileId)).then((r) => (r && r.data ? r : null)).catch(() => null);
}
export function removeOwnFont(profileId) {
  if (!profileId) return Promise.resolve(false);
  return tx("readwrite", (store) => { store.delete(profileId); }).then(() => true).catch(() => false);
}
/* Every profile's, for Delete everything. */
export function clearOwnFonts() {
  return tx("readwrite", (store) => { store.clear(); }).then(() => true).catch(() => false);
}

const extOf = (name) => (/\.([a-z0-9]+)$/i.exec(String(name || "")) || [])[1];
/* What is wrong with a file, as a sentence, or "" when it can be tried. */
export function fontFileProblem(file) {
  if (!file) return "No file was chosen.";
  const ext = (extOf(file.name) || "").toLowerCase();
  if (!FONT_EXTENSIONS.includes(ext) && !/^font\//.test(file.type || "")) return `This file is not a font this site can use. Choose a ${FONT_TYPE_NAMES} file.`;
  if (file.size > MAX_FONT_MB * 1024 * 1024) return `This font is larger than ${MAX_FONT_MB} MB. Choose a smaller file.`;
  return "";
}

/* The width of n, and whether i and m are as wide (a monospaced face),
   in the face just loaded, as fractions of the size. */
function measure(family) {
  try {
    const c = document.createElement("canvas").getContext("2d");
    c.font = `100px "${family}", monospace`;
    const w = (ch) => c.measureText(ch).width / 100;
    const n = w("n");
    return { advance: Math.round(n * 1000) / 1000, mono: Math.abs(w("i") - w("m")) < 0.01 };
  } catch { return { advance: 0.6, mono: true }; }
}

/* The face for a record, added to the page once (look.js asks for it on
   every page that shows typing). Resolves to the record's measures, or
   null when the browser would not read the font. */
let added = null;
export async function useOwnFont(rec) {
  if (!rec || typeof FontFace !== "function") return null;
  if (added && added.at === rec.at) return added.result;
  if (added && added.face) try { document.fonts.delete(added.face); } catch {}
  const face = new FontFace(OWN_FONT_FAMILY, rec.data, { display: "swap" });
  added = { at: rec.at, face, result: null };
  try {
    await face.load();
    document.fonts.add(face);
    added.result = { advance: rec.advance || measure(OWN_FONT_FAMILY).advance, name: rec.name };
    return added.result;
  } catch {
    added = null;
    return null;
  }
}
/* No font file in use: the face leaves the page. */
export function dropOwnFont() {
  if (added && added.face) try { document.fonts.delete(added.face); } catch {}
  added = null;
}

/* Read a file, try it as a font and keep it for this profile. Resolves
   to { ok: true, record } or { ok: false, message } with a sentence that
   says what happened and what to do. */
export async function saveOwnFont(profileId, file) {
  const problem = fontFileProblem(file);
  if (problem) return { ok: false, message: problem };
  let data;
  try { data = await file.arrayBuffer(); }
  catch { return { ok: false, message: "This file could not be read. Try it again, or choose another file." }; }
  /* Tried under a name of its own, so a bad file never touches the font
     in use. */
  const probe = "GT Font Check " + Date.now();
  let face;
  try {
    face = new FontFace(probe, data);
    await face.load();
    document.fonts.add(face);
  } catch {
    return { ok: false, message: `This file could not be read as a font. Choose a ${FONT_TYPE_NAMES} file.` };
  }
  const m = measure(probe);
  try { document.fonts.delete(face); } catch {}
  const name = String(file.name || "").replace(/\.[a-z0-9]+$/i, "").slice(0, 80) || "Your font";
  const record = { id: profileId, data, name, advance: m.advance > 0.1 && m.advance < 2 ? m.advance : 0.6, mono: m.mono, at: new Date().toISOString() };
  try {
    await tx("readwrite", (store) => { store.put(record); });
  } catch {
    return { ok: false, message: "This browser would not keep the font: it may be in a private window, or out of room. Try again in a normal window, or choose a smaller file." };
  }
  return { ok: true, record };
}
