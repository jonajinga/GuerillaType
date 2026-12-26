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
  kind: "Page", title: p.title, sub: p.sub || p.section || "", url: p.url, alias: !!p.alias, game: !!p.game,
  f: [[low(p.title), 1, true], [low(p.section), 0.5, true]], kw: low(p.keywords), mult: p.w || 1,
  asks: Array.isArray(p.asks) ? p.asks.map(low) : null,
  /* A page of the site answers to its own name; a lesson, a drill, a
     challenge and the guide's articles (which say what they are, `sub`)
     and a name kept only to be found by (`alias`) do not. */
  name: p.sub || p.alias ? null : low(p.title),
});
/* The pages of /data/search-pages.json, each with the phrases that ask
   for it (src/_data/searchAsks.js) on the first entry of its address. */
export function pagesOf(data) {
  const asks = data && data.asks && typeof data.asks === "object" ? data.asks : {};
  const given = new Set();
  return (data && Array.isArray(data.pages) ? data.pages : []).filter((p) => p && p.title && p.url).map((p) => {
    if (!Array.isArray(asks[p.url]) || given.has(p.url)) return p;
    given.add(p.url);
    return { ...p, asks: asks[p.url] };
  });
}
/* A page asked for by its name or by one of its phrases: over every
   command and setting (the highest of those is 300). The start of a
   phrase counts from six letters, over a page that only holds the words
   and under one named by them. */
const NAMED = 320, ASKING = 130, ASK_MIN = 6;
const askScore = (e, n) => {
  if (e.name && e.name === n) return NAMED;
  if (e.asks) {
    if (e.asks.includes(n)) return NAMED;
    if (n.length >= ASK_MIN && e.asks.some((a) => a.startsWith(n))) return ASKING;
  }
  return 0;
};
/* The small words of a question, left out when the query as typed finds
   nothing: "what is a pangram" asks for "pangram". */
const SMALL = new Set("a an the is are was do does did can could will would should i me my you your we it its this that there of for to in on at with and or be how what when where which who why find get show tell".split(" "));

const TOPIC_NAMES = { space: "Space", body: "The human body", animals: "Animals", plants: "Plants", fossils: "Fossils", earth: "The earth and weather", oceans: "Oceans", physics: "Physics", chemistry: "Chemistry", numbers: "Numbers and mathematics", language: "Language and words", inventions: "Inventions", flight: "Flight", geography: "Geography", history: "History", arts: "The arts" };
/* The quotes from the quotes list's own rows (src/quotes-list-data.njk),
   which are lighter than every quote's record: a passage, a quote of 400
   characters or more, comes as its opening. */
