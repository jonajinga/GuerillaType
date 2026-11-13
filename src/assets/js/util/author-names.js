/* How a name in the data is read as the people it names: the one rule
   the build (lib/authors.js, which makes the author index and the links
   to it) and the browser (util/work-links.js, which links the names it
   shows) both follow, so a name is linked the same way everywhere.

   A credit of two or more people joined by "and" names each of them
   ("Jacob Grimm and Wilhelm Grimm"; "Alexander Hamilton, James Madison
   and John Jay"), but only when every part is a name of two words or
   more, and a part after a comma is not a title ("Alfred, Lord
   Tennyson"): "Charles and Mary Lamb" stays one credit, since
   "Charles" alone names nobody. "Traditional", "Anonymous" and the like
   name no one, and are never linked. */

export const NOT_A_PERSON = new Set(["traditional", "anonymous", "anon", "unknown", "various", "wikipedia"]);

export function splitAuthors(name) {
  const s = String(name || "").trim();
  if (!s) return [];
  if (!/\sand\s/.test(s)) return [s];
  /* "A, B and C" is three people; "William Murray, Lord Mansfield" (no
     "and") and "Alfred, Lord Tennyson" are one. */
  const ok = (parts) => parts.length > 1 && parts.every((p) => p.split(/\s+/).length >= 2);
  const byComma = s.split(/\s*,\s*(?:and\s+)?|\s+and\s+/).map((p) => p.trim()).filter(Boolean);
  if (/,/.test(s) && ok(byComma) && !byComma.some((p) => /^(Lord|Lady|Sir|Dame|Baron|Earl|Duke|the|Jr\.?|Sr\.?)\b/i.test(p))) return byComma;
  const byAnd = s.split(/\s+and\s+/).map((p) => p.trim());
  return ok(byAnd) ? byAnd : [s];
}

export const isPerson = (name) => !!String(name || "").trim() && !NOT_A_PERSON.has(String(name).trim().toLowerCase());

/* The file an author's entry is in, /data/authors/<n>.json
   (src/authors-shards.njk): a hash of the slug, so the page for one
   author reads a sixteenth of them. */
export const AUTHOR_SHARDS = 16;
export function authorShardOf(slug) {
  let h = 2166136261;
  const s = String(slug);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % AUTHOR_SHARDS;
}
