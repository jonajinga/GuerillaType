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

   What is searched: every page (/data/search-pages.json, written at the
   build from src/_data/searchPages.js, the menus, the games, the word
   lists and layouts, and every lesson, drill and challenge ladder; it
   gives each place its section, Practice, Learn, Library, You or More,
   and its search words), and every book, poem, idiom and fable, each
   opening its own page, and every quote, song, rhyme, tongue twister,
   self-talk line and fact, opening in the reader, and the dictionary's
   word when the query is one. Long texts match only where they hold the
   words as typed; titles, authors and sections also match letters in
   order, so "chrstmas" still finds A Christmas Carol. A query is also
   matched with its words in any order, with a plural read as its
   singular, with the site's other words for the same thing
   (/data/search-pages.json's synonyms), and, when nothing matches as
   typed, with a mistyped word set right ("chirstmas carol"), which
   one line above the list says.

   What loads, and when (plans/search.md, section 5): opening search
   fetches the pages (and the command line) and nothing of the texts; the
   first key asks for the titles; the texts wait for three letters and a
   pause of 300 ms (or the /search/ page's query), and a browser that
   asks to save data gets a row to ask for them instead.

   The dialog is also a command line (command-line.js; plans/parity.md,
   section 8): it finds every setting and a few actions too, and a
   setting's name or value offers to change it there. Those results
   are rows like the rest, saying what Enter will do; the module and
   its index arrive the first time the dialog opens. */
import { pageEntry, makeIndex, readFiles, readTitles, textEntries, titleEntries, answer, weak, WEAK, KINDS, low } from "./search-core.js";

/* How many results the dialog lists; the search page lists them all. */
const SHOWN = 12;

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));

/* ---------------------------------------------------------------- *
 * The index                                                        *
 * ---------------------------------------------------------------- */
/* Two halves (owner, 17 November 2026: "Search still takes too long on
   second key press"). The pages (a few hundred entries) are kept and
   scored here, so they are drawn at once on every key, as are the
   commands. The ~13,000 texts are kept, scored and sorted by
   search-worker.js, off the page's thread; their results join the list
   when it answers, if the field still holds what they answer. The fold,
   the entries and the scoring are one module, search-core.js, used by
   both. */
let pageList = [], synonyms = [];
let pageIdx = null;
const pagesIndex = () => pageIdx || (pageIdx = makeIndex(pageList.map(pageEntry), synonyms));

/* The pages, fetched once on this thread, the first time search looks
   wanted (a hover over or focus on Search, or opening it). */
let pagesLoaded = false, pagesAsking = null;
function loadPages() {
  if (pagesAsking) return pagesAsking;
  pagesAsking = fetch("/data/search-pages.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      const pages = d && Array.isArray(d.pages) ? d.pages : [];
      pageList = pages.filter((p) => p && p.title && p.url);
      synonyms = d && Array.isArray(d.synonyms) ? d.synonyms.filter((s) => Array.isArray(s) && s[0] && s[1]) : [];
      pageIdx = null;
      pagesLoaded = true;
      redraw();
    })
    .catch(() => { pagesAsking = null; });
  return pagesAsking;
}

/* The state of the texts: nothing asked, loading, ready, or held (the
   browser asks to save data: a row asks for them). The titles come
   first, at the first key; the texts hold them too. `gen` counts the
   times the index changed, so an answer from an older one is asked
   again. */
