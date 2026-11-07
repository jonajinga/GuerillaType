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
   Frost) and that indent is part of the intended formatting. */
export function poemToLines(text) {
  if (!text) return [];
  return String(text)
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/, ""))
    .filter((l) => l.trim());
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

/* The engine's target as one string, the form the run detail and the
   replay take. An array of paragraphs is joined with a single space,
   exactly as TypingEngine.start joins one. */
export function asTypedString(target) {
  return Array.isArray(target) ? target.join(" ") : String(target || "");
}
