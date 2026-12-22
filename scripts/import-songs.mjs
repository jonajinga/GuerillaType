#!/usr/bin/env node
/* The songs at /songs/ (notes/songs.md; the owner's decisions of 8
   November 2026).

   scripts/lib/songs.json lists every song: its title, its writers (or
   "Traditional"), the year it was first published (for a traditional
   song, the year of the collection it is typed from), its kind and
   country, why it may be published, and its source: a Project Gutenberg
   ebook of a printing dated PD_LAST_YEAR or earlier, the song's first line
   (`start`, at `line`, counted from the line after the ebook's START
   banner) and its last (`last`, at `lastLine`).

   Three steps, so the build and the gate never need the network:

     node scripts/import-songs.mjs --fetch [id ...]
       Gets each ebook once into .cache/songs/ (git ignores it), a few
       seconds apart, and saves the song's lines, exactly as the ebook
       has them, to src/content/songs/<id>.txt.

     node scripts/import-songs.mjs
       Turns the saved lines into the songs' files, src/data/songs/<n>.json:
       the songs in a few files rather than one each (a song is a few
       hundred words, and every file the site ships counts against its
       file limit). A song goes in file songShard(id); the reader and
       the practice page work out the same number from the id.

     node scripts/import-songs.mjs --check
       Writes nothing; fails when a file is not what its sources give.
       scripts/check-songs.mjs runs this and more.

   What is typed is the song's words as the edition prints them, verse
   by verse. What the edition adds is left out, and only that (the rule,
   recorded in notes/songs.md):
     - verse numbers, and the labels "Chorus", "Refrain" and "Burden";
     - directions to the singer: "(Repeat.)", "(Bis.)", "[Chorus]";
     - footnote marks ("[12]", "[A]"), pictures, and the printer's marks
       for italic and bold;
     - the brackets an editor sets around a word he supplied: the word
       is typed, the brackets are not;
     - the editor's "[line missing]" where the printing has no line: the
       verse is typed without it.
   A note on a song that the book sets after it, a compiler's or an
   editor's (a Child ballad's variant readings, a bush song's gloss), is
   not the song: the song's excerpt in scripts/lib/songs.json ends at
   the song's last line, so no note is ever typed as a verse.
   A chorus is typed where the edition prints its words: once, if the
   edition prints it once. Dashes and quotation marks are set as
   literature is set (util/typeset.js) and typed with the plain keys
   (engine/plain-keys.js). No word filter: these are public-domain texts
   (CLAUDE.md). A song over 3,000 words is typed in parts of about 1,500
   words, at verse ends.

   The downloads are data: this script reads them and runs nothing from
   them. */

import fs from "node:fs";
import path from "node:path";
import { smartQuotes, realDashes, ellipses, typedOk } from "./lib/typeset.mjs";

const MANIFEST = "scripts/lib/songs.json";
export const TEXTS = "src/content/songs";
export const OUT = "src/data/songs";
const PG_CACHE = ".cache/songs";
const PAUSE_MS = 4000;
const UA = "GuerillaType song importer (https://guerillatype.com/contact/)";
/* How many files the songs are kept in. The pages compute the file from
   the id (songShard below; src/assets/js/songs/data.js has the same
   function), so changing this moves every song: change both. */
export const SHARDS = 16;
export const PART_OVER = 3000;
export const PART_WORDS = 1500;

export const readManifest = () => JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* The file a song is kept in, from its id: the same on every page. */
export function songShard(id) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % SHARDS;
}

export const pgUrl = (n) => `https://www.gutenberg.org/ebooks/${n}`;
export const sourceFile = (s) => path.join(TEXTS, `${s.id}.txt`);

/* -- fetching ------------------------------------------------------- */

