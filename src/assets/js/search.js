/* Site search: the dialog (Ctrl K or ⌘K, or what is typed in the
   search field of your picture's menu, which "/" opens: release 200) and the /search/ page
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
import { pageEntry, makeIndex, readFiles, textEntries, answer, KINDS } from "./search-core.js";

const PAGES = [
  { title: "Practice page", url: "/practice/", section: "Practice" },
  { title: "Today's quote", url: "/practice/?mode=quote&quote=daily", section: "Practice" },
  /* More modes (release 114 on), the page's own title: the menus name
     it Every mode since release 185, and give this entry their words. */
  { title: "More modes", url: "/modes/", section: "Practice", keywords: "modes proverbs proverb sayings mental math arithmetic sums" },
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
  { title: "Field Manual", url: "/guide/", section: "More", keywords: "guide help user guide" },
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
  { title: "English, every word", url: "/wordlists/en-every/", section: "Library", keywords: "all words every word rare webster dictionary largest biggest list" },
  { title: "Uncommon words", url: "/wordlists/en-uncommon/", section: "Library", keywords: "rare words webster dictionary vocabulary" },
  { title: "Long words", url: "/wordlists/en-long/", section: "Library", keywords: "long words webster dictionary ten letters" },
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
  { title: "Lesson trends", url: "/stats/#lesson-trends", section: "You" },
  { title: "Slowest letter pairs", url: "/stats/#bigram-chord", section: "You" },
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
  /* The accessibility statement (release 279), in the footer too. */
  { title: "Accessibility", url: "/accessibility/", section: "More", keywords: "accessibility statement a11y wcag screen reader keyboard only reduced motion contrast report a barrier" },
  /* Off the footer since release 76 (N.3), so their old description
     words live here now. */
  { title: "Terms", url: "/terms/", section: "More", keywords: "terms of use plain-english" },
  { title: "License", url: "/license/", section: "More", keywords: "license cc0 public domain dedication copyright code open free third party credits" },
  /* Terrain and the Dead Drop since 22 November 2026 (the owner's
     renames), found by their old names too. */
  { title: "Terrain", url: "/sitemap/", section: "More", keywords: "site map sitemap every page" },
  { title: "Dead Drop", url: "/contact/", section: "More", keywords: "contact feedback write to me" },
];

/* How many results the dialog lists; the search page lists them all. */
const SHOWN = 12;

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

/* ---------------------------------------------------------------- *
 * The index                                                        *
 * ---------------------------------------------------------------- */
/* Two halves (owner, 17 November 2026: "Search still takes too long on
   second key press"). The pages (PAGES above and the generated ones)
   are a few hundred entries, kept and scored here, so they are drawn at
   once on every key, as are the commands. The ~13,000 texts are kept,
   scored and sorted by search-worker.js, off the page's thread; their
   results join the list when it answers, if the field still holds what
   they answer. The fold, the entries and the scoring are one module,
   search-core.js, used by both. */
let extraPages = [];
let pageIdx = null;
const pagesIndex = () => pageIdx || (pageIdx = makeIndex(PAGES.concat(extraPages).map(pageEntry)));
/* A navigation entry for an address PAGES already has gives it the
   menu's section and its words, and is not listed twice. */
function takePages(generated) {
  const byUrl = new Map(PAGES.map((p) => [p.url, p]));
  for (const n of generated) {
    if (!n || !n.nav || !byUrl.has(n.url)) continue;
    const p = byUrl.get(n.url);
    if (p.taken) continue;
    p.taken = true;
    p.section = n.section;
    p.keywords = [p.keywords, n.keywords].filter(Boolean).join(" ");
  }
  extraPages = generated.filter((p) => p && p.title && p.url && !byUrl.has(p.url));
  pageIdx = null;
}

/* The texts and the generated pages, fetched once, on the first sign
   that search is wanted (a hover over or focus on Search, or opening
   it). The pages are searchable before they arrive, and the texts once
   `loaded`. */
let loading = null, loaded = false;
/* The worker once its index is made; else the index made here. */
let worker = null, here = null;
let askSeq = 0;
const waiting = new Map();
/* What to draw again when the texts arrive or go. */
const redraws = new Set();
const redraw = () => { for (const f of redraws) f(); };

