/* Reading the 1911 encyclopedia from a download of English Wikisource
   (release 274; scripts/import-eb1911.mjs --dump; notes/eb1911.md).

   Wikisource publishes its whole text as a "multistream" bzip2 file:
   many bzip2 streams laid end to end, each of which decompresses
   alone, and an index whose lines say "offset:page id:title". This
   reads the index, picks the streams that hold the pages wanted (the
   encyclopedia's articles, and the scanned pages of its 29 volumes in
   the Page: namespace), and decompresses only those, with the system's
   bzip2, a few at a time. Nothing is fetched from the network.

   Out, under .cache/eb1911/dump/ (git ignores .cache), keyed by the
   download's size and date so a newer download is read afresh:
     articles.json  { title: wikitext } of every article, redirects left
                    out, and { title: target } for the redirects in
                    redirects.json
     pages.json     { "Page:EB1911 - Volume 01.djvu/50": wikitext }, and
                    the volumes' Index: pages, whose page lists give each
                    scan its printed page number
     templates.json { "EB1911 TAs": wikitext } of the encyclopedia's own
                    templates, for the ones that sign an article with a
                    contributor's initials
   The downloads are data: this file reads them and runs nothing from
   them. */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

export const ARTICLE_PREFIX = "1911 Encyclopædia Britannica/";
export const PAGE_PREFIX = "Page:EB1911 - Volume ";
export const INDEX_PREFIX = "Index:EB1911 - Volume ";
export const TEMPLATE_PREFIX = "Template:EB1911 ";

const wanted = (t) => t.startsWith(ARTICLE_PREFIX) || t.startsWith(PAGE_PREFIX) || t.startsWith(INDEX_PREFIX) || t.startsWith(TEMPLATE_PREFIX);

/* bzip2 -dc of a file or of a buffer, as a stream of text. */
function bunzip(input) {
  const child = spawn("bzip2", ["-dc"], { stdio: ["pipe", "pipe", "inherit"] });
  if (Buffer.isBuffer(input)) { child.stdin.end(input); }
  else fs.createReadStream(input).pipe(child.stdin);
  return child;
}

/* The index: every distinct stream offset in order, and the offsets of
   the streams holding the pages wanted. */
export async function readIndex(indexPath) {
  const child = bunzip(indexPath);
  const rl = createInterface({ input: child.stdout, crlfDelay: Infinity });
  const all = [];
  const need = new Set();
  let last = -1;
  for await (const line of rl) {
    const a = line.indexOf(":");
    const b = line.indexOf(":", a + 1);
    if (a < 0 || b < 0) continue;
    const off = Number(line.slice(0, a));
    if (off !== last) { all.push(off); last = off; }
    if (wanted(line.slice(b + 1))) need.add(off);
  }
  return { all, need: [...need].sort((x, y) => x - y) };
}

const ENT = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
const unxml = (s) => s.replace(/&(lt|gt|amp|quot|apos|#\d+|#x[0-9a-fA-F]+);/g, (m, e) =>
  e[0] === "#" ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e]);

/* The pages in one decompressed stream: { title, ns, redirect, text }. */
export function pagesOf(xml) {
  const out = [];
  for (const chunk of xml.split("<page>").slice(1)) {
    const title = unxml((/<title>([^<]*)<\/title>/.exec(chunk) || [])[1] || "");
    const ns = Number((/<ns>(-?\d+)<\/ns>/.exec(chunk) || [])[1]);
    const red = /<redirect title="([^"]*)"/.exec(chunk);
    const m = /<text\b[^>]*?(?:\/>|>([\s\S]*?)<\/text>)/.exec(chunk);
    out.push({ title, ns, redirect: red ? unxml(red[1]) : null, text: m && m[1] ? unxml(m[1]) : "" });
  }
  return out;
}

/* Decompresses the streams at `offsets` (each runs to the next offset
   in `all`, or the end of the file) and calls take(page) for each page
   in them, `jobs` at a time. */
export async function readStreams(dumpPath, all, offsets, take, { jobs = 4, onProgress } = {}) {
  const size = fs.statSync(dumpPath).size;
  const next = new Map();
  for (let i = 0; i < all.length; i++) next.set(all[i], i + 1 < all.length ? all[i + 1] : size);
  const fd = fs.openSync(dumpPath, "r");
  let at = 0, done = 0;
  const one = (off) => new Promise((resolve, reject) => {
    const len = next.get(off) - off;
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, off);
    const child = bunzip(buf);
    const parts = [];
    child.stdout.on("data", (d) => parts.push(d));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) return reject(new Error(`bzip2 failed on the stream at ${off}`));
      for (const p of pagesOf(Buffer.concat(parts).toString("utf8"))) take(p);
      resolve();
    });
  });
  const worker = async () => {
    while (at < offsets.length) {
      const off = offsets[at++];
      await one(off);
      done++;
      if (onProgress && done % 500 === 0) onProgress(done, offsets.length);
    }
  };
  try { await Promise.all(Array.from({ length: jobs }, worker)); } finally { fs.closeSync(fd); }
}

/* The encyclopedia's articles and pages from the download, from the
   cache when it has been read before. */
export async function loadDump(dumpPath, indexPath, cacheDir) {
  const st = fs.statSync(dumpPath);
  const dir = path.join(cacheDir, "dump", `${st.size}-${Math.round(st.mtimeMs)}`);
  const files = ["articles.json", "redirects.json", "pages.json", "templates.json"].map((f) => path.join(dir, f));
  if (files.every((f) => fs.existsSync(f))) {
    const [articles, redirects, pages, templates] = files.map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
    return { articles, redirects, pages, templates, dir };
  }
  fs.mkdirSync(dir, { recursive: true });
  /* Which download it was, for the import's report. */
  fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify({ file: path.basename(dumpPath), bytes: st.size }));
  const { all, need } = await readIndex(indexPath);
  console.log(`dump: ${need.length} of ${all.length} streams hold the encyclopedia`);
  const articles = {}, redirects = {}, pages = {}, templates = {};
  await readStreams(dumpPath, all, need, (p) => {
    if (p.ns === 0 && p.title.startsWith(ARTICLE_PREFIX)) {
      const t = p.title.slice(ARTICLE_PREFIX.length);
      if (p.redirect) redirects[t] = p.redirect; else articles[t] = p.text;
    } else if (p.ns === 10 && p.title.startsWith(TEMPLATE_PREFIX)) {
      templates[p.title.slice("Template:".length)] = p.redirect ? `#REDIRECT [[${p.redirect}]]` : p.text;
    } else if ((p.ns === 104 && p.title.startsWith(PAGE_PREFIX)) || (p.ns === 106 && p.title.startsWith(INDEX_PREFIX))) pages[p.title] = p.text;
  }, { onProgress: (d, n) => console.log(`  ${d} of ${n} streams`) });
  const sorted = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
  fs.writeFileSync(files[0], JSON.stringify(sorted(articles)));
  fs.writeFileSync(files[1], JSON.stringify(sorted(redirects)));
  fs.writeFileSync(files[2], JSON.stringify(sorted(pages)));
  fs.writeFileSync(files[3], JSON.stringify(sorted(templates)));
  return { articles, redirects, pages, templates, dir };
}
