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
     one turn. A paragraph that carries it on without its opening mark,
     and closes it, counts too.

   The quality tests: a paragraph with a chapter heading, a footnote
   mark or any markup, a straight double quote, a line of verse, a
   character no keyboard types (util/typeset.js, typedOk), mostly
   capitals, or a word of more than WORD_MAX characters is not spoken
   for this; an exchange that begins in the middle of a sentence, or
   carries on a speech begun in the narration before it, starts at its
   next turn instead; one of fewer than MIN_WORDS words or DIALOGUE_MIN
   characters is too short to type; one lone speech needs its "said X".

   An exchange is a run of spoken paragraphs with no narration between,
   ending where a speech ends. It is kept whole. One longer than
   DIALOGUE_MAX characters is offered in parts, each a passage, cut at
   its natural breaks (between turns first, then between the sentences
   of a long speech), never mid-paragraph.

   No speaker is named (the owner, November 29, 2026: a wrong name would
   be worse than none). The words are the edition's, untouched; the word
   filter never reads them (CLAUDE.md). The same words found in two works
   (a story that is also in a collection) are kept once, for the first
   work read; stories are read first, so the credit is the story's own
   page. */

import fs from "node:fs";
import path from "node:path";
import { typedOk } from "../../src/assets/js/util/typeset.js";
import { bookFacts } from "./book-facts.mjs";
import { DIALOGUE_SHARDS, DIALOGUE_LENGTHS, DIALOGUE_MIN, DIALOGUE_MAX, dialogueShardOf, dialogueBucket, dialogueChars, BUCKET_CODE } from "../../src/assets/js/engine/dialogue.js";

export const FICTION_GENRES = new Set(["fiction", "adventure", "mystery", "scifi", "fantasy", "gothic", "children", "stories", "fables"]);
export const MIN_WORDS = 12;
const PARA_MAX = 700;
export const WORD_MAX = 20;
export const RULES = ["double", "single", "dash", "several"];

/* Markup, footnote marks and signs a chapter heading or an apparatus
   carries; a paragraph with any of them is not read. */
const MARKUP = /[[\]{}<>|_*#@\\~^=+†‡§¹²³⁰-⁹"]/;
const HEADING = /^\s*[“‘―—–]?\s*(chapter|book|part|volume|section|canto|act|scene|letter|footnote|note)\b\s*[\divxlc]/i;
/* A footnote's number stuck to a word ("word12"). */
const STUCK_NUMBER = /\p{L}\d/u;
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

/* Is this paragraph clean enough to type as it stands? Read in one
   pass, as the build reads every spoken paragraph of the library. */
const LETTER = /\p{L}/u, UPPER = /\p{Lu}/u;
export function cleanParagraph(t) {
  if (typeof t !== "string" || !t || t.length > PARA_MAX) return false;
  if (t.includes("\n") || t !== t.trim()) return false;
  if (MARKUP.test(t) || HEADING.test(t)) return false;
  /* Mostly capitals, and a word the typing surface cannot break: no
     more than WORD_MAX characters between spaces, so every line fits a
     320 px phone. */
  let letters = 0, caps = 0, run = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i);
    if (c === 32) { run = 0; continue; }
    if ((c < 0xdc00 || c > 0xdfff) && ++run > WORD_MAX) return false;
    if (c < 128) {
      if (c >= 65 && c <= 90) { letters++; caps++; } else if (c >= 97 && c <= 122) letters++;
    } else if (LETTER.test(t[i])) { letters++; if (UPPER.test(t[i])) caps++; }
  }
  if (letters > 10 && caps / letters > 0.5) return false;
  if (STUCK_NUMBER.test(t)) return false;
  return typedOk(t);
}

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
    else if (style === "dash" || t.includes("\n") || DASHES.includes(t[0])) r = null;
    else {
      const s = quoteShape(t, q);
      if (s.opens && s.ok && !s.startsInside && (t.startsWith(O) || s.inside >= t.length * 0.5)) {
        r = { rule: carry || s.runsOn ? "several" : q, runsOn: s.runsOn, cont: carry && t.startsWith(O) };
      } else if (carry && !t.startsWith(O)) {
        /* A paragraph of a long speech printed without its opening mark,
           which closes it. */
        const c = quoteShape(t, q, true);
        if (c.startsInside && c.ok && c.inside >= t.length * 0.5) r = { rule: "several", runsOn: c.runsOn, cont: true };
      }
      /* A thought, not a speech ("thought Alice"), and words quoted
         within a speech. */
      if (r && (RECITAL.test(t) || THOUGHT.test(outside(t, style)))) r = { ...r, rule: null };
    }
    if (r && doc) r = { ...r, rule: null };
    out[i] = r && r.rule ? r : r ? { rule: null, runsOn: r.runsOn, cont: r.cont } : null;
  }
  /* Kept only to carry a speech on: a paragraph no rule takes is null. */
  return out.map((r) => (r && r.rule ? r : null));
}

