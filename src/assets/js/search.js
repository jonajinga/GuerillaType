/* Site search: the dialog (Ctrl K or ⌘K, or what is typed in the
   search field of your picture's menu, which "/" opens: release 200) and the /search/ page
   (plans/navigation.md, section 12; the owner's request of 1 November
   for a quiet search, fast to type into).

   The dialog opens on its panel (release S2, plans/search.md): Continue,
   Start, Recent, Places (and Settings with the command line's menus)
   before anything is typed; then results in groups (Actions, Settings,
   Pages, Guide, Lessons, Library, Games, Dictionary), three rows a group
   and twelve in all, each an icon, a title and one line saying what it
   is, and "See all results" for the page; with none, a sentence and the
   group Try. A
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

   The /search/ page (release S3) takes the same design: with nothing
   typed it shows the panel's groups, made by the same functions
   (emptyLayout and groupHtml), as ordinary links and buttons in
   ordinary lists, not a listbox; typed, its groups by kind carry the
   dialog's icons, marked titles and commands; with nothing found it
   offers the dialog's Try rows.

   The dialog is also a command line (command-line.js; plans/options.md,
   section 8): it finds every setting and a few actions too, and a
   setting's name or value offers to change it there. Those results
   are rows like the rest, saying what Enter will do; the module and
   its index arrive the first time the dialog opens. */
import { poemHref } from "./engine/poem-id.js";
import { pageEntry, pagesOf, makeIndex, readFiles, readTitles, textEntries, titleEntries, answer, weak, WEAK, KINDS, low, stem } from "./search-core.js";
import { getActive } from "./profiles.js";
import { icon } from "./util/icons.js";
import { afterClose } from "./util/close-after-fade.js";
import { dataUrl, dataBase } from "./engine/data-url.js";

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
/* A list that did not come. Said in place of "Searching…", which would
   stand for good. None is asked for again until the next key, or each
   answer that did not come would draw the page, and that would ask. */
const missed = new Set();
const MISSED = "This did not load. Check your connection and try again.";
function loadPages() {
  if (pagesAsking || missed.has("pages")) return pagesAsking;
  pagesAsking = fetch("/data/search-pages.json")
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((d) => {
      pageList = pagesOf(d);
      synonyms = d && Array.isArray(d.synonyms) ? d.synonyms.filter((s) => Array.isArray(s) && s[0] && s[1]) : [];
      pageIdx = null;
      lessonTitles = null;
      pagesLoaded = true;
      redraw();
    })
    .catch(() => { pagesAsking = null; missed.add("pages"); redraw(); });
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
  /* A child's place reads its lists on this thread, where its guard is
     (src/child-place-js.njk): a worker would fetch them whole. */
  if (window.__childBooks) return false;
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
    if (!d && !hereFull) throw new Error("titles");
    if (d && !hereFull) here = makeIndex([...titleEntries(d)]);
    titlesReady = true;
    gen++;
    return;
  }
  const { sources } = await readFiles(dataUrl);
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
const loadFallback = (step) => loadHere(step).then(redraw, () => { missed.add(step); redraw(); });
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
  if (w) w.postMessage({ load: "texts", base: dataBase() }); else loadFallback("texts");
  redraw();
}
/* The lists that did not come, asked for again: at the next key. */
function askAgain() {
  if (!missed.size) return;
  const again = [...missed];
  missed.clear();
  for (const what of again) if (what === "pages") loadPages(); else if (what === "texts" || !titlesReady) loadFallback(what);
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
  const list = await getJson(dataUrl(`/data/dictionary/az/${letter}.json`));
  let k = 0;
  for (let i = 0; i < list.length; i++) if (String(list[i][0]).toLowerCase() <= w) k = i;
  const entries = await getJson(dataUrl(`/data/dictionary/az/${letter}-${k}.json`));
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
let modal = null, input = null, panel = null, listbox = null, none = null, note = null, status = null, seeAll = null, foot = null;
/* Whether the person has moved the highlight with the arrow keys since
   the last key typed: Home and End then move the list, else the text
   cursor (see onKey). */
let chosen = false;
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
      <p class="site-search__none" hidden></p>
      <div class="site-search__results" id="site-search-results" role="listbox" aria-label="Results"></div>
      <div class="site-search__foot" hidden><a class="site-search__see-all" href="/search/">See all results</a></div>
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
  foot = el.querySelector(".site-search__foot");
  /* Drawn at each key: a growing query scores only the last one's
     matches (search), so this stays quick, and what is shown is always
     what was typed. */
  input.addEventListener("input", () => { chosen = false; askAgain(); render(); });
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
    active = -1; drawnQ = null; chosen = false;
    /* The list is not redrawn under the fade; a search opened again
       meanwhile keeps what it has (plans/motion-2.md, fault 11). */
    afterClose(el, () => { if (el.open) return; input.value = ""; render(); });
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
    if (!row) return;
    noteOpened(shown[Number(row.dataset.idx)]);
    // A new tab or window is the browser's business; leave it alone.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (goTo(row.getAttribute("href"))) e.preventDefault();
  });
  modal = el;
  return el;
}

