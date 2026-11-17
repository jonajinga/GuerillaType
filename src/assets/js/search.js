/* Site search: the dialog (Ctrl K or ⌘K, "/" on pages without a
   typing test, or the header's Search) and the /search/ page
   (plans/navigation.md, section 12; the owner's request of 1 November
   for a quiet search, fast to type into).

   The dialog is a field and nothing else until something is typed;
   then a list of up to twelve results under it, each a title and one
   line saying what it is, and "See all results" for the page. A
   combobox over a listbox: focus stays in the field, Up and Down move
   the highlighted result (aria-activedescendant), Enter opens it,
   Shift+Enter opens the search page, Escape closes, and focus goes back
   to what opened it. The list has a fixed height once shown, so results
   arriving late (the texts load on first use) never move anything.

   What is searched: every page (the hand-written PAGES below, then the
   generated /data/search-pages.json, which also gives each place the
   menus name its section, Practice, Learn, Library, You or More, and the
   old description words), and every book, poem, idiom and fable, each
   opening its own page, and every quote, song, rhyme, tongue twister,
   self-talk line and fact, opening in the reader. Long texts match only where they hold the
   words as typed; titles, authors and sections also match letters in
   order, so "chrstmas" still finds A Christmas Carol.

   The dialog is also a command line (command-line.js; plans/parity.md,
   section 8): it finds every setting and a few actions too, and a
   setting's name or value offers to change it there. Those results
   are rows like the rest, saying what Enter will do; the module and
   its index arrive the first time the dialog opens. */

