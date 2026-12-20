#!/usr/bin/env node
/* The speeches at /speeches/ (notes/speeches.md; the owner's decisions
   of 8 November 2026).

   scripts/lib/speeches.json lists every speech: its title, speaker,
   date, place, occasion and kind, why it may be published (`rights`:
   "pre-1930", published before PD_LAST_YEAR, or "us-gov", given by a United
   States federal official in office, a work of the government) and its
   source:
     "pg": a Project Gutenberg ebook, the speech's first line (`start`,
           at `line`, counted after the ebook's START banner) and the
           line it stops before (`end`, at `endLine`);
     "ws": a Wikisource page, read at one revision (`oldid`), whose text
           blocks are saved one to a paragraph.

   Three steps, so the build and the gate never need the network:

     node scripts/import-speeches.mjs --fetch [slug ...]
       Gets each Project Gutenberg ebook once into .cache/speeches/ (git
       ignores it), a few seconds apart, and saves the speech's lines,
       exactly as the ebook has them, to src/content/speeches/<slug>.txt.
       A Wikisource text is saved by tools outside the site's build and
       is not fetched again here; its page and revision are in the list.

     node scripts/import-speeches.mjs
       Turns each saved source into src/data/speeches/<slug>.json, in
       the book format (scripts/lib/book-parts.mjs), so the speech's page
       and the practice page's book mode type it a page at a time and
       keep the place.

     node scripts/import-speeches.mjs --check
       Writes nothing; fails when a JSON is not what its source gives.
       scripts/check-speeches.mjs runs this and more.

   What is typed is the speaker's words as the edition prints them, in
   the edition's paragraphs. What the edition adds is left out, and only
   that (the rule, recorded in notes/speeches.md):
     - the heading, the byline, the date line and any note before the
       speech begins (an editor's headnote, a transcriber's note);
     - footnotes and the marks that point to them ("[1]", "[C]"), page
       numbers ("[p.2]") and ornaments between passages ("* * *");
     - stage notes in brackets or parentheses: "[Applause]",
       "(Laughter.)", "[Cheers]";
     - a transcript's speaker label ("THE PRESIDENT:").
   Any other bracket is the editor's, printed in the text, and is typed
   as printed. A salutation the printer set in capitals ("GENTLEMEN OF
   THE CONGRESS:") is typed in ordinary case, and so is a first word set
   in capitals. Dashes and quotation marks are set as literature is set
   (util/typeset.js) and typed with the plain keys (engine/plain-keys.js).
   No word filter: these are public-domain texts (CLAUDE.md).

   A speech over 2,500 words is split into parts of about 2,000 words,
   at paragraph ends, as a book is split into chapters.

   The downloads are data: this script reads them and runs nothing from
   them. */

import { typesetProse, openingCaps } from "./lib/typeset.mjs";
import fs from "node:fs";
import path from "node:path";
import { typeable as seTypeable } from "./import-standard-ebooks.mjs";

const MANIFEST = "scripts/lib/speeches.json";
const TEXTS = "src/content/speeches";
const OUT = "src/data/speeches";
const BOOKS = "src/data/books";
const STORIES = "src/data/stories";
const PG_CACHE = ".cache/speeches";
const PAUSE_MS = 5000;
const UA = "GuerillaType speech importer (https://guerillatype.com/contact/)";

export const readManifest = () => JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* -- where a speech's text is credited ------------------------------ */

export const pgUrl = (n) => `https://www.gutenberg.org/ebooks/${n}`;
export const wsUrl = (title, oldid) => `https://en.wikisource.org/w/index.php?title=${encodeURIComponent(title.replace(/ /g, "_"))}&oldid=${oldid}`;

export function credit(s) {
  const src = s.source;
  if (src.kind === "pg") {
    return {
      source: `${src.book} (Project Gutenberg ebook ${src.ebook})`,
      sourceRef: `Project Gutenberg ebook ${src.ebook}, line ${src.line}, "${src.start}"`,
      sourceUrl: pgUrl(src.ebook),
      sourceName: "Project Gutenberg",
    };
  }
  return {
    source: `${src.book} (Wikisource)`,
    sourceRef: `Wikisource, "${src.title}", revision ${src.oldid}`,
    sourceUrl: wsUrl(src.title, src.oldid),
    sourceName: "Wikisource",
  };
}

/* -- fetching ------------------------------------------------------- */

