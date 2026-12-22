#!/usr/bin/env node
/* The plays at /plays/ (notes/plays.md), the first of the collections
   (TODO.md, section 00, release 41).

   scripts/lib/plays.json lists every play: a scene of a longer play, or
   a short play whole. Each names the play, the scene ("Act III, Scene
   I", none for a whole play), the author, its kind (comedy, tragedy or
   Noh), the library book of the whole play when the library has it, and
   its source: a Standard Ebooks repository, the file, and the sections
   of it that are the text (`parts`, their ids), read at the commit
   recorded as `commit`.

   Three steps, so the build and the gate never need the network:

     node scripts/import-plays.mjs --fetch [slug ...]
       Gets each repository once into .cache/standard-ebooks/ (git
       ignores it): a shallow, sparse clone of its text only, a few
       seconds apart; never their website's book files
       (notes/standard-ebooks.md). Then saves the play's sections,
       exactly as the file has them, to src/content/plays/<slug>.xhtml,
       and records the commit, the edition's first release, its title,
       the year the colophon gives for the work and its translator.

     node scripts/import-plays.mjs
       Turns each saved source into src/data/plays/<slug>.json, in the
       book format (scripts/lib/book-parts.mjs), through the library's
       own importer (scripts/import-standard-ebooks.mjs), so the play is
       typed as the library's plays are: one paragraph to a speech, the
       speaker's name first ("HAMLET. To be, or not to be..."), a verse
       speech in its lines, and stage directions in square brackets. The
       words are checked against the source, every one in order; a play
       that differs is refused.

     node scripts/import-plays.mjs --check
       Writes nothing; fails when a JSON is not what its source gives.
       scripts/check-plays.mjs runs this and more.

   No word filter: these are public-domain texts (CLAUDE.md). The clones
   are data: this script reads them and runs nothing from them. */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { importChecked, typeable, colophonYear, parseXml } from "./import-standard-ebooks.mjs";
import { countWords } from "../src/assets/js/util/time-text.js";

const MANIFEST = "scripts/lib/plays.json";
const TEXTS = "src/content/plays";
const OUT = "src/data/plays";
const SE_CACHE = ".cache/standard-ebooks";
const PAUSE_MS = 5000;

