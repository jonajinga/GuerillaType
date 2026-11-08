/* Quote collections — user-named ordered playlists of quote IDs.
   Each collection is { id, name, ids: [quoteId,...], createdAt }.

   The LIST is part of the profile (profile.collections, since schema
   6): it is something a person made, so it is in an export and it
   syncs. It used to be the localStorage key tt:collections, shared by
   every profile on the device and in neither.

   Which collection is playing, and how far through, stays with the
   browser: tt:active-collection. When set, /practice/?mode=quote
   iterates through that collection in order. */

import { getCollections, saveCollections } from "../profiles.js";
const KEY_ACTIVE_COLL = "tt:active-collection";
const KEY_ACTIVE_COLL_IDX = "tt:active-collection-index";

function read(k, fb) { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } }
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn(e); } }

export function listCollections() { return getCollections(); }
export function getCollection(id) { return listCollections().find((c) => c.id === id) || null; }

export function createCollection(name) {
  const list = listCollections();
  const c = {
    id: "c_" + Math.random().toString(36).slice(2, 8),
    name: (name || "Untitled").slice(0, 80),
    ids: [],
    createdAt: new Date().toISOString(),
  };
  list.unshift(c);
  saveCollections(list);
  return c;
}

export function renameCollection(id, name) {
  const list = listCollections();
  const c = list.find((x) => x.id === id);
  if (!c) return;
  c.name = name.slice(0, 80);
  saveCollections(list);
}

export function deleteCollection(id) {
  const list = listCollections().filter((c) => c.id !== id);
  saveCollections(list);
  if (getActiveCollectionId() === id) clearActive();
}

export function addToCollection(collId, quoteId) {
  const list = listCollections();
  const c = list.find((x) => x.id === collId);
  if (!c) return;
  if (!c.ids.includes(quoteId)) c.ids.push(quoteId);
  saveCollections(list);
}

export function removeFromCollection(collId, quoteId) {
  const list = listCollections();
  const c = list.find((x) => x.id === collId);
  if (!c) return;
  c.ids = c.ids.filter((x) => x !== quoteId);
  saveCollections(list);
}

export function reorderCollection(collId, fromIdx, toIdx) {
  const list = listCollections();
  const c = list.find((x) => x.id === collId);
  if (!c) return;
  if (fromIdx < 0 || fromIdx >= c.ids.length) return;
  const moved = c.ids.splice(fromIdx, 1)[0];
  const insertAt = Math.max(0, Math.min(c.ids.length, toIdx));
  c.ids.splice(insertAt, 0, moved);
  saveCollections(list);
}

export function setActiveCollection(id) {
  if (id) write(KEY_ACTIVE_COLL, id);
  else { try { localStorage.removeItem(KEY_ACTIVE_COLL); } catch {} }
  write(KEY_ACTIVE_COLL_IDX, 0);
}
export function clearActive() {
  try { localStorage.removeItem(KEY_ACTIVE_COLL); localStorage.removeItem(KEY_ACTIVE_COLL_IDX); } catch {}
}
export function getActiveCollectionId() { return read(KEY_ACTIVE_COLL, null); }
export function getActiveIndex() { return read(KEY_ACTIVE_COLL_IDX, 0) || 0; }
export function advanceActiveIndex() {
  const c = getCollection(getActiveCollectionId());
  if (!c) return null;
  let i = getActiveIndex() + 1;
  if (i >= c.ids.length) i = 0;
  write(KEY_ACTIVE_COLL_IDX, i);
  return i;
}
