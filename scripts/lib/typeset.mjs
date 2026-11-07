/* The build's half of setting literature (plans/copy.md, Typography).
   The rules themselves live in src/assets/js/util/typeset.js, one copy
   for the scripts, the build and the pages; this file adds what only a
   script needs: putting back the characters a source file had. */
export * from "../../src/assets/js/util/typeset.js";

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
const ACCENT = /[\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u017F]/;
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