export async function getPg(n, { fetchIt = true } = {}) {
  const file = path.join(PG_CACHE, `pg${n}.txt`);
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return fs.readFileSync(file, "utf8");
  if (!fetchIt) return null;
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

/* An ebook's lines after its START banner, line 0 being the rest of the
   banner's own line. */
export function pgLines(raw) {
  let s = String(raw).replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const a = s.search(BODY_START);
  if (a >= 0) s = s.slice(a).replace(BODY_START, "");
  const b = s.search(BODY_END);
  if (b >= 0) s = s.slice(0, b);
  return s.split("\n");
}

/* The song's lines in its ebook, `line` to `lastLine`, both checked
   against the text the list gives for them, so a changed ebook stops the
   import rather than cutting a song in the wrong place. */
export function pgExcerpt(raw, src) {
  const lines = pgLines(raw);
  const at = src.line, last = src.lastLine;
  if (!(at >= 0) || (lines[at] || "").trim() !== src.start) throw new Error(`ebook ${src.ebook}: line ${at} is not "${src.start}"`);
  if (!(last >= at) || (lines[last] || "").trim() !== src.last) throw new Error(`ebook ${src.ebook}: line ${last} is not "${src.last}"`);
  return lines.slice(at, last + 1).join("\n") + "\n";
}

/* -- the typing text ------------------------------------------------ */

const LABEL = /^(?:chorus|refrain|burden|full chorus|grand chorus)$/i;
const LABEL_LEAD = /^((?:chorus|refrain|burden)(?: \d)?\s*(?:[.:]\s*[—–-]*|[—–]+|\s+-+)\s*)(?=\S)/i;
const DIRECTION = /^[([](?:repeat|bis|chorus|refrain|spoken|twice|all|tutti|introduction|solo|da capo|d\.\s*c\.|repeat chorus|chorus repeated)[^)\]]*[)\]]\.?$/i;
const DIRECTION_TAIL = /\s*[([](?:repeat(?: (?:last|the|two|first)[^)\]]*)?|bis|twice|repeat chorus|chorus)\.?[)\]]\.?$/i;
const NOTE_MARK = /\[(?:\d{1,4}|[A-Z])\]/g;
const TUNE = /^\(?(?:to the tune of|tune[,:]|the tune is|air[,:—])[^\n]*$/i;
const GAP = /^[\s.*·]+$/;
/* The editor's own words for a line the printing could not give:
   "[line missing]", set where the line would be. */
const MISSING = /^\[(?:a )?(?:line|verse|stanza)s? (?:is |are )?(?:missing|wanting|lost|illegible)\.?\]$/i;

const tidy = (t) => t.replace(/\s+/g, " ").trim();
/* The printer's marks Project Gutenberg keeps for italic, bold and small
   capitals, never a song's own characters. */
const unmark = (t) => t.replace(/[_#~=]/g, "").replace(/\$(?=\S)|(?<=\S)\$/g, "");

/* One source line: what is typed of it, and what is left out and why.
   `newVerse` is set when the line begins a verse by its number. */
const PICTURE = /^\s*\[(?:music(?: illustration)?|illustration)\b[^\]]*(\]?)\s*$/i;
const PICTURE_OPEN = /^\s*\[(?:music illustration|illustration):\s*(?=\S)/i;
const MUSIC_NOTE = /\[\d+\/\d+(?:\s+\d+\/\d+)*\]/g;
const PAGE_NO = /\s*\{\d{1,4}[a-z]?\}/g;
const VERSE_NO = /^\s*(\d{1,3})\.\s+(?=\S)/;
const SHORTHAND = /,?\s*(?:&c\.?|etc\.)(?:,?\s*(?:&c\.?|etc\.))*[,;:]?(?=["”’']?\s*$)/i;
function readLine(raw, state = {}) {
  const dropped = [];
  let t = unmark(raw);
  /* A footnote, which may run over several lines to its closing bracket. */
  if (state.inNote || /^\s*\[Footnote\b/i.test(t)) {
    state.inNote = !/\]\s*$/.test(t);
    return { blank: true, text: "", dropped: [{ why: "a footnote", text: tidy(t) }] };
  }
  if (t.trim() === "") return { blank: true, text: "", dropped };
  /* A picture's caption, or the bracket around the verse a transcriber
     copied from under the music: the bracket goes, the words stay. */
  const pic = PICTURE.exec(t);
  if (pic) { if (!pic[1]) state.inPicture = true; return { blank: true, text: "", dropped: [{ why: "a picture", text: tidy(t) }] }; }
  const open = PICTURE_OPEN.exec(t);
  if (open) { dropped.push({ why: "a picture", text: tidy(open[0]) }); t = t.slice(open[0].length); state.inPicture = true; }
  if (state.inPicture && /\]\s*$/.test(t)) { t = t.replace(/\]\s*$/, ""); state.inPicture = false; dropped.push({ why: "a picture", text: "]" }); }
  if (/^\s*\d{1,3}\.?\s*$/.test(t) || /^\s*[IVXL]{1,6}\.\s*$/.test(t)) return { blank: true, text: "", dropped: [{ why: "a verse number", text: t.trim() }] };
  if (GAP.test(t)) return { blank: true, text: "", dropped: [{ why: "a gap mark", text: t.trim() }] };
  /* The verse goes on without the line: its other lines are the song's. */
  if (MISSING.test(tidy(t))) return { blank: false, text: "", dropped: [{ why: "a gap mark", text: tidy(t) }] };
  const bare = tidy(t).replace(/[.:—–-]+$/, "").trim();
  if (LABEL.test(bare)) return { blank: false, text: "", dropped: [{ why: "a label", text: tidy(t) }] };
  if (DIRECTION.test(tidy(t))) return { blank: false, text: "", dropped: [{ why: "a direction", text: tidy(t) }] };
  if (TUNE.test(tidy(t))) return { blank: false, text: "", dropped: [{ why: "the tune named", text: tidy(t) }] };
  t = t.replace(NOTE_MARK, (m) => { dropped.push({ why: "a note mark", text: m }); return ""; });
  t = t.replace(MUSIC_NOTE, (m) => { dropped.push({ why: "music", text: m }); return ""; });
  t = t.replace(PAGE_NO, (m) => { dropped.push({ why: "a page number", text: m.trim() }); return ""; });
  let s = tidy(t);
  let newVerse = false;
  const num = VERSE_NO.exec(s);
  if (num) { dropped.push({ why: "a verse number", text: num[1] + "." }); s = s.slice(num[0].length); newVerse = true; }
  const lead = LABEL_LEAD.exec(s);
  if (lead) { dropped.push({ why: "a label", text: lead[1].trim() }); s = s.slice(lead[0].length); }
  const ltail = /\s*[—–-]+\s*(?:chorus|refrain)\.?$/i.exec(s);
  if (ltail && ltail.index > 0) { dropped.push({ why: "a label", text: ltail[0].trim() }); s = s.slice(0, ltail.index); }
  const tail = DIRECTION_TAIL.exec(s);
  if (tail && tail.index > 0) { dropped.push({ why: "a direction", text: tail[0].trim() }); s = s.slice(0, tail.index); }
  /* "&c." or "etc." at a line's end (before a closing quotation mark,
     which stays): the edition's shorthand for the rest of a refrain it
     printed in full before. */
  const short = SHORTHAND.exec(s);
  if (short && short.index > 0) { dropped.push({ why: "a refrain's shorthand", text: short[0].trim() }); s = s.slice(0, short.index) + s.slice(short.index + short[0].length).trim(); }
  /* An editor's brackets around a word he supplied: the word is typed. */
  if (/\[[^\]]*\]/.test(s)) { dropped.push({ why: "editor's brackets", text: "[]" }); s = s.replace(/\[([^\]]*)\]/g, "$1"); }
  return { blank: false, text: tidy(s), dropped, newVerse };
}

/* A song's source lines to its verses (each verse its lines joined by
   "\n"), with everything left out listed in order. */
export function songText(src) {
  const lines = String(src).replace(/\r\n?/g, "\n").replace(/\n+$/, "").split("\n");
  const verses = [];
  const dropped = [];
  const state = {};
  let cur = [];
  const flush = () => { if (cur.length) verses.push(cur); cur = []; };
  let prevIndent = 0, prevLen = 0;
  for (const raw of lines) {
    const r = readLine(raw, state);
    for (const d of r.dropped) dropped.push(d);
    if (r.blank) { flush(); prevLen = 0; continue; }
    if (r.newVerse) flush();
    if (!r.text) continue;
    /* A line too long for the page, its end set on the next line and
       indented: one line, as it is sung. */
    const indent = raw.match(/^\s*/)[0].length;
    if (cur.length && prevLen >= 52 && indent >= prevIndent + 4 && (/^[a-z]/.test(r.text) || r.text.length <= 20)) {
      cur[cur.length - 1] += " " + r.text;
      prevLen = cur[cur.length - 1].length;
      continue;
    }
    cur.push(r.text);
    prevIndent = indent;
    prevLen = r.text.length;
  }
  flush();
  /* A first word the printer set in capitals ("I SHIPPED, d’ye see") is
     typed in ordinary case. */
  if (verses.length) {
    const first = verses[0][0];
    const m = /^((?:[A-Z][A-Z’']+|[AIO])(?:\s+[A-Z][A-Z’']+)*)(?=[\s,.;:!?—]+(?:I\s+)?[A-Za-z’']*[a-z])/.exec(first);
    if (m && /[A-Z]{2}/.test(m[1])) {
      /* The first word in ordinary case; after a lone "I", "A" or "O" the
         second word was set in capitals with it and is lower case, and any
         other word in the run is a name ("LORD BATEMAN"). */
      const ws = m[1].split(/\s+/);
      const lone = ws[0].length === 1;
      const fixed = ws.map((w, i) => (i === 0 ? (lone ? w : w[0] + w.slice(1).toLowerCase()) : lone && i === 1 ? w.toLowerCase() : w[0] + w.slice(1).toLowerCase())).join(" ");
      verses[0][0] = fixed + first.slice(m[1].length);
    }
  }
  /* Set as literature is set, a verse at a time so a quotation that runs
     over a line end is read as one. */
  const set = verses.map((v) => smartQuotes(realDashes(ellipses(v.join("\n")))));
  return { verses: set, dropped };
}

/* Every word of the source is typed, in order, or is something the rule
   leaves out: the words of the source equal the words of the verses and
   of what was dropped, as multisets, and the verses' words are the
   source's in order. Returns "" or what is wrong. */
const WORD = /[\p{L}\p{N}]+/gu;
const words = (s) => (String(s).normalize("NFC").match(WORD) || []).map((w) => w.toLowerCase());
export function wordCheck(src) {
  const { verses, dropped } = songText(src);
  /* A note mark is not a word; an editor's brackets are not letters, so
     "Buckle[s]feildberry" is one word in the source as it is typed. */
  const have = words(unmark(src).replace(NOTE_MARK, " ").replace(MUSIC_NOTE, " ").replace(PAGE_NO, " ").replace(/[[\]]/g, ""));
  const typed = words(verses.join(" "));
  const left = words(dropped.filter((d) => d.why !== "a note mark" && d.why !== "music" && d.why !== "a page number").map((d) => d.text).join(" "));
  const count = (a) => a.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());
  const H = count(have), T = count([...typed, ...left]);
  for (const [w, n] of H) if ((T.get(w) || 0) !== n) return `"${w}" is in the source ${n} times and typed or left out ${T.get(w) || 0} times`;
  for (const [w, n] of T) if (!H.has(w)) return `"${w}" is typed ${n} times but is not in the source`;
  // In order: the typed words are a subsequence of the source's.
  let i = 0;
  for (const w of typed) {
    while (i < have.length && have[i] !== w) i++;
    if (i >= have.length) return `the words are not in the source's order near "${w}"`;
    i++;
  }
  return "";
}

/* -- a song as the site keeps it ------------------------------------ */

export const wordCount = (verses) => verses.reduce((n, v) => n + (v.match(/\S+/g) || []).length, 0);

/* The verses as the pages type them: one chapter, or parts of about
   PART_WORDS words when the song is over PART_OVER. */
export function songChapters(verses) {
  const total = wordCount(verses);
  const para = (t, i) => ({ id: `p${i}`, text: t });
  if (total <= PART_OVER) return [{ title: "", paragraphs: verses.map(para) }];
  const parts = [];
  let cur = [], n = 0;
  const want = Math.ceil(total / PART_WORDS);
  const size = total / want;
  for (const v of verses) {
    cur.push(v);
    n += wordCount([v]);
    if (n >= size && parts.length < want - 1) { parts.push(cur); cur = []; n = 0; }
  }
  if (cur.length) parts.push(cur);
  return parts.map((p, k) => ({ title: `Part ${k + 1}`, paragraphs: p.map(para) }));
}

export const ERAS = [
  ["before-1700", "Before 1700", -Infinity, 1699],
  ["1700s", "1700 to 1799", 1700, 1799],
  ["1800-1849", "1800 to 1849", 1800, 1849],
  ["1850-1899", "1850 to 1899", 1850, 1899],
  ["1900-1930", "1900 to 1930", 1900, 1930],
];
export const eraOf = (y) => (ERAS.find((e) => y >= e[2] && y <= e[3]) || ERAS[ERAS.length - 1])[0];

/* What the pages read of one song: its facts, its source and its verses. */
export function songRecord(s, src) {
  const { verses } = songText(src);
  const chapters = songChapters(verses);
  return {
    id: s.id,
    title: s.title,
    writer: s.writer,
    year: s.year,
    ...(s.yearIs ? { yearIs: s.yearIs } : {}),
    kind: s.kind,
    country: s.country,
    source: s.source.book,
    printed: s.source.printed,
    rights: s.rights,
    sourceRef: `Project Gutenberg ebook ${s.source.ebook}, line ${s.source.line}`,
    sourceUrl: pgUrl(s.source.ebook),
    words: wordCount(verses),
    chapters,
  };
}

/* The songs' files: { "<n>": { "<id>": record } }. */
export function buildShards(M, readSrc) {
  const shards = Array.from({ length: SHARDS }, () => ({}));
  for (const s of M) shards[songShard(s.id)][s.id] = songRecord(s, readSrc(s));
  return shards;
}

const shardText = (o) => JSON.stringify(o) + "\n";

async function main() {
  const args = process.argv.slice(2);
  const M = readManifest();
  if (args[0] === "--fetch") {
    const only = new Set(args.slice(1));
    fs.mkdirSync(TEXTS, { recursive: true });
    for (const s of M) {
      if (only.size && !only.has(s.id)) continue;
      const raw = await getPg(s.source.ebook);
      fs.writeFileSync(sourceFile(s), pgExcerpt(raw, s.source));
    }
    console.log(`Saved the sources of ${only.size || M.length} songs in ${TEXTS}/.`);
    return;
  }
  const read = (s) => fs.readFileSync(sourceFile(s), "utf8");
  const shards = buildShards(M, read);
  if (args[0] === "--check") {
    const bad = [];
    shards.forEach((o, n) => {
      const f = path.join(OUT, `${n}.json`);
      if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== shardText(o)) bad.push(f);
    });
    if (bad.length) { console.error(`Not what the sources give: ${bad.join(", ")}. Run node scripts/import-songs.mjs.`); process.exit(1); }
    console.log(`The ${SHARDS} song files are what the sources give.`);
    return;
  }
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) if (/^\d+\.json$/.test(f) && Number(f.slice(0, -5)) >= SHARDS) fs.rmSync(path.join(OUT, f));
  shards.forEach((o, n) => fs.writeFileSync(path.join(OUT, `${n}.json`), shardText(o)));
  const odd = [];
  for (const o of shards) for (const r of Object.values(o)) for (const c of r.chapters) for (const p of c.paragraphs) if (!typedOk(p.text)) odd.push(r.id);
  console.log(`Wrote ${M.length} songs in ${SHARDS} files in ${OUT}/.${odd.length ? ` Not typeable: ${[...new Set(odd)].join(", ")}` : ""}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message || e); process.exit(1); });
