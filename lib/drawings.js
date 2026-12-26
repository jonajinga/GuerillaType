/* The small pictures of the picture stories and of the units of Subjects,
   for the pages that show many (src/picture-stories.njk, src/courses.njk).

   A drawing holds every part it will ever show, 25 to 200 KB of it, and a
   page with forty of them was 4 MB. So each cover is a picture of its own
   in each theme, src/assets/img/drawings/<key>-<theme>.webp, which a page
   asks for when it is about to be seen. `npm run drawings` makes them, and
   scripts/lib/drawings.json says which drawing each was made from: the
   gates picture-story and courses fail while one is old.

   This module runs in Node only. */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DIR = join(ROOT, "src/assets/img/drawings"), LOCK = join(ROOT, "scripts/lib/drawings.json");
export const THEMES = ["light", "dark"];
/* In pixels of the file: twice what the page shows, on a computer. */
export const SIZE = { story: [800, 600], unit: [560, 420] };

export const readLock = () => (existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, "utf8")) : {});
/* What a picture was made from: the drawing, in the state it is shown in, and its size. */
export const printOf = ({ kind, svg, css }) => createHash("sha256").update(JSON.stringify([SIZE[kind], svg, css])).digest("hex").slice(0, 12);
export const fileOf = (key, theme) => join(DIR, `${key}-${theme}.webp`);
export const isFresh = (key, drawing, lock = readLock()) => lock[key] === printOf(drawing) && THEMES.every((t) => existsSync(fileOf(key, t)));

let lock = null;
/* For a page: { w, h, light, dark }, the two addresses. A changed picture has a new one. */
export function pictureOf(key, kind) {
  lock ||= readLock();
  if (!lock[key]) throw new Error(`${key} has no small picture yet: run "npm run drawings", and commit what it makes.`);
  const [w, h] = SIZE[kind];
  return { w, h, ...Object.fromEntries(THEMES.map((t) => [t, `/assets/img/drawings/${key}-${t}.webp?v=${lock[key]}`])) };
}

/* The movements a drawing's style sheet writes and a browser would never show. "g[class]" gives every group a fade,
   and a class alone counts for less than it, so a rule for one group's movement has to name the element too: "g.sail",
   and not ".sail". The picture still came to the right place, but in one jump (found December 26, 2026). */
export const stuckMoves = (css) => (/ g\[class\]\{transition:opacity[^},]*\}/.test(css) ? [...css.matchAll(/(?:^|[}\n])\.[\w-]+-pic ((?:\.|:is\()[^{}]*)\{[^{}]*transition:[^{};]*transform/g)].map((m) => m[1]) : []);
