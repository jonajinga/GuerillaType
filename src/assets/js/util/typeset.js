/* Literature, set as the Standard Ebooks manual sets it (plans/copy.md,
   Typography; the owner's decisions of November 7, 2026).

   The texts were once flattened for typing: curly quotes made straight,
   an em dash made "--" (or, by the old book ingest, a single "-"),
   accents folded. The engine now types every one of those characters
   with its plain key (src/assets/js/engine/plain-keys.js), so the texts
   can keep them. This module puts them back:

     realDashes    "--" and " -- " to an em dash, closed up; "----" and
                   "------" to the two- and three-em dashes of a name
                   left out; a hyphen glued to a comma, semicolon,
                   colon, ! or ? (the old ingest's em dash) to an em dash
     smartQuotes   straight quotation marks and apostrophes to curly
     ellipses      ". . ." to "...", the one form typed
     openingCaps   a chapter's first word set in capitals by the printer
                   ("MARLEY was dead") into ordinary case
     typesetProse  all of the above, in that order
     restoreFrom   the characters a source file had (curly quotes, real
                   dashes, accents) put back into a text cut from it

   What stays: real hyphens inside words ("door-nail", "to-day"), the
   author's spelling, and "..." (one glyph cannot be three keys).

   Nothing here is run on code, URLs or anything a lesson teaches as
   keys: only on literature.

   This file is the one copy: the build and scripts/lib/typeset.mjs
   import it, and so do the pages that set literature for reading
   (readingForm, below). No imports, no DOM. */

export const EM = "—";
const TWO_EM = "⸺";
const THREE_EM = "⸻";

export function realDashes(s) {
  return String(s)
    .replace(/-{6}/g, THREE_EM)
    .replace(/-{4}/g, TWO_EM)
    // A name left out after its first letter ("the Bishop of D-- He
    // was"): a two-em dash, and the space after it stays.
    .replace(/\b([A-Z])--(?=[ ,.;:])/g, `$1${TWO_EM}`)
    .replace(/[ \t]*--(?!-)[ \t]*/g, EM)
    // The old book ingest made an em dash a single hyphen; glued to a
    // comma, semicolon, colon, ! or ? it can only have been a dash.
    .replace(/([,;:!?])-(?=[A-Za-z"'‘“(])/g, `$1${EM}`);
}

export function ellipses(s) {
  // Leader dots (". . . . . ." in a playbill) are left as they are.
  return String(s).replace(/(?<!\. )\. \. \. \.(?! \.)/g, "....").replace(/(?<!\. )\. \. \.(?! \.)/g, "...");
}

/* Words that begin with an apostrophe standing for missing letters. An
   apostrophe before a letter is otherwise an opening single quote. */
const ELISIONS = /^(?:tis|twas|twere|twill|twould|twixt|tween|em|im|er|ere|n|nd|cause|cos|til|till|bout|round|fore|gainst|neath|mid|midst|prentice|ave|ow|ome|appen|ead|eard|ope|ouse|uman|alf|im|is|e|ad|ere|ere's|t|s|d|ll|re|ve|m|sblood|zounds|un|uns|ee|ud|nough)\b/i;

const LETTER = /[\p{L}\p{N}]/u;
const OPENS_BEFORE = /[\s([{—–‘“/-]/;

/* Straight quotes to curly, from what is on each side. Mistakes only
   change how a mark is drawn: the plain key types either form. */
export function smartQuotes(s) {
  const a = Array.from(String(s));
  for (let i = 0; i < a.length; i++) {
    const c = a[i];
    if (c !== "'" && c !== "\"") continue;
    const prev = i > 0 ? a[i - 1] : "";
    const next = i + 1 < a.length ? a[i + 1] : "";
    const atOpen = prev === "" || OPENS_BEFORE.test(prev);
    if (c === "\"") {
      if (atOpen && next !== "" && !/\s/.test(next)) a[i] = "“";
      else if (prev === "—" && next !== "" && LETTER.test(next)) a[i] = "“";
      else a[i] = "”";
      continue;
    }
    // '
    if (LETTER.test(prev)) { a[i] = "’"; continue; }            // don't, dogs', closing
    if (atOpen && next !== "" && (LETTER.test(next) || next === "\"" || next === "“")) {
      const rest = a.slice(i + 1, i + 12).join("");
      if (/^\d/.test(rest) || ELISIONS.test(rest)) a[i] = "’";  // 'tis, '90s, 'em
      else a[i] = "‘";
      continue;
    }
    a[i] = "’";
  }
  return a.join("");
}

/* A chapter's first word, or run of words, set in capitals by the
   printer: "MARLEY was dead" to "Marley was dead", "MRS. RACHEL Lynde"
   to "Mrs. Rachel Lynde". Only when the capitals are followed by a word
   in lower case, so a sign or a shout in capitals is left alone. */
export function openingCaps(s) {
  const m = String(s).match(/^([“‘"'(]?)((?:[A-Z][A-Z'’]*\.? +)*?[A-Z][A-Z'’]+\.?)(?= +[A-Za-z]*[a-z])/);
  if (!m) return s;
  // A speaker's name in a play ("FIRST OUTLAW. Stand, sir") is set in
  // capitals on purpose: a run of capitals that ends in a period and is
  // followed by a capital is left alone.
  if (/\.$/.test(m[2]) && /^ +[A-Z]/.test(String(s).slice(m[0].length))) return s;
  const word = (w) => w.replace(/[A-Z][A-Z'’]*/g, (x) => x.length === 1 ? x : x[0] + x.slice(1).toLowerCase());
  return m[1] + word(m[2]) + String(s).slice(m[0].length);
}

export function typesetProse(s) {
  return smartQuotes(realDashes(ellipses(s)));
}

/* A text set for reading, on a page where it is read and not typed (a
   book's page, a poem's, a quote's): the typed form, with "..." set as
   the ellipsis glyph (the manual, 8.7.6.1). The practice page shows the
   typed form, where "..." is three keys. */
export function readingForm(s) {
  return typesetProse(s).replace(/\.{3}/g, "\u2026");
}

/* What a typed text may hold: what a keyboard sends, any letter (the
   plain key types an accented one in library texts), and the dashes
   and curly quotes the plain keys type (src/assets/js/engine/
   plain-keys.js). Not "…": one glyph cannot be three keys. */
const TYPED = /^[\x20-\x7E\n\p{L}\p{M}‐-―−‘’“”⸺⸻]*$/u;
export const typedOk = (s) => TYPED.test(String(s || ""));