let titlesAsked = false, titlesReady = false;
let textsState = "idle";
let gen = 0;
/* The worker once started; else the index made here. */
let worker = null, here = null, hereFull = false;
let askSeq = 0;
const waiting = new Map();
/* What to draw again when the index changes. */
const redraws = new Set();
const redraw = () => { for (const f of redraws) f(); };
/* What to draw again when something else arrives (the dictionary). */
const refreshes = new Set();
const refresh = () => { for (const f of refreshes) f(); };
const saveData = () => { try { return !!(navigator.connection && navigator.connection.saveData); } catch { return false; } };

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
async function loadHere(step) {
  if (step === "titles") {
    const d = await readTitles();
    if (d && !hereFull) here = makeIndex([...titleEntries(d)]);
    titlesReady = true;
    gen++;
    return;
  }
  const { sources } = await readFiles();
  const out = [];
  let t = performance.now();
  for (const e of textEntries(sources)) {
    out.push(e);
    if (performance.now() - t > 8) { await new Promise((r) => setTimeout(r, 0)); t = performance.now(); }
  }
  here = makeIndex(out);
  hereFull = true;
  titlesReady = true;
  textsState = "ready";
  gen++;
}
const loadFallback = (step) => loadHere(step).then(redraw, redraw);
let workerTried = false;
function startWorker() {
  if (worker) return worker;
  if (workerTried) return null;
  workerTried = true;
  if (typeof Worker !== "function" || !moduleWorkers()) return null;
  let w;
  /* With this build's ?v=, as every script here has. */
  try { w = new Worker(new URL("./search-worker.js" + new URL(import.meta.url).search, import.meta.url), { type: "module" }); } catch { return null; }
  /* A worker that fails: the rest happens here. Questions it had not
     answered are answered with nothing, and asked again here. */
  const fail = () => {
    try { w.terminate(); } catch {}
    worker = null;
    for (const r of waiting.values()) r(null);
    waiting.clear();
    titlesReady = false;
    if (textsState === "ready") textsState = "loading";
    loadFallback("titles");
    if (textsState === "loading") loadFallback("texts");
  };
  w.onerror = (e) => { if (e && e.preventDefault) e.preventDefault(); fail(); };
  w.onmessageerror = fail;
  w.onmessage = (e) => {
    const d = e.data || {};
    if (d.id != null) {
      const r = waiting.get(d.id);
      waiting.delete(d.id);
      if (r) r(d.skip ? null : d);
    } else if (d.ready) {
      titlesReady = true;
      if (d.ready === "texts") textsState = "ready";
      gen++;
      redraw();
    } else if (d.failed) fail();
  };
  worker = w;
  return w;
}
/* The first key: the titles. */
function loadTitles() {
  if (titlesAsked) return;
  titlesAsked = true;
  const w = startWorker();
  if (w) w.postMessage({ load: "titles" }); else loadFallback("titles");
}
/* Three letters and a pause, or the search page, or the row's press. */
function loadTexts(force) {
  if (textsState === "loading" || textsState === "ready") return;
  if (textsState === "held" && !force) return;
  textsState = "loading";
  const w = startWorker();
  if (w) w.postMessage({ load: "texts" }); else loadFallback("texts");
  redraw();
}
/* One question to the index (search-core.js, answer): a promise of its
   answer, or of null when there is none to ask yet. */
function ask(m) {
  if (worker) return new Promise((r) => { const id = ++askSeq; waiting.set(id, r); worker.postMessage({ id, ...m }); });
  if (here) return Promise.resolve(answer(here, m));
  return Promise.resolve(null);
}
/* Nothing matched as typed (or only letters in order): the query set
   right, by the pages' words if that finds a page, else the texts', and
   the texts' answer to it when that is where it came from. */
async function askFix(q, m) {
  const pf = pagesIndex().fix(q);
  const pagesFound = pf && !weak(pagesIndex().query(pf, SHOWN));
  const a = await ask({ q, ...m, fix: true });
  const wc = a && a.corrected;
  const cq = pagesFound ? pf : wc || null;
  return { cq, a: wc && cq === wc ? a : null };
}
/* Whether the state of the loading lets "Nothing matches" be said for a
   query: the pages and the titles have answered, and the texts are in
   or held, or the query is too short to ask for them. */
const stateOk = (q) => pagesLoaded && titlesReady && (textsState === "ready" || textsState === "held" || q.length < 3);

/* ---------------------------------------------------------------- *
 * The dictionary                                                     *
 * ---------------------------------------------------------------- */
/* One word of three letters or more is looked up: its letter's list of
   pages (the first headword of each, and how many it holds), then the
   one page that would hold it (/data/dictionary/az/). A match is a row
   of its own, which opens the dictionary at that word. */
const dictFiles = new Map();
function getJson(url) {
  let p = dictFiles.get(url);
  if (!p) {
    p = fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).catch((e) => { dictFiles.delete(url); throw e; });
    dictFiles.set(url, p);
  }
  return p;
}
async function lookUp(w) {
  const letter = w[0];
  const list = await getJson(`/data/dictionary/az/${letter}.json`);
  let k = 0;
  for (let i = 0; i < list.length; i++) if (String(list[i][0]).toLowerCase() <= w) k = i;
  const entries = await getJson(`/data/dictionary/az/${letter}-${k}.json`);
  const e = entries.find((x) => x && x.e === w);
  if (!e) return null;
  const first = e.s && e.s[0] && e.s[0][1] || "";
  return { kind: "Dictionary", title: e.w, sub: [e.p, first].filter(Boolean).join(" "), url: `/library/dictionary/#${encodeURIComponent(e.e)}`, score: 95 };
}
let dictFound = null, dictTimer = 0, dictWord = "";
/* `now()` is what the field holds, folded: an answer for a word no
   longer in it is dropped. */