export const readManifest = () => JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
export const seUrl = (repo) => `https://standardebooks.org/ebooks/${repo.replace(/_/g, "/")}`;
export const sourceFile = (p) => path.join(TEXTS, `${p.slug}.xhtml`);
export const jsonFile = (p) => path.join(OUT, `${p.slug}.json`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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

/* One element of a source file, exactly as written: from its opening
   tag to the matching closing tag of the same name. */
export function elementSource(xhtml, id) {
  const open = new RegExp(`<(section|article)\\b[^>]*\\bid="${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`);
  const m = open.exec(xhtml);
  if (!m) throw new Error(`there is no section #${id}`);
  const name = m[1];
  const tag = new RegExp(`<(/?)${name}\\b[^>]*?(/?)>`, "g");
  tag.lastIndex = m.index + m[0].length;
  let depth = 1, t;
  while ((t = tag.exec(xhtml))) {
    if (t[2]) continue;
    depth += t[1] ? -1 : 1;
    if (depth === 0) return xhtml.slice(m.index, tag.lastIndex);
  }
  throw new Error(`#${id} is not closed`);
}

/* The saved source: the file's own opening (its <html> and <body>
   tags, which carry the language and the kind of text) and the picked
   sections, in order, each exactly as the file has it. */
export function excerpt(xhtml, parts) {
  const head = /^[\s\S]*?<body\b[^>]*>/.exec(xhtml);
  if (!head) throw new Error("no <body>");
  const opening = head[0].replace(/<head>[\s\S]*?<\/head>\s*/, "");
  return `${opening}\n${parts.map((id) => elementSource(xhtml, id)).join("\n")}\n</body>\n</html>\n`;
}

/* What the play's record takes from the repository: the edition's
   title and first release, the year its colophon gives for the work,
   and its translator when it has one. */
function editionFacts(dir) {
  const opf = fs.readFileSync(path.join(dir, "src/epub/content.opf"), "utf8");
  const tag = (re) => { const m = re.exec(opf); return m ? m[1].trim() : ""; };
  const title = tag(/<dc:title[^>]*>([^<]*)<\/dc:title>/);
  const released = tag(/<dc:date>([^<]*)<\/dc:date>/).slice(0, 10);
  const trl = [...opf.matchAll(/<dc:contributor id="([^"]+)">([^<]*)<\/dc:contributor>/g)]
    .filter((c) => new RegExp(`refines="#${c[1]}"[^>]*>trl<`).test(opf)).map((c) => c[2].trim());
  const col = path.join(dir, "src/epub/text/colophon.xhtml");
  const year = fs.existsSync(col) ? colophonYear(parseXml(fs.readFileSync(col, "utf8"))) : 0;
  return { title, released, translators: trl, year };
}

/* -- the play ------------------------------------------------------- */

const esc = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* The section's own heading ("Scene I", "Act II"), for a play in
   several sections. */
const headingOf = (src) => {
  const m = /<h[2-6][^>]*>([\s\S]*?)<\/h[2-6]>/.exec(src);
  return m ? typeable(m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()) : "";
};

export const displayTitle = (p) => (p.scene ? `${p.play}, ${p.scene}` : p.play);

/* The saved source -> the play in the book format, checked. The source
   is set in a folder of its own with a content.opf and a table of
   contents made from it (one entry for each picked section), so the
   library's importer reads it as it reads a book, and its word check
   walks every word of the picked sections against what is typed. */
export function playJson(p, xhtml) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gt-play-"));
  try {
    const file = p.se.file;
    fs.mkdirSync(path.join(dir, "src/epub/text"), { recursive: true });
    fs.writeFileSync(path.join(dir, "src/epub/text", file), xhtml);
    fs.writeFileSync(path.join(dir, "src/epub/content.opf"),
      `<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" xmlns:dc="http://purl.org/dc/elements/1.1/"><metadata><dc:identifier>${esc(seUrl(p.se.repo))}</dc:identifier><dc:title>${esc(p.play)}</dc:title><dc:creator>${esc(p.author)}</dc:creator></metadata><manifest><item id="play" href="text/${esc(file)}"/></manifest><spine><itemref idref="play"/></spine></package>`);
    const one = p.se.parts.length === 1;
    const label = (id) => (one ? displayTitle(p) : headingOf(elementSource(xhtml, id)) || id);
    const items = p.se.parts.map((id) => `<li><a href="text/${esc(file)}#${esc(id)}">${esc(label(id))}</a></li>`).join("");
    fs.writeFileSync(path.join(dir, "src/epub/toc.xhtml"),
      `<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol>${items}</ol></nav></body></html>`);
    const { book, audit, ok, limit } = importChecked(dir, { slug: p.slug, only: p.se.parts.map((id) => `${file}#${id}`), title: displayTitle(p) });
    if (!ok) throw new Error(`${audit.missingWords} words missing and ${audit.extraWords} added against the source (at most ${limit}): ${[...audit.missing, ...audit.extra].slice(0, 3).join(" | ")}`);
    if (audit.missingWords || audit.extraWords) throw new Error(`the words differ from the source: ${[...audit.missing.map((r) => `missing "${r}"`), ...audit.extra.map((r) => `added "${r}"`)].slice(0, 3).join("; ")}`);
    /* A play in one section has no chapter title of its own: its name,
       scene and all, is the page's title, as a story's is. */
    const chapters = book.chapters.map((c) => ({ title: one ? "" : c.title, paragraphs: c.paragraphs }));
    const all = chapters.flatMap((c) => c.paragraphs.map((x) => x.text));
    const yearNum = p.yearNum != null ? p.yearNum : (p.year || p.se.year);
    const translator = p.translator || (p.se.translators || [])[0] || null;
    const out = {
      slug: p.slug,
      kind: "play",
      title: displayTitle(p),
      play: p.play,
      scene: p.scene || null,
      author: p.author,
      year: p.yearText || String(yearNum),
      yearNum,
      playKind: p.kind,
      translator,
      translated: translator ? p.translated : null,
      library: p.library || null,
      sourceTitle: p.se.title,
      sourceRef: `Standard Ebooks, ${p.se.repo}, text/${p.se.file}#${p.se.parts.join(",")}, commit ${String(p.se.commit || "").slice(0, 12)}`,
      sourceUrl: seUrl(p.se.repo),
      sourceName: "Standard Ebooks",
      released: p.se.released,
      home: `/plays/${p.slug}/`,
      wordCount: all.reduce((n, t) => n + countWords(t), 0),
      chapterCount: chapters.length,
      paragraphCount: all.length,
      charCount: all.reduce((n, t) => n + t.length, 0),
      speakers: book.source.speakers || [],
      check: book.source.check,
      chapters,
    };
    return out;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/* -- main ----------------------------------------------------------- */

if (import.meta.url === `file://${path.resolve(process.argv[1] || "")}`) {
  const args = process.argv.slice(2);
  const only = new Set(args.filter((a) => !a.startsWith("--")));
  let failed = 0;

  if (args.includes("--fetch")) {
    fs.mkdirSync(TEXTS, { recursive: true });
    const manifest = readManifest();
    for (const p of manifest.filter((x) => !only.size || only.has(x.slug))) {
      try {
        const { dir, fresh } = cloneSe(p.se.repo);
        if (fresh) await sleep(PAUSE_MS);
        const xhtml = fs.readFileSync(path.join(dir, "src/epub/text", p.se.file), "utf8");
        fs.writeFileSync(sourceFile(p), excerpt(xhtml, p.se.parts));
        const f = editionFacts(dir);
        Object.assign(p.se, { commit: headOf(dir), title: typeable(f.title), released: f.released, year: f.year });
        if (f.translators.length === 1) p.se.translators = f.translators;
        else delete p.se.translators;
      } catch (e) { console.error(`${p.slug}: ${e.message}`); failed++; }
    }
    fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  }

  const plays = readManifest().filter((p) => !only.size || only.has(p.slug));
  const check = args.includes("--check");
  if (!check) fs.mkdirSync(OUT, { recursive: true });
  let words = 0;
  for (const p of plays) {
    const file = sourceFile(p);
    if (!fs.existsSync(file)) { console.error(`${p.slug}: ${file} is missing; run with --fetch`); failed++; continue; }
    let json;
    try { json = playJson(p, fs.readFileSync(file, "utf8")); }
    catch (e) { console.error(`${p.slug}: ${e.message}`); failed++; continue; }
    words += json.wordCount;
    const body = JSON.stringify(json, null, 2) + "\n";
    if (check) {
      const have = fs.existsSync(jsonFile(p)) ? fs.readFileSync(jsonFile(p), "utf8") : "";
      if (have !== body) { console.error(`${p.slug}: ${jsonFile(p)} is not what ${file} gives`); failed++; }
    } else {
      fs.writeFileSync(jsonFile(p), body);
    }
  }
  if (!check && !only.size) {
    const keep = new Set(plays.map((p) => `${p.slug}.json`));
    for (const f of fs.readdirSync(OUT)) if (f.endsWith(".json") && !keep.has(f)) fs.rmSync(path.join(OUT, f));
  }
  console.log(`${plays.length} plays, ${words} words${failed ? `; ${failed} problem(s)` : ""}`);
  if (failed) process.exit(1);
}
