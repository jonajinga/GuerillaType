/* The cover pictures of books, short stories and parables: which picture
   an item has, and the sizes it is shown at. One module for the build
   (eleventy.config.js, the `cover` filter; src/_data/covers.js, the
   credits on /license/) and the gate (scripts/check-covers.mjs).

   The record is scripts/lib/covers.json, written by
   scripts/fetch-covers.mjs with the source, artist, date and license
   basis of every picture. A book or a story finds its picture by the
   Standard Ebooks repository it is typed from, so a cover follows the
   edition, and the stories of one collection share its cover. A parable
   finds its picture in the record's `parables` map. An item with no
   picture has none: the page and the list show no image in its place,
   and `noCoverReason` says why.

   Each picture is one AVIF, shown on its page and, chosen in Settings,
   behind the page as a background; the lists draw its thumbnail from a
   sheet (lib/cover-sheets.js). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dataHref } from "./data-origin.js";

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../scripts/lib/covers.json");

export function loadCovers() {
  try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return { images: {}, parables: {} }; }
}

/* The sizes in CSS pixels. A cover on its page is 120 by 180; in a list,
   32 by 48. An Aesop picture keeps its own shape, at most 200 on its
   longer side, and is a square of 40 in a list. */
export const SHOW = { page: [120, 180], thumb: [32, 48], art: 200, artThumb: [40, 40] };

/* The key of an item's picture in the record, or "". A picture is on
   the site once it is cut: its file and its cell are written. */
export function keyOf(item, covers) {
  if (!item) return "";
  const key = item.id && covers.parables[item.id] ? covers.parables[item.id] : repoOf(item);
  const r = key ? covers.images[key] : null;
  return r && r.avif && r.cell ? key : "";
}

/* Why an item has no picture, or "" when it has one. The gate
   (check-covers.mjs) holds every item without one to a reason here. */
export function noCoverReason(item, kind, covers) {
  if (keyOf(item, covers)) return "";
  if (kind === "parable") return "no picture of this fable in Rackham's 1912 edition or Winter's 1919 one, matched by its title";
  if (repoOf(item)) return "its Standard Ebooks edition's cover is not fetched yet (node scripts/fetch-covers.mjs)";
  return "typed from Project Gutenberg, which has no public-domain cover for it";
}

/* The Standard Ebooks repository an item is typed from, or "". */
export function repoOf(item) {
  if (!item) return "";
  if (item.source && typeof item.source === "object" && item.source.name === "Standard Ebooks" && item.source.repository) {
    return String(item.source.repository).split("/").pop();
  }
  const m = /^Standard Ebooks, ([^,]+),/.exec(item.sourceRef || "");
  return m ? m[1] : "";
}

/* The picture of an item, with the sizes to show it at, or null. */
export function coverOf(item, covers) {
  const key = keyOf(item, covers);
  const r = key ? covers.images[key] : null;
  if (!r) return null;
  const art = r.source !== "Standard Ebooks";
  let pageSize, thumbSize;
  if (art) {
    const s = SHOW.art / Math.max(r.width, r.height);
    pageSize = [Math.round(r.width * s), Math.round(r.height * s)];
    thumbSize = SHOW.artThumb;
  } else {
    pageSize = SHOW.page;
    thumbSize = SHOW.thumb;
  }
  /* The file's address begins with the data host in the production
     build (lib/data-origin.js); the record keeps the site's path. */
  return { key, ...r, avif: dataHref(r.avif), art, pageSize, thumbSize };
}