const PAGES = [
  { title: "Practice page", url: "/practice/", section: "Practice" },
  { title: "Today's quote", url: "/practice/?mode=quote&quote=daily", section: "Practice" },
  { title: "30-second test", url: "/practice/?mode=time&duration=30", section: "Practice" },
  { title: "60-second test", url: "/practice/?mode=time&duration=60", section: "Practice" },
  { title: "Words mode", url: "/practice/?mode=words&words=25", section: "Practice" },
  { title: "Quote mode", url: "/practice/?mode=quote", section: "Practice" },
  { title: "Zen mode", url: "/practice/?mode=zen", section: "Practice" },
  { title: "Adaptive practice", url: "/practice/?mode=adaptive", section: "Learn" },
  { title: "Letter practice", url: "/practice/?mode=letters", section: "Learn", keywords: "letters unlock new letter focus letter one at a time beginner learn guided lessons" },
  { title: "Your texts", url: "/custom/", section: "Practice" },
  { title: "Lessons", url: "/lessons/", section: "Learn" },
  { title: "Drills", url: "/drills/", section: "Learn" },
  { title: "Guide", url: "/guide/", section: "More" },
  { title: "Questions and answers", url: "/guide/#faq", section: "More", keywords: "faq questions common answered" },
  { title: "Quotes", url: "/quotes/", section: "Library" },
  { title: "Books", url: "/library/", section: "Library" },
  { title: "Authors", url: "/authors/", section: "Library", keywords: "authors writers poets speakers who wrote by" },
  { title: "Idioms", url: "/idioms/", section: "Library" },
  { title: "Poetry", url: "/poetry/", section: "Library" },
  { title: "Fables and parables", url: "/parables/", section: "Library" },
  { title: "Wikipedia", url: "/wikipedia/", section: "Library" },
  { title: "Short stories", url: "/stories/", section: "Library" },
  { title: "Speeches", url: "/speeches/", section: "Library" },
  { title: "Songs", url: "/songs/", section: "Library", keywords: "lyrics folk songs ballads shanties" },
  { title: "Self-talk", url: "/self-talk/", section: "Library", keywords: "affirmations encouragement stoic marcus aurelius epictetus emerson" },
  { title: "Facts", url: "/facts/", section: "Library", keywords: "science trivia space body animals earth oceans" },
  { title: "Rhymes", url: "/rhymes/", section: "Library", keywords: "nursery rhymes mother goose limericks edward lear nonsense verse riddles" },
  { title: "Tongue twisters", url: "/tongue-twisters/", section: "Library", keywords: "tongue twisters peter piper alliteration elocution" },
  { title: "Word lists", url: "/wordlists/", section: "Library" },
  { title: "English 1k", url: "/wordlists/en-1k/", section: "Library" },
  { title: "English 5k", url: "/wordlists/en-5k/", section: "Library" },
  { title: "English 10k", url: "/wordlists/en-10k/", section: "Library" },
  { title: "English advanced vocabulary", url: "/wordlists/en-advanced/", section: "Library" },
  { title: "My missed words", url: "/wordlists/missed/", section: "Library" },
  { title: "Code: JavaScript", url: "/wordlists/code-js/", section: "Library" },
  { title: "Code: Python", url: "/wordlists/code-py/", section: "Library" },
  { title: "Code: HTML", url: "/wordlists/code-html/", section: "Library" },
  { title: "Code: TypeScript", url: "/wordlists/code-ts/", section: "Library" },
  { title: "Code: Rust", url: "/wordlists/code-rust/", section: "Library" },
  { title: "Code: SQL", url: "/wordlists/code-sql/", section: "Library" },
  { title: "Code: Bash", url: "/wordlists/code-bash/", section: "Library" },
  { title: "Code: CSS", url: "/wordlists/code-css/", section: "Library" },
  { title: "Pangrams", url: "/wordlists/pangrams/", section: "Library" },
  { title: "Commonly misspelled", url: "/wordlists/misspellings/", section: "Library" },
  { title: "Latin phrases", url: "/wordlists/latin-phrases/", section: "Library" },
  { title: "Countries of the world", url: "/wordlists/countries/", section: "Library" },
  { title: "Capitals of the world", url: "/wordlists/capitals/", section: "Library" },
  { title: "Scrabble trainer", url: "/wordlists/scrabble/", section: "Library" },
  { title: "Punctuation drill", url: "/wordlists/punctuation/", section: "Library" },
  { title: "Numbers drill", url: "/wordlists/numbers/", section: "Library" },
  { title: "Numpad row drills", url: "/practice/?drill=numpad-rows", section: "Learn" },
  { title: "Numpad mixed digits", url: "/practice/?drill=numpad-mixed", section: "Learn" },
  { title: "Numpad decimals", url: "/practice/?drill=numpad-decimals", section: "Learn" },
  { title: "Numpad phone numbers", url: "/practice/?drill=numpad-phone", section: "Learn" },
  { title: "Numpad math operators", url: "/practice/?drill=numpad-math", section: "Learn" },
  { title: "Numpad operator column", url: "/practice/?drill=numpad-operators", section: "Learn" },
  { title: "All challenges", url: "/challenges/", section: "Learn" },
  { title: "Sprint challenge", url: "/practice/?mode=time&duration=60&challenge=sp-60-60", section: "Learn" },
  { title: "Marathon challenge", url: "/practice/?mode=time&duration=300&challenge=marathon", section: "Learn" },
  { title: "Pangram run", url: "/practice/?mode=quote&challenge=pangram", section: "Learn" },
  { title: "Mountain climb", url: "/practice/?mode=words&words=80&challenge=mountain-climb", section: "Learn" },
  { title: "Code mode", url: "/practice/?mode=words&words=40&challenge=code-mode", section: "Learn" },
  { title: "Your stats", url: "/stats/", section: "You" },
  { title: "Achievements", url: "/stats/#achievements-grid", section: "You" },
  { title: "Errors by finger", url: "/stats/#perfinger-svg", section: "You" },
  { title: "Every character", url: "/stats/#char-table-host", section: "You" },
  { title: "Lesson trends", url: "/stats/#lesson-trends-svg", section: "You" },
  { title: "Letter pairs", url: "/stats/#bigram-chord-svg", section: "You" },
  { title: "Missed words ranking", url: "/stats/#missed-words-section", section: "You" },
  { title: "Daily activity", url: "/stats/#contribution", section: "You" },
  { title: "Speed over time", url: "/stats/#trend", section: "You" },
  { title: "Personal bests by mode", url: "/stats/#mode-bests", section: "You" },
  { title: "Settings", url: "/settings/", section: "You" },
  /* The test modifiers (engine/modifiers.js), under their own name and
     the names of the best known. */
  { title: "Test modifiers", url: "/settings/#modifiers", section: "You", keywords: "modifiers backward random capitals punctuation numbers made-up words letter held back mixed languages polyglot fade hidden one word mirrored upside down read ahead memory layout cycling layoutfluid" },
  { title: "About this site", url: "/guide/#about", section: "More", keywords: "about why this exists free open public domain" },
  { title: "Privacy", url: "/privacy/", section: "More" },
  /* Off the footer since release 76 (N.3), so their old description
     words live here now. */
  { title: "Terms", url: "/terms/", section: "More", keywords: "terms of use plain-english" },
  { title: "License", url: "/license/", section: "More", keywords: "license cc0 public domain dedication copyright code open free third party credits" },
  { title: "Site map", url: "/sitemap/", section: "More" },
  { title: "Contact", url: "/contact/", section: "More" },
];