/* The line under a result's title: a page's section; for a text, its
   kind and then what else is known ("Quote · Robert Frost"). */
const meta = (r) => (r.kind === "Page" || r.kind === "Command" ? r.sub : [r.kind, r.sub].filter(Boolean).join(" · "));

/* The matched words of a title are set heavier (<b>, weight only): a
   word that starts with a word of the query, or equals it after stem;
   only the letters typed when it starts with them. */
function marked(title, q) {
  const toks = low(q).split(/\s+/).filter(Boolean);
  if (!toks.length) return esc(title);
  return String(title).split(/(\s+)/).map((w) => {
    const f = low(w);
    const t = f && toks.find((x) => f.startsWith(x) || stem(f) === stem(x));
    if (!t) return esc(w);
    const k = f.startsWith(t) ? Math.min(w.length, t.length + (w.length - f.length)) : w.length;
    return `<b>${esc(w.slice(0, k))}</b>${esc(w.slice(k))}`;
  }).join("");
}

/* A row: its icon, then its title and, when it has one, a line
   under it (an empty line keeps its room, so a title that arrives
   later fills it without moving anything). Rows with an address are
   links; the rest are commands (r.cmd). */
const rowHtml = (r, i, q, pg) => {
  const text = `<span class="site-search__text"><span class="site-search__title">${q ? marked(r.title, q) : esc(r.title)}</span>${r.line != null ? `<span class="site-search__sub">${esc(r.line)}</span>` : ""}</span>`;
  const cls = `site-search__row${r.line != null ? " site-search__row--two" : ""}`;
  const inner = `${icon(r.icon || "compass")}${text}`;
  /* On the search page a row is an ordinary link, or a button when it has
     no address: no role, no highlight; Tab reaches it. */
  if (pg) {
    const at = `data-idx="${i}" data-key="${esc(r.key || r.id || "")}"`;
    return r.cmd
      ? `<button type="button" class="${cls} site-search__row--cmd" ${at}>${inner}</button>`
      : `<a class="${cls}" ${at} href="${esc(r.url)}"${r.record ? ` data-rec data-line="${esc(r.line || "")}"` : ""}>${inner}</a>`;
  }
  const attrs = `id="site-search-opt-${i}" role="option" aria-selected="false" tabindex="-1" data-idx="${i}" data-col="${r.col || 0}"`;
  return r.cmd
    ? `<div class="${cls} site-search__row--cmd" ${attrs} data-cmd="${esc(r.id || "")}">${inner}</div>`
    : `<a class="${cls}" ${attrs} href="${esc(r.url)}">${inner}</a>`;
};
/* A group: its title and rows. In the dialog a role=group of options
   (the rows join `shown`); on the page (`pg`, whose `list` the rows join)
   a section with a heading and a list. */
const groupHtml = (id, title, rows, q, col, pg) => {
  const list = pg ? pg.list : shown;
  const html = rows.map((r) => { r.col = col; const i = list.length; list.push(r); const h = rowHtml(r, i, q, pg); return pg ? `<li>${h}</li>` : h; }).join("");
  if (pg) return `<section class="search-panel__group" aria-labelledby="search-panel-g-${id}"><h2 class="search-panel__title" id="search-panel-g-${id}">${esc(title)}</h2><ul class="search-panel__list">${html}</ul></section>`;
  return `<div class="site-search__group" role="group" aria-labelledby="site-search-g-${id}"><div class="site-search__group-title" id="site-search-g-${id}">${esc(title)}</div>${html}</div>`;
};

/* ---------------------------------------------------------------- *
 * The panel before typing, and its parts                             *
 * ---------------------------------------------------------------- */
const profile = () => { try { return getActive() || null; } catch { return null; } };
const recentOn = () => { const p = profile(); return !(p && p.preferences && p.preferences.recentSearches === false); };
const RECENT_KEY = "gt:search-recent";
/* The last three results opened from search, kept in this browser alone,
   never in the profile and never sent anywhere. */
function readRecent() {
  try {
    const a = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return (Array.isArray(a) ? a : []).filter((x) => x && typeof x.title === "string" && typeof x.url === "string" && /^\/(?!\/)/.test(x.url)).slice(0, 3)
      .map((x) => ({ title: x.title.slice(0, 600), sub: typeof x.sub === "string" ? x.sub.slice(0, 600) : "", url: x.url }));
  } catch { return []; }
}
function addRecent(r) {
  try {
    const list = readRecent().filter((x) => x.url !== r.url);
    list.unshift({ title: r.title, sub: r.sub || "", url: r.url });
    localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 3)));
  } catch {}
}
const clearRecent = () => { try { localStorage.removeItem(RECENT_KEY); } catch {} };
/* A result opened: kept for Recent when it has an address of its own. */
function noteOpened(r) {
  if (!r || !r.record || !r.url || !recentOn()) return;
  addRecent({ title: r.title, sub: r.line || "", url: r.url });
}

