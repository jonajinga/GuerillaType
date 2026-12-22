#!/usr/bin/env node
/* The short stories at /stories/ (notes/short-stories.md).

   The owner, 7 November 2026: a Short stories section, every story taken
   whole from a public-domain edition, "Standard Ebooks first where it
   has the story, otherwise the named Project Gutenberg edition". The
   Library of Short Stories (libraryofshortstories.com) was the reading
   list the stories were chosen from; no text was taken from it. The
   Grimm and Andersen tales added on 21 November 2026 were chosen from
   the two editions themselves (Household Tales, Standard Ebooks; the
   Stickney Fairy Tales, Project Gutenberg 32571 and 32572).

   scripts/lib/short-stories.json lists every story: its title and
   author, the year and place it first appeared, and its source:
     "se": a Standard Ebooks repository, the story's file in it and the
           commit it was read at;
     "pg": a Project Gutenberg ebook and the story's first line (its
           heading) and the first line after it.

   Three steps, so the build and the gate never need the network:

     node scripts/import-short-stories.mjs --fetch [slug ...]
       Gets each source once into .cache/ (git ignores it): a shallow,
       sparse clone of the Standard Ebooks repository with only its
       text (one at a time, a few seconds apart; never their website's
       book files), or the Project Gutenberg plain text. Then writes the
       story exactly as the source has it to src/content/stories/:
       <slug>.xhtml, the Standard Ebooks file, or <slug>.txt, the lines
       of the ebook from the story's heading to the line before the next.
       A Standard Ebooks entry gets the commit it was read at.

     node scripts/import-short-stories.mjs
       Turns each saved source into src/data/stories/<slug>.json, in the
       book format (scripts/lib/book-parts.mjs), so the story's page and
       the practice page's book mode type it a page at a time and keep
       the place.

     node scripts/import-short-stories.mjs --check
       Writes nothing; fails when a JSON is not what its source gives.
       scripts/check-short-stories.mjs runs this and more.

   A Standard Ebooks story goes through their importer,
   scripts/import-standard-ebooks.mjs (importBook), one file at a time.
   A Project Gutenberg story goes through the same typeable() and the
   same rules: the transcriber's _italics_ marks dropped, an em dash
   real dashes and curly quotes kept (typed with the plain keys), "...", the word a
   printer set in capitals to open a story or a section in ordinary
   case, a paragraph over 500 characters cut at a sentence end, and a
   line that is only a Roman numeral opening a new section. The words
   and their order are the edition's.

   The clones and downloads are data: this script reads them and runs
   nothing from them. */

import { typesetProse } from "./lib/typeset.mjs";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { importBook, typeable as seTypeable } from "./import-standard-ebooks.mjs";

const MANIFEST = "scripts/lib/short-stories.json";
const TEXTS = "src/content/stories";
const OUT = "src/data/stories";
const BOOKS = "src/data/books";
const SE_CACHE = ".cache/standard-ebooks";
const PG_CACHE = ".cache/short-stories";
const PAUSE_MS = 5000;
const MAX = 500;

export const readManifest = () => JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* -- where a story's text is credited ------------------------------- */

export const seUrl = (repo) => `https://standardebooks.org/ebooks/${repo.replace(/_/g, "/")}`;
export const pgUrl = (n) => `https://www.gutenberg.org/ebooks/${n}`;

/* The line under the title on the story's page, and the reference that
   finds the text in its source. */
