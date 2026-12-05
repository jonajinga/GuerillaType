/* Fingerprint of a book's chapter structure, computed from the data
   itself rather than stamped at build time -- polish-books.mjs drops
   chapters after ingest, so a stamped field would describe a structure
   that no longer exists and every later pipeline stage would have to
   remember to refresh it.

   Reading progress is keyed "chapterIndex:paragraphId", so re-splitting
   a book moves both halves of every saved key. Measured on the chapter
   fix that introduced this: of 702,223 possible keys corpus-wide, 15.7%
   would have resolved to DIFFERENT text and 5.1% to nothing -- the
   reader would have shown paragraphs marked typed that never were. */
export function bookStructureSig(chapters) {
  const s = (chapters || []).map((c) => `${c.title}\u0000${(c.paragraphs || []).length}`).join("\u0001");
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}

/* A custom text read by chapter is a book as far as the reader is
   concerned: ?book=custom:<id>, and its progress goes into the same
   profile.bookProgress map a library book uses, under this prefix.

   The prefix lives HERE, next to the fingerprint, because three
   unrelated files have to agree about it and the cost of them
   disagreeing is silent: practice-boot.js decides where the chapters
   come from by it, custom-text.js deletes the progress by it, and
   achievements.js excludes it from every "public-domain library" badge.
   That last one is why a second copy of the string would be a bug and
   not a duplication -- a badge saying you read a library book when you
   read your own PDF is wrong, and nothing would report it. */
export const CUSTOM_BOOK_PREFIX = "custom:";

/* Six paragraphs to a page: the custom reader's page size (a text of your
   own read by chapter). engine/chapter-detect.js explains why there is one
   copy, and passes this one on. */
export const PARAS_PER_PAGE = 6;

/* A library book's pages are cut by length instead (the owner's request of
   7 November 2026), so a page of a play is not six one-line speeches and a
   page of verse is not six stanzas of twenty lines. A page takes whole
   paragraphs until it costs PAGE_COST; a paragraph costs its length, but
   each of its lines at least LINE_COST, because a short line of verse or a
   two-word speech takes a whole line of the page. A prose page comes to
   about four or five paragraphs, a page of a play to about thirty
   speeches, a page of verse to about thirty lines.

   One rule for everything that pages a library book: the book page
   (library-detail.njk, from the outline's "pages"), the practice page,
   its early first paint (typing-shell.njk keeps an ES5 copy) and the
   outline writer (scripts/lib/book-parts.mjs). check-book-reader holds
   them to it. */
export const PAGE_COST = 2000;
export const LINE_COST = 60;
export function paragraphCost(text) {
  let n = 0;
  for (const line of String(text).split("\n")) n += Math.max(line.length, LINE_COST);
  return n;
}
/* The index of the first paragraph of each page of a chapter, from its
   paragraphs' texts: [0, 5, 9, ...]. Always at least [0]. */
export function pageStarts(texts) {
  const starts = [0];
  let cost = 0;
  texts.forEach((t, i) => {
    if (i > 0 && cost >= PAGE_COST) { starts.push(i); cost = 0; }
    cost += paragraphCost(t);
  });
  return starts;
}
/* The page that holds paragraph i, given a chapter's page starts. */
export function pageOf(starts, i) {
  let k = 0;
  while (k + 1 < starts.length && starts[k + 1] <= i) k++;
  return k;
}

/* A paragraph as the blocks the typing page draws. A paragraph of verse
   (a stanza, or a speech in verse) holds its lines joined by "\n"
   (scripts/import-standard-ebooks.mjs); each line is drawn as its own
   block and crossed with one typed space, as a poem's lines are. The
   space and the "\n" are one character each, so the offsets that mark a
   paragraph typed are the same either way. Prose has no "\n" and comes
   back as it is. */
export const paragraphBlocks = (text) => (String(text).includes("\n") ? String(text).split("\n") : [String(text)]);
/* For the blocks of some paragraphs, which block runs on to a line of the
   same paragraph: [true, true, false, false] for a three-line stanza and a
   line of prose. The renderer sets such lines close together, so a stanza
   reads as a stanza and the gap comes between stanzas. */
export const lineJoins = (texts) => texts.flatMap((t) => paragraphBlocks(t).map((_, i, a) => i < a.length - 1));
export const isCustomBookSlug = (slug) =>
  typeof slug === "string" && slug.startsWith(CUSTOM_BOOK_PREFIX);