/* Does this paragraph end by introducing a text to be read out: a
   colon, after words of reading or writing in its last sentence? */
const TEXT_WORDS = /\b(read|reads|reading|wrote|written|writes|writing|letter|letters|note|notes|paper|papers|follows|following|thus|inscription|inscribed|telegram|message|card|page|book|notice|document|copied|copy|aloud|recited|recites|words|lines|ran|runs|printed|headline|advertisement|placard|sign)\b/i;
function introducesText(t) {
  if (!/:\s*[—–-]?\s*$/.test(t)) return false;
  const last = t.replace(/:\s*[—–-]?\s*$/, "").split(/[.!?][”’]?\s+/).pop();
  return TEXT_WORDS.test(last);
}
const THOUGHT = /\b(thought|thinks|thinking|wondered|wonders|reflected|reflects|mused|muses)\b/i;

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
/* A paragraph that opens in the middle of a sentence. */
const midSentence = (t) => /^[“‘―—–]?\s*\p{Ll}/u.test(t);
/* A sentence ends here (a break inside a long speech). */
const sentenceEnds = (t) => /[.!?][”’]?$/.test(t) && !/(\.\.\.|…)[”’]?$/.test(t);

/* The words of a paragraph outside its quotation marks. */
function outside(t, style) {
  if (style === "dash") return "";
  const single = style === "single";
  const O = single ? "‘" : "“", C = single ? "’" : "”";
  let out = "", depth = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === O) { depth = 1; continue; }
    if (c === C && (!single || i === t.length - 1 || (i > 0 && CLOSE_AFTER.test(t[i - 1])))) { depth = 0; continue; }
    if (!depth) out += c;
  }
  return out;
}

/* An exchange reads on its own when it has two turns or more, or when
   its one speech says who speaks (words outside the quotation marks),
   and is not a thought. */
function readsAlone(texts, infos, style, before = "") {
  let turns = 1;
  for (let k = 1; k < infos.length; k++) if (!infos[k - 1].runsOn) turns++;
  if (turns >= 2) return true;
  /* Its "said X" in the narration just before it ("Then Cranly said:"). */
  if (SAID_BEFORE.test(before)) return true;
  /* A dash speech carries its "said X" within it: "―Tell me, Mulligan,
     Stephen said quietly." */
  if (style === "dash") return DASH_SAID.test(texts.join(" "));
  const said = texts.map((t) => outside(t, style)).join(" ");
  if (/\b(thought|thinks|thinking|wondered|reflected|mused|wrote|read)\b/i.test(said)) return false;
  return (said.match(/\p{L}{2,}/gu) || []).length >= 2;
}

const SAID_BEFORE = /\b(?:said|says|asked|asks|cried|answered|replied|shouted|called|whispered|murmured|began|went on|added|continued)\b[^.!?:]{0,40}:[—–]?\s*$/;
const DASH_SAID = /[,.!?] (?:\p{Lu}[\p{L}’.]*(?: \p{Lu}[\p{L}’.]*)*|he|she|they|I|we|you) (?:said|says|asked|asks|cried|cries|answered|answers|replied|replies|shouted|called|whispered|murmured|began|went on|added|repeated)\b|[,.!?] (?:said|says|asked|cried|answered|replied|shouted|called|whispered|murmured) (?:\p{Lu}|he\b|she\b|the\b)/u;
const wordCount = (texts) => texts.join(" ").split(/\s+/).filter(Boolean).length;

/* The parts of an exchange longer than DIALOGUE_MAX: the cut with the
   least cost, found by trying every one (an exchange is a few dozen
   paragraphs at most). A break between turns costs nothing; between
   the sentences of one speech a little; anywhere else a great deal. A
   part over DIALOGUE_MAX, or under DIALOGUE_MIN, costs more than any
   break; parts near an even share cost least. Returns the paragraph
   counts of the parts. */
