#!/usr/bin/env node
/* Short stories for the pilot of a new library kind (notes/short-stories.md;
   the owner, 7 November 2026: "Look into grabbing short stories and what
   not from here: https://www.libraryofshortstories.com/").

   That site is used as a reading list only. Its texts are not copied:
   it names no edition for them and edits some (it lines out slurs), so
   each story here comes whole from a named public-domain edition, as the
   parables do (scripts/lib/aesop-editions.mjs), and says which.

   Two steps, so the build and the check never need the network:

     node scripts/import-short-stories.mjs --fetch
       For each story, reads its Project Gutenberg ebook (downloaded once
       into .cache/short-stories/, a few seconds apart, and only read,
       never run) and writes the story as that ebook prints it, line for
       line, to src/content/stories/<slug>.txt.

     node scripts/import-short-stories.mjs
       Reads src/content/stories/<slug>.txt and writes the typing text to
       src/data/stories/<slug>.json, in the book format (scripts/lib/
       book-parts.mjs), so the book reader and the practice page's book
       mode type it a page at a time and keep the reader's place.

     node scripts/import-short-stories.mjs --check
       Writes nothing; fails if any JSON differs from what its text gives,
       holds a character a plain keyboard cannot type, or uses a slug a
       library book already has.

   How a text is written down: by print conventions only, as the
   parables are. The transcriber's _italics_ marks are dropped; curly
   quotes are straight; an em dash is two hyphens and an en dash one; an
   ellipsis character is three periods; a letter with an accent is the
   letter alone ("beret", "cafe"), as the library's books have it, and
   the ligatures ae and oe are two letters. The word a printer set in
   capitals to open a story or a section ("IT was said") is in ordinary
   case ("It was said"). Lines are joined within a paragraph; paragraphs
   are kept as the edition breaks them, never split or merged. A story
   in numbered sections has one chapter per section, titled with its
   numeral. Nothing else changes: the spelling and the punctuation are
   the edition's.

   Re-runnable: a second run changes nothing. */

import fs from "node:fs";
import path from "node:path";

const CACHE = ".cache/short-stories";
const TEXTS = "src/content/stories";
const OUT = "src/data/stories";
const BOOKS = "src/data/books";
const EBOOK_URL = (n) => `https://www.gutenberg.org/cache/epub/${n}/pg${n}.txt`;

/* Every story: the edition it is typed from and where in its ebook it
   starts and ends. `start` is the story's heading line as the ebook sets
   it; `end` is the first line after the story (the next story's
   heading), so the story is every line between them. `firstPublished`
   is where the story first appeared, as the Library of Short Stories'
   record gives it (and links a scan of, for most); `year` is that
   year, the one the page shows. `edition` names the printed book the ebook was made from,
   and `editionTitle` is the edition's title for a story the site knows
   by another ("The Diamond Necklace" for "The Necklace").
   The `source` line follows the parables: the book's title, then who
   made the English and when, and that it is public domain. */
export const STORIES = [
  {
    slug: "the-gift-of-the-magi",
    title: "The Gift of the Magi",
    author: "O. Henry",
    year: 1905,
    firstPublished: "St. Louis Post-Dispatch, 10 December 1905",
    ebook: 2776,
    edition: "The Four Million (New York: McClure, Phillips & Co., 1906)",
    source: "The Four Million (O. Henry, 1906; public domain)",
    start: "THE GIFT OF THE MAGI",
    end: "A COSMOPOLITE IN A CAF\u00C9",
  },
  {
    slug: "the-tell-tale-heart",
    title: "The Tell-Tale Heart",
    author: "Edgar Allan Poe",
    year: 1843,
    firstPublished: "The Pioneer, January 1843",
    ebook: 2148,
    edition: "The Works of Edgar Allan Poe, The Raven Edition, Volume 2 (New York: P. F. Collier & Son, 1903)",
    source: "The Works of Edgar Allan Poe, Volume 2 (the Raven Edition, 1903; public domain)",
    start: "THE TELL-TALE HEART.",
    end: "BERENICE",
  },
  {
    slug: "desirees-baby",
    title: "D\u00e9sir\u00e9e's Baby",
    author: "Kate Chopin",
    year: 1893,
    firstPublished: "Vogue, 14 January 1893",
    ebook: 46650,
    edition: "Bayou Folk (Boston and New York: Houghton, Mifflin and Company, 1894)",
    source: "Bayou Folk (Kate Chopin, 1894; public domain)",
    start: "D\u00c9SIR\u00c9E'S BABY.",
    end: "A TURKEY HUNT",
  },
  {
    slug: "the-necklace",
    title: "The Necklace",
    editionTitle: "The Diamond Necklace",
    author: "Guy de Maupassant",
    year: 1884,
    firstPublished: "Le Gaulois, 1884",
    ebook: 3090,
    edition: "The Complete Short Stories of Guy de Maupassant, translated by Albert M. C. McMaster, A. E. Henderson, Mme. Quesada and others (New York: P. F. Collier & Son, 1903)",
    source: "The Complete Short Stories of Guy de Maupassant (translated by Albert M. C. McMaster, A. E. Henderson, Mme. Quesada and others, 1903; public domain)",
    start: "THE DIAMOND NECKLACE",
    end: "THE MARQUIS DE FUMEROL",
  },
  {
    slug: "the-lady-with-the-dog",
    title: "The Lady with the Dog",
    author: "Anton Chekhov",
    year: 1899,
    firstPublished: "Russkaya Mysl (Russian Thought), 1899",
    ebook: 13415,
    edition: "The Lady with the Dog and Other Stories (The Tales of Chekhov, Volume 3), translated by Constance Garnett, 1917",
    source: "The Lady with the Dog and Other Stories (translated by Constance Garnett, 1917; public domain)",
    start: "THE LADY WITH THE DOG",
    end: "A DOCTOR'S VISIT",
  },
];

