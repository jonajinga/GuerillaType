/* Ask the guide (plans/live-help.md, L1): the words of a passage and of
   a question, made into the same terms, so the build's index
   (scripts/lib/guide-index.mjs) and the account service's search
   (workers/api/src/help/index-read.ts) can never disagree. Plain data
   and plain functions, with no imports, so the build, the Worker and a
   gate all read this one file.

   The fold is search's own (search-core.js, low): lower case, curly
   quotes and long dashes read as plain keys, accents dropped.
   check-guide compares the two on a sample, so a change to one shows. */

const ASCII = /^[\x00-\x7f]*$/;
export const fold = (s) => {
  const t = String(s || "").toLowerCase();
  if (ASCII.test(t)) return t.indexOf("--") < 0 ? t : t.replace(/-{2,}/g, "-");
  return t.replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, "\"")
    .replace(/[‐-―−⸺⸻]/g, "-").replace(/-{2,}/g, "-")
    .normalize("NFD").replace(/[̀-ͯ]/g, "");
};

/* Words too common to tell one passage from another. */
export const STOP = new Set((
  "a about above after again all am an and any are as at be because been before being below between both but by " +
  "can could did do does doing done down during each few for from further had has have having he her here hers him his " +
  "how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours " +
  "out over own same she should so some such than that the their theirs them then there these they this those through " +
  "to too under until up very was we were what when where which while who whom why will with would you your yours " +
  "get gets got make makes made use used using way thing things one ones also there's it's i'm don't can't does doesn't"
).split(" "));

/* A light strip of endings, enough that "lessons" meets "lesson" and
   "typing" meets "type", and never so much that two words collide
   often. Short words are kept whole. */
export function stem(w) {
  if (w.length <= 3) return w;
  if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
  if (w.endsWith("ing") && w.length > 5) { const s = w.slice(0, -3); return s.endsWith(s.slice(-1).repeat(2)) ? s.slice(0, -1) : s; }
  if (w.endsWith("ed") && w.length > 4) { const s = w.slice(0, -2); return s.endsWith(s.slice(-1).repeat(2)) ? s.slice(0, -1) : s; }
  if (w.endsWith("es") && /(ss|sh|ch|x|z)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us") && !w.endsWith("is")) return w.slice(0, -1);
  return w;
}

/* "type" and "typing" stem to "typ" and "type"; a trailing "e" is
   dropped after the strip so both meet. */
const norm = (s) => (s.length > 4 && s.endsWith("e") ? s.slice(0, -1) : s);

/* The terms of a piece of text, in order, repeats kept. */
export function termsOf(text) {
  const out = [];
  for (const raw of fold(text).split(/[^a-z0-9']+/)) {
    const w = raw.replace(/^'+|'+$/g, "").replace(/'s$/, "");
    if (!w || w.length < 2 || STOP.has(w) || /^\d+$/.test(w) && w.length > 4) continue;
    out.push(norm(stem(w)));
  }
  return out;
}

/* The id a heading gets on the page when it has none of its own:
   auto-toc.js, slugify(). check-anchors pins the same line. */
export const slugify = (s) => String(s || "").toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");

/* The pages the index may hold: an allow list, never a deny list, so a
   new page of the founder's own can never leak in. Each is a path in the
   built site. Settings' words come from settings-copy.js instead, since
   the built Settings page shows a name and a value only.

   The guide is not here: its words are in its articles, and
   scripts/guide-index.mjs adds each article's address from the list the
   build writes (/data/guide/articles.json, from src/_data/guideWiki.js).
   The guide's front page, its topics and A to Z are lists, not answers,
   and /guide/all/ holds every article's words a second time, so none of
   them is read. */
export const ALLOWED_PAGES = ["/privacy/", "/changelog/", "/lessons/", "/terms/"];

/* The terms in parts (release W6 of the guide as a wiki): the table of
   terms is kept apart from the index, in TERM_FILES files, and a term is
   in the file this names: a plain hash of its letters, the same in the
   build and in the account service, which reads only the files of a
   question's own terms. */
export const TERM_FILES = 16;
export const termFile = (term, files = TERM_FILES) => {
  let h = 2166136261;
  for (let i = 0; i < term.length; i++) { h ^= term.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % files;
};

/* The passages that best match a question: the sum, over the question's
   terms, of each passage's weight for the term times how rare the term
   is, with a bonus for each further term of the question the passage
   holds. Returns [{ i, score }], best first, at most `top`. */
/* What's new holds every old change in its words of the day, so a
   page that says how things are now comes first. */
export const PAGE_WEIGHT = { "/changelog/": 0.5 };
const weightOf = (url) => PAGE_WEIGHT[String(url || "").split("#")[0]] ?? 1;

export function rank(index, question, top = 5) {
  const n = index.passages.length || 1;
  const qs = [...new Set(termsOf(question))];
  const score = new Map(), hits = new Map();
  for (const t of qs) {
    const list = index.terms[t];
    if (!list) continue;
    const df = list.length / 2;
    const idf = Math.log(1 + n / df);
    for (let k = 0; k < list.length; k += 2) {
      const i = list[k];
      score.set(i, (score.get(i) || 0) + Math.log(1 + list[k + 1]) * idf);
      hits.set(i, (hits.get(i) || 0) + 1);
    }
  }
  return [...score].map(([i, s]) => ({ i, score: s * (1 + 0.3 * ((hits.get(i) || 1) - 1)) * weightOf(index.passages[i] && index.passages[i].url) }))
    .sort((a, b) => b.score - a.score || a.i - b.i).slice(0, top);
}

/* Under this score the best passage is not an answer: the service says
   it could not find one, and calls no model. */
export const FLOOR = 4;

/* The index as it is sent, and as it is read (December 24, 2026). Each
   page's address and title were said again for every one of its passages,
   which was most of the file. They are now said once: `pages` holds
   { url, title, list }, and an entry of the list is a passage's heading
   when its id is the heading's own (slugify), or [id, heading] when it is
   not, with "" for the top of the page. The passages keep their order.
   openPages gives them back; an index that already lists its passages is
   returned as it is. */
export function foldPages(passages) {
  const pages = [];
  for (const { url, title, heading } of passages) {
    const at = url.indexOf("#"), path = at < 0 ? url : url.slice(0, at), id = at < 0 ? "" : url.slice(at + 1);
    let page = pages[pages.length - 1];
    if (!page || page.url !== path || page.title !== title) pages.push(page = { url: path, title, list: [] });
    page.list.push(id && id === slugify(heading) ? heading : [id, heading]);
  }
  return pages;
}
export function openPages(index) {
  if (!index || !Array.isArray(index.pages)) return index;
  const { pages, ...rest } = index;
  return { ...rest, passages: pages.flatMap((p) => p.list.map((e) => {
    const [id, heading] = typeof e === "string" ? [slugify(e), e] : e;
    return { url: id ? p.url + "#" + id : p.url, title: p.title, heading };
  })) };
}