/* How many results the dialog lists; the search page lists them all. */
const SHOWN = 12;
/* A loose match (letters in order, not side by side) is tried only on a
   field this short: on a sentence nearly any word would match. */
const LOOSE_MAX = 40;
/* The kinds, in the order the search page groups them, with the names
   of its group headings. */
const KINDS = [["Page", "Pages"], ["Author", "Authors"], ["Quote", "Quotes"], ["Book", "Books"], ["Story", "Stories"], ["Speech", "Speeches"], ["Poem", "Poems"], ["Song", "Songs"], ["Rhyme", "Rhymes"], ["Tongue twister", "Tongue twisters"], ["Self-talk", "Self-talk"], ["Fact", "Facts"], ["Fable", "Fables"], ["Idiom", "Idioms"]];

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
/* Lower case, and literature's own characters read as their plain
   keys, so "dont" finds "don’t", "cafe" finds "café" and "ago--never"
   finds "ago—never" (plans/copy.md, Typography). Index and query go
   through the same fold. */
/* Plain ASCII, most of the library, needs only its case and its double
   hyphens: the rest of the fold (and NFD, the slow part, over ~13,000
   texts when they arrive) is for text with other characters. */
const ASCII = /^[\x00-\x7f]*$/;
const low = (s) => {
  const t = String(s || "").toLowerCase();
  if (ASCII.test(t)) return t.indexOf("--") < 0 ? t : t.replace(/-{2,}/g, "-");
  return t.replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D]/g, "\"")
    .replace(/[\u2010-\u2015\u2212\u2E3A\u2E3B]/g, "-").replace(/-{2,}/g, "-")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
};
const short = (t, n) => {
  const s = String(t || "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s;
};

/* ---------------------------------------------------------------- *
 * The index                                                          *
 * ---------------------------------------------------------------- */
/* One entry per result: what it shows (title, a line saying what it is,
   and on the search page a short excerpt), where it goes, and the
   fields it is matched on, each [text in lower case, weight, loose?].
   Pages are read afresh at each search, since their sections and words
   arrive with the texts; the texts join the index once loaded. */
let extraPages = [];
let texts = [];
let loading = null;
let loaded = false;
const allPages = () => PAGES.concat(extraPages);

const pageEntry = (p) => ({
  kind: "Page", title: p.title, sub: p.section || "", url: p.url, alias: !!p.alias,
  f: [[low(p.title), 1, true], [low(p.section), 0.5, true]], kw: low(p.keywords),
});

const TOPIC_NAMES = { space: "Space", body: "The human body", animals: "Animals", plants: "Plants", earth: "The earth and weather", oceans: "Oceans", physics: "Physics", chemistry: "Chemistry", numbers: "Numbers and mathematics", language: "Language and words", inventions: "Inventions", geography: "Geography" };
/* The quotes from the quotes list's own rows (src/quotes-list-data.njk),
   which are lighter than every quote's record: a passage, a quote of 400
   characters or more, comes as its opening. */
function quoteRows(data) {
  /* Already made by search-data-worker.js. */
  if (data && Array.isArray(data.made)) return data.made;
  const authors = (data && Array.isArray(data.authors)) ? data.authors : [];
  const rows = (data && Array.isArray(data.rows)) ? data.rows : [];
  return rows.filter((r) => Array.isArray(r) && r[0] && r[1]).map((r) => ({ id: r[0], text: String(r[1]), author: (authors[r[2]] || [""])[0], source: r[3] || "" }));
}
function* textEntries({ quotes, library, stories, speeches, idioms, parables, poetry, songs, rhymes = [], twisters = [], selftalk = [], facts = [], authors = [] }) {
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
  for (const p of parables) yield ({
    kind: "Fable", title: p.title, sub: p.source || "Aesop", body: short(p.text, 200), url: `/parables/${encodeURIComponent(p.id)}/`,
    f: [[low(p.title), 1, true], [low(p.text), 1, false]],
  });
  for (const i of idioms) yield ({
    kind: "Idiom", title: i.text, sub: i.meaning || "", url: `/idioms/${encodeURIComponent(i.id)}/`,
    f: [[low(i.text), 1, true], [low(i.meaning), 1, false]],
  });
}

/* The texts and the generated pages, fetched once, on the first sign
   that search is wanted (a hover over or focus on Search, or opening
   it). The pages are searchable before they arrive. */
/* The texts' entries, made a few milliseconds at a time with the page
   free between (owner, 17 November 2026: after the first letter, a
   phone took seconds before it let a second one in). Until they are
   all made, a search finds the pages, as before they arrive. */
async function buildTexts(sources) {
  const out = [];
  let t = performance.now();
  for (const e of textEntries(sources)) {
    out.push(e);
    if (performance.now() - t > 8) { await new Promise((r) => setTimeout(r, 0)); t = performance.now(); }
  }
  return out;
}
const TEXT_URLS = ["/data/quotes-list.json", "/data/library.json", "/data/stories.json", "/data/speeches.json", "/data/idioms.json", "/data/parables.json", "/data/poetry.json", "/data/search-pages.json", "/data/songs.json", "/data/rhymes.json", "/data/twisters.json", "/data/self-talk.json", "/data/facts.json", "/data/authors.json"];
/* The files, read by search-data-worker.js off the page's thread where a
   worker runs, else here. */
function fetchTexts() {
  const here = () => Promise.all(TEXT_URLS.map((u) => fetch(u).then((r) => (r.ok ? r.json() : [])).catch(() => [])));
  if (typeof Worker !== "function") return here();
  return new Promise((done) => {
    let w;
    /* With this build's ?v=, as every script here has. */
    try { w = new Worker(new URL("./search-data-worker.js" + new URL(import.meta.url).search, import.meta.url)); } catch { done(here()); return; }
    const end = (v) => { try { w.terminate(); } catch {} done(v); };
    w.onmessage = (e) => end(e.data && e.data.ok ? e.data.data : here());
    w.onerror = () => end(here());
    w.postMessage({ urls: TEXT_URLS });
  });
}
function loadTexts() {
  if (loading) return loading;
  loading = fetchTexts()
    .then(([quotes, library, stories, speeches, idioms, parables, poetry, generated, songs, rhymes, twisters, selftalk, facts, authors]) => {
      const list = (v) => (Array.isArray(v) ? v : []);
      const byUrl = new Map(PAGES.map((p) => [p.url, p]));
      /* A navigation entry for an address PAGES already has gives it the
         menu's section and its words, and is not listed twice. */
      for (const n of list(generated)) {
        if (!n || !n.nav || !byUrl.has(n.url)) continue;
        const p = byUrl.get(n.url);
        p.section = n.section;
        p.keywords = [p.keywords, n.keywords].filter(Boolean).join(" ");
      }
      extraPages = list(generated).filter((p) => p && p.title && p.url && !byUrl.has(p.url));
      return buildTexts({ quotes: quoteRows(quotes), library: list(library), stories: list(stories), speeches: list(speeches), idioms: list(idioms), parables: list(parables), poetry: list(poetry), songs: list(songs), rhymes: list(rhymes), twisters: list(twisters), selftalk: list(selftalk), facts: list(facts) , authors: list(authors) });
    }).then((built) => { texts = built; loaded = true; });
  return loading;
}

/* ---------------------------------------------------------------- *
 * Matching                                                           *
 * ---------------------------------------------------------------- */
/* 100 for a field that starts with the words, 50 to 80 for one that
   holds them (earlier is better), 10 for a short field holding their
   letters in order, else 0. */
function fieldScore(n, h, loose) {
  if (!h) return 0;
  const i = h.indexOf(n);
  if (i === 0) return 100;
  if (i > 0) return 50 + Math.max(0, 30 - i);
  if (!loose || h.length > LOOSE_MAX) return 0;
  let k = 0;
  for (const c of h) { if (c === n[k]) k++; if (k === n.length) return 10; }
  return 0;
}
/* Speed (owner, 16 November 2026: "search is extremely slow"): every
   key used to rebuild the pages' entries and score all of the ~13,000
   texts. Now the entries are made once each time the texts arrive, and
   a query that only grows ("w", "wi", "win") scores just what the last
   one matched: every way a field matches (it starts with the words,
   holds them, or holds their letters in order) still holds for the
   shorter query, so nothing is lost. */
let entries = null, entriesOf = -1, last = null;
/* `top`, when given, is how many results the caller shows: only those
   are sorted and made, and the list's `total` says how many matched (a
   first letter matches nearly everything, and making and sorting all
   of them held up the second key on a phone). A result is its entry
   with a score, sharing the entry's fields rather than copying them. */
function search(q, top = 0) {
  const n = low(q).trim();
  if (!n) return [];
  const gen = loaded ? 1 : 0;
  if (!entries || entriesOf !== gen) { entries = allPages().map(pageEntry).concat(texts); entriesOf = gen; last = null; }
  const pool = last && n.startsWith(last.n) ? last.hits : entries;
  const hits = [], scores = [];
  for (const e of pool) {
    let s = 0;
    for (const [h, w, loose] of e.f) s += w * fieldScore(n, h, loose);
    /* The old description words count only as a whole phrase. */
    if (e.kw && e.kw.includes(n)) s += 40;
    if (s > 0) { hits.push(e); scores.push(s * (e.mult || 1)); }
  }
  last = { n, hits };
  let order = hits.map((_, i) => i);
  if (top > 0 && order.length > top * 4) {
    /* The best `top` by a partial pass, in order. */
    const best = [];
    for (const i of order) {
      if (best.length < top) { best.push(i); best.sort((a, b) => scores[b] - scores[a]); }
      else if (scores[i] > scores[best[top - 1]]) { best[top - 1] = i; best.sort((a, b) => scores[b] - scores[a]); }
    }
    order = best;
  } else order.sort((a, b) => scores[b] - scores[a]);
  const out = order.map((i) => { const r = Object.create(hits[i]); r.score = scores[i]; return r; });
  out.total = hits.length;
  return out;
}

/* ---------------------------------------------------------------- *
 * The dialog                                                         *
 * ---------------------------------------------------------------- */
let modal = null, input = null, panel = null, listbox = null, none = null, status = null, seeAll = null;
/* What had focus when the dialog opened, so focus can go back to it. */
let opener = null;
let shown = [];
/* The command line (command-line.js), once loaded. */
let commands = null;
let commandsAsked = null;
function loadCommandLine() {
  if (commandsAsked) return commandsAsked;
  commandsAsked = import("./command-line.js")
    .then((m) => m.loadCommands().then(() => { commands = m; }))
    .catch(() => { commandsAsked = null; });
  return commandsAsked;
}
/* How many commands a search lists among the pages, unless it names a
   setting whose choices it then lists ("theme", "keyboard layout"). */
const COMMANDS_SHOWN = 5;
/* The search page: results drawn at first in each group. */
const PAGE_GROUP_SHOWN = 50;
const CHOICES_SHOWN = 40;
/* "open stats", "go to settings": the pages are found by the rest. */
const pageQuery = (q) => q.replace(/^(open|go to|show)\s+(?=\S)/i, "");
let active = -1;
let statusTimer = 0;

function searchIcon() {
  const svg = document.querySelector("#header-search svg");
  return svg ? svg.outerHTML : "";
}

function build() {
  if (modal) return modal;
  const el = document.createElement("dialog");
  el.id = "site-search";
  el.className = "site-search";
  el.setAttribute("aria-label", "Search");
  el.innerHTML = `
    <div class="site-search__head">
      ${searchIcon()}
      <input type="search" class="site-search__input" id="site-search-input" role="combobox" aria-expanded="false" aria-controls="site-search-results" aria-autocomplete="list" aria-label="Search the site" placeholder="Search the site" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" autofocus>
      <button type="button" class="site-search__close">Close</button>
    </div>
    <div class="site-search__panel" hidden>
      <div class="site-search__results" id="site-search-results" role="listbox" aria-label="Results"></div>
      <p class="site-search__none" hidden></p>
      <div class="site-search__foot"><a class="site-search__see-all" href="/search/">See all results</a></div>
    </div>
    <p class="sr-only" role="status" aria-live="polite"></p>
  `;
  document.body.appendChild(el);
  input = el.querySelector(".site-search__input");
  panel = el.querySelector(".site-search__panel");
  listbox = el.querySelector(".site-search__results");
  none = el.querySelector(".site-search__none");
  status = el.querySelector("[role=status]");
  seeAll = el.querySelector(".site-search__see-all");
  /* Drawn at each key: a growing query scores only the last one's
     matches (search), so this stays quick, and what is shown is always
     what was typed. */
  input.addEventListener("input", render);
  input.addEventListener("keydown", onKey);
  /* Focus leaves the field in the same moment the dialog closes. Opened
     by a key with nothing focused, the browser has nothing to give focus
     back to and leaves it in the hidden field until the page next draws.
     On a busy machine that took long enough for "/" and the letters after
     it to go into that hidden field: search did not open, and the word
     was lost. Every close in this file and in shortcuts.js goes through
     this; one that does not (a phone's Back) is put right by the close
     handler below. */
  const nativeClose = el.close;
  el.close = function (...args) {
    nativeClose.apply(el, args);
    settleFocus();
  };
  el.querySelector(".site-search__close").addEventListener("click", () => el.close());
  /* A click on the dimmed page around the dialog lands on the dialog. */
  el.addEventListener("click", (e) => { if (e.target === el) el.close(); });
  el.addEventListener("close", () => {
    /* Opened again before this close was told (a command picked with
       Enter, then Ctrl+K at once): the new search stays. openSearch has
       emptied the field for it already. */
    if (el.open) return;
    settleFocus();
    input.value = "";
    render();
    document.documentElement.style.removeProperty("--search-vh");
  });
  listbox.addEventListener("mousemove", (e) => {
    const row = e.target.closest(".site-search__row");
    if (row) setActive(Number(row.dataset.idx), false);
  });
  listbox.addEventListener("click", (e) => {
    const row = e.target.closest(".site-search__row");
    if (row && row.hasAttribute("data-cmd")) { pick(shown[Number(row.dataset.idx)]); return; }
    // A new tab or window is the browser's business; leave it alone.
    if (!row || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (goTo(row.getAttribute("href"))) e.preventDefault();
  });
  modal = el;
  return el;
}

/* The line under a result's title: a page's section; for a text, its
   kind and then what else is known ("Quote · Robert Frost"). */
const meta = (r) => (r.kind === "Page" || r.kind === "Command" ? r.sub : [r.kind, r.sub].filter(Boolean).join(" · "));
const rowHtml = (r, i) => {
  const inner = `<span class="site-search__title">${esc(r.title)}</span>${meta(r) ? `<span class="site-search__sub">${esc(meta(r))}</span>` : ""}`;
  const attrs = `id="site-search-opt-${i}" role="option" aria-selected="${i === active}" tabindex="-1" data-idx="${i}"`;
  return r.kind === "Command"
    ? `<div class="site-search__row site-search__row--cmd" ${attrs} data-cmd="${esc(r.id)}">${inner}</div>`
    : `<a class="site-search__row" ${attrs} href="${esc(r.url)}">${inner}</a>`;
};

function render() {
  if (!modal) return;
  const q = input.value.trim();
  seeAll.href = q ? `/search/?q=${encodeURIComponent(q)}` : "/search/";
  /* Submenus (Settings > Search, Command line list): an empty field
     lists the sections of Settings, and the actions. */
  if (!q && commands && commands.menusOn && commands.menusOn()) {
    shown = commands.menuCommands().map((c) => ({ ...c, kind: "Command" }));
    active = shown.length ? 0 : -1;
    panel.hidden = !shown.length;
    listbox.innerHTML = shown.map(rowHtml).join("");
    none.hidden = true;
    input.setAttribute("aria-expanded", shown.length ? "true" : "false");
    if (active >= 0) input.setAttribute("aria-activedescendant", `site-search-opt-${active}`);
    else input.removeAttribute("aria-activedescendant");
    listbox.scrollTop = 0;
    announce(shown.length ? `${shown.length} menus and actions` : "");
    return;
  }
  if (!q) {
    shown = [];
    active = -1;
    panel.hidden = true;
    listbox.innerHTML = "";
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    announce("");
    return;
  }
  const pages = search(pageQuery(q), SHOWN);
  /* The commands, a few among the pages by the same scores (a command
     whose name or value is the query comes first), or all the choices
     of a setting the query names. */
  const found = commands ? commands.findCommands(q) : { list: [], listing: false };
  const cmds = found.list.slice(0, found.listing ? CHOICES_SHOWN : COMMANDS_SHOWN).map((c) => ({ ...c, kind: "Command" }));
  const all = cmds.concat(pages).sort((a, b) => b.score - a.score);
  shown = all.slice(0, Math.max(SHOWN, found.listing ? cmds.length : 0));
  active = shown.length ? 0 : -1;
  panel.hidden = false;
  listbox.innerHTML = shown.map(rowHtml).join("");
  none.hidden = shown.length > 0;
  none.textContent = shown.length ? "" : (loaded ? `Nothing matches "${q}". Try another word.` : "Searching…");
  input.setAttribute("aria-expanded", shown.length ? "true" : "false");
  if (active >= 0) input.setAttribute("aria-activedescendant", `site-search-opt-${active}`);
  else input.removeAttribute("aria-activedescendant");
  listbox.scrollTop = 0;
  const count = cmds.length + (pages.total || pages.length);
  if (loaded) announce(count ? `${count} ${count === 1 ? "result" : "results"}` : "No results");
}

/* Said once typing pauses, not at every key. */
function announce(text) {
  clearTimeout(statusTimer);
  if (!text) { status.textContent = ""; return; }
  statusTimer = setTimeout(() => { status.textContent = text; }, 500);
}

function setActive(i, scroll = true) {
  if (i < 0 || i >= shown.length || i === active) return;
  const rows = listbox.querySelectorAll(".site-search__row");
  if (rows[active]) rows[active].setAttribute("aria-selected", "false");
  active = i;
  rows[i].setAttribute("aria-selected", "true");
  input.setAttribute("aria-activedescendant", rows[i].id);
  if (scroll) rows[i].scrollIntoView({ block: "nearest" });
}

function onKey(e) {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (!shown.length) return;
    e.preventDefault();
    const step = e.key === "ArrowDown" ? 1 : -1;
    setActive((active + step + shown.length) % shown.length);
  } else if (e.key === "Enter") {
    e.preventDefault();
    const q = input.value.trim();
    if (e.shiftKey && q) { window.location.href = `/search/?q=${encodeURIComponent(q)}`; return; }
    const r = shown[active];
    if (r && r.kind === "Command") pick(r);
    else if (r && !goTo(r.url)) window.location.href = r.url;
  } else if (e.key === "Escape") {
    e.preventDefault();
    modal && modal.close();
  }
}

/* A command picked. One that lists a setting's choices puts that
   setting's name in the field; any other closes the dialog (focus goes
   back to what opened it) and then does what it said. */
function pick(r) {
  if (!r) return;
  if (r.stay) {
    input.value = r.stay;
    render();
    return;
  }
  if (modal && modal.open) modal.close();
  try { if (r.act) r.act(); } catch (e) { console.warn("[command line]", e); }
}

/* On a phone the dialog covers the screen; its height follows the
   visible part of it, so the list ends above the phone's keyboard. */
function fitToViewport() {
  const vv = window.visualViewport;
  if (!vv || !modal || !modal.open || !window.matchMedia("(max-width: 767px)").matches) return;
  document.documentElement.style.setProperty("--search-vh", `${Math.round(vv.height)}px`);
}
if (window.visualViewport) window.visualViewport.addEventListener("resize", fitToViewport);

/* Where a picked result goes. Closes the dialog first, every time.
   For a result on ANOTHER page that is housekeeping (the page is about
   to unload) and the caller navigates as before; goTo answers false.

   For a result on THIS page -- same path and query, only a fragment
   different, such as any of the keyboard-layout entries while on
   /settings/, or Achievements while on /stats/ -- the browser does a
   same-document jump: no load, so nothing ever closed the dialog and
   the click seemed to do nothing until Esc. Behind the backdrop the
   native jump had also parked the target at the very top of the
   viewport, under the sticky header. So a same-page result is handled
   here: a history entry for the fragment (Back returns, as with a native
   jump), a scroll that clears the header and any bar under it, and focus on the target if
   it is a control, so a keyboard user who searched for "Colemak" is
   standing on the layout picker. goTo answers true and the caller
   does nothing more. */
function goTo(url) {
  if (modal && modal.open) modal.close();
  /* Settings and Stats open over the page, or, when one is open, go to
     the part of it the result names (panel-links.js). */
  if (window.gtOpenPanel && window.gtOpenPanel(url, null)) return true;
  let u;
  try { u = new URL(url, location.href); } catch { return false; }
  if (!u.hash || u.origin !== location.origin || u.pathname !== location.pathname || u.search !== location.search) return false;
  let el = null;
  try { el = document.getElementById(decodeURIComponent(u.hash.slice(1))); } catch {}
  if (!el) return false;
  if (location.hash !== u.hash) history.pushState(null, "", u.hash);
  const header = document.querySelector(".site-header");
  const headerH = header ? header.getBoundingClientRect().height : 0;
  /* A page with a bar that stays under the header (the contents of
     Stats and Settings on a phone) says how much is covered in its
     scroll padding. */
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - Math.max(headerH + 24, pad)) });
  if (el.matches("a[href], button, input, select, textarea, [tabindex]")) {
    try { el.focus({ preventScroll: true }); } catch {}
  }
  return true;
}

