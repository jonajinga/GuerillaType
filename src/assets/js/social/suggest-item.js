/* What a friend can suggest (release 57; plans/social.md, section 6, and
   plans/boards.md, "Releases 57 and 58"): one thing from the site, held
   as a kind and the site's own id for it, and nothing else.

     { kind: "book",  id }   a book of the library, by its slug
     { kind: "quote", id }   a quote, by its id
     { kind: "poem",  id }   a poem, by its id
     { kind: "shelf", id }   one of the library's shelves, by its id
     { kind: "theme", id }   one of the site's themes, by its id
     { kind: "test", mode, n, lang }
                             a timed or a words test, its length, and one
                             of the site's 1,000-word lists

   Shared, unchanged, by the account service (workers/api/src/social/
   suggest.ts, which keeps only what cleanItem gives back, and checks a
   test's list against the lists it has) and the site (the sheet that
   sends one, and the Inbox page that shows one). An id is only ever a
   key: the Inbox page names an item by the site's own title for it, and
   shows nothing it cannot find, so no words of the sender's reach the
   friend. Pure: no DOM. */

export const SUGGEST_KINDS = Object.freeze(["book", "quote", "poem", "shelf", "theme", "test"]);
export const TEST_TIMES = Object.freeze([15, 30, 60, 120, 300]);
export const TEST_WORDS = Object.freeze([10, 25, 50, 100]);
/* The daily cap, kept by the account service (57.1, A). */
export const SUGGEST_CAP = 5;

/* The shape of every id the site gives these: lower case, digits and
   hyphens. */
const SLUG = /^[a-z0-9][a-z0-9-]{0,119}$/;
/* The shape of a 1,000-word list's name: "en-1k", "pt-1k". */
const LIST = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})?-1k$/;

/* The item, rebuilt from its own fields, or null. `isList(lang)` may
   check a test's list against the lists there are (the account service
   passes its own); without it the shape alone is checked. */
export function cleanItem(raw, { isList } = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const kind = raw.kind;
  if (kind === "test") {
    const mode = raw.mode, n = raw.n, lang = raw.lang;
    if (mode !== "time" && mode !== "words") return null;
    if (!Number.isInteger(n) || !(mode === "time" ? TEST_TIMES : TEST_WORDS).includes(n)) return null;
    if (typeof lang !== "string" || !LIST.test(lang) || (isList && !isList(lang))) return null;
    return { kind, mode, n, lang };
  }
  if (!SUGGEST_KINDS.includes(kind) || typeof raw.id !== "string" || !SLUG.test(raw.id)) return null;
  return { kind, id: raw.id };
}

/* Where an item opens on the site. */
export function itemHref(item) {
  const it = cleanItem(item);
  if (!it) return null;
  const e = encodeURIComponent;
  switch (it.kind) {
    case "book": return `/library/${e(it.id)}/`;
    case "quote": return `/read/?quote=${e(it.id)}`;
    case "poem": return `/poetry/${e(it.id)}/`;
    case "shelf": return `/shelves/${e(it.id)}/`;
    case "test": return it.mode === "time" ? `/practice/?mode=time&duration=${it.n}&lang=${e(it.lang)}` : `/practice/?mode=words&words=${it.n}&lang=${e(it.lang)}`;
    default: return null;
  }
}

/* "English", from "en-1k". */
export function listLanguage(lang) {
  const code = String(lang || "").replace(/-1k$/, "");
  try {
    const n = new Intl.DisplayNames(["en"], { type: "language" }).of(code);
    if (n && n !== code) return n;
  } catch {}
  return code === "en" ? "English" : "";
}

/* A test in words: "60 seconds, English", "25 words, Spanish". */
export function testName(item) {
  const it = cleanItem(item);
  if (!it || it.kind !== "test") return "";
  const len = it.mode === "time"
    ? (it.n >= 300 ? `${it.n / 60} minutes` : `${it.n} seconds`)
    : `${it.n} words`;
  const lang = listLanguage(it.lang);
  return lang ? `${len}, ${lang}` : len;
}

export default { SUGGEST_KINDS, SUGGEST_CAP, cleanItem, itemHref, testName, listLanguage };
