/* Dialogue (release 82; the full finder, release 266, plans/dialogue.md,
   DL1): passages of spoken lines from the library's books and short
   stories, a passage to a test. The build finds every exchange
   (scripts/lib/dialogue.mjs) and writes where each lies, never its
   words: DIALOGUE_SHARDS files, /data/dialogue/<n>.json, each
   { works: [{ s, k, t, a, e, x }] } (a work's slug, kind, title, author,
   count of exchanges, and passages; and for a work whose every exchange
   another work holds, `y`, where each went), a work in file
   dialogueShardOf(its slug); and /data/dialogue/index.json, { v, shards, w }, w[n] the
   count of works in file n with a passage of each length (short,
   medium, long) and of any. The words come from the chapter files the
   reader serves (/data/books/<slug>/, scripts/lib/book-parts.mjs).

   A passage in `x` is "c.p.nB": its chapter, its first paragraph, its
   count of paragraphs, and B the letter of its length (s, m, l); then
   ":k" when it is the k-th piece of one paragraph too long for a test
   ("c.p.1B:k", dialoguePieces); and a "+" when it is a later part of
   the exchange before it (a long exchange is kept whole and offered in
   parts at its natural breaks).
   Its id is "<slug>.<c>.<p>", the shape the passages of release 82 had,
   so an old link, pin or best still finds its passage (dialogueById).

   A passage as the page uses it:
     { id, kind ("book" or "story"), slug, title, author,
       ch (the chapter's index), chapter (its title, or ""),
       page (the reader's page that holds its first paragraph),
       p (that paragraph's index in the chapter), n (its paragraphs),
       k (the piece of a paragraph too long for a test, or null),
       text (its paragraphs, as the edition prints them),
       part, parts (1 and 1 for a whole exchange), nextId (the next
       part's id, or "") }

   The lengths are by characters, the paragraphs joined by a space, as
   they are typed: short under 250, medium under 500, long up to 900.

   The fair pick: a work first, then a passage in it, so a talkative
   novel never crowds out a story. A file is drawn with a weight of its
   works that have the length asked for (the index), then one of those
   works evenly, then one of its passages of that length evenly; each
   work so comes up as often as any other.

   The early scripts on the practice page (partials/practice/
   early-data.njk and typing-shell.njk) hold hand copies of the shard
   function, the passage's shape and the pick: change them together.
   Used by the build too, so it imports nothing of the browser's. */

import { pageOf } from "./book-structure.js";
import { dataUrl } from "./data-url.js";

/* 128 since December 26, 2026, from 64: the library had grown until one
   file was past the 160 KB that a phone should fetch for one passage. */
export const DIALOGUE_SHARDS = 128;
export const DIALOGUE_LENGTHS = ["short", "medium", "long"];
/* What the bar offers: the three lengths, and any of them. */
export const DIALOGUE_CHOICES = ["short", "medium", "long", "any"];
export const DIALOGUE_MIN = 80;
export const DIALOGUE_MAX = 900;
const CUTS = { short: 250, medium: 500, long: DIALOGUE_MAX + 1 };
export const BUCKET_CODE = { short: "s", medium: "m", long: "l" };
const CODE_BUCKET = { s: "short", m: "medium", l: "long" };

/* The file that holds a work's passages, by its slug. */
export function dialogueShardOf(slug) {
  let h = 2166136261;
  const s = String(slug);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % DIALOGUE_SHARDS;
}

/* "<slug>.<c>.<p>", or "<slug>.<c>.<p>:<k>" for the k-th piece of a
   long paragraph, read back; or null. */
export function parseDialogueId(id) {
  const m = /^([a-z0-9-]+)\.(\d+)\.(\d+)(?::(\d+))?$/.exec(String(id || ""));
  return m ? { slug: m[1], ch: Number(m[2]), p: Number(m[3]), k: m[4] == null ? null : Number(m[4]) } : null;
}

/* A paragraph longer than one passage, in pieces cut at the ends of its
   sentences, each as near an even share as a sentence end allows and
   none over DIALOGUE_MAX unless one sentence is (a sentence is never
   cut). A period after a title or an initial ("Mr.", "J.") ends no
   sentence. The pieces joined by a space are the paragraph. The early
   script (partials/practice/typing-shell.njk) holds a hand copy. */