/* After a close: focus back on what opened the dialog, or, when that
   was the page itself or is gone, on nothing, so the next key goes to
   the page and "/" opens search again at once. */
function settleFocus() {
  if (!modal || modal.open || !modal.contains(document.activeElement)) return;
  if (opener && opener !== document.body && opener.isConnected && !modal.contains(opener)) {
    try { opener.focus({ preventScroll: true }); } catch {}
  }
  if (modal.contains(document.activeElement)) document.activeElement.blur();
}

/* The page may have asked for search before this module ran: the
   inline script in layouts/base.njk takes Ctrl K, "/" and the Search
   button from the first frame, and keeps what is typed after them. */
const early = typeof window.openSearch === "function" && typeof window.openSearch.take === "function" ? window.openSearch : null;

function openSearch() {
  const el = build();
  if (!el.open) {
    opener = document.activeElement;
    /* Each opening starts empty, even when the last close has not
       been told yet (its handler empties the field too). */
    if (input.value) { input.value = ""; render(); }
    el.showModal();
    fitToViewport();
  }
  input.focus();
  if (!loaded) loadTexts().then(render);
  if (!commands) loadCommandLine().then(() => { if (modal && modal.open) render(); });
  render();
}
window.openSearch = openSearch;

/* Search asked for before this module ran: open it now, with every key
   typed since, in order. */
