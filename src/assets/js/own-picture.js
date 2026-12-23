/* Your own background picture (the owner's decision of 2 November 2026,
 * plans/options.md, section 12, item 10): a picture from a file on the
 * device, behind every page, kept in this browser and nowhere else.
 *
 * Where it lives: IndexedDB, in its own database (gt-own-picture), one
 * record per profile, keyed by the profile's id. Not in the profile, so
 * it is never in a sync upload (sync/merge.js toBlob reads the profile),
 * a backup (profiles.js exportJson), a settings file (profiles.js
 * settingsFile, which says so), a preset or a share link. Nothing in
 * this file talks to a network: the file is read and made smaller here,
 * and shown from a blob: address made in this page (backdrop.js). A
 * profile on another device, synced or imported, has the choice
 * ("own") and no picture, and shows none until one is chosen there.
 *
 * What is kept: the picture made smaller (at most MAX_SIDE pixels on its
 * long side, as WebP, or JPEG where the browser cannot write WebP), its
 * size, and a small grid of its pixels (SAMPLE_SIDE on the long side),
 * from which engine/backgrounds.js pictureExtremes() finds its lightest
 * and darkest points for the contrast plan. Not the file's name, not
 * its date, not its location data: drawing it on a canvas leaves every
 * piece of metadata behind.
 *
 * Settings > Look > Background chooses, replaces and deletes it; Delete
 * everything, and deleting the profile, delete it too. No IndexedDB (a
 * private window in some browsers): saving fails with a sentence that
 * says so, and loading finds nothing. */

export const OWN_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
export const OWN_TYPE_NAMES = "JPEG, PNG, WebP, GIF or AVIF";
export const MAX_FILE_MB = 25;
export const MAX_SIDE = 2560;
const SAMPLE_SIDE = 200;
const QUALITY = 0.86;

import { dbName } from "./room.js";

const DB_NAME = "gt-own-picture";
const DB_VERSION = 1;
const STORE = "pictures";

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
    req.onerror = () => reject(req.error || new Error("Could not open the picture store."));
    req.onblocked = () => reject(new Error("The picture store is blocked by another tab."));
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
    t.onabort = t.onerror = () => reject(t.error || new Error("The picture store refused the change."));
  }));
}

/* The record for a profile, or null: { id, blob, w, h, sample, at }. */
export function loadOwnPicture(profileId) {
  if (!profileId) return Promise.resolve(null);
  return tx("readonly", (store) => store.get(profileId)).then((r) => (r && r.blob ? r : null)).catch(() => null);
}
export const hasOwnPicture = (profileId) => loadOwnPicture(profileId).then((r) => !!r);
export function removeOwnPicture(profileId) {
  if (!profileId) return Promise.resolve(false);
  return tx("readwrite", (store) => { store.delete(profileId); }).then(() => true).catch(() => false);
}
/* Every profile's, for Delete everything. */
export function clearOwnPictures() {
  return tx("readwrite", (store) => { store.clear(); }).then(() => true).catch(() => false);
}

/* What is wrong with a file, as a sentence, or "" when it can be tried. */
export function fileProblem(file) {
  if (!file) return "No file was chosen.";
  if (!OWN_TYPES.includes(file.type)) return `This file is not a picture this site can use. Choose a ${OWN_TYPE_NAMES} file.`;
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `This picture is larger than ${MAX_FILE_MB} MB. Choose a smaller file.`;
  return "";
}

/* The file, decoded. createImageBitmap turns a photo the right way up
   from its own orientation note; an <img> is the way for a browser
   without it. */
async function decode(file) {
  if (typeof createImageBitmap === "function") {
    try { return await createImageBitmap(file, { imageOrientation: "from-image" }); } catch {}
    try { return await createImageBitmap(file); } catch {}
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}
const sizeOf = (src) => ({ w: src.naturalWidth || src.width, h: src.naturalHeight || src.height });
function canvasFor(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
const toBlob = (canvas, type) => new Promise((resolve) => {
  try { canvas.toBlob((b) => resolve(b), type, QUALITY); } catch { resolve(null); }
});

/* The pixels the contrast plan reads: every pixel of a small copy that
   is mostly opaque (where the picture is clear, the page color shows,
   and that is never a worse background than the paper itself). */
function sampleOf(src, w, h) {
  const k = Math.min(1, SAMPLE_SIDE / Math.max(w, h));
  const sw = Math.max(1, Math.round(w * k)), sh = Math.max(1, Math.round(h * k));
  const c = canvasFor(sw, sh);
  const cx = c.getContext("2d", { willReadFrequently: true });
  cx.drawImage(src, 0, 0, sw, sh);
  const d = cx.getImageData(0, 0, sw, sh).data;
  const out = new Uint8Array(sw * sh * 3);
  let n = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) continue;
    out[n++] = d[i]; out[n++] = d[i + 1]; out[n++] = d[i + 2];
  }
  return out.slice(0, n);
}

/* Read a file, make it smaller and keep it for this profile. Resolves to
   { ok: true, record } or { ok: false, message } with a sentence that
   says what happened and what to do. */
export async function saveOwnPicture(profileId, file) {
  const problem = fileProblem(file);
  if (problem) return { ok: false, message: problem };
  let src;
  try { src = await decode(file); }
  catch { return { ok: false, message: `This file could not be read as a picture. Choose a ${OWN_TYPE_NAMES} file.` }; }
  const { w: w0, h: h0 } = sizeOf(src);
  if (!(w0 > 0 && h0 > 0)) return { ok: false, message: `This file could not be read as a picture. Choose a ${OWN_TYPE_NAMES} file.` };
  const k = Math.min(1, MAX_SIDE / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
  const canvas = canvasFor(w, h);
  const cx = canvas.getContext("2d");
  cx.imageSmoothingQuality = "high";
  cx.drawImage(src, 0, 0, w, h);
  const sample = sampleOf(canvas, w, h);
  if (src.close) try { src.close(); } catch {}
  let blob = await toBlob(canvas, "image/webp");
  if (!blob || blob.type !== "image/webp") {
    /* JPEG has no clear parts: the page color under them, as on screen. */
    const flat = canvasFor(w, h);
    const fx = flat.getContext("2d");
    fx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--bg-0").trim() || "#808080";
    fx.fillRect(0, 0, w, h);
    fx.drawImage(canvas, 0, 0);
    blob = await toBlob(flat, "image/jpeg");
  }
  if (!blob) return { ok: false, message: "This browser could not make the picture smaller. Try another file." };
  const record = { id: profileId, blob, type: blob.type, w, h, sample, at: new Date().toISOString() };
  try {
    await tx("readwrite", (store) => { store.put(record); });
  } catch {
    return { ok: false, message: "This browser would not keep the picture: it may be in a private window, or out of room. Try again in a normal window, or choose a smaller picture." };
  }
  return { ok: true, record };
}
