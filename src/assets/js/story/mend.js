/* A sentence to be mended (plans/stories-and-courses.md, C4). A line of a
   story may be the right form of a sentence that is at fault. Its page then
   has, for that line, `before`, the sentence as it stood, and `fault`, the
   words of it that are at fault. It stands over the line, and is never
   typed.

     mendsOf(story)           -> one for each line: { text, fault } or null
     lineAt(story, done)      -> the line that the next word is in
     named(text)              -> the text with its marks said by name
     paintMend(p, mend)       writes one into the page

   Pure functions but the last, so the gate reads the same ones. */

import { linesOf, wordsOf } from "./shape.js";

export const mendsOf = (story) => story.pages.flatMap((p) => p.lines.map((l, i) => (p.before && p.before[i] ? { text: p.before[i], fault: (p.fault || [])[i] || "" } : null)));

export function lineAt(story, done) {
  const lines = linesOf(story);
  let i = 0, n = 0;
  while (i < lines.length - 1 && n + wordsOf(lines[i]).length <= done) n += wordsOf(lines[i++]).length;
  return i;
}

/* The fault is often one mark, which most screen readers pass over in
   silence, so each mark is said. */
const NAMES = { ".": "period", ",": "comma", ";": "semicolon", ":": "colon", "?": "question mark", "!": "exclamation mark", "'": "apostrophe" };
export const named = (text) => String(text).replace(/(^|[\s(])"/g, "$1 open quote ").replace(/"/g, " close quote ").replace(/[.,;:?!']/g, (m) => ` ${NAMES[m]} `).replace(/\s+/g, " ").trim();
export const heard = (mend) => `Mend this sentence: ${named(mend.text)}.${mend.fault ? ` At fault: ${named(mend.fault)}.` : ""}`;

export function paintMend(p, { text, fault }) {
  const label = document.createElement("strong"), at = fault ? text.indexOf(fault) : -1;
  label.textContent = "Mend this:";
  p.replaceChildren(label, " ");
  if (at < 0) { p.append(text); return; }
  const u = document.createElement("u");
  u.textContent = fault;
  p.append(text.slice(0, at), u, text.slice(at + fault.length));
}
