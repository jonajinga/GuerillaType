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
   keys: only on literature. */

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
  return String(s).replace(/\. \. \. \./g, "....").replace(/\. \. \./g, "...");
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
  const word = (w) => w.replace(/[A-Z][A-Z'’]*/g, (x) => x.length === 1 ? x : x[0] + x.slice(1).toLowerCase());
  return m[1] + word(m[2]) + String(s).slice(m[0].length);
}

export function typesetProse(s) {
  return smartQuotes(realDashes(ellipses(s)));
}

/* openingCaps for a chapter's first paragraph, leaving alone what only
   looks like a printer's capitals: a speaker's name before a speech in
   a play ("HAMLET. To be", the library's convention; `speakers` is the
   book's source.speakers), a stage direction in parentheses, and a
   line set in capitals throughout, such as a dedication or a caption
   ("THIS BOOK Is affectionately inscribed to MY YOUNG FRIEND"), which
   has more capitals after the first run. */
export function chapterOpening(s, speakers = []) {
  const t = String(s);
  const set = openingCaps(t);
  if (set === t || /^[(\[]/.test(t)) return t;
  if ((speakers || []).flatMap((n) => [n, smartQuotes(n)]).some((n) => t.startsWith(`${n}. `) || t.startsWith(`${n}.\n`))) return t;
  /* The run openingCaps changed, and what follows it. */
  const run = t.match(/^[“‘"'(]?((?:[A-Z][A-Z'’]*\.? +)*?[A-Z][A-Z'’]+\.?)(?= +[A-Za-z]*[a-z])/);
  if (!run) return set;
  const words = run[1].trim().split(/ +/).length;
  if (words >= 3 || /\b[A-Z]{3,}\b/.test(t.slice(run[0].length, 80))) return t;
  return set;
}

/* A book's or a story's paragraphs set as literature, in place: each
   with typesetProse, and each chapter's first with chapterOpening.
   Characters change inside paragraphs; no paragraph is added, removed
   or split, so a reader's marks stay (engine/book-structure.js). Used
   by scripts/typeset-texts.mjs and by the importers, which cut and
   check the words on the flattened text first (import-standard-ebooks
   typeable) and set the result last. Idempotent. */
export function setChapters(chapters, { speakers = [] } = {}) {
  for (const ch of chapters || []) {
    (ch.paragraphs || []).forEach((p, i) => { p.text = setParagraph(p.text, { first: i === 0, speakers }); });
  }
  return chapters;
}

/* One paragraph: typesetProse, and chapterOpening for a chapter's first.
   A speech in a play keeps its speaker's name as written ("NORA. "), so
   a dash that opens the speech is set after the space, not closed up to
   the name ("NORA. —that I have"): the name and its space are how the
   word check (import-standard-ebooks bookWords) knows a speaker. */
export function setParagraph(text, { first = false, speakers = [] } = {}) {
  const t = String(text);
  /* The name as the source block keeps it (straight), or as set here. */
  const name = (speakers || []).flatMap((n) => [n, smartQuotes(n)]).filter((n) => t.startsWith(`${n}. `)).sort((a, b) => b.length - a.length)[0];
  if (name) return `${smartQuotes(name)}. ${typesetProse(t.slice(name.length + 2)).replace(/^[ \t]+/, "")}`;
  const set = typesetProse(t);
  return first ? chapterOpening(set, speakers) : set;
}

/* ── Putting back what a source file had ─────────────────────────────

   A book's paragraphs were cut from its Project Gutenberg file and
   flattened. Where the file had curly quotes, real dashes or accented
   letters, they can be put back exactly, character by character: the
   file is flattened the same way with a map from each flattened
   character to the one it came from, each paragraph is found in it,
   and the original characters are copied back. A paragraph that is not
   found is left for the rules above. */

const FLAT = {
  "“": "\"", "”": "\"", "‘": "'", "’": "'",
  "—": "-", "–": "-",
};
const ACCENT = /[\u00C0-\u017F]/;
/* Ligatures and ß stay spelled out: the manual (8.6) expands ligatures
   in English, and ß has no single plain key. */
const KEEP_FLAT = /[\u00C6\u00E6\u0152\u0153\u00DF]/;
const LIGATURES = { "\u00DF": "ss", "\u00C6": "AE", "\u00E6": "ae", "\u0152": "OE", "\u0153": "oe" };
/* The letters the old book ingest folded (scripts/ingest-books.mjs
   ACCENT_MAP): Latin-1's accented letters and a few more. Any other
   letter it kept, so the flattened source keeps it too. */
const INGEST_FOLDS = /[\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF\u017D\u017E\u016C\u016D\u014E\u014F]/;
const defaultFold = (c) => {
  if (LIGATURES[c]) return LIGATURES[c];
  if (!INGEST_FOLDS.test(c)) return c;
  const b = c.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return b || c;
};

export function sourceIndex(src, fold = defaultFold) {
  const flat = [];
  const from = [];
  let lastSpace = true;
  const text = String(src).replace(/\r\n?/g, "\n");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "_") continue;                      // Gutenberg italics marks
    if (/\s/.test(c)) {
      if (!lastSpace) { flat.push(" "); from.push(-1); }
      lastSpace = true;
      continue;
    }
    lastSpace = false;
    if (c === "…") { for (let k = 0; k < 3; k++) { flat.push("."); from.push(-1); } continue; }
    let f = FLAT[c];
    if (f === undefined && ACCENT.test(c)) f = fold(c);
    if (f === undefined) f = c;
    for (let k = 0; k < f.length; k++) { flat.push(f[k]); from.push(k === 0 ? i : -2); }
  }
  return { flat: flat.join(""), from, text };
}

/* The paragraph with the source's own characters, or null when it is
   not found at or after `start`. Returns { text, at } so the caller can
   search the next paragraph from where this one ended. */
export function restoreFrom(index, para, start = 0) {
  const p = String(para).replace(/\s+/g, " ").trim();
  if (p.length < 12) return null;
  let at = index.flat.indexOf(p, start);
  if (at < 0) at = index.flat.indexOf(p);
  if (at < 0) return null;
  let out = "";
  let restored = false;
  for (let j = 0; j < p.length; j++) {
    const k = index.from[at + j];
    // The second letter of a fold ("ae"): dropped when its source
    // letter was put back, kept when the letter stays spelled out.
    if (k === -2) { if (!restored) out += p[j]; continue; }
    restored = false;
    if (k >= 0) {
      const orig = index.text[k];
      if (orig in FLAT || (ACCENT.test(orig) && !KEEP_FLAT.test(orig))) { out += orig; restored = true; continue; }
    }
    out += p[j];
  }
  return { text: out, at: at + p.length };
}

/* What a typed text may hold: what a keyboard sends, any letter (the
   plain key types an accented one in library texts), and the dashes
   and curly quotes the plain keys type (src/assets/js/engine/
   plain-keys.js). Not "…": one glyph cannot be three keys. */
const TYPED = /^[\x20-\x7E\n\p{L}\p{M}‐-―−‘’“”⸺⸻]*$/u;
export const typedOk = (s) => TYPED.test(String(s || ""));
