/* Your collections: named lists of the site's texts, typed in the order
   you set. Each collection is { id, name, createdAt, items: [{ kind, id }] }
   (engine/collection-items.js): a quote, a poem, an idiom, or a parable,
   since release 44; before schema 9 a collection held quotes only, as
   `ids`, and the step moved each quote over unchanged.

   The LIST is part of the profile (profile.collections, since schema
   6): it is something a person made, so it is in an export and it
   syncs. It used to be the localStorage key tt:collections, shared by
   every profile on the device and in neither.

   Which collection is playing, and how far through, stays with the
   browser: tt:active-collection. When set, /practice/?mode=quote
   &collection=<id> goes through that collection's quotes in order, as it
   did before release 44, for an address kept from then. Type in order
   (pages/collections-boot.js) goes through every entry instead, one
   practice page to the next (collection-items.js, entryTypeHref). */

import { getCollections, saveCollections } from "../profiles.js";
import { cleanEntries, isEntry, sameEntry, COLLECTION_CAP, quoteIdsOf } from "./collection-items.js";
const KEY_ACTIVE_COLL = "tt:active-collection";
const KEY_ACTIVE_COLL_IDX = "tt:active-collection-index";

function read(k, fb) { try { return JSON.parse(localStorage.getItem(k)) ?? fb; } catch { return fb; } }
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn(e); } }

export function listCollections() { return getCollections(); }
export function getCollection(id) { return listCollections().find((c) => c.id === id) || null; }

/* A new collection, first in the list, holding `items` if given (a
   shared link saved). Returns it, or null when it could not be saved. */
export function createCollection(name, items = []) {
  const list = listCollections();
  const c = {
    id: "c_" + Math.random().toString(36).slice(2, 8),
    name: (name || "Untitled").slice(0, 80),
    createdAt: new Date().toISOString(),
    items: cleanEntries(items).slice(0, COLLECTION_CAP),
  };
  list.unshift(c);
  return saveCollections(list) ? c : null;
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

export const hasEntry = (c, entry) => !!c && Array.isArray(c.items) && c.items.some((e) => sameEntry(e, entry));

/* Adds an entry at the end. "added", "had" (already in it), "full" (at
   COLLECTION_CAP), or "" when there is no such collection, the entry is
   not one, or it could not be saved. */
export function addToCollection(collId, entry) {
  if (!isEntry(entry)) return "";
  const list = listCollections();
  const c = list.find((x) => x.id === collId);
  if (!c) return "";
  if (hasEntry(c, entry)) return "had";
  if (c.items.length >= COLLECTION_CAP) return "full";
  c.items.push({ kind: entry.kind, id: entry.id });
  return saveCollections(list) ? "added" : "";
}

export function removeFromCollection(collId, entry) {
  const list = listCollections();
  const c = list.find((x) => x.id === collId);
  if (!c) return false;
  c.items = c.items.filter((e) => !sameEntry(e, entry));
  return !!saveCollections(list);
}

export function reorderCollection(collId, fromIdx, toIdx) {
  const list = listCollections();
  const c = list.find((x) => x.id === collId);
  if (!c) return;
  if (fromIdx < 0 || fromIdx >= c.items.length) return;
  const moved = c.items.splice(fromIdx, 1)[0];
  const insertAt = Math.max(0, Math.min(c.items.length, toIdx));
  c.items.splice(insertAt, 0, moved);
  saveCollections(list);
}

/* The quotes of a collection, in order, for the older quotes-only
   address (/practice/?mode=quote&collection=<id>). */
export const collectionQuoteIds = (id) => quoteIdsOf(getCollection(id));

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
  const ids = collectionQuoteIds(getActiveCollectionId());
  if (!ids.length) return null;
  let i = getActiveIndex() + 1;
  if (i >= ids.length) i = 0;
  write(KEY_ACTIVE_COLL_IDX, i);
  return i;
}
