/* Reading Webster's Revised Unabridged Dictionary (1913), as the plain
   text of Project Gutenberg ebook 29765 prints it (release 90,
   plans/boards.md, "Release 90, Webster's words and Dictionary mode").
   scripts/import-webster.mjs uses this to write Dictionary mode's
   entries and the word lists drawn from the dictionary; the gate
   (scripts/check-dictionary.mjs) reads the same functions, so the two
   cannot disagree about what an entry is.

   How the text is laid out, as far as this reader needs it:

     ZYMOTIC                                   the headword, in capitals,
     Zy*mot"ic, a. Etym: [Gr.                  after a blank line; then
                                               the pronounced form (marks:
                                               * between syllables, " and
                                               ` for stress), the part of
                                               speech, and the etymology
     1. Of, pertaining to, or caused by,       in brackets, sometimes
     fermentation.                             left open where the
                                               transcription dropped the
     2. (Med.)                                 Greek
                                               numbered senses, a field
     Defn: Designating, or pertaining to, ...  label in parentheses, and
                                               "Defn:" before a sense's
                                               words; quotations follow a
                                               sense on lines of their
                                               own; "Note:", "Syn." and
                                               " -- " run-on forms are not
                                               senses

   Pure functions, no file access: the import and the gate read the
   saved source themselves. */

export const START = /\*\*\* ?START OF (?:THIS |THE )?PROJECT GUTENBERG[^*\n]{0,300}\*\*\*[^\n]*\n/i;
export const END = /\*\*\* ?END OF (?:THIS |THE )?PROJECT GUTENBERG[^*\n]{0,300}\*\*\*/i;

/* The dictionary's words, without Project Gutenberg's header and footer
   (the lines from the start of the file to "*** START OF ...", and from
   "*** END OF ..." on), as the site's other Gutenberg imports strip
   them. Line ends become "\n". */
export function body(text) {
  const t = String(text).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const a = START.exec(t);
  const b = END.exec(t);
  if (!a || !b || b.index < a.index) throw new Error("the Project Gutenberg start and end lines were not found");
  return t.slice(a.index + a[0].length, b.index);
}

/* A headword line: capitals (with the source's accented capitals),
   digits, and the marks that join or list headwords. */
const HEAD_LINE = /^[\p{Lu}][\p{Lu}\d '\-.,;&]*$/u;

/* The parts of speech, as the dictionary abbreviates them, and how a
   test names them. "a." is the dictionary's adjective. A participle or
   a past tense ("p. p.", "imp.") is a form of another word, not an
   entry of its own, and is left out. */
const POS = [
  ["n. pl.", "n."], ["n. sing.", "n."], ["n.", "n."],
  ["a.", "adj."], ["p. a.", "adj."],
  ["v. t.", "v."], ["v. i.", "v."], ["v.", "v."],
  ["adv.", "adv."], ["prep.", "prep."], ["conj.", "conj."], ["interj.", "interj."], ["pron.", "pron."],
];
const POS_RE = new RegExp(`(?:^|,\\s+|\\s)(${POS.map(([k]) => k.replace(/[.]/g, "\\.").replace(/ /g, "\\s*")).join("|")})(?=[\\s,;&]|$)`);
/* The source writes "v. t." and "v.t." both: compared without spaces. */
const squash = (s) => String(s).replace(/\s+/g, "");
const posKey = (abbr) => (POS.find(([k]) => squash(k) === squash(abbr)) || [""])[0];
const posName = (abbr) => (POS.find(([k]) => squash(k) === squash(abbr)) || [null, null])[1];

/* A field label, "(Bot.)", "(Law)", "(Rom. Antiq.)": capitalized words,
   each abbreviated or whole. */
const FIELD_RE = /^(?:[\p{Lu}][\p{Ll}]*\.?)(?: (?:[\p{Lu}][\p{Ll}]*\.?|&))*$/u;
export const isField = (s) => FIELD_RE.test(s) && s.length <= 24;

/* Strip "Etym: [ ... ]" from a run of text: the bracket is closed, or,
   where the transcription dropped Greek and the bracket with it, runs to
   the end of the line it is on. */
function dropEtym(s) {
  let out = s;
  for (;;) {
    const i = out.indexOf("Etym:");
    if (i < 0) return out;
    const open = out.indexOf("[", i);
    if (open < 0 || open > i + 8) { out = out.slice(0, i) + out.slice(i + 5); continue; }
    let depth = 0, j = open;
    for (; j < out.length; j++) {
      if (out[j] === "[") depth++;
      else if (out[j] === "]") { depth--; if (!depth) break; }
      else if (out[j] === "\n" && depth) break;
    }
    out = out.slice(0, i) + out.slice(Math.min(out.length, j + 1));
  }
}

/* The parentheses of a run of text that are field labels. */
function fieldsIn(s) {
  return [...s.matchAll(/\(([^()]{2,30})\)/g)].map((m) => m[1].trim()).filter(isField);
}

/* Every entry of the dictionary, in order:
     { head: "ZYMOTIC", heads: [...], line, pos (the source's
       abbreviation), field (the entry's label, or ""), senses: [{ n,
       field, text, tags }] }
   `text` is a sense's words as the source prints them, lines joined by
   spaces, up to its quotations; `tags` are its bracketed labels
   ("Obs.", "R."). */
export function entries(text, opts = {}) {
  const lines = body(text).split("\n");
  const out = [];
  const starts = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!HEAD_LINE.test(l) || (i > 0 && lines[i - 1].trim() !== "")) continue;
    const next = lines[i + 1] || "";
    if (!/^[\p{Lu}]/u.test(next)) continue;
    starts.push(i);
  }
  for (let k = 0; k < starts.length; k++) {
    const i = starts[k];
    const stop = k + 1 < starts.length ? starts[k + 1] : lines.length;
    const block = lines.slice(i + 1, stop);
    out.push(readEntry(lines[i], block, i + 1, opts));
  }
  return out;
}