/* -- reading an ebook ----------------------------------------------- */

const BODY_START = /\*\*\* ?START OF (?:THIS |THE )?PROJECT GUTENBERG[^*]{0,300}\*\*\*/i;
const BODY_END = /\*\*\* ?END OF (?:THIS |THE )?PROJECT GUTENBERG[^*]{0,300}\*\*\*/i;

/* The ebook's own text between its banners, lines without their ends. */
function bodyLines(raw) {
  let s = String(raw).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const a = s.search(BODY_START);
  if (a < 0) throw new Error("no START banner");
  s = s.slice(a).replace(BODY_START, "");
  const b = s.search(BODY_END);
  if (b >= 0) s = s.slice(0, b);
  return s.split("\n");
}

/* The story's lines: after the LAST line that is its heading (an
   ebook's contents list names it first), up to its end line. Throws
   rather than guess when either line is missing. */
function excerpt(raw, story) {
  const lines = bodyLines(raw);
  const same = (l, h) => l.trim() === h;
  let at = -1;
  for (let i = 0; i < lines.length; i++) {
    if (!same(lines[i], story.start)) continue;
    // The heading that opens the story, not its line in the contents:
    // text follows it within a few lines, not another heading.
    const next = lines.slice(i + 1).find((l) => l.trim() !== "");
    if (next && next.trim().length > 60) { at = i; break; }
    if (next && /^[IVX]+\.?$/.test(next.trim())) { at = i; break; }
  }
  if (at < 0) throw new Error(`${story.slug}: heading "${story.start}" not found before its text in ebook ${story.ebook}`);
  let end = -1;
  for (let i = at + 1; i < lines.length; i++) if (same(lines[i], story.end)) { end = i; break; }
  if (end < 0) throw new Error(`${story.slug}: end line "${story.end}" not found after the story in ebook ${story.ebook}`);
  const out = lines.slice(at, end);
  while (out.length && out[out.length - 1].trim() === "") out.pop();
  return out.join("\n") + "\n";
}

async function fetchEbook(n) {
  const file = path.join(CACHE, `pg${n}.txt`);
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return fs.readFileSync(file, "utf8");
  fs.mkdirSync(CACHE, { recursive: true });
  const res = await fetch(EBOOK_URL(n), { headers: { "User-Agent": "GuerillaType-import/1.0" } });
  if (!res.ok) throw new Error(`ebook ${n}: HTTP ${res.status}`);
  const text = await res.text();
  fs.writeFileSync(file, text);
  await new Promise((r) => setTimeout(r, 3000)); // a few seconds between downloads
  return text;
}

/* -- the typing text ------------------------------------------------ */

