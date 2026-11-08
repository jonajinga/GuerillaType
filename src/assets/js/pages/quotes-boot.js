/* The quotes page: the list and your collections (src/quotes.njk).

   The rows are in the page's HTML: one per quote, the quote linked to its
   own page, its author, a space kept for its marks, and Type. This adds a
   check to the quotes this profile has typed, an open book to the ones
   it has read in the reader (engine/reading.js) and a heart to its
   favorites, runs the search and the length filters (which hide the rows
   they rule out, so focus stays where it was), picks one at random, and
   clears the marks. Favorite, rating, Save to my texts and Share are on
   the quote's own page.

   A collection is a list of quotes you choose, typed in the order you
   set. "Add quotes" on a collection turns each row's Type into Add or
   Remove until Done. */

import { foldText } from "../util/fold.js";
import {
  listCollections, createCollection, renameCollection, deleteCollection,
  addToCollection, removeFromCollection, reorderCollection, getCollection,
} from "../engine/collections.js";
import { htmlEscape, toast } from "../util/dom.js";
import { confirmModal, promptModal } from "../util/modal.js";
import { getActive, updateActive, markReset } from "../profiles.js";
import { favoriteIds, ratingOf } from "../engine/social.js";
import { icon } from "../util/icons.js";
import { readIds, clearReadOfKind } from "../engine/reading.js";
import { goneQuoteIds, heldQuoteIds, forgetGone } from "../engine/gone-quotes.js";

const search = document.getElementById("quote-search");
const chips = [...document.querySelectorAll(".lib-chip[data-bucket]")];
const randomBtn = document.getElementById("quote-random");
const countEl = document.getElementById("quotes-count");
const emptyEl = document.getElementById("quotes-empty");
const favLink = document.getElementById("quote-favorites");
const clearBtn = document.getElementById("quotes-clear-marks");
const collsGrid = document.getElementById("collections-grid");
const collsBar = document.getElementById("quotes-collection-bar");
const activeCollName = document.getElementById("active-collection-name");
const activeCollCount = document.getElementById("active-collection-count");

/* Each row, and what the filters read: its length bucket, and its text,
   author and tags. */
const rows = [...document.querySelectorAll("#quotes-list .lib-item")].map((el) => {
  const title = el.querySelector(".lib-item__title");
  return {
    el, id: el.dataset.id, bucket: el.dataset.bucket, text: title.textContent.trim(),
    marks: el.querySelector(".lib-item__marks"), type: el.querySelector(".lib-item__type"),
    hay: foldText(`${el.querySelector(".lib-item__main").textContent} ${el.dataset.more || ""}`.replace(/\s+/g, " ")),
  };
});
const byId = new Map(rows.map((r) => [r.id, r]));

let bucketFilter = "all";
let q = "";
let collectingFor = null; // the collection "Add quotes" is filling
let favSet = new Set();
let readSet = new Set();

const progress = () => ((getActive().corpusProgress || {}).quote) || {};
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* "Favorites" is a filter beside the lengths rather than a length: the
   quotes this profile has made favorites, read again on each draw so a
   favorite added on a quote's page shows when you come back. */
function matches(r) {
  if (bucketFilter === "favorites") { if (!favSet.has(r.id)) return false; }
  else if (bucketFilter !== "all" && r.bucket !== bucketFilter) return false;
  return !q || r.hay.includes(q);
}

/* The marks go in the space each row keeps for them, so nothing moves. */
function mark() {
  const p = getActive();
  favSet = new Set(favoriteIds(p));
  readSet = readIds(p, "quote");
  const done = progress();
  for (const r of rows) {
    const typed = !!done[r.id], fav = favSet.has(r.id);
    const rating = fav ? ratingOf(p, r.id) : 0;
    r.el.classList.toggle("is-done", typed);
    r.marks.innerHTML = (typed ? `<span class="lib-item__mark lib-item__mark--done" role="img" aria-label="Typed" data-tip="You typed this">${icon("check")}</span>` : "")
      + (readSet.has(r.id) ? `<span class="lib-item__mark lib-item__mark--read" role="img" aria-label="Read" data-tip="You read this in the reader">${icon("book-open-check")}</span>` : "")
      + (fav ? `<span class="lib-item__mark lib-item__mark--fav" role="img" aria-label="Favorite" data-tip="In your favorites${rating ? `, rated ${rating} of 5` : ""}">${icon("heart")}</span>` : "");
  }
  filter();
}