/* With `opts.full` (release 236, the whole dictionary on the site), two
   layouts the plain reading passes over are read as senses too: lettered
   senses that follow the header with no blank line between ("Storm"cock`,
   n. (Zoöl.)" then "(a) The missel thrush."), and lettered senses that
   share one block. The word lists read the plain way, so they stay as
   they are. */
const LETTER_LINE = /^\s*\([a-z]\)\s/;
/* The words a part of speech is made of, as the source abbreviates
   them; anything else after the comma is the etymology's. */
const RAW_POS = new Set("n. a. v. t. i. adv. prep. conj. interj. pron. p. pr. imp. pret. pl. sing. obs. superl. compar. pref. suff. def. art. neut. masc. fem. vb. contr. inf. impers. num.".split(" "));
function readEntry(headLine, block, line, opts = {}) {
  const heads = headLine.split(/;\s*/).map((h) => h.trim()).filter(Boolean);
  let h = 0;
  const header = [];
  while (h < block.length && block[h].trim() !== "") {
    if (opts.full && header.length && (LETTER_LINE.test(block[h]) || /^(?:Defn:|\d+\.\s)/.test(block[h]))) break;
    header.push(block[h++]);
  }
  const headerText = header.join("\n");
  const plain = dropEtym(headerText).replace(/\[[^\]]*\]/g, " ");
  /* The part of speech: the first abbreviation after the pronounced
     form (the header's first comma). */
  const comma = plain.indexOf(",");
  const pm = comma >= 0 ? POS_RE.exec(plain.slice(comma).replace(/\n/g, " ")) : null;
  const pos = pm ? posKey(pm[1]) : "";
  /* The part of speech as the source prints it, whatever it is ("pret.",
     "p. p.", "prefix."), for an entry whose part of speech the test does
     not name (release 236). */
  const rm = comma >= 0 ? /^,\s*([a-z]{1,8}\.(?:\s+(?:&\s+)?[a-z]{1,8}\.)*)(?![\p{L}])/u.exec(plain.slice(comma).replace(/\n/g, " ")) : null;
  const posRaw = rm && rm[1].split(/\s+/).every((t) => t === "&" || RAW_POS.has(t)) ? rm[1].replace(/\s+/g, " ").trim() : "";
  const hf = fieldsIn(plain);
  const field = hf.length ? hf[hf.length - 1] : "";

  /* The blocks after the header, split at blank lines. */
  const blocks = [];
  let cur = [];
  for (let j = h; j < block.length; j++) {
    if (block[j].trim() === "") { if (cur.length) blocks.push(cur); cur = []; }
    else if (opts.full && cur.length && LETTER_LINE.test(block[j]) && LETTER_LINE.test(cur[0])) { blocks.push(cur); cur = [block[j].trim()]; }
    else cur.push(opts.full && !cur.length ? block[j].replace(/^\s+(?=\([a-z]\)\s)/, "") : block[j]);
  }
  if (cur.length) blocks.push(cur);

  const senses = [];
  let pendingField = null, pendingN = 0;
  const push = (n, f, ls) => {
    /* A run-on form (" -- Ex*alt"ed*ly, adv.") ends a sense's words. */
    const cut = ls.findIndex((x, i) => i > 0 && /^\s*--/.test(x));
    const own = cut > 0 ? ls.slice(0, cut) : ls;
    senses.push({ n, field: f, lines: own });
  };
  for (const b of blocks) {
    const first = b[0];
    if (/^\s*--/.test(first) || /^(Note|Syn|Usage)\b/.test(first)) { pendingField = null; continue; }
    let m;
    if ((m = /^Defn: ?(.*)$/.exec(first))) {
      push(pendingN || senses.length + 1, pendingField != null ? pendingField : field, [m[1], ...b.slice(1)]);
      pendingField = null; pendingN = 0;
      continue;
    }
    if ((m = /^(\d+)\. ?(.*)$/.exec(first))) {
      const n = Number(m[1]);
      let rest = dropEtym(m[2]).trim();
      let f = field;
      const fm = /^\(([^()]{2,30})\)\s*/.exec(rest);
      if (fm && isField(fm[1].trim())) { f = fm[1].trim(); rest = rest.slice(fm[0].length); }
      if (!rest && b.length === 1) { pendingField = f; pendingN = n; continue; }
      push(n, f, [rest, ...b.slice(1)].filter((x, i) => i > 0 || x));
      pendingField = null; pendingN = 0;
      continue;
    }
    if ((m = /^\(([a-z])\) ?(.*)$/.exec(first))) {
      push(pendingN || senses.length + 1, pendingField != null ? pendingField : field, [m[2], ...b.slice(1)]);
      continue;
    }
  }
  return {
    head: heads[0] || "",
    heads,
    line,
    header: headerText,
    pos,
    posRaw,
    field,
    senses: senses.map((s) => ({ n: s.n, field: s.field, ...senseText(s.lines) })),
  };
}

