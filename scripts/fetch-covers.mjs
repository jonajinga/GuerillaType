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

   Each picture is written as one size and one thumbnail:

     src/assets/img/covers/<key>-<v>.avif         the picture on its page
     src/assets/img/covers/<key>-<v>.jpg          for a browser without AVIF
     src/assets/img/covers/thumbs/<key>-<v>.webp  the thumbnail in a list

   A book or story cover is 2 by 3, shown 120 by 180 on its page and 32
   by 48 in a list: 240 by 360 (the JPEG 180 by 270) and a thumbnail of
   64 by 96. An Aesop picture keeps its own shape, shown at most 200
   wide or high: inside 400 by 400 (the JPEG 300), and its thumbnail is
   a square of 80 for a list's 40. Stories
   from one collection share its cover, so a picture is stored once.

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
const RECORDS = path.join(ROOT, "scripts/lib/covers.json");
const UA = "GuerillaType-covers/1.0";
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const FORCE = process.argv.includes("--force");
const PAUSE = Number(arg("--pause") || 2000);
sharp.cache(false);

export const BOOK = { w: 240, h: 360, jpg: [180, 270], thumb: [64, 96] };
export const ART = { box: 400, jpg: 300, thumb: [80, 80] };

const load = () => (fs.existsSync(RECORDS) ? JSON.parse(fs.readFileSync(RECORDS, "utf8")) : { images: {}, parables: {} });
function save(rec) {
  const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
  fs.writeFileSync(RECORDS, JSON.stringify({ note: rec.note, images: sorted(rec.images), parables: sorted(rec.parables) }, null, 1) + "\n");
}
const files = (key, v) => ({
  avif: `/assets/img/covers/${key}-${v}.avif`,
  jpg: `/assets/img/covers/${key}-${v}.jpg`,
  thumb: `/assets/img/covers/thumbs/${key}-${v}.webp`,
});
const abs = (url) => path.join(ROOT, "src", url);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (html) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/⁠/g, "").trim();

/* Write the three files of one picture from a sharp-readable input. */
async function cut(input, key, v, shape) {
  const f = files(key, v);
  fs.mkdirSync(path.join(OUT, "thumbs"), { recursive: true });
  const base = await sharp(input, { limitInputPixels: false }).rotate().toColorspace("srgb").toBuffer();
  let w, h;
  if (shape === "book") {
    [w, h] = [BOOK.w, BOOK.h];
    await sharp(base).resize(w, h, { fit: "cover", position: "centre", kernel: "lanczos3" }).avif({ quality: 50, effort: 6, chromaSubsampling: "4:2:0" }).toFile(abs(f.avif));
    await sharp(base).resize(BOOK.jpg[0], BOOK.jpg[1], { fit: "cover", position: "centre" }).jpeg({ quality: 68, mozjpeg: true, progressive: true }).toFile(abs(f.jpg));
    await sharp(base).resize(BOOK.thumb[0], BOOK.thumb[1], { fit: "cover", position: "centre" }).webp({ quality: 62, effort: 6 }).toFile(abs(f.thumb));
  } else {
    const m = await sharp(base).metadata();
    const scale = Math.min(1, ART.box / Math.max(m.width, m.height));
    [w, h] = [Math.round(m.width * scale), Math.round(m.height * scale)];
    const js = Math.min(1, ART.jpg / Math.max(m.width, m.height));
    /* A dense color plate is brought under the budget (36 KB, under the
       gate's 40) by a lower quality, a step at a time. */
    const sized = await sharp(base).resize(w, h, { kernel: "lanczos3" }).toBuffer();
    for (let q = 50; ; q -= 4) {
      const buf = await sharp(sized).avif({ quality: q, effort: 6, chromaSubsampling: "4:2:0" }).toBuffer();
      if (buf.length <= 36 * 1024 || q <= 30) { fs.writeFileSync(abs(f.avif), buf); break; }
    }
    await sharp(base).resize(Math.round(m.width * js), Math.round(m.height * js)).flatten({ background: "#ffffff" }).jpeg({ quality: 68, mozjpeg: true, progressive: true }).toFile(abs(f.jpg));
    await sharp(base).resize(ART.thumb[0], ART.thumb[1], { fit: "cover", position: sharp.strategy.attention }).webp({ quality: 62, effort: 6 }).toFile(abs(f.thumb));
  }
  const bytes = Object.fromEntries(Object.entries(f).map(([k, u]) => [k, fs.statSync(abs(u)).size]));
  return { ...f, width: w, height: h, bytes };
}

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
  const m = /The cover page is adapted from([\s\S]*?)(?:The cover and title pages|<\/p>)/.exec(xhtml);
  if (!m) return null;
  const raw = m[1];
  const sentence = ("The cover page is adapted from " + text(raw)).replace(/\s+\./g, ".").replace(/\s+,/g, ",").trim();
  const titleM = /^\s*(?:<br\/>\s*)?<i[^>]*>([\s\S]*?)<\/i>/.exec(raw);
  const title = titleM ? text(titleM[1]) : "";
  const after = titleM ? raw.slice(titleM.index + titleM[0].length) : raw;
  const formM = /\ban?\s+((?:[a-z-]+\s+){0,3}?)(painting|illustration|drawing|photograph|print|engraving|etching|lithograph|woodcut|poster|watercolor|watercolour|sketch|mural|fresco|pastel|tapestry|miniature|book cover|cover|sculpture|statue|relief|mosaic|woodblock print|frontispiece|plate|cartoon|map|design|study|portrait|panel|fan)\b/i.exec(text(after));
  const form = formM ? (formM[1] + formM[2]).trim().toLowerCase() : "picture";
  /* "in 1911", "circa 1880", "between 1630 and 1640", "in the 1890s". */
  const whenM = /\b(?:completed|painted|drawn|taken|published|made|created|engraved|printed|designed|dated)\s+(.*?)\s+by\b/.exec(text(after));
  const year = whenM ? whenM[1].replace(/^(in|on|around)\s+/, "").replace(/^circa\s+/, "about ").replace(/^c\.\s*/, "about ") : "";
  const byM = /\bby\s*(?:<br\/>)?\s*([\s\S]*?)\.?\s*(?:<br\/>\s*)?$/.exec(after.split(/<br\/>\s*The cover/)[0]);
  let artist = byM ? text(byM[1]).replace(/\.$/, "").replace(/^(An?) Unknown Artist/, "$1 unknown artist") : "";
  if (!byM || /^(an?|the)\s/i.test(artist) && !/\bby\b/.test(text(after))) artist = "";
  return { title, form, year, artist, sentence };
}