/* A module worker runs here: the browser reads the `type` asked for
   (an older Safari runs classic workers only, and never reads it). */
function moduleWorkers() {
  let ok = false;
  try { new Worker("data:,", { get type() { ok = true; return "module"; } }).terminate(); } catch {}
  return ok;
}
/* Where a module worker cannot run, everything happens here, as before
   the worker: the files are read on this thread and the entries made a
   few milliseconds at a time, with the page free between. */
async function loadHere() {
  const { generated, sources } = await readFiles();
  takePages(generated);
  const out = [];
  let t = performance.now();
  for (const e of textEntries(sources)) {
    out.push(e);
    if (performance.now() - t > 8) { await new Promise((r) => setTimeout(r, 0)); t = performance.now(); }
  }
  here = makeIndex(out);
  loaded = true;
}
function loadTexts() {
  if (loading) return loading;
  loading = new Promise((done) => {
    const fallBack = () => loadHere().then(done, done);
    if (typeof Worker !== "function" || !moduleWorkers()) { fallBack(); return; }
    let w, ready = false;
    /* With this build's ?v=, as every script here has. */
    try { w = new Worker(new URL("./search-worker.js" + new URL(import.meta.url).search, import.meta.url), { type: "module" }); } catch { fallBack(); return; }
    /* A worker that fails: the rest happens here. Questions it had not
       answered are answered with nothing, and asked again here. */
    const fail = () => {
      try { w.terminate(); } catch {}
      worker = null;
      for (const r of waiting.values()) r(null);
      waiting.clear();
      if (!ready) { fallBack(); return; }
      loaded = false;
      loadHere().then(redraw, redraw);
    };
    w.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); fail(); };
    w.onmessageerror = fail;
    w.onmessage = (e) => {
      const d = e.data || {};
      if (d.id != null) {
        const r = waiting.get(d.id);
        waiting.delete(d.id);
        if (r) r(d);
      } else if (d.pages) { takePages(Array.isArray(d.pages) ? d.pages : []); redraw(); }
      else if (d.ready) { ready = true; worker = w; loaded = true; done(); }
      else if (d.failed) fail();
    };
    w.postMessage({ load: true });
  });
  return loading;
}
/* One question to the texts' index (search-core.js, answer): a promise
   of its answer, or of null when there is none to ask yet. */