export function quoteRows(data) {
  const authors = (data && Array.isArray(data.authors)) ? data.authors : [];
  const rows = (data && Array.isArray(data.rows)) ? data.rows : [];
  return rows.filter((r) => Array.isArray(r) && r[0] && r[1]).map((r) => ({ id: r[0], text: String(r[1]), author: (authors[r[2]] || [""])[0], source: r[3] || "" }));
}
function* rawTextEntries({ quotes, library, stories, speeches, idioms, parables, poetry, songs, rhymes = [], twisters = [], selftalk = [], facts = [], letters = [], myths = [], authors = [], encyclopedia = [] }) {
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

/* The texts' entries, each flagged: in a short field a match must start
   a word, so "lucid" does not find Pellucidar (the pages keep matching
   inside a word, so "lead" still finds Leaderboards). */
export function* textEntries(sources) {
  for (const e of rawTextEntries(sources)) { e.noMid = true; yield e; }
}

/* The titles file (/data/search-titles.json, written by the build:
   scripts/lib/search-titles.mjs): { kinds, at, rows }, the kinds that
   are found by their name, and no text. A row is [kind, title, sub, name]:
   its address is its kind's start and end (`at`) around its name, and the
   name is left out where the title makes it. This gives the rows with
   their addresses whole; every reader of the file goes through it. It
   uses nothing outside itself: src/child-place-js.njk takes its source
   (src/_data/titleRows.js). */
export function titleRows(data) {
  const rows = data && Array.isArray(data.rows) ? data.rows : [], at = data && data.at;
  if (!Array.isArray(at)) return rows;
  const name = (t) => String(t).normalize("NFD").replace(/[\u0300-\u036f'\u2018\u2019]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return rows.map((r) => (at[r[0]] ? [r[0], r[1], r[2], at[r[0]][0] + (r[3] == null ? name(r[1]) : r[3]) + at[r[0]][1]] : r));
}
export function* titleEntries(data) {
  const kinds = data && Array.isArray(data.kinds) ? data.kinds : [];
  const rows = titleRows(data);
  for (const r of rows) {
    const kind = kinds[r[0]];
    if (!kind || !r[1] || !r[3]) continue;
    const e = { kind, title: r[1], sub: r[2] || "", url: r[3], f: [[low(r[1]), 1, true]], noMid: true };
    if (kind === "Author") e.mult = 1.1;
    else e.f.push([low(r[2]), 1, true]);
    yield e;
  }
}

/* The files search reads, in this order (readFiles below). */
export const TEXT_URLS = ["/data/quotes-list.json", "/data/library.json", "/data/stories.json", "/data/speeches.json", "/data/idioms.json", "/data/parables.json", "/data/poetry.json", "/data/songs.json", "/data/rhymes.json", "/data/twisters.json", "/data/self-talk.json", "/data/facts.json", "/data/authors.json", "/data/correspondence-list.json", "/data/myths-list.json", "/data/eb1911/titles.json"];
/* The texts' sources for textEntries, from the files in TEXT_URLS's
   order (a file that failed is an empty list). */
export function sourcesFrom(data) {
  const [quotes, library, stories, speeches, idioms, parables, poetry, songs, rhymes, twisters, selftalk, facts, authors, letters, myths, encyclopedia] = data;
  const list = (v) => (Array.isArray(v) ? v : []);
  return { quotes: quoteRows(quotes), library: list(library), stories: list(stories), speeches: list(speeches), idioms: list(idioms), parables: list(parables), poetry: list(poetry), songs: list(songs), rhymes: list(rhymes), twisters: list(twisters), selftalk: list(selftalk), facts: list(facts), letters: list(letters), myths: list(myths), authors: list(authors), encyclopedia: list(encyclopedia) };
}
/* Fetched and read. `url` gives each file's address: the page and the
   worker pass engine/data-url.js's dataUrl, since the encyclopedia's
   titles come from the reading data's base; the account service's
   functions, which also import this module, never call it. */
export async function readFiles(url = (u) => u) {
  let had = 0;
  const data = await Promise.all(TEXT_URLS.map((u) => fetch(url(u)).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { had++; return d; }).catch(() => [])));
  /* One lost is searched without; all of them lost is no answer. */
  if (!had) throw new Error("texts");
  return { sources: sourcesFrom(data) };
}
/* The titles file, as titleEntries reads it; null if it cannot be had. */
export async function readTitles() {
  try {
    const r = await fetch("/data/search-titles.json");
    if (!r.ok) return null;
    const d = await r.json();
    return d && Array.isArray(d.rows) ? d : null;
  } catch { return null; }
}

/* ---------------------------------------------------------------- *
 * Matching                                                           *
 * ---------------------------------------------------------------- */
/* 100 for a field that starts with the words, 50 to 80 for one that
   holds them (earlier is better), 10 for a short field holding their
   letters in order, else 0. With `noMid`, a short field holds them only
   where one of its words starts (and holds nothing of them in order
   when they are inside a word): "lucid" is not in "Pellucidar". */
export function fieldScore(n, h, loose, noMid = false) {
  if (!h) return 0;
  let i = h.indexOf(n);
  if (i === 0) return 100;
  if (i > 0) {
    if (noMid && loose) {
      while (i > 0 && /[a-z0-9]/.test(h[i - 1])) i = h.indexOf(n, i + 1);
      if (i < 0) return 0;
    }
    return 50 + Math.max(0, 30 - i);
  }
  if (!loose || h.length > LOOSE_MAX) return 0;
  let k = 0;
  for (const c of h) { if (c === n[k]) k++; if (k === n.length) return 10; }
  return 0;
}

/* A plural read as its singular: "quotes" finds Quote mode, "stories"
   finds a story. Nothing cleverer: a wrong stem only widens a match. */
export function stem(w) {
  if (w.length < 4) return w;
  if (w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (/(ss|us|is)$/.test(w)) return w;
  if (/(ches|shes|xes|zes|sses)$/.test(w)) return w.slice(0, -2);
  if (w.endsWith("s")) return w.slice(0, -1);
  return w;
}

/* Damerau's distance (a letter added, dropped, changed or swapped with
   its neighbor), given up once it passes `max`. */
export function distance(a, b, max) {
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > max) return max + 1;
  let prev2 = null, prev = new Array(lb + 1), cur = new Array(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;
  for (let i = 1; i <= la; i++) {
    cur[0] = i;
    let best = cur[0];
    for (let j = 1; j <= lb; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur[j] = v;
      if (v < best) best = v;
    }
    if (best > max) return max + 1;
    const t = prev2 || new Array(lb + 1); prev2 = prev; prev = cur; cur = t;
  }
  return prev[lb];
}
/* How far a mistyped word may be from a word the index holds. */
const allowed = (len) => (len < 4 ? 0 : len < 8 ? 1 : 2);

const WORD = /[a-z0-9]+/g;
/* The words of each short field of an entry, made once. */
const wordsOfEntry = (e) => e.fw || (e.fw = e.f.map(([h, , loose]) => (loose && h && h.length <= LOOSE_MAX * 2 ? h.match(WORD) || [] : null)));

/* An index over a list of entries, and the other words for the same
   thing (a list of [from, to]). A query that only grows ("w", "wi",
   "win") scores just what the last one matched (owner, 16 November
   2026: "search is extremely slow"): every way a field matches (it
   starts with the words, holds them, or holds their letters in order)
   still holds for the shorter query, so nothing is lost. Each way of
   asking keeps its own last query for that. */
export function makeIndex(entries, synonyms = []) {
  const syn = synonyms.map(([from, to]) => [low(from).trim(), low(to).trim()]).filter(([f, t]) => f && t);
  const slots = new Map();
  /* Every entry that matches the folded query n as one phrase, with its
     score, in the index's order. */
  const phrase = (n, slot) => {
    const last = slots.get(slot);
    if (last && last.n === n) return last;
    const pool = last && n.startsWith(last.n) ? last.hits : entries;
    const hits = [], scores = [];
    for (const e of pool) {
      let s = 0;
      for (const [h, w, loose] of e.f) s += w * fieldScore(n, h, loose, e.noMid);
      /* The old description words count only as a whole phrase. */
      if (e.kw && e.kw.includes(n)) s += 40;
      if (e.asks || e.name) s = Math.max(s, askScore(e, n));
      if (s > 0) { hits.push(e); scores.push(s * (e.mult || 1)); }
    }
    const now = { n, hits, scores, sorted: null };
    slots.set(slot, now);
    return now;
  };
  /* Words in any order: for an entry that does not match the query as a
     phrase, every word of it matches a short field (the whole word, the
     start of one, or, for a word of three letters or more, inside one):
     0.6 of the average of the words' scores. */
  const anyOrder = (words, skip) => {
    const out = [];
    for (const e of entries) {
      if (skip.has(e)) continue;
      const fw = wordsOfEntry(e);
      let sum = 0, ok = true;
      for (const w of words) {
        let best = 0;
        for (let k = 0; k < e.f.length && best < 100; k++) {
          const ws = fw[k];
          if (!ws) continue;
          let v = 0;
          if (ws.includes(w)) v = 100;
          else if (ws.some((x) => x.startsWith(w))) v = 80;
          else if (w.length >= 3 && !e.noMid && e.f[k][0].includes(w)) v = 50;
          if (v * e.f[k][1] > best) best = v * e.f[k][1];
        }
        if (!best) { ok = false; break; }
        sum += best;
      }
      if (ok) out.push([e, 0.6 * (sum / words.length) * (e.mult || 1)]);
    }
    return out;
  };
  let order = null;
  /* The query without a question's small words, when it has some and
     words are left; null otherwise. */
  const bare = (n) => {
    const words = n.replace(/[?!.,]+/g, " ").split(/\s+/).filter(Boolean);
    const kept = words.filter((w) => !SMALL.has(w));
    return kept.length && kept.length < words.length ? kept.join(" ") : null;
  };
  const memo = { n: null, h: null };
  /* The query as typed, then the ways of asking it again, each entry
     keeping its best score. */
  const hitsOf = (n) => {
    if (memo.n === n) return memo.h;
    let h = hitsFor(n);
    if (!h.scores.some((s) => s >= WEAK)) {
      const less = bare(n);
      if (less) { const again = hitsFor(less); if (again.hits.length) h = again; }
    }
    memo.n = n; memo.h = h;
    return h;
  };
  const hitsFor = (n) => {
    const main = phrase(n, "main");
    const extra = [];
    const words = n.split(" ");
    const lastWord = words[words.length - 1];
    const st = stem(lastWord);
    if (st !== lastWord) { const h = phrase(words.slice(0, -1).concat(st).join(" "), "stem"); extra.push([h.hits, h.scores, 0.9]); }
    if (syn.length) {
      const padded = ` ${n} `;
      for (const [from, to] of syn) {
        if (!padded.includes(` ${from} `)) continue;
        const h = phrase(padded.replace(` ${from} `, ` ${to} `).trim(), "syn:" + from);
        extra.push([h.hits, h.scores, 0.95]);
      }
    }
    let any = null;
    if (words.length > 1) {
      any = anyOrder(words, new Set(main.hits));
    }
    let h = main;
    if (extra.length || (any && any.length)) {
      const best = new Map();
      const put = (e, v) => { const was = best.get(e); if (was === undefined || v > was) best.set(e, v); };
      for (let i = 0; i < main.hits.length; i++) put(main.hits[i], main.scores[i]);
      for (const [hs, sc, m] of extra) for (let i = 0; i < hs.length; i++) put(hs[i], sc[i] * m);
      if (any) for (const [e, v] of any) put(e, v);
      if (!order) order = new Map(entries.map((e, i) => [e, i]));
      const hits = [...best.keys()].sort((a, b) => order.get(a) - order.get(b));
      h = { n, hits, scores: hits.map((e) => best.get(e)), sorted: null };
    }
    return h;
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
  /* What a mistyped word is set right against: every word of every
     short field and of the search words, with how many entries hold it. */
  let vocab = null;
  const vocabulary = () => {
    if (vocab) return vocab;
    const m = new Map();
    const add = (w) => { if (w.length > 2) m.set(w, (m.get(w) || 0) + 1); };
    for (const e of entries) {
      for (const ws of wordsOfEntry(e)) if (ws) for (const w of new Set(ws)) add(w);
      if (e.kw) for (const w of new Set(e.kw.match(WORD) || [])) add(w);
    }
    vocab = { m, list: [...m.keys()] };
    return vocab;
  };
  const nearest = (tok, last) => {
    const max = allowed(tok.length);
    if (!max) return null;
    const { m, list } = vocabulary();
    let best = null, bd = max + 1, bf = 0;
    for (const w of list) {
      let d = distance(tok, w, max);
      /* The last word may still be growing: its letters so far. */
      if (d > max && last && w.length > tok.length) {
        const dp = distance(tok, w.slice(0, tok.length), max);
        if (dp <= max) d = dp + 0.5;
      }
      if (d > max + 0.5) continue;
      const f = m.get(w);
      if (d < bd || (d === bd && f > bf)) { best = w; bd = d; bf = f; }
    }
    return best;
  };
  /* The entries holding these addresses, as plain results, in the order
     asked (the panel's Continue row asks for the text it stopped in). */
  let byUrl = null;
  return {
    size: entries.length,
    urls(list) {
      if (!byUrl) { byUrl = new Map(); for (const e of entries) if (!byUrl.has(e.url)) byUrl.set(e.url, e); }
      const out = [];
      for (const u of list) { const e = byUrl.get(u); if (e) out.push(result(e, 0)); }
      return { entries: out };
    },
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
    /* The query with each mistyped word set right, or null. A word of
       four letters or more that is neither a word nor the start of a
       word this index holds becomes the nearest one it does hold (one
       letter away for four to seven letters, two for eight or more; the
       commoner among equals); the last word may be the start of one. */
    fix(q) {
      const n = low(q).trim();
      if (!n) return null;
      const toks = n.split(" ");
      if (!toks.some((t) => t.length >= 4)) return null;
      const { m, list } = vocabulary();
      const fixed = toks.map((t, i) => {
        if (t.length < 4 || m.has(t) || m.has(stem(t)) || list.some((w) => w.startsWith(t))) return t;
        return nearest(t, i === toks.length - 1) || t;
      });
      const out = fixed.join(" ");
      return out === n ? null : out;
    },
  };
}
/* What a row needs, as a plain object a worker can hand back. */
const result = (e, score) => {
  const r = { kind: e.kind, title: e.title, sub: e.sub, url: e.url, score };
  if (e.body) r.body = e.body;
  if (e.alias) r.alias = true;
  if (e.game) r.game = true;
  return r;
};

/* The kinds, in the order the search page groups them, with the names
   of its group headings. */
export const KINDS = [["Page", "Pages"], ["Author", "Authors"], ["Quote", "Quotes"], ["Book", "Books"], ["Story", "Stories"], ["Speech", "Speeches"], ["Poem", "Poems"], ["Song", "Songs"], ["Encyclopedia article", "Encyclopedia articles"], ["Rhyme", "Rhymes"], ["Tongue twister", "Tongue twisters"], ["Self-talk", "Self-talk"], ["Fact", "Facts"], ["Letter", "Letters"], ["Myth", "Myths"], ["Fable", "Fables"], ["Idiom", "Idioms"], ["Dictionary", "Dictionary"]];

/* One question to a texts' index, as the worker is asked it: { q, top }
   for the dialog, { q, per } for the search page, { q, kind, from } for
   its Show all. */
/* Below this a result is only letters found in order ("setings" in a
   long title): it does not count as finding something when a query is
   set right. */
export const WEAK = 20;
const best = (r) => (r.results ? (r.results[0] ? r.results[0].score : 0) : Math.max(0, ...(r.groups || []).map((g) => g.results[0].score)));
export const weak = (r) => !r.total || best(r) < WEAK;

export function answer(index, m) {
  if (m.urls) return index.urls(m.urls);
  if (m.kind) return index.rest(m.q, m.kind, m.from || 0);
  const ask = (q) => (m.per != null ? index.groups(q, m.per) : index.query(q, m.top || 0));
  const r = ask(m.q);
  /* Nothing matched as typed (or only letters in order): with `fix`, the
     query set right, when that finds something. */
  if (m.fix && weak(r)) {
    const c = index.fix(m.q);
    if (c) {
      const r2 = ask(c);
      if (!weak(r2)) return { ...r2, corrected: c };
    }
  }
  return r;
}
