#!/usr/bin/env node
/* Poems typed whole from a Standard Ebooks edition, into
   src/data/poetry.json (the /poetry/ pages).

   The first of these, on 21 November 2026: Shakespeare's sonnets, all
   154 but the five the corpus already had (18, 29, 73, 116 and 130,
   which stay as they were), from Standard Ebooks' "Poetry" by William
   Shakespeare (text/sonnets.xhtml; its source is Project Gutenberg
   ebook 100 and a HathiTrust scan).

   scripts/lib/se-poems.json lists each collection: its repository, the
   file and the commit it was read at, the author, year, source and tags
   every poem in it shares, and each poem: the id of its <article> in the
   file, and the id and title it has here. Only those poems are written;
   every other poem in poetry.json is left exactly as it is.

     node scripts/import-poems.mjs --fetch
       Clones each repository once into .cache/standard-ebooks/ (git
       ignores it): shallow, sparse, the text only, as
       import-short-stories.mjs does, and records the commit.
     node scripts/import-poems.mjs
       Writes the listed poems into poetry.json: an entry already there
       is replaced in its place, a new one goes at the end.
     node scripts/import-poems.mjs --check
       Writes nothing; fails when a listed poem is missing from
       poetry.json or differs from what its source gives. Needs the
       clones; without them it says so and only checks that each poem
       is there. scripts/check-poetry.mjs runs this.

   The words are the edition's, line for line. A stanza is one <p>; its
   lines are joined by "\n" and stanzas by a blank line. Note references
   are dropped (the notes are back matter), and the edition's indents
   are kept only when the collection says "indent" (the sonnets' closing
   couplets are set flush, as the five already here are). Typography
   goes through the same typeable() as every Standard Ebooks text, then
   typesetProse, so typeset-texts.mjs leaves the result alone.

   The clones are data: this script reads them and runs nothing from
   them. */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parseXml, typeable } from "./import-standard-ebooks.mjs";
import { typesetProse } from "./lib/typeset.mjs";

const MANIFEST = "scripts/lib/se-poems.json";
const POETRY = "src/data/poetry.json";
const SE_CACHE = ".cache/standard-ebooks";

export const readPoemManifest = () => JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const repoDir = (repo) => path.join(SE_CACHE, repo);

function clone(repo) {
  const dir = repoDir(repo);
  if (fs.existsSync(path.join(dir, "src/epub/content.opf"))) return dir;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const git = (...a) => execFileSync("git", a, { stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
  git("clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", `https://github.com/standardebooks/${repo}`, dir);
  git("-C", dir, "sparse-checkout", "set", "--no-cone", "/src/epub/content.opf", "/src/epub/toc.xhtml", "/src/epub/text/*");
  git("-C", dir, "checkout", "-q");
  return dir;
}

const isEl = (n) => n && n.name;
const types = (n) => String((n && n.attrs && n.attrs["epub:type"]) || "").split(/\s+/);
function* walk(n) { for (const c of n.children || []) if (isEl(c)) { yield c; yield* walk(c); } }

/* One line of verse: its words, with note references and pictures
   left out. */
function lineText(n) {
  if (n.text != null) return n.text;
  if (types(n).includes("noteref") || n.name === "img" || n.name === "figure") return "";
  return (n.children || []).map(lineText).join("");
}

/* An <article> -> the poem's text. */
export function poemText(article, { indent = false } = {}) {
  const stanzas = [];
  for (const p of walk(article)) {
    if (p.name !== "p") continue;
    const lines = (p.children || []).filter((c) => isEl(c) && c.name === "span").map((s) => {
      const words = typeable(lineText(s).replace(/\s+/g, " ").trim());
      const level = indent ? +(String(s.attrs.class || "").match(/\bi(\d)\b/) || [, 0])[1] : 0;
      return " ".repeat(3 * level) + words;
    }).filter((l) => l.trim());
    if (lines.length) stanzas.push(lines.join("\n"));
  }
  return typesetProse(stanzas.join("\n\n"));
}

/* Every listed poem, as poetry.json holds it. */
export function listedPoems(manifest = readPoemManifest()) {
  const out = [];
  for (const col of manifest) {
    const file = path.join(repoDir(col.repo), "src/epub/text", col.file);
    if (!fs.existsSync(file)) throw new Error(`${col.repo}: ${col.file} is not in ${SE_CACHE}; run with --fetch`);
    const root = parseXml(fs.readFileSync(file, "utf8"));
    const byId = new Map();
    for (const el of walk(root)) if (el.attrs && el.attrs.id) byId.set(el.attrs.id, el);
    for (const p of col.poems) {
      const art = byId.get(p.article);
      if (!art) throw new Error(`${col.repo}: no #${p.article} in ${col.file}`);
      const entry = {
        id: p.id,
        title: p.title,
        author: p.author || col.author,
        year: String(p.year || col.year),
        source: p.source || col.source,
        tags: p.tags || col.tags,
        text: poemText(art, { indent: !!col.indent }),
      };
      /* A plain misprint of the edition's, put right: [as printed, as it
         should be]. One the edition no longer has stops the import. */
      for (const [was, is] of p.fix || []) {
        if (!entry.text.includes(was)) throw new Error(`${p.id}: "${was}" is not in the edition any more; take its fix out of ${MANIFEST}`);
        entry.text = entry.text.replace(was, is);
      }
      out.push(entry);
    }
  }
  return out;
}

/* -- main ----------------------------------------------------------- */

if (import.meta.url === `file://${path.resolve(process.argv[1] || "")}`) {
  const args = process.argv.slice(2);
  const manifest = readPoemManifest();
  if (args.includes("--fetch")) {
    for (const col of manifest) {
      const dir = clone(col.repo);
      col.commit = execFileSync("git", ["-C", dir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    }
    fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
  }
  const corpus = JSON.parse(fs.readFileSync(POETRY, "utf8"));
  const ids = manifest.flatMap((c) => c.poems.map((p) => p.id));

  if (args.includes("--check")) {
    const have = new Map(corpus.map((p) => [p.id, p]));
    const missing = ids.filter((id) => !have.has(id));
    let bad = missing.map((id) => `${id}: not in ${POETRY}`);
    const cached = manifest.every((c) => fs.existsSync(path.join(repoDir(c.repo), "src/epub/text", c.file)));
    if (cached) {
      for (const want of listedPoems(manifest)) {
        const got = have.get(want.id);
        if (got && JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${want.id}: differs from its source`);
      }
    }
    console.log(`${ids.length} poems listed${cached ? "" : " (sources not in .cache; only presence checked)"}${bad.length ? `; ${bad.length} problem(s): ${bad.slice(0, 3).join("; ")}` : ""}`);
    process.exit(bad.length ? 1 : 0);
  }

  const poems = listedPoems(manifest);
  const at = new Map(corpus.map((p, i) => [p.id, i]));
  let added = 0;
  for (const p of poems) {
    if (at.has(p.id)) corpus[at.get(p.id)] = p;
    else { corpus.push(p); added++; }
  }
  fs.writeFileSync(POETRY, JSON.stringify(corpus, null, 2) + "\n");
  console.log(`${poems.length} poems written (${added} new); ${corpus.length} in ${POETRY}`);
}