/* One paragraph of the edition as the typing surface takes it. */
export function typeable(s) {
  return String(s)
    .replace(/_/g, "")
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, "\"")
    .replace(/\u2014/g, "--").replace(/\u2013/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00C6/g, "Ae").replace(/\u00E6/g, "ae")
    .replace(/\u0152/g, "Oe").replace(/\u0153/g, "oe")
    .normalize("NFD").replace(/[\u0300-\u036F]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* "IT was said" -> "It was said": the opening word a printer set in
   capitals, when a lower-case word follows it. "I" and "A" stay. */
function openingCase(p) {
  return p.replace(/^(["']?)([A-Z]{2,})(?=[ ,;:.!?'-]+[a-z])/, (m, q, w) => q + w.charAt(0) + w.slice(1).toLowerCase());
}

/* The excerpt (heading line first) -> chapters of paragraphs. A line
   that is only a Roman numeral opens a section; the text before the
   first numeral, if any, is a chapter with no title. */
export function storyChapters(text) {
  const lines = String(text).replace(/\r\n?/g, "\n").split("\n").slice(1);
  const blocks = [];
  let cur = [];
  for (const l of lines) {
    if (l.trim() === "") { if (cur.length) blocks.push(cur); cur = []; }
    else cur.push(l.trim());
  }
  if (cur.length) blocks.push(cur);

  const chapters = [];
  let ch = null;
  let opening = true;
  for (const b of blocks) {
    const one = b.join(" ");
    if (b.length === 1 && /^[IVX]+\.?$/.test(one)) {
      ch = { title: one.replace(/\.$/, ""), paragraphs: [] };
      chapters.push(ch);
      opening = true;
      continue;
    }
    if (/^\[Illustration/i.test(one)) continue;
    if (!ch) { ch = { title: "", paragraphs: [] }; chapters.push(ch); }
    let t = typeable(one);
    if (opening) { t = openingCase(t); opening = false; }
    ch.paragraphs.push({ id: `p${ch.paragraphs.length}`, text: t });
  }
  return chapters.filter((c) => c.paragraphs.length);
}

const words = (s) => (String(s).match(/[A-Za-z0-9]+(?:['-][A-Za-z0-9]+)*/g) || []).length;

function build(story, text) {
  const chapters = storyChapters(text);
  const all = chapters.flatMap((c) => c.paragraphs.map((p) => p.text));
  return {
    slug: story.slug,
    kind: "story",
    title: story.title,
    author: story.author,
    year: String(story.year),
    firstPublished: story.firstPublished,
    source: story.source,
    sourceRef: `Project Gutenberg ebook ${story.ebook}, "${story.editionTitle || story.title}"`,
    edition: story.edition,
    home: `/stories/${story.slug}/`,
    wordCount: all.reduce((n, t) => n + words(t), 0),
    chapterCount: chapters.length,
    paragraphCount: all.length,
    charCount: all.reduce((n, t) => n + t.length, 0),
    chapters,
  };
}

function problems(story, json) {
  const out = [];
  if (fs.existsSync(path.join(BOOKS, `${story.slug}.json`))) out.push(`${story.slug}: a library book already has this slug`);
  for (const c of json.chapters) for (const p of c.paragraphs) {
    const bad = p.text.match(/[^\x20-\x7E]/);
    if (bad) out.push(`${story.slug} ${p.id}: "${bad[0]}" (U+${bad[0].charCodeAt(0).toString(16).toUpperCase()}) is not on a plain keyboard`);
  }
  return out;
}

/* -- main ----------------------------------------------------------- */

const args = new Set(process.argv.slice(2));
const isMain = import.meta.url === `file://${path.resolve(process.argv[1] || "")}`;

if (isMain) {
  if (args.has("--fetch")) {
    fs.mkdirSync(TEXTS, { recursive: true });
    for (const s of STORIES) {
      const raw = await fetchEbook(s.ebook);
      fs.writeFileSync(path.join(TEXTS, `${s.slug}.txt`), excerpt(raw, s));
      console.log(`fetched ${s.slug} from ebook ${s.ebook}`);
    }
  }
  const check = args.has("--check");
  let failed = 0;
  if (!check) fs.mkdirSync(OUT, { recursive: true });
  for (const s of STORIES) {
    const file = path.join(TEXTS, `${s.slug}.txt`);
    if (!fs.existsSync(file)) { console.error(`${s.slug}: ${file} is missing; run with --fetch`); failed++; continue; }
    const json = build(s, fs.readFileSync(file, "utf8"));
    const bad = problems(s, json);
    for (const b of bad) console.error(b);
    failed += bad.length;
    const outFile = path.join(OUT, `${s.slug}.json`);
    const body = JSON.stringify(json, null, 2) + "\n";
    if (check) {
      const have = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : "";
      if (have !== body) { console.error(`${s.slug}: ${outFile} differs from what its text gives`); failed++; }
    } else if (!bad.length) {
      fs.writeFileSync(outFile, body);
    }
    const longest = Math.max(...json.chapters.flatMap((c) => c.paragraphs.map((p) => p.text.length)));
    console.log(`${s.slug}: ${json.wordCount} words, ${json.chapterCount} chapter(s), ${json.paragraphCount} paragraphs, longest ${longest} characters`);
  }
  if (failed) { console.error(`${failed} problem(s)`); process.exit(1); }
}
