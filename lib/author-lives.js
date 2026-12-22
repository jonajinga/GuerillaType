/* An author's life in one plain line, "1850 to 1907. English.", for the
   head of their page on /authors/ (plans/apple-sitewide.md, phase 1).

   Nothing here is a new fact. The line is read out of the author's note
   (src/_data/authorNotes.json, held by scripts/check-author-notes.mjs),
   which says when they were born and died and where they were from, so
   the line and the note under it can never disagree. A note this cannot
   read with certainty gives no line, or only the half it can read: no
   dates when the note gives one year and not the other in a way it
   knows, and no nationality unless the note opens "X was a(n) <word>"
   with a word in NATIONS.

   A DEFAULT-FREE MODULE: imported by src/_data/authorIndex.js and by
   scripts/check-author-notes.mjs. */

/* The words a note's first sentence uses for where someone was from.
   "Latin", "Christian" and the like say something else, so they are not
   here. */
const NATIONS = new Set(("English American French Irish Russian Scottish German Greek British Roman Italian Japanese Canadian "
  + "Australian Polish Athenian Swedish Norwegian Spanish Chinese Danish Lebanese Welsh Portuguese Swiss Anglo Indian "
  + "Ukrainian Arab Austrian Jamaican Finnish Omaha Colombian Filipino Czech Dutch Belgian Hungarian Florentine Persian "
  + "Yankton Dakota Mexican Brazilian Argentine Chilean Icelandic Bengali Egyptian Turkish Hebrew Syrian Cuban").split(" "));

const YEAR = String.raw`(\d{1,4})(\s+BC)?`;

/* "1850 to 1907", "about 525 to 456 BC", "106 to 43 BC", or "". */
function dates(note) {
  const t = String(note);
  const lived = t.match(new RegExp(String.raw`\blived from (about |around )?${YEAR} to (about |around )?${YEAR}`));
  if (lived) {
    const [, a1, y1, bc1, a2, y2, bc2] = lived;
    const about = a1 || a2 ? "About " : "";
    if (bc1 && !bc2) return "";
    return `${about}${y1} to ${y2}${bc2 ? " BC" : ""}`;
  }
  /* "born in London in 1882; he died in 1956", "born around 477; he was
     executed around 524": a birth year in the clause that says "born",
     a death year in the clause that says "died", "killed" or
     "executed". */
  const born = t.match(new RegExp(String.raw`\bborn\b[^.;]*?\b(?:in|about|around) (?:the year )?${YEAR}\b`));
  const died = t.match(new RegExp(String.raw`\b(?:died|was killed|was executed)\b[^.;]*?\b(in|about|around) ${YEAR}\b`));
  if (!born || !died) return "";
  const about = /\bborn\b[^.;]*?\b(?:about|around) /.test(born[0]) || died[1] !== "in" ? "About " : "";
  const bc = !!died[3];
  if (born[2] && !bc) return "";
  return `${about}${born[1]} to ${died[2]}${bc ? " BC" : ""}`;
}

/* "English", "Lebanese American", or "". */
function nation(note) {
  const m = String(note).match(/^[^.]*?\b(?:was|is) an? ([A-Z][a-z]+)(?: ([A-Z][a-z]+))?\b/);
  if (!m || !NATIONS.has(m[1])) return "";
  return m[2] && NATIONS.has(m[2]) ? `${m[1]} ${m[2]}` : m[1];
}

/* The line, or "" when the note gives neither half. */
export function lifeLine(note) {
  if (!note) return "";
  const d = dates(note), n = nation(note);
  return [d, n].filter(Boolean).map((s) => `${s}.`).join(" ");
}
