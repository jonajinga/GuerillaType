/* Dialogue mode's exchanges (release 82; the full finder, release 266,
   plans/dialogue.md, DL1): every exchange of spoken lines in the
   library's books of fiction and its short stories, found at build time.
   The build writes where each one lies, never its words: for each work,
   the chapter, the first paragraph and the count of paragraphs of every
   passage, in DIALOGUE_SHARDS files, /data/dialogue/<n>.json, with a
   small /data/dialogue/index.json for the fair pick. The practice page
   reads the words from the chapter files the reader already serves
   (/data/books/<slug>/). src/assets/js/engine/dialogue.js holds the
   shapes, the lengths, the shard function and the pick.

   What is read: only a book of fiction (its genre one of FICTION_GENRES,
   by scripts/lib/book-facts.mjs and src/_data/bookMeta.js) that is on
   the site (not a draft), and every short story. Speeches, plays, poems
   and songs are not read at all.

   Which paragraphs speak. Each rule was measured against a sample marked
   by hand before it was used (scripts/lib/dialogue-sample.json,
   scripts/check-dialogue-finder.mjs):

   - "double": a line in double curly quotes, as most editions print
     speech. The paragraph opens with the quotation mark, or the quoted
     words are at least half of it.
   - "single": the same in single curly quotes, for an edition that
     prints its speech the British way (workStyle: most of its quoted
     paragraphs open with ‘). A closing ’ is one after a mark of
     punctuation, or at the paragraph's end, so an apostrophe never
     closes a speech.
   - "dash": a paragraph that opens with a dash, for an edition that
     prints its speech that way (workStyle: many paragraphs open with a
     dash, and few with a quotation mark).
   - "several": a speech of several paragraphs. The editions open each of
     its paragraphs with a quotation mark and close only the last; a
     paragraph whose speech runs on, and the ones that carry it on, are
     one turn. A paragraph that carries it on without its opening mark
     counts too, when the speech closes or goes on after it.
   - "mixed" (since the owner's answer of December 1, 2026: "we really
     want it be exhaustive even if it is long and untidy"): narration
     with a speech in it, kept whole: a quotation that opens on a capital
     with a word of speaking just before or after it ("and asked, ‘Who
     was that?’"). A word set in quotes opens on a small letter, and a
     title has no word of speaking.

   Kept out, as never speech: a thought ("thought Alice", "said to
   himself"); words a speaker quotes within a speech ("“ ‘Fourth, upon
   request"); words quoted from a writer, a book or a review; a letter
   or document read out (after "read as follows:", or a run that never
   says who speaks just after narration about a letter or a message, or
   one signed); a line of verse; a credit under a quotation; quotation
   marks in an edition that prints speech with dashes (its headlines).
   Each is counted, by reason (LEFT_OUT, EXCHANGE_LEFT_OUT).

   Untidy text is kept (the owner, December 1, 2026): a paragraph is
   left out only when a character in it has no plain key
   (engine/plain-keys.js: a curly quote, a dash or an accented letter is
   typed with the plain one), when it is mostly capitals, when a word is
   longer than a 320 px phone's line holds (the surface never breaks a
   word, and text is never cut off), or when it has a space at either
   end. An exchange that begins in the middle of a sentence, or carries
   on a speech begun in the narration before it, starts at its next turn
   instead; one cut off by the chapter's end or by a paragraph that
   cannot be typed ends at its last full sentence; one of fewer than
   MIN_WORDS words or DIALOGUE_MIN characters is too short to type. A
   lone speech is kept when its marks show it is speech, unless it
   opens like a letter or stands first in its chapter (an epigraph).

   An exchange is a run of spoken paragraphs with no narration between.
   It is kept whole, however long. One longer than DIALOGUE_MAX
   characters is offered in parts, each a passage, cut at its natural
   breaks (between turns first, then between the sentences of a long
   speech), and a paragraph longer than DIALOGUE_MAX is cut into pieces
   at the ends of its sentences (engine/dialogue.js, dialoguePieces),
   never inside a sentence.

   No speaker is named (the owner, November 29, 2026: a wrong name would
   be worse than none). The words are the edition's, untouched; the word
   filter never reads them (CLAUDE.md). The same words found in two works
   (a story that is also in a collection) are kept once, for the first
   work read; stories are read first, so the credit is the story's own
   page. */

import fs from "node:fs";
import path from "node:path";
import { keyFor } from "../../src/assets/js/engine/plain-keys.js";
import { bookFacts } from "./book-facts.mjs";
import { DIALOGUE_SHARDS, DIALOGUE_LENGTHS, DIALOGUE_MIN, DIALOGUE_MAX, dialogueShardOf, dialogueBucket, dialogueChars, dialoguePieces, BUCKET_CODE } from "../../src/assets/js/engine/dialogue.js";

