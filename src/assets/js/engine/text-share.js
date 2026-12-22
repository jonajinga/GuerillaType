/* Add a text from another app's Share menu (release 512; plans/your-texts.md,
   finding 32). The installed app's worker (src/sw.njk) answers the share's
   POST on this device, keeps what was shared in a small database of its own,
   and sends the page to /texts/add/#shared. This file is the page's half:
   it takes the share out, once, and says what it holds. The words and the
   file never go in an address, never reach the server, and are never in the
   texts' database or the profile until Save text is pressed.

   The database is not the texts' own and holds one record under one key.
   The worker writes it before it answers, so a worker the browser stops
   between the POST and the page loses nothing. A share older than
   SHARE_MAX_AGE is dropped, never read. The names and the age below are
   copied into the worker (a classic script cannot import this file);
   scripts/check-text-share.mjs holds the two together. */

export const SHARE_DB = "gt-shared";
export const SHARE_STORE = "share";
export const SHARE_KEY = "latest";
export const SHARE_MAX_AGE = 5 * 60 * 1000;

export const SHARE_SAYS = {
  gone: "Nothing was shared, or it was already taken. Paste the text here, or choose a file.",
  failed: "The share could not be received. Share it again, or paste the text here.",
  address: "A page's address cannot be added. Copy the words from the page and paste them here.",
  words: "The words you shared are in the box. Nothing is saved until you press Save text.",
  more: "Only the first file was read. Add the others one at a time.",
};

function open() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") { reject(new Error("no database")); return; }
    const rq = indexedDB.open(SHARE_DB, 1);
    rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains(SHARE_STORE)) rq.result.createObjectStore(SHARE_STORE); };
    rq.onsuccess = () => resolve(rq.result);
    rq.onerror = () => reject(rq.error || new Error("no database"));
    rq.onblocked = () => reject(new Error("blocked"));
  });
}

/* Read the record and delete it in one transaction, so two pages cannot
   both take it. `keepFresh` leaves a record that is still young (the
   sweep on a plain visit); a taken share is always removed. */
async function takeRecord({ keepFresh = false, now = Date.now() } = {}) {
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SHARE_STORE, "readwrite");
      const store = tx.objectStore(SHARE_STORE);
      let found = null;
      const rq = store.get(SHARE_KEY);
      rq.onsuccess = () => {
        found = rq.result || null;
        const young = found && typeof found.at === "number" && now - found.at >= 0 && now - found.at <= SHARE_MAX_AGE;
        if (found && keepFresh && young) { found = null; return; }
        if (found) store.delete(SHARE_KEY);
        if (found && !young) found = null;
      };
      tx.oncomplete = () => resolve(found);
      tx.onerror = tx.onabort = () => reject(tx.error || new Error("not taken"));
    });
  } finally {
    db.close();
  }
}

/* The share, taken: the record, or null when there is none, it was taken
   already, or it is older than the limit. */
export async function takeShare(now = Date.now()) {
  try { return await takeRecord({ now }); } catch { return null; }
}

/* A plain visit to Add a text drops a share nobody took once it is past
   its age. Nothing is opened when the browser has no such database. */
export async function dropOldShare(now = Date.now()) {
  try {
    if (typeof indexedDB === "undefined" || typeof indexedDB.databases !== "function") return;
    const dbs = await indexedDB.databases();
    if (!dbs.some((d) => d.name === SHARE_DB)) return;
    await takeRecord({ keepFresh: true, now });
  } catch {}
}

const ONLY_ADDRESS = /^(?:https?:\/\/|www\.)\S+$/i;

/* What a taken share holds, for the page to act on:
   file: the first file (the rest are counted in `extra`);
   words: shared words, with the title when there was one;
   address: an address and nothing else (a browser's "share this page"
     often puts the address in the text);
   none: nothing usable.
   When there are words and an address, the words are used and the address
   is ignored. */
export function readShare(rec) {
  if (!rec || typeof rec !== "object") return { kind: "none" };
  const file = rec.file && typeof rec.file === "object" && rec.file.size > 0 ? rec.file : null;
  const words = typeof rec.text === "string" ? rec.text : "";
  const title = typeof rec.title === "string" ? rec.title.replace(/\s+/g, " ").trim() : "";
  const url = typeof rec.url === "string" ? rec.url.trim() : "";
  const extra = Math.max(0, (Number(rec.files) || 0) - 1);
  if (file) return { kind: "file", file, extra };
  if (words.trim() && !ONLY_ADDRESS.test(words.trim())) return { kind: "words", text: words, title };
  if (words.trim() || url) return { kind: "address" };
  return { kind: "none" };
}
