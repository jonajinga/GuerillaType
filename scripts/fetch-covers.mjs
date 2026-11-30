#!/usr/bin/env node
/* Fetch and cut the cover pictures of the books, short stories and
   parables (the owner's request of 7 November 2026: "see if we can get
   free open source public domain cover photos for some short stories,
   parables/fables, and books").

   Two sources, each checked item by item (THIRD-PARTY-NOTICES.md, "Cover
   pictures"):

   1. Standard Ebooks. Every book and story typed from one of their
      editions names its repository (a book's `source.repository`, a
      story's `sourceRef`). For each repository, one at a time with a
      pause, a shallow, blobless, sparse clone fetches five files and
      nothing else: images/cover.jpg (the picture under their cover's
      title box), LICENSE.md, the Uncopyright and Colophon pages, and
      content.opf. The clone goes into its own new, empty folder under
      --work and is deleted once read; nothing in it is run. A cover is
      used only when LICENSE.md and the Uncopyright say the artwork is
      believed to be in the US public domain and their own work is
      dedicated under CC0. The colophon names the picture: its title, the
      kind of work, its year and its artist.

   2. Aesop. Arthur Rackham's drawings and plates for the 1912 edition
      translated by V. S. Vernon Jones (Project Gutenberg ebook 11339),
      which is the translation of 276 of the parables, and Milo Winter's
      pictures for The Aesop for Children, Rand McNally, 1919 (ebook
      19994). Both were published before 1931, so both are in the US
      public domain. Give --aesop the two folders the HTML editions were
      unpacked into (pg11339-h.zip and pg19994-h.zip, one download each).
      A parable takes Rackham's picture for its fable when he drew one
      large enough, else Winter's, matched by title (MATCH below names
      the ones whose titles differ between the books).

   Each picture is written as one file and one cell (the owner's
   decision of 8 November 2026: "Go with combined thumbnail sheets for
   the cover problem and get the rest of the covers on the site live",
   and "Any book cover on the site should be available as a background
   as well"):

     src/assets/img/covers/<key>-<v>.avif   the picture: on its page, and
                                            behind the page as a background
     scripts/lib/cover-cells/<key>-<v>.webp the thumbnail's source, kept in
                                            the repository, never deployed

   A book or story cover is 2 by 3: 1000 by 1500, enough to fill a phone
   at 2x and, dimmed, a 1920-pixel-wide screen, about 55 KB in AVIF. An
   Aesop picture keeps its own shape and size, at most 1500 on its
   longer side (the scans are smaller, and are never made larger). The
   cell is 96 by 144 (an Aesop picture's a square of 144). The build
   packs the cells into a few thumbnail sheets, one per hundred covers
   (lib/cover-sheets.js), so a page of a list asks for one picture
   however many rows it has. Stories from one collection share its
   cover, so a picture is stored once.

   `tone` is the picture's lightness, light or dark, measured on the
   cell, so the background picker can show the light ones or the dark.

   The record of every picture, with its source, artist, date and the
   basis of its license, is scripts/lib/covers.json. The build reads it
   (eleventy.config.js, the `cover` filter), /license/ and
   THIRD-PARTY-NOTICES.md credit from it, and scripts/check-covers.mjs
   holds the files to it.

   Usage:
     node scripts/fetch-covers.mjs --work DIR                 Standard Ebooks covers not yet recorded
     node scripts/fetch-covers.mjs --work DIR --only a_b,c_d  just these repositories
     node scripts/fetch-covers.mjs --aesop RACKHAM_DIR WINTER_DIR
     node scripts/fetch-covers.mjs --work DIR --recut          cut again from DIR/originals
     node scripts/fetch-covers.mjs --work DIR --originals      fetch the recorded ones again for their originals
     node scripts/fetch-covers.mjs --work DIR --no-cut         fetch and record, cut later with --recut
     node scripts/fetch-covers.mjs --notices                  print the notices list
   Each repository's cover.jpg is kept in DIR/originals/ so a picture
   can be cut again without a second fetch.
   A file at an address never changes (/assets/img/ is cached for a
   year): --force cuts a picture again under the next `v`. */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/assets/img/covers");
