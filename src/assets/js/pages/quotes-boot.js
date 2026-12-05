/* The quotes page: the list, and filling a collection (src/quotes.njk).

   A row per quote: the quote, linked to the practice page ready to type
   (plans/quiet.md, section 7, answer 4), its author, work and year, a
   space kept for its marks, and Read, which opens it in the reader (no
   quote has a page of its own; notes/quotes.md). The page's HTML holds
   its own hundred and fifty, which is the list without JavaScript (a
   hundred and fifty to a page, with a pager). This draws every other quote from
   /data/quotes-list.json (src/quotes-list-data.njk), in the same order
   and with the same words, hidden until the controls show them, as the
   library does (library-boot.js): /quotes/ then shows every quote 200 at
   a time, with Show more, and a page past the first shows its own
   hundred and fifty and the pager until a search, a filter or a sort is chosen.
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

/* Each row: its id, its text, its marks and its Read. */
const rowOf = (el) => {
  const title = el.querySelector(".lib-item__title");
  return {
    el, id: el.dataset.id, text: title.textContent.trim(),
    marks: el.querySelector(".lib-item__marks"), type: el.querySelector(".lib-item__type"),
  };
};
let rows = [...rowsEl.querySelectorAll(".lib-item")].map(rowOf);
let byId = new Map(rows.map((r) => [r.id, r]));
const own = new Set(byId.keys());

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
const got = window.__quotesList || fetch("/data/quotes-list.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
got.then(mount).catch((e) => {
  console.warn("[quotes] list", e);
  /* The page's own hundred and fifty and its pager stay; the controls, which
     need every quote, go. */
  results.removeAttribute("data-lc-wait");
  const bar = lcRoot.querySelector(".lc-bar");
  if (bar) bar.style.display = "none";
  countEl.textContent = `${pageCount}. The rest of the list did not load, so search and the filters are off. Check your connection, then reload the page.`;
});

/* A row as the page's HTML has it (src/quotes.njk), hidden until the
   controls show it. */
const esc = (t) => String(t == null ? "" : t).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;" }[c]));
function rowHtml(q, authors) {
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
  const sy = y == null ? "" : ` data-s-year="${y}" data-s-newest="${y}"`;
  const e = esc(id);
  return `<li class="lib-item lc-row" data-id="${e}" data-f-era="${esc(era)}" data-f-by="${esc(by)}" data-f-from="${esc(from)}" data-f-length="${n < 80 ? "short" : n < 200 ? "medium" : n < 400 ? "long" : "very-long"}" data-s-length="${n}"${sy} data-more="${esc(source)}${year ? ` ${year}` : ""}" hidden>`
    + `<div class="lib-item__main"><a class="lib-item__title" id="t-${e}" href="/practice/?mode=quote&amp;quote=id&amp;qid=${e}&amp;from=quote"${whole ? ` data-passage="${n}"` : ""}>${esc(text.replace(/[ \t]*\n+[ \t]*/g, " / "))}</a><p class="lib-item__line">${line}</p></div>`
    + `<span class="lib-item__marks"></span> <a class="btn btn--small lib-item__type" href="/read/?quote=${e}" aria-describedby="t-${e}">Read</a></li>`;
}

function mount(data) {
  const typed = searchEl.value;
  /* Every quote in the list's order: the page's own rows where they
     are, the rest drawn around them. */
  const before = [], after = [];
  let seenOwn = false;
  for (const q of data.rows || []) {
    if (own.has(q[0])) { seenOwn = true; continue; }
    (seenOwn ? after : before).push(rowHtml(q, data.authors || []));
  }
  if (before.length) rowsEl.insertAdjacentHTML("afterbegin", before.join(""));
  if (after.length) rowsEl.insertAdjacentHTML("beforeend", after.join(""));
  rows = [...rowsEl.querySelectorAll(".lib-item")].map(rowOf);
  byId = new Map(rows.map((r) => [r.id, r]));
  list = mountQuotes();
  setCollecting(new URLSearchParams(location.search).get("collect"));
  forgetGoneMarks();
  /* Letters typed into the search before the list arrived. */
  if (typed && !searchEl.value) { searchEl.value = typed; searchEl.dispatchEvent(new Event("input")); }
  if (searchEl.value.trim()) wholePassages();
  searchEl.addEventListener("input", () => { if (searchEl.value.trim()) wholePassages(); });
}

/* A passage's row shows its opening; the search reads its whole words,
   from /data/quotes-passages.json (src/quotes-passages-data.njk), which
   comes with the first search typed. The words join the row's
   data-more, and the list reads each row's text again. */
let passagesAsked = false;
function wholePassages() {
  if (passagesAsked) return;
  passagesAsked = true;
  fetch("/data/quotes-passages.json", { cache: "default" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d || typeof d !== "object") { passagesAsked = false; return; }
      for (const lr of (list && list.rows) || []) {
        const whole = d[lr.id];
        if (typeof whole !== "string") continue;
        lr.el.dataset.more = `${lr.el.dataset.more || ""} ${whole}`.trim();
        lr.hay = null;
      }
      if (list) list.redraw();
    })
    .catch(() => { passagesAsked = false; });
}

