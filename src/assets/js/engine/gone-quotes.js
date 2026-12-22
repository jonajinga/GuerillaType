/* Quotes that are no longer on the site.

   On 8 November 2026 the owner took 242 quotes off the site, because
   they are likely still under copyright in the United States
   (notes/quote-copyright-audit.md). Their ids are listed in
   src/data/quotes-removed.json, served at /data/quotes-removed.json and
   written by scripts/apply-quote-removals.mjs.

   An id is "gone" only when it is on that list: an id the site never had
   (a link typed by hand) is not called removed, and a quote added later
   is never mistaken for one taken off.

   What uses this:
     - the practice page, when a link names a gone quote: a plain
       message, and another quote to type;
     - the share page (/r/), when a shared run names one;
     - the stats page, beside a personal best set on one;
     - the quotes page, which lets go of this profile's marks on gone
       quotes (typed, read, favorite) and takes them out of its
       collections, quietly, as forgetGone() below does. */

import { getActive, updateActive } from "../profiles.js";
import { quoteIdsOf, upgradeCollection } from "./collection-items.js";

export const GONE_MESSAGE = "This quote is no longer on the site.";

let pending = null;

/* The ids taken off the site, as a Set (empty when the list cannot be
   read, so nothing is treated as gone by mistake). */
export function goneQuoteIds() {
  if (!pending) {
    pending = fetch("/data/quotes-removed.json", { cache: "default" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => new Set(d && Array.isArray(d.ids) ? d.ids.filter((x) => typeof x === "string") : []))
      .catch(() => new Set());
  }
  return pending;
}

/* Every quote id this profile still holds anything against. */
export function heldQuoteIds(p) {
  const ids = new Set();
  if (!p) return ids;
  for (const id of Object.keys((p.corpusProgress && p.corpusProgress.quote) || {})) ids.add(id);
  for (const f of Array.isArray(p.favorites) ? p.favorites : []) if (f && typeof f.id === "string") ids.add(f.id);
  for (const k of Object.keys(p.reading && typeof p.reading === "object" ? p.reading : {})) if (k.startsWith("quote:")) ids.add(k.slice(6));
  for (const c of Array.isArray(p.collections) ? p.collections : []) for (const id of quoteIdsOf(c)) ids.add(id);
  return ids;
}

/* Let go of this profile's marks on gone quotes: the typed mark, the
   read mark, the favorite, and the place in each collection. Each
   leaves the reset note its own eraser leaves, so a sync with another
   device does not bring it back. Ratings stay: they show nowhere once
   the quote is gone. Returns how many quotes were let go. */
export function forgetGone(gone) {
  const p = getActive();
  const held = [...heldQuoteIds(p)].filter((id) => gone.has(id));
  if (!held.length) return 0;
  const drop = new Set(held);
  const at = new Date().toISOString();
  updateActive((q) => {
    q.resets = { ...(q.resets || {}) };
    const note = (path) => { if (!q.resets[path] || q.resets[path] < at) q.resets[path] = at; };
    const typed = q.corpusProgress && q.corpusProgress.quote;
    if (typed) for (const id of drop) if (typed[id]) { delete typed[id]; note(`corpus:quote:${id}`); }
    if (Array.isArray(q.favorites)) {
      q.favorites = q.favorites.filter((f) => {
        if (f && drop.has(f.id)) { note(`fav:${f.id}`); return false; }
        return true;
      });
    }
    if (q.reading && typeof q.reading === "object") {
      for (const id of drop) if (q.reading[`quote:${id}`]) { delete q.reading[`quote:${id}`]; note(`read:quote:${id}`); }
      if (!Object.keys(q.reading).length) delete q.reading;
    }
    if (Array.isArray(q.collections)) {
      /* A quote's entry only: a poem may share an id's letters. */
      const gone = (e) => e && e.kind === "quote" && drop.has(e.id);
      q.collections = q.collections.map((c) => {
        const u = upgradeCollection(c);
        return u && Array.isArray(u.items) && u.items.some(gone) ? { ...u, items: u.items.filter((e) => !gone(e)) } : c;
      });
    }
    return q;
  });
  return held.length;
}
