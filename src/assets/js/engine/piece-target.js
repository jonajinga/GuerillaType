/* The exact string the engine types for a poem or a parable, built
   from the piece as it is stored in /data/.

   Two pages need this and they have to agree to the character. The
   practice page hands the result to the engine. The /r/ page has to
   rebuild it, because a shared poem or parable run carries only its
   public id and its keystroke log, never its text (share/result-link.js
   fragmentText), and the run detail and the replay both walk that log
   against whatever string they are given. When /r/ rebuilt the text
   its own way (the poem's raw lines joined with newlines, blank stanza
   lines kept; the parable without its moral), every line break of a
   poem became a character no space could match, every stanza break
   shifted the rest of the poem one place, and a parable's moral fell
   off the end. A perfect run read as dozens of errors. So the rule
   lives here, once, and both pages import it.

   No imports: share-boot loads this on /r/, which runs nothing it does
   not need. */

/* A poem's source text, as lines the engine joins with one typed space.
   Empty lines (stanza breaks) are dropped rather than becoming blank
   paragraphs nobody can type. Lines lose trailing whitespace but keep
   leading indentation: many poems indent every other line (Keats,
   Frost) and that indent is part of the intended formatting. The first
   line loses its own: the engine passes over an indent as it comes to a
   line, and nothing comes before the first, so its spaces would have to
   be typed. */
export function poemToLines(text) {
  if (!text) return [];
  return String(text)
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/, ""))
    .filter((l) => l.trim())
    .map((l, i) => (i ? l : l.trimStart()));
}

/* A quote: one block, or its lines when it is verse (plans/copy.md,
   Typography: verse keeps its lines in quotes as in poems), typed as a
   poem is. */
export function quoteToTarget(text) {
  const t = String(text || "");
  return /\n/.test(t) ? poemToLines(t) : t;
}

/* A parable's body and its moral as the paragraphs the engine types:
   two when there is a moral, joined by one typed space, and one block
   when there is not, as for most of them. */
export function parableParts(text, moral) {
  const body = String(text || "").trim();
  return moral ? [body, String(moral).trim()] : body;
}

/* The work a piece comes from, as the typing surface and the reader
   name it: "from Aesop's Fables", not the translation and license
   credit the record carries after it, and nothing for a source that is
   only "Public domain", which names no work. The full source stays on
   the piece's own page and in the results card's Details (the owner's
   request of 7 November 2026: no credit where people type or read;
   notes/credit-placement.md). The early script in
   partials/practice/typing-shell.njk does the same; change both. */
export function workName(source) {
  const s = String(source || "").trim();
  if (/^public domain$/i.test(s)) return "";
  return s.replace(/\s*\([^()]*public domain[^()]*\)$/i, "");
}

/* The engine's target as one string, the form the run detail and the
   replay take. An array of paragraphs is joined with a single space,
   exactly as TypingEngine.start joins one. */
export function asTypedString(target) {
  return Array.isArray(target) ? target.join(" ") : String(target || "");
}
