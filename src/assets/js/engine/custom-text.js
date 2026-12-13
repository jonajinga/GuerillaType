/* Custom text ingestion. Sanitizes user-supplied content and chunks it
   into ~500-char segments at sentence boundaries.

   Where the text lives (changed 2026-08-26):

     - the SEGMENT BODIES go to IndexedDB (see custom-store.js), which
       is measured in hundreds of megabytes;
     - a small INDEX RECORD per text stays in localStorage: id, title,
       created date, character count, segment count, bookmark, and the
       optional source metadata.

   Before this split, whole books sat in localStorage -- a shared ~5 MB
   origin budget that also holds profiles, sessions, the adaptive model
   and every stats bucket, stored as UTF-16 so each character costs
   about two bytes. The per-text ceiling that fell out of that was 512k
   characters, so a 600-page PDF was cut off roughly a third of the way
   in. The index record is a couple of hundred bytes, so localStorage is
   now back to holding only what it is good at.

   For scale: the plain text of a full novel averages ~610 KB across the
   271 books bundled with this site, and War and Peace -- the longest --
   is 3.2 MB. The ceiling below is about four times that, and exists
   only so a pathological paste cannot lock the browser up in chunk().

   If IndexedDB is unavailable (a locked-down private window, an ancient
   browser), saving falls back to the old inline-in-localStorage path
   with the old small ceiling, and says so rather than pretending. */

import { read, write, remove, KEY_CUSTOM, KEY_CUSTOM_SAMPLE, KEY_CUSTOM_OWNERLESS, KEY_CUSTOM_REMOVED } from "../storage.js";
import { REMOVED_KEEP_DAYS } from "./limits.js";
import { findFolder } from "./text-folders.js";
import {
  idbSupported,
  putSegments as idbPut,
  getSegments as idbGet,
  putChapters as idbPutChapters,
  getChapters as idbGetChapters,
  deleteSegments as idbDelete,
  clearAll as idbClearAll,
  listIds as idbListIds,
} from "./custom-store.js";
import * as textsDb from "./texts-db.js";
import { moveText, setTidy } from "./texts-move.js";
import { buildChapters, FULL_TEXT_TITLE } from "./chapter-detect.js";
import { prepareKindText, kindOf } from "./text-kind.js";
import { customBookSlug } from "./book-structure.js";
import { ensureTextStats, dropText } from "./text-stats.js";
import { updateActive, markReset } from "../profiles.js";
import { noteGone, touched, readKeep } from "../sync/keep-marks.js";

/* Limits, in CHARACTERS -- not file bytes. What gets stored is the
   extracted, sanitized text, so a 6 MB PDF full of fonts and images is
   often only a few hundred KB of actual prose; measuring the file would
   reject things that fit comfortably. */
const MAX_TEXT_CHARS = 12 * 1000 * 1000;   // one saved text, IndexedDB path
const MAX_TOTAL_CHARS = 60 * 1000 * 1000;  // everything saved, combined

/* The old ceilings. Only reachable now when IndexedDB refuses us. */
const FALLBACK_TEXT_CHARS = 512 * 1024;
/* Chapters are inlined into the localStorage index record only up to
   here, and only when there is no IndexedDB to put them in. See
   saveText. */
const FALLBACK_INLINE_CHAPTER_CHARS = 64 * 1024;
const FALLBACK_TOTAL_CHARS = 1024 * 1024;

/* Whitespace and invisible characters, reduced to what a keyboard can
   actually produce.

   Imported books are full of characters that LOOK like a space and are
   not one: a non-breaking space between "Mr." and "Smith", a thin space
   before a semicolon, an ideographic space, a zero-width joiner left
   behind by an EPUB's typesetting. Every one of them used to survive
   into the typing target, where it renders as a gap the spacebar cannot
   satisfy -- the user types a space, is marked wrong, and reports that
   the import "added extra spaces".

   The other half of that report is hyphenation. A word broken across a
   line arrives as "short-\nened", and turning that newline into a space
   -- which the display layer does -- puts a space INSIDE the word:
   "short- ened". Joining without a space keeps every character typeable
   and never destroys a real compound: "post-\noffice" stays
   "post-office". parsePdf drops the hyphen as well for a
   lowercase-to-lowercase break, because in a PDF text layer that is soft
   hyphenation; plain text wraps at spaces rather than with soft hyphens,
   so there the hyphen is usually real and is kept.

   Exported so both ends use it: sanitize() cleans text on the way in,
   and the practice page runs it again on the way out, which is what
   repairs the books someone imported before this existed. */
export function normalizeTypeable(input, counts = null) {
  let s = String(input || "");
  /* `counts`, when given, is told how many characters each rule below
     changed. It is how the import preview on /texts/add/ lists what will
     change before anything is saved: the preview counts with the very
     replacements that do the work, so the two cannot disagree. */
  const tally = (key, fn) => (m, ...rest) => { if (counts) counts[key] = (counts[key] || 0) + 1; return fn(m, ...rest); };
  /* Compose accents onto their letters. Extraction hands back decomposed
     text more often than not -- "u" followed by a combining diaeresis
     rather than a single "u-umlaut" -- and a combining mark is not
     something a keyboard can send on its own, so the typing surface
     asked for a character that could not be typed at all. NFC is the
     form a keyboard actually produces. */
  const composed = s.normalize("NFC");
  if (counts && composed.length !== s.length) counts.accents = (counts.accents || 0) + (s.length - composed.length);
  s = composed;
  // Invisible: soft hyphen, zero-width space / non-joiner / joiner,
  // word joiner, BOM, and the variation selectors that ask for an
  // emoji or a text drawing of the character before them. None of
  // these has a key on any keyboard.
  s = s.replace(/[\u00AD\u200B\u200C\u200D\u2060\uFEFF\uFE00-\uFE0F]/g, tally("invisible", () => ""));
  // Every other Unicode space becomes the one the spacebar makes.
  s = s.replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, tally("spaces", () => " "));
  s = s.replace(/\t/g, tally("tabs", () => " "));
  s = s.replace(/\r\n?/g, "\n");
  /* A word broken across a line closes up. No space is invented.

     \p{L}, not [A-Za-z]: with the ASCII class a German "Pru-\nfer" or a
     French "pre-\ncis" did not match, so the newline survived and the
     display layer folded it to a space -- "Pru- fer". That is the
     reported bug, in the reported language, and the English case beside
     it worked fine, which is why it stayed hidden. */
  s = s.replace(/(\p{L}|\p{N})-[ ]*\n[ ]*(\p{L}|\p{N})/gu, "$1-$2");
  // Runs of spaces collapse -- but only after a non-space, because
  // leading indentation is load-bearing in verse.
  s = s.replace(/(\S) {2,}/g, "$1 ");
  s = s.replace(/ +\n/g, "\n");
  return s;
}

/* Characters no key types, taken out of a text on its way in.

   Emoji are the common case: a paste from a message or a web page
   brings them along, and the typing surface then asked for a hand or a
   flag that no keyboard has. A skin tone, a family joined with
   zero-width joiners and a flag (two regional letters) are each one
   picture and go as one. A keycap ("1" and U+20E3) keeps its digit,
   which is the part that means something.

   The space before an emoji goes with it when a space or a punctuation
   mark follows, so "the boat <wave> and" becomes "the boat and" and
   "cheered <wave>." becomes "cheered." rather than "cheered .".

   Also here: U+FFFD, which is what a decoder writes for bytes it could
   not read (a file in the wrong encoding), C1 control codes, and the
   private-use characters a PDF's own fonts leave behind. Each of them
   draws as a box or nothing at all.

   Only pictures that a browser draws as emoji by default go, or a
   pictograph that asks to be drawn as one (U+FE0F after it). The
   copyright, registered and trade marks are pictographs too, but they
   draw as text, and a text that has a (c) in it keeps it.

   Exported for scripts/check-your-texts-import.mjs. */
