/* A myth, a recipe, or a letter, found by its id, for the reader (release
   281; the owner's request of December 5, 2026: Read for myths, recipes
   and letters, as for poems).

   Their texts are not in one file as a poem's are: a myth or a letter is
   in one of a few files (puzzles/pd-texts.js, textShard) and a recipe in
   its chapter's file (puzzles/kinds.js). This reads the same files the
   practice page does and returns what the reader needs:

     { id, item, target, ids, hrefOf, titleOf }

   `item`  { id, title, byline, ingredients? } for reader/doc.js, itemDoc;
   `target` what the practice page types for it, so an offset in the one
            is an offset in the other;
   `ids`   the texts either side of this one come from, in their list's
            order: every myth or letter, or a recipe's own chapter.

   No page is touched when this is imported. */

import { PD_TEXTS, textShard } from "../puzzles/pd-texts.js";
import { pdRound, recipeRound, recipeChapter } from "../puzzles/kinds.js";

/* Where each one's list lives and what it is called. */
export const PD_INFO = {
  myth: { list: "/myths/", listName: "myths", one: "myth" },
  recipe: { list: "/recipes/", listName: "recipes", one: "recipe" },
  correspondence: { list: "/correspondence/", listName: "correspondence", one: "letter" },
};
export const isPdKind = (k) => Object.prototype.hasOwnProperty.call(PD_INFO, k);

const files = new Map();
function load(url) {
  if (!files.has(url)) {
    const p = fetch(url, { cache: "default" }).then((r) => {
      if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => files.delete(url));
    files.set(url, p);
  }
  return files.get(url);
}

const by = (...xs) => xs.filter((x) => x !== undefined && x !== null && x !== "").join(" · ");

/* The address of one in the reader. */
export const readUrl = (kind, id) => `/read/?${kind}=${encodeURIComponent(id)}`;

/* Null when there is no such text; throws when its file did not load. */
export async function loadPdItem(kind, id) {
  if (!isPdKind(kind) || !id) return null;
  if (kind === "recipe") {
    const n = recipeChapter(id);
    if (!n) return null;
    const index = await load("/data/recipes/index.json");
    const ch = ((index && index.chapters) || []).find((c) => c.n === n);
    if (!ch) return null;
    const file = await load(`/data/recipes/${n}.json`);
    const list = (file && file.recipes) || [];
    const rec = list.find((x) => x && x.id === id);
    const src = (index && index.source) || {};
    const round = rec ? recipeRound(rec, ch, src) : null;
    if (!round) return null;
    const titles = new Map(list.map((x) => [x.id, x.title]));
    return {
      id,
      item: { id, title: rec.title, byline: by(src.by, src.title), ingredients: rec.ingredients.length },
      target: round.text,
      ids: list.map((x) => x.id),
      hrefOf: (x) => readUrl(kind, x),
      titleOf: (x) => titles.get(x) || "",
    };
  }
  const set = PD_TEXTS[kind];
  const meta = await load(`/data/${set.dir}/meta.json`);
  const ids = (meta && meta.ids) || [];
  if (!ids.includes(id)) return null;
  const file = await load(`/data/${set.dir}/${textShard(kind, id)}.json`);
  const r = file && Object.prototype.hasOwnProperty.call(file, id) ? file[id] : null;
  const letter = kind === "correspondence";
  const source = letter ? ((meta && meta.sources) || []).find((x) => r && x.id === r.source) : (meta && meta.source) || null;
  const round = pdRound(kind, id, r, source);
  if (!round) return null;
  return {
    id,
    item: { id, title: r.title, byline: letter ? by(r.dateText, source && source.title) : by("Thomas Bulfinch", source && source.title) },
    target: round.text,
    ids,
    hrefOf: (x) => readUrl(kind, x),
    titleOf: () => "",
  };
}
