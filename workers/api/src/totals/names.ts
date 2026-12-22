import { BOOKS, LAYOUTS, LISTS, MODES, TEXTS } from "./site-names.js";

/* The names the site has (site-names.ts, written from its data by
   scripts/build-site-names.mjs). A record's mode, list or layout that is
   not one of them counts as "other", so a run is never lost; a text or a
   passage that is not one is left out. The sets are built once an
   isolate, on first use. */
const setOf = (words: string) => { let s: Set<string> | null = null; return () => (s ??= new Set(words.split(" "))); };
const modes = setOf(MODES), lists = setOf(LISTS), layouts = setOf(LAYOUTS), texts = setOf(TEXTS);

let books: Map<string, { chapters: number; paras: number }> | null = null;
function bookMap() {
  if (!books) {
    books = new Map();
    for (const b of BOOKS.split(" ")) {
      const [slug, chapters, paras] = b.split(":");
      books.set(slug!, { chapters: Number(chapters), paras: Number(paras) });
    }
  }
  return books;
}

export const isKnownText = (key: string): boolean => texts().has(key);
export const isKnownBook = (slug: string): boolean => bookMap().has(slug);
export function isKnownPassage(slug: string, ch: number, para: number): boolean {
  const b = bookMap().get(slug);
  return !!b && ch < b.chapters && para < b.paras;
}

/* A record already found well formed (engine/site-totals.js, recordRows)
   with only names the site has. */
export function knownNames(rec: Record<string, unknown>): Record<string, unknown> {
  const out = { ...rec };
  const name = (f: string, set: Set<string>) => { if (typeof out[f] === "string" && !set.has(out[f] as string)) out[f] = "other"; };
  name("m", modes()); name("l", lists()); name("k", layouts());
  if (typeof out.t === "string" && !isKnownText(out.t)) delete out.t;
  return out;
}