export const FICTION_GENRES = new Set(["fiction", "adventure", "mystery", "scifi", "fantasy", "gothic", "children", "stories", "fables"]);
export const MIN_WORDS = 12;
export const WORD_MAX = 20;
export const RULES = ["double", "single", "dash", "several", "mixed"];
const DASHES = "―—–";
/* A dash that opens a speech, and what may follow it. */
const DASH_SPEECH = /^[―—–] ?[\p{L}\d“‘(]/u;
/* Punctuation after which a single ’ closes a speech. */
const CLOSE_AFTER = /[.,!?;:―—–…-]/;

/* How an edition prints its speech, from how its paragraphs open:
   "single" when single quotes open at least SINGLE_MIN paragraphs and
   three times as many as double ones; "dash" when a dash opens at least
   DASH_MIN and three times as many as quotation marks; "double"
   otherwise. */
const SINGLE_MIN = 20, DASH_MIN = 50;
export function workStyle(work) {
  let dq = 0, sq = 0, dash = 0;
  for (const c of (work && work.chapters) || []) {
    for (const p of c.paragraphs || []) {
      const t = String((p && p.text) || "");
      const f = t[0];
      if (f === "“") dq++;
      else if (f === "‘") sq++;
      else if (f && DASHES.includes(f) && DASH_SPEECH.test(t)) dash++;
    }
  }
  if (sq >= SINGLE_MIN && sq >= 3 * dq) return "single";
  if (dash >= DASH_MIN && dash >= 3 * (dq + sq)) return "dash";
  return "double";
}

/* How the quotation marks fall in a paragraph, read in order: each
   opening mark starts a speech and each closing one ends it. `open`:
   a speech is open where the paragraph starts (it carries on one).
   `startsInside`: its first mark closes a speech begun before it;
   `runsOn`: a speech is still open at its end; `ok`: no mark out of
   turn; `inside`: the characters within a speech. */
export function quoteShape(t, style = "double", open = false) {
  const single = style === "single";
  const O = single ? "‘" : "“", C = single ? "’" : "”";
  let opens = 0, closes = 0, inside = 0, depth = open ? 1 : 0, startsInside = false, ok = true, lastOpen = -1;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === O) { opens++; if (depth) ok = false; depth = 1; lastOpen = i; continue; }
    if (c === C) {
      /* An apostrophe is no closing mark: in single quotes, a ’ closes
         only after punctuation or at the paragraph's end. */
      if (single && !(i === t.length - 1 || (i > 0 && CLOSE_AFTER.test(t[i - 1])))) { if (depth) inside++; continue; }
      if (!depth) { if (!opens && !closes) startsInside = true; else ok = false; }
      else if (!opens && !closes && open) startsInside = true;
      closes++; depth = 0; continue;
    }
    if (depth) inside++;
  }
  return { opens, closes, inside, startsInside, runsOn: depth === 1, ok, lastOpen };
}

/* Why a paragraph cannot be typed as it stands, or null when it can
   (the owner, December 1, 2026: long and untidy is fine). Every
   character must have a plain key (engine/plain-keys.js: a curly quote,
   a dash or an accented letter types with the plain one); no line of
   verse (a speech is typed as prose); not mostly capitals; no word
   longer than WORD_MAX characters, which would run off a 320 px phone's
   line (the surface never breaks a word, and text is never cut off);
   no space at either end. Read in one pass, as the build reads every
   spoken paragraph of the library. */
const LETTER = /\p{L}/u, UPPER = /\p{Lu}/u;
const keyed = new Map();
function hasPlainKey(ch) {
  let v = keyed.get(ch);
  if (v === undefined) {
    const k = keyFor(ch, true);
    v = typeof k === "string" && k.length >= 1 && [...k].every((x) => x >= " " && x <= "~");
    keyed.set(ch, v);
  }
  return v;
}
export const LEFT_OUT = {
  key: "a character with no plain key",
  verse: "a line of verse",
  caps: "mostly capitals",
  word: "a word too long for a phone's line",
  space: "a space at either end",
};
export function cleanReason(t) {
  if (typeof t !== "string" || !t) return "space";
  if (t.includes("\n")) return "verse";
  if (t !== t.trim()) return "space";
  let letters = 0, caps = 0, run = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    if (c === 32) { run = 0; continue; }
    if ((c < 0xdc00 || c > 0xdfff) && ++run > WORD_MAX) return "word";
    if (c < 128) {
      if (c < 32 || c === 127) return "key";
      if (c >= 65 && c <= 90) { letters++; caps++; } else if (c >= 97 && c <= 122) letters++;
    } else {
      const ch = String.fromCodePoint(t.codePointAt(i));
      if (ch.length === 2) i++;
      if (!hasPlainKey(ch)) return "key";
      if (LETTER.test(ch)) { letters++; if (UPPER.test(ch)) caps++; }
    }
  }
  if (letters > 10 && caps / letters > 0.5) return "caps";
  return null;
}
export const cleanParagraph = (t) => cleanReason(t) === null;

/* Which rule finds speech in each paragraph of a chapter, read in order
   (the rule needs the paragraph before: a speech of several paragraphs).
   Each entry is null, or { rule, runsOn, cont }: `cont`, it carries on
   the speech of the paragraph before. Cleanliness is not tested here
   (see `spokenParagraphs`), so the sample measures the rules alone. */