export function splitExchange(texts, infos) {
  const n = texts.length;
  const len = texts.map((t) => t.length);
  const total = dialogueChars(texts);
  if (total <= DIALOGUE_MAX) return [n];
  const k = Math.ceil(total / DIALOGUE_MAX);
  const target = total / k;
  /* A part ends after paragraph j. */
  const breakCost = (j) => {
    if (j === n - 1) return 0;
    const t = texts[j];
    let c;
    if (!infos[j].runsOn && endsWell(t, infos[j])) c = 0;
    else if (!infos[j].runsOn) c = 1;
    else if (sentenceEnds(t)) c = 1.5;
    else c = 6;
    if (midSentence(texts[j + 1])) c += 6;
    return c;
  };
  const best = new Array(n + 1).fill(Infinity), from = new Array(n + 1).fill(-1);
  best[0] = 0;
  for (let e = 1; e <= n; e++) {
    let chars = -1;
    for (let s = e - 1; s >= 0; s--) {
      chars += len[s] + 1;
      if (best[s] === Infinity) continue;
      let c = 1 + breakCost(e - 1) + (0.5 * Math.abs(chars - target)) / target;
      if (chars > DIALOGUE_MAX) c += 100 + chars / 100;
      if (chars < DIALOGUE_MIN) c += 20;
      else if (chars < 200) c += 2;
      if (best[s] + c < best[e]) { best[e] = best[s] + c; from[e] = s; }
      if (chars > 3 * DIALOGUE_MAX) break;
    }
  }
  const counts = [];
  for (let e = n; e > 0; e = from[e]) counts.unshift(e - from[e]);
  return counts;
}

/* Every exchange of one chapter: { p, n, parts: [{ p, n, b }], key }. */
export function chapterExchanges(texts, style = "double") {
  const infos = spokenParagraphs(texts, style);
  const out = [];
  let i = 0;
  while (i < texts.length) {
    if (!infos[i]) { i++; continue; }
    let j = i;
    while (j < texts.length && infos[j]) j++;
    /* The run is i..j-1. Its exchange starts at the first turn that
       neither opens mid-sentence nor carries on a speech begun before. */
    let a = i;
    while (a < j && ((a > i && infos[a - 1].runsOn) || infos[a].cont || midSentence(texts[a]) || (a === i && speechOpenBefore(texts, a, style)))) a++;
    /* And ends where a speech ends. */
    let z = j - 1;
    while (z >= a && !endsWell(texts[z], infos[z])) z--;
    if (a <= z) {
      const t = texts.slice(a, z + 1), inf = infos.slice(a, z + 1);
      if (dialogueChars(t) >= DIALOGUE_MIN && wordCount(t) >= MIN_WORDS && readsAlone(t, inf, style, a > 0 ? texts[a - 1] : "")) {
        const parts = [];
        let p = a;
        for (const n of splitExchange(t, inf)) {
          parts.push({ p, n, b: dialogueBucket(texts.slice(p, p + n)) });
          p += n;
        }
        out.push({ p: a, n: z - a + 1, parts, key: sameWords(t) });
      }
    }
    i = j;
  }
  return out;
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
export function workExchanges(work) {
  const style = workStyle(work);
  const ex = [];
  (work.chapters || []).forEach((c, ci) => {
    const texts = (c.paragraphs || []).map((p) => String((p && p.text) || ""));
    for (const e of chapterExchanges(texts, style)) ex.push({ c: ci, ...e });
  });
  return { style, exchanges: ex };
}

/* A work's passages as the files hold them: "c.p.nB" for each, B the
   length's letter (s, m or l), and "+" after a part that carries on the
   exchange before it, all joined by spaces (engine/dialogue.js,
   dialogueTokens, reads them). */
export function encodeWork(exchanges) {
  const out = [];
  for (const e of exchanges) e.parts.forEach((pt, k) => out.push(`${e.c}.${pt.p}.${pt.n}${BUCKET_CODE[pt.b]}${k ? "+" : ""}`));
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
  const take = (kind, work, slug) => {
    const { style, exchanges } = workExchanges(work);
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
      return { works, counts: dialogueCounts(works.filter((w) => w.exchanges.length)) };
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
      for (const pt of e.parts) { c.passages++; c[pt.b]++; }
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