function wantDictionary(query, now) {
  const w = low(query).trim();
  if (!/^[a-z]{3,}$/.test(w)) { dictWord = ""; clearTimeout(dictTimer); return; }
  if ((dictFound && dictFound.q === w) || dictWord === w) return;
  dictWord = w;
  clearTimeout(dictTimer);
  dictTimer = setTimeout(async () => {
    let row = null;
    try { row = await lookUp(w); } catch { row = null; }
    if (dictWord === w) dictWord = "";
    if (now() !== w) return;
    dictFound = { q: w, row };
    refresh();
  }, 150);
}
const dictRow = (query) => { const w = low(query).trim(); return dictFound && dictFound.q === w && dictFound.row ? dictFound.row : null; };

/* ---------------------------------------------------------------- *
 * The dialog                                                         *
 * ---------------------------------------------------------------- */
let modal = null, input = null, panel = null, listbox = null, none = null, note = null, status = null, seeAll = null;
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
      <p class="site-search__note" hidden></p>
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
  note = el.querySelector(".site-search__note");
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

/* The texts wait for three letters and a pause of 300 ms (or the row,
   when the browser asks to save data). */
let textsTimer = 0, textsTimerFor = "";
function wantTexts(pq, stillHere) {
  if (pq.length < 3) { clearTimeout(textsTimer); textsTimerFor = ""; return; }
  if (textsState !== "idle" || textsTimerFor === pq) return;
  textsTimerFor = pq;
  clearTimeout(textsTimer);
  textsTimer = setTimeout(() => {
    textsTimerFor = "";
    if (!stillHere() || textsState !== "idle") return;
    if (saveData()) { textsState = "held"; render(); } else loadTexts();
  }, 300);
}
/* The row a browser that saves data is offered, last in the list. */
const HELD_ROW = { kind: "Command", id: "search-texts", title: "Search inside the texts", held: true };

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
    note.hidden = true;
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
    note.hidden = true;
    listbox.innerHTML = "";
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    announce("");
    wantTexts("", () => false);
    return;
  }
  const pq = pageQuery(q);
  const typed = () => pageQuery(input.value.trim()) === pq;
  /* The first key asks for the titles, three letters and a pause for
     the texts, and one word for the dictionary. */
  loadPages();
  loadTitles();
  wantTexts(pq, () => modal.open && typed());
  wantDictionary(pq, () => low(pageQuery(input.value.trim())).trim());
  /* A query set right (below) is what is searched, as the typed one
     found nothing. */
  const fixed = fixOf && fixOf.q === pq && fixOf.gen === gen ? fixOf.cq : null;
  const eq = fixed || pq;
  const pages = pagesIndex().query(eq, SHOWN);
  /* The commands, a few among the pages by the same scores (a command
     whose name or value is the query comes first), or all the choices
     of a setting the query names. */
  /* Found once a query: the texts joining the list draw it again. */
  const cq = fixed || q;
  if (!cmdsFound || cmdsFound.q !== cq || cmdsFound.of !== commands || cmdsFound.syn !== synonyms) cmdsFound = findAll(cq);
  const found = cmdsFound.found;
  const cmds = cmdsFound.list;
  /* The texts' best, once the worker has answered this query (an answer
     of an older index stays until the newer one comes); asked here, and
     drawn by this again when the answer comes, if the field still holds
     the query. */
  const texts = dialogTexts && dialogTexts.q === eq ? dialogTexts : null;
  const fresh = !!texts && texts.gen === gen;
  if (titlesReady && !fresh && dialogAsked !== `${eq}\0${gen}`) {
    const g = gen;
    dialogAsked = `${eq}\0${gen}`;
    ask({ q: eq, top: SHOWN }).then((a) => {
      if (!a || !modal || !typed()) return;
      dialogTexts = { q: eq, gen: g, results: a.results, total: a.total };
      render();
    });
  }
  const dict = dictRow(pq);
  /* The texts rank a little under the site's own places of the same
     score: "poems" finds Poetry before a book of poems. */
  const all = cmds.concat(pages.results, dict ? [dict] : [], texts ? texts.results.map((r) => ({ ...r, score: r.score * 0.95 })) : []).sort((a, b) => b.score - a.score);
  /* The texts joining the list keep the highlight where Up or Down put
     it, on the same result. */
  const was = drawnQ === q && active > 0 ? shown[active] : null;
  shown = all.slice(0, Math.max(SHOWN, found.listing ? cmds.length : 0));
  /* Nothing matched as typed (a hit of letters in order alone is not a
     match), and everything has answered: ask for the query set right,
     once. */
  const strong = cmds.some((c) => c.score >= 100) || !!dict || (pages.results[0] && pages.results[0].score >= WEAK) || (texts && texts.results[0] && texts.results[0].score >= WEAK);
  let fixPending = false;
  if (!strong && !fixed && fresh && stateOk(pq)) {
    const key = `${pq}\0${gen}`;
    if (!(fixOf && fixOf.k === key)) {
      fixPending = true;
      if (fixAsked !== key) {
        fixAsked = key;
        const g = gen;
        askFix(pq, { top: SHOWN }).then(({ cq: c, a }) => {
          if (!modal || !typed()) return;
          if (a) dialogTexts = { q: c, gen: g, results: a.results, total: a.total };
          fixOf = { k: key, q: pq, gen: g, cq: c };
          render();
        });
      }
    }
  }
  if (textsState === "held" && pq.length >= 3) shown.push(HELD_ROW);
  const kept = was ? shown.findIndex((r) => (r.kind === "Command" ? r.id === was.id : r.url === was.url && r.kind === was.kind)) : -1;
  active = kept > 0 ? kept : (shown.length ? 0 : -1);
  drawnQ = q;
  panel.hidden = false;
  note.hidden = !fixed;
  note.textContent = fixed ? `Results for “${fixed}”` : "";
  listbox.innerHTML = shown.map(rowHtml).join("");
  /* "Nothing matches" waits until the pages, the titles and the texts
     (or the held row) have answered; before, "Searching…". */
  const said = stateOk(pq) ? (fresh && !fixPending ? `Nothing matches "${q}". Try another word.` : "") : "Searching…";
  none.hidden = shown.length > 0;
  none.textContent = shown.length ? "" : said;
  input.setAttribute("aria-expanded", shown.length ? "true" : "false");
  if (active >= 0) input.setAttribute("aria-activedescendant", `site-search-opt-${active}`);
  else input.removeAttribute("aria-activedescendant");
  if (kept > 0) listbox.children[kept].scrollIntoView({ block: "nearest" });
  else toTop();
  /* Every result counts, the texts' too. */
  const count = cmds.length + pages.total + (dict ? 1 : 0) + (texts ? texts.total : 0);
  if (fixed) announce(`Results for “${fixed}”`);
  else if (texts) announce(count ? `${count} ${count === 1 ? "result" : "results"}` : (said ? "No results" : ""));
}
/* The commands for a query: as typed, and each other word for the same
   thing asked as well (a little under), so "caret" lists the cursor's
   settings. */