/* The words a reader takes for a sense's definition: its first
   sentence, read across the source's line breaks, with the bracketed
   labels taken out and kept as `tags`. A quotation starts on a line of
   its own after the sentence ends, so cutting at the first sentence end
   leaves it, and the authority that follows a label ("[R.] Sir T.
   Browne."), behind. */
const ABBREV = new Set(("A B C D E F G H I J K L M N O P Q R S T U V W X Y Z Mr Mrs Dr St Mt Gr Lat Fr Sp It Ger OE AS OF ME NL LL Heb Ar Skr Icel Dan Sw Pg Russ Pers Turk Prov Eng Scot Ir Am Brit Gov Capt Col Gen Lieut Rev Hon Esq Jr Sr Bros Co cf Cf viz vs ca i.e e.g i e g esp Esp specif Specif fig lit orig prob perh usu sing pl Pl colloq").split(" "));
function sentenceEnd(s) {
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c !== "." && c !== "?" && c !== "!") continue;
    const after = s.slice(i + 1);
    if (after && !/^\s/.test(after)) continue;
    const nx = after.trimStart();
    const tok = c === "." ? (/([\p{L}.]+)$/u.exec(s.slice(0, i)) || ["", ""])[1] : "";
    if (c === "." && (ABBREV.has(tok) || ABBREV.has(tok.replace(/\.$/, "")))) continue;
    /* A sentence ends before a capital, a quotation or a bracket; and
       before a small letter after a whole word of three letters or more
       ("as a gem. of rubies"), where the transcription ran a quotation
       on without its capital; not after "etc.". */
    if (nx && !/^[\p{Lu}"“‘'(\[]/u.test(nx) && !(c === "." && /^\p{Ll}{3,}$/u.test(tok) && tok !== "etc")) continue;
    return i + 1;
  }
  return -1;
}
export function senseText(ls) {
  /* A line that ends in a hyphen after a letter breaks a compound
     ("dark-" / "colored"): it joins the next line with no space. */
  const joined = ls.map((x) => x.trim()).reduce((acc, x) => (!acc ? x : /\p{L}-$/u.test(acc) ? acc + x : `${acc} ${x}`), "").replace(/\s+/g, " ").trim();
  const tags = [];
  const noTags = joined.replace(/\s*\[([^\][]{1,40})\]/g, (all, t) => {
    if (/^(Obs|R|Archaic|Obsolescent|Colloq|Poetic|Prov|Scot|Local|Dial|Slang|Cant|Low|Vulgar|Written|Eng|U\. ?S|Ir|Law|Pl|Sometimes|Also|Often|Usually|Fr|L|Formerly|Rare|Humorous|Ludicrous|Jocose|Contemptuous|Familiar|Old)\b/i.test(t)) { tags.push(t.trim()); return ""; }
    return all;
  });
  const end = sentenceEnd(noTags);
  const first = end > 0 ? noTags.slice(0, end) : noTags;
  return { text: first.trim(), full: joined, tags };
}

/* -- how a test shows an entry ---------------------------------------- */

/* Labels that mean a sense is no longer the word's living use. */
const OLD_TAGS = /^(Obs|Archaic|Obsolescent|Prov|Scot|Local|Dial|Slang|Cant|Low|Vulgar|Old)\b/i;
export const isOldSense = (s) => s.tags.some((t) => OLD_TAGS.test(t));

/* A sense that only sends the reader to another entry. */
const CROSS_REF = /^(See\b|Same as\b|Alt\. of\b|Variant of\b|Pl\. of\b|Plural of\b|Imp\. (?:&|of)\b|P\. ?p\. of\b|p\. ?p\. of\b|An? (?:obsolete|old|archaic|variant) (?:form|spelling)|Obs\. form|Old form|Form of\b|Contraction of\b|Abbreviation\b|An abbreviation\b|Abbrev\b|Short for\b)/i;
export const isCrossRef = (text) => CROSS_REF.test(text) || /\bSee (?:under|also)\b/.test(text);

/* "-- " in the transcription is the printed dash. A sense's examples of
   use ("; as, the lucid orbs of heaven") are left off: the definition
   ends where they begin. */
export function tidyDefinition(text) {
  return String(text)
    .replace(/;\s*as[,:]\s[\s\S]*$/, ".")
    .replace(/\s*;?\s*--\s*/g, " — ")
    .replace(/—\s*-+\s*/g, "— ")
    .replace(/\s+([,;:.])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export const POS_NAMES = Object.fromEntries(POS);
export { posName };
