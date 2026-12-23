/* The whole collection of poems, for the pages (lib/poems-shared.js): how
   many there are, the poets, the shelves with their counts, and the short
   list of well-known poems on the front of /poetry/, one to a poet.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import { sharedPoems, shelfSlug } from "../../lib/poems-shared.js";
import kindFronts from "./kindFronts.js";
import { poemHref } from "../assets/js/engine/poem-id.js";

const { rows, people, poems, slugOf, forms, subjects } = sharedPoems();
const byId = new Map(rows.map((r) => [r[0], r]));

/* Chosen by hand. A name the data no longer holds is left out. */
const KNOWN = ["robert-frost--the-road-not-taken", "p-dickinson-hope-is-thing-with-feathers", "po-poe-annabel", "langston-hughes--dreams", "po-yeats-innisfree", "p-kipling-if", "po-dunbar-mask", "christina-rossetti--who-has-seen-the-wind", "p-shelley-ozymandias", "carl-sandburg--fog", "p-shakespeare-sonnet-18", "sara-teasdale--there-will-come-soft-rains", "p-blake-tyger", "walter-de-la-mare--the-listeners", "lewis-carroll--jabberwocky", "claude-mckay--if-we-must-die", "p-wordsworth-daffodils", "emma-lazarus--the-new-colossus", "john-mccrae--in-flanders-fields", "p-henley-invictus", "edward-lear--the-owl-and-the-pussy-cat", "countee-cullen--incident", "po-keats-autumn", "john-donne--death-be-not-proud-though-some-have-called-thee", "po-whitman-captain", "elizabeth-barrett-browning--how-do-i-love-thee-let-me-count-the", "p-millay-first-fig", "robert-louis-stevenson--the-swing", "po-burns-mouse", "clement-clarke-moore--a-visit-from-st-nicholas"];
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