function findAll(q) {
  const found = commands ? commands.findCommands(q, { top: COMMANDS_SHOWN, listing: CHOICES_SHOWN }) : { list: [], listing: false };
  let list = found.list.slice(0, found.listing ? CHOICES_SHOWN : COMMANDS_SHOWN).map((c) => ({ ...c, kind: "Command" }));
  if (commands && !found.listing) {
    const padded = ` ${low(q).trim()} `;
    const more = [];
    for (const [from, to] of synonyms) {
      const f = ` ${low(from).trim()} `;
      if (!padded.includes(f)) continue;
      for (const c of commands.findCommands(padded.replace(f, ` ${low(to).trim()} `).trim(), { top: COMMANDS_SHOWN, listing: CHOICES_SHOWN }).list.slice(0, COMMANDS_SHOWN)) more.push({ ...c, kind: "Command", score: c.score * 0.95 });
    }
    if (more.length) {
      const by = new Map();
      for (const c of list.concat(more)) { const was = by.get(c.id); if (!was || c.score > was.score) by.set(c.id, c); }
      list = [...by.values()].sort((a, b) => b.score - a.score).slice(0, COMMANDS_SHOWN);
    }
  }
  return { q, of: commands, syn: synonyms, found, list };
}
let dialogTexts = null, dialogAsked = null, drawnQ = null, cmdsFound = null;
/* The query set right: { k, q, gen, cq } (cq null when nothing fits). */
let fixOf = null, fixAsked = null;
/* The list back at its top, only when it has been scrolled: setting it
   lays out the dialog there and then, which the browser otherwise does
   after the key is handled, as a task of its own. */
