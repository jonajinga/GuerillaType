/* The kinds of text a highlight can be on, and what the highlights page
   and the exports need to know of each: what to call the group, and the
   reader's address for a place in it.

   A text is named "<kind>:<id>" (highlights/fold.js). The library's
   kinds are here. Any other text the reader shows can have highlights
   too: its page mounts the reader with `kind` and `id`, and registers
   its kind here with registerSource() so the list can name it and link
   back. Wikipedia articles do this (notes/reading-features-plan.md, part
   A); until a kind is registered its highlights still work in the reader
   and are listed under "Other texts".

   Whether a kind's highlights sync is not decided here: every kind does,
   and a person's own texts' do while the text is in the account
   (fold.js, staysHere). */

const SOURCES = new Map();

export function registerSource(kind, spec) {
  if (!/^[a-z][a-z0-9-]{0,15}$/.test(kind)) throw new Error(`registerSource: "${kind}" is not a kind`);
  SOURCES.set(kind, { group: spec.group || "Other texts", order: spec.order || 50, href: spec.href || null, credit: spec.credit || null });
}

const q = (k, v) => `${k}=${encodeURIComponent(v)}`;
registerSource("book", { group: "Books", order: 1, href: (id, ch) => `/read/?${q("book", id)}&ch=${ch || 0}` });
registerSource("poem", { group: "Poems", order: 3, href: (id) => `/read/?${q("poem", id)}` });
registerSource("parable", { group: "Fables and parables", order: 4, href: (id) => `/read/?${q("parable", id)}` });
registerSource("quote", { group: "Quotes", order: 5, href: (id) => `/read/?${q("quote", id)}` });
registerSource("idiom", { group: "Idioms", order: 6, href: (id) => `/read/?${q("idiom", id)}` });
/* Wikipedia (part A): its reader address is the article's own. Its
   credit line goes with every copied or exported quote, as its license
   asks (CC BY-SA 4.0). */
registerSource("wiki", {
  group: "Wikipedia", order: 2,
  href: (id, ch) => `/read/?${q("wiki", id)}&ch=${ch || 0}`,
  credit: () => "Wikipedia, CC BY-SA 4.0",
});
/* Songs (notes/songs.md): in the reader by their id. */
registerSource("song", { group: "Songs", order: 3, href: (id, ch) => `/read/?${q("song", id)}${ch ? `&ch=${ch}` : ""}` });
/* The 1911 encyclopedia's articles (release 264): in the reader by their id. */
registerSource("eb", { group: "The 1911 encyclopedia", order: 3, href: (id, ch) => `/read/?${q("eb", id)}${ch ? `&ch=${ch}` : ""}` });
/* Self-talk lines and facts (shorts/data.js): in the reader by their id. */
registerSource("selftalk", { group: "Self-talk", order: 3, href: (id) => `/read/?${q("selftalk", id)}` });
registerSource("fact", { group: "Facts", order: 3, href: (id) => `/read/?${q("fact", id)}` });
/* Rhymes and tongue twisters (notes/rhymes.md): in the reader by their id. */
registerSource("rhyme", { group: "Rhymes", order: 3, href: (id, ch) => `/read/?${q("rhyme", id)}${ch ? `&ch=${ch}` : ""}` });
registerSource("twister", { group: "Tongue twisters", order: 3, href: (id, ch) => `/read/?${q("twister", id)}${ch ? `&ch=${ch}` : ""}` });
/* A person's own texts: on the practice page, by their id. */
registerSource("own", { group: "Your texts", order: 7, href: (id, ch) => `/practice/?${q("book", "custom:" + id)}&ch=${ch || 0}&page=0` });
registerSource("own-seg", { group: "Your texts", order: 7, href: (id, ch) => `/practice/?mode=custom&${q("custom", id)}&seg=${ch || 0}` });

/* Texts typed as books that are listed apart: a speech (src/_data/
   speeches.js) is a "book:<slug>" text like any book, read and typed
   with the same marks and place, and its highlights are found the same
   way. Only the group they are listed under differs. The highlights page
   names the speeches from /data/speeches.json. */
const BOOK_GROUPS = new Map();
export function registerBookGroup(slugs, group, order) {
  for (const slug of slugs) BOOK_GROUPS.set(String(slug), { group, order });
}

export function sourceOf(text) {
  const m = /^([a-z][a-z0-9-]{0,15}):(.+)$/.exec(String(text || ""));
  const kind = m ? m[1] : "";
  const id = m ? m[2] : "";
  const s = SOURCES.get(kind) || { group: "Other texts", order: 90, href: null, credit: null };
  if (kind === "book" && BOOK_GROUPS.has(id)) return { kind, id, ...s, ...BOOK_GROUPS.get(id) };
  return { kind, id, ...s };
}

/* The reader's address for a highlight (or a text, with ch 0). With
   `find`, the reader looks for that highlight and shows it. */
export function readerHref(text, ch, find) {
  const s = sourceOf(text);
  if (!s.href) return null;
  let href = s.href(s.id, ch);
  if (find && href.startsWith("/read/")) href += `&hl=${encodeURIComponent(find)}`;
  return href;
}