export function speechRules(texts, style = "double") {
  const out = new Array(texts.length).fill(null);
  const q = style === "single" ? "single" : "double";
  const O = q === "single" ? "‘" : "“";
  /* Words quoted in a speech, not spoken: the speech opens on a quote
     within it ("“ ‘Fourth, upon request ...", a text read out). */
  const RECITAL = /^[“‘]\s?[‘’“”]/;
  /* A document read or quoted, not spoken: what follows a paragraph that
     ends by introducing it ("and read as follows:"). */
  let doc = false;
  /* Why a paragraph a rule would take is not taken (EXCHANGE_LEFT_OUT):
     "thought", "quoted", "written", "document" or "verse". */
  const why = [];
  for (let i = 0; i < texts.length; i++) {
    const t = String(texts[i] || "");
    if (!t) { doc = false; continue; }
    const prev = i > 0 ? out[i - 1] : null;
    const carry = !!(prev && prev.runsOn);
    const before = i > 0 ? String(texts[i - 1] || "") : "";
    if (introducesText(before)) doc = true;
    else if (!(doc && carry)) doc = false;
    let r = null;
    if (style === "dash" && DASH_SPEECH.test(t)) r = { rule: "dash", runsOn: false, cont: false };
    /* A line of verse, or a credit under one ("—“The Devil on Earth”"). */
    /* An edition that prints its speech with dashes sets only titles
       and headlines in quotation marks ("You Can Do It!"). */
    else if (style === "dash" || t.includes("\n") || DASHES.includes(t[0])) {
      if (t.includes("\n") && t.includes(O)) why[i] = "verse";
    }
    else {
      const s = quoteShape(t, q);
      if (s.opens && s.ok && !s.startsInside && (t.startsWith(O) || s.inside >= t.length * 0.5)) {
        r = { rule: carry || s.runsOn ? "several" : q, runsOn: s.runsOn, cont: carry && t.startsWith(O) };
      } else if (s.opens && s.ok && !s.startsInside && saidAt(t, q)) {
        /* Narration with a speech in it, kept whole ("I beckoned the
           clerk into my room, and asked, ‘Who was that?’"): a quotation
           that opens on a capital, with a word of speaking just before
           it or just after. A word set in quotes ("a “psychosis”") opens
           on a small letter, and a title has no word of speaking. */
        r = { rule: carry || s.runsOn ? "several" : "mixed", runsOn: s.runsOn, cont: false, mixed: true };
      } else if (carry && !t.startsWith(O)) {
        /* A paragraph of a long speech printed without its opening mark:
           one that closes it, or one with no mark at all when, a few
           paragraphs on, one with none before it closes the speech. */
        const c = quoteShape(t, q, true);
        if (c.startsInside && c.ok && c.inside >= t.length * 0.5) r = { rule: "several", runsOn: c.runsOn, cont: true };
        else if (!c.opens && !c.closes && closesLater(texts, i + 1, q)) r = { rule: "several", runsOn: true, cont: true };
      }
      /* A thought, not a speech ("thought Alice", next to a quotation),
         and words quoted within a speech. */
      if (r && RECITAL.test(t)) r = { ...r, rule: null, why: "quoted" }; else if (r && writtenAt(t, q)) r = { ...r, rule: null, why: "written" };
      else if (r && thoughtAt(t, q)) r = { ...r, rule: null, why: "thought" };
    }
    /* What a text read out or quoted carries on is read too. */
    if (r && (doc || (carry && (prev.why === "written" || prev.why === "document")))) r = { ...r, rule: null, why: "document" };
    if (r && !r.rule) why[i] = r.why;
    out[i] = r && r.rule ? r : r ? { rule: null, runsOn: r.runsOn, cont: r.cont, why: r.why } : null;
  }
  /* Kept only to carry a speech on: a paragraph no rule takes is null. */
  const res = out.map((r) => (r && r.rule ? r : null));
  res.why = why;
  return res;
}

function closesLater(texts, from, q) {
  for (let k = from; k < texts.length && k < from + 5; k++) {
    const u = String(texts[k] || "");
    const c = quoteShape(u, q, true);
    if (!c.opens && !c.closes) continue;
    /* The speech closes, or goes on in a paragraph that opens with its
       mark, as a long speech's paragraphs do. */
    return (c.startsInside && c.ok) || u.startsWith(q === "single" ? "‘" : "“");
  }
  return false;
}

/* Words of speaking, next to a quotation in narration. */
const SPEAK = "said|says|asked|asks|cried|cries|answered|answers|replied|replies|shouted|shouts|called|calls|whispered|whispers|murmured|murmurs|muttered|mutters|exclaimed|exclaims|added|adds|began|begins|continued|went on|goes on|remarked|declared|inquired|enquired|repeated|returned|rejoined|observed|retorted|interrupted|demanded|yelled|screamed|roared|groaned|sobbed|gasped|stammered|stuttered|protested|insisted|explained|admitted|agreed|urged|pleaded|begged|told|spoke|saying|crying|shouting|calling|whispering|answering|replying|asking|adding";
const THINK = "thought|thinks|thinking|wondered|wonders|reflected|reflects|mused|muses";
const SPEAK_BEFORE = new RegExp(`\\b(?:${SPEAK})\\b[^“”‘’.!?;]{0,40}[,:—–]\\s*$`, "i");
const SPEAK_AFTER = new RegExp(`^[,.!?—–]?\\s*(?:(?:\\p{Lu}[\\p{L}’.-]*\\s+){0,3}|(?:he|she|they|I|we|you|it|the\\s+\\p{L}+|his\\s+\\p{L}+|her\\s+\\p{L}+|my\\s+\\p{L}+)\\s+)?(?:${SPEAK})\\b`, "iu");
/* "said to himself" is as often a thought as a word aloud: left out. */
const THINK_NEAR = new RegExp(`\\b(?:${THINK})\\b|\\bto (?:him|her|my|them|our|your)sel(?:f|ves)\\b`, "i");
/* Each quotation of a paragraph: [open, close) and what stands just
   before and after it. */
