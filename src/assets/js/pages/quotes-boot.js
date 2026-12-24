/* The quotes page: the list, and filling a collection (src/quotes.njk).

   A row per quote: the quote, linked to the practice page ready to type
   (plans/quiet.md, section 7, answer 4), its author, work and year, a
   space kept for its marks, and Read, which opens it in the reader (no
   quote has a page of its own; notes/quotes.md). The page's HTML holds
   its own hundred and fifty, which is the list without JavaScript (a
   hundred and fifty to a page, with a pager to all the rest). With it,
   /quotes/ shows 80 of them, and Show more goes on through every quote;
   a page past the first shows its own hundred and fifty and the pager
   until a search, a filter or a sort is chosen.

   The other quotes are in /data/quotes-list.json (src/quotes-list-data
   .njk), in the same order and with the same words. It is over 2 MB, so
   it is asked for when something needs it (a search, a filter, a sort, a
   random one, Show more), and a row is drawn when it is first shown: some
   nine thousand rows drawn and hidden kept a phone busy for seconds
   (December 24, 2026).
   This adds a check to the quotes this profile has typed, an open book
   to the ones it has read in the reader (engine/reading.js) and a heart
   to its favorites, runs the search and the filters, picks one at
   random, and clears the marks. Favorite and rating are in the reader
   under the quote, and on its results card.

   A collection is a list of the site's texts you choose (quotes, poems,
   idioms and parables), typed in the order you set. The collections
   have their own page under You
   (/you/collections/, pages/collections-boot.js); its Add quotes opens
   this list with ?collect=<id>, and each row's Read becomes Add or
   Remove until Done, which goes back there. */

import { mountListControls } from "../util/list-controls.js";
import { addToCollection, removeFromCollection, getCollection } from "../engine/collections.js";
import { quoteIdsOf, countLabel, COLLECTION_CAP } from "../engine/collection-items.js";
import { foldText } from "../util/fold.js";
import { toast } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";
import { getActive, updateActive, markReset } from "../profiles.js";
import { favoriteIds, ratingOf } from "../engine/social.js";
import { icon } from "../util/icons.js";
import { readIds, clearReadOfKind } from "../engine/reading.js";
import { goneQuoteIds, heldQuoteIds, forgetGone } from "../engine/gone-quotes.js";

const randomBtn = document.getElementById("quote-random");
const favLink = document.getElementById("quote-favorites");
const clearBtn = document.getElementById("quotes-clear-marks");
const collsBar = document.getElementById("quotes-collection-bar");
const activeCollName = document.getElementById("active-collection-name");
const activeCollCount = document.getElementById("active-collection-count");

const lcRoot = document.querySelector('[data-lc="quotes"]');
const results = document.getElementById("quotes-list");
const rowsEl = document.getElementById("quotes-rows");
const pager = document.getElementById("quotes-pager");
const FROM = Number(rowsEl.dataset.from) || 0;

const ownEls = new Map([...rowsEl.querySelectorAll(".lib-item")].map((el) => [el.dataset.id, el]));
const TOTAL = Number(rowsEl.dataset.total) || 0;
/* A child's place (src/child-place-js.njk): its quotes alone are in the
   file, and few or none of them on the page, so the file is the list. */
const child = !!window.__childBooks;

let collectingFor = null; // the collection "Add quotes" is filling
let favSet = new Set();
let readSet = new Set();

const progress = () => ((getActive().corpusProgress || {}).quote) || {};
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* The search, the length and the marks, and the sort: the list controls
   every list page shares (util/list-controls.js). "Favorites" is one of
   the marks: the quotes this profile has made favorites, read again on
   each draw so a favorite added in the reader shows when you come
   back. The marks go in the space each row keeps for them, so nothing
   moves. */
let list = null;
const countEl = lcRoot.querySelector("[data-lc-count]");
const pageCount = countEl.textContent;
const searchEl = lcRoot.querySelector("[data-lc-q]");

/* A row as the page's HTML has it (src/quotes.njk), as the list controls
   take one: its element is drawn when it is first shown. */