async function getPg(n) {
  const file = path.join(PG_CACHE, `pg${n}.txt`);
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return fs.readFileSync(file, "utf8");
  fs.mkdirSync(PG_CACHE, { recursive: true });
  const res = await fetch(`https://www.gutenberg.org/cache/epub/${n}/pg${n}.txt`, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`ebook ${n}: HTTP ${res.status}`);
  const text = await res.text();
  fs.writeFileSync(file, text);
  await sleep(PAUSE_MS);
  return text;
}

const BODY_START = /\*\*\* ?START OF (?:THIS |THE )?PROJECT GUTENBERG[^*]{0,300}\*\*\*/i;
const BODY_END = /\*\*\* ?END OF (?:THIS |THE )?PROJECT GUTENBERG[^*]{0,300}\*\*\*/i;

/* The speech's lines in its ebook, from `line` up to the line before
   `endLine`. Both lines are checked against the text the list gives for
   them, so a changed ebook stops the import rather than cutting a
   speech in the wrong place. */
export function pgExcerpt(raw, pg) {
  let s = String(raw).replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const a = s.search(BODY_START);
  if (a >= 0) s = s.slice(a).replace(BODY_START, "");
  const b = s.search(BODY_END);
  if (b >= 0) s = s.slice(0, b);
  const lines = s.split("\n");
  const at = pg.line;
  if (!(at >= 0) || (lines[at] || "").trim() !== pg.start) throw new Error(`ebook ${pg.ebook}: line ${at} is not "${pg.start}"`);
  let end = lines.length;
  if (pg.end != null) {
    end = pg.endLine;
    if (!(end > at) || (lines[end] || "").trim() !== pg.end) throw new Error(`ebook ${pg.ebook}: line ${pg.endLine} is not "${pg.end}"`);
  }
  const out = lines.slice(at, end);
  while (out.length && out[out.length - 1].trim() === "") out.pop();
  return out.join("\n") + "\n";
}

/* -- the typing text ------------------------------------------------ */