const ABBR = /(?:^|[\s“‘(])(?:Mr|Mrs|Ms|Dr|St|Mme|Mlle|Messrs|Capt|Col|Gen|Lt|Sgt|Rev|Prof|Hon|Jr|Sr|Gov|Pres|Sen|Rep|No|Vol|vs|etc|[A-Z])\.$/;
export function dialoguePieces(t, max = DIALOGUE_MAX) {
  const s = String(t || "");
  if (s.length <= max) return [s];
  const ends = [];
  const re = /[.!?…][”’"')\]]*(?= [“‘"(]?[A-Z\u00C0-\u00DE])/g;
  let m;
  while ((m = re.exec(s))) {
    const at = m.index + m[0].length;
    if (m[0][0] === "." && ABBR.test(s.slice(Math.max(0, m.index - 12), m.index + 1))) continue;
    ends.push(at);
  }
  const target = s.length / Math.ceil(s.length / max);
  const out = [];
  let start = 0;
  while (s.length - start > max) {
    let best = -1;
    for (let i = 0; i < ends.length; i++) {
      const e = ends[i];
      if (e <= start) continue;
      if (e - start > max) break;
      if (best < 0 || Math.abs(e - start - target) < Math.abs(best - start - target)) best = e;
    }
    if (best < 0) for (let i = 0; i < ends.length && best < 0; i++) if (ends[i] > start) best = ends[i];
    if (best < 0) break;
    out.push(s.slice(start, best));
    start = best + 1;
  }
  out.push(s.slice(start));
  return out;
}

/* The characters a passage types: its paragraphs and a space between. */
export function dialogueChars(text) {
  const t = Array.isArray(text) ? text : [String(text || "")];
  return t.reduce((n, p, i) => n + String(p).length + (i ? 1 : 0), 0);
}
export function dialogueBucket(text) {
  const n = dialogueChars(text);
  if (n < CUTS.short) return "short";
  if (n < CUTS.medium) return "medium";
  return "long";
}
/* Is this passage one the choice asks for? "any" is any length. */
export function inDialogueBand(item, choice) {
  if (!item || !item.text) return false;
  if (!DIALOGUE_LENGTHS.includes(choice)) return true;
  return dialogueBucket(item.text) === choice;
}

/* Where the passage is in the reader: its work's page at its chapter and
   page (book-reader.njk reads #ch=<n>&page=<n>). */
export function dialogueHref(item) {
  if (!item || !item.slug) return "";
  const base = item.kind === "story" ? `/stories/${item.slug}/` : `/library/${item.slug}/`;
  return `${base}#ch=${Number(item.ch) || 0}&page=${Number(item.page) || 0}`;
}

/* A work's passages, read from its `x`: [{ c, p, n, b, k, ex, part,
   parts }], `ex` the exchange's place among the work's exchanges, `k`
   the piece of a long paragraph ("c.p.1B:k", dialoguePieces) or null.
   The list is shared: read it, never change it. */
const tokensOf = new WeakMap();
export function dialogueTokens(work) {
  if (work && typeof work === "object" && tokensOf.has(work)) return tokensOf.get(work);
  const out = [];
  let ex = -1;
  for (const tok of String((work && work.x) || "").split(" ")) {
    const m = /^(\d+)\.(\d+)\.(\d+)([sml])(?::(\d+))?(\+?)$/.exec(tok);
    if (!m) continue;
    if (!m[6] || ex < 0) ex++;
    out.push({ c: Number(m[1]), p: Number(m[2]), n: Number(m[3]), b: CODE_BUCKET[m[4]], k: m[5] == null ? null : Number(m[5]), ex, part: 1, parts: 1 });
  }
  for (let i = 1; i < out.length; i++) if (out[i].ex === out[i - 1].ex) out[i].part = out[i - 1].part + 1;
  for (let i = out.length - 1; i >= 0; i--) out[i].parts = i + 1 < out.length && out[i + 1].ex === out[i].ex ? out[i + 1].parts : out[i].part;
  /* Read once for each work (a pick reads a file's works again). */
  if (work && typeof work === "object") tokensOf.set(work, out);
  return out;
}
export const dialogueIdOf = (slug, tok) => `${slug}.${tok.c}.${tok.p}${tok.k ? `:${tok.k}` : ""}`;

/* The passage an id names in its work: the one that starts at its
   paragraph; else the one that holds it (an exchange the finder now
   reads from an earlier turn); else the nearest, in its chapter first
   (a speech the finder no longer takes). */
const farness = (t, ch, p) => Math.abs(t.c - ch) * 1e6 + Math.abs(t.p - p);
export function findInWork(work, ch, p, k = null) {
  const toks = dialogueTokens(work);
  if (!toks.length) return null;
  return toks.find((t) => t.c === ch && t.p === p && (t.k || 0) === (k || 0))
    || toks.find((t) => t.c === ch && t.p === p)
    || toks.find((t) => t.c === ch && t.p <= p && p < t.p + t.n)
    || toks.reduce((a, t) => (farness(t, ch, p) < farness(a, ch, p) ? t : a), toks[0]);
}

const COLUMN = { short: 0, medium: 1, long: 2 };
const column = (choice) => (Object.hasOwn(COLUMN, choice) ? COLUMN[choice] : 3);
const fits = (choice) => (t) => !Object.hasOwn(COLUMN, choice) || t.b === choice;

/* The fair pick, step one: a file, weighed by its works that have a
   passage of the length chosen. `r` is a number from 0 up to 1. */
export function pickShard(index, choice, r) {
  const w = (index && index.w) || [];
  const col = column(choice);
  let total = 0;
  for (const row of w) total += (row && row[col]) || 0;
  if (!total) return -1;
  let at = Math.floor(r * total);
  for (let n = 0; n < w.length; n++) {
    at -= (w[n] && w[n][col]) || 0;
    if (at < 0) return n;
  }
  return w.length - 1;
}
/* Step two: one of the file's works with that length, evenly, and one
   of its passages of that length, evenly; never `excludeId` when the
   work has another. */
export function pickInShard(shard, choice, r1, r2, excludeId = "") {
  const ok = fits(choice);
  const works = ((shard && shard.works) || []).filter((w) => dialogueTokens(w).some(ok));
  if (!works.length) return null;
  const work = works[Math.min(works.length - 1, Math.floor(r1 * works.length))];
  let toks = dialogueTokens(work).filter(ok);
  if (excludeId && toks.length > 1) toks = toks.filter((t) => dialogueIdOf(work.s, t) !== excludeId);
  const tok = toks[Math.min(toks.length - 1, Math.floor(r2 * toks.length))];
  return { work, tok };
}

const files = new Map();
function load(url) {
  if (!files.has(url)) {
    const p = fetch(url, { cache: "default" }).then((r) => {
      if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
      return r.json();
    });
    p.catch(() => files.delete(url));
    files.set(url, p);
  }
  return files.get(url);
}
const loadShard = (n) => load(`/data/dialogue/${n}.json`);

/* The passage's words, from its work's outline and the part of the work
   that holds its chapter (book-parts.mjs: a work in one small part
   carries it in the outline as `text`). */
export async function passageOf(work, tok, get = load) {
  const base = `/data/books/${encodeURIComponent(work.s)}/`;
  const outline = await get(dataUrl(`${base}index.json`));
  const info = outline && outline.chapters && outline.chapters[tok.c];
  if (!info) return null;
  const part = info.part === 0 && outline.text && outline.text.chapters ? outline.text : await get(dataUrl(`${base}${info.part}.json`));
  const raw = (part && part.chapters && part.chapters[tok.c - part.first]) || [];
  const paras = raw.map((x) => String(typeof x === "string" ? x : (x && x.text) || ""));
  let text = paras.slice(tok.p, tok.p + tok.n);
  if (text.length !== tok.n || text.some((t) => !t)) return null;
  if (tok.k != null) {
    const piece = dialoguePieces(text[0])[tok.k];
    if (!piece) return null;
    text = [piece];
  }
  const toks = dialogueTokens(work);
  const at = toks.findIndex((t) => t.c === tok.c && t.p === tok.p && t.k === tok.k);
  const next = at >= 0 && toks[at + 1] && toks[at + 1].ex === tok.ex ? toks[at + 1] : null;
  return {
    id: dialogueIdOf(work.s, tok),
    kind: work.k === "story" ? "story" : "book",
    slug: work.s,
    title: work.t || outline.title || "",
    author: work.a || outline.author || "",
    ch: tok.c,
    chapter: String(info.title || ""),
    page: Array.isArray(info.pages) && info.pages.length ? pageOf(info.pages, tok.p) : 0,
    p: tok.p,
    n: tok.n,
    k: tok.k,
    text,
    part: tok.part,
    parts: tok.parts,
    nextId: next ? dialogueIdOf(work.s, next) : "",
  };
}

/* A work's outline (/data/books/<slug>/index.json), fetched once, as
   passageOf reads it. */
export const dialogueOutline = (slug) => load(dataUrl(`/data/books/${encodeURIComponent(slug)}/index.json`));

/* A work's entry in its file, by its slug, or null (the dialogue page,
   release 267, opens a work's exchanges with it). */
export async function dialogueWork(slug) {
  const shard = await loadShard(dialogueShardOf(slug));
  return ((shard && shard.works) || []).find((w) => w && w.s === slug) || null;
}

/* A work's exchanges in order, each with its passages (one, or the parts
   of a long one): [{ ex, c, p, parts: [token, ...] }]. Their count is
   the work's `e`. */
export function dialogueExchanges(work) {
  const out = [];
  for (const t of dialogueTokens(work)) {
    const last = out[out.length - 1];
    if (last && last.ex === t.ex) last.parts.push(t);
    else out.push({ ex: t.ex, c: t.c, p: t.p, parts: [t] });
  }
  return out;
}

/* The opening sentence of a paragraph, whole, never cut (the owner,
   November 29, 2026: "text should never get cut off"): the paragraph up
   to the end of its first sentence, or all of it. A sentence ends at a
   full stop, a question or exclamation mark (with any closing marks
   after it) followed by a space and a capital, a quotation mark, a dash
   or a figure; never at a title such as "Mr." or an initial, and not
   while a speech it opened is still open, unless no later end closes
   it. The dialogue page shows it as an exchange's first words. */
const TITLE_STOP = /(?:^|[\s“‘(―—–])(?:Mr|Mrs|Ms|Messrs|Mme|Mlle|Dr|St|Mt|Jr|Sr|Col|Capt|Gen|Lt|Sgt|Rev|Prof|Hon|Gov|Sen|Rep|No|Vol|vs|etc|viz|cf|[A-Z])\.$/;
export function openingSentence(paragraph) {
  const s = String(paragraph || "");
  const end = /[.!?…]+[”’)\]]*(?=\s)/g;
  let first = "", m;
  while ((m = end.exec(s))) {
    const at = m.index + m[0].length;
    if (m[0][0] === "." && TITLE_STOP.test(s.slice(0, m.index + 1))) continue;
    if (!/^\s+[\p{Lu}“‘(\d―—–]/u.test(s.slice(at))) continue;
    const head = s.slice(0, at);
    if (!first) first = head;
    if ((head.match(/“/g) || []).length <= (head.match(/”/g) || []).length) return head;
  }
  /* No end closed the speech: the paragraph's own end, when it closes
     it, or else the first end. */
  const shut = (s.match(/“/g) || []).length <= (s.match(/”/g) || []).length;
  return shut || !first ? s : first;
}

/* One passage by its id, or null when there is none. */
export async function dialogueById(id, hop = 0) {
  const at = parseDialogueId(id);
  if (!at) return null;
  try {
    const shard = await loadShard(dialogueShardOf(at.slug));
    const work = ((shard && shard.works) || []).find((w) => w && w.s === at.slug);
    if (!work) return null;
    /* A work whose every exchange another work holds (a collection of
       stories the site also has one by one): where its passage went. */
    if (work.y && !dialogueTokens(work).length && !hop) {
      const went = String(work.y).split(" ").map((x) => x.split(">")).filter((x) => x.length === 2).map(([from, to]) => ({ c: Number(from.split(".")[0]), p: Number(from.split(".")[1]), to }));
      const hit = went.length ? went.reduce((a, x) => (farness(x, at.ch, at.p) < farness(a, at.ch, at.p) ? x : a), went[0]) : null;
      return hit ? dialogueById(hit.to, 1) : null;
    }
    const tok = findInWork(work, at.ch, at.p, at.k);
    return tok ? await passageOf(work, tok) : null;
  } catch { return null; }
}

/* One of a length, by the fair pick, never `excludeId` when there is
   another. `rand` is Math.random unless a gate gives its own. */
export async function randomDialogue(choice, excludeId, rand = Math.random) {
  let index;
  try { index = await load("/data/dialogue/index.json"); } catch { return null; }
  for (let tries = 0; tries < 6; tries++) {
    const n = pickShard(index, choice, rand());
    if (n < 0) return null;
    let shard;
    try { shard = await loadShard(n); } catch { continue; }
    const got = pickInShard(shard, choice, rand(), rand(), excludeId);
    if (!got || dialogueIdOf(got.work.s, got.tok) === excludeId) continue;
    try {
      const item = await passageOf(got.work, got.tok);
      if (item) return item;
    } catch { /* the next try */ }
  }
  return null;
}