const esc = (t) => String(t == null ? "" : t).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;" }[c]));
function rowOf(q, authors) {
  /* A passage's whole length is at 10, since its text is only its
     opening. */
  const [id, text, ai, source, part, year, era, from, y, , whole] = q;
  const [author, by] = authors[ai] || ["", ""];
  const n = Number(whole) || text.length;
  const cite = !source ? "" : part ? `<cite class="work work--part">\u201C${esc(source)}\u201D</cite>` : `<cite class="work">${esc(source)}</cite>`;
  /* The author and the work are plain words, as in the page's own rows:
     the whole row is one link, to the practice page (plans/quiet.md, the
     standard, 2). */
  const line = esc(author) + (cite ? ` · ${cite}` : "") + (year ? ` · ${year}` : "");
  const e = esc(id), said = text.replace(/[ \t]*\n+[ \t]*/g, " / "), has = (v) => String(v || "").split(" ").filter(Boolean);
  let hay = null;
  return {
    id,
    facets: { era: has(era), by: has(by), from: has(from), length: [n < 80 ? "short" : n < 200 ? "medium" : n < 400 ? "long" : "very-long"] },
    sv: { year: y ?? null, newest: y ?? null, length: n },
    /* The words the search reads, folded at the first search. */
    get hay() { return hay ?? (hay = foldText(`${said} ${author} ${source || ""} ${year || ""}`.replace(/\s+/g, " "))); },
    set hay(v) { hay = v; },
    make() {
      if (ownEls.has(id)) return ownEls.get(id);
      const li = document.createElement("li");
      li.className = "lib-item lc-row";
      li.dataset.id = id;
      li.innerHTML = `<div class="lib-item__main"><a class="lib-item__title" id="t-${e}" href="/practice/?mode=quote&amp;quote=id&amp;qid=${e}&amp;from=quote"${whole ? ` data-passage="${n}"` : ""}>${esc(said)}</a><p class="lib-item__line">${line}</p></div>`
        + `<span class="lib-item__marks"></span> <a class="btn btn--small lib-item__type" href="/read/?quote=${e}" aria-describedby="t-${e}">Read</a>`;
      return li;
    },
  };
}

/* Every quote, in the list's order, once it is asked for. */
let every = null;
function everyQuote() {
  if (!every) {
    const got = window.__quotesList || fetch("/data/quotes-list.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
    window.__quotesList = null;
    every = got.then((d) => (d.rows || []).map((q) => rowOf(q, d.authors || [])));
    every.catch(() => { every = null; });
  }
  return every;
}

/* Nothing chosen and no more asked for than the page holds: the page's
   own rows stand, and the file is left alone. */
let resting = false;
async function load(state, n) {
  const chosen = !!state.q.trim() || Object.keys(state.f).length > 0 || !!state.sort;
  resting = !chosen;
  if (!chosen && !child && (FROM > 0 || n <= ownEls.size)) return null;
  /* Opened with a search: its first draw has the passages' words too, so
     no row joins above the one Back returned to. */
  const opening = !list && !!state.q.trim();
  try { const all = await everyQuote(); if (opening) await wholePassages(); return all; } catch (e) {
    if (chosen || child) throw e;
    /* Show more, with no connection: the page's own rows stay. */
    console.warn("[quotes] list", e);
    toast("This did not load. Check your connection and reload the page.", "bad");
    return null;
  }
}

/* A passage's row shows its opening; the search reads its whole words,
   from /data/quotes-passages.json (src/quotes-passages-data.njk), which
   comes with the first search typed. */
let passages = null;
function wholePassages() {
  if (!passages) {
    passages = Promise.all([everyQuote(), fetch("/data/quotes-passages.json", { cache: "default" }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })])
      .then(([rows, d]) => { for (const r of rows) if (typeof d[r.id] === "string") r.hay = `${r.hay} ${foldText(d[r.id])}`; })
      .catch(() => { passages = null; });
  }
  return passages;
}