function quotations(t, q) {
  const single = q === "single";
  const O = single ? "‘" : "“", C = single ? "’" : "”";
  const out = [];
  let at = -1;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === O && at < 0) at = i;
    else if (t[i] === C && at >= 0 && (!single || i === t.length - 1 || CLOSE_AFTER.test(t[i - 1]))) { out.push([at, i + 1]); at = -1; }
  }
  if (at >= 0) out.push([at, t.length]);
  return out.map(([a, b]) => ({ inner: t.slice(a + 1, b), before: t.slice(Math.max(0, a - 60), a), after: t.slice(b, b + 60) }));
}
function saidAt(t, q) {
  return quotations(t, q).some((x) => /^[“‘"(]?\s?[\p{Lu}\d]/u.test(x.inner) && (SPEAK_BEFORE.test(x.before) || SPEAK_AFTER.test(x.after)) && !THINK_NEAR.test(x.before.slice(-30) + " " + x.after.slice(0, 30)));
}
/* Words quoted from a writer or a book ("saith the renowned author of
   Diversiones Sanctorum"), not spoken. */
const WRITTEN_NEAR = /\b(?:author|authors|writer|writes|wrote|written|scripture|scriptures|inscription|inscribed|journal|diary|saith|reviewer|review|critic|article|editorial|column|advertisement)\b/i;
function writtenAt(t, q) {
  return quotations(t, q).some((x) => WRITTEN_NEAR.test(x.before.slice(-40) + " " + x.after.slice(0, 50)));
}
function thoughtAt(t, q) {
  return quotations(t, q).some((x) => THINK_NEAR.test(x.before.slice(-30) + " " + x.after.slice(0, 30)));
}

/* Does this paragraph end by introducing a text to be read out: a
   colon, after words of reading or writing in its last sentence? */
const TEXT_WORDS = /\b(read|reads|reading|wrote|written|writes|writing|letter|letters|note|notes|paper|papers|inscription|inscribed|telegram|message|document|copied|copy|printed|headline|advertisement|placard|notice|card|book|page)\b/i;
function introducesText(t) {
  if (!/:\s*[—–-]?\s*$/.test(t)) return false;
  const last = t.replace(/:\s*[—–-]?\s*$/, "").split(/[.!?][”’]?\s+/).pop();
  return TEXT_WORDS.test(last);
}

/* The spoken paragraphs as the finder takes them: a rule finds speech,
   and the paragraph is clean. */
export function spokenParagraphs(texts, style = "double") {
  return speechRules(texts, style).map((r, i) => (r && cleanParagraph(String(texts[i] || "")) ? r : null));
}

/* Is a speech still open where paragraph i begins? The nearest
   paragraph before it with any quotation marks left one open. */
function speechOpenBefore(texts, i, style) {
  if (style === "dash") return false;
  const q = style === "single" ? "single" : "double";
  for (let k = i - 1; k >= 0 && k >= i - 6; k--) {
    const t = String(texts[k] || "");
    const s = quoteShape(t, q);
    if (!(s.opens + s.closes)) continue;
    /* In single quotes, a word set in quotes mid-sentence ("the name
       ‘Macfarlane’ twice") leaves no speech open: one is open only when
       its mark opens the paragraph or follows a comma, a colon or a
       dash. */
    if (s.runsOn && q === "single" && s.lastOpen > 0 && !/[,:―—–]\s*$/.test(t.slice(0, s.lastOpen))) return false;
    return s.runsOn;
  }
  return false;
}

/* Does a passage end well on this paragraph? */
function endsWell(t, info) {
  if (info.runsOn) return false;
  if (/[―—–-][”’]?$/.test(t) || /(\.\.\.|…)\s*[”’]?$/.test(t)) return false;
  return /[.!?][”’]?$|[”’]$/.test(t);
}
/* Can an exchange end on this paragraph? */
function endsTalk(t, info, style) {
  if (info.runsOn) return sentenceEnds(t);
  if (/[.!?…][”’]?$|[”’]$/.test(t)) return true;
  /* A dash speech broken off. */
  return style === "dash" && /[―—–-]$/.test(t);
}
/* A paragraph that opens in the middle of a sentence. */
const midSentence = (t) => /^[“‘―—–]?\s*\p{Ll}/u.test(t);
/* A sentence ends here (a break inside a long speech). */
const sentenceEnds = (t) => /[.!?][”’]?$/.test(t) && !/(\.\.\.|…)[”’]?$/.test(t);

/* The words of a paragraph outside its quotation marks. */
function outside(t, style, open = false) {
  if (style === "dash") return "";
  const single = style === "single";
  const O = single ? "‘" : "“", C = single ? "’" : "”";
  let out = "", depth = open ? 1 : 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === O) { depth = 1; continue; }
    if (c === C && (!single || i === t.length - 1 || (i > 0 && CLOSE_AFTER.test(t[i - 1])))) { depth = 0; continue; }
    if (!depth) out += c;
  }
  return out;
}

