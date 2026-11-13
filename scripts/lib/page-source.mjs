/* page-source: the source of a page that is kept in parts, read as one
 * text.
 *
 * Three templates are a parent and its parts, one part to a file, so that
 * people working on different parts of a page do not meet in one file
 * (13 November 2026):
 *
 *   src/settings.njk          a part for each category, in
 *                             src/_includes/partials/settings/
 *   src/_includes/partials/practice/typing-shell.njk
 *                             the test bar, More, the phone sheet, Test
 *                             rules, Modifiers and the results card, in
 *                             src/_includes/partials/practice/shell/
 *   src/guide.md              a part for each section, in
 *                             src/_includes/partials/guide/
 *
 * A gate that reads one of them as text (to find a control's id, a
 * sentence, a loop) reads it through pageSource(), which puts every part
 * back where its {% include %} stands, parts of parts too. That is the
 * text the page had as one file: on the day of the split it was the old
 * file byte for byte. An include of anything else (the shared contents,
 * the live numbers) is no part of the page, and stays the tag it is.
 *
 *   pageSource(file)        the page's text, parts in place; any other
 *                           file's text as it is
 *   pageFiles(file)         the page and each of its parts, in page order
 *   sourceAt(file, index)   which file and line a place in that text is
 *                           from, for a message that names the part
 *
 * A path is given from the top of the repository ("src/guide.md"). Each
 * takes a reader as its last argument, for a gate that reads files its
 * own way (another root, line ends made the same); without one, files are
 * read as UTF-8 from this checkout.
 *
 * How an include of a part is written: on a line of its own, at the
 * margin, where the part stood. A part keeps the indent it had in the
 * page, and ends with one line break; the line break after the tag is
 * then the blank line that followed the part. A tag that ends "-%}"
 * takes the white space after it, as Nunjucks does, and "{%-" the white
 * space before it; no include needs either today. */
import { readFileSync } from "node:fs";
import { dirname, resolve, relative, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const INCLUDES = "src/_includes/";

/* Each page kept in parts, and the folder under src/_includes/ that
   holds its parts. scripts/release-check.mjs (gatesFor) has the same
   three folders: a changed part chooses the gates its page chooses. */
export const PAGES = {
  "src/settings.njk": "partials/settings/",
  "src/_includes/partials/practice/typing-shell.njk": "partials/practice/shell/",
  "src/guide.md": "partials/guide/",
};

const fromDisk = (p) => readFileSync(resolve(ROOT, p), "utf8");
const rel = (file) => (isAbsolute(file) ? relative(ROOT, file) : file).replace(/\\/g, "/").replace(/^\.\//, "");

/* A comment is skipped whole, so an include named inside one is not
   taken for a tag. */
const TAG = /\{#[\s\S]*?#\}|\{%(-?)\s*include\s+(["'])([^"']+)\2\s*(-?)%\}/g;

/* The text of `file` with the parts under `folder` in place, and where
   each run of it is from: [{ at, length, file, from }], `at` a place in
   the text and `from` the same place in the file. */
function build(file, folder, read, inside = []) {
  if (inside.includes(file)) throw new Error(`page-source: ${file} includes itself (${[...inside, file].join(" > ")})`);
  let src;
  try { src = read(file); } catch (e) {
    throw new Error(`page-source: ${inside.length ? `${inside[inside.length - 1]} includes ${file}, which` : file} cannot be read (${e.code || e.message})`);
  }
  let text = "";
  const spans = [];
  const own = (from, to) => { if (to > from) { spans.push({ at: text.length, length: to - from, file, from }); text += src.slice(from, to); } };
  let at = 0;
  for (const m of src.matchAll(TAG)) {
    const [tag, before, , name, after] = m;
    if (name === undefined || !name.startsWith(folder)) continue;
    let end = m.index;
    if (before) while (end > at && /\s/.test(src[end - 1])) end--;
    own(at, end);
    const part = build(INCLUDES + name, folder, read, [...inside, file]);
    for (const s of part.spans) spans.push({ ...s, at: s.at + text.length });
    text += part.text;
    at = m.index + tag.length;
    if (after) while (at < src.length && /\s/.test(src[at])) at++;
  }
  own(at, src.length);
  return { text, spans };
}

function page(file, read) {
  const f = rel(file);
  const folder = PAGES[f];
  if (!folder) { const text = read(f); return { file: f, text, spans: [{ at: 0, length: text.length, file: f, from: 0 }] }; }
  return { file: f, ...build(f, folder, read) };
}

/* The page's text with every part in place. A file that is not kept in
   parts is returned as it is. */
export function pageSource(file, read = fromDisk) {
  return page(file, read).text;
}

/* The page, then each of its parts in the order the page has them. A
   file that is not kept in parts is the whole list. */
export function pageFiles(file, read = fromDisk) {
  if (!PAGES[rel(file)]) return [rel(file)];
  const p = page(file, read);
  return [...new Set([p.file, ...p.spans.map((s) => s.file)])];
}

/* Where the character at `index` of pageSource(file) is written:
   { file, line }, the line counted from 1 in that file. */
export function sourceAt(file, index, read = fromDisk) {
  const p = page(file, read);
  const s = p.spans.find((x) => index >= x.at && index < x.at + x.length) || p.spans[p.spans.length - 1];
  if (!s) return { file: p.file, line: 1 };
  const upTo = s.from + Math.min(Math.max(index - s.at, 0), s.length);
  return { file: s.file, line: read(s.file).slice(0, upTo).split("\n").length };
}