export const customBookSlug = (id) => CUSTOM_BOOK_PREFIX + String(id || "");
export const customBookId = (slug) => String(slug || "").slice(CUSTOM_BOOK_PREFIX.length);

/* A Wikipedia article is read and typed as a book too (the owner's
   answers of 7 November 2026): ?book=wiki:<lang>:<pageId>, its typed
   marks under that slug in bookProgress, its sections as chapters. Like
   a text of your own it is not the public-domain library: it earns no
   library badge (achievements.js), its runs are their own mode
   ("wikipedia"). Its pages are cut by length, as a library book's are
   (pageStarts above, from the text, since it has no outline).
   wikipedia/store.js names the slug with these. */
export const WIKI_BOOK_PREFIX = "wiki:";
export const isWikiBookSlug = (slug) =>
  typeof slug === "string" && /^wiki:[a-z]{2,3}:[1-9]\d{0,11}$/.test(slug);
/* A song (the owner's decisions of 8 November 2026): ?book=song:<id>,
   typed as a book whose one chapter (or few parts) holds its verses, its
   typed marks under that slug in bookProgress. It has no page of its own:
   the reader (/read/?song=<id>) and the practice page open it by its
   address, and its words come from the songs' files (songs/data.js). Like
   a Wikipedia article it is not the library of books: it earns no library
   badge, and its runs are their own mode ("song"). */
export const SONG_BOOK_PREFIX = "song:";
export const SONG_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const isSongBookSlug = (slug) =>
  typeof slug === "string" && slug.startsWith(SONG_BOOK_PREFIX) && slug.length <= 85 && SONG_ID.test(slug.slice(SONG_BOOK_PREFIX.length));
/* A self-talk line or a fact (shorts/data.js): ?book=selftalk:<id> or
   ?book=fact:<id>, typed as a book of one chapter and one paragraph, its
   typed marks under that slug, opened by its address in the reader
   (/read/?selftalk=<id>, /read/?fact=<id>) as a song is. Each kind's
   runs are their own mode ("selftalk", "fact"), and neither earns a
   library badge. */
export const SHORT_BOOK_KINDS = ["selftalk", "fact"];
export const shortKindOf = (slug) => {
  if (typeof slug !== "string" || slug.length > 90) return null;
  const i = slug.indexOf(":");
  const kind = i > 0 ? slug.slice(0, i) : "";
  return SHORT_BOOK_KINDS.includes(kind) && SONG_ID.test(slug.slice(i + 1)) ? kind : null;
};
export const isShortBookSlug = (slug) => shortKindOf(slug) !== null;
/* A rhyme or a tongue twister (notes/rhymes.md), each as a song is:
   ?book=rhyme:<id> or ?book=twister:<id>, read at /read/?rhyme=<id> or
   /read/?twister=<id>, its words from its kind's files
   (rhymes/data.js), its runs their own mode ("rhyme", "twister"). */
export const RHYME_ID = SONG_ID;
const RHYME_SLUG = /^(rhyme|twister):([a-z0-9]+(?:-[a-z0-9]+)*)$/;
/* "rhyme" or "twister" for such a slug, else null. */
export const rhymeKindOf = (slug) => {
  const m = typeof slug === "string" && slug.length <= 90 ? RHYME_SLUG.exec(slug) : null;
  return m && m[2].length <= 80 ? m[1] : null;
};
export const isRhymeBookSlug = (slug) => rhymeKindOf(slug) != null;
/* An article of the 1911 encyclopedia (release 264; eb1911/data.js), as
   a song is: ?book=eb:<id>, its sections the chapters, read at
   /read/?eb=<id>, its words from the encyclopedia's files, its runs
   their own mode ("encyclopedia"), and no library badge. */
export const EB_BOOK_PREFIX = "eb:";
export const EB_ID = SONG_ID;
export const isEbBookSlug = (slug) =>
  typeof slug === "string" && slug.startsWith(EB_BOOK_PREFIX) && slug.length <= 123 && EB_ID.test(slug.slice(EB_BOOK_PREFIX.length));
/* Not a library book: a text of your own, a Wikipedia article, a song,
   a rhyme, a tongue twister, a self-talk line, a fact or an article of
   the 1911 encyclopedia. */
export const isOutsideLibrarySlug = (slug) => isCustomBookSlug(slug) || isWikiBookSlug(slug) || isSongBookSlug(slug) || isRhymeBookSlug(slug) || isShortBookSlug(slug) || isEbBookSlug(slug);