async function fetchRepo(repo, work, rec) {
  if (process.argv.includes("--recut")) return recut(repo, work, rec);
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
    const v = old ? (FORCE ? old.v + 1 : old.v) : 1;
    fs.mkdirSync(path.join(work, "originals"), { recursive: true });
    fs.copyFileSync(jpg, path.join(work, "originals", `${repo}.jpg`));
    const meta = await sharp(jpg).metadata();
    const out = await cut(jpg, repo, v, "book");
    rec.images[repo] = {
      v,
      source: "Standard Ebooks",
      work: workTitle,
      edition: seUrl,
      repository: `https://github.com/standardebooks/${repo}`,
      commit,
      file: `https://github.com/standardebooks/${repo}/blob/${commit}/images/cover.jpg`,
      original: `${meta.width}x${meta.height}`,
      picture: { title: pic.title, form: pic.form, year: pic.year, artist: pic.artist },
      credit: pic.sentence,
      license: "Standard Ebooks dedicates its cover art to the public domain under CC0 1.0, and the work it is adapted from is believed to be in the US public domain (the repository's LICENSE.md and Uncopyright page).",
      alt: altFor(pic),
      ...out,
    };
    return rec.images[repo];
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/* Cut a recorded cover again from the kept original, under the next v. */
async function recut(repo, work, rec) {
  const old = rec.images[repo];
  const jpg = path.join(work, "originals", `${repo}.jpg`);
  if (!old || !fs.existsSync(jpg)) throw new Error("no record or no kept original to cut again");
  for (const k of ["avif", "jpg", "thumb"]) fs.rmSync(abs(old[k]), { force: true });
  rec.images[repo] = { ...old, ...(await cut(jpg, repo, old.v, "book")) };
  return rec.images[repo];
}

/* The alt text names the picture briefly: its title and artist, or the
   kind of work and the artist when it has no title. */
const an = (w) => (/^[aeiou]/i.test(w) ? "an" : "a");
export function altFor(p) {
  /* "An Unknown Artist", as some colophons write it, reads as words. */
  const artist = String(p.artist || "").replace(/^(An?) Unknown Artist/, (m, a) => `${a.toLowerCase()} unknown artist`);
  const by = artist ? ` by ${artist}` : "";
  if (p.title) return `${p.title}, ${an(p.form)} ${p.form}${by}`;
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
    if (rec.images[key] && !FORCE) continue;
    const old = rec.images[key];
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
    for (const f of ["avif", "jpg", "thumb"]) fs.rmSync(abs(r[f]), { force: true });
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
  const todo = [...wanted.keys()].sort().filter((r) => (only ? only.has(r) : FORCE || RECUT ? !!(rec.images[r] || FORCE) : !rec.images[r]));
  console.log(`${wanted.size} repositories in use; ${todo.length} to fetch.`);
  const failed = [];
  for (const [i, repo] of todo.entries()) {
    try {
      const r = await fetchRepo(repo, work, rec);
      console.log(`${String(i + 1).padStart(3)} ${repo}: ${r.alt} (${r.picture.year}) ${(r.bytes.avif / 1024).toFixed(0)}+${(r.bytes.jpg / 1024).toFixed(0)}+${(r.bytes.thumb / 1024).toFixed(1)} KB`);
      save(rec);
    } catch (e) {
      failed.push(repo);
      console.log(`${String(i + 1).padStart(3)} ${repo}: FAILED ${e.message.split("\n")[0]}`);
    }
    if (!RECUT) await sleep(PAUSE);
  }
  if (failed.length) console.log(`failed: ${failed.join(" ")}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
