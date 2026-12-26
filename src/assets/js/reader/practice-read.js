/* Read on the practice page (the owner's request of 2 November 2026):
   the text of a library run (a quote, idiom, poem, parable, myth,
   recipe, letter or book page) shown to read in the text's place, from where the cursor is,
   with Type this book (poem, parable...) at the top typing from the
   paragraph being read. practice-boot.js loads this
   on the first press of Read, and owns the switch: it hides the text,
   shows this, and types again from the spot it is handed back.

   The text read is the one typed: the run's own target for a quote, an
   idiom, a poem, or a parable (reader/doc.js turns it into paragraphs,
   with where each one starts), and for a book page the whole chapter it
   is in, so a person can read on past the page. A poem's stanzas and an
   item's author come from the item's file, which the practice page has
   already fetched; without it (offline, say), the run's own text and
   what the page knows about it still make a text to read. */

import { isShared, poemById, partOf } from "../engine/poem-store.js";
import { mountReader } from "./reader.js";
import { itemDoc, chapterParas, locate, practiceHref, KIND_INFO } from "./doc.js";
import { isPdKind, loadPdItem } from "./pd-items.js";

async function itemFor(kind, id, part) {
  /* A poem from the shared files, and the part of it being typed. */
  if (kind === "poem" && isShared(id)) return poemById(id).then((p) => partOf(p, part)).catch(() => null);
  /* A myth, a recipe, or a letter is in files of its own (pd-items.js). */
  if (isPdKind(kind)) {
    try { const got = await loadPdItem(kind, id); return got ? got.item : null; } catch { return null; }
  }
  const info = KIND_INFO[kind];
  if (!info || !id) return null;
  try {
    const r = await fetch(info.file, { cache: "default" });
    if (!r.ok) return null;
    const all = await r.json();
    return Array.isArray(all) ? all.find((x) => x && x.id === id) || null : null;
  } catch {
    return null;
  }
}

/* Is the cursor where the text begins, nothing typed? The reader then
   marks no place: a mark before the first word looked like a typing
   cursor in the text being read. */
function atStart(at, c) {
  return !(Number(at) > 0) && c.para === 0 && !(c.part > 0) && !(c.char > 0);
}

/* ctx:
     host        the element to draw into (#tt-read)
     kind, id    the text: an item's id, or a book's slug
     full        the whole target of the run (an item, or a book page or
                 paragraph)
     at          where the cursor is in `full`
     meta        what the page knows of the item (author, title, meaning)
     book        { title, author, chapters: [{ title, n }], sig, ch,
                   page, paraId, load(ch) }
     onTypeFrom  (spec) => the page types from there
     readAs      { kind, id } the place is kept under, when it is not the
                 book's own ("wiki" for a Wikipedia article)
   Returns the reader (reader.js), or null when there is nothing to read. */
export async function openRead(ctx) {
  const { host, kind, id } = ctx;
  if (kind === "book") {
    const b = ctx.book;
    const texts = await b.load(b.ch);
    if (!texts) return null;
    const paras = chapterParas(texts, id);
    let cursor = null;
    if (b.page != null) {
      const onPage = paras.filter((p) => p.page === b.page);
      if (onPage.length) {
        const hit = locate(onPage, ctx.at);
        cursor = { ch: b.ch, para: onPage[hit.para].idx, part: 0, char: hit.char };
      }
    } else {
      const i = paras.findIndex((p, k) => `p${k}` === b.paraId || (texts[k] && texts[k].id === b.paraId));
      if (i >= 0) cursor = { ch: b.ch, para: i, part: 0, char: Math.min(ctx.at || 0, paras[i].parts[0].text.length) };
    }
    if (cursor) cursor.atStart = atStart(ctx.at, cursor);
    /* A Wikipedia article keeps its place as the article's
       (ctx.readAs, "wiki" and "<lang>:<pageId>"), as the reader page does. */
    const as = ctx.readAs || { kind: "book", id };
    const reader = mountReader(host, {
      kind: as.kind,
      id: as.id,
      heading: 0,
      /* A Wikipedia article's chapters are its pages. */
      book: { slug: id, title: b.title, author: b.author, chapters: b.chapters, sig: b.sig, load: b.load, unit: as.kind === "wiki" ? "page" : "chapter" },
      open: cursor ? { ch: b.ch, para: cursor.para } : { ch: b.ch, para: 0 },
      quietChapter: b.ch,
      cursor,
      focusOpen: true,
      hrefFor: (s) => practiceHref("book", id, s.at, { ch: s.ch, page: s.page }),
      onTypeFrom: ctx.onTypeFrom,
    });
    await reader.opened;
    return reader;
  }
  const item = (await itemFor(kind, id, ctx.meta && ctx.meta.part)) || {
    id,
    text: Array.isArray(ctx.full) ? ctx.full.join("\n") : String(ctx.full || ""),
    title: (ctx.meta && ctx.meta.title) || "",
    author: ctx.meta && ctx.meta.author,
    year: ctx.meta && ctx.meta.year,
    source: ctx.meta && ctx.meta.source,
    meaning: ctx.meta && ctx.meta.meaning,
    moral: ctx.meta && ctx.meta.moral,
    moralSource: ctx.meta && ctx.meta.moralSource,
  };
  const doc = itemDoc(kind, item, ctx.full);
  /* The title is already above, in the page's own title row. */
  doc.title = "";
  const hit = locate(doc.paras, ctx.at);
  hit.atStart = atStart(ctx.at, hit);
  const reader = mountReader(host, {
    kind,
    id,
    heading: 0,
    doc,
    open: { para: hit.para },
    cursor: hit,
    focusOpen: true,
    hrefFor: (s) => practiceHref(kind, id, s.at),
    onTypeFrom: ctx.onTypeFrom,
  });
  await reader.opened;
  return reader;
}