function ask(m) {
  if (worker) return new Promise((r) => { const id = ++askSeq; waiting.set(id, r); worker.postMessage({ id, ...m }); });
  if (here) return Promise.resolve(answer(here, m));
  return Promise.resolve(null);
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
  const svg = document.querySelector(".pm-search svg");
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
  listbox.addEventListener("scroll", () => { listScrolled = listbox.scrollTop > 0; }, { passive: true });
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
  if (!q) cmdsFound = null;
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
    toTop();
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
  const pq = pageQuery(q);
  const pages = pagesIndex().query(pq, SHOWN);
  /* The commands, a few among the pages by the same scores (a command
     whose name or value is the query comes first), or all the choices
     of a setting the query names. */
  /* Found once a query: the texts joining the list draw it again. */
  if (!cmdsFound || cmdsFound.q !== q || cmdsFound.of !== commands) cmdsFound = { q, of: commands, found: commands ? commands.findCommands(q, { top: COMMANDS_SHOWN, listing: CHOICES_SHOWN }) : { list: [], listing: false } };
  const found = cmdsFound.found;
  const cmds = found.list.slice(0, found.listing ? CHOICES_SHOWN : COMMANDS_SHOWN).map((c) => ({ ...c, kind: "Command" }));
  /* The texts' best, once the worker has answered this query; asked
     here, and drawn by this again when the answer comes, if the field
     still holds the query. */
  const texts = dialogTexts && dialogTexts.q === pq ? dialogTexts : null;
  if (loaded && !texts && dialogAsked !== pq) {
    dialogAsked = pq;
    ask({ q: pq, top: SHOWN }).then((a) => {
      if (!a || !modal || pageQuery(input.value.trim()) !== pq) return;
      dialogTexts = { q: pq, results: a.results, total: a.total };
      render();
    });
  }
  const all = cmds.concat(pages.results, texts ? texts.results : []).sort((a, b) => b.score - a.score);
  /* The texts joining the list keep the highlight where Up or Down put
     it, on the same result. */
  const was = drawnQ === q && active > 0 ? shown[active] : null;
  shown = all.slice(0, Math.max(SHOWN, found.listing ? cmds.length : 0));
  const kept = was ? shown.findIndex((r) => (r.kind === "Command" ? r.id === was.id : r.url === was.url && r.kind === was.kind)) : -1;
  active = kept > 0 ? kept : (shown.length ? 0 : -1);
  drawnQ = q;
  panel.hidden = false;
  listbox.innerHTML = shown.map(rowHtml).join("");
  /* Until the texts have answered, nothing is said yet. */
  const done = !loaded || texts;
  none.hidden = shown.length > 0;
  none.textContent = shown.length || !done ? "" : (loaded ? `Nothing matches "${q}". Try another word.` : "Searching…");
  input.setAttribute("aria-expanded", shown.length ? "true" : "false");
  if (active >= 0) input.setAttribute("aria-activedescendant", `site-search-opt-${active}`);
  else input.removeAttribute("aria-activedescendant");
  if (kept > 0) listbox.children[kept].scrollIntoView({ block: "nearest" });
  else toTop();
  /* Every result counts, the texts' too. */
  const count = cmds.length + pages.total + (texts ? texts.total : 0);
  if (texts) announce(count ? `${count} ${count === 1 ? "result" : "results"}` : "No results");
}
let dialogTexts = null, dialogAsked = null, drawnQ = null, cmdsFound = null;
/* The list back at its top, only when it has been scrolled: setting it
   lays out the dialog there and then, which the browser otherwise does
   after the key is handled, as a task of its own. */
let listScrolled = false;
const toTop = () => { if (listScrolled) { listbox.scrollTop = 0; listScrolled = false; } };
redraws.add(() => { dialogAsked = null; if (modal && modal.open) render(); });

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
  /* The browser may already have put focus on the page itself (a search
     opened from your picture's menu, which had closed): it still goes
     back to the opener. */
  const lost = !document.activeElement || document.activeElement === document.body;
  if (!modal || modal.open || !(lost || modal.contains(document.activeElement))) return;
  if (opener && opener !== document.body && opener.isConnected && !modal.contains(opener)) {
    try { opener.focus({ preventScroll: true }); } catch {}
  }
  if (modal.contains(document.activeElement)) document.activeElement.blur();
}

/* The page may have asked for search before this module ran: the
   inline script in layouts/base.njk takes Ctrl K, "/" and the Search
   button from the first frame, and keeps what is typed after them. */
const early = typeof window.openSearch === "function" && typeof window.openSearch.take === "function" ? window.openSearch : null;

/* `opts`, from your picture's menu (picture-menu.js): the text already
   typed in its field, and the control to return to on closing. */
