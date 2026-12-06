/* Site search's pure parts: the fold, the scoring and the texts' index,
   with no page in them. search-worker.js runs them off the page's
   thread (owner, 17 November 2026: "Search still takes too long on
   second key press"); search.js uses them for its own pages, and for
   everything where a module worker cannot run. */

import { ebSlug } from "./eb1911/slug.js";

/* A loose match (letters in order, not side by side) is tried only on a
   field this short: on a sentence nearly any word would match. */
const LOOSE_MAX = 40;

/* Lower case, and literature's own characters read as their plain
   keys, so "dont" finds "don’t", "cafe" finds "café" and "ago--never"
   finds "ago—never" (plans/copy.md, Typography). Index and query go
   through the same fold. */
/* Plain ASCII, most of the library, needs only its case and its double
   hyphens: the rest of the fold (and NFD, the slow part, over ~13,000
   texts when they arrive) is for text with other characters. */
const ASCII = /^[\x00-\x7f]*$/;
export const low = (s) => {
  const t = String(s || "").toLowerCase();
  if (ASCII.test(t)) return t.indexOf("--") < 0 ? t : t.replace(/-{2,}/g, "-");
  return t.replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, "\"")
    .replace(/[‐-―−⸺⸻]/g, "-").replace(/-{2,}/g, "-")
    .normalize("NFD").replace(/[̀-ͯ]/g, "");
};
const short = (t, n) => {
  const s = String(t || "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s;
};

/* ---------------------------------------------------------------- *
 * The entries                                                        *
 * ---------------------------------------------------------------- */
/* One entry per result: what it shows (title, a line saying what it is,
   and on the search page a short excerpt), where it goes, and the
   fields it is matched on, each [text in lower case, weight, loose?]. */
export const pageEntry = (p) => ({
  kind: "Page", title: p.title, sub: p.section || "", url: p.url, alias: !!p.alias,
  f: [[low(p.title), 1, true], [low(p.section), 0.5, true]], kw: low(p.keywords),
});

const TOPIC_NAMES = { space: "Space", body: "The human body", animals: "Animals", plants: "Plants", earth: "The earth and weather", oceans: "Oceans", physics: "Physics", chemistry: "Chemistry", numbers: "Numbers and mathematics", language: "Language and words", inventions: "Inventions", geography: "Geography" };
/* The quotes from the quotes list's own rows (src/quotes-list-data.njk),
   which are lighter than every quote's record: a passage, a quote of 400
   characters or more, comes as its opening. */
export function quoteRows(data) {
  const authors = (data && Array.isArray(data.authors)) ? data.authors : [];
  const rows = (data && Array.isArray(data.rows)) ? data.rows : [];
  return rows.filter((r) => Array.isArray(r) && r[0] && r[1]).map((r) => ({ id: r[0], text: String(r[1]), author: (authors[r[2]] || [""])[0], source: r[3] || "" }));
}
export function* textEntries({ quotes, library, stories, speeches, idioms, parables, poetry, songs, rhymes = [], twisters = [], selftalk = [], facts = [], letters = [], myths = [], authors = [], encyclopedia = [] }) {
  /* An author with an entry on /authors/ (/data/authors.json: [slug,
     name, what there is by them]), ahead of their works when the name
     is what was typed. */
  for (const a of authors) if (Array.isArray(a) && a[0] && a[1]) yield ({
    kind: "Author", title: a[1], sub: a[2] || "", url: `/authors/?a=${encodeURIComponent(a[0])}`,
    f: [[low(a[1]), 1, true]], mult: 1.1,
  });
  const by = (...parts) => parts.filter(Boolean).join(" · ");
  /* sub: what it is beyond its kind (an author and a year, a source, a
     meaning); the dialog puts the kind in front, the page's groups say it. */
  /* A quote has no page of its own (notes/quotes.md): it opens in the
     reader, by its id. Its work is searched with its author. */
  for (const q of quotes) yield ({
    kind: "Quote", title: q.text, sub: by(q.author, q.source), url: `/read/?quote=${encodeURIComponent(q.id)}`,
    f: [[low(q.text), 1, false], [low(q.author), 1, true], [low(q.source), 0.6, true]], mult: 0.7,
  });
  /* A book's author alone: the index's "year" is often the date Project
     Gutenberg released the e-text, not when the book came out (the book
     page takes its year from _data/bookMeta.js). */
  for (const b of library) yield ({
    kind: "Book", title: b.title, sub: b.author || "", url: `/library/${encodeURIComponent(b.slug)}/`,
    f: [[low(b.title), 1, true], [low(b.author), 1, true]],
  });
  for (const s of stories) yield ({
    kind: "Story", title: s.title, sub: [s.author, s.year].filter(Boolean).join(" · "), url: `/stories/${encodeURIComponent(s.slug)}/`,
    f: [[low(s.title), 1, true], [low(s.author), 1, true]],
  });
  /* A speech by its title, its speaker, its year and its occasion
     ("Washington's Birthday", "the dedication of ..."). */
  for (const s of speeches) yield ({
    kind: "Speech", title: s.title, sub: [s.author, s.year].filter(Boolean).join(" · "), body: s.occasion || "", url: `/speeches/${encodeURIComponent(s.slug)}/`,
    f: [[low(s.title), 1, true], [low(s.author), 1, true], [low(s.year), 0.8, false], [low(s.occasion), 0.5, false], [low(s.kind), 0.4, false]],
  });
  for (const p of poetry) yield ({
    kind: "Poem", title: p.title, sub: by(p.author, p.year), body: short(p.text, 200), url: `/poetry/${encodeURIComponent(p.id)}/`,
    f: [[low(p.title), 1, true], [low(p.author), 1, true], [low(p.text), 0.3, false]],
  });
  /* A song has no page of its own: it opens in the reader. Its first
     line is matched as its words are (/data/songs.json has no more). */
  for (const s of songs) yield ({
    kind: "Song", title: s.title, sub: by(s.writer, s.year), body: s.first || "", url: `/read/?song=${encodeURIComponent(s.id)}`,
    f: [[low(s.title), 1, true], [low(s.writer), 0.8, true], [low(s.first), 0.6, false]],
  });
  /* An article of the 1911 encyclopedia (release 264) opens in the
     reader too, found by its title (/data/eb1911/titles.json: since
     release 274 the bare title, whose slug is the article's id, or
     [id, title] where the two differ; eb1911/slug.js). */
  for (const r of encyclopedia) {
    const [id, title] = typeof r === "string" ? [ebSlug(r), r] : Array.isArray(r) ? r : [];
    if (id && title) yield ({
      kind: "Encyclopedia article", title, sub: "The 1911 encyclopedia", url: `/read/?eb=${encodeURIComponent(id)}`,
      f: [[low(title), 1, true]], mult: 0.8,
    });
  }
  /* A self-talk line and a fact open in the reader too, found by their
     words (/data/self-talk.json, /data/facts.json). */
  for (const l of selftalk) yield ({
    kind: "Self-talk", title: l.text, sub: by(l.writer, l.work), url: `/read/?selftalk=${encodeURIComponent(l.id)}`,
    f: [[low(l.text), 1, false], [low(l.writer), 0.8, true], [low(l.work), 0.5, true]], mult: 0.7,
  });
  for (const f of facts) yield ({
    kind: "Fact", title: f.text, sub: TOPIC_NAMES[f.topic] || "", url: `/read/?fact=${encodeURIComponent(f.id)}`,
    f: [[low(f.text), 1, false]], mult: 0.7,
  });
  /* A rhyme and a tongue twister likewise (notes/rhymes.md). */
  for (const s of rhymes) yield ({
    kind: "Rhyme", title: s.title, sub: by(s.writer, s.year), body: s.first || "", url: `/read/?rhyme=${encodeURIComponent(s.id)}`,
    f: [[low(s.title), 1, true], [low(s.writer), 0.8, true], [low(s.first), 0.6, false]],
  });
  for (const s of twisters) yield ({
    kind: "Tongue twister", title: s.title, sub: by(s.writer, s.year), body: s.first || "", url: `/read/?twister=${encodeURIComponent(s.id)}`,
    f: [[low(s.title), 1, true], [low(s.first), 0.6, false]],
  });
  /* A letter and a myth (release 262) have no page of their own: each
     opens in the typing test, ready to type, as its list's row does.
     A letter is found by its writer, the person it was written to and
     its year; a myth by its title and its story. */
  for (const l of letters) yield ({
    kind: "Letter", title: l.title, sub: l.dateText || "", url: `/practice/?mode=correspondence&pz=${encodeURIComponent(l.id)}&from=correspondence`,
    f: [[low(l.title), 1, true], [low(l.dateText), 0.6, false]],
  });
  for (const m of myths) yield ({
    kind: "Myth", title: m.title, sub: m.tradition || "", url: `/practice/?mode=myth&pz=${encodeURIComponent(m.id)}&from=myth`,
    f: [[low(m.title), 1, true], [low(m.tradition), 0.4, true]],
  });
  for (const p of parables) yield ({
    kind: "Fable", title: p.title, sub: p.source || "Aesop", body: short(p.text, 200), url: `/parables/${encodeURIComponent(p.id)}/`,
    f: [[low(p.title), 1, true], [low(p.text), 1, false]],
  });
  for (const i of idioms) yield ({
    kind: "Idiom", title: i.text, sub: i.meaning || "", url: `/idioms/${encodeURIComponent(i.id)}/`,
    f: [[low(i.text), 1, true], [low(i.meaning), 1, false]],
  });
}

/* The files search reads, in this order (readFiles below). */
export const TEXT_URLS = ["/data/quotes-list.json", "/data/library.json", "/data/stories.json", "/data/speeches.json", "/data/idioms.json", "/data/parables.json", "/data/poetry.json", "/data/search-pages.json", "/data/songs.json", "/data/rhymes.json", "/data/twisters.json", "/data/self-talk.json", "/data/facts.json", "/data/authors.json", "/data/correspondence-list.json", "/data/myths-list.json", "/data/eb1911/titles.json"];
/* Fetched and read: the generated pages (/data/search-pages.json), which
   stay with the page, and the texts' sources for textEntries. A file
   that fails is an empty list. */
export async function readFiles() {
  const data = await Promise.all(TEXT_URLS.map((u) => fetch(u).then((r) => (r.ok ? r.json() : [])).catch(() => [])));
  const [quotes, library, stories, speeches, idioms, parables, poetry, generated, songs, rhymes, twisters, selftalk, facts, authors, letters, myths, encyclopedia] = data;
  const list = (v) => (Array.isArray(v) ? v : []);
  return {
    generated: list(generated),
    sources: { quotes: quoteRows(quotes), library: list(library), stories: list(stories), speeches: list(speeches), idioms: list(idioms), parables: list(parables), poetry: list(poetry), songs: list(songs), rhymes: list(rhymes), twisters: list(twisters), selftalk: list(selftalk), facts: list(facts), letters: list(letters), myths: list(myths), authors: list(authors), encyclopedia: list(encyclopedia) },
  };
}

/* ---------------------------------------------------------------- *
 * Matching                                                           *
 * ---------------------------------------------------------------- */
/* 100 for a field that starts with the words, 50 to 80 for one that
   holds them (earlier is better), 10 for a short field holding their
   letters in order, else 0. */
export function fieldScore(n, h, loose) {
  if (!h) return 0;
  const i = h.indexOf(n);
  if (i === 0) return 100;
  if (i > 0) return 50 + Math.max(0, 30 - i);
  if (!loose || h.length > LOOSE_MAX) return 0;
  let k = 0;
  for (const c of h) { if (c === n[k]) k++; if (k === n.length) return 10; }
  return 0;
}

/* An index over a list of entries. A query that only grows ("w", "wi",
   "win") scores just what the last one matched (owner, 16 November
   2026: "search is extremely slow"): every way a field matches (it
   starts with the words, holds them, or holds their letters in order)
   still holds for the shorter query, so nothing is lost. */
export function makeIndex(entries) {
  let last = null;
  /* Every entry that matches the folded query n, with its score, in the
     index's order. */
  const hitsOf = (n) => {
    if (last && last.n === n) return last;
    const pool = last && n.startsWith(last.n) ? last.hits : entries;
    const hits = [], scores = [];
    for (const e of pool) {
      let s = 0;
      for (const [h, w, loose] of e.f) s += w * fieldScore(n, h, loose);
      /* The old description words count only as a whole phrase. */
      if (e.kw && e.kw.includes(n)) s += 40;
      if (s > 0) { hits.push(e); scores.push(s * (e.mult || 1)); }
    }
    last = { n, hits, scores, sorted: null };
    return last;
  };
  /* All of them, best first (ties in the index's order), made once a
     query. */
  const sortedOf = (h) => {
    if (!h.sorted) {
      const order = h.hits.map((_, i) => i).sort((a, b) => h.scores[b] - h.scores[a]);
      h.sorted = order.map((i) => result(h.hits[i], h.scores[i]));
    }
    return h.sorted;
  };
  return {
    size: entries.length,
    /* The best `top` (all of them when top is 0), and how many matched:
       a first letter matches nearly everything, and only what is shown
       is sorted and made. */
    query(q, top = 0) {
      const n = low(q).trim();
      if (!n) return { results: [], total: 0 };
      const h = hitsOf(n);
      if (!(top > 0) || h.hits.length <= top * 4) {
        const all = sortedOf(h);
        return { results: top > 0 ? all.slice(0, top) : all.slice(), total: h.hits.length };
      }
      /* The best `top` by a partial pass, in order. */
      const best = [];
      for (let i = 0; i < h.hits.length; i++) {
        if (best.length < top) { best.push(i); best.sort((a, b) => h.scores[b] - h.scores[a]); }
        else if (h.scores[i] > h.scores[best[top - 1]]) { best[top - 1] = i; best.sort((a, b) => h.scores[b] - h.scores[a]); }
      }
      return { results: best.map((i) => result(h.hits[i], h.scores[i])), total: h.hits.length };
    },
    /* The search page: each kind's first `per` results, best first, and
       its count, in the order of KINDS; `kind` and `from` ask for the
       rest of one kind (Show all). */
    groups(q, per = 0) {
      const n = low(q).trim();
      if (!n) return { groups: [], total: 0 };
      const all = sortedOf(hitsOf(n));
      const by = new Map();
      for (const r of all) { let g = by.get(r.kind); if (!g) by.set(r.kind, g = []); g.push(r); }
      const groups = [];
      for (const [kind] of KINDS) {
        const g = by.get(kind);
        if (g) groups.push({ kind, results: per > 0 ? g.slice(0, per) : g, count: g.length });
      }
      return { groups, total: all.length };
    },
    rest(q, kind, from = 0) {
      const n = low(q).trim();
      if (!n) return { results: [] };
      return { results: sortedOf(hitsOf(n)).filter((r) => r.kind === kind).slice(from) };
    },
  };
}
/* What a row needs, as a plain object a worker can hand back. */
const result = (e, score) => {
  const r = { kind: e.kind, title: e.title, sub: e.sub, url: e.url, score };
  if (e.body) r.body = e.body;
  if (e.alias) r.alias = true;
  return r;
};

/* The kinds, in the order the search page groups them, with the names
   of its group headings. */
export const KINDS = [["Page", "Pages"], ["Author", "Authors"], ["Quote", "Quotes"], ["Book", "Books"], ["Story", "Stories"], ["Speech", "Speeches"], ["Poem", "Poems"], ["Song", "Songs"], ["Encyclopedia article", "Encyclopedia articles"], ["Rhyme", "Rhymes"], ["Tongue twister", "Tongue twisters"], ["Self-talk", "Self-talk"], ["Fact", "Facts"], ["Letter", "Letters"], ["Myth", "Myths"], ["Fable", "Fables"], ["Idiom", "Idioms"]];

/* One question to a texts' index, as the worker is asked it: { q, top }
   for the dialog, { q, per } for the search page, { q, kind, from } for
   its Show all. */
export function answer(index, m) {
  if (m.kind) return index.rest(m.q, m.kind, m.from || 0);
  if (m.per != null) return index.groups(m.q, m.per);
  return index.query(m.q, m.top || 0);
}