function mountQuotes() { return mountListControls({
  root: lcRoot,
  results,
  /* The reader's Previous and Next follow this list (reader/siblings.js). */
  keepOrder: true,
  /* A page past the first shows its own hundred and fifty until something is
     chosen, with its pager; /quotes/ shows them all. */
  idle: FROM > 0 ? (r) => own.has(r.id) : null,
  idleCount: pageCount,
  progress() {
    const p = getActive();
    favSet = new Set(favoriteIds(p));
    readSet = readIds(p, "quote");
    const done = progress();
    const out = new Map();
    for (const r of rows) {
      const typed = done[r.id], fav = favSet.has(r.id), read = readSet.has(r.id);
      const rating = fav ? ratingOf(p, r.id) : 0;
      r.el.classList.toggle("is-done", !!typed);
      r.marks.innerHTML = (typed ? `<span class="lib-item__mark lib-item__mark--done" role="img" aria-label="Typed" data-tip="You typed this">${icon("check")}</span>` : "")
        + (read ? `<span class="lib-item__mark lib-item__mark--read" role="img" aria-label="Read" data-tip="You read this in the reader">${icon("book-open-check")}</span>` : "")
        + (fav ? `<span class="lib-item__mark lib-item__mark--fav" role="img" aria-label="Favorite" data-tip="In your favorites${rating ? `, rated ${rating} of 5` : ""}">${icon("heart")}</span>` : "");
      if (typed || fav || read) out.set(r.id, { status: [typed ? "done" : "todo", ...(fav ? ["fav"] : []), ...(read ? ["read"] : [])], best: typed ? typed.wpm : null, recent: typed ? Date.parse(typed.at) || null : null });
    }
    clearBtn.hidden = Object.keys(done).length === 0 && readSet.size === 0;
    return out;
  },
  tally(matched) {
    const typed = matched.filter((r) => r.prog && r.prog.status.includes("done")).length;
    const read = matched.filter((r) => r.prog && r.prog.status.includes("read")).length;
    return (typed ? ` · ${typed} typed` : "") + (read ? ` · ${read} read` : "");
  },
  emptyText(state) {
    if (state.f.status === "fav" && !favSet.size) return "No favorites yet. Open a quote and press Add to favorites under it, or on a quote's results card.";
    const said = state.q.trim();
    return said ? `No quotes match "${said}". Try fewer letters, or clear the filters.` : "No quotes match these filters.";
  },
  onRender(matched, shown, { idle }) {
    favLink.hidden = !(list && list.state.f.status === "fav" && favSet.size && matched.length);
    if (pager) pager.hidden = !(idle && FROM > 0);
  },
}); }
function mark() { if (list) list.refresh(); }

randomBtn.addEventListener("click", () => {
  const shown = list ? list.matched() : [];
  if (!shown.length) return;
  window.location.href = shown[Math.floor(Math.random() * shown.length)].el.querySelector(".lib-item__title").getAttribute("href");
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
   adds the quote to it or removes it, shown on a phone too. */
function setActions() {
  const inColl = new Set(collectingFor ? quoteIdsOf(getCollection(collectingFor)) : []);
  for (const r of rows) {
    const old = r.el.querySelector(".lib-item__type");
    let next;
    if (collectingFor) {
      next = document.createElement("button");
      next.type = "button";
      next.dataset.action = inColl.has(r.id) ? "coll-remove" : "coll-add";
      next.textContent = inColl.has(r.id) ? "Remove" : "Add";
    } else {
      next = r.type;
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

/* Quotes taken off the site (engine/gone-quotes.js). A link to one of
   their old pages lands here with ?gone=1, and the page says so. A mark this
   profile still holds on one (typed, read, a favorite, a place in a
   collection) is let go quietly; the list is asked for only when the
   profile holds an id that is not on this page. */
if (new URLSearchParams(location.search).has("gone")) document.getElementById("quotes-gone").hidden = false;
function forgetGoneMarks() {
  if (![...heldQuoteIds(getActive())].some((id) => !byId.has(id))) return;
  goneQuoteIds().then((gone) => {
    if (forgetGone(gone)) mark();
  });
}
