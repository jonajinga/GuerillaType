/* The 1911 encyclopedia's articles (release 264; notes/eb1911.md).

   The files, written by scripts/import-eb1911.mjs (lib/eb1911.js):
     /data/eb1911/index.json      { n, chars, s, l }: n articles, their
                                  characters, s the first id of each text
                                  file, and l, for each letter, its pages
                                  of the A to Z list as [first id, count]
     /data/eb1911/a/<k>.json      text file k: { <id>: article }, whole
                                  articles in id order, about SHARD_BYTES
                                  each (a longer article alone)
     /data/eb1911/az/<l>-<k>.json the A to Z list, page k of letter l:
                                  [[id, title, characters, sections,
                                  paragraphs], ...]
     /data/eb1911/titles.json     every title, for site search: the
                                  bare title when the id is its slug
                                  (eb1911/slug.js), else [id, title]
     /data/eb1911/t/<c>.json      the A to Z page's search: the rows of
                                  every article with a word in its title
                                  that starts with c (release 274)

   An article: { t (its title as printed), by (the contributor
   Wikisource credits), v, pg (volume and page where it begins in
   print; pg 0 when Wikisource does not give it), q (release 274, only
   when its pages are not yet proofread on Wikisource: 1 or 2, or 0 when
   it is set on Wikisource's own page and not from the scans), n (its
   characters), c: [[section title, [paragraph, ...]], ...] }. Its book slug is "eb:<id>" (engine/book-structure.js); the
   reader opens it at /read/?eb=<id>, the practice page types it at
   /practice/?book=eb:<id>, the opening paragraph alone with &ch=0&p=p0. */

import { EB_ID } from "../engine/book-structure.js";
import { durationText, typeMinutes } from "../util/time-text.js";
import { dataUrl } from "../engine/data-url.js";

export const isEbId = (id) => typeof id === "string" && id.length <= 120 && EB_ID.test(id);
export const EB_CREDIT = "Encyclopedia Britannica, 1911";
export const WS_BASE = "https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/";

const json = (url) => fetch(url, { cache: "default" }).then((r) => {
  if (!r.ok) throw Object.assign(new Error(`${url}: HTTP ${r.status}`), { kind: "offline" });
  return r.json();
});
const files = new Map();
function once(url) {
  if (!files.has(url)) {
    const p = json(url);
    p.catch(() => files.delete(url));
    files.set(url, p);
  }
  return files.get(url);
}
export const loadIndex = () => once(dataUrl("/data/eb1911/index.json"));

/* The text file that would hold an id: the last whose first id is not
   after it. */
export function shardOf(firsts, id) {
  let lo = 0, hi = firsts.length - 1, at = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (firsts[mid] <= id) { at = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return at;
}

/* The article, in the book format the reader and the practice page
   read, or null when there is none by that id. Throws (kind "offline")
   when its file cannot be had. */
export async function loadArticle(id) {
  if (!isEbId(id)) return null;
  const idx = await loadIndex();
  const file = await once(dataUrl(`/data/eb1911/a/${shardOf(idx.s, id)}.json`));
  const a = file && Object.prototype.hasOwnProperty.call(file, id) ? file[id] : null;
  if (!a || !Array.isArray(a.c)) return null;
  return {
    id,
    title: a.t,
    by: a.by || "",
    volume: a.v,
    page: a.pg,
    chars: a.n,
    chapters: a.c.map(([title, paras], i) => ({ title: a.c.length > 1 ? title : "", paragraphs: paras.map((text, k) => ({ id: `p${k}`, text })) })),
  };
}

/* The line under an article's title: what it is from, and who wrote it. */
export function ebByline(a) {
  if (!a) return "";
  return [EB_CREDIT, a.by ? `by ${a.by}` : ""].filter(Boolean).join(" · ");
}
/* Where it is on Wikisource, the transcription it is typed from. */
export const ebSourceUrl = (a) => WS_BASE + encodeURIComponent(String((a && a.title) || "").replace(/ /g, "_")).replace(/%2C/g, ",").replace(/%28/g, "(").replace(/%29/g, ")");

export const ebReadUrl = (id, ch) => `/read/?eb=${encodeURIComponent(id)}${ch ? `&ch=${ch}` : ""}`;
export const ebPracticeUrl = (id) => `/practice/?book=${encodeURIComponent(`eb:${id}`)}`;
export const ebOpeningUrl = (id) => `/practice/?book=${encodeURIComponent(`eb:${id}`)}&ch=0&p=p0`;

/* How long an article takes to type: "about 40 minutes", at `wpm`. */
export const ebLength = (chars, wpm) => durationText(typeMinutes(chars, wpm));

/* A random article, for the mode: a page of the A to Z list drawn in
   proportion to its size, and an article on it. */
export async function randomArticleId(rand = Math.random) {
  const idx = await loadIndex();
  const pages = [];
  let total = 0;
  for (const [l, list] of Object.entries(idx.l || {})) list.forEach(([, n], k) => { pages.push([l, k, n]); total += n; });
  if (!total) return null;
  let r = rand() * total;
  let pick = pages[pages.length - 1];
  for (const p of pages) { if (r < p[2]) { pick = p; break; } r -= p[2]; }
  const rows = await once(dataUrl(`/data/eb1911/az/${pick[0]}-${pick[1]}.json`));
  if (!Array.isArray(rows) || !rows.length) return null;
  return rows[Math.min(rows.length - 1, Math.floor(rand() * rows.length))][0];
}
