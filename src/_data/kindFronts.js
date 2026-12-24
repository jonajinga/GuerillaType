/* The top of each kind's list in the Library, the Apple way
   (plans/apple-sitewide.md, "Every page", family C; the board's
   artboards C1 and C3): under the large title and the search, a shelf of
   covers where the kind has pictures, or one featured piece where it has
   none, then the whole list (partials/kind-front.njk draws it).

   Nothing here is new data. A shelf is the texts of one of the list's
   own filters (its See all opens the list with that filter chosen), one
   text for each picture (the stories of one collection share its cover,
   and a row of the same cover says nothing), SHOWN of them taken at even
   steps through the list's own order. A shelf with fewer than MIN
   pictures is left out. A featured piece is a well-known one the owner's
   lists already hold, named below by its id; a name the data no longer
   has falls back to the list's first piece, so the build never shows a
   piece that is not there.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import stories from "./stories.js";
import plays from "./plays.js";
import parables from "./parables.js";
import speeches from "./speeches.js";
import poems from "./poems.js";
import { poemDays } from "../../lib/poems-shared.js";
import { poemHref } from "../assets/js/engine/poem-id.js";
import songs from "./songs.js";
import rhymes from "./rhymes.js";
import { loadCovers, coverOf } from "../../lib/covers.js";

const SHOWN = 12;
const MIN = 6;
const covers = loadCovers();

/* One text for each picture, at even steps through the list. */
function pick(items, card) {
  const seen = new Set();
  const cards = [];
  for (const it of items) {
    const cv = coverOf(it, covers);
    /* A title that is itself a quotation ("Allez!") would carry two
       pairs of quotation marks on a card. */
    if (!cv || !cv.avif || seen.has(cv.avif) || /^[“"‘']/.test(String(it.title || ""))) continue;
    seen.add(cv.avif);
    cards.push(card(it, cv.avif));
  }
  if (cards.length <= SHOWN) return cards;
  return Array.from({ length: SHOWN }, (_, i) => cards[Math.floor((i * cards.length) / SHOWN)]);
}

function shelf(id, name, all, items, card, art = false) {
  const cards = pick(items, card);
  /* A shelf whose cards share one author names them on none: "Aesop"
     under every fable said one fact again and again (the card rules,
     the owner's of 9 December 2026). */
  if (cards.length > 1 && cards.every((c) => c.by && c.by === cards[0].by)) for (const c of cards) c.by = "";
  return cards.length >= MIN ? { id, name, all, art, cards } : null;
}

/* A story's, a scene's and a fable's title is in quotation marks on a
   card, a whole play's in italics (the Standard Ebooks rule,
   plans/copy.md). */
const storyShelf = shelf("stories-short", "Under 2,500 words", "/stories/?length=short",
  stories.filter((s) => s.wordCount < 2500),
  (s, cover) => ({ id: s.slug, title: s.title, by: s.author, href: s.permalink, work: false, cover }));
const playShelf = shelf("plays-scenes", "Scenes", "/plays/?whole=scene",
  plays.filter((p) => p.scene),
  (p, cover) => ({ id: p.slug, title: p.title, by: p.author, href: p.permalink, work: false, cover }));
const parableShelf = shelf("parables-short", "Under 600 characters", "/parables/?length=short",
  parables.filter((p) => String(p.text || "").length < 600),
  (p, cover) => ({ id: p.id, title: p.title, by: "Aesop", href: `/parables/${p.id}/`, work: false, cover }), true);

/* The first of `ids` the data holds, or the list's first piece. */
const find = (list, key, ids) => ids.map((id) => list.find((x) => x[key] === id)).find(Boolean) || list[0] || null;

const sp = find(speeches, "slug", ["gettysburg-address"]);
/* The poem of the day the site is built; pages/poems-boot.js puts the
   reader's own day in its place. */
const builtOn = new Date().toISOString().slice(5, 10);
const po = poemDays().days.get(builtOn) || find(poems, "id", ["p-shelley-ozymandias", "p-blake-tyger"]);
const so = find(songs, "id", ["auld-lang-syne"]);
const rh = find(rhymes, "id", ["humpty-dumpty", "jack-and-jill"]);
/* When a song or a rhyme is dated, as its list row says it. */
const when = (it) => (it.yearIs === "written" ? `written by ${it.year}` : it.yearIs === "collection" ? `published ${it.year}` : String(it.year || ""));
const opening = (first) => { const t = String(Array.isArray(first) ? first[0] || "" : first || ""); return t.length > 220 ? t.slice(0, 220).replace(/\s+\S*$/, "") + "…" : t; };
const firstLines = (text, n) => String(text || "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, n).join("\n");

export default {
  stories: storyShelf ? { shelf: storyShelf } : {},
  plays: playShelf ? { shelf: playShelf } : {},
  parables: parableShelf ? { shelf: parableShelf } : {},
  speeches: sp ? { feature: {
    id: sp.slug, title: sp.title, by: `${sp.author}, ${sp.dateText}`, line: opening(sp.first), href: sp.permalink,
    type: `/practice/?book=${sp.slug}`, read: `/read/?book=${sp.slug}&zen=1`,
  } } : {},
  poetry: po ? { feature: {
    id: po.id, day: builtOn, over: "Poem of the day", title: po.title, by: po.author, line: firstLines(po.text, 2), href: poemHref(po.id),
    type: `/practice/?mode=poem&pid=${po.id}&from=poem`, read: `/read/?poem=${po.id}&zen=1`,
  } } : {},
  songs: so ? { feature: {
    id: so.id, title: so.title, by: [so.writer, when(so)].filter(Boolean).join(", "), line: opening(so.first), href: `/read/?song=${so.id}`,
    type: `/practice/?book=song:${so.id}`, read: `/read/?song=${so.id}`,
  } } : {},
  rhymes: rh ? { feature: {
    id: rh.id, title: rh.title, by: [rh.writer, when(rh)].filter(Boolean).join(", "), line: opening(rh.first), href: `/read/?rhyme=${rh.id}`,
    type: `/practice/?book=rhyme:${rh.id}`, read: `/read/?rhyme=${rh.id}`,
  } } : {},
};