/* A stage note: what the audience did, in brackets or parentheses. */
const STAGE_WORDS = "(?:applause|laughter|cheers|cheering|cheer|hear,? hear!?|sensation|hisses|groans|murmurs|prolonged applause|great applause|loud applause|loud cheers|loud and prolonged applause|continued applause|renewed applause|applause and laughter|laughter and applause|great laughter|loud laughter|a voice[^\\])]{0,80}|voices[^\\])]{0,80}|cries of[^\\])]{0,80}|cries[^\\])]{0,40}|no, no|yes, yes|great cheering|loud cheering|long-continued applause|tremendous applause|moment of silent prayer|warm applause|attendees [^\\])]{0,200}|audience [^\\])]{0,200}|the audience [^\\])]{0,200})";
const STAGE = new RegExp(`\\s*[\\[(](?:${STAGE_WORDS})[.!]?[\\])]`, "gi");
/* A note mark: a number or a capital letter in brackets, "[p.2]" page marks. */
const NOTE_MARK = /\[(?:\d{1,3}|[A-Z]|p\.\s?\d{1,3})\]/g;
/* A transcript's speaker label at the start of a paragraph. */
const LABEL = /^(?:THE PRESIDENT|PRESIDENT [A-Z.]+(?: [A-Z.]+)*|OBAMA|MR\. PRESIDENT):\s+(?=\S)/;
const ORNAMENT = /^[*.\s⁂]+$/;
const BRACKET_BLOCK = /^\[[\s\S]*\]\.?$/;
/* A footnote set after the paragraph that points to it: "[C] The speech was made ...". */
const FOOTNOTE_BLOCK = /^\[(?:\d{1,3}|[A-Z])\]\s/;
const NOTE_BLOCK = /^\[(?:Footnote|Note|Transcriber|Illustration|Sidenote|Editor)/i;

/* Is this block the edition's, standing before the speech begins? A
   heading in capitals, a byline, a date line, a bracketed note, or an
   editor's headnote set in italics. A salutation in capitals ("FELLOW-
   CITIZENS:") is the speaker's, and is not. */
function frontMatter(one, lines) {
  if (BRACKET_BLOCK.test(one)) return "a note";
  // A salutation, even in italics, is the speaker's.
  if (/:_?\s*$/.test(one) && one.length < 200) return null;
  if (/^_[^_]+_\.?$/.test(one)) return "a headnote";
  // A date line, "(About 1817)", or a part's number, "Part III".
  if (/^\((?:about |abt\. )?[^)]*\d[^)]*\)$/i.test(one) || /^Part [IVXLC]+\.?$/.test(one)) return "a heading";
  // The editor's life of the speaker: "Born in 1744, died in 1793; ..."
  if (/^Born (?:in|about) \d{3,4}/.test(one)) return "a headnote";
  // "FREDERICK DOUGLASS, _the greatest of ..._": the editor on the speaker.
  if (/^[A-Z][A-Z .,'’-]{4,}_/.test(one)) return "a headnote";
  if (lines.every((l) => /^\s{2,}\S/.test(l))) return "a headnote";
  if (/:\s*$/.test(one)) return null;
  if (/^BY [A-Z]/.test(one) && !/[a-z]/.test(one)) return "a byline";
  if (!/[a-z]/.test(one) && one.length < 200) return "a heading";
  return null;
}

/* "GENTLEMEN OF THE CONGRESS:" -> "Gentlemen of the Congress:". */
const SMALL = /^(?:a|an|and|as|at|but|by|for|from|in|into|of|on|or|the|to|with)$/;
function titleCase(s) {
  let first = true;
  return s.replace(/[A-Z][A-Z'’]*\.?/g, (w) => {
    const low = w.toLowerCase();
    const out = !first && SMALL.test(low) ? low : w.length <= 1 ? w : w[0] + w.slice(1).toLowerCase();
    first = false;
    return out;
  });
}

const words = (t) => (String(t).replace(/¼/g, " 1/4").replace(/½/g, " 1/2").replace(/¾/g, " 3/4").replace(/[æÆ]/g, "ae").replace(/[œŒ]/g, "oe").replace(/ß/g, "ss").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().match(/[a-z0-9]+/g) || []);
export const countWords = (t) => (String(t).match(/[A-Za-z0-9À-ɏ]+(?:['’-][A-Za-z0-9À-ɏ]+)*/g) || []).length;

/* The speech's paragraphs from its saved source, and what was left out,
   each with why (the gate holds every word to one or the other). */
export function speechText(sourceText, s) {
  const src = s.source;
  /* A slip in the source that is no part of the words (a stray mark the
     ebook's scan left), put right as the list records, each with why. */
  let text = String(sourceText).replace(/\r\n?/g, "\n");
  for (const f of src.fixes || []) text = text.split(f.from).join(f.to);
  const blocks = [];
  let cur = [];
  for (const l of text.split("\n")) {
    if (l.trim() === "") { if (cur.length) blocks.push(cur); cur = []; }
    else cur.push(l);
  }
  if (cur.length) blocks.push(cur);
  const dropped = [];
  const paragraphs = [];
  let begun = false;
  blocks.forEach((b, i) => {
    const one = b.map((l) => l.trim()).join(" ").replace(/\s+/g, " ").trim();
    if (i < (src.skip || 0)) { dropped.push({ why: "the heading", text: one }); return; }
    if (src.from && !begun) {
      if (one.startsWith(src.from)) begun = true;
      else { dropped.push({ why: "the edition's introduction", text: one }); return; }
    }
    if (!begun) {
      const why = frontMatter(one, b);
      if (why) { dropped.push({ why, text: one }); return; }
      begun = true;
    }
    if (ORNAMENT.test(one)) { dropped.push({ why: "an ornament", text: one }); return; }
    if (FOOTNOTE_BLOCK.test(one)) { dropped.push({ why: "a footnote", text: one }); return; }
    /* A transcript's clock ("9:06 P.M. EDT", "END") and an editor's
       closing note ("Note: The President's address was broadcast ..."). */
    if (/^(?:END(?: \d{1,2}:\d{2} [AP]\.M\. E[SD]T)?|\d{1,2}:\d{2} [AP]\.M\. E[SD]T)$/.test(one)) { dropped.push({ why: "a transcript's time", text: one }); return; }
    if (/^Note: /.test(one)) { dropped.push({ why: "an editor's note", text: one }); return; }
    /* A heading an editor set between passages: a short line in capitals
       ("THE RIGHT TO VOTE", the Public Papers' subheads), or one the list
       names for a transcription that set its own in ordinary case. */
    if ((!/[a-z]/.test(one) && /[A-Z]{2}/.test(one) && one.length < 80 && !/[.!?:]$/.test(one)) || (src.headings || []).includes(one)) {
      dropped.push({ why: "a section heading", text: one }); return;
    }
    /* An edition that sets its own notes indented, between passages and
       after the speech (Representative British Orations): an indented
       block of long lines is the editor's; verse quoted in the speech
       is indented too, but in short lines. */
    if (src.indentNotes && b.every((l) => /^\s{2,}\S/.test(l)) && Math.max(...b.map((l) => l.trim().length)) > 58) {
      dropped.push({ why: "an editor's note", text: one }); return;
    }
    if (BRACKET_BLOCK.test(one)) {
      if (NOTE_BLOCK.test(one) || !src.keepBracketBlocks) { dropped.push({ why: "a note", text: one }); return; }
    }
    if (src.until && one.startsWith(src.until)) { begun = "done"; }
    if (begun === "done") { dropped.push({ why: "after the speech", text: one }); return; }
    /* Lines indented as verse, inside a speech: each its own line. */
    const verse = b.length > 1 && b.every((l) => /^\s{2,}\S/.test(l));
    let t = verse ? b.map((l) => l.trim().replace(/\s+/g, " ")).join("\n") : one;
    t = t.replace(LABEL, (m) => { dropped.push({ why: "a speaker label", text: m.trim() }); return ""; });
    // In the order they stand, so what is left out is listed in order.
    {
      const hits = [...[...t.matchAll(STAGE)].map((m) => [m.index, m[0], "a stage note"]), ...[...t.matchAll(NOTE_MARK)].map((m) => [m.index, m[0], "a note mark"])]
        .sort((x, y) => x[0] - y[0]);
      let at = 0, kept = "";
      for (const [i, m, why] of hits) {
        if (i < at) continue;
        kept += t.slice(at, i);
        at = i + m.length;
        dropped.push({ why, text: m.trim() });
      }
      t = kept + t.slice(at);
    }
    if (src.keepBracketBlocks && BRACKET_BLOCK.test(t)) t = t.replace(/^\[/, "").replace(/\]\.?$/, (m) => (m.endsWith(".") ? "." : ""));
    t = t.replace(/_/g, "");
    // A salutation in capitals.
    if (!/[a-z]/.test(t) && /:$/.test(t)) t = titleCase(t);
    t = t.replace(/[ \t]+/g, " ").replace(/ +\n/g, "\n").replace(/\n +/g, "\n").trim();
    if (!t) return;
    if (!paragraphs.length) t = openingCaps(t);
    t = typesetProse(seTypeable(t, { hyphenDashes: false }));
    paragraphs.push(t);
  });
  return { paragraphs, dropped };
}

/* A long speech in parts of about PART_WORDS words, at paragraph ends,
   as near even as the paragraphs allow. */
export const ONE_PART_MAX = 2500;
export const PART_WORDS = 2000;
export function parts(paragraphs) {
  const counts = paragraphs.map(countWords);
  const total = counts.reduce((a, b) => a + b, 0);
  if (total <= ONE_PART_MAX) return [paragraphs];
  const n = Math.ceil(total / PART_WORDS);
  const out = [];
  let cur = [], acc = 0, k = 1;
  paragraphs.forEach((p, i) => {
    const target = (total * k) / n;
    // Close the part before this paragraph when that lands nearer the target.
    if (cur.length && k < n && Math.abs(acc - target) <= Math.abs(acc + counts[i] - target)) {
      out.push(cur); cur = []; k++;
    }
    cur.push(p);
    acc += counts[i];
  });
  if (cur.length) out.push(cur);
  return out;
}

export const ERAS = [
  [-Infinity, 500, "ancient", "The ancient world"],
  [500, 1600, "medieval", "500 to 1599"],
  [1600, 1800, "early-modern", "1600 to 1799"],
  [1800, 1900, "1800s", "The 1800s"],
  [1900, 1946, "1900-1945", "1900 to 1945"],
  [1946, Infinity, "since-1946", "Since 1946"],
];
export const eraOf = (year) => ERAS.find(([a, b]) => year >= a && year < b);
export const yearText = (y) => (y < 0 ? `${-y} BC` : String(y));

export function speechJson(s, sourceText) {
  const { paragraphs } = speechText(sourceText, s);
  if (!paragraphs.length) throw new Error("no text");
  const chapters = parts(paragraphs).map((ps, i, all) => ({
    title: all.length > 1 ? `Part ${i + 1}` : "",
    paragraphs: ps.map((text, j) => ({ id: `p${j}`, text })),
  }));
  const all = chapters.flatMap((c) => c.paragraphs.map((p) => p.text));
  const out = {
    slug: s.slug,
    kind: "speech",
    title: s.title,
    author: s.speaker,
    year: yearText(s.year),
    yearNum: s.year,
    dateText: s.dateText || yearText(s.year),
    place: s.place || "",
    occasion: s.occasion || "",
    speechKind: s.kind,
    country: s.country,
    era: eraOf(s.year)[2],
    rights: s.rights,
    rightsReason: s.rightsReason,
  };
  if (s.translator) out.translator = s.translator;
  if (s.extract) out.extract = true;
  Object.assign(out, credit(s), {
    home: `/speeches/${s.slug}/`,
    wordCount: all.reduce((n, t) => n + countWords(t), 0),
    chapterCount: chapters.length,
    paragraphCount: all.length,
    charCount: all.reduce((n, t) => n + t.length, 0),
    chapters,
  });
  return out;
}

/* Every word of the source is in the speech, in order, or in what the
   rule above left out: nothing else is lost or added. Returns the first
   place they part, or null. */
export function wordCheck(sourceText, s) {
  const { paragraphs, dropped } = speechText(sourceText, s);
  const src = words(String(sourceText).replace(/_/g, ""));
  const kept = paragraphs.flatMap(words);
  const gone = dropped.flatMap((d) => words(d.text));
  /* The typed words are the source's in its order, and so are the
     left-out words; together they are the source's words, each once. */
  const within = (sub) => { let k = 0; for (const w of src) if (k < sub.length && sub[k] === w) k++; return k; };
  const a = within(kept);
  if (a !== kept.length) return `the typed text parts from the source at "${kept.slice(a, a + 8).join(" ")}"`;
  const b = within(gone);
  if (b !== gone.length) return `what was left out parts from the source at "${gone.slice(b, b + 8).join(" ")}"`;
  const tally = new Map();
  for (const w of src) tally.set(w, (tally.get(w) || 0) + 1);
  for (const w of [...kept, ...gone]) tally.set(w, (tally.get(w) || 0) - 1);
  const off = [...tally].filter(([, n]) => n !== 0).map(([w, n]) => `${w} ${n > 0 ? "missing" : "extra"} ${Math.abs(n)}`);
  if (off.length) return `words neither typed nor left out by the rule: ${off.slice(0, 6).join(", ")}`;
  return null;
}

export const sourceFile = (s) => path.join(TEXTS, `${s.slug}.txt`);
export const jsonFile = (s) => path.join(OUT, `${s.slug}.json`);
export const slugTaken = (slug) => fs.existsSync(path.join(BOOKS, `${slug}.json`)) || fs.existsSync(path.join(STORIES, `${slug}.json`));

/* -- main ----------------------------------------------------------- */

if (import.meta.url === `file://${path.resolve(process.argv[1] || "")}`) {
  const args = process.argv.slice(2);
  const only = new Set(args.filter((a) => !a.startsWith("--")));
  const pick = () => readManifest().filter((s) => !only.size || only.has(s.slug));
  let failed = 0;

  if (args.includes("--fetch")) {
    fs.mkdirSync(TEXTS, { recursive: true });
    for (const s of pick()) {
      if (s.source.kind !== "pg") continue;
      try { fs.writeFileSync(sourceFile(s), pgExcerpt(await getPg(s.source.ebook), s.source)); }
      catch (e) { console.error(`${s.slug}: ${e.message}`); failed++; }
    }
  }

  const speeches = pick();
  const check = args.includes("--check");
  if (!check) fs.mkdirSync(OUT, { recursive: true });
  let words = 0;
  for (const s of speeches) {
    const file = sourceFile(s);
    if (!fs.existsSync(file)) { console.error(`${s.slug}: ${file} is missing; run with --fetch`); failed++; continue; }
    let json;
    try { json = speechJson(s, fs.readFileSync(file, "utf8")); }
    catch (e) { console.error(`${s.slug}: ${e.message}`); failed++; continue; }
    words += json.wordCount;
    const body = JSON.stringify(json, null, 1) + "\n";
    if (check) {
      const have = fs.existsSync(jsonFile(s)) ? fs.readFileSync(jsonFile(s), "utf8") : "";
      if (have !== body) { console.error(`${s.slug}: ${jsonFile(s)} is not what ${file} gives`); failed++; }
    } else {
      fs.writeFileSync(jsonFile(s), body);
    }
  }
  if (!check && !only.size) {
    const keep = new Set(speeches.map((s) => `${s.slug}.json`));
    for (const f of fs.readdirSync(OUT)) if (f.endsWith(".json") && !keep.has(f)) fs.rmSync(path.join(OUT, f));
  }
  console.log(`${speeches.length} speeches, ${words} words${failed ? `; ${failed} problem(s)` : ""}`);
  if (failed) process.exit(1);
}