const EMOJI_ONE = "(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)\\p{Emoji_Modifier}?";
const EMOJI_SEQ = new RegExp(`${EMOJI_ONE}(?:\\u200D\\p{Extended_Pictographic}\\uFE0F?\\p{Emoji_Modifier}?)*|\\p{Regional_Indicator}{1,2}|\\p{Emoji_Modifier}`, "gu");
const EMOJI_RUN = new RegExp(`[ \\t]*(?:(?:${EMOJI_ONE}(?:\\u200D\\p{Extended_Pictographic}\\uFE0F?\\p{Emoji_Modifier}?)*)|\\p{Regional_Indicator}|\\p{Emoji_Modifier})+`, "gu");
export function dropUntypeable(input, counts = null) {
  let s = String(input || "");
  const add = (k, n = 1) => { if (counts) counts[k] = (counts[k] || 0) + n; };
  s = s.replace(/([#*0-9])\uFE0F?\u20E3/g, (_m, d) => { add("emoji"); return d; });
  s = s.replace(EMOJI_RUN, (m, off, str) => {
    add("emoji", (m.match(EMOJI_SEQ) || []).length || 1);
    const next = str[off + m.length];
    const spaced = /^[ \t]/.test(m);
    return spaced && next && !/[\s.,;:!?)\]\u201d\u2019"']/.test(next) && off > 0 ? " " : "";
  });
  s = s.replace(/\uFFFD/g, () => { add("undecodable"); return ""; });
  s = s.replace(/[\u0080-\u009F]|\p{Co}/gu, () => { add("unknown"); return ""; });
  return s;
}

/* ── Scanner / OCR noise ─────────────────────────────────────────────

   Reported by a user who imported a scanned PDF of "Le Journal d'une
   femme de chambre": the typing target contained characters they could
   not type and that were not in the book --

     C'est un peu bete ce que vous me demandez-la, mon gros pere,
     »Avex?..* 10 LE JOURNAL D'UNE FEMME DE CHAMBRE Il me poussa...

   Three separate things are wrong in that one line, and only two of
   them are ours. The running head ("10 LE JOURNAL D'UNE FEMME DE
   CHAMBRE") is a page-furniture problem and is fixed in
   import-parsers.js. What is fixed here is the rest: the guillemet the
   scanner left as a bare character, the truncated ellipsis "?..", and
   the stray "*".

   These rules were written against the real book, not against the
   screenshot. Running that PDF through parseFile() gives 677,109
   characters, in which the noise glyphs below occur 1,062 times. What
   that measurement changed:

     - "^" is the single commonest noise glyph (617), not "*" (152).
     - "«" and "»" occur 579 times as REAL French dialogue quotes. They
       are mapped, not dropped.
     - "<" (41) and ">" (41) are almost all lone misread characters.
       "<<" appears exactly ONCE in the whole book and ">>" never, so
       doubled angle brackets are NOT the main source of the "<" and
       ">" the user saw -- worth knowing, though the mapping is kept
       because that one occurrence ("des << Ohl »") is a real guillemet.
     - "™" (25) was not on the original list and is added: every
       occurrence is a misread superscript ("M™* la comtesse"), and it
       is not a character any keyboard can send.

   A cleaner that eats real text is far worse than one that misses
   junk, so a glyph is KEPT in four cases -- see dropStrayGlyphs(). */

/* Look-alikes for quotes a keyboard can produce. Nothing here is
   deleted: every one of them is standing in for a quotation mark, so
   every one of them becomes one. */
const QUOTE_LOOKALIKES = {
  "„": '"', "‟": '"',   // „ ‟ low / reversed double
  "‚": "'",                  // ‚ low single
  "″": '"', "′": "'",   // ″ ′ double / single prime
};

/* Guillemets carry a space on the INSIDE, and it goes with them.

   French sets a narrow no-break space inside « » -- « marcher » --
   and that space is part of the punctuation, not part of the
   sentence. Map the mark on its own and the space is stranded inside
   an ASCII quote: " marcher ", which is not what anybody types, and
   which is what a user saw on the typing surface and reported.

   Both spellings of that space have to be handled, because this
   function runs at two different points in the pipeline. /texts/
   calls it on the parser's own output, where the space is still
   U+202F or U+00A0; sanitize() calls it after normalizeTypeable has
   already turned those into an ordinary one. A file that arrives with
   either must come out the same.

   At most ONE space is taken. A run of them is verse indentation or
   the gap before the next word, and eating those would be the
   "normalizer that passes by deleting things" this suite exists to
   catch. The single guillemets ‹ › follow the same convention and are
   mapped the same way, one tier down to an apostrophe.

   Nothing here touches an ASCII quote: `he said "the cat sat"` keeps
   its spacing exactly, because it never had a guillemet in it. */
const GSP = "[ \\t\\u00a0\\u202f\\u2009\\u2007]?";
const OPEN_GUILLEMET = new RegExp("(?:«|<{2,})" + GSP, "g");
const CLOSE_GUILLEMET = new RegExp(GSP + "(?:»|>{2,})", "g");
const OPEN_SINGLE_GUILLEMET = new RegExp("‹" + GSP, "g");
const CLOSE_SINGLE_GUILLEMET = new RegExp(GSP + "›", "g");

/* Glyphs a scanner invents that no book meant to contain. */
const NOISE_GLYPHS = "*|\\^~§¶†‡°¤¦¬•∗™<>";
const NOISE_RE = new RegExp("[" + NOISE_GLYPHS.replace(/[\\^\]-]/g, "\\$&") + "]", "g");

const ALNUM = /[\p{L}\p{N}]/u;
const DIGIT = /\p{N}/u;
const isSpace = (ch) => ch === " " || ch === "\t";

/* How many alphanumerics run without a break away from position i.
   "all^r" is 3 to the left and 1 to the right; "x^n" is 1 and 1. */
function runLen(s, i, step) {
  let n = 0;
  for (let j = i + step; j >= 0 && j < s.length && ALNUM.test(s[j]); j += step) n++;
  return n;
}

/* Is this glyph welded into a word -- an alphanumeric immediately on
   both sides? Exported to ocrNoiseReport only so the import preview can
   name the welded removals in their own row; the decision itself is
   keepStray's. */
function isWelded(s, i) {
  const prev = i > 0 ? s[i - 1] : "";
  const next = i + 1 < s.length ? s[i + 1] : "";
  return ALNUM.test(prev) && ALNUM.test(next);
}

/* The three reasons a noise glyph is left alone. Each one exists
   because dropping it would have destroyed something real:

     1. repeated -- the nearest non-space character on this line, in
                    either direction, is the same character. That is
                    one test for two shapes: "**bold**", "<<" and a
                    doubled backslash, where the twin is immediately
                    adjacent; and a "* * * * *" scene break, where it
                    is a space away. The bundled Alice sample has three
                    of those and lost its end asterisks until the
                    spaced form was covered.

                    Written as one test on purpose. It was two, and a
                    mutation run showed the adjacent-only half could be
                    deleted with the suite still green -- the scan
                    below already covers it, because a neighbour that
                    is not a space stops the walk immediately.

     2. welded   -- letters or digits on both sides, AND the glyph
                    still looks like notation rather than debris:
                    either flank is a DIGIT ("x^2", "5*3", "2§1",
                    "mc^2", "20°C"), or the letter run touching it is
                    a single character on both sides ("x^n").

                    The digit and single-letter tests are what is left
                    of a plain "alphanumeric on both sides", which kept
                    "all^r", "m^me", "don*t" and "pou\ait" -- a caret
                    welded inside a word, which is what a user
                    screenshotted and could not type. Measured over the
                    677,109-character scan: 131 noise glyphs are welded
                    between alphanumerics, and 110 of them are that
                    kind of debris. The 21 that stay are 5 with a digit
                    flank and 16 with single letters on both sides;
                    those are also junk in this particular book, but
                    they are the exact shape of "x^2" and "x^n" and a
                    cleaner that eats real notation is worse than one
                    that misses junk.

     3. alone    -- a plain space on both sides, on one line: "a < b",
                    "5 * 3". A symbol standing by itself between two
                    spaces is being used as a symbol.

   Case 3 is deliberately narrower than "surrounded by whitespace": a
   glyph alone on its own LINE is page furniture, and a glyph welded to
   the start or end of a word ("corriger^ d'en", "59* mille",
   ">vait", "|énéreux") is debris. Both of those still drop -- 832 of
   the measured book's 1,062 noise glyphs do, 830 of them here and 2
   as part of a "<<" mapped to a quote.

   Every decision inside one pass is taken against the string as it
   stood at the START of that pass, so removing one glyph can never
   change the verdict on its neighbour mid-pass. Across passes it can,
   which is why the caller loops -- see ocrNoiseReport. */
const LIGATURES = { "\uFB00": "ff", "\uFB01": "fi", "\uFB02": "fl", "\uFB03": "ffi", "\uFB04": "ffl", "\uFB05": "st", "\uFB06": "st" };
const TAGISH = /<(?:\/?[A-Za-z][^<>\n]{0,80}|[?!][^<>\n]{0,200})>/g;
function keepStray(s, i) {
  const c = s[i];
  const prev = i > 0 ? s[i - 1] : "";
  const next = i + 1 < s.length ? s[i + 1] : "";
  let a = i - 1;
  while (a >= 0 && isSpace(s[a])) a--;
  let b = i + 1;
  while (b < s.length && isSpace(s[b])) b++;
  if ((a >= 0 && s[a] === c) || (b < s.length && s[b] === c)) return true;
  if (ALNUM.test(prev) && ALNUM.test(next)) {
    // A digit on either side means notation: "x^2", "5*3", "2§1", "20°C".
    if (DIGIT.test(prev) || DIGIT.test(next)) return true;
    // Letters both sides: only a single letter each way is notation
    // ("x^n"). "all^r" has three letters on the left and is scanner
    // debris, so it goes.
    return runLen(s, i, -1) === 1 && runLen(s, i, 1) === 1;
  }
  if (isSpace(prev) && isSpace(next)) return true;
  return false;
}

/* ocrNoiseReport(input) -> { text, total, changes: [{ id, label, count }] }

   The counts are what the import preview shows the user, so they have
   to describe what actually happened rather than how many regexes ran.
   Only rules that fired are listed. */
export function ocrNoiseReport(input) {
  let s = String(input || "");
  const counts = { guillemets: 0, quotes: 0, ellipsis: 0, strays: 0, welded: 0 };

  /* Doubled angle brackets are a scanner reading « or » one character
     at a time. Rare in the measured book (one occurrence) but
     unambiguous when it happens, and mapping runs before the stray
     scan so "<<" is never half-eaten. They are folded into the same
     two passes as the real guillemets so they lose their inner space
     too -- "des << Ohl »" is the same typography either way. */
  s = s.replace(OPEN_GUILLEMET, () => { counts.guillemets++; return '"'; });
  s = s.replace(CLOSE_GUILLEMET, () => { counts.guillemets++; return '"'; });
  s = s.replace(OPEN_SINGLE_GUILLEMET, () => { counts.quotes++; return "'"; });
  s = s.replace(CLOSE_SINGLE_GUILLEMET, () => { counts.quotes++; return "'"; });
  s = s.replace(/[„‟‚″′]/g, (ch) => {
    counts.quotes++;
    return QUOTE_LOOKALIKES[ch];
  });

  /* Run the stray scan to a FIXED POINT, not once.

     Each pass takes every decision against the string as it stood at
     the START of that pass, so removing one glyph can never change the
     verdict on its neighbour mid-pass. That was enough while a verdict
     only looked at the two characters either side. It is not enough
     now that the welded test measures how long the word-run touching
     the glyph is, because a removal can lengthen that run:

       "g^f^neral"  ->  the first "^" has one letter each side and is
                        kept; the second has five on the right and goes
       "g^fneral"   ->  the first "^" now has five on the right too

     That is a real line from the measured book. Left at one pass the
     cleaner is not idempotent, and the practice page re-cleans a saved
     text on EVERY open -- so a book would go on being rewritten every
     time its owner sat down to type it. Looping until nothing moves
     costs one extra scan on almost every input (the second pass finds
     nothing) and makes the result a fixed point by construction.

     It terminates: a pass either removes at least one character or
     ends the loop. */
  for (;;) {
  const before = s;
  /* A tag-shaped word such as <aside> or </div> is typed as it stands
     (words pasted from plain text are kept as typed): its two brackets
     are never scanner debris. */
  const tags = [];
  if (before.includes("<")) for (const t of before.matchAll(TAGISH)) tags.push(t.index, t.index + t[0].length);
  let ti = 0;
  s = s.replace(NOISE_RE, (m, off) => {
    if (tags.length) {
      while (ti < tags.length && tags[ti + 1] <= off) ti += 2;
      if (ti < tags.length && off >= tags[ti] && off < tags[ti + 1] && (m === "<" || m === ">")) return m;
    }
    if (keepStray(before, off)) return m;
    /* Counted separately from a free-standing stray. A user who saw
       "all^r" on the typing surface and then saw it cleaned needs a row
       in the preview that describes THAT -- "stray scanner marks
       removed" reads as if it only touched marks standing on their
       own, and the caret in the middle of a word is the one people
       ask about. */
    if (isWelded(before, off)) counts.welded++;
    else counts.strays++;
    return "";
  });
    if (s === before) break;
  }
  /* Only tidy up if something was removed, and only with the two
     collapses normalizeTypeable already performs -- leading
     indentation is load-bearing in verse and must not be touched. */
  if (counts.strays || counts.welded) {
    s = s.replace(/(\S)[ \t]{2,}/g, "$1 ").replace(/[ \t]+\n/g, "\n");
  }

  /* Ellipsis repair runs LAST, after the strays, so that a scanner
     mark sitting between the dots ("?.*.") is gone by the time the
     dots are counted and one pass is enough. This matters: the
     practice page runs the whole cleaner again on the way out, and a
     cleaner whose second pass changes the text would keep rewriting a
     saved book every time it was opened.

     "?.." and "!.." are an ellipsis the scanner clipped -- the
     measured book uses "..." 7,600 times and has 19 "?..", 25 "!.."
     and 100 "word..". The negative lookahead is what keeps a real
     "?..." and any longer run of dots untouched. */
  s = s.replace(/([?!])\.\.(?!\.)/g, (_m, p) => { counts.ellipsis++; return p + "..."; });
  s = s.replace(/([\p{L}\p{N}])\.\.(?!\.)/gu, (_m, p) => { counts.ellipsis++; return p + "..."; });

  const LABELS = {
    guillemets: 'Guillemets (« », << >>) turned into "',
    quotes: "Other quote look-alikes turned into \" or '",
    ellipsis: 'Clipped ellipsis repaired ("?.." became "?...")',
    strays: "Stray marks removed, scanner marks and footnote marks alike (* † ‡ § ¶ ^ | \\ ~ • ° ¤ ¦ ¬ ∗ ™ < >)",
    welded: 'Scanner marks removed from inside words ("all^r" became "allr")',
  };
  const changes = Object.keys(LABELS)
    .filter((id) => counts[id] > 0)
    .map((id) => ({ id, label: LABELS[id], count: counts[id] }));
  const total = changes.reduce((n, c) => n + c.count, 0);
  return { text: s, total, changes };
}

export function cleanOcrNoise(input) {
  return ocrNoiseReport(input).text;
}

/* The display-side decision, in one place so the practice page and the
   gate cannot disagree about it.

   Cleanup runs on import AND on display, so a book already sitting in
   this browser is repaired without being re-imported. That is only
   safe if the user's "no, leave it alone" survives to the display
   path -- otherwise switching cleanup off at import time would be
   silently undone the moment they pressed Type.

   A record saved before this existed has no `clean` field at all, and
   `undefined` has to mean "clean it": those are exactly the imports
   that are full of scanner junk right now. Only an explicit
   `clean: false` opts out. */
export function cleanForDisplay(text, item) {
  if (item && item.clean === false) return String(text || "");
  return cleanOcrNoise(text);
}

/* The move to one copy of a text (texts-move.js) makes chapters from a
   text that has none, and those are what the reader shows from then on,
   so the cleanup the segment reader did at every display is done there,
   once, by the same rule. */
const tidyOld = (text, item) => normalizeTypeable(cleanForDisplay(text, item));
setTidy(tidyOld);

/* sanitize(raw, { clean })

   `clean` defaults to true: the OCR cleanup is part of the normal
   import path. Pass `{ clean: false }` when the user has switched the
   import preview's checkbox off, and store that on the record (see
   saveText) so the display path honours the same choice. */
export function sanitize(raw, { clean = true, keepIndent = false, markup = false } = {}) {
  return sanitizeReport(raw, { clean, keepIndent, markup }).text;
}

/* What each rule in sanitizeReport() is called in the import preview.
   Kept beside the rules so a new rule cannot arrive without a name. */
export const SANITIZE_LABELS = {
  tags: "HTML tags taken out",
  entities: "HTML codes such as &amp; turned into their characters",
  controls: "Control characters taken out",
  emoji: "Emoji taken out: no key types them",
  undecodable: "Unreadable characters taken out (the file was not saved as text this browser could read)",
  unknown: "Unknown characters taken out (from the file's own fonts)",
  invisible: "Invisible characters taken out (soft hyphens, zero-width spaces)",
  spaces: "Special spaces (no-break, thin, wide) made into ordinary spaces",
  tabs: "Tabs made into spaces",
  accents: "Accents joined to their letters",
  ligatures: "Ligatures such as \uFB01 and \uFB02 spelled as their letters",
  ellipsis: "Each ellipsis (\u2026) spelled as three dots, one key each",
};

/* sanitize(), with a count of what each step changed. The preview on
   /texts/add/ shows `changes`; saveText keeps `text`. One function, so
   the list a person reads is the list of what was done. */
export function sanitizeReport(raw, { clean = true, keepIndent = false, markup = false } = {}) {
  let s = String(raw || "");
  const counts = {};
  const add = (k) => () => { counts[k] = (counts[k] || 0) + 1; return ""; };
  /* `markup` says the words came out of a file that is markup (a web
     page, EPUB, Word, OpenDocument or RTF file): only there are tags
     taken out and codes such as &amp; turned into characters. Words that
     were pasted or read from a plain-text file are kept as typed, so
     "An <aside> here" and `a &amp;&amp; b` stay what they were written.
     Everything else below (controls, pictures, spaces, tabs) is as for
     any text. */
  if (markup) {
  // Strip script/style blocks entirely
  s = s.replace(/<script[\s\S]*?<\/script>/gi, add("tags"));
  s = s.replace(/<style[\s\S]*?<\/style>/gi, add("tags"));
  // Prologs, doctypes and comments do not start with a letter, so the
  // tag pattern below never matched them and they survived into the
  // typing target.
  s = s.replace(/<\?[\s\S]*?\?>/g, add("tags"));
  s = s.replace(/<!DOCTYPE[^>]*>/gi, add("tags"));
  s = s.replace(/<!--[\s\S]*?-->/g, add("tags"));
  // Strip remaining HTML tags
  s = s.replace(/<\/?[a-z][^>]*>/gi, add("tags"));
  // Decode common entities
  const ent = (to) => () => { counts.entities = (counts.entities || 0) + 1; return to; };
  s = s.replace(/&nbsp;/g, ent(" ")).replace(/&amp;/g, ent("&")).replace(/&lt;/g, ent("<")).replace(/&gt;/g, ent(">")).replace(/&quot;/g, ent('"')).replace(/&#39;/g, ent("'"));
  }
  // Normalize line endings + collapse blank-line runs
  s = s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n");
  // Strip control chars except \t \n
  s = s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, add("controls"));
  // Pictures and undecodable characters: no key types them.
  s = dropUntypeable(s, counts);
  // A ligature (\uFB01) has no key: it is its letters ("fi"), for every kind.
  s = s.replace(/[\uFB00-\uFB06]/g, (m) => { counts.ligatures = (counts.ligatures || 0) + 1; return LIGATURES[m]; });
  // Reduce whitespace and invisibles to what a keyboard can produce.
  s = normalizeTypeable(s, counts);
  // One glyph cannot stand for three keys (engine/plain-keys.js).
  // Not beside Chinese or Japanese, where an input method types the
  // glyph itself and where it ends a sentence for chunk() below.
  s = s.replace(/\u2026+/g, (m, off, str) => {
    if (CJK.test(str[off - 1] || "") || CJK.test(str[off + m.length] || "")) return m;
    counts.ellipsis = (counts.ellipsis || 0) + m.length;
    return "...".repeat(m.length);
  });
  // …then the scanner debris, unless the user asked us not to.
  let ocr = null;
  if (clean) {
    ocr = ocrNoiseReport(s);
    s = ocr.text;
  }
  // Trim only. Truncation used to happen here and silently -- a 900 KB
  // PDF became 200 KB with nothing to tell the user their book had been
  // cut off two thirds of the way through. saveText decides now, and
  // reports it.
  const changes = Object.keys(SANITIZE_LABELS)
    .filter((id) => counts[id] > 0)
    .map((id) => ({ id, label: SANITIZE_LABELS[id], count: counts[id] }));
  /* A text of verse or code keeps the indentation of its first line
     (engine/text-kind.js); every other text is trimmed as ever. */
  return { text: keepIndent ? s.replace(/^\n+/, "").replace(/\s+$/, "") : s.trim(), changes, ocr };
}

/* Clip to a sentence boundary near the limit, so a truncated text ends
   mid-thought rather than mid-word. Falls back to a hard cut only if no
   sentence end is anywhere close. */
export function clipToSentence(text, limit) {
  if (text.length <= limit) return text;
  const head = text.slice(0, limit);
  const m = head.match(/[\s\S]*[.!?][”"')\]]?\s/);
  return (m && m[0].length > limit * 0.8) ? m[0].trim() : head.trim();
}

/* Scripts written without spaces between words. Korean is deliberately
   NOT here: Hangul is spaced like a Latin script.

   The range starts at U+3001, not U+3040, so CJK PUNCTUATION counts.
   The boundary being tested is almost always a full stop, U+3002, and
   leaving it out put a space after every sentence in a Japanese text --
   the original complaint in a different alphabet. U+3000, the
   ideographic space, is excluded deliberately: it is whitespace, and
   normalizeTypeable has already turned it into an ordinary one. */
const CJK = /[\u3001-\u303f\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff01-\uff60\uff66-\uff9f]/;
const endsCJK = (s) => CJK.test(String(s).slice(-1));
const startsCJK = (s) => CJK.test(String(s).slice(0, 1));

/* A "sentence" longer than the segment size has to be cut, or a text
   with no recognised sentence ending anywhere becomes one segment
   holding the entire book. Prefer a space near the limit; a script that
   has no spaces falls back to a hard cut, which is the honest option
   without a word-segmentation dictionary. */
function splitLong(s, maxLen) {
  if (s.length <= maxLen) return [s];
  const parts = [];
  let rest = s;
  while (rest.length > maxLen) {
    let cut = rest.lastIndexOf(" ", maxLen);
    if (cut < maxLen * 0.5) cut = maxLen;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

export function chunk(text, maxLen = 500) {
  const out = [];
  /* Two alternatives. The Latin one needs trailing whitespace, so a
     decimal point does not end a sentence. The CJK one must NOT: those
     scripts put no space after a full stop, so requiring one meant no
     sentence boundary was ever found in Japanese or Chinese and the
     whole book arrived as a single segment. */
  const re = /(?:[.!?][\u201d"')\]]?\s+)|(?:[\u3002\uff0e\uff01\uff1f\u2026]+[\u300d\u300f\uff09\u3011\u300b\u201d\u2019]*\s*)/gu;
  let last = 0, m;
  let buf = "";
  /* Each sentence remembers whether a blank line came before it. A
     segment is cut at sentence ends and joined back up, and joining
     every sentence with a space ran each paragraph into the next: the
     segment view of a story was one block however many paragraphs it
     had. A sentence that opens a paragraph is joined with the blank
     line it had, and the practice page draws it as a new paragraph. */
  const sentences = [];
  let para = false;
  while ((m = re.exec(text))) {
    sentences.push({ s: text.slice(last, m.index + m[0].length).trim(), para });
    para = /\n[ \t]*\n/.test(m[0]);
    last = m.index + m[0].length;
  }
  if (last < text.length) sentences.push({ s: text.slice(last).trim(), para });

  const pieces = sentences.flatMap((x) => splitLong(x.s, maxLen).map((s, i) => ({ s, para: x.para && i === 0 })));

  for (const { s, para: opens } of pieces) {
    if (!s) continue;
    /* Joining with a space is right for a spaced script and wrong for
       one that has none -- it inserts a space into the middle of a
       Japanese sentence, which is the same "added spaces" complaint in
       a different alphabet. */
    const glue = opens ? "\n\n" : (buf && endsCJK(buf) && startsCJK(s) ? "" : " ");
    if ((buf + glue + s).trim().length > maxLen && buf) {
      out.push(buf.trim());
      buf = s;
    } else {
      buf = buf ? buf + glue + s : s;
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out.filter(Boolean);
}

/* A saved segment as the practice page types it: paragraphs split at
   blank lines, a single line break inside one read as a space.

   The same steps as textToParagraphs() in pages/practice-boot.js, which
   is what the practice page calls. The import preview on /texts/add/ uses
   this one to show a segment exactly as it will be typed, and
   scripts/check-your-texts-import.mjs holds the two to the same
   characters on the practice page itself. */
export function typedParagraphs(text) {
  if (!text) return [];
  return normalizeTypeable(text)
    .replace(/\r\n?/g, "\n")
    .split(/\n[ \t]*\n+/)
    .map((b) => b.replace(/\n/g, " ").replace(/[ \t]{2,}/g, " ").trim())
    .filter(Boolean);
}

export function listSaved() {
  return read(KEY_CUSTOM, []);
}

/* The texts a person has removed and may put back (release 488), newest
   removal first: the same records as the list, each with `removedAt`
   (when) and `removedFrom` (its place on the list). They are not on the
   list, so every reader of the list leaves them out. An entry whose id
   is on the list again (a backup or a sync brought the text back) is
   stale and is left out here, and dropped at the next write. */
export function listRemoved() {
  const v = read(KEY_CUSTOM_REMOVED, []);
  if (!Array.isArray(v) || !v.length) return [];
  const live = new Set((listSaved() || []).map((x) => x && x.id));
  return v.filter((x) => x && typeof x.id === "string" && !live.has(x.id));
}

/* The characters the removed texts take: they still count toward the
   browser's total. */
export function removedChars() {
  return listRemoved().reduce((n, x) => n + (x.bytes || 0), 0);
}

/* One sentence for a message that says there is no room, when removed
   texts are part of why. Empty when there are none. */
export function removedRoomNote() {
  return listRemoved().length ? " Removed texts still take room. Deleting them for good, from Removed texts on Your texts, frees it." : "";
}

/* Would a text of `chars` characters not fit even with every text on the
   list deleted, because the removed texts take the room? */
export function removedTakeRoom(chars) {
  const perTotal = idbSupported() ? MAX_TOTAL_CHARS : FALLBACK_TOTAL_CHARS;
  return removedChars() + (chars | 0) > perTotal;
}

/* The list of removed texts, written. None is no key at all. */
function saveRemoved(items) {
  if (!items.length) { remove(KEY_CUSTOM_REMOVED); return true; }
  return write(KEY_CUSTOM_REMOVED, items);
}

/* One chapter holding the given parts, for a text that has no chapter
   structure to keep. */
function oneChapter(parts) {
  return [{ title: FULL_TEXT_TITLE, paragraphs: (parts || []).filter(Boolean).map((text, i) => ({ id: `p${i}`, text })) }];
}

/* A new text's name inside the site: "c_" and twelve letters or
   digits, from the browser's own random source, and never one a saved
   text already has. It was six characters from Math.random() with no
   look at the list, and saving under an id in use would have written
   one text over another. Twelve fits what the account service takes
   (sync/keep.js, TEXT_RE: 4 to 24). `taken` and `random` are for
   scripts/check-custom-storage-branches.mjs. */
const ID_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";
export function newTextId(taken = null, random = null) {
  const used = taken || new Set(listSaved().map((x) => x && x.id));
  const draw = random || (() => {
    const b = new Uint8Array(12);
    crypto.getRandomValues(b);
    // 252 is the largest multiple of 36 a byte holds: no letter is likelier than another.
    return Array.from(b, (v) => (v < 252 ? ID_CHARS[v % 36] : ID_CHARS[Math.floor(Math.random() * 36)])).join("");
  });
  for (;;) {
    const id = "c_" + draw();
    if (!used.has(id)) return id;
  }
}

/* What to say when the browser would not keep a change to a saved
   text. Every write to the list of texts is checked now (rename, the
   place, the word test's setup, Save as lesson, delete); each used to
   report success whatever the browser answered. `what` is the thing
   that was not kept, as the subject of the sentence. */
export function notKept(what) {
  return `${what} was not kept. This browser would not save it, which usually means it is out of room for this site. Delete a text you no longer need, then try again.${removedRoomNote()}`;
}

/* The words in a text, counted as the import preview counts them
   (engine/import-prep.js), so a card and the preview agree. */
export function countWords(s) {
  const m = String(s || "").match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu);
  return m ? m.length : 0;
}

/* Count the words of saved texts that have no count yet: every text
   saved before the count existed, and one that came from the account.
   The count is kept on the text's record so it is worked out once.
   Resolves to { id: words } for the texts it counted; a text whose
   words could not be read is left out and tried again next time. */
export async function fillWordCounts() {
  const out = {};
  for (const it of listSaved()) {
    if (!it || typeof it.words === "number") continue;
    const segs = await getSegments(it.id);
    if (!segs.length) continue;
    let n = 0;
    for (const s of segs) n += countWords(s);
    out[it.id] = n;
  }
  const ids = Object.keys(out);
  if (!ids.length) return out;
  // Read again: the list may have changed while the bodies were read.
  const fresh = listSaved();
  let changed = false;
  for (const x of fresh) {
    if (x && out[x.id] != null && typeof x.words !== "number") { x.words = out[x.id]; changed = true; }
  }
  // Not kept is no loss: the count is worked out again on the next visit.
  if (changed) write(KEY_CUSTOM, fresh);
  return out;
}

/* Delete the bodies no saved text owns.

   A body is ownerless when its delete failed after the list had
   already let go of it, or when a save was interrupted between the
   body and the list. It counts against no limit and shows nowhere, and
   it takes room that the next save may need.

   It is deleted only on the SECOND look, a day or more after the
   first. A save writes the body first and the list after, here and in
   sync/keep.js, so a body can be ownerless for a moment while another
   tab is saving it, and deleting it then would lose a text. Nothing
   takes a day to save. The first look writes the time down; if that
   note cannot be written, nothing is ever deleted, which is the safe
   way to fail.

   Resolves to how many bodies were deleted. Never rejects. */
const OWNERLESS_WAIT_MS = 24 * 60 * 60 * 1000;
export async function sweepOwnerless(now = Date.now()) {
  if (!idbSupported()) return 0;
  /* Both databases since release 4: the old one under the text's id,
     the new one under "2:" and the id. A text's old copy is owned by
     the text for as long as the text is on the list, so the way back
     is never swept. */
  let ids;
  try { ids = await idbListIds(); } catch { return 0; }
  let ids2 = [];
  try { ids2 = await textsDb.listDocIds(); } catch {}
  /* A removed text is owned too: its words stay until it is deleted for
     good or put back (release 488). */
  const owned = new Set([...listSaved(), ...listRemoved()].map((x) => x && x.id));
  const prev = read(KEY_CUSTOM_OWNERLESS, {}) || {};
  const seen = {};
  const due = [];
  for (const key of [...ids, ...ids2.map((id) => "2:" + id)]) {
    const id = key.startsWith("2:") ? key.slice(2) : key;
    if (owned.has(id)) continue;
    const first = Number(prev[key]) || 0;
    if (first && now - first >= OWNERLESS_WAIT_MS) due.push(key);
    else seen[key] = first || now;
  }
  let gone = 0;
  for (const key of due) {
    const id = key.startsWith("2:") ? key.slice(2) : key;
    // The list is read again for each one, at the last moment.
    if (listSaved().some((x) => x && x.id === id) || listRemoved().some((x) => x && x.id === id)) continue;
    try { await (key.startsWith("2:") ? textsDb.deleteText(id) : idbDelete(id)); gone++; }
    catch { seen[key] = prev[key]; }
  }
  if (Object.keys(seen).length || Object.keys(prev).length) {
    if (!write(KEY_CUSTOM_OWNERLESS, seen)) return gone;
  }
  return gone;
}

/* How many segments a saved item has, whether it is a new index record
   (segCount) or a legacy one with the bodies still inline (segments). */
export function segCountOf(item) {
  if (!item) return 0;
  if (typeof item.segCount === "number") return item.segCount;
  return Array.isArray(item.segments) ? item.segments.length : 0;
}

/* The segment bodies for one saved text. Legacy records still carry
   them inline; everything saved since the IndexedDB split reads from
   there. Returns [] rather than throwing -- the caller renders a
   message, it does not crash the practice page. */
export async function getSegments(id) {
  /* Since release 4 a text's parts are its paragraphs, read from the
     new database (texts-db.js). A text not yet there is moved now, on
     this first read (texts-move.js); if the move is refused, or the new
     copy cannot be read, the old copy below still answers. */
  await moveText(id);
  const doc = await movedDoc(id);
  if (doc) return doc.flatMap((c) => c.paragraphs.map((p) => p.text));
  const item = getSaved(id);
  if (item && Array.isArray(item.segments) && item.segments.length) return item.segments;
  if (!idbSupported()) return [];
  try {
    const segs = await idbGet(id);
    return Array.isArray(segs) ? segs : [];
  } catch {
    return [];
  }
}

/* How many chapters a saved text has. Zero means "not computed yet",
   not "none" -- getChapters() always comes back with at least one. */
export function chapCountOf(item) {
  if (!item) return 0;
  if (typeof item.chapCount === "number") return item.chapCount;
  return Array.isArray(item.chapters) ? item.chapters.length : 0;
}

/* The chapter structure for one saved text, in the library's shape:
   [{ title, paragraphs: [{ id, text }] }].

   Three sources, in order:

     1. inline on the index record -- the no-IndexedDB fallback path;
     2. IndexedDB, where every text imported since 2026-09-16 has it;
     3. computed here, from the segments, for everything imported
        before that.

   Case 3 is why this is async and why it writes. A text saved last
   month has segments and nothing else; re-deriving its chapters on
   every visit to /texts/ would walk a whole book's worth of text each
   time, so the result is stored once and the index record's chapCount
   is filled in to match.

   What case 3 can and cannot do: segments are ~500-character sentence
   chunks joined back with spaces, so most of the document's line
   breaks are already gone by the time we see them. A heading that sat
   on its own line usually no longer does, and the honest answer for
   those texts is one "Full text" chapter read six paragraphs at a
   time. Re-importing the file gets the real chapters. This is stated
   in the /texts/ copy rather than hidden.

   Returns [] only when the body itself could not be read back. */
async function movedDoc(id) {
  const item = getSaved(id);
  if (!item || item.v !== 2 || !idbSupported()) return null;
  try { return await textsDb.getDoc(id); } catch { return null; }
}

export async function getChapters(id) {
  await moveText(id);
  const doc = await movedDoc(id);
  if (doc) return doc;
  const item = getSaved(id);
  if (item && Array.isArray(item.chapters) && item.chapters.length) return item.chapters;

  const useIdb = idbSupported();
  if (useIdb) {
    try {
      const stored = await idbGetChapters(id);
      if (stored && stored.length) return stored;
    } catch {
      // Fall through and compute; a read failure is not a reason to
      // tell the user their text has no chapters.
    }
  }

  const segs = await getSegments(id);
  if (!segs.length) return [];
  const built = buildChapters(segs.map((x) => tidyOld(x, item) || x).join(" "));
  if (!built.length) return [];

  if (useIdb) {
    try { await idbPutChapters(id, built); } catch {}
  }
  // Keep the list page's count honest whether or not the write landed.
  setChapCount(id, built.length);
  return built;
}

/* Record the chapter count on the index record, best-effort. Losing it
   costs a label on /texts/, never the text. */
function setChapCount(id, n) {
  const list = listSaved();
  const i = list.findIndex((x) => x.id === id);
  if (i < 0 || list[i].chapCount === n) return true;
  list[i].chapCount = n;
  /* Not kept is no loss and needs no message: the chapters themselves
     are in the database, and the count is filled in again on the next
     read. */
  return write(KEY_CUSTOM, list);
}

/* Everything saveText() works out about a text before it stores it:
   the sanitized content, the segments and the chapter structure, and a
   list of what sanitizing changed. Pure, so the import page can run it
   in a Web Worker (workers/import-worker.js) to draw its preview, and
   hand the result back to saveText() as `prepared` -- what was
   previewed is then what is saved, and a 5 MB book is not worked
   through twice on the page's own thread. */
export function buildRecord({ raw, clean = true, chapters = null, perText = MAX_TEXT_CHARS, kind: asked = "prose", markup = false }) {
  /* The kind (engine/text-kind.js): verse, code or a list keeps its lines
     and, for verse and code, its indentation. Code is not a scanned book,
     so the cleanup of scanner marks is not run on it, whatever the
     person's answer for the text. */
  const kind = kindOf({ kind: asked });
  const lined = kind !== "prose";
  const rep = sanitizeReport(lined ? prepareKindText(raw) : raw, { clean: clean && kind !== "code", keepIndent: lined, markup });
  const content = rep.text;

  // Truncate here rather than in sanitize, so the result can say so.
  const truncatedFrom = content.length > perText ? content.length : 0;
  const body = truncatedFrom ? clipToSentence(content, perText) : content;
  const segments = content ? chunk(body) : [];

  /* The chapter view, built alongside the segments and from the same
     characters. Both structures describe ONE document, so they are
     saved together in one record -- see custom-store.js.

     A parser that already knows where the chapters are hands them over
     (an EPUB's spine items ARE its chapters; detecting them again from
     the joined text would be throwing away better information). Each
     supplied body is put through the same sanitize() the joined text
     went through, with the same `clean` answer, or the chapter view
     would ask the user to type characters the segment view had already
     removed.

     A truncated import ignores the parser's list and detects on what
     was actually KEPT: chapters covering text that was cut off would
     send the reader to pages that are not there.

     Never fatal. A text whose chapters cannot be built still saves and
     still reads by segment. */
  let structure = [];
  if (content) {
    try {
      const supplied = (!truncatedFrom && Array.isArray(chapters) && chapters.length)
        ? chapters
            .map((c, i) => ({
              title: String((c && c.title) || "").replace(/\s+/g, " ").trim().slice(0, 120) || `Section ${i + 1}`,
              body: sanitize(lined ? prepareKindText((c && c.body) || "") : ((c && c.body) || ""), { clean: clean && kind !== "code", keepIndent: lined, markup }),
            }))
            .filter((c) => c.body)
        : null;
      structure = buildChapters(supplied && supplied.length ? supplied : body, kind);
    } catch {
      structure = [];
    }
  }
  return { content, body, truncatedFrom, segments, structure, changes: rep.changes, ocr: rep.ocr, clean, perText, kind };
}

/* The saved texts that saving `chars` more characters would delete to
   make room, oldest first, by title. Empty when it fits. The import
   page asks before saving when this is not empty: the texts used to be
   deleted first and reported afterwards. */
export function planEviction(chars) {
  const perTotal = idbSupported() ? MAX_TOTAL_CHARS : FALLBACK_TOTAL_CHARS;
  const list = listSaved().slice();
  let total = list.reduce((n, x) => n + (x.bytes || 0), 0) + removedChars() + (chars | 0);
  const out = [];
  while (total > perTotal && list.length) {
    const drop = list.pop();
    total -= drop.bytes || 0;
    out.push(drop.title);
  }
  return out;
}

export async function saveText({ title, raw, meta, sample, sampleVersion, clean = true, chapters = null, prepared = null, kind = "prose" }) {
  const useIdb = idbSupported();
  const perText = useIdb ? MAX_TEXT_CHARS : FALLBACK_TEXT_CHARS;
  /* A preview built for this browser's ceiling and this cleanup answer
     is used as it is; anything else is worked out again here.

     A prepared record can also be REMOTE: its segments and chapters
     stay in the import worker that built them (pages/custom-boot.js),
     which writes them to IndexedDB itself when asked. A 5 MB book is
     then never copied onto the page's thread at all, where copying it
     held the page for most of a second on a slow phone. `remote.store(id)`
     writes the bodies; `remote.fallback(chars)` hands back a copy cut to
     `chars` for the no-database path, which keeps them inline. */
  const fits = prepared && prepared.perText === perText && prepared.clean === clean && kindOf({ kind: prepared.kind }) === kindOf({ kind });
  const remote = fits && prepared.remote ? prepared.remote : null;
  const rec = remote ? prepared
    : (fits && typeof prepared.body === "string") ? prepared
    : buildRecord({ raw, clean, chapters, perText, kind });
  // A prepared record may leave `content` out when it is the same as
  // `body` (nothing was cut), to save copying a whole book twice.
  const content = remote ? null : (rec.content != null ? rec.content : rec.body);
  if (remote ? !rec.bodyLength : !content) throw new Error("There is no text left once the formatting is taken out. Paste or choose a text with words in it.");

  let truncatedFrom = rec.truncatedFrom;
  let body = remote ? null : rec.body;
  let segments = remote ? null : rec.segments;
  let structure = remote ? null : rec.structure;
  let bodyLength = remote ? rec.bodyLength : body.length;
  let segCount = remote ? rec.segCount : segments.length;
  let chapTotal = remote ? rec.chapCount : structure.length;

  const id = newTextId();

  // Try IndexedDB first. A rejection here is a real event -- quota,
  // private mode, a corrupt database -- so fall back to the old inline
  // path at the old ceiling and let the caller say the text was cut.
  let storedInIdb = false;
  let fallbackReason = useIdb ? null : "unavailable";
  if (useIdb) {
    try {
      /* The new database (release 4): the text as its paragraphs. The
         import worker writes a remote record's itself. A text whose
         chapters could not be built is kept as one chapter of its
         parts, so it is never without words. */
      if (remote) await remote.store(id);
      else await textsDb.putDoc(id, structure && structure.length ? structure : oneChapter(segments));
      storedInIdb = true;
    } catch {
      // The database exists and turned the write down -- almost always
      // out of room. That is a different sentence to the user than
      // "this browser has no database", so keep them apart.
      fallbackReason = "refused";
    }
  }
  if (!storedInIdb && remote) {
    const fb = await remote.fallback(FALLBACK_TEXT_CHARS);
    body = fb.body;
    segments = fb.segments;
    structure = fb.structure || [];
    if (fb.clipped) truncatedFrom = rec.contentLength || bodyLength;
  } else if (!storedInIdb && body.length > FALLBACK_TEXT_CHARS) {
    truncatedFrom = content.length;
    body = clipToSentence(body, FALLBACK_TEXT_CHARS);
    segments = chunk(body);
    try { structure = buildChapters(body, kindOf(rec)); } catch { structure = []; }
  }
  if (!storedInIdb) {
    bodyLength = body.length;
    segCount = segments.length;
    chapTotal = structure.length;
  }
  /* How many words, for the card. The import worker has counted a
     remote record's (import-session.js); a body on this thread is
     counted here. Left off when unknown, and fillWordCounts() counts
     it on the page. */
  const words = (!remote || !storedInIdb) && typeof body === "string" ? countWords(body)
    : typeof rec.words === "number" ? rec.words : null;

  const item = {
    id,
    title: (title || "Untitled").slice(0, 80),
    createdAt: new Date().toISOString(),
    bytes: bodyLength,
    segCount,
    // Where the reader got to. Without this, coming back to a 481-segment
    // import drops you at segment 1 every time.
    lastSeg: 0,
    // Optional source metadata (author, year, source/work, kind) so
    // the practice page can render an attribution header when typing
    // imported corpus items.
    meta: meta || null,
  };
  /* Only written when it is false. Every record saved before this
     existed lacks the field, and the display path reads a missing
     field as "yes, clean it" -- which is what repairs an import that
     is already sitting in this browser full of scanner junk. Writing
     `clean: true` would be noise in every index record and would make
     "old record" and "opted in" indistinguishable. */
  if (clean === false) item.clean = false;
  if (words != null) item.words = words;
  /* verse, code or list (engine/text-kind.js); prose is kept as nothing. */
  if (kindOf(rec) !== "prose") item.kind = kindOf(rec);
  // The bundled sample. Marked so the list can label it, so deleting it
  // can be remembered, and so a later build can tell that the copy in
  // this browser is out of date. See engine/custom-sample.js.
  if (sample) {
    item.sample = true;
    if (sampleVersion) item.sampleVersion = String(sampleVersion);
  }
  /* In the new database a part is a paragraph, and the count the site
     reads (`segCount`) is the count of parts. The inline fallback below
     keeps the old shape, and is read the old way. */
  if (storedInIdb) {
    item.v = 2;
    item.segCount = remote ? (typeof rec.partCount === "number" ? rec.partCount : segCount)
      : (structure && structure.length ? structure : oneChapter(segments)).reduce((n, c) => n + c.paragraphs.length, 0);
    delete item.lastSeg;
  }
  // Only the fallback path keeps bodies in the index record.
  if (!storedInIdb) item.segments = segments;

  /* Where the chapter structure ended up, and therefore whether the
     count on the index record can be trusted.

     With IndexedDB it is in the record beside the segments. Without it,
     the index record is localStorage and already holds the whole body
     once; a second copy of the same words as paragraphs would roughly
     double that against a 5 MB origin budget shared with the user's
     entire practice history. So it is inlined only for a short text.

     A long text on the fallback path is NOT left without chapters --
     getChapters() derives them from the inline segments on demand. It
     just cannot be counted here, so chapCount is left off rather than
     guessed, and the first real read fills it in. */
  const stored = storedInIdb
    || (chapTotal > 0 && bodyLength <= FALLBACK_INLINE_CHAPTER_CHARS);
  if (!storedInIdb && stored) item.chapters = structure;
  if (stored && chapTotal) item.chapCount = chapTotal;
  /* Say so when the structure could not be kept. getChapters() will
     still produce something readable from the segments, but it will be
     one "Full text" chapter rather than this text's real chapters, and
     a chapter list that silently disagrees with the document is worse
     than one that explains itself. /texts/ reads this flag and puts a
     line on the card. */
  if (!stored) item.chaptersUnavailable = true;

  const previous = listSaved();
  const list = [item, ...previous];

  // Evicting the oldest saved texts to make room used to happen in
  // silence. Report it -- deleting something the user saved is not a
  // detail they should discover later.
  const perTotal = useIdb ? MAX_TOTAL_CHARS : FALLBACK_TOTAL_CHARS;
  const evicted = [];
  const evictedIds = [];
  let total = list.reduce((s, x) => s + (x.bytes || 0), 0) + removedChars();
  while (total > perTotal && list.length > 1) {
    const drop = list.pop();
    total -= drop.bytes || 0;
    evicted.push(drop.title);
    evictedIds.push(drop.id);
  }

  /* Even with every other text gone the removed ones leave no room: say
     so, and what frees it, and keep nothing. */
  if (total > perTotal && removedChars()) {
    if (storedInIdb) textsDb.deleteText(id).catch(() => {});
    throw new Error("There is no room in this browser for this text." + removedRoomNote());
  }

  // write() returns false when the browser refuses the quota, and the
  // old code ignored it -- the toast said "Saved" whether or not
  // anything had been. Put the previous list back and say what happened.
  if (!write(KEY_CUSTOM, list)) {
    write(KEY_CUSTOM, previous);
    if (storedInIdb) textsDb.deleteText(id).catch(() => {});
    throw new Error("Your browser is out of storage for this site. Delete a saved text and try again." + removedRoomNote());
  }

  // The index is committed, so the evicted bodies are now unreachable.
  for (const dead of evictedIds) { idbDelete(dead).catch(() => {}); textsDb.deleteText(dead).catch(() => {}); noteGone("t", dead); }
  // A copy of the record beside the words, which brings the text back if the browser clears the list (texts-move.js, recoverList).
  if (storedInIdb) textsDb.putRecord(item).catch(() => {});
  // Signed in, the account keeps it too, under its caps (sync/keep.js).
  touched();

  return { ...item, truncatedFrom, evicted, storedInIdb, fallbackReason, chapCount: item.chapCount != null ? item.chapCount : chapTotal };
}

/* Move legacy records -- bodies inline in localStorage -- into
   IndexedDB, and drop the inline copies so the quota comes back.
   Best-effort per item: a text that fails to move keeps its inline
   segments and stays readable.

   Only /texts/ calls this, so someone who never opens that page keeps
   their inline bodies indefinitely. That is fine -- getSegments() reads
   both shapes -- it just means the quota comes back on a visit to
   /texts/, not on the next page load anywhere. */
export async function migrateInlineToIdb() {
  if (!idbSupported()) return 0;
  const list = listSaved();
  const stale = list.filter((x) => x && Array.isArray(x.segments) && x.segments.length);
  if (!stale.length) return 0;

  const moved = new Set();
  for (const item of stale) {
    try {
      // The chapters travel with the segments. A record written on the
      // no-IndexedDB path can carry an inline chapter structure too,
      // and leaving that behind would defeat the point of this
      // function -- the localStorage quota is what it is reclaiming.
      await idbPut(item.id, item.segments, Array.isArray(item.chapters) ? item.chapters : undefined);
      moved.add(item.id);
    } catch {
      // Leave this one inline; it still works, it just still costs quota.
    }
  }
  if (!moved.size) return 0;

  // Re-read rather than reusing `list`: another handler on this page may
  // have pinned or deleted something while the writes were in flight.
  const fresh = listSaved().map((x) => {
    if (!x || !moved.has(x.id)) return x;
    const { segments, chapters, ...rest } = x;
    const out = { ...rest, segCount: rest.segCount != null ? rest.segCount : segments.length };
    if (Array.isArray(chapters) && chapters.length && out.chapCount == null) out.chapCount = chapters.length;
    return out;
  });
  write(KEY_CUSTOM, fresh);
  return moved.size;
}

/* A run of a text was recorded: note when (`typedAt`, which orders Where
   you left off on Your texts). The place itself is the reader's, the
   profile's bookProgress, and the way is always "chapter"; it is kept
   only so a copy of the record from before release 486 still reads. A
   checked write like the rest: false when the browser would not keep it. */
export function noteTyped(id, by) {
  const list = listSaved();
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) return true;
  list[i].typedAt = new Date().toISOString();
  list[i].typedBy = by === "chapter" ? "chapter" : "segment";
  return write(KEY_CUSTOM, list);
}

export const LIMITS = {
  perText: MAX_TEXT_CHARS,
  total: MAX_TOTAL_CHARS,
  fallbackPerText: FALLBACK_TEXT_CHARS,
  fallbackTotal: FALLBACK_TOTAL_CHARS,
};

export function deleteSaved(id, { remember = true } = {}) {
  /* A text on the list, or one that was removed and is deleted for good
     now (release 488). Either way it is gone from this browser, with its
     words, its place and its numbers. */
  const live = getSaved(id);
  const removed = live ? null : listRemoved().find((x) => x.id === id) || null;
  const gone = live || removed;
  /* The list first, and nothing else unless the browser took it: a
     body deleted under a text still on the list would be a text that
     opens empty. Returns false, and the page says the text is still
     there. A body whose own delete fails after this is found by
     sweepOwnerless(). A removed text is dropped from its own list the
     same way. */
  if (removed) {
    if (!saveRemoved(listRemoved().filter((x) => x.id !== id))) return false;
  } else {
    const list = listSaved().filter((x) => x.id !== id);
    if (!write(KEY_CUSTOM, list)) return false;
    // A stale entry for the same id (the text came back) goes too, if the browser lets it.
    if (live && read(KEY_CUSTOM_REMOVED, null)) saveRemoved(listRemoved().filter((x) => x.id !== id));
  }
  // Both copies: a deleted text is not kept as a way back.
  if (idbSupported()) { idbDelete(id).catch(() => {}); textsDb.deleteText(id).catch(() => {}); }
  /* A text in an account leaves a record of the delete, so it is deleted
     on the account's other devices too (sync/keep-marks.js), and its words
     leave the account. A text removed before release 493 left that record
     when it was removed, and has no other. */
  noteGone("t", id);
  /* The chapter reader's progress is not on the record. It lives on the
     PROFILE, under bookProgress["custom:<id>"], because a custom text
     read by chapter uses the library reader's storage exactly as a book
     does. Deleting the text without it leaves a map entry nobody can
     see, reach or clear -- and ids are six random characters, so a
     future one could in principle collide with it and inherit progress
     for paragraphs it never had. Best-effort: failing to tidy up must
     never stop the delete itself. */
  try {
    /* The reset note is written even when this device has no progress for
       the text: another device may have some, and without the note the
       fold would bring it back. */
    updateActive((p) => {
      if (p && p.bookProgress) delete p.bookProgress[customBookSlug(id)];
      /* Its totals go with it (engine/text-stats.js), unless the sample
         is only being replaced by a newer one. The runs kept first are
         folded in, so they cannot bring the totals back. */
      if (p && remember) { ensureTextStats(p); dropText(p, id); }
      return markReset(p, `book:${customBookSlug(id)}`);
    });
  } catch {}
  // Deleting the bundled sample has to stick. Reseeding it on the next
  // visit would mean the Delete button did not work.
  //
  // remember:false is for replacing an out-of-date sample with a newer
  // one -- that is not the user deleting it, and tombstoning there would
  // make an upgrade look like a deletion.
  if (remember && gone && gone.sample) write(KEY_CUSTOM_SAMPLE, "dismissed");
  return true;
}

/* Is this text's record in an account (sync/keep-marks.js)? Only then does
   its time matter to anyone. */
function inAccount(id) {
  try { return !!readKeep().own["t:" + id]; } catch { return false; }
}
/* A time, as ISO text, after `was` (a record's time, or none) and not
   before `now`. */
const laterThan = (was, now) => new Date(Math.max(now, (Date.parse(was) || 0) + 1)).toISOString();

/* ── Remove and put back (release 488; plans/your-texts.md, "Edit,
   remove, export") ────────────────────────────────────────────────
   Remove takes a text off the list at once and keeps it, so it can be
   put back (Undo, or Removed texts) for REMOVED_KEEP_DAYS days. What
   moves is the text's RECORD: from the list (KEY_CUSTOM) to
   KEY_CUSTOM_REMOVED, with the time it was removed and the place it had
   on the list. Its words stay where they are, in the databases. So every
   reader of the list (the lessons, Where you left off, Export all, the
   word lists, Stats) leaves a removed text out without a change.

   Its place (the profile's bookProgress), its numbers and its lesson
   results are not touched: they go only when the text is deleted for
   good (deleteSaved). With an account (release 493), the text stays in it,
   marked removed with the time, for its 30 days: its other devices move
   it to their own Removed texts, Put back on any of them takes it back
   on all, and deleting it for good, or the end of the 30 days, takes its
   words out of the account (sync/keep.js). An account's note that the
   text was deleted here, left by a removal before release 493, is
   honored as it was (see restoreSaved).

   Every write is checked. The removed list is written first and the list
   second, so a browser that refuses either leaves the text where it was,
   and says so. */
export function removeSaved(id, now = Date.now()) {
  const list = listSaved();
  const at = list.findIndex((x) => x && x.id === id);
  if (at < 0) return null;
  const item = list[at];
  const rec = { ...item, removedAt: new Date(now).toISOString(), removedFrom: at };
  /* In an account, the removal is a change of the record that beats every
     earlier one, and its time is the time of the removal. */
  if (inAccount(id)) rec.at = laterThan(item.at, now);
  const before = listRemoved();
  /* The bundled sample is marked dismissed at once, so it is not seeded
     again while it is removed or after. */
  const marker = read(KEY_CUSTOM_SAMPLE, null);
  const undoMarker = () => { if (item.sample) { if (marker === null) remove(KEY_CUSTOM_SAMPLE); else write(KEY_CUSTOM_SAMPLE, marker); } };
  if (item.sample && !write(KEY_CUSTOM_SAMPLE, "dismissed")) return false;
  if (!saveRemoved([rec, ...before.filter((x) => x.id !== id)])) { undoMarker(); return false; }
  if (!write(KEY_CUSTOM, list.filter((_, i) => i !== at))) {
    saveRemoved(before);
    undoMarker();
    return false;
  }
  // The copy beside the words keeps the time too, so a cleared list cannot bring a removed text back (texts-move.js, recoverList).
  if (item.v === 2 && idbSupported()) textsDb.putRecord(rec).catch(() => {});
  /* A text in an account stays there while it is removed (release 493),
     marked with when it was removed, so the account's other devices move
     it to their own Removed texts and a Put back anywhere takes it back
     everywhere. Nothing is deleted until it is deleted for good. */
  touched();
  return rec;
}

/* Drop a removed text's entry, nothing else: its words are not touched.
   For a text that came back by another way (a backup file). True when the
   browser kept the change. */
export function dropRemoved(id) {
  const raw = read(KEY_CUSTOM_REMOVED, []);
  const items = Array.isArray(raw) ? raw.filter((x) => x && typeof x.id === "string") : [];
  if (!items.some((x) => x.id === id)) return true;
  return saveRemoved(items.filter((x) => x.id !== id));
}

/* The time to give a text that is put back, when the account has a note
   that it was deleted here: a time after that note, so the text's record
   is the later one wherever the two meet (sync/keep.js, later()). Null
   when there is no such note, and the record keeps the time it had. */
export function putBackAt(id, now = Date.now()) {
  try {
    const g = readKeep().gone["t:" + id];
    if (!g) return null;
    return new Date(Math.max(now, (Date.parse(g.at) || 0) + 1)).toISOString();
  } catch { return null; }
}

/* Put a removed text back on the list, as it was: at the place it had
   (or the last, when the list is shorter now), with its title, words,
   numbers, place and lesson switch. Resolves to the record, null when
   no such removed text is here, or false when the browser would not
   keep the change (nothing is then changed).

   With an account: the note that the text was deleted here stays until
   the text's words are sent again, as it does for a new text, and the
   record is given a time after it (putBackAt), so no device that heard
   of the removal deletes the text again, and every one that did takes it
   back. Nothing here deletes the text on this device: that happens only
   to a text the account owns, and removing let go of it
   (sync/keep-marks.js, noteGone). */
export function restoreSaved(id, now = Date.now()) {
  const removed = listRemoved();
  const rec = removed.find((x) => x.id === id);
  if (!rec) return null;
  const { removedAt, removedFrom, ...item } = rec;
  /* Back in its folder, or in none when the folder is gone by now. */
  if (item.folder) { const f = findFolder(item.folder); if (f) item.folder = f; else delete item.folder; }
  const stamp = putBackAt(id, now);
  if (stamp) item.at = stamp;
  /* In an account, putting back is a change of the record that beats the
     removal, so every device that heard of the removal takes it back. */
  if (inAccount(id)) item.at = laterThan(new Date(Math.max(Date.parse(stamp) || 0, Date.parse(rec.at) || 0)).toISOString(), now);
  const list = listSaved();
  const place = Number.isInteger(removedFrom) ? Math.max(0, Math.min(list.length, removedFrom)) : 0;
  const marker = read(KEY_CUSTOM_SAMPLE, null);
  if (item.sample && marker !== null) remove(KEY_CUSTOM_SAMPLE);
  const undoMarker = () => { if (item.sample && marker !== null) write(KEY_CUSTOM_SAMPLE, marker); };
  const next = [...list.slice(0, place), item, ...list.slice(place)];
  if (!write(KEY_CUSTOM, next)) { undoMarker(); return false; }
  if (!saveRemoved(removed.filter((x) => x.id !== id))) {
    write(KEY_CUSTOM, list);
    undoMarker();
    return false;
  }
  if (item.v === 2 && idbSupported()) textsDb.putRecord(item).catch(() => {});
  touched();
  return item;
}

/* Delete for good every removed text kept longer than REMOVED_KEEP_DAYS,
   and drop entries that came back onto the list. Silent. A text whose
   removal has no readable time is given today's, so it is kept the full
   time. Resolves to how many were deleted. */
export function purgeRemoved(now = Date.now()) {
  const raw = read(KEY_CUSTOM_REMOVED, []);
  if (!Array.isArray(raw) || !raw.length) return 0;
  const items = listRemoved();
  const cutoff = now - REMOVED_KEEP_DAYS * 24 * 60 * 60 * 1000;
  let fixed = false;
  for (const x of items) if (Number.isNaN(Date.parse(x.removedAt))) { x.removedAt = new Date(now).toISOString(); fixed = true; }
  if (fixed || items.length !== raw.length) saveRemoved(items);
  let n = 0;
  for (const x of items) {
    if (Date.parse(x.removedAt) > cutoff) continue;
    if (deleteSaved(x.id)) n++;
  }
  return n;
}

/* Start a text over (release 486): clear its one place, the marks of
   what was typed and the spot left part way in a page, so it opens at
   the beginning with nothing typed. The text itself, its title and its
   place on the list are not touched. A note of the reset goes with the
   profile, as for a deleted text, so another device does not bring the
   marks back. Resolves to true when the browser kept the change. */
export function startOver(id) {
  const slug = customBookSlug(id);
  let saved = null;
  try {
    saved = updateActive((p) => {
      if (p && p.bookProgress) delete p.bookProgress[slug];
      if (p && p.resume) for (const k of Object.keys(p.resume)) if (k.startsWith(`b:${slug}:`)) delete p.resume[k];
      return markReset(p, `book:${slug}`);
    });
  } catch { saved = null; }
  return !!saved;
}

/* Used by the settings "wipe everything" button -- clearing the
   localStorage keys alone would leave every imported book on disk. */
export async function deleteAllSaved() {
  if (!idbSupported()) return;
  try { await idbClearAll(); } catch {}
  try { await textsDb.clearAll(); } catch {}
}

export function getSaved(id) {
  return listSaved().find((x) => x.id === id) || null;
}

/* Change a saved text's title.

   The title lives in exactly one place: the index record in
   localStorage. The bodies in IndexedDB (custom-store.js) carry
   segments and chapters and no title, and the practice page reads the
   title back through getSaved() on every load -- the segment reader at
   practice-boot's custom branch and the chapter reader's
   state._book.title both -- so writing here is the whole rename. If a
   second copy of the title is ever introduced, this function is where
   it has to be kept in step.

   Trims, ignores an empty result, and holds to the same 80-character
   ceiling saveText() applies, so a renamed record cannot be shaped
   differently from a freshly imported one.

   Returns the updated record, or null when the id is unknown or the
   new title was blank. */
export function renameSaved(id, title) {
  const next = String(title == null ? "" : title).replace(/\s+/g, " ").trim().slice(0, 80);
  if (!next) return null;
  const list = listSaved();
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) return null;
  list[i].title = next;
  // When it last changed, so the latest change wins across devices.
  list[i].at = new Date().toISOString();
  if (!write(KEY_CUSTOM, list)) return false;
  touched();
  return list[i];
}

/* ── Word tests from a saved text ────────────────────────────────
   Reading a text by segment or by chapter types it as written. A word
   test treats the same text as a word list instead:

     mode    "repeat"   the words in order, looping when they run out
             "random"   words drawn at random, repeats allowed
             "shuffle"  every word once in a shuffled order (and a fresh
                        shuffle after that if the limit asks for more)
     limit   { kind: "words", n }     that many words
             { kind: "time", n }      n seconds; the engine ends the run
             { kind: "sections", n }  the first n segments of the text
     filter  optional pattern ("Only words that match"); only matching
             words are used

   The choice is stored on the saved text's own index record (`play`),
   not in the practice URL: a filter is something the reader typed, and
   a page address is the one thing analytics always sees. The URL only
   says "word test" (&cm=1). */
export const PLAY_MODES = ["repeat", "random", "shuffle"];
export const PLAY_LIMITS = ["words", "time", "sections"];

/* Compile a word filter without trusting it. Returns { re, error }:
   re is null for an empty pattern (no filter) and for an invalid one,
   in which case error is a sentence fit to show beside the field. The
   pattern is capped at 200 characters and is only ever tested against
   single words cut to 64, which keeps a pathological pattern from
   having anything long to backtrack over. */
export function compileWordFilter(src) {
  const s = String(src == null ? "" : src).trim();
  if (!s) return { re: null, error: null };
  if (s.length > 200) return { re: null, error: "That pattern is too long (200 characters at most)." };
  try {
    return { re: new RegExp(s, "u"), error: null };
  } catch (err) {
    const why = err && err.message ? String(err.message).replace(/^Invalid regular expression:\s*/i, "") : "";
    return { re: null, error: "That is not a valid pattern" + (why ? ": " + why : ".") };
  }
}

export function normalizePlay(play) {
  const p = play || {};
  const kind = PLAY_LIMITS.indexOf(p.limit && p.limit.kind) !== -1 ? p.limit.kind : "words";
  const max = kind === "time" ? 3600 : kind === "sections" ? 9999 : 2000;
  const n = Math.max(1, Math.min(max, parseInt(p.limit && p.limit.n, 10) || (kind === "time" ? 60 : kind === "sections" ? 1 : 50)));
  return {
    mode: PLAY_MODES.indexOf(p.mode) !== -1 ? p.mode : "repeat",
    limit: { kind, n },
    filter: String(p.filter == null ? "" : p.filter).trim().slice(0, 200),
  };
}

export function setPlayConfig(id, play) {
  const list = listSaved();
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) return null;
  list[i].play = normalizePlay(play);
  list[i].at = new Date().toISOString();
  if (!write(KEY_CUSTOM, list)) return false;
  touched();
  return list[i].play;
}

/* buildPlayText(segments, play, rng) -> { text, words, timeSec, error }

   Pure. `words` is how many words the pool held after the filter (0
   means nothing matched, and text is ""). timeSec is set for a time
   limit: the text is then a generous stream (5 words a second, which
   is 300 wpm) and the engine's clock ends the run. */
export function buildPlayText(segments, play, rng = Math.random) {
  const cfg = normalizePlay(play);
  const { re, error } = compileWordFilter(cfg.filter);
  if (error) return { text: "", words: 0, timeSec: 0, error };
  const segs = cfg.limit.kind === "sections" ? (segments || []).slice(0, cfg.limit.n) : (segments || []);
  let pool = segs.join(" ").split(/\s+/).filter(Boolean);
  if (re) pool = pool.filter((w) => re.test(w.slice(0, 64)));
  if (!pool.length) return { text: "", words: 0, timeSec: 0, error: null };
  const want = cfg.limit.kind === "words" ? cfg.limit.n
    : cfg.limit.kind === "time" ? Math.min(6000, cfg.limit.n * 5)
    : Math.min(2000, pool.length);
  const shuffled = () => {
    const a = pool.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const out = [];
  if (cfg.mode === "random") {
    while (out.length < want) out.push(pool[Math.floor(rng() * pool.length)]);
  } else if (cfg.mode === "shuffle") {
    while (out.length < want) out.push(...shuffled().slice(0, want - out.length));
  } else {
    for (let i = 0; out.length < want; i++) out.push(pool[i % pool.length]);
  }
  return { text: out.join(" "), words: pool.length, timeSec: cfg.limit.kind === "time" ? cfg.limit.n : 0, error: null };
}

/* ── How much at a time (release 491) ─────────────────────────────
   What one run of a text is: a page (six paragraphs, the default), a
   chapter, or a part (one paragraph). It is a setting of the text, kept on
   its record as `pace` (nothing is stored for a page, the default), and it
   changes what one run is, and where Continue, the Contents and Next go,
   and nothing else. A text has one place, a character in a paragraph,
   whichever is chosen, so a change never loses the place or a typed mark.
   It stays on this device, as the word test's setup does, and Export all
   carries it. */
export const PACES = ["page", "chapter", "part"];
export const paceOf = (item) => (item && PACES.indexOf(item.pace) !== -1 ? item.pace : "page");

export function setPace(id, pace) {
  if (PACES.indexOf(pace) === -1) return null;
  const list = listSaved();
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) return null;
  if (paceOf(list[i]) === pace) return pace;
  if (pace === "page") delete list[i].pace; else list[i].pace = pace;
  if (!write(KEY_CUSTOM, list)) return false;
  return pace;
}

/* The words of a passage: whole paragraphs from the one at `from` (an
   index over every paragraph of the text, in order), in one string, up to
   `chars` characters, but never fewer than one paragraph; one longer than
   that is cut at a sentence end. Null when there is nothing there. Pure. */
export function passageText(chapters, from, chars) {
  const paras = [];
  for (const c of Array.isArray(chapters) ? chapters : []) for (const p of (c && c.paragraphs) || []) paras.push(String((p && p.text) || ""));
  const out = [];
  let n = 0;
  for (let i = Math.max(0, from | 0); i < paras.length; i++) {
    const t = paras[i].trim();
    if (!t) continue;
    if (out.length && n + 1 + t.length > chars) break;
    out.push(t);
    n += (out.length > 1 ? 1 : 0) + t.length;
  }
  if (!out.length) return null;
  const text = out.join(" ");
  return text.length > chars ? clipToSentence(text, chars) : text;
}

/* What a dictation of a text reads and has typed (release 502), from the
   paragraph at `from` (an index over every paragraph, as passageText
   counts), by the text's kind. Prose is one string cut at sentence ends,
   as passageText cuts a passage, up to `chars`. Verse and a list are an
   array of lines, one for each line, for a voice cannot say a line break:
   each line is its own piece, and the break is neither said nor typed;
   whole lines up to `chars`, never fewer than one. Code is null (a voice
   cannot say code), and so is a text with nothing from `from` on. The
   chapters are as they are typed (text-kind.js, typedChapters), so a
   chapter's title is not among the paragraphs and is never read. Pure. */
export function dictationText(chapters, from, kind, chars) {
  if (kind === "code") return null;
  if (kind === "verse" || kind === "list") {
    const lines = [];
    let n = 0, i = 0;
    for (const c of Array.isArray(chapters) ? chapters : []) {
      for (const p of (c && c.paragraphs) || []) {
        if (i++ < Math.max(0, from | 0)) continue;
        for (const raw of String((p && p.text) || "").split("\n")) {
          const t = raw.trim();
          if (!t) continue;
          if (lines.length && n + 1 + t.length > chars) return lines;
          lines.push(t);
          n += (lines.length > 1 ? 1 : 0) + t.length;
        }
      }
    }
    return lines.length ? lines : null;
  }
  const t = passageText(chapters, from, chars);
  return t ? t.replace(/\s*\n\s*/g, " ") : null;
}

/* Pin a saved custom text as a personal lesson — appears on the
   /lessons/ page in a "Your custom lessons" section. */
export function togglePinAsLesson(id) {
  const list = listSaved();
  const i = list.findIndex((x) => x.id === id);
  if (i < 0) return null;
  list[i].forLesson = !list[i].forLesson;
  list[i].at = new Date().toISOString();
  if (!write(KEY_CUSTOM, list)) return false;
  touched();
  return list[i];
}

export function listLessonPinned() {
  return listSaved().filter((x) => x.forLesson);
}