const typedEarly = searchEl.value;
list = mountListControls({
  root: lcRoot,
  results,
  box: rowsEl,
  load,
  total: child ? 0 : TOTAL,
  goesOn: !child && FROM === 0,
  /* The reader's Previous and Next follow this list (reader/siblings.js). */
  keepOrder: true,
  /* A page past the first shows its own hundred and fifty until something is
     chosen, with its pager; /quotes/ goes on to them all. */
  idle: FROM > 0 && !child ? (r) => ownEls.has(r.id) : null,
  idleCount: pageCount,
  progress() {
    const p = getActive(), done = progress();
    favSet = new Set(favoriteIds(p));
    readSet = readIds(p, "quote");
    const out = new Map();
    for (const id of new Set([...Object.keys(done), ...favSet, ...readSet])) {
      const typed = done[id];
      out.set(id, { status: [typed ? "done" : "todo", ...(favSet.has(id) ? ["fav"] : []), ...(readSet.has(id) ? ["read"] : [])], best: typed ? typed.wpm : null, recent: typed ? Date.parse(typed.at) || null : null });
    }
    clearBtn.hidden = Object.keys(done).length === 0 && readSet.size === 0;
    return out;
  },
  tally(matched) {
    /* At rest the first page counts every quote, so its marks are counted
       from the record and not from the rows it holds. */
    const all = resting && FROM === 0 && !child;
    const typed = all ? Object.keys(progress()).length : matched.filter((r) => r.prog && r.prog.status.includes("done")).length;
    const read = all ? readSet.size : matched.filter((r) => r.prog && r.prog.status.includes("read")).length;
    return (typed ? ` · ${typed} typed` : "") + (read ? ` · ${read} read` : "");
  },
  emptyText(state) {
    if (state.f.status === "fav" && !favSet.size) return "No favorites yet.";
    const said = state.q.trim();
    return said ? `No quotes match "${said}". Try fewer letters, or clear the filters.` : "No matches";
  },
  onRender(matched, shown, { idle }) {
    const p = getActive(), done = progress();
    for (const { el, id } of shown) {
      const typed = done[id], fav = favSet.has(id), rating = fav ? ratingOf(p, id) : 0;
      el.classList.toggle("is-done", !!typed);
      const slot = el.querySelector(".lib-item__marks");
      if (!typed && !fav && !readSet.has(id)) { if (slot.firstChild) slot.textContent = ""; continue; }
      slot.innerHTML = (typed ? `<span class="lib-item__mark lib-item__mark--done" role="img" aria-label="Typed" data-tip="You typed this">${icon("check")}</span>` : "")
        + (readSet.has(id) ? `<span class="lib-item__mark lib-item__mark--read" role="img" aria-label="Read" data-tip="You read this in the reader">${icon("book-open-check")}</span>` : "")
        + (fav ? `<span class="lib-item__mark lib-item__mark--fav" role="img" aria-label="Favorite" data-tip="In your favorites${rating ? `, rated ${rating} of 5` : ""}">${icon("heart")}</span>` : "");
    }
    setActions(shown);
    favLink.hidden = !(lcRoot.querySelector('[data-lc-filter="status"]').value === "fav" && favSet.size && matched.length);
    if (pager) pager.hidden = !(idle && FROM > 0);
  },
});
function mark() { if (list) list.refresh(); }
/* The file, asked for a moment before it is needed. */
const soon = () => { everyQuote().catch(() => {}); };
searchEl.addEventListener("focus", soon, { once: true });
lcRoot.querySelector("[data-lc-open]").addEventListener("click", soon, { once: true });
if (FROM === 0 && window.IntersectionObserver) {
  const near = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { near.disconnect(); soon(); } }, { rootMargin: "600px" });
  near.observe(results.querySelector(".lc-more"));
}
let searched = false;
searchEl.addEventListener("input", () => { if (!searched && searchEl.value.trim()) { searched = true; wholePassages().then(() => list.redraw()); } });
/* Letters typed into the search before this page's script arrived. */
if (typedEarly && !searchEl.value) { searchEl.value = typedEarly; searchEl.dispatchEvent(new Event("input")); }

randomBtn.addEventListener("click", async () => {
  let from = list ? list.matched() : [];
  if (resting && FROM === 0) from = await everyQuote().catch(() => from);
  if (!from.length) return;
  window.location.href = `/practice/?mode=quote&quote=id&qid=${encodeURIComponent(from[Math.floor(Math.random() * from.length)].id)}&from=quote`;
});

/* Clear all marks: the typed marks and the read marks both (the hearts
   and ratings stay; they are choices, not marks of progress). */
clearBtn.addEventListener("click", async () => {
  const total = Object.keys(progress()).length;
  const reads = readIds(getActive(), "quote");
  const pieces = new Set([...Object.keys(progress()), ...reads]).size;
  if (!pieces) return;
  const marks = [total ? `the typed mark off ${plural(total, "typed quote", "typed quotes")}` : "", reads.size ? `the read mark off ${plural(reads.size, "read quote", "read quotes")}` : ""].filter(Boolean).join(" and ");
  const ok = await confirmModal({
    title: "Clear your marks on every quote?",
    message: `This takes ${marks}. Your favorites and ratings stay. It cannot be undone.`,
    confirmLabel: "Clear marks",
    danger: true,
    typed: "clear",
  });
  if (!ok) return;
  updateActive((p) => {
    if (p.corpusProgress && p.corpusProgress.quote) p.corpusProgress.quote = {};
    clearReadOfKind(p, "quote");
    // So they stay off on the person's other devices too.
    return markReset(p, "corpus:quote");
  });
  toast(`Cleared your marks on ${plural(pieces, "quote", "quotes")}.`);
  mark();
});