function credit(s) {
  if (s.se) {
    const tr = s.se.translators || [];
    const by = tr[0] === "various translators" ? ", various translators" : tr.length ? `, translated by ${listOf(tr)}` : "";
    return {
      source: `${s.se.title}${by} (Standard Ebooks)`,
      sourceRef: `Standard Ebooks, ${s.se.repo}, text/${s.se.file}${s.se.commit ? `, commit ${s.se.commit.slice(0, 12)}` : ""}`,
      sourceUrl: seUrl(s.se.repo),
      sourceName: "Standard Ebooks",
    };
  }
  const by = !s.pg.translator ? "" : /^an unnamed/.test(s.pg.translator) ? `, ${s.pg.translator}` : `, translated by ${s.pg.translator}`;
  return {
    source: `${s.pg.book}${by} (Project Gutenberg ebook ${s.pg.ebook})`,
    sourceRef: `Project Gutenberg ebook ${s.pg.ebook}, "${s.pg.start}"`,
    sourceUrl: pgUrl(s.pg.ebook),
    sourceName: "Project Gutenberg",
  };
}
function listOf(names) {
  if (names.length <= 2) return names.join(" and ");
  return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

/* -- fetching ------------------------------------------------------- */

function cloneSe(repo) {
  const dir = path.join(SE_CACHE, repo);
  if (fs.existsSync(path.join(dir, "src/epub/content.opf"))) return { dir, fresh: false };
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const git = (...a) => execFileSync("git", a, { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
  git("clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", `https://github.com/standardebooks/${repo}`, dir);
  git("-C", dir, "sparse-checkout", "set", "--no-cone", "/src/epub/content.opf", "/src/epub/toc.xhtml", "/src/epub/text/*");
  git("-C", dir, "checkout", "-q");
  return { dir, fresh: true };
}
const headOf = (dir) => execFileSync("git", ["-C", dir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();

async function getPg(n) {
  const file = path.join(PG_CACHE, `pg${n}.txt`);
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return fs.readFileSync(file, "utf8");
  fs.mkdirSync(PG_CACHE, { recursive: true });
  /* Project Gutenberg's own mirror holds the same file when the main
     site turns automated requests away; pgExcerpt checks the heading
     lines, so a file that differs stops the import. */
  const urls = [
    `https://www.gutenberg.org/cache/epub/${n}/pg${n}.txt`,
    `https://gutenberg.pglaf.org/${String(n).slice(0, -1).split("").join("/")}/${n}/${n}-0.txt`,
  ];
  let text = null, why = "";
  for (const u of urls) {
    const res = await fetch(u, { headers: { "User-Agent": "GuerillaType-import/1.0" } }).catch((e) => ({ ok: false, status: e.message }));
    if (res.ok) { text = await res.text(); break; }
    why += ` ${new URL(u).host}: HTTP ${res.status};`;
    await sleep(PAUSE_MS);
  }
  if (text == null) throw new Error(`ebook ${n}:${why}`);
  fs.writeFileSync(file, text);
  await sleep(PAUSE_MS);
  return text;
}

const BODY_START = /\*\*\* ?START OF (?:THIS |THE )?PROJECT GUTENBERG[^*]{0,300}\*\*\*/i;
const BODY_END = /\*\*\* ?END OF (?:THIS |THE )?PROJECT GUTENBERG[^*]{0,300}\*\*\*/i;

/* The story's lines in its ebook: from the line that is its heading
   (`line`, counted in the ebook's text after its START banner) up to
   the line before `endLine`, the next story's heading. Both lines are
   checked against the text the manifest gives for them, so a changed
   ebook stops the import rather than cutting a story in the wrong
   place. */
export function pgExcerpt(raw, pg) {
  let s = String(raw).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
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
  let out = lines.slice(at, end);
  // Project Gutenberg's own closing line, when the story is the ebook.
  const foot = out.findIndex((l) => /^\s*End of (?:the )?Project Gutenberg/i.test(l));
  if (foot > 0) out = out.slice(0, foot);
  while (out.length && out[out.length - 1].trim() === "") out.pop();
  return out.join("\n") + "\n";
}

/* -- the typing text ------------------------------------------------ */

const ABBR = /\b(?:Mr|Mrs|Messrs|Dr|St|Mt|M|Mme|Mlle|Col|Capt|Gen|Lt|Sgt|Rev|Hon|Prof|Sr|Jr|No|vs|viz|i\.e|e\.g|cf|Co|Esq)\.$/;

/* A paragraph over MAX characters in pieces cut at sentence ends, never
   after a title such as "Mr.", each piece as long as it can be. */
export function cutParagraph(p) {
  if (p.length <= MAX) return [p];
  const bits = p.split(/(?<=[.!?]["')\]]?)\s+(?=["'(\[]?[A-Z0-9])/);
  const out = [];
  let cur = "";
  for (const bit of bits) {
    if (cur && cur.length + 1 + bit.length > MAX && !ABBR.test(cur)) { out.push(cur); cur = bit; }
    else cur = cur ? `${cur} ${bit}` : bit;
  }
  if (cur) out.push(cur);
  return out;
}

/* "IT was said" -> "It was said": the opening word a printer set in
   capitals, when a lower-case word follows it. "I" and "A" stay.
   Two more of the printer's habits (21 November 2026, the Andersen
   tales): a run of up to four capitalized words before a lower-case
   one ("IN A VILLAGE there" -> "In a village there", "“MY POOR
   flowers"), and one word before a name or a capital ("THE Flea" ->
   "The Flea"). A run that ends in a mark ("LITTLE TUK! An odd name")
   may be a name, so it stays as printed. */
const openingCase = (p) => p
  .replace(/^(["'“‘]?)([A-Z]{2,})(?=[ ,;:.!?'-]+[a-z])/, (m, q, w) => q + w.charAt(0) + w.slice(1).toLowerCase())
  .replace(/^(["'“‘]?)((?:[A-Z]+ ){1,3}[A-Z]+)(?= [a-z])/, (m, q, run) => /[A-Z]{2}/.test(run)
    ? q + run.split(" ").map((w, i) => (w === "I" ? w : i ? w.toLowerCase() : w.charAt(0) + w.slice(1).toLowerCase())).join(" ")
    : m)
  .replace(/^(["'“‘]?)([A-Z]{2,})(?= (?:[A-Z][a-z]|I\b))/, (m, q, w) => q + w.charAt(0) + w.slice(1).toLowerCase());

const ROMAN = /^(?:[IVXL]+)\.?$/;
const TO_ROMAN = (n) => [[50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((acc, [v, r]) => { while (n >= v) { acc += r; n -= v; } return acc; }, "");

/* A Project Gutenberg excerpt (heading line first) -> chapters. */
/* A block that opens a numbered section, and the section's title:
   "IV", "IV.", "CHAPTER IV", "4", "Sec.4" (all "IV"), or "I.--SQUATTER
   AND SELECTOR" ("I. Squatter and Selector"). */
const titleCase = (t) => t.toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, c) => a + c.toUpperCase())
  .replace(/(?!^)\b(A|An|And|As|At|But|By|For|From|In|Into|Its|Of|On|Or|The|To|With)\b/g, (w) => w.toLowerCase());
function sectionTitle(one) {
  let m;
  if (ROMAN.test(one)) return one.replace(/\.$/, "");
  if ((m = /^CHAPTER\s+([IVXL]+)\.?$/i.exec(one))) return m[1].toUpperCase();
  if ((m = /^(?:Sec\.\s*)?(\d{1,2})\.?$/.exec(one))) return TO_ROMAN(parseInt(m[1], 10));
  if ((m = /^([IVXL]+)\.?\s*(?:--|\u2014)\s*([A-Z][A-Z'\u2019 ,.-]+)$/.exec(one))) return `${m[1]}. ${titleCase(seTypeable(m[2]))}`;
  return null;
}
/* Where a story's own text stops: the edition's "THE END", or the
   printer's colophon after the last story of a book. */
const STOP = /^(?:THE END\.?|FINIS\.?|_?Printed by_?.*)$/;

export function pgChapters(text, skip = 0, capsSections = false) {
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
  let skipped = 0;
  for (const b of blocks) {
    const one = b.join(" ");
    // An ornament between parts ("* * * * *") is not typed.
    if (/^[*.\s]+$/.test(one)) continue;
    // Front matter of an ebook that is the story alone: its byline,
    // date or title page, as many blocks as the manifest says.
    if (skipped < skip) { skipped++; continue; }
    if (STOP.test(one)) break;
    // In a story whose edition heads its parts with a line in capitals
    // ("STORY THE FIRST", "WHICH DESCRIBES A LOOKING-GLASS..."), those
    // lines are the part's title: consecutive ones make one title.
    if (capsSections && /^[A-Z][A-Z0-9' ,.;:!?-]+$/.test(one) && one.length < 90) {
      const t = titleCase(seTypeable(one).replace(/\.$/, ""));
      if (ch && !ch.paragraphs.length && ch.caps) ch.title += `: ${t}`;
      else { ch = { title: t, paragraphs: [], caps: true }; chapters.push(ch); }
      opening = true;
      continue;
    }
    const sec = b.length === 1 ? sectionTitle(one) : null;
    if (sec) {
      ch = { title: sec, paragraphs: [] };
      chapters.push(ch);
      opening = true;
      continue;
    }
    if (/^\[(Illustration|Footnote)/i.test(one)) continue;
    if (/^[-*._=\s]+$/.test(one)) continue;
    if (!ch) { ch = { title: "", paragraphs: [] }; chapters.push(ch); }
    /* A Project Gutenberg text writes its dashes with hyphens; they are
       set by typesetProse (util/typeset.js) after the paragraph is cut
       by length, so the cut falls where it always has. */
    let t = seTypeable(one.replace(/_/g, ""), { hyphenDashes: false }).replace(/\s+/g, " ").trim();
    if (!t) continue;
    if (opening) { t = openingCase(t); opening = false; }
    ch.paragraphs.push(...cutParagraph(t));
  }
  return chapters.filter((c) => c.paragraphs.length).map((c) => ({ title: c.title, paragraphs: c.paragraphs }));
}

/* A Standard Ebooks story file -> chapters, through their importer: a
   folder holding only this file, with a content.opf and a table of
   contents made from the file itself (the story, and each numbered
   section in it), so importBook reads one story as it reads a book. */
export function seChapters(xhtml, s) {
  const file = s.se.file;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gt-story-"));
  try {
    fs.mkdirSync(path.join(dir, "src/epub/text"), { recursive: true });
    fs.writeFileSync(path.join(dir, "src/epub/text", file), xhtml);
    const esc = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    fs.writeFileSync(path.join(dir, "src/epub/content.opf"),
      `<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" xmlns:dc="http://purl.org/dc/elements/1.1/"><metadata><dc:identifier>${esc(seUrl(s.se.repo))}</dc:identifier><dc:title>${esc(s.title)}</dc:title><dc:creator>${esc(s.author)}</dc:creator></metadata><manifest><item id="story" href="text/${esc(file)}"/></manifest><spine><itemref idref="story"/></spine></package>`);
    const sections = [...xhtml.matchAll(/<section[^>]*\bid="([^"]+)"[^>]*>\s*(?:<header>\s*)?<h[3-6][^>]*>([\s\S]*?)<\/h[3-6]>/g)]
      .map((m) => `<li><a href="text/${esc(file)}#${m[1]}">${m[2].replace(/<[^>]+>/g, "")}</a></li>`).join("");
    fs.writeFileSync(path.join(dir, "src/epub/toc.xhtml"),
      `<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol><li><a href="text/${esc(file)}">${esc(s.title)}</a>${sections ? `<ol>${sections}</ol>` : ""}</li></ol></nav></body></html>`);
    const book = importBook(dir, { slug: s.slug });
    return book.chapters.map((c) => {
      /* importBook titles a numbered part "<story>, Chapter 2"; the
         story's own name there may carry quotes or other marks. */
      const norm0 = (x) => seTypeable(String(x || "")).toLowerCase().replace(/[^a-z0-9]/g, "");
      const at = c.title.lastIndexOf(", ");
      let title = at > 0 && [norm0(s.title), norm0(s.editionTitle)].includes(norm0(c.title.slice(0, at))) ? c.title.slice(at + 2) : c.title;
      const n = /^Chapter (\d+)$/.exec(title);
      if (n) title = TO_ROMAN(parseInt(n[1], 10));
      const norm = (x) => seTypeable(String(x || "")).toLowerCase().replace(/[^a-z0-9]/g, "");
      if (title === "Opening" || norm(title) === norm(s.title) || norm(title) === norm(s.editionTitle)) title = "";
      return { title, paragraphs: c.paragraphs.map((p) => p.text) };
    }).filter((c) => c.paragraphs.length);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const countWords = (t) => (String(t).match(/[A-Za-z0-9]+(?:['-][A-Za-z0-9]+)*/g) || []).length;

export function storyJson(s, sourceText) {
  const raw = s.se ? seChapters(sourceText, s) : pgChapters(sourceText, s.pg.skip || 0, !!s.pg.capsSections);
  /* Set as literature is set (plans/copy.md, Typography): a Project
     Gutenberg story's "--" and straight quotes become real dashes and
     curly quotes; a Standard Ebooks story has them already. */
  const chapters = raw.map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((text, i) => ({ id: `p${i}`, text: typesetProse(text) })) }));
  const all = chapters.flatMap((c) => c.paragraphs.map((p) => p.text));
  const out = {
    slug: s.slug,
    kind: "story",
    title: s.title,
    author: s.author,
    year: String(s.year),
    firstPublished: s.firstPublished,
    ...credit(s),
  };
  if (s.editionTitle && s.editionTitle !== s.title) out.editionTitle = s.editionTitle;
  Object.assign(out, {
    home: `/stories/${s.slug}/`,
    wordCount: all.reduce((n, t) => n + countWords(t), 0),
    chapterCount: chapters.length,
    paragraphCount: all.length,
    charCount: all.reduce((n, t) => n + t.length, 0),
    chapters,
  });
  return out;
}

export const sourceFile = (s) => path.join(TEXTS, `${s.slug}.${s.se ? "xhtml" : "txt"}`);
export const jsonFile = (s) => path.join(OUT, `${s.slug}.json`);
export const bookSlugTaken = (slug) => fs.existsSync(path.join(BOOKS, `${slug}.json`));

/* -- main ----------------------------------------------------------- */

if (import.meta.url === `file://${path.resolve(process.argv[1] || "")}`) {
  const args = process.argv.slice(2);
  const only = new Set(args.filter((a) => !a.startsWith("--")));
  const pick = () => readManifest().filter((s) => !only.size || only.has(s.slug));
  let failed = 0;

  if (args.includes("--fetch")) {
    fs.mkdirSync(TEXTS, { recursive: true });
    const manifest = readManifest();
    for (const s of pick()) {
      try {
        if (s.se) {
          const { dir, fresh } = cloneSe(s.se.repo);
          if (fresh) await sleep(PAUSE_MS);
          const src = path.join(dir, "src/epub/text", s.se.file);
          fs.copyFileSync(src, sourceFile(s));
          manifest.find((m) => m.slug === s.slug).se.commit = headOf(dir);
        } else {
          fs.writeFileSync(sourceFile(s), pgExcerpt(await getPg(s.pg.ebook), s.pg));
        }
      } catch (e) { console.error(`${s.slug}: ${e.message}`); failed++; }
    }
    fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  }

  // Read again: a fetch has just written each story's commit.
  const stories = pick();
  const check = args.includes("--check");
  if (!check) fs.mkdirSync(OUT, { recursive: true });
  let words = 0;
  for (const s of stories) {
    const file = sourceFile(s);
    if (!fs.existsSync(file)) { console.error(`${s.slug}: ${file} is missing; run with --fetch`); failed++; continue; }
    let json;
    try { json = storyJson(s, fs.readFileSync(file, "utf8")); }
    catch (e) { console.error(`${s.slug}: ${e.message}`); failed++; continue; }
    words += json.wordCount;
    const body = JSON.stringify(json, null, 2) + "\n";
    if (check) {
      const have = fs.existsSync(jsonFile(s)) ? fs.readFileSync(jsonFile(s), "utf8") : "";
      if (have !== body) { console.error(`${s.slug}: ${jsonFile(s)} is not what ${file} gives`); failed++; }
    } else {
      fs.writeFileSync(jsonFile(s), body);
    }
  }
  if (!check && !only.size) {
    const keep = new Set(stories.map((s) => `${s.slug}.json`));
    for (const f of fs.readdirSync(OUT)) if (f.endsWith(".json") && !keep.has(f)) fs.rmSync(path.join(OUT, f));
  }
  console.log(`${stories.length} stories, ${words} words${failed ? `; ${failed} problem(s)` : ""}`);
  if (failed) process.exit(1);
}