/* An exchange reads on its own when it has two turns or more. One
   lone speech is kept when its quotation marks show it is speech (the
   owner, December 1, 2026): it says who speaks, in it or just before it
   ("Then Cranly said:"); or it is one paragraph, not the first of its
   chapter (an epigraph) and with no credit under it. A lone speech of
   several paragraphs that never says who speaks is how a letter or a
   document is printed, and is left out. Returns null, or why not. */
function readsAlone(texts, infos, style, before = "", first = false, after = "") {
  let turns = 1;
  for (let k = 1; k < infos.length; k++) if (!infos[k - 1].runsOn) turns++;
  if (turns >= 2) return null;
  if (SAID_BEFORE.test(before) || infos.some((x) => x.mixed)) return null;
  if (style === "dash") return texts.length === 1 && !first ? null : DASH_SAID.test(texts.join(" ")) ? null : "alone";
  const said = texts.map((t, k) => outside(t, style, !!infos[k].cont)).join(" ");
  if (/\b(wrote|writes|read|reads)\b/i.test(said)) return "written";
  if ((said.match(/\p{L}{2,}/gu) || []).length >= 2) return null;
  if (first || DASHES.includes(String(after)[0])) return "alone";
  /* A letter is printed so too: its greeting first. */
  if (/^[“‘](?:My )?(?:Dear|Dearest|Sir|Madam|Gentlemen)\b/.test(texts[0])) return "alone";
  return null;
}

/* A run of quoted paragraphs that never says who speaks, just after
   narration about a letter, a book or a message, is that text quoted
   (the letter of the churches in Marius the Epicurean); so is one that
   never says who speaks and is still open where it stops (an article
   quoted paragraph by paragraph). */
const SPEAK_WORD = new RegExp(`\\b(?:${SPEAK})\\b`, "i");
function tagged(texts, infos, style, before) {
  return SAID_BEFORE.test(before) || infos.some((x) => x.mixed) || texts.some((t, k) => SPEAK_WORD.test(outside(t, style, !!infos[k].cont)));
}
const TEXT_CUE = /\b(?:letter|letters|epistle|message|lection|document|manuscript|journal|diary|inscription|meditations|telegram|testament|memo|memorandum|wire|cable|attach|attached|enclose|enclosed)\b/i;
const SIGNED = /\((?:Signed|Sgd\.?)\)|^[“‘](?:Yours (?:truly|faithfully|sincerely|ever|affectionately)|Your (?:obedient|affectionate|loving|devoted))\b/i;
function textBefore(texts, a) {
  for (let k = a - 1; k >= 0 && k >= a - 3; k--) if (TEXT_CUE.test(String(texts[k] || ""))) return true;
  return false;
}
const SAID_BEFORE = /\b(?:said|says|asked|asks|cried|answered|replied|shouted|called|whispered|murmured|began|went on|added|continued)\b[^.!?:]{0,40}:[—–]?\s*$/;
const DASH_SAID = /[,.!?] (?:\p{Lu}[\p{L}’.]*(?: \p{Lu}[\p{L}’.]*)*|he|she|they|I|we|you) (?:said|says|asked|asks|cried|cries|answered|answers|replied|replies|shouted|called|whispered|murmured|began|went on|added|repeated)\b|[,.!?] (?:said|says|asked|cried|answered|replied|shouted|called|whispered|murmured) (?:\p{Lu}|he\b|she\b|the\b)/u;
const wordCount = (texts) => texts.join(" ").split(/\s+/).filter(Boolean).length;

/* The parts of an exchange longer than DIALOGUE_MAX: the cut with the
   least cost, found by trying every one. The units are its paragraphs,
   and a paragraph longer than DIALOGUE_MAX is its pieces
   (engine/dialogue.js, dialoguePieces: cut at sentence ends), each a
   part of its own. A break between turns costs nothing; between the
   sentences of one speech a little; anywhere else a great deal. A part
   over DIALOGUE_MAX, or under DIALOGUE_MIN, costs more than any break;
   parts near an even share cost least. Returns [{ j, n, k, text }]: the
   part's first paragraph in the exchange, its paragraph count, and its
   piece (or null). */
