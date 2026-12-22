/* The clutter a scan leaves in text that was pasted or read from a
   plain-text file: running heads repeated on every page, page numbers on
   lines of their own, and a table of contents with dot leaders. A PDF has
   these taken out as it is read (import-parsers.js, stripRunningLines);
   a paste and a .txt file had no such step (plans/your-texts.md, hard
   test of December 12, 2026).

   It is cautious, and it works only where the evidence is plain. A line
   counts only when it stands alone between blank lines:

     Running head   the same short line, or the same line with a number
                    that changes, at least 3 times, spread through the
                    text; two such lines that alternate (one on the left
                    pages, one on the right) are two repeated lines. A
                    chapter heading ("Chapter 3"), a line that ends a
                    sentence and a line with no letters (a "* * *" break)
                    are never a running head. A line at the very start of
                    the text, a title, is kept.
     Page numbers   a number alone on its line (12, - 12 -, Page 12),
                    at least 3 of them, rising through the text, with a
                    good deal of text between one and the next.
     Dot leaders    a line that ends in dots and a number ("Anchor .... 7"),
                    3 or more together (a blank line between is allowed).

   The caller runs this only on prose, and only when the cleanup switch is
   on. Verse, code and a list are never touched. Pure: no DOM, no storage.
   Returns { text, total, changes: [{ id, label, count, clutter: true }] },
   `total` counting the lines taken out. Running it again on its own
   result changes nothing. */

export const CLUTTER_LABELS = {
  heads: "Running heads repeated on every page taken out",
  folios: "Page numbers on lines of their own taken out",
  leaders: "Contents lines with dots and page numbers taken out",
};

const HEAD_MAX = 70;
const HEADING_WORD = /^(?:chapter|part|book|section|canto|act|scene|letter|volume|vol|psalm|stanza|appendix|page|p|pp|no|number|article|title|verse|lesson)\b/i;
const FOLIO = /^[\s\-–—.·*\[(]*(?:page\s+|p\.\s*|pp\.\s*)?(\d{1,4})[\s\-–—.·*\])]*$/i;
const LEADER = /^.{1,100}?(?:\.{4,}|(?:\s?\.){4,}|…{2,}|\s\.{2,}\s)\s*(?:[ivxlc]{1,6}|\d{1,4})\s*$/i;
const SENTENCE_END = /[.!?:;]["'”’)\]]?$/;

const isBlank = (l) => !l.trim();

export function scanClutter(input) {
  const src = String(input == null ? "" : input);
  const empty = { text: src, total: 0, changes: [] };
  if (src.length < 600 || !src.includes("\n")) return empty;
  const lines = src.replace(/\r\n?/g, "\n").split("\n");
  const n = lines.length;
  const alone = (i) => !isBlank(lines[i]) && (i === 0 || isBlank(lines[i - 1])) && (i === n - 1 || isBlank(lines[i + 1]));
  const drop = new Map();   // line index -> id
  const mark = (i, id) => { if (!drop.has(i)) drop.set(i, id); };
  const firstSolid = lines.findIndex((l) => !isBlank(l));

  /* Running heads. */
  const keyOf = (l) => l.trim().replace(/\d+/g, "#").replace(/\s+/g, " ").toLowerCase();
  const groups = new Map();
  for (let i = 0; i < n; i++) {
    if (i === firstSolid || !alone(i)) continue;
    const t = lines[i].trim();
    if (t.length < 6 || t.length > HEAD_MAX) continue;
    if (FOLIO.test(t) || SENTENCE_END.test(t)) continue;
    const words = t.replace(/\d+/g, " ").split(/[^\p{L}]+/u).filter(Boolean);
    if (words.length < 2 || !/\p{L}{3}/u.test(t)) continue;
    if (HEADING_WORD.test(t) && words.length < 3) continue;
    const k = keyOf(t);
    const g = groups.get(k) || [];
    g.push(i);
    groups.set(k, g);
  }
  for (const idxs of groups.values()) {
    if (idxs.length < 3) continue;
    /* Spread through the text: a head comes once a page, not three
       times in a row. */
    let gaps = 0;
    for (let j = 1; j < idxs.length; j++) if (idxs[j] - idxs[j - 1] >= 4) gaps++;
    if (gaps < idxs.length - 1) continue;
    for (const i of idxs) mark(i, "heads");
  }

  /* Page numbers that rise. */
  const nums = [];
  for (let i = 0; i < n; i++) {
    if (i === firstSolid || !alone(i)) continue;
    const m = FOLIO.exec(lines[i].trim());
    if (m) nums.push({ i, v: Number(m[1]) });
  }
  if (nums.length >= 3) {
    let rising = true, chars = 0;
    for (let j = 1; j < nums.length; j++) {
      const step = nums[j].v - nums[j - 1].v;
      if (step < 1 || step > 12) { rising = false; break; }
      for (let k = nums[j - 1].i + 1; k < nums[j].i; k++) chars += lines[k].length;
    }
    if (rising && chars / (nums.length - 1) >= 400) for (const x of nums) mark(x.i, "folios");
  }

  /* Dot leaders, 3 or more together. */
  const lead = [];
  for (let i = 0; i < n; i++) if (LEADER.test(lines[i].trim())) lead.push(i);
  let run = [];
  const flush = () => { if (run.length >= 3) for (const i of run) mark(i, "leaders"); run = []; };
  for (const i of lead) {
    if (run.length) {
      let between = true;
      for (let k = run[run.length - 1] + 1; k < i; k++) if (!isBlank(lines[k])) { between = false; break; }
      if (!between) flush();
    }
    run.push(i);
  }
  flush();

  if (!drop.size) return empty;

  /* Put the text back without those lines. Where one stood in the middle
     of a sentence (a page number between two halves of it), the halves
     are joined by a line end, so the paragraph is whole again. */
  const out = [];
  let k = 0;
  while (k < n) {
    if (!drop.has(k)) { out.push(lines[k]); k++; continue; }
    let a = k;
    while (a < n && (drop.has(a) || isBlank(lines[a]))) a++;
    let prev = out.length - 1;
    while (prev >= 0 && isBlank(out[prev])) prev--;
    const before = prev >= 0 ? out[prev].trim() : "";
    const after = a < n ? lines[a].trim() : "";
    const mid = before && after && !SENTENCE_END.test(before) && /^\p{Ll}/u.test(after);
    while (out.length && isBlank(out[out.length - 1])) out.pop();
    if (out.length && a < n) { if (!mid) out.push(""); }
    k = a;
  }
  const text = out.join("\n");
  const counts = {};
  for (const id of drop.values()) counts[id] = (counts[id] || 0) + 1;
  const changes = Object.keys(CLUTTER_LABELS).filter((id) => counts[id]).map((id) => ({ id, label: CLUTTER_LABELS[id], count: counts[id], clutter: true }));
  return { text, total: drop.size, changes };
}
