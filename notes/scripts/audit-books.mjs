#!/usr/bin/env node
/* The library's readiness audit (notes/books-readiness.md).

   Reads every src/data/books/<slug>.json against its own source,
   src/content/books/<slug>.txt (the Project Gutenberg file it was made
   from), and measures what a script can measure:

     coverage   the book's words in order, matched against the source's
                words: what share of the source body is in the book, and
                the biggest stretch of the source skipped in the middle
                (a lost chapter), at the front (front matter, expected)
                and at the end (notes or an index, expected; a lost last
                chapter, not)
     alignment  where each of the source's chapter heads lands: at the
                start of an entry, inside one (a merge), or nowhere, and
                whether a "Chapter N" title holds the source's chapter N
     apparatus  Gutenberg licence words, "Produced by", transcriber's
                notes, page numbers, e-text credits
     markup     _italics_, [Illustration], [Footnote], [12] markers,
                HTML tags and entities, =bold=
     characters mojibake, control characters, and anything the typing
                page cannot type (the rule in check-typeable-census)
     chapters   count, tiny and giant ones, untitled or generic titles,
                duplicate titles, titles that are sentences
     paragraphs share of paragraphs that begin in lower case after one
                that did not finish a sentence (a hard-wrapped line split
                in two), share of short unpunctuated lines (one paragraph
                per line), and the longest paragraph in the source (a
                whole chapter set as one paragraph, which the ingest then
                cut into 500-character pieces at sentence ends)
     metadata   the source's own Title and Author lines beside the book's,
                its Gutenberg number, and the year the site can show

   It prints one line per book, and with AUDIT_OUT=<file> writes every
   measure for every book to that file as JSON (the readiness notes were
   made from it). Nothing here changes a book. A minute or two for all
   271.

   Run: node notes/scripts/audit-books.mjs [slug ...]
        AUDIT_OUT=/tmp/audit.json node notes/scripts/audit-books.mjs */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const BOOKS = path.join(ROOT, "src/data/books");
const SRC = path.join(ROOT, "src/content/books");
const meta = (await import(path.join(ROOT, "src/_data/bookMeta.js"))).default;

const only = process.argv.slice(2);