const RECORDS = process.env.COVERS_RECORD ? path.resolve(process.env.COVERS_RECORD) : path.join(ROOT, "scripts/lib/covers.json");
const UA = "GuerillaType-covers/1.0 (+https://guerillatype.com/contact/)";
const CELLS = path.join(ROOT, "scripts/lib/cover-cells");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const FORCE = process.argv.includes("--force");
const NO_CUT = process.argv.includes("--no-cut");
const PAUSE = Number(arg("--pause") || 2000);
sharp.cache(false);

export const BOOK = { w: 1000, h: 1500, cell: [96, 144] };
export const ART = { box: 1500, cell: [144, 144] };
/* The quality steps down until the file is under its budget (the gate,
   check-covers.mjs, holds every file to it). */
export const BUDGET = { book: 100 * 1024, art: 120 * 1024 };

const load = () => (fs.existsSync(RECORDS) ? JSON.parse(fs.readFileSync(RECORDS, "utf8")) : { images: {}, parables: {} });
function save(rec) {
  const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
  fs.writeFileSync(RECORDS, JSON.stringify({ note: rec.note, images: sorted(rec.images), parables: sorted(rec.parables) }, null, 1) + "\n");
}
const files = (key, v) => ({
  avif: `/assets/img/covers/${key}-${v}.avif`,
  cell: `scripts/lib/cover-cells/${key}-${v}.webp`,
});
const abs = (url) => (url.startsWith("/") ? path.join(ROOT, "src", url) : path.join(ROOT, url));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (html) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/⁠/g, "").trim();

/* Write the picture and its cell from a sharp-readable input. */
export async function cut(input, key, v, shape) {
  const f = files(key, v);
  fs.mkdirSync(path.join(OUT), { recursive: true });
  fs.mkdirSync(CELLS, { recursive: true });
  const base = await sharp(input, { limitInputPixels: false }).rotate().toColorspace("srgb").flatten({ background: "#ffffff" }).toBuffer();
  const m = await sharp(base).metadata();
  let w, h, sized, cell;
  if (shape === "book") {
    [w, h] = [BOOK.w, BOOK.h];
    sized = await sharp(base).resize(w, h, { fit: "cover", position: "centre", kernel: "lanczos3" }).toBuffer();
    cell = sharp(base).resize(BOOK.cell[0], BOOK.cell[1], { fit: "cover", position: "centre", kernel: "lanczos3" });
  } else {
    const scale = Math.min(1, ART.box / Math.max(m.width, m.height));
    [w, h] = [Math.round(m.width * scale), Math.round(m.height * scale)];
    sized = await sharp(base).resize(w, h, { kernel: "lanczos3" }).toBuffer();
    cell = sharp(base).resize(ART.cell[0], ART.cell[1], { fit: "cover", position: sharp.strategy.attention, kernel: "lanczos3" });
  }
  /* Effort 3 makes files as small as effort 6 does at these sizes (to a
     kilobyte, measured on The Red House Mystery's cover), four times
     faster. Quality 32 against 40: Winnie-the-Pooh's cover at 57 KB
     instead of 89, the twigs of its trees a little softer, which no one
     sees under the page's dimming or at 120 by 180 on the book's page. */
  const budget = shape === "book" ? BUDGET.book : BUDGET.art;
  for (let q = 32; ; q -= 4) {
    const buf = await sharp(sized).avif({ quality: q, effort: 3, chromaSubsampling: "4:2:0" }).toBuffer();
    if (buf.length <= budget || q <= 12) { fs.writeFileSync(abs(f.avif), buf); break; }
  }
  const cellBuf = await cell.webp({ quality: 90, effort: 6 }).toBuffer();
  fs.writeFileSync(abs(f.cell), cellBuf);
  /* Light or dark, by the cell's mean luminance, as fetch-backgrounds.mjs
     measures a background's tone. */
  const st = await sharp(cellBuf).stats();
  const [r, g, bl] = st.channels.map((c) => c.mean);
  const tone = 0.2126 * r + 0.7152 * g + 0.0722 * bl > 140 ? "light" : "dark";
  const bytes = Object.fromEntries(Object.entries(f).map(([k, u]) => [k, fs.statSync(abs(u)).size]));
  return { ...f, width: w, height: h, tone, bytes };
}