/* What the empty panel reads besides the profile: the course's order
   and the missions' engine, fetched when the dialog opens. */
let courseOrder = null, orderAsking = null, missionMod = null, missionAsking = null;
function loadPanelData() {
  if (!orderAsking) {
    orderAsking = fetch("/data/course-order.json").then((r) => (r.ok ? r.json() : [])).then((o) => { courseOrder = Array.isArray(o) ? o : []; refresh(); }).catch(() => { orderAsking = null; });
  }
  if (!missionAsking) {
    missionAsking = import("./engine/missions.js").then((m) => { missionMod = m; refresh(); }).catch(() => { missionAsking = null; });
  }
}
let lessonTitles = null;
function lessonTitle(id) {
  if (!lessonTitles) {
    lessonTitles = new Map();
    for (const p of pageList) {
      const m = /^\/practice\/\?lesson=(\d+)$/.exec(p.url);
      if (m && (/^(Lesson|Drill|Challenge)$/.test(p.sub || "") || !lessonTitles.has(m[1]))) lessonTitles.set(m[1], p.title);
    }
  }
  return lessonTitles.get(String(id)) || "";
}
const passedLessons = () => {
  const p = profile();
  return new Set(Object.keys((p && p.lessonBests) || {}).filter((k) => /^\d+$/.test(k)).map(Number));
};
/* The texts this profile stopped in that search can name by address,
   newest first: a book, a poem, a fable. */
function spotCandidates() {
  const p = profile();
  const res = p && p.resume && typeof p.resume === "object" ? p.resume : {};
  const found = [];
  for (const [k, r] of Object.entries(res)) {
    if (!r || !(Number(r.offset) > 0) || typeof r.at !== "string") continue;
    let m, url = null;
    if ((m = /^b:([^:]+):/.exec(k)) && m[1] !== "custom") url = `/library/${encodeURIComponent(m[1])}/`;
    else if ((m = /^poem:(.+)$/.exec(k))) url = poemHref(m[1]);
    else if ((m = /^parable:(.+)$/.exec(k))) url = `/parables/${encodeURIComponent(m[1])}/`;
    if (url) found.push({ url, at: r.at });
  }
  found.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  const urls = [];
  for (const f of found) if (!urls.includes(f.url)) urls.push(f.url);
  return urls.slice(0, 5);
}
/* The index's answer for those addresses: { key, gen, entries } or null. */
let spotAnswer = null, spotAsked = "";
function spotRow() {
  const urls = spotCandidates();
  if (!urls.length) return null;
  const key = urls.join("|");
  loadTitles();
  const got = spotAnswer && spotAnswer.key === key ? spotAnswer : null;
  if (titlesReady && !(got && got.gen === gen) && spotAsked !== `${key}\0${gen}`) {
    spotAsked = `${key}\0${gen}`;
    const g = gen;
    ask({ urls }).then((a) => {
      if (!a || !(modal || pageOut)) return;
      spotAnswer = { key, gen: g, entries: a.entries || [] };
      refresh();
    });
  }
  if (!got) return { key: "spot", title: "Continue reading", line: "", url: urls[0], icon: "book-open" };
  for (const u of urls) {
    const e = got.entries.find((x) => x.url === u);
    if (e) return { key: "spot", title: e.title, line: `Continue${e.sub ? ` · ${String(e.sub).split(" · ")[0]}` : ""}`, url: u, icon: "book-open" };
  }
  return null;
}
function lessonRows() {
  const passed = passedLessons();
  const order = courseOrder;
  if (passed.size) {
    const next = order ? order.find((id) => !passed.has(Number(id))) : undefined;
    if (order && next == null) return { next: null, first: null };
    return { next: { key: "next-lesson", title: "Next lesson", line: next != null ? lessonTitle(next) : "", url: next != null ? `/practice/?lesson=${next}` : "/lessons/", icon: "lessons" }, first: null };
  }
  const first = order && order.length ? order[0] : null;
  return { next: null, first: { key: "first-lesson", title: "First lesson", line: first != null ? lessonTitle(first) : "", url: first != null ? `/practice/?lesson=${first}` : "/lessons/", icon: "lessons" } };
}
function missionRow(hasHistory) {
  if (!missionMod) return null;
  let d;
  try {
    const accounts = !!document.querySelector('meta[name="gt-api"]') && document.documentElement.hasAttribute("data-signed-in");
    const m = missionMod.missionsNow(profile(), new Date(), { accounts });
    /* A new visitor, who has typed nothing here, is not asked to continue
       anything: the row waits for a first run, a lesson or a spot. */
    if (!hasHistory && !(m.idx && m.idx.days && m.idx.days.size)) return null;
    d = m.daily;
  } catch { return null; }
  if (!d || d.done || !d.tasks || !d.tasks.length) return null;
  const t = d.tasks.find((x) => !x.met);
  return { key: "mission", title: "Today's mission", line: missionMod.missionText(d.tasks, d.all !== false), url: (t && t.href) || "/you/missions/", icon: "today" };
}
/* The person's own test, as the typing page keeps it (tt:first-test):
   "60 seconds" or "25 words"; nothing for any other kind of test. */