/* Hide the rows the filters rule out, and say how many are left. */
function filter() {
  const done = progress();
  let shown = 0, typed = 0, wasRead = 0;
  for (const r of rows) {
    const ok = matches(r);
    r.el.hidden = !ok;
    if (ok) { shown++; if (done[r.id]) typed++; if (readSet.has(r.id)) wasRead++; }
  }
  countEl.textContent = plural(shown, "quote", "quotes") + (typed ? ` · ${typed} typed` : "") + (wasRead ? ` · ${wasRead} read` : "");
  emptyEl.hidden = shown > 0;
  emptyEl.textContent = shown ? "" : bucketFilter === "favorites" && !favSet.size
    ? "No favorites yet. Open a quote and press its heart, or the heart on a quote's results card."
    : "No quotes match. Try fewer letters, or another length.";
  favLink.hidden = !(bucketFilter === "favorites" && favSet.size);
  clearBtn.hidden = Object.keys(done).length === 0 && readSet.size === 0;
}

chips.forEach((b) => b.addEventListener("click", () => {
  chips.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  bucketFilter = b.dataset.bucket;
  filter();
}));
search.addEventListener("input", () => { q = foldText(search.value.trim()); filter(); });

randomBtn.addEventListener("click", () => {
  const shown = rows.filter((r) => !r.el.hidden);
  if (!shown.length) return;
  window.location.href = shown[Math.floor(Math.random() * shown.length)].type.getAttribute("href");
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

/* While a collection is being filled, each row's Type is a button that
   adds the quote to it or removes it; Done puts Type back. */
function setActions() {
  const inColl = new Set(collectingFor ? (getCollection(collectingFor) || {}).ids || [] : []);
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
  if (adding) addToCollection(collectingFor, id);
  else removeFromCollection(collectingFor, id);
  btn.dataset.action = adding ? "coll-remove" : "coll-add";
  btn.textContent = adding ? "Remove" : "Add";
  toast(adding ? `Added to "${c.name}".` : `Removed from "${c.name}".`);
  syncCollectingBar();
  renderCollections();
});

function syncCollectingBar() {
  const c = collectingFor && getCollection(collectingFor);
  if (!c) { collsBar.hidden = true; return; }
  activeCollName.textContent = c.name;
  activeCollCount.textContent = `· ${plural(c.ids.length, "quote", "quotes")}`;
  collsBar.hidden = false;
}

function setCollecting(id) {
  collectingFor = id && getCollection(id) ? id : null;
  syncCollectingBar();
  setActions();
  renderCollections();
  if (collectingFor) {
    collsBar.scrollIntoView({ block: "center" });
    document.getElementById("quotes-clear-collection").focus({ preventScroll: true });
  }
}
document.getElementById("quotes-clear-collection").addEventListener("click", () => {
  const id = collectingFor;
  setCollecting(null);
  const edit = id && collsGrid.querySelector(`.collection[data-id="${CSS.escape(id)}"] [data-coll="edit"]`);
  if (edit) edit.focus();
});

/* ── Your collections ─────────────────────────────────────────────── */

function renderCollections() {
  const colls = listCollections();
  if (!colls.length) {
    collsGrid.innerHTML = `<p class="lib-empty">No collections yet. Make one with New collection, then add quotes to it from the list above.</p>`;
    return;
  }
  collsGrid.innerHTML = colls.map((c) => {
    const items = c.ids.map((qid) => byId.get(qid)).filter(Boolean);
    const id = htmlEscape(c.id);
    return `
      <article class="collection" data-id="${id}">
        <header class="collection__head">
          <h3 class="collection__name">${htmlEscape(c.name)}</h3>
          <span class="collection__count">${plural(items.length, "quote", "quotes")}</span>
        </header>
        ${items.length ? `<ol class="collection__list">
          ${items.map((it, i) => `
            <li data-qid="${htmlEscape(it.id)}" data-idx="${i}">
              <span class="collection__text">${htmlEscape(it.text)}</span>
              <span class="collection__row-actions">
                <button type="button" class="btn btn--icon" data-coll="up" aria-label="Move up" data-tip="Move up"${i === 0 ? " disabled" : ""}>${icon("chevron-up")}</button>
                <button type="button" class="btn btn--icon" data-coll="down" aria-label="Move down" data-tip="Move down"${i === items.length - 1 ? " disabled" : ""}>${icon("chevron-down")}</button>
                <button type="button" class="btn btn--icon" data-coll="remove" aria-label="Remove from the collection" data-tip="Remove from the collection">${icon("x")}</button>
              </span>
            </li>`).join("")}
        </ol>` : `<p class="collection__empty">No quotes in it yet. Press Add quotes, then Add beside each quote you want.</p>`}
        <div class="collection__actions">
          ${items.length ? `<a class="btn btn--small btn--primary" href="/practice/?mode=quote&amp;collection=${encodeURIComponent(c.id)}">Type collection</a>` : ""}
          <button type="button" class="btn btn--small" data-coll="edit" aria-pressed="${collectingFor === c.id}">${collectingFor === c.id ? "Done adding" : "Add quotes"}</button>
          <button type="button" class="btn btn--small" data-coll="rename">Rename</button>
          <button type="button" class="btn btn--small" data-coll="delete">Delete</button>
        </div>
      </article>`;
  }).join("");
}

collsGrid.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-coll]");
  if (!btn) return;
  const id = btn.closest(".collection").dataset.id;
  const li = btn.closest("li[data-qid]");
  const act = btn.dataset.coll;
  const sel = (s) => collsGrid.querySelector(`.collection[data-id="${CSS.escape(id)}"] ${s}`);
  if (act === "up" || act === "down") {
    const idx = Number(li.dataset.idx);
    reorderCollection(id, idx, act === "up" ? idx - 1 : idx + 1);
    renderCollections();
    // Focus stays with the quote that moved, on the same button if it can.
    const moved = sel(`li[data-qid="${CSS.escape(li.dataset.qid)}"]`);
    if (moved) (moved.querySelector(`[data-coll="${act}"]:not([disabled])`) || moved.querySelector("[data-coll]:not([disabled])")).focus();
  } else if (act === "remove") {
    removeFromCollection(id, li.dataset.qid);
    renderCollections();
    if (collectingFor === id) { syncCollectingBar(); setActions(); }
    const again = sel('[data-coll="edit"]');
    if (again) again.focus();
  } else if (act === "edit") {
    setCollecting(collectingFor === id ? null : id);
  } else if (act === "rename") {
    const cur = getCollection(id);
    const name = await promptModal({ title: "Rename the collection", label: "Name", initial: cur ? cur.name : "", maxLength: 80, confirmLabel: "Rename" });
    if (!name) return;
    renameCollection(id, name);
    renderCollections();
    syncCollectingBar();
  } else if (act === "delete") {
    const cur = getCollection(id);
    const ok = await confirmModal({
      title: `Delete the collection "${cur ? cur.name : ""}"?`,
      message: "The collection is deleted. The quotes in it are not.",
      confirmLabel: "Delete collection",
      danger: true,
    });
    if (!ok) return;
    deleteCollection(id);
    if (collectingFor === id) setCollecting(null);
    renderCollections();
    document.getElementById("collection-new").focus();
  }
});