export function splitExchange(texts, infos) {
  const units = [];
  texts.forEach((t, j) => {
    if (t.length <= DIALOGUE_MAX) units.push({ j, k: null, text: t });
    else dialoguePieces(t).forEach((x, k) => units.push({ j, k, text: x }));
  });
  const total = dialogueChars(texts);
  if (total <= DIALOGUE_MAX && units.every((u) => u.k === null)) return [{ j: 0, n: texts.length, k: null, text: texts.slice() }];
  const n = units.length;
  const target = total / Math.ceil(total / DIALOGUE_MAX);
  /* A part ends after unit u. */
  const breakCost = (u) => {
    if (u === n - 1) return 0;
    const a = units[u], b = units[u + 1];
    if (b.j === a.j) return 0.5;
    const t = texts[a.j], info = infos[a.j];
    let c;
    if (!info.runsOn && endsWell(t, info)) c = 0;
    else if (!info.runsOn) c = 1;
    else if (sentenceEnds(t)) c = 1.5;
    else c = 6;
    if (midSentence(texts[b.j])) c += 6;
    return c;
  };
  const best = new Array(n + 1).fill(Infinity), from = new Array(n + 1).fill(-1);
  best[0] = 0;
  for (let e = 1; e <= n; e++) {
    let chars = -1, piece = false;
    for (let s = e - 1; s >= 0; s--) {
      chars += units[s].text.length + 1;
      if (units[s].k !== null) piece = true;
      /* A piece of a long paragraph is a part of its own. */
      if (piece && e - s > 1) break;
      if (best[s] === Infinity) continue;
      let c = 1 + breakCost(e - 1) + (0.5 * Math.abs(chars - target)) / target;
      if (chars > DIALOGUE_MAX) c += 100 + chars / 100;
      if (chars < DIALOGUE_MIN) c += 20;
      else if (chars < 200) c += 2;
      if (best[s] + c < best[e]) { best[e] = best[s] + c; from[e] = s; }
      if (chars > 3 * DIALOGUE_MAX) break;
    }
  }
  const out = [];
  for (let e = n; e > 0; e = from[e]) {
    const us = units.slice(from[e], e);
    out.unshift({ j: us[0].j, n: us[0].k !== null ? 1 : us.length, k: us[0].k, text: us.map((u) => u.text) });
  }
  return out;
}

/* Every exchange of one chapter: { p, n, parts: [{ p, n, k, b }], key }.
   `left`, when given, counts the paragraphs a rule found speech in that
   are left out, by reason (LEFT_OUT and EXCHANGE_LEFT_OUT). */
export const EXCHANGE_LEFT_OUT = {
  thought: "a thought, not a speech",
  quoted: "words a speaker quotes within a speech",
  written: "words quoted from a writer, a book or a review",
  document: "a letter or document read out or quoted",
  start: "opens mid-sentence, or carries on a speech begun in the narration",
  end: "a turn that stops mid-sentence where the talk stops (a colon before a verse or a text)",
  short: "an exchange too short to type",
  alone: "a lone speech of several paragraphs that opens like a letter, or an epigraph",
  narration: "a paragraph too long for one passage with a piece of narration alone",
};
export function chapterExchanges(texts, style = "double", left = null) {
  const rules = speechRules(texts, style);
  const infos = rules.map((r, i) => {
    if (!r) return null;
    const t = String(texts[i] || "");
    let why = cleanReason(t);
    /* A paragraph too long for one passage: kept only when every piece
       of it holds speech, so no piece is narration alone. */
    if (!why && t.length > DIALOGUE_MAX && style !== "dash" && !piecesSpeak(t, style, r.cont)) why = "narration";
    if (why) { if (left) left[why] = (left[why] || 0) + 1; return null; }
    return r;
  });
  if (left) for (const w of rules.why) if (w) left[w] = (left[w] || 0) + 1;
  const count = (why, n) => { if (left && n > 0) left[why] = (left[why] || 0) + n; };
  const out = [];
  let i = 0;
  while (i < texts.length) {
    if (!infos[i]) { i++; continue; }
    let j = i;
    while (j < texts.length && infos[j]) j++;
    /* The run is i..j-1. Its exchange starts at the first turn that
       neither opens mid-sentence nor carries on a speech begun before. */
    let a = i;
    /* After words the speaker quotes ("“ ‘Are they Germans?’"), the
       speech goes on in the speaker's own words: a start. */
    const afterQuoted = (k) => k === i && k > 0 && rules.why[k - 1] === "quoted" && texts[k].startsWith(style === "single" ? "‘" : "“");
    while (a < j && ((a > i && infos[a - 1].runsOn) || (infos[a].cont && !afterQuoted(a)) || midSentence(texts[a]) || (a === i && !afterQuoted(a) && speechOpenBefore(texts, a, style)))) a++;
    count("start", a - i);
    /* And ends where a speech ends: closed, even when it breaks off
       with a dash or trails away ("It—”", "Oh, all right. ...”"), or,
       where the speech runs on past the run (into a verse, a text it
       reads out, or a paragraph that cannot be typed), at its last full
       sentence (the owner, December 1, 2026: exhaustive). */
    let z = j - 1;
    while (z >= a && !endsTalk(texts[z], infos[z], style)) z--;
    count("end", j - 1 - Math.max(z, a - 1));
    if (a <= z) {
      const t = texts.slice(a, z + 1), inf = infos.slice(a, z + 1);
      const why = dialogueChars(t) < DIALOGUE_MIN || wordCount(t) < MIN_WORDS ? "short"
        : readsAlone(t, inf, style, a > 0 ? texts[a - 1] : "", a === 0, z + 1 < texts.length ? texts[z + 1] : "")
        || (style !== "dash" && !tagged(t, inf, style, a > 0 ? texts[a - 1] : "") && (textBefore(texts, a) || t.some((x) => SIGNED.test(x)) || inf[inf.length - 1].runsOn) ? "document" : null);
      if (why) { count(why, t.length); count(`${why} conversations`, 1); }
      else {
        const parts = splitExchange(t, inf).map((x) => ({ p: a + x.j, n: x.n, k: x.k, b: dialogueBucket(x.text) }));
        out.push({ p: a, n: z - a + 1, parts, key: sameWords(t) });
      }
    }
    i = j;
  }
  return out;
}

