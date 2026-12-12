/* A text's words for the account's sync (sync/keep.js), wherever the
   text is kept. Since release 4 a text is kept in the new database
   (engine/texts-db.js) once it has moved, and in the old one
   (engine/custom-store.js) until then. Sync reads and deletes through
   here so it need not know which. The four names and their answers are
   those of custom-store.js, which sync used to import.

   A text sync brings from the account is still written to the old
   database, with a record that has no `v`; it moves on its first read,
   like any other text that has not moved (engine/texts-move.js). */

import { read, KEY_CUSTOM } from "../storage.js";
import {
  idbSupported,
  getSegments as oldSegments,
  getChapters as oldChapters,
  putSegments,
  deleteSegments as oldDelete,
} from "./custom-store.js";
import { getDoc, putDoc, deleteText } from "./texts-db.js";

const moved = (id) => { const it = (read(KEY_CUSTOM, []) || []).find((x) => x && x.id === id); return !!it && it.v === 2; };

async function docOf(id) {
  if (!moved(id)) return null;
  try { return await getDoc(id); } catch { return null; }
}

/* The parts of a moved text are its paragraphs, in order. */
export async function getSegments(id) {
  const doc = await docOf(id);
  if (doc) return doc.flatMap((c) => (c.paragraphs || []).map((p) => p.text));
  return oldSegments(id);
}

export async function getChapters(id) {
  const doc = await docOf(id);
  return doc || oldChapters(id);
}

/* New words for a text that is here already (another device edited it):
   written where the text is kept, in the new database for one that has
   moved, in the old one for one that has not. */
export async function putWords(id, segments, chapters) {
  if (moved(id)) return putDoc(id, chapters);
  return putSegments(id, segments, chapters);
}

/* Both copies: a deleted text is not kept as a way back. */
export async function deleteSegments(id) {
  const [a, b] = await Promise.allSettled([oldDelete(id), deleteText(id)]);
  if (a.status === "rejected" && b.status === "rejected") throw a.reason;
  return true;
}

export { putSegments, idbSupported };