document.getElementById("collection-new").addEventListener("click", async () => {
  const name = await promptModal({ title: "New collection", label: "Name", placeholder: "Morning warm-up", maxLength: 80, confirmLabel: "Make collection" });
  if (!name) return;
  const c = createCollection(name);
  toast(`Made the collection "${c.name}". Add quotes to it from the list.`);
  setCollecting(c.id);
});

/* Back to this page from a quote's page or a test: the browser may show
   it from memory, so draw the marks, favorites and collections again. A
   search the browser kept in the field is applied too. */
window.addEventListener("pageshow", (e) => { if (e.persisted) { mark(); renderCollections(); } });
q = foldText(search.value.trim());
mark();
renderCollections();

/* Quotes taken off the site (engine/gone-quotes.js). A link to one of
   their pages lands here with ?gone=1, and the page says so. A mark this
   profile still holds on one (typed, read, a favorite, a place in a
   collection) is let go quietly; the list is asked for only when the
   profile holds an id that is not on this page. */
if (new URLSearchParams(location.search).has("gone")) document.getElementById("quotes-gone").hidden = false;
if ([...heldQuoteIds(getActive())].some((id) => !byId.has(id))) {
  goneQuoteIds().then((gone) => {
    if (forgetGone(gone)) { mark(); renderCollections(); }
  });
}