/* Does every piece of a long paragraph (dialoguePieces) hold some words
   inside quotation marks? */
function piecesSpeak(t, style, open) {
  const single = style === "single";
  const O = single ? "‘" : "“", C = single ? "’" : "”";
  const pieces = dialoguePieces(t);
  let at = 0, depth = open ? 1 : 0;
  for (const x of pieces) {
    let inside = 0;
    for (let i = at; i < at + x.length; i++) {
      const c = t[i];
      if (c === O) depth = 1;
      else if (c === C && (!single || i === t.length - 1 || CLOSE_AFTER.test(t[i - 1]))) depth = 0;
      else if (depth && c !== " ") inside++;
    }
    if (!inside) return false;
    at += x.length + 1;
  }
  return true;
}

/* A short fingerprint of an exchange's words, to keep the same words
   found in two works once: its first 160 letters and digits of the
   plain alphabet, set in lower case, so the punctuation and capitals of
   two editions do not keep them apart. */
function sameWords(texts) {
  let h1 = 2166136261, h2 = 5381, n = 0;
  for (const t of texts) {
    for (let i = 0; i < t.length && n < 160; i++) {
      let c = t.charCodeAt(i);
      if (c >= 65 && c <= 90) c += 32;
      else if (!((c >= 97 && c <= 122) || (c >= 48 && c <= 57))) continue;
      h1 = Math.imul(h1 ^ c, 16777619); h2 = (Math.imul(h2, 33) + c) | 0; n++;
    }
    if (n >= 160) break;
  }
  return `${(h1 >>> 0).toString(36)}${(h2 >>> 0).toString(36)}${n}`;
}

/* Every exchange of one work, chapter by chapter. */
export function workExchanges(work, left = null) {
  const style = workStyle(work);
  const ex = [];
  (work.chapters || []).forEach((c, ci) => {
    const texts = (c.paragraphs || []).map((p) => String((p && p.text) || ""));
    for (const e of chapterExchanges(texts, style, left)) ex.push({ c: ci, ...e });
  });
  return { style, exchanges: ex };
}

/* A work's passages as the files hold them: "c.p.nB" for each, B the
   length's letter (s, m or l), ":k" for the k-th piece of a paragraph
   too long for one test, and "+" after a part that carries on the
   exchange before it, all joined by spaces (engine/dialogue.js,
   dialogueTokens, reads them). */
export function encodeWork(exchanges) {
  const out = [];
  for (const e of exchanges) e.parts.forEach((pt, k) => out.push(`${e.c}.${pt.p}.${pt.n}${BUCKET_CODE[pt.b]}${pt.k != null ? `:${pt.k}` : ""}${k ? "+" : ""}`));
  return out.join(" ");
}

/* Gathers the exchanges work by work, as the build reads each one
   (scripts/lib/book-parts.mjs, writeBookParts, hands every story and
   book it reads to `story` and `book`, so no file is read twice), and
   settles them at the end in one order whatever order the files came
   in: the stories, then the books, each by slug. `meta` is
   src/_data/bookMeta.js, for a book's genre. */
export function dialogueCollector({ meta = {} } = {}) {
  const found = { story: new Map(), book: new Map() };
  const left = {};
  const take = (kind, work, slug) => {
    const { style, exchanges } = workExchanges(work, left);
    found[kind].set(slug, { slug, kind, title: String(work.title || ""), author: String(work.author || ""), style, exchanges });
  };
  return {
    /* `slug`: the file's name, which is the address the reader is at. */
    story(work, slug = work && work.slug) {
      if (work && slug && Array.isArray(work.chapters)) take("story", work, slug);
    },
    book(work, slug = work && work.slug) {
      if (!work || !slug || !Array.isArray(work.chapters)) return;
      if (!FICTION_GENRES.has(bookFacts(work, meta[slug]).genre)) return;
      take("book", work, slug);
    },
    result() {
      const works = [];
      const seen = new Map();
      for (const kind of ["story", "book"]) {
        for (const slug of [...found[kind].keys()].sort()) {
          const w = found[kind].get(slug);
          const exchanges = [], same = [];
          for (const e of w.exchanges) {
            const kept = seen.get(e.key);
            if (kept) { same.push(`${e.c}.${e.p}>${kept}`); continue; }
            seen.set(e.key, `${slug}.${e.c}.${e.p}`);
            exchanges.push(e);
          }
          if (exchanges.length) works.push({ ...w, exchanges });
          /* A work whose every exchange another work holds (a collection
             of stories the site also has one by one) keeps only where
             each went, so a link to one of its passages still opens. */
          else if (same.length) works.push({ ...w, exchanges, same });
        }
      }
      const counts = dialogueCounts(works.filter((w) => w.exchanges.length));
      counts.leftOut = left;
      return { works, counts };
    },
  };
}

