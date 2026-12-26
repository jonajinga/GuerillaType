/* One name, one text. A passage of dialogue is known by its text's slug
   (scripts/lib/dialogue.mjs), so a book and a story of one name would
   share their ids: the book Time and the Gods took the story's, and two
   of the rated passages pointed into the wrong text (December 26, 2026).
   No slug may stand in two of these folders. The programs that bring a
   text in ask here first; `book-drafts` holds the data to it. A poem's
   id begins with its poet, so it cannot meet one. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DATA = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../src/data");
export const FOLDERS = ["books", "stories", "plays", "speeches"];
const has = (kind, slug) => fs.existsSync(path.join(DATA, kind, `${slug}.json`));

/* Refuses a slug that a text of another kind has. */
export function freeSlug(slug, kind) {
  const other = FOLDERS.find((f) => f !== kind && has(f, slug));
  if (other) throw new Error(`the slug "${slug}" is taken: src/data/${other}/${slug}.json has it. Give this one another.`);
  return slug;
}

/* Every slug that stands in two folders, as "slug (books, stories)". */
export function sharedSlugs(at = DATA) {
  const where = new Map();
  for (const f of FOLDERS) for (const n of fs.readdirSync(path.join(at, f))) if (n.endsWith(".json")) { const s = n.slice(0, -5); where.set(s, [...(where.get(s) || []), f]); }
  return [...where].filter(([, l]) => l.length > 1).map(([s, l]) => `${s} (${l.join(", ")})`);
}
