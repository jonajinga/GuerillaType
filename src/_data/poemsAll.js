/* The whole collection of poems, for the pages (lib/poems-shared.js): how
   many there are, the poets, the shelves with their counts, and the short
   list of well-known poems on the front of /poetry/, one to a poet.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import { readFileSync } from "node:fs";
import { sharedPoems, shelfSlug } from "../../lib/poems-shared.js";
import kindFronts from "./kindFronts.js";
import { poemHref } from "../assets/js/engine/poem-id.js";

const { rows, people, poems, slugOf, forms, subjects } = sharedPoems();
const byId = new Map(rows.map((r) => [r[0], r]));

/* Chosen by hand (src/data/poems-known.json: a poem's title is
   literature, which the word filter leaves alone). A name the data no
   longer holds is left out. */
const KNOWN = JSON.parse(readFileSync(new URL("../data/poems-known.json", import.meta.url), "utf8"));
const count = (has) => rows.reduce((n, r) => n + (has(r) ? 1 : 0), 0);
const card = (r) => ({ id: r[0], title: r[1], author: r[2], chars: r[7], href: poemHref(r[0]), by: slugOf(r[2]) });

export default {
  total: rows.length,
  shared: poems.length,
  poets: people.map((p) => ({ slug: p.slug, name: p.name, n: p.n, life: p.born && p.died ? `${p.born} to ${p.died}` : p.died ? `died ${p.died}` : p.born ? `born ${p.born}` : "" })),
  /* The poem the front already features is not listed a second time. */
  known: KNOWN.filter((id) => id !== kindFronts.poetry?.feature?.id).map((id) => byId.get(id)).filter(Boolean).map(card),
  subjects: subjects.map((name, i) => ({ name, slug: shelfSlug(name), n: count((r) => r[5].includes(i)) })),
  children: count((r) => r[6]),
  forms: forms.map((name, i) => ({ name, slug: shelfSlug(name), n: count((r) => r[4] === i) })).slice(1),
};