/* The counts the build reports. */
export function dialogueCounts(works) {
  const c = { works: works.length, stories: 0, books: 0, exchanges: 0, passages: 0, inParts: 0, short: 0, medium: 0, long: 0, styles: {} };
  for (const w of works) {
    c[w.kind === "story" ? "stories" : "books"]++;
    c.styles[w.style] = (c.styles[w.style] || 0) + 1;
    for (const e of w.exchanges) {
      c.exchanges++;
      if (e.parts.length > 1) c.inParts++;
      for (const pt of e.parts) { c.passages++; c[pt.b]++; if (pt.k != null) c.pieces = (c.pieces || 0) + 1; }
    }
  }
  return c;
}

/* Every exchange, read straight from the files (the gates' node halves,
   when there is no build to read). `drafts` is src/_data/bookDrafts.js. */
export function buildDialogue({ booksDir = path.resolve("src/data/books"), storiesDir = path.resolve("src/data/stories"), drafts = {}, meta = {} } = {}) {
  const c = dialogueCollector({ meta });
  const read = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")) : []);
  for (const [dir, kind] of [[storiesDir, "story"], [booksDir, "book"]]) {
    for (const f of read(dir)) {
      if (kind === "book" && Object.hasOwn(drafts, f.slice(0, -5))) continue;
      let w;
      try { w = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { continue; }
      c[kind](w, f.slice(0, -5));
    }
  }
  return c.result();
}

/* The files the build writes. /data/dialogue/<n>.json: { works: [{ s
   (slug), k ("book" or "story"), t (title), a (author), e (its count of
   exchanges), x (its passages, encodeWork), and for a work whose every
   exchange another work holds, y ("c.p>slug.c.p", where each went) }] },
   a work in file
   dialogueShardOf(slug). /data/dialogue/index.json: { v, shards, w },
   `w[n]` the count of works in file n with a passage of each length
   (short, medium, long) and of any, which the fair pick weighs files
   by. Any file an earlier build left that this one does not write is
   removed. */
export function dialogueFiles(works) {
  const shards = Array.from({ length: DIALOGUE_SHARDS }, () => []);
  const w = Array.from({ length: DIALOGUE_SHARDS }, () => [0, 0, 0, 0]);
  for (const x of works) {
    const n = dialogueShardOf(x.slug);
    if (!x.exchanges.length) {
      if (x.same && x.same.length) shards[n].push({ s: x.slug, k: x.kind, t: x.title, a: x.author, e: 0, x: "", y: x.same.join(" ") });
      continue;
    }
    shards[n].push({ s: x.slug, k: x.kind, t: x.title, a: x.author, e: x.exchanges.length, x: encodeWork(x.exchanges) });
    const has = new Set(x.exchanges.flatMap((e) => e.parts.map((pt) => pt.b)));
    DIALOGUE_LENGTHS.forEach((b, i) => { if (has.has(b)) w[n][i]++; });
    w[n][3]++;
  }
  return { shards: shards.map((list) => ({ works: list })), index: { v: 1, shards: DIALOGUE_SHARDS, w } };
}

export function writeDialogue(outDir, works) {
  const { shards, index } = dialogueFiles(works);
  fs.mkdirSync(outDir, { recursive: true });
  const names = new Set(["index.json"]);
  shards.forEach((s, n) => {
    fs.writeFileSync(path.join(outDir, `${n}.json`), JSON.stringify(s));
    names.add(`${n}.json`);
  });
  fs.writeFileSync(path.join(outDir, "index.json"), JSON.stringify(index));
  for (const f of fs.readdirSync(outDir)) if (!names.has(f)) fs.rmSync(path.join(outDir, f), { force: true });
  return { shards, index };
}

/* The dialogue page's list of works (release 267, plans/dialogue.md,
   DL2): every work with an exchange, books first and then stories, each
   by its title without "The", "A" or "An"; for each its slug, kind,
   title, author and count of exchanges (`e`, the same count its file
   stores), and the keys the page sorts by. Only these few words of each
   work go in the page; the exchanges are read from the files when a
   work is opened. */
const sortTitle = (t) => String(t || "").replace(/^[^\p{L}\d]+/u, "").replace(/^(The|A|An) /, "");
/* "Doyle" from "Arthur Conan Doyle", as src/_data/quotes.js sorts. */
const surname = (a) => {
  const w = String(a || "").replace(/\s*\(.*?\)\s*/g, " ").replace(/,? (Jr\.|Sr\.|the Younger|the Elder)$/, "").trim().split(/\s+/);
  return w.length ? w[w.length - 1] : "";
};
export function dialogueWorkList(works) {
  const list = (works || []).filter((w) => w && w.exchanges && w.exchanges.length).map((w) => ({
    s: w.slug, k: w.kind === "story" ? "story" : "book", t: w.title || w.slug, a: w.author || "", e: w.exchanges.length,
    sortTitle: sortTitle(w.title || w.slug), sortAuthor: `${surname(w.author)} ${w.author || ""}`.trim(),
  }));
  list.sort((x, y) => (x.k === y.k ? 0 : x.k === "book" ? -1 : 1) || x.sortTitle.localeCompare(y.sortTitle, "en") || x.s.localeCompare(y.s));
  const books = list.filter((w) => w.k === "book"), stories = list.filter((w) => w.k === "story");
  return { list, books, stories, exchanges: list.reduce((n, w) => n + w.e, 0) };
}