/* The record's own fields, without the files of an older cut. */
const meta = (r) => { const { avif, jpg, thumb, cell, width, height, bytes, tone, ...rest } = r; return rest; };
const removeFiles = (r) => { for (const k of ["avif", "jpg", "thumb", "cell"]) if (r[k]) fs.rmSync(abs(r[k]), { force: true }); };

/* ---------- Standard Ebooks ---------- */

/* Every repository a book or story is typed from. */
function wantedRepos() {
  const repos = new Map();
  const add = (repo, who) => (repos.get(repo) || repos.set(repo, []).get(repo)).push(who);
  const bookDir = path.join(ROOT, "src/data/books");
  for (const f of fs.readdirSync(bookDir).filter((n) => n.endsWith(".json"))) {
    /* The source block is near the end of a book's file; reading the
       whole file is simplest and the files are read once. */
    const b = JSON.parse(fs.readFileSync(path.join(bookDir, f), "utf8"));
    if (b.source && b.source.name === "Standard Ebooks" && b.source.repository) add(b.source.repository.split("/").pop(), `book:${b.slug}`);
  }
  const storyDir = path.join(ROOT, "src/data/stories");
  if (fs.existsSync(storyDir)) {
    for (const f of fs.readdirSync(storyDir).filter((n) => n.endsWith(".json"))) {
      const s = JSON.parse(fs.readFileSync(path.join(storyDir, f), "utf8"));
      const m = /^Standard Ebooks, ([^,]+),/.exec(s.sourceRef || "");
      if (m) add(m[1], `story:${s.slug}`);
    }
  }
  return repos;
}

/* What the colophon says about the cover: "The cover page is adapted
   from <i>Title</i>, a painting completed in <time>1911</time> by
   <a>Artist</a>." The wording varies a little from book to book. */
export function parseColophon(xhtml) {
  const m = /The cover page is adapted from([\s\S]*?)(?:[Tt]he cover and title pages|<\/p>)/.exec(xhtml);
  if (!m) return null;
  const raw = m[1];
  /* The sentence that names the picture, without any that follow it (a
     note on the sitter, as in Polynesian Mythology). An artist's name
     ends at a full stop after a word of three letters or more when a
     long sentence follows ("Watts. the cover and title pages ..."), not
     at an initial or a short abbreviation ("N. C. Wyeth", "Floris
     Claesz. van Dijck"). */
  const sentence = ("The cover page is adapted from " + text(raw)).replace(/\s+\./g, ".").replace(/\s+,/g, ",").trim()
    .replace(/(\bby\b[\s\S]*?(?<=[a-z\u00e0-\u024f)]{2})\.)\s+\S[\s\S]*$/u, "$1");
  const titleM = /^\s*(?:<br\/>\s*)?<i[^>]*>([\s\S]*?)<\/i>/.exec(raw);
  const title = titleM ? text(titleM[1]) : "";
  const after = titleM ? raw.slice(titleM.index + titleM[0].length) : raw;
  const formM = /\ban?\s+((?:[a-z-]+\s+){0,3}?)(painting|illustration|drawing|photograph|print|engraving|etching|lithograph|woodcut|poster|watercolor|watercolour|sketch|mural|fresco|pastel|tapestry|miniature|book cover|cover|sculpture|statue|relief|mosaic|woodblock print|frontispiece|plate|cartoon|map|design|study|portrait|panel|fan)\b/i.exec(text(after));
  const form = formM ? (formM[1] + formM[2]).trim().toLowerCase() : "picture";
  /* "in 1911", "circa 1880", "between 1630 and 1640", "in the 1890s". */
  const whenM = /\b(?:completed|painted|drawn|taken|published|made|created|engraved|printed|designed|dated)\s+(.*?)\s+by\b/.exec(text(after));
  const year = whenM ? whenM[1].replace(/^(in|on|around)\s+/, "").replace(/^circa\s+/, "about ").replace(/^c\.\s*/, "about ") : "";
  const byM = /\bby\s*(?:<br\/>)?\s*([\s\S]*?)\.?\s*(?:<br\/>\s*)?$/.exec(after.split(/<br\/>\s*The cover/)[0]);
  let artist = byM ? text(byM[1]).replace(/\.$/, "").replace(/(?<=[a-z\u00e0-\u024f]{3})\.\s+.{30,}$/u, "").replace(/^(An?) Unknown Artist/, "$1 unknown artist") : "";
  if (!byM || /^(an?|the)\s/i.test(artist) && !/\bby\b/.test(text(after))) artist = "";
  return { title, form, year, artist, sentence };
}