function ownTest() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem("tt:first-test") || "{}") || {}; } catch {}
  const m = s.m || "time";
  const n = (v, d) => { const x = parseInt(v, 10); return x > 0 ? x : d; };
  if (m === "time" || m === "tape") { const d = n(s.d, 30); return `${d} ${d === 1 ? "second" : "seconds"}`; }
  if (m === "words") { const w = n(s.w, 25); return `${w} ${w === 1 ? "word" : "words"}`; }
  return null;
}
const PLACES = [
  { key: "p-today", title: "Today", url: "/today/", icon: "todaypicks" },
  { key: "p-stats", title: "Stats", url: "/stats/", icon: "chart-column" },
  { key: "p-settings", title: "Settings", url: "/settings/", icon: "settings" },
  { key: "p-guide", title: "Guide", url: "/guide/", icon: "compass" },
];
/* The groups, left column then right. */
function emptyLayout() {
  loadPanelData();
  const spot = spotRow();
  const lessons = lessonRows();
  const cont = [spot, lessons.next, missionRow(!!spot || !!lessons.next || passedLessons().size > 0)].filter(Boolean);
  const own = ownTest();
  const startRow = { key: "start", title: "Start typing", url: "/", icon: "start" };
  if (own) startRow.line = own;
  const start = [startRow, lessons.first, { key: "quote", title: "Today's quote", url: "/practice/?mode=quote&quote=daily", icon: "quote" }].filter(Boolean);
  const left = [], right = [];
  if (cont.length) left.push(["continue", "Continue", cont]);
  left.push(["start", "Start", start]);
  const rec = recentOn() ? readRecent() : [];
  if (rec.length) {
    const rows = rec.map((x) => { const r = { key: "recent:" + x.url, title: x.title, url: x.url, icon: "clock", record: true }; if (x.sub) r.line = x.sub; return r; });
    rows.push({ key: "clear", cmd: true, id: "clear-recent", clear: true, title: "Clear recent searches", icon: "trash-2" });
    right.push(["recent", "Recent", rows]);
  }
  right.push(["places", "Places", PLACES.map((r) => ({ ...r }))]);
  if (commands && commands.menusOn && commands.menusOn()) {
    const rows = commands.menuCommands().map((c) => ({ ...c, key: "cmd:" + c.id, cmd: true, line: c.sub, icon: /^menu:/.test(c.id) ? "sliders-horizontal" : "play" }));
    if (rows.length) right.push(["settings", "Settings", rows]);
  }
  return { left, right };
}

/* ---------------------------------------------------------------- *
 * Results by group while typing                                      *
 * ---------------------------------------------------------------- */
/* In this order when their best results tie. */
const GROUPS = [["actions", "Actions"], ["settings", "Settings"], ["pages", "Pages"], ["guide", "Guide"], ["lessons", "Lessons"], ["library", "Library"], ["games", "Games"], ["dictionary", "Dictionary"]];
const PER_GROUP = 3;
/* A command that opens Settings at a setting, or lists a setting's
   choices, is a Settings result; one that acts or changes something at
   once is an Action. */