/* ── Adding quotes to a collection ───────────────────────────────── */

/* While a collection is being filled, each row's Read is a button that
   adds the quote to it or removes it, shown on a phone too. The rows
   shown are the ones that change; the next are done as they are drawn. */
const readLinks = new WeakMap();
function setActions(shown = list ? list.shown() : []) {
  const inColl = new Set(collectingFor ? quoteIdsOf(getCollection(collectingFor)) : []);
  for (const r of shown) {
    const old = r.el.querySelector(".lib-item__type");
    if (!readLinks.has(r.el)) readLinks.set(r.el, old);
    let next;
    if (collectingFor) {
      next = document.createElement("button");
      next.type = "button";
      next.dataset.action = inColl.has(r.id) ? "coll-remove" : "coll-add";
      next.textContent = inColl.has(r.id) ? "Remove" : "Add";
    } else {
      next = readLinks.get(r.el);
    }
    if (old === next) continue;
    next.className = "btn btn--small lib-item__type";
    next.setAttribute("aria-describedby", `t-${r.id}`);
    old.replaceWith(next);
  }
}

document.getElementById("quotes-list").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn || !collectingFor) return;
  const c = getCollection(collectingFor);
  const id = btn.closest(".lib-item").dataset.id;
  if (!c) return;
  const adding = btn.dataset.action === "coll-add";
  const entry = { kind: "quote", id };
  if (adding) {
    const got = addToCollection(collectingFor, entry);
    if (got === "full") { toast(`A collection holds up to ${COLLECTION_CAP}. Remove one to add another.`, "bad"); return; }
    if (!got) { toast("Not saved: this browser has no room left.", "bad"); return; }
  } else removeFromCollection(collectingFor, entry);
  btn.dataset.action = adding ? "coll-remove" : "coll-add";
  btn.textContent = adding ? "Remove" : "Add";
  if (adding) toast(`Added to "${c.name}".`);
  /* A removal can be undone, in the toast: the quote goes back in. */
  else {
    const coll = collectingFor;
    toast(`Removed from "${c.name}".`, null, { action: { label: "Undo", run: () => {
      if (!addToCollection(coll, entry)) { toast("Not saved: this browser has no room left.", "bad"); return; }
      if (collectingFor === coll) setActions();
      syncCollectingBar();
      toast(`Back in "${c.name}".`);
    } } });
  }
  syncCollectingBar();
});

function syncCollectingBar() {
  const c = collectingFor && getCollection(collectingFor);
  if (!c) { collsBar.hidden = true; return; }
  activeCollName.textContent = c.name;
  activeCollCount.textContent = `· ${countLabel(c.items)}`;
  collsBar.hidden = false;
}

/* A collection to fill, from the address (?collect=<id>). An id that
   names no collection in this profile is let go, and the list is the
   plain list. */
function setCollecting(id) {
  collectingFor = id && getCollection(id) ? id : null;
  syncCollectingBar();
  if (collectingFor) setActions();
}

/* The collections had a section at the foot of this page until 14
   November 2026; an address into it opens their page. */
if (/^#collection(s-section|s-title|s-grid|-new)$/.test(location.hash)) location.replace("/you/collections/");

setCollecting(new URLSearchParams(location.search).get("collect"));

/* Quotes taken off the site (engine/gone-quotes.js). A link to one of
   their old pages lands here with ?gone=1, and the page says so. A mark this
   profile still holds on one (typed, read, a favorite, a place in a
   collection) is let go quietly; the list is asked for only when the
   profile holds an id that is not on this page. */
if (new URLSearchParams(location.search).has("gone")) document.getElementById("quotes-gone").hidden = false;
function forgetGoneMarks() {
  if (![...heldQuoteIds(getActive())].some((id) => !ownEls.has(id))) return;
  goneQuoteIds().then((gone) => {
    if (forgetGone(gone)) mark();
  });
}
forgetGoneMarks();