async function fetchRepo(repo, work, rec, { cut: doCut = !NO_CUT } = {}) {
  const dir = fs.mkdtempSync(path.join(work, "se-"));
  const clone = path.join(dir, "repo");
  const git = (...a) => execFileSync("git", ["-c", `http.userAgent=${UA}`, ...a], { stdio: ["ignore", "pipe", "pipe"] }).toString();
  try {
    git("clone", "--quiet", "--depth", "1", "--filter=blob:none", "--sparse", "--no-checkout", `https://github.com/standardebooks/${repo}`, clone);
    git("-C", clone, "sparse-checkout", "set", "--no-cone", "/images/cover.jpg", "/LICENSE.md", "/src/epub/text/colophon.xhtml", "/src/epub/text/uncopyright.xhtml", "/src/epub/content.opf");
    git("-C", clone, "checkout", "--quiet");
    const commit = git("-C", clone, "rev-parse", "HEAD").trim();
    const read = (p) => { const f = path.join(clone, p); return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""; };
    const license = read("LICENSE.md");
    const uncopyright = text(read("src/epub/text/uncopyright.xhtml"));
    const colophon = read("src/epub/text/colophon.xhtml");
    const opf = read("src/epub/content.opf");
    const licenseOk = /artwork in this ebook are believed to be in the United States public domain/.test(license) && /CC0 1\.0 Universal/.test(license);
    const uncopyrightOk = /writing and artwork in this ebook are believed to be in the United States public domain/.test(uncopyright) && /CC0 1\.0 Universal/.test(uncopyright);
    if (!licenseOk || !uncopyrightOk) throw new Error(`license wording not as expected (LICENSE.md ${licenseOk}, Uncopyright ${uncopyrightOk})`);
    const jpg = path.join(clone, "images/cover.jpg");
    if (!fs.existsSync(jpg)) throw new Error("no images/cover.jpg");
    const pic = parseColophon(colophon);
    if (!pic) throw new Error("the colophon does not name the cover");
    const workTitle = text((/<dc:title id="title">([\s\S]*?)<\/dc:title>/.exec(opf) || /<dc:title[^>]*>([\s\S]*?)<\/dc:title>/.exec(opf) || [])[1] || repo);
    const seUrl = `https://standardebooks.org/ebooks/${repo.replace(/_/g, "/")}`;
    const old = rec.images[repo];
    fs.mkdirSync(path.join(work, "originals"), { recursive: true });
    fs.copyFileSync(jpg, path.join(work, "originals", `${repo}.jpg`));
    const size = await sharp(jpg).metadata();
    /* --no-cut records the picture and keeps the original; --recut cuts
       it later, so the fetch keeps its pace. */
    let out = {};
    const v = !doCut ? (old ? old.v : 1) : (old ? old.v + 1 : 1);
    if (doCut) {
      if (old) removeFiles(old);
      out = await cut(jpg, repo, v, "book");
    } else if (old) {
      out = Object.fromEntries(Object.entries(old).filter(([k]) => ["v", "avif", "jpg", "thumb", "cell", "width", "height", "bytes", "tone"].includes(k)));
    }
    rec.images[repo] = {
      v,
      source: "Standard Ebooks",
      work: workTitle,
      edition: seUrl,
      repository: `https://github.com/standardebooks/${repo}`,
      commit,
      file: `https://github.com/standardebooks/${repo}/blob/${commit}/images/cover.jpg`,
      original: `${size.width}x${size.height}`,
      picture: { title: pic.title, form: pic.form, year: pic.year, artist: pic.artist },
      credit: pic.sentence,
      license: "Standard Ebooks dedicates its cover art to the public domain under CC0 1.0, and the work it is adapted from is believed to be in the US public domain (the repository's LICENSE.md and Uncopyright page).",
      alt: altFor(pic),
      ...out,
      v,
    };
    return rec.images[repo];
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/* Cut a recorded cover from the kept original: under the next v when
   it had files (a file at an address never changes), else under its
   own. Only a picture not yet cut in this layout, unless --force. */
async function recut(repo, work, rec) {
  const old = rec.images[repo];
  const jpg = path.join(work, "originals", `${repo}.jpg`);
  if (!old || !fs.existsSync(jpg)) throw new Error("no record or no kept original to cut again");
  if (old.cell && !FORCE && fs.existsSync(abs(old.cell)) && fs.existsSync(abs(old.avif))) return old;
  const had = !!old.avif;
  removeFiles(old);
  const v = had ? old.v + 1 : old.v;
  rec.images[repo] = { ...meta(old), ...(await cut(jpg, repo, v, "book")), v };
  return rec.images[repo];
}

/* The alt text names the picture briefly: its title and artist, or the
   kind of work and the artist when it has no title. */
const an = (w) => (/^[aeiou]/i.test(w) ? "an" : "a");
export function altFor(p) {
  /* "An Unknown Artist", as some colophons write it, reads as words. */
  const artist = String(p.artist || "").replace(/^(An?) Unknown Artist/, (m, a) => `${a.toLowerCase()} unknown artist`);
  const by = artist ? ` by ${artist}` : "";
  /* A long title is named by its first part ("Design for “The Magic
     Flute”" of a title that goes on for a line more). */
  let title = p.title && p.title.length > 80 ? p.title.split(/[:,;] /)[0] : p.title;
  // A first part that opens a quotation closes it ("“I Am Sir Launcelot du Lake”").
  if (title && (title.match(/“/g) || []).length > (title.match(/”/g) || []).length) title += "”";
  if (title) return `${title}, ${an(p.form)} ${p.form}${by}`;
  return `${an(p.form).replace(/^a/, "A")} ${p.form}${by}`;
}

/* ---------- Aesop ---------- */

/* Parables whose fable the illustrated books title differently. The
   value is the picture's caption in that book. Read side by side: the
   same fable in other words. */
const MATCH = {
  "The Boy Who Cried Wolf": "W:THE SHEPHERD BOY AND THE WOLF",
  "The Shepherd's Boy and the Wolf": "W:THE SHEPHERD BOY AND THE WOLF",
  "The Goose That Laid the Golden Eggs": "W:THE GOOSE AND THE GOLDEN EGG",
  "The Mice in Council": "W:BELLING THE CAT",
  "The Bear and the Travellers": "W:TWO TRAVELERS AND A BEAR",
  "The Stag at the Pool": "W:THE STAG AND HIS REFLECTION",
  "The Lion and the Three Bulls": "W:THREE BULLOCKS AND A LION",
  "The Wolf, the Mother, and Her Child": "W:THE MOTHER AND THE WOLF",
  "The Mouse, the Frog, and the Hawk": "W:THE FROG AND THE MOUSE",
  "The Ass and His Burdens": "W:THE ASS AND THE LOAD OF SALT",
  "The Grasshopper and the Owl": "W:THE OWL",
  "The Cat and the Mice": "W:THE CAT AND THE OLD RAT",
  "The Old Lion": "W:THE OLD LION AND THE FOX",
  "The Eagle and the Cocks": "W:THE FIGHTING COCKS AND THE EAGLE",
  "The Lark and the Farmer": "W:THE LARK AND HER YOUNG ONES",
  "The Fisherman and the Sprat": "W:THE FISHERMAN AND THE LITTLE FISH",
  "The Herdsman and the Lost Bull": "W:THE SHEPHERD AND THE LION",
  "The Peacock and Juno": "W:THE PEACOCK",
  "The Astronomer": "W:THE ASTROLOGER",
  "The Crow and the Swan": "W:A RAVEN AND A SWAN",
  "The Eagle, the Jackdaw, and the Shepherd": "W:THE EAGLE AND THE JACKDAW",
};
/* Pictures left out on purpose: Rackham's plate for The Blackamoor is a
   racist caricature, and the rest are ornaments without a fable. */
const SKIP = new Set(["THE BLACKAMOOR", "TITLE PAGE", "GRAPES"]);
/* Fables whose title shares its words with a different fable's picture:
   The Shepherd and the Wolf (the cub he raised) is not Winter's Wolf and
   the Shepherd, and The Hare and the Hound (the chase) is not Rackham's
   Hound and the Hare (the play). */
const NOMATCH = new Set(["The Shepherd and the Wolf", "The Hare and the Hound"]);

const EDITIONS = {
  R: {
    artist: "Arthur Rackham", year: "1912", ebook: 11339,
    book: "Aesop's Fables, translated by V. S. Vernon Jones, illustrated by Arthur Rackham (London: Heinemann; New York: Doubleday, Page, 1912)",
    license: "Published in 1912, so in the US public domain; Rackham died in 1939, so it is in the public domain wherever the term is the artist's life plus 70 years. The scan is Project Gutenberg's (ebook 11339), a faithful copy, which adds no copyright.",
  },
  W: {
    artist: "Milo Winter", year: "1919", ebook: 19994,
    book: "The Aesop for Children, with pictures by Milo Winter (Chicago: Rand McNally, 1919)",
    license: "Published in 1919 and in the US public domain since 1 January 2015. Winter died in 1956, so where the term is the artist's life plus 70 years it ends on 1 January 2027. The scan is Project Gutenberg's (ebook 19994), a faithful copy, which adds no copyright.",
  },
};

function captions(htmlFile) {
  const base = path.dirname(htmlFile);
  const s = fs.readFileSync(htmlFile, "utf8");
  const out = [];
  for (const m of s.matchAll(/<img[^>]*>/g)) {
    const src = (/src="([^"]+)"/.exec(m[0]) || [])[1];
    const alt = text((/alt="([^"]*)"/.exec(m[0]) || [])[1] || "").replace(/\s*Fable, Page.*$/i, "");
    if (!src || !alt) continue;
    /* The larger scan, where the page links one around the picture. */
    const before = s.slice(Math.max(0, m.index - 200), m.index);
    const linked = [...before.matchAll(/href="(images\/[^"]+\.(?:jpg|png))"/g)].pop();
    const file = path.join(base, linked ? linked[1] : src);
    if (fs.existsSync(file)) out.push({ alt, file, rel: path.relative(base, file) });
  }
  return out;
}

const STOP = new Set(["THE", "A", "AN", "AND", "HIS", "HER", "THEIR", "WHO", "FOR", "OF", "TO", "IN", "ITS"]);
const tokens = (s) => [...new Set(s.toUpperCase().replace(/TRAVELLER/g, "TRAVELER").replace(/[^A-Z]+/g, " ").trim().split(" ").filter((w) => w && !STOP.has(w)).map((w) => w.replace(/(ES|S)$/, "")))].sort().join(" ");
const SMALL = new Set(["and", "the", "a", "an", "of", "in", "his", "her", "with", "for", "who", "its", "as", "by", "to", "on"]);
const titleCase = (s) => s.toLowerCase().split(" ").map((w, i) => (i > 0 && SMALL.has(w) ? w : w.replace(/^([^a-z]*)([a-z])/, (_, p, c) => p + c.toUpperCase()))).join(" ");

async function aesop(rDir, wDir, rec) {
  const find = (d, n) => { const f = fs.readdirSync(d).find((x) => x.endsWith(".html")) || ""; if (!f) throw new Error(`no HTML file in ${d}`); return path.join(d, f); };
  const sets = { R: captions(find(rDir)), W: captions(find(wDir)) };
  const parables = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/parables.json"), "utf8"));
  const byCap = (ed, cap) => sets[ed].filter((x) => x.alt === cap && !SKIP.has(x.alt));
  const byTok = (ed, title) => sets[ed].filter((x) => tokens(x.alt) === tokens(title) && !SKIP.has(x.alt));
  /* The largest picture of the fable: a plate before a headpiece. */
  const area = async (x) => { const m = await sharp(x.file).metadata(); return { ...x, w: m.width, h: m.height }; };
  const best = async (list) => { const sized = await Promise.all(list.map(area)); return sized.sort((a, b) => b.w * b.h - a.w * a.h)[0] || null; };
  rec.parables = {};
  let made = 0;
  for (const p of parables) {
    let pick = null;
    if (NOMATCH.has(p.title)) continue;
    if (MATCH[p.title]) {
      const [ed, cap] = MATCH[p.title].split(":");
      pick = await best(byCap(ed, cap));
      if (pick) pick.ed = ed;
    } else {
      const r = await best(byTok("R", p.title));
      const w = await best(byTok("W", p.title));
      /* Rackham drew for this very translation; his picture is taken
         unless it is a small headpiece and Winter has a full one. */
      /* A fable typed from Winter's own book takes his picture. */
      if (w && /Aesop for Children/.test(p.source || "")) pick = { ...w, ed: "W" };
      else if (r && (Math.min(r.w, r.h) >= 300 || !w)) pick = { ...r, ed: "R" };
      else if (w) pick = { ...w, ed: "W" };
    }
    if (!pick) continue;
    const e = EDITIONS[pick.ed];
    const key = `aesop-${pick.ed === "R" ? "rackham" : "winter"}-${path.basename(pick.rel, path.extname(pick.rel)).replace(/_th$/, "").replace(/[^a-z0-9-]/gi, "")}`;
    rec.parables[p.id] = key;
    /* Cut again with --force, or when the record still has the files of
       the old layout (a JPEG and a thumbnail beside a small AVIF). */
    const old = rec.images[key];
    if (old && old.cell && !FORCE) continue;
    if (old) removeFiles(old);
    const v = old ? old.v + 1 : 1;
    const out = await cut(pick.file, key, v, "art");
    const caption = titleCase(pick.alt);
    rec.images[key] = {
      v,
      source: "Project Gutenberg",
      work: e.book,
      edition: `https://www.gutenberg.org/ebooks/${e.ebook}`,
      file: `https://www.gutenberg.org/ebooks/${e.ebook} (${pick.rel})`,
      original: `${pick.w}x${pick.h}`,
      picture: { title: caption, form: "illustration", year: e.year, artist: e.artist },
      credit: `${e.artist}'s picture for "${caption}" in ${e.book}.`,
      license: e.license,
      alt: `${e.artist}'s picture for ${caption}`,
      ...out,
    };
    made++;
  }
  /* A picture no parable takes any more is removed with its files. */
  const used = new Set(Object.values(rec.parables));
  let dropped = 0;
  for (const [k, r] of Object.entries(rec.images)) {
    if (r.source === "Standard Ebooks" || used.has(k)) continue;
    removeFiles(r);
    delete rec.images[k];
    dropped++;
  }
  console.log(`Aesop: ${Object.keys(rec.parables).length} of ${parables.length} parables have a picture; ${made} pictures cut, ${dropped} no longer used removed.`);
}

/* The list of every picture in THIRD-PARTY-NOTICES.md, between its two
   markers, from the record. */
function writeNotices(rec) {
  const file = path.join(ROOT, "THIRD-PARTY-NOTICES.md");
  const md = fs.readFileSync(file, "utf8");
  const START = "<!-- covers:start (scripts/fetch-covers.mjs --notices) -->", END = "<!-- covers:end -->";
  if (!md.includes(START) || !md.includes(END)) throw new Error("THIRD-PARTY-NOTICES.md has no covers markers");
  const line = (k, r) => {
    const p = r.picture;
    const what = `${p.title ? `"${p.title}", ` : ""}${an(p.form)} ${p.form}${p.artist ? ` by ${p.artist}` : ""}${p.year ? `, ${p.year}` : ""}`;
    return r.source === "Standard Ebooks"
      ? `- \`${k}\`: the cover of ${r.work} (${r.edition}), adapted from ${what}. From ${r.file}. CC0 1.0 (Standard Ebooks' cover art); the work it is adapted from is believed to be in the US public domain.`
      : `- \`${k}\`: ${what}, in ${r.work}. From ${r.file}. ${r.license}`;
  };
  const entries = Object.entries(rec.images);
  const body = [
    ...entries.filter(([, r]) => r.source === "Standard Ebooks").map(([k, r]) => line(k, r)),
    ...entries.filter(([, r]) => r.source !== "Standard Ebooks").map(([k, r]) => line(k, r)),
  ].join("\n");
  const out = md.slice(0, md.indexOf(START) + START.length) + "\n" + body + "\n" + md.slice(md.indexOf(END));
  fs.writeFileSync(file, out);
  console.log(`${entries.length} pictures listed in THIRD-PARTY-NOTICES.md`);
}

/* ---------- run ---------- */

async function main() {
  const rec = load();
  rec.note = "Written by scripts/fetch-covers.mjs: one record per cover picture, with its source, artist, date and license basis. `parables` maps a parable to its picture; books and stories find theirs by their Standard Ebooks repository.";
  if (process.argv.includes("--notices")) { writeNotices(rec); return; }
  const ai = process.argv.indexOf("--aesop");
  if (ai > 0) {
    await aesop(path.resolve(process.argv[ai + 1]), path.resolve(process.argv[ai + 2]), rec);
    save(rec);
    return;
  }
  const work = arg("--work");
  if (!work) throw new Error("give --work DIR, an empty folder outside the repository for the clones");
  fs.mkdirSync(work, { recursive: true });
  const only = arg("--only") ? new Set(arg("--only").split(",")) : null;
  const wanted = wantedRepos();
  const RECUT = process.argv.includes("--recut");
  const KEEP = process.argv.includes("--keep-originals");
  const original = (r) => path.join(work, "originals", `${r}.jpg`);
  /* What is to do: every repository whose cover is not cut in this
     layout (no cell yet), fetched unless its original is kept from an
     earlier run; --force, every one; --recut, every recorded one, from
     its kept original. */
  const todo = [...wanted.keys()].sort().filter((r) => (only ? only.has(r)
    : RECUT ? !!rec.images[r]
    : FORCE || !rec.images[r] || !rec.images[r].cell));
  console.log(`${wanted.size} repositories in use; ${todo.length} to do.`);
  const failed = [];
  /* The cut of one cover runs while the pause before the next fetch
     goes by, so the pace stays two seconds between requests. The
     original is deleted once cut, unless --keep-originals: a thousand
     of them are a gigabyte. */
  const cutOne = async (repo, i) => {
    try {
      const r = await recut(repo, work, rec);
      if (!KEEP) fs.rmSync(original(repo), { force: true });
      console.log(`${String(i + 1).padStart(4)} ${repo}: ${r.alt} (${r.picture.year}) ${(r.bytes.avif / 1024).toFixed(0)} KB + ${(r.bytes.cell / 1024).toFixed(1)} KB cell, ${r.tone}`);
    } catch (e) {
      failed.push(repo);
      console.log(`${String(i + 1).padStart(4)} ${repo}: CUT FAILED ${e.message.split("\n")[0]}`);
      if (/ENOSPC/.test(e.message)) { save(rec); throw e; }
    }
  };
  let pending = Promise.resolve();
  for (const [i, repo] of todo.entries()) {
    const have = fs.existsSync(original(repo)) && rec.images[repo] && !FORCE;
    if (!have && !RECUT) {
      try {
        await fetchRepo(repo, work, rec, { cut: false });
      } catch (e) {
        failed.push(repo);
        console.log(`${String(i + 1).padStart(4)} ${repo}: FAILED ${e.message.split("\n")[0]}`);
        await pending;
        await sleep(PAUSE);
        continue;
      }
      await pending;
      pending = NO_CUT ? Promise.resolve() : cutOne(repo, i);
      await sleep(PAUSE);
    } else {
      await pending;
      pending = NO_CUT ? Promise.resolve() : cutOne(repo, i);
    }
    if (i % 10 === 9) { await pending; save(rec); }
  }
  await pending;
  save(rec);
  if (failed.length) console.log(`failed: ${failed.join(" ")}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