const isSettingCmd = (r) => /^(open|list|menu):/.test(r.id || "");
function groupOf(r) {
  if (r.kind === "Command") return isSettingCmd(r) ? "settings" : "actions";
  if (r.kind === "Page") return r.game ? "games" : r.sub === "Guide" ? "guide" : /^(Lesson|Drill|Challenge)$/.test(r.sub || "") ? "lessons" : "pages";
  if (r.kind === "Dictionary") return "dictionary";
  return "library";
}
const PAGE_ICONS = { Practice: "practice", Learn: "learn", Library: "library", Play: "games", Compete: "compete" };
function iconOf(r) {
  if (r.kind === "Command") {
    if (isSettingCmd(r)) return "sliders-horizontal";
    return /^(theme:|do:light-dark)/.test(r.id || "") ? "sun-moon" : "play";
  }
  if (r.kind === "Page") {
    if (r.game) return "gamepad-2";
    if (r.url === "/stats/") return "chart-column";
    if (r.url === "/today/") return "todaypicks";
    if (/^\/settings\//.test(r.url)) return "settings";
    if (r.sub === "Drill") return "drills";
    if (r.sub === "Challenge") return "challenges";
    if (r.sub === "Lesson") return "lessons";
    return PAGE_ICONS[r.sub] || "compass";
  }
  if (r.kind === "Dictionary") return "dictionary";
  return r.kind === "Quote" || r.kind === "Idiom" ? "quote" : "book-open";
}
function groupTyped(all, listing) {
  const by = new Map();
  for (const r of all) { const g = groupOf(r); if (!by.has(g)) by.set(g, []); by.get(g).push(r); }
  const gs = GROUPS.map(([id, title], i) => ({ id, title, i, rows: by.get(id) || [] })).filter((g) => g.rows.length);
  gs.sort((a, b) => (b.rows[0].score - a.rows[0].score) || (a.i - b.i));
  let left = SHOWN;
  for (const g of gs) {
    const whole = listing && (g.id === "actions" || g.id === "settings");
    g.rows = g.rows.slice(0, whole ? g.rows.length : Math.max(0, Math.min(PER_GROUP, left)));
    if (!whole) left -= g.rows.length;
  }
  return gs.filter((g) => g.rows.length);
}
/* What is offered when nothing matches: the site map, the guide (in the
   build with accounts, where its button is), and the contact page. One
   function for the dialog and the page. */
function tryOffers(q) {
  const offers = [{ key: "try-sitemap", title: "Sitemap", line: "Every page", url: "/sitemap/", icon: "map-pin" }];
  if (helpAsked()) offers.push({ key: "try-guide", cmd: true, id: "ask-guide", ask: true, title: "Ask the guide", line: `About “${q}”`, icon: "question" });
  offers.push({ key: "try-contact", title: "Contact", line: "Say what is missing", url: "/contact/", icon: "message-square-quote" });
  return offers;
}
const helpAsked = () => !!document.getElementById("help-fab-button") && document.documentElement.getAttribute("data-help") !== "off";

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
  /* The row the person moved to stays the highlighted one when the list
     is drawn again (a group arriving late, a title filling in). */
  const key = (r) => (r.cmd ? "c:" + (r.id || r.key) : r.key || `${r.kind}|${r.url}`);
  const wasRow = active >= 0 && shown[active] ? shown[active] : null;
  const finish = (kept, firstDefault) => {
    active = kept >= 0 ? kept : (firstDefault && shown.length ? 0 : -1);
    drawnQ = q;
    panel.hidden = false;
    const rows = listbox.querySelectorAll(".site-search__row");
    if (rows[active]) { rows[active].setAttribute("aria-selected", "true"); }
    input.setAttribute("aria-expanded", shown.length ? "true" : "false");
    if (active >= 0) input.setAttribute("aria-activedescendant", `site-search-opt-${active}`);
    else input.removeAttribute("aria-activedescendant");
  };
  if (!q) {
    shown = [];
    clearTimeout(textsTimer); textsTimerFor = "";
    const { left, right } = emptyLayout();
    const col = (gs, c) => gs.map(([id, title, rows]) => groupHtml(id, title, rows, "", c)).join("");
    const keep = wasRow && drawnQ === "" ? key(wasRow) : null;
    active = -1;
    const l = col(left, 0), r = col(right, 1);
    listbox.innerHTML = `<div class="site-search__cols" role="presentation"><div role="presentation">${l}</div><div role="presentation">${r}</div></div>`;
    note.hidden = true;
    none.hidden = true;
    foot.hidden = true;
    finish(keep ? shown.findIndex((x) => key(x) === keep) : -1, false);
    toTop();
    announce("");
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
     of a setting the query names. Found once a query: the texts joining
     the list draw it again. */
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
  /* Nothing matched as typed (a hit of letters in order alone is not a
     match), and everything has answered: ask for the query set right,
     once. */
  const strong = cmds.some((c) => c.score >= 100) || !!dict || (pages.results[0] && pages.results[0].score >= WEAK) || (texts && texts.results[0] && texts.results[0].score >= WEAK);
  let fixPending = false;
  if (!strong && !fixed && fresh && stateOk(pq)) {
    const fkey = `${pq}\0${gen}`;
    if (!(fixOf && fixOf.k === fkey)) {
      fixPending = true;
      if (fixAsked !== fkey) {
        fixAsked = fkey;
        const g = gen;
        askFix(pq, { top: SHOWN }).then(({ cq: c, a }) => {
          if (!modal || !typed()) return;
          if (a) dialogTexts = { q: c, gen: g, results: a.results, total: a.total };
          fixOf = { k: fkey, q: pq, gen: g, cq: c };
          render();
        });
      }
    }
  }
  const shownQ = fixed || pq;
  const groups = groupTyped(all, found.listing);
  const keep = wasRow && drawnQ === q && active > 0 ? key(wasRow) : null;
  shown = [];
  let html = groups.map((g) => groupHtml(g.id, g.title, g.rows.map((r) => ({ ...r, line: meta(r) || null, cmd: r.kind === "Command", record: r.kind !== "Command", icon: iconOf(r) })), shownQ, 0)).join("");
  if (textsState === "held" && pq.length >= 3) {
    const r = { ...HELD_ROW, cmd: true, icon: "library" };
    const i = shown.length;
    shown.push(r);
    html += rowHtml(r, i, "");
  }
  /* Nothing matches: waits until the pages, the titles and the texts
     (or the held row) have answered; before, "Searching…". */
  const settled = stateOk(pq) && fresh && !fixPending;
  let none_ = false;
  if (!shown.length) {
    if (settled) {
      none_ = true;
      html = groupHtml("try", "Try", tryOffers(q), "", 0);
    }
  }
  listbox.innerHTML = html;
  note.hidden = !fixed;
  note.textContent = fixed ? `Results for “${fixed}”` : "";
  const gone = !shown.length && !settled && missed.size > 0;
  none.hidden = !none_ && !gone;
  none.textContent = none_ ? `Nothing matches “${q}”.` : gone ? MISSED : "";
  foot.hidden = !shown.length || none_;
  finish(keep ? shown.findIndex((x) => key(x) === keep) : -1, !none_);
  if (active > 0) listbox.querySelectorAll(".site-search__row")[active].scrollIntoView({ block: "nearest" });
  else toTop();
  /* Every result counts, the texts' too. */
  const count = cmds.length + pages.total + (dict ? 1 : 0) + (texts ? texts.total : 0);
  if (fixed) announce(`Results for “${fixed}”`);
  else if (texts) announce(count ? `${count} ${count === 1 ? "result" : "results"}` : (settled ? "No results" : gone ? MISSED : "Searching…"));
  else if (gone) announce(MISSED);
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
redraws.add(() => { dialogAsked = null; fixOf = null; fixAsked = null; spotAsked = ""; if (modal && modal.open) render(); });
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

/* Left and Right move between the two columns of the empty panel. */
const twoColumns = () => window.matchMedia("(min-width: 768px)").matches && !!listbox.querySelector(".site-search__cols");
function onKey(e) {
  const k = e.key;
  const plain = !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey;
  if (k === "ArrowDown" || k === "ArrowUp") {
    if (!shown.length) return;
    e.preventDefault();
    chosen = true;
    const n = shown.length, down = k === "ArrowDown";
    setActive(active < 0 ? (down ? 0 : n - 1) : (active + (down ? 1 : -1) + n) % n);
  } else if ((k === "Home" || k === "End") && plain && shown.length && (!input.value || chosen)) {
    /* The list's first and last row, only when the field is empty or the
       person has already chosen a row with the arrows: otherwise Home and
       End move the text cursor, as in any field. */
    e.preventDefault();
    chosen = true;
    setActive(k === "Home" ? 0 : shown.length - 1);
  } else if ((k === "ArrowLeft" || k === "ArrowRight") && plain && !input.value && twoColumns()) {
    e.preventDefault();
    const want = k === "ArrowRight" ? "1" : "0";
    const rows = [...listbox.querySelectorAll(".site-search__row")];
    const there = rows.filter((r) => r.dataset.col === want);
    const cur = rows[active];
    if (!there.length || (cur && cur.dataset.col === want)) return;
    chosen = true;
    if (!cur) { setActive(Number(there[0].dataset.idx)); return; }
    const mid = (r) => { const b = r.getBoundingClientRect(); return b.top + b.height / 2; };
    const y = mid(cur);
    let best = there[0];
    for (const r of there) if (Math.abs(mid(r) - y) < Math.abs(mid(best) - y)) best = r;
    setActive(Number(best.dataset.idx));
  } else if (k === "Enter") {
    e.preventDefault();
    const q = input.value.trim();
    if (e.shiftKey && q) { window.location.href = `/search/?q=${encodeURIComponent(q)}`; return; }
    const r = shown[active];
    if (!r) return;
    if (r.cmd) pick(r);
    else { noteOpened(r); if (!goTo(r.url)) window.location.href = r.url; }
  } else if (k === "Escape") {
    e.preventDefault();
    modal && modal.close();
  }
}

/* A command picked. One that lists a setting's choices puts that
   setting's name in the field; Clear recent searches empties the list
   and draws the panel again; any other closes the dialog (focus goes
   back to what opened it) and then does what it said. */
function pick(r, onPage) {
  if (!r) return;
  if (r.held) { loadTexts(true); return; }
  /* On the search page the field is the page's own, and no dialog is open
     to close. */
  const field = onPage ? pageInput : input;
  const closeDialog = () => { if (!onPage && modal && modal.open) modal.close(); };
  if (r.clear) {
    clearRecent();
    if (onPage) { refresh(); pageInput.focus(); return; }
    active = -1; drawnQ = null; render(); input.focus();
    return;
  }
  if (r.stay) {
    field.value = r.stay;
    if (onPage) { field.dispatchEvent(new Event("input", { bubbles: true })); field.focus(); } else render();
    return;
  }
  if (r.ask) {
    /* Ask the guide, with the words typed in its field and not sent. */
    const q = field.value.trim();
    closeDialog();
    setTimeout(() => {
      if (typeof window.gtAskTheGuide === "function") window.gtAskTheGuide(q);
      else { const b = document.getElementById("help-fab-button"); if (b) b.click(); }
    }, 0);
    return;
  }
  closeDialog();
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
  loadPanelData();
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
  for (const ev of ["pointerenter", "focus", "touchstart"]) b.addEventListener(ev, () => { loadPages(); loadPanelData(); }, { once: true, passive: true });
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
  /* The groups opened with Show all, for the query drawn: a redraw (the
     texts arriving) keeps them open. `rest` holds what a kind of text
     sent for its rest. */
  let more = { q: "", kinds: new Set(), rest: new Map() };
  let lastHtml = "";
  /* The rows of the page that are buttons (commands, Clear, Ask the
     guide), by data-idx; the groups of the panel and Try fill it too. */
  let pageRows = [];
  const pg = { get list() { return pageRows; } };
  const group = (kind, list, count) => {
    const name = (KINDS.find(([k]) => k === kind) || [0, kind])[1];
    let items = list.slice(0, PAGE_GROUP_SHOWN), button = count > PAGE_GROUP_SHOWN, busy = false;
    if (more.kinds.has(kind) && button) {
      if (kind === "Page") { items = list; button = false; }
      else if (more.rest.has(kind)) { items = items.concat(more.rest.get(kind)); button = false; }
      else busy = true;
    }
    return `
      <section class="search-group" aria-labelledby="search-group-${kind.toLowerCase()}" data-kind="${esc(kind)}" style="contain-intrinsic-size:auto ${Math.min(count, items.length) * 64 + 100}px">
        <h2 class="search-group__title" id="search-group-${kind.toLowerCase()}">${name} <span class="search-group__count">${count}</span></h2>
        <ul class="search-group__list">
          ${items.map((r) => item(r, kind)).join("")}
        </ul>${button ? `
        <button type="button" class="btn search-group__more" data-search-more="${esc(kind)}"${busy ? ' data-busy="1"' : ""}>Show all ${count.toLocaleString("en-US")}</button>` : ""}
      </section>`;
  };
  /* The commands the dialog finds, Actions then Settings. */
  const cmdGroups = (cmds) => [["Actions", "actions"], ["Settings", "settings"]].map(([name, id]) => {
    const rows = cmds.filter((c) => groupOf(c) === id);
    return rows.length ? group(name, rows, rows.length) : "";
  }).join("");
  /* The panel's groups, made by the dialog's functions. */
  let panelDrawn = "";
  const panelHtml = () => {
    const { left, right } = emptyLayout();
    const col = (gs) => `<div class="search-panel__col">${gs.map(([id, title, rows]) => groupHtml(id, title, rows, "", 0, pg)).join("")}</div>`;
    return `<div class="search-panel">${col(left)}${col(right)}</div>`;
  };
  /* Drawn only when it differs, so the arrival of the course, the
     missions or a title does not undo a Tab; focus stays on its row. */
  const setPanel = (html) => {
    if (html === panelDrawn && pageOut.querySelector(".search-panel")) return;
    const a = document.activeElement;
    const key = a && pageOut.contains(a) && a.dataset ? a.dataset.key : "";
    pageOut.innerHTML = html;
    panelDrawn = html;
    if (key) {
      const e = [...pageOut.querySelectorAll("[data-key]")].find((x) => x.dataset.key === key);
      if (e) e.focus({ preventScroll: true });
    }
  };
  const renderPage = () => {
    const q = pageInput.value.trim();
    pageRows = [];
    /* Nothing typed: the panel's own groups (the owner's decision of
       December 11, 2026, plans/search.md, section 8, item 11). */
    if (!q) {
      if (pageSummary) pageSummary.textContent = "";
      drawn = { q: "", pages: [] };
      more = { q: "", kinds: new Set(), rest: new Map() };
      setPanel(panelHtml());
      return;
    }
    panelDrawn = "";
    if (pageOut.querySelector(".search-panel")) pageOut.innerHTML = "";
    /* On this page the texts load at once for three letters, the titles
       for fewer. */
    loadPages();
    if (q.length >= 3) loadTexts(true); else loadTitles();
    wantDictionary(q, () => low(pageInput.value.trim()).trim());
    const fixed = pageFix && pageFix.q === q && pageFix.gen === gen ? pageFix.cq : null;
    const eq = fixed || q;
    if (more.q !== eq) more = { q: eq, kinds: new Set(), rest: new Map() };
    const pages = pagesIndex().query(eq).results;
    const cq = fixed || q;
    if (!cmdsFound || cmdsFound.q !== cq || cmdsFound.of !== commands || cmdsFound.syn !== synonyms) cmdsFound = findAll(cq);
    const cmds = cmdsFound.list;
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
    drawn = { q: eq, pages };
    if (titlesReady && !t) {
      /* The commands and the pages at once, in their own groups, and the
         texts' groups when the worker answers; until then the last ones
         stay, so nothing below jumps on each key. The summary waits for
         the answer too, since it counts everything. */
      for (const old of pageOut.querySelectorAll(':scope > .search-group[data-kind="Page"], :scope > .search-group[data-kind="Actions"], :scope > .search-group[data-kind="Settings"], :scope > .search-nothing')) old.remove();
      const html = cmdGroups(cmds) + (pages.length ? group("Page", pages, pages.length) : "");
      if (html) pageOut.insertAdjacentHTML("afterbegin", html);
      return;
    }
    /* A group draws its first PAGE_GROUP_SHOWN results, and Show all
       draws the rest: a short query ("f") matches thousands, and drawing
       them all at each key made typing slow. The heading's count is the
       whole group's, and the summary counts every group. */
    const groups = (pages.length ? [{ kind: "Page", results: pages, count: pages.length }] : [])
      .concat(t ? t.groups : [])
      .concat(dict ? [{ kind: "Dictionary", results: [dict], count: 1 }] : []);
    const total = cmds.length + pages.length + (dict ? 1 : 0) + (t ? t.total : 0);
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
      pageSummary.textContent = total ? (fixed ? `${total} ${word} for “${fixed}”` : `${total} ${word} for "${q}"`) : (stateOk(q) ? "" : missed.size ? MISSED : "Searching…");
    }
    if (!total) {
      pageOut.innerHTML = settled
        ? `<div class="search-nothing"><p class="search-page__empty">Nothing matches “${esc(q)}”.</p>${groupHtml("try", "Try", tryOffers(q), "", 0, pg)}</div>`
        : "";
      return;
    }
    /* Drawn again only when it differs: the page is asked to draw as
       each of the pages, the commands, the titles and the texts
       arrives, and most of those change nothing that shows. */
    const html = cmdGroups(cmds) + groups.map((g) => group(g.kind, g.results, g.count)).join("");
    if (html !== lastHtml || !pageOut.querySelector(".search-group")) { pageOut.innerHTML = html; lastHtml = html; }
  };
  redraws.add(() => { asked = null; pageFix = null; pageFixAsked = null; renderPage(); });
  refreshes.add(renderPage);
  /* Show all: the pages' rest is here; a kind of text asks the worker
     for its rest. The group stays open across a redraw (`more`), also
     when the press came before the texts. */
  const addRest = (kind, results) => {
    const ul = pageOut.querySelector(`.search-group[data-kind="${kind}"] .search-group__list`);
    const btn = pageOut.querySelector(`.search-group[data-kind="${kind}"] .search-group__more`);
    if (!ul || !btn) return;
    ul.insertAdjacentHTML("beforeend", results.map((r) => item(r, kind)).join(""));
    const next = ul.children[PAGE_GROUP_SHOWN];
    btn.remove();
    if (next) next.querySelector("a").focus();
  };
  pageOut.addEventListener("click", (e) => {
    const cmd = e.target.closest("button[data-idx]");
    if (cmd) { pick(pageRows[Number(cmd.dataset.idx)], true); return; }
    const link = e.target.closest("a[data-rec]");
    if (link) {
      const t = link.querySelector(".site-search__title, .search-result__title");
      noteOpened({ record: true, title: t ? t.textContent : "", line: link.dataset.line || "", url: link.getAttribute("href") });
      return;
    }
    const btn = e.target.closest("[data-search-more]");
    if (!btn || btn.dataset.busy) return;
    btn.dataset.busy = "1";
    const kind = btn.dataset.searchMore;
    const { q, pages } = drawn;
    more.kinds.add(kind);
    if (kind === "Page") { addRest(kind, pages.slice(PAGE_GROUP_SHOWN)); return; }
    ask({ q, kind, from: PAGE_GROUP_SHOWN }).then((a) => {
      if (drawn.q !== q) return;
      if (!a) { more.kinds.delete(kind); const cur = pageOut.querySelector(`.search-group[data-kind="${kind}"] .search-group__more`); if (cur) delete cur.dataset.busy; return; }
      more.rest.set(kind, a.results);
      addRest(kind, a.results);
    });
  });
  /* A result: its icon, its title with the words matched set heavier, a
     line, and an excerpt for a long text. A command is a button. */
  function item(r, kind) {
    const k = r.kind || kind;
    const row = { ...r, kind: k };
    const ic = icon(iconOf(row));
    const title = marked(r.title, drawn.q);
    const text = `<span class="search-result__text"><span class="search-result__title">${title}</span>${r.sub ? `<span class="search-result__sub">${esc(r.sub)}</span>` : ""}${r.body ? `<span class="search-result__excerpt">${esc(r.body)}</span>` : ""}</span>`;
    if (k === "Command") {
      const i = pageRows.length;
      pageRows.push(r);
      return `<li><button type="button" class="search-result search-result--cmd" data-idx="${i}" data-key="${esc(r.id || "")}">${ic}${text}</button></li>`;
    }
    return `<li><a class="search-result" href="${esc(r.url)}" data-rec data-line="${esc(meta(row) || "")}">${ic}${text}</a></li>`;
  }

  pageInput.addEventListener("input", () => {
    askAgain();
    renderPage();
    const q = pageInput.value.trim();
    history.replaceState(null, "", q ? `?q=${encodeURIComponent(q)}` : location.pathname);
  });
  pageInput.focus();
  loadPages();
  /* The command line (its menus choice, and the commands a query finds)
     comes in at once, and draws the page again. */
  loadCommandLine().then(refresh);
  renderPage();
}