/* The ingest's own banner rules (scripts/ingest-books.mjs). */
const PG_START = /\*+ ?START OF (?:THIS |THE )?PROJECT GUTENBERG[^*]{0,300}\*+\s*/i;
const PG_END = /\*+ ?END OF (?:THIS |THE )?PROJECT GUTENBERG[^*]{0,300}\*+/i;
const PG_FOOTER = /^[ \t]*End of (?:the )?Project Gutenberg(?:'s)?\b/im;

function sourceBody(raw) {
  let body = raw;
  const s = body.search(PG_START);
  if (s >= 0) body = body.slice(s).replace(PG_START, "");
  const e = body.search(PG_END);
  if (e >= 0) body = body.slice(0, e);
  const tailFrom = Math.max(0, body.length - 4000);
  const f = body.slice(tailFrom).search(PG_FOOTER);
  if (f >= 0) body = body.slice(0, tailFrom + f);
  return body;
}

function sourceMeta(raw) {
  const head = raw.slice(0, 6000);
  const title = (head.match(/^\s*Title:\s*(.+(?:\n {6,}.+)*)$/m) || [])[1];
  const author = (head.match(/^\s*Author:\s*(.+(?:\n {6,}.+)*)$/m) || [])[1];
  const ebook = (raw.slice(0, 8000).match(/\[e(?:Book|Text) #(\d+)\]/i)
    || raw.slice(0, 8000).match(/gutenberg\.org\/ebooks\/(\d+)/)
    || raw.slice(0, 400).match(/PROJECT GUTENBERG EBOOK (\d+) \*/) || [])[1];
  const translator = (head.match(/^\s*Translator:\s*(.+)$/m) || [])[1];
  /* Older files carry no Title line, only a first line such as "The
     Project Gutenberg EBook of Emma, by Jane Austen". */
  const old = head.match(/Project Gutenberg(?:'s)? (?:E-?Book|E-?Text|Etext)(?: of)?,? (.+?)(?:,? by ([^\n]+))?\s*\n/i);
  if (!title && old) {
    return {
      title: old[1].replace(/\s+/g, " ").trim(),
      author: old[2] ? old[2].replace(/\s+/g, " ").trim() : null,
      translator: translator ? translator.trim() : null,
      ebook: ebook ? Number(ebook) : null,
    };
  }
  return {
    title: title ? title.replace(/\s+/g, " ").trim() : null,
    author: author ? author.replace(/\s+/g, " ").trim() : null,
    translator: translator ? translator.trim() : null,
    ebook: ebook ? Number(ebook) : null,
  };
}

/* Words for matching: accents folded, lower case, letters and digits. */
const fold = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[æÆ]/g, "ae").replace(/[œŒ]/g, "oe").replace(/ß/g, "ss").toLowerCase();
const words = (s) => fold(s).split(/[^a-z0-9]+/).filter(Boolean);

const K = 6;
function locateAll(srcWords, paras) {
  /* Index every K-gram of the source by its position. */
  const idx = new Map();
  for (let i = 0; i + K <= srcWords.length; i++) {
    const key = srcWords.slice(i, i + K).join(" ");
    let a = idx.get(key);
    if (!a) idx.set(key, (a = []));
    a.push(i);
  }
  let cursor = 0, found = 0, notFound = 0, matchedWords = 0;
  let first = -1, lastEnd = -1;
  const gaps = [];      // { at, len } stretches of source skipped between located paragraphs
  let backwards = 0;
  const missing = [];
  for (const p of paras) {
    const w = words(p.text);
    if (w.length < K) { continue; }
    /* Try a few anchors inside the paragraph: its start, then later. */
    let pos = -1, off = 0;
    for (const o of [0, Math.floor(w.length / 2), Math.max(0, w.length - K)]) {
      const a = idx.get(w.slice(o, o + K).join(" "));
      if (!a) continue;
      const hit = a.find((x) => x - o >= cursor - 50) ?? -1;
      if (hit >= 0) { pos = hit - o; off = o; break; }
      if (a.length) { backwards++; }
    }
    if (pos < 0) { notFound++; if (missing.length < 5) missing.push(p.text.slice(0, 80)); continue; }
    found++;
    if (first < 0) first = pos;
    else if (pos - cursor > 0) gaps.push({ at: cursor, len: pos - cursor });
    cursor = Math.max(cursor, pos + w.length);
    lastEnd = cursor;
    matchedWords += w.length;
  }
  return { found, notFound, missing, first, lastEnd, gaps, matchedWords, backwards };
}

const ASCII_PRINTABLE = /[\x20-\x7E]/;
const LETTER_OR_MARK = /[\p{L}\p{M}]/u;
const typeable = (ch) => ch === "\n" || ch === "\t" || ASCII_PRINTABLE.test(ch) || LETTER_OR_MARK.test(ch);

const APPARATUS = [
  ["gutenberg", /Gutenberg/],
  ["produced-by", /\b(Produced|Prepared|Transcribed) by\b/],
  ["transcriber", /Transcriber|transcriber's/i],
  ["etext", /\be-?texts?\b|\bebooks?\b/i],
  ["proofread", /Distributed Proofread|Online Distributed|proofreading team/i],
  ["url", /https?:\/\/|www\.[a-z]/i],
  ["license", /\blicen[cs]e\b.*\b(fee|royalt|terms of this)/i],
  ["page-ref", /\[(?:Pg|Page|p\.)\s*\d+\]|\{\d+\}/i],
  ["end-of", /^\s*End of (the )?(Project|e-?text|ebook)/i],
  ["copyright", /\bcopyright(ed)?\b/i],
  ["producer", /Preparer|preparer of this|Executive Director|HTML version|page images|Internet Archive|\.(?:jpg|jpeg|png|gif)\b/i],
  ["byline", /^\s*(?:by|By|BY)\s+[A-Z][\w.' \[\]-]{2,60}$/],
];
/* A chapter whose title names front or back matter, not the work. */
const MATTER_TITLE = /^(contents|list of|characters|persons|dramatis|footnotes?|notes?$|notes on|preparer|transcriber|copyright|index|glossary|illustrations|errata|advertisement|by the same author|novels by|works by)|copyright|^full text$/i;
const MARKUP = [
  ["underscore", /(^|[\s"'(])_[A-Za-z]|[A-Za-z.,;:!?]_($|[\s"'),.;:!?])/],
  ["illustration", /\[(Illustration|Ill\.|Frontispiece|Plate)/i],
  ["footnote", /\[(Footnote|Note|Sidenote)\b/i],
  ["fn-marker", /\[\d{1,3}\]|\[[a-z]\]|\[\*\]/],
  ["html", /<\/?(?:i|b|em|p|br|div|span|a|sup|sub|img|strong|font)\b[^>]*>/i],
  ["entity", /&(?:amp|lt|gt|nbsp|quot|mdash|ndash|#\d+);/],
  ["bold", /(^|\s)=[A-Za-z][^=]{0,40}=($|[\s.,;:])/],
  ["brackets-blank", /\[\s*\]/],
];
const MOJIBAKE = /Ã[\x80-\xBF¡-ÿ]|â€|Â[\s ­-¿]|�|[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/;

const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

function yearShown(book, m) {
  if (m && m.pubYear) return m.pubYear > 0 ? String(m.pubYear) : `${-m.pubYear} BC`;
  const y = String((book && book.year) || "").trim();
  return /^(c\. )?\d{1,4}( B?CE)?$/.test(y) ? y : "";
}

const out = {};
const files = fs.readdirSync(BOOKS).filter((f) => f.endsWith(".json")).sort();
for (const f of files) {
  const slug = f.slice(0, -5);
  if (only.length && !only.includes(slug)) continue;
  const book = JSON.parse(fs.readFileSync(path.join(BOOKS, f), "utf8"));
  const raw = fs.readFileSync(path.join(SRC, slug + ".txt"), "utf8");
  const body = sourceBody(raw);
  const sm = sourceMeta(raw);
  const paras = book.chapters.flatMap((c) => c.paragraphs);
  const allText = paras.map((p) => p.text);

  /* coverage */
  const srcWords = words(body);
  const bookWords = allText.reduce((n, t) => n + words(t).length, 0);
  const loc = locateAll(srcWords, paras);
  const midGaps = loc.gaps.filter((g) => g.at > loc.first);
  const bigGaps = midGaps.filter((g) => g.len >= 400).sort((a, b) => b.len - a.len);
  const snippet = (at) => srcWords.slice(at, at + 24).join(" ");
  const frontSkip = Math.max(0, loc.first);
  const backSkip = loc.lastEnd >= 0 ? srcWords.length - loc.lastEnd : srcWords.length;

  /* apparatus, markup, characters */
  const hits = {};
  const sample = {};
  const scan = (list, t) => { for (const [k, re] of list) if (re.test(t)) { hits[k] = (hits[k] || 0) + 1; if (!sample[k]) { const m = t.match(re); const i = Math.max(0, (m.index || 0) - 40); sample[k] = t.slice(i, i + 110); } } };
  let moji = 0, mojiSample = "";
  const untype = new Map();
  let numericParas = 0;
  for (const t of allText) {
    scan(APPARATUS, t);
    scan(MARKUP, t);
    if (MOJIBAKE.test(t)) { moji++; if (!mojiSample) mojiSample = t.slice(0, 100); }
    for (const ch of t) if (!typeable(ch)) untype.set(ch, (untype.get(ch) || 0) + 1);
    if (/^\s*[\[(]?\d{1,4}[\])]?\.?\s*$/.test(t)) numericParas++;
  }
  for (const c of book.chapters) {
    scan(APPARATUS, c.title || "");
    scan(MARKUP, c.title || "");
  }

  /* chapters */
  const chSizes = book.chapters.map((c) => c.paragraphs.reduce((n, p) => n + p.text.length, 0));
  const total = chSizes.reduce((a, b) => a + b, 0) || 1;
  const titles = book.chapters.map((c) => String(c.title || "").trim());
  const matterTitles = titles.map((t, i) => ({ i, t })).filter((x) => MATTER_TITLE.test(x.t));
  const generic = titles.filter((t) => /^(chapter|part|book|section|letter)\s+([ivxlcdm]+|\d+)\.?$/i.test(t)).length;
  const dupTitles = titles.length - new Set(titles.map((t) => t.toLowerCase())).size;
  const longTitles = titles.filter((t) => t.length > 90);
  const sentenceTitles = titles.filter((t) => t.length > 40 && /[a-z]{3,}[.,;]\s+[a-z]/.test(t) && t.split(/\s+/).length > 9);
  const tiny = book.chapters.map((c, i) => ({ i, t: titles[i], n: chSizes[i] })).filter((x) => x.n < 400);
  const maxShare = Math.max(...chSizes) / total;
  const giant = book.chapters.length >= 3 && maxShare > 0.3;

  /* A chapter that opens in lower case begins in the middle of a
     sentence: its start went to the chapter before, or nowhere. */
  const lowerOpen = book.chapters.map((c, i) => ({ i, t: titles[i], p: ((c.paragraphs[0] || {}).text || "") }))
    .filter((x) => /^[a-z]/.test(x.p));
  /* The source's own chapter heads, counted by label ("CHAPTER XII",
     "LETTER 4", "STAVE 3", "FEDERALIST No. 10"): distinct heads per
     label, the largest. A contents page repeats a head, so distinct. */
  const labelCounts = {};
  for (const line of body.split(/\n/)) {
    const m = line.trim().match(/^(CHAPTER|Chapter|CHAP\.|Chap\.|BOOK|Book|PART|Part|STAVE|Stave|LETTER|Letter|ACT|Act|SCENE|Scene|FEDERALIST|Federalist|CANTO|Canto|ESSAY|Essay)\.?\s+(No\.\s*)?([IVXLCDM]+|\d+)\b/);
    if (!m) continue;
    const k = m[1].toUpperCase().replace(/\.$/, "");
    (labelCounts[k] = labelCounts[k] || new Set()).add(m[3].toUpperCase());
  }
  const srcHeads = Object.fromEntries(Object.entries(labelCounts).map(([k, s]) => [k, s.size]));

  /* Alignment: where each of the source's chapter heads lands in the
     book. For every "CHAPTER XII" (or Letter, Stave, Book) line in the
     source, the words that follow it should open a chapter of the book,
     and a "Chapter 12" title should hold the source's chapter 12. A head
     that lands inside a chapter is a merge; a title whose number is not
     the source's is a shifted split. The contents page, whose heads are
     followed by more heads, is skipped. */
  const romanVal = (r) => { const m = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; let n = 0; for (let i = 0; i < r.length; i++) { const v = m[r[i]], w = m[r[i + 1]] || 0; n += v < w ? -v : v; } return n; };
  const chStarts = book.chapters.map((c) => words(c.paragraphs.slice(0, 3).map((p) => p.text).join(" ")).join(" "));
  const chAll = book.chapters.map((c) => words(c.paragraphs.map((p) => p.text).join(" ")).join(" "));
  const lines = body.replace(/\r/g, "").split("\n");
  const align = { heads: 0, atStart: 0, inside: 0, lost: 0, shifted: 0, examples: [] };
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].trim().match(/^(?:CHAPTER|Chapter|LETTER|Letter|STAVE|Stave)\s+([IVXLC]+|\d+)\b\.?/);
    if (!m) continue;
    let j = i + 1, text = "";
    while (j < lines.length && words(text).length < 12) {
      const t = lines[j].trim();
      if (/^(?:CHAPTER|Chapter|LETTER|Letter|STAVE|Stave)\s+([IVXLC]+|\d+)\b/.test(t)) break;
      text += " " + t; j++;
    }
    const w = words(text);
    if (w.length < 10) continue;            // a contents line
    const key = w.slice(-8).join(" ");
    const n = /\d/.test(m[1]) ? Number(m[1]) : romanVal(m[1].toUpperCase());
    align.heads++;
    const at = chStarts.findIndex((c) => c.includes(key));
    if (at >= 0) {
      align.atStart++;
      const tm = String(book.chapters[at].title || "").match(/^Chapter (\d+)$/);
      if (tm && Number(tm[1]) !== n) { align.shifted++; if (align.examples.length < 3) align.examples.push(`source ${m[0]} -> "${book.chapters[at].title}"`); }
    } else if (chAll.some((c) => c.includes(key))) { align.inside++; if (align.examples.length < 3) align.examples.push(`source ${m[0]} inside a chapter`); }
    else align.lost++;
  }

  /* paragraphs */
  const lens = allText.map((t) => t.length);
  let lowerStart = 0, shortUnpunct = 0;
  for (let i = 0; i < allText.length; i++) {
    const t = allText[i];
    if (i > 0 && /^[a-z]/.test(t) && !/[.!?:;"')\]]\s*$/.test(allText[i - 1])) lowerStart++;
    if (t.length < 60 && !/[.!?:;"')\]-]\s*$/.test(t)) shortUnpunct++;
  }
  const srcParas = body.replace(/\r/g, "").split(/\n\s*\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
  const srcParaLens = srcParas.map((p) => p.length);
  const longestSrcPara = Math.max(0, ...srcParaLens);
  const bigParaShare = srcParaLens.filter((n) => n > 4000).reduce((a, b) => a + b, 0) / (srcParaLens.reduce((a, b) => a + b, 0) || 1);
  const lineLens = body.split(/\n/).map((l) => l.trim().length).filter((n) => n > 0);
  const singleLineParas = srcParas.length ? srcParas.filter((p) => p.length < 80).length / srcParas.length : 0;

  /* Is this the book its title says? The title's words should be in
     the source's Title line, its banner or its opening, and the
     author's surname in its Author line or opening. */
  const stop = new Set(["the", "a", "an", "of", "and", "or", "by", "in", "to", "on", "at", "complete"]);
  const banner = (raw.match(/\*+ ?START OF (?:THIS |THE )?PROJECT GUTENBERG[^*]{0,300}\*+/i) || [""])[0];
  const opening = words(banner + " " + (sm.title || "") + " " + srcWords.slice(0, 200).join(" "));
  const openSet = new Set(opening);
  const titleWords = words(book.title).filter((w) => !stop.has(w));
  const titleSeen = titleWords.length ? titleWords.filter((w) => openSet.has(w)).length / titleWords.length : 1;
  const authorOpen = new Set(words((sm.author || "") + " " + srcWords.slice(0, 400).join(" ")));
  const surname = words(book.author).filter((w) => w.length > 2 && !["and", "von", "the"].includes(w)).pop() || "";
  const authorSeen = authorOpen.has(surname);

  out[slug] = {
    slug,
    title: book.title,
    author: book.author,
    year: book.year,
    yearShown: yearShown(book, meta[slug]),
    bookMeta: !!meta[slug],
    genre: meta[slug] ? meta[slug].genre : null,
    src: sm,
    titleSeen: +titleSeen.toFixed(2),
    authorSeen,
    chapters: book.chapters.length,
    paragraphs: paras.length,
    chars: book.charCount,
    srcWords: srcWords.length,
    bookWords,
    coverage: +(loc.matchedWords / (srcWords.length || 1)).toFixed(3),
    located: loc.found,
    notLocated: loc.notFound,
    notLocatedSample: loc.missing,
    backwardsHits: loc.backwards,
    frontSkip,
    frontSnippet: snippet(0),
    backSkip,
    backSnippet: loc.lastEnd >= 0 ? snippet(loc.lastEnd) : "",
    midSkipTotal: midGaps.reduce((n, g) => n + g.len, 0),
    bigGaps: bigGaps.slice(0, 6).map((g) => ({ len: g.len, at: +(g.at / srcWords.length).toFixed(3), text: snippet(g.at) })),
    apparatus: Object.fromEntries(APPARATUS.map(([k]) => [k, hits[k] || 0]).filter(([, n]) => n)),
    markup: Object.fromEntries(MARKUP.map(([k]) => [k, hits[k] || 0]).filter(([, n]) => n)),
    samples: sample,
    mojibake: moji,
    mojibakeSample: mojiSample,
    untypeable: Object.fromEntries(untype),
    numericParas,
    chSizeMin: Math.min(...chSizes),
    chSizeMax: Math.max(...chSizes),
    maxShare: +maxShare.toFixed(3),
    giant,
    tiny: tiny.slice(0, 8),
    tinyCount: tiny.length,
    lowerOpen: lowerOpen.slice(0, 6).map((x) => `${x.i}:${x.t}: ${x.p.slice(0, 60)}`),
    lowerOpenCount: lowerOpen.length,
    srcHeads,
    align,
    genericTitles: generic,
    matterTitles: matterTitles.slice(0, 6).map((x) => `${x.i}:${x.t}`),
    emptyTitles: titles.filter((t) => !t).length,
    dupTitles,
    longTitles: longTitles.slice(0, 4),
    sentenceTitles: sentenceTitles.slice(0, 4),
    titlesSample: titles.slice(0, 6).concat(titles.length > 6 ? ["...", ...titles.slice(-3)] : []),
    paraMedian: median(lens),
    paraMax: Math.max(...lens),
    lowerStartShare: +(lowerStart / (allText.length || 1)).toFixed(3),
    shortUnpunctShare: +(shortUnpunct / (allText.length || 1)).toFixed(3),
    longestSrcPara,
    bigParaShare: +bigParaShare.toFixed(3),
    srcLineMedian: median(lineLens),
    srcShortParaShare: +singleLineParas.toFixed(3),
    firstPara: (allText[0] || "").slice(0, 160),
    lastPara: (allText[allText.length - 1] || "").slice(-160),
  };
  const o = out[slug];
  console.log(`${slug.padEnd(30)} ch ${String(o.chapters).padStart(4)}  cov ${o.coverage.toFixed(2)}  mid ${String(o.midSkipTotal).padStart(6)}  front ${String(o.frontSkip).padStart(6)}  back ${String(o.backSkip).padStart(6)}  app ${JSON.stringify(o.apparatus)} mk ${JSON.stringify(o.markup)} moji ${o.mojibake} low ${o.lowerStartShare} short ${o.shortUnpunctShare} bigP ${o.bigParaShare} giant ${o.giant ? o.maxShare : "-"} tiny ${o.tinyCount} gen ${o.genericTitles}/${o.chapters} dup ${o.dupTitles} lowOpen ${o.lowerOpenCount} heads ${JSON.stringify(o.srcHeads)}`);
}
if (process.env.AUDIT_OUT) {
  fs.writeFileSync(process.env.AUDIT_OUT, JSON.stringify(out, null, 1));
  console.log(`\nwrote ${process.env.AUDIT_OUT} (${Object.keys(out).length} books)`);
}