function openSearch(opts) {
  const o = opts && typeof opts === "object" && !(opts instanceof Event) ? opts : {};
  const el = build();
  if (!el.open) {
    opener = o.opener || document.activeElement;
    /* Each opening starts empty, even when the last close has not
       been told yet (its handler empties the field too). */
    if (input.value) { input.value = ""; render(); }
    el.showModal();
    fitToViewport();
  }
  input.focus();
  if (o.text) { input.value = o.text; }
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
for (const b of document.querySelectorAll("#section-button-you, [data-pm-search]")) {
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

  /* The texts' groups for the query in the field, once the worker has
     answered it: each kind's first PAGE_GROUP_SHOWN and its count. */
  let texts = null, asked = null;
  /* What is drawn: its query, and the pages' whole list for Show all. */
  let drawn = { q: "", pages: [] };
  const group = (kind, list, count) => {
    const name = KINDS.find(([k]) => k === kind)[1];
    return `
      <section class="search-group" aria-labelledby="search-group-${kind.toLowerCase()}" data-kind="${esc(kind)}" style="contain-intrinsic-size:auto ${Math.min(count, PAGE_GROUP_SHOWN) * 64 + 100}px">
        <h2 class="search-group__title" id="search-group-${kind.toLowerCase()}">${name} <span class="search-group__count">${count}</span></h2>
        <ul class="search-group__list">
          ${list.slice(0, PAGE_GROUP_SHOWN).map(item).join("")}
        </ul>${count > PAGE_GROUP_SHOWN ? `
        <button type="button" class="btn search-group__more" data-search-more="${esc(kind)}">Show all ${count.toLocaleString("en-US")}</button>` : ""}
      </section>`;
  };
  const quick = document.getElementById("search-quick");
  const renderPage = () => {
    const q = pageInput.value.trim();
    /* The quick links show while the field is empty (family G). */
    if (quick) quick.hidden = !!q;
    /* Nothing is listed until something is typed (the owner's answer of
       14 November 2026, plans/quiet.md section 7, stream G): the page
       opens on its field alone. The site map lists every page. */
    if (!q) {
      if (pageSummary) pageSummary.textContent = "";
      pageOut.innerHTML = "";
      drawn = { q: "", pages: [] };
      return;
    }
    const pages = pagesIndex().query(q).results;
    const t = texts && texts.q === q ? texts : null;
    if (loaded && !t) {
      /* The pages at once, in their own group, and the texts' groups
         when the worker answers; until then the last ones stay, so
         nothing below jumps on each key. The summary waits for the
         answer too, since it counts everything. */
      if (asked !== q) {
        asked = q;
        ask({ q, per: PAGE_GROUP_SHOWN }).then((a) => {
          if (!a || pageInput.value.trim() !== q) return;
          texts = { q, groups: a.groups, total: a.total };
          renderPage();
        });
      }
      const old = pageOut.querySelector('.search-group[data-kind="Page"]');
      const html = pages.length ? group("Page", pages, pages.length) : "";
      if (old) old.outerHTML = html;
      else if (html) {
        const empty = pageOut.querySelector(".search-page__empty");
        if (empty) empty.remove();
        pageOut.insertAdjacentHTML("afterbegin", html);
      }
      drawn = { q, pages };
      return;
    }
    /* A group draws its first PAGE_GROUP_SHOWN results, and Show all
       draws the rest: a short query ("f") matches thousands, and drawing
       them all at each key made typing slow. The heading's count is the
       whole group's, and the summary counts every group. */
    const groups = (pages.length ? [{ kind: "Page", results: pages, count: pages.length }] : []).concat(t ? t.groups : []);
    const total = pages.length + (t ? t.total : 0);
    if (pageSummary) {
      pageSummary.textContent = total ? `${total} ${total === 1 ? "result" : "results"} for "${q}"` : (loaded ? "" : "Searching…");
    }
    drawn = { q, pages };
    if (!total) {
      pageOut.innerHTML = loaded
        ? `<p class="search-page__empty">Nothing matches "${esc(q)}". Try another word, or look through the <a href="/sitemap/">site map</a>.</p>`
        : "";
      return;
    }
    pageOut.innerHTML = groups.map((g) => group(g.kind, g.results, g.count)).join("");
  };
  redraws.add(() => { asked = null; renderPage(); });
  /* Show all: the pages' rest is here; a kind of text asks the worker
     for its rest. */
  pageOut.addEventListener("click", (e) => {
    const more = e.target.closest("[data-search-more]");
    if (!more || more.dataset.busy) return;
    more.dataset.busy = "1";
    const kind = more.dataset.searchMore;
    const { q, pages } = drawn;
    const rest = kind === "Page" ? Promise.resolve({ results: pages.slice(PAGE_GROUP_SHOWN) }) : ask({ q, kind, from: PAGE_GROUP_SHOWN });
    rest.then((a) => {
      if (!more.isConnected) return;
      if (!a) { delete more.dataset.busy; return; }
      const ul = more.parentElement.querySelector(".search-group__list");
      ul.insertAdjacentHTML("beforeend", a.results.map(item).join(""));
      const next = ul.children[PAGE_GROUP_SHOWN];
      more.remove();
      if (next) next.querySelector("a").focus();
    });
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
