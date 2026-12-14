/* guide-compete: the topic "Compete and people" of the guide, read as text.

   Until December 2026 the topic was one part,
   src/_includes/partials/guide/accounts-leaderboards-and-public-profiles.md.
   It is now one part for each article, listed in order in
   scripts/lib/guide/map/compete-and-people.mjs, and all of them sit in
   one block of src/guide.md that is built with accounts only. A gate
   that pins a sentence of the topic reads the part that holds it:

     competePart(slug)        one article's part
     competeParts(...slugs)   those parts, in the order given, joined
     competeGuide()           every part of the topic, in guide order
                              (what the old single part was)
     competeOnlyWithAccounts(slug)
                              true when src/guide.md includes that part
                              once, inside its own accounts condition

   Paths are from the top of the repository. */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import topic from "./guide/map/compete-and-people.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (f) => readFileSync(join(ROOT, f), "utf8");
const file = (slug) => `src/_includes/partials/guide/${slug}.md`;

export const COMPETE_SLUGS = topic.groups.flatMap((g) => g.articles.map((a) => a.slug));
export const competePart = (slug) => read(file(slug));
export const competeParts = (...slugs) => slugs.map(competePart).join("\n");
export const competeGuide = () => competeParts(...COMPETE_SLUGS);
export const competeOnlyWithAccounts = (slug) => {
  /* Since W9 each accounts-only article is wrapped on its own line of
     src/guide.md (scripts/guide-all-page.mjs), so the part is only in
     the build with accounts when its include sits inside its own
     condition, and nowhere else on the page. */
  const guide = read("src/guide.md");
  const inc = `{% include "partials/guide/${slug}.md" %}`;
  const wrapped = `{% if site.accounts.enabled %}${inc}\n{% endif %}`;
  return guide.includes(wrapped) && guide.split(inc).length === 2;
};