let listScrolled = false;
const toTop = () => { if (listScrolled) { listbox.scrollTop = 0; listScrolled = false; } };
redraws.add(() => { dialogAsked = null; fixOf = null; fixAsked = null; if (modal && modal.open) render(); });
refreshes.add(() => { if (modal && modal.open) render(); });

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
  if (r.held) { loadTexts(true); return; }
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
  loadPages();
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

/* The pages start loading the moment search looks wanted (the texts
   wait for typing), so the first word finds them at once. */
for (const b of document.querySelectorAll("#section-button-you, [data-pm-search]")) {
  for (const ev of ["pointerenter", "focus", "touchstart"]) b.addEventListener(ev, () => { loadPages(); }, { once: true, passive: true });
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
  /* The query set right, when nothing matched as typed. */
  let pageFix = null, pageFixAsked = null;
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
    /* On this page the texts load at once for three letters, the titles
       for fewer. */
    loadPages();
    if (q.length >= 3) loadTexts(true); else loadTitles();
    wantDictionary(q, () => low(pageInput.value.trim()).trim());
    const fixed = pageFix && pageFix.q === q && pageFix.gen === gen ? pageFix.cq : null;
    const eq = fixed || q;
    const pages = pagesIndex().query(eq).results;
    const dict = dictRow(q);
    const t = texts && texts.q === eq ? texts : null;
    const fresh = !!t && t.gen === gen;
    if (titlesReady && !fresh && asked !== `${eq}\0${gen}`) {
      const g = gen;
      asked = `${eq}\0${gen}`;
      ask({ q: eq, per: PAGE_GROUP_SHOWN }).then((a) => {
        if (!a || pageInput.value.trim() !== q) return;
        texts = { q: eq, gen: g, groups: a.groups, total: a.total };
        renderPage();
      });
    }
    if (titlesReady && !t) {
      /* The pages at once, in their own group, and the texts' groups
         when the worker answers; until then the last ones stay, so
         nothing below jumps on each key. The summary waits for the
         answer too, since it counts everything. */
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
    const groups = (pages.length ? [{ kind: "Page", results: pages, count: pages.length }] : [])
      .concat(t ? t.groups : [])
      .concat(dict ? [{ kind: "Dictionary", results: [dict], count: 1 }] : []);
    const total = pages.length + (dict ? 1 : 0) + (t ? t.total : 0);
    /* Nothing matched as typed, and everything has answered: ask for the
       query set right, once. */
    let fixPending = false;
    if (!total && !fixed && fresh && stateOk(q)) {
      const key = `${q}\0${gen}`;
      if (!(pageFix && pageFix.k === key)) {
        fixPending = true;
        if (pageFixAsked !== key) {
          pageFixAsked = key;
          const g = gen;
          askFix(q, { per: PAGE_GROUP_SHOWN }).then(({ cq: c, a }) => {
            if (pageInput.value.trim() !== q) return;
            if (a) texts = { q: c, gen: g, groups: a.groups, total: a.total };
            pageFix = { k: key, q, gen: g, cq: c };
            renderPage();
          });
        }
      }
    }
    const settled = stateOk(q) && fresh && !fixPending;
    if (pageSummary) {
      const word = total === 1 ? "result" : "results";
      pageSummary.textContent = total ? (fixed ? `${total} ${word} for “${fixed}”` : `${total} ${word} for "${q}"`) : (stateOk(q) ? "" : "Searching…");
    }
    drawn = { q: eq, pages };
    if (!total) {
      pageOut.innerHTML = settled
        ? `<p class="search-page__empty">Nothing matches "${esc(q)}". Try another word, or look through the <a href="/sitemap/">site map</a>.</p>`
        : "";
      return;
    }
    pageOut.innerHTML = groups.map((g) => group(g.kind, g.results, g.count)).join("");
  };
  redraws.add(() => { asked = null; pageFix = null; pageFixAsked = null; renderPage(); });
  refreshes.add(renderPage);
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
  loadPages();
  renderPage();
}