if (early) {
  const asked = early.take();
  if (asked) {
    openSearch();
    if (asked.opener && asked.opener.isConnected) opener = asked.opener;
    if (asked.text) { input.value = asked.text; render(); }
  }
}
/* For the command line's "Open Settings at" on the Settings page. */
window.gtSearchGoTo = goTo;

/* The texts start loading the moment search looks wanted, so results
   are complete by the time the first word is typed. */
for (const b of document.querySelectorAll("#header-search, [data-menu-search]")) {
  for (const ev of ["pointerenter", "focus", "touchstart"]) b.addEventListener(ev, () => { loadTexts(); }, { once: true, passive: true });
}

/* ---------------------------------------------------------------- *
 * The /search/ page                                                  *
 * ---------------------------------------------------------------- */
const pageInput = document.getElementById("search-page-input");
const pageOut = document.getElementById("search-page-results");
const pageSummary = document.getElementById("search-page-summary");

if (pageInput && pageOut) {
  const params = new URLSearchParams(location.search);
  pageInput.value = params.get("q") || "";

  const renderPage = () => {
    const q = pageInput.value.trim();
    /* Nothing is listed until something is typed (the owner's answer of
       14 November 2026, plans/quiet.md section 7, stream G): the page
       opens on its field alone. The site map lists every page. */
    if (!q) {
      if (pageSummary) pageSummary.textContent = "";
      pageOut.innerHTML = "";
      return;
    }
    const hits = search(q);
    if (pageSummary) {
      pageSummary.textContent = hits.length ? `${hits.length} ${hits.length === 1 ? "result" : "results"} for "${q}"` : (loaded ? "" : "Searching…");
    }
    if (!hits.length) {
      pageOut.innerHTML = loaded
        ? `<p class="search-page__empty">Nothing matches "${esc(q)}". Try another word, or look through the <a href="/sitemap/">site map</a>.</p>`
        : "";
      return;
    }
    const groups = KINDS.map(([kind, name]) => [kind, name, hits.filter((h) => h.kind === kind)]).filter(([, , list]) => list.length);
    /* A group draws its first PAGE_GROUP_SHOWN results, and Show all
       draws the rest: a short query ("f") matches thousands, and drawing
       them all at each key made typing slow. The heading's count is the
       whole group's. */
    pageGroups = new Map(groups.map(([kind, , list]) => [kind, list]));
    pageOut.innerHTML = groups.map(([kind, name, list]) => `
      <section class="search-group" aria-labelledby="search-group-${kind.toLowerCase()}">
        <h2 class="search-group__title" id="search-group-${kind.toLowerCase()}">${name} <span class="search-group__count">${list.length}</span></h2>
        <ul class="search-group__list">
          ${list.slice(0, PAGE_GROUP_SHOWN).map(item).join("")}
        </ul>${list.length > PAGE_GROUP_SHOWN ? `
        <button type="button" class="btn search-group__more" data-search-more="${kind}">Show all ${list.length.toLocaleString("en-US")}</button>` : ""}
      </section>`).join("");
  };
  let pageGroups = new Map();
  pageOut.addEventListener("click", (e) => {
    const more = e.target.closest("[data-search-more]");
    if (!more) return;
    const list = pageGroups.get(more.dataset.searchMore) || [];
    const ul = more.parentElement.querySelector(".search-group__list");
    ul.insertAdjacentHTML("beforeend", list.slice(PAGE_GROUP_SHOWN).map(item).join(""));
    const next = ul.children[PAGE_GROUP_SHOWN];
    more.remove();
    if (next) next.querySelector("a").focus();
  });
  function item(r) { return `<li><a class="search-result" href="${esc(r.url)}"><span class="search-result__title">${esc(r.title)}</span>${r.sub ? `<span class="search-result__sub">${esc(r.sub)}</span>` : ""}${r.body ? `<span class="search-result__excerpt">${esc(r.body)}</span>` : ""}</a></li>`; }

  pageInput.addEventListener("input", () => {
    renderPage();
    const q = pageInput.value.trim();
    history.replaceState(null, "", q ? `?q=${encodeURIComponent(q)}` : location.pathname);
  });
  pageInput.focus();
  loadTexts().then(renderPage);
  renderPage();
}
