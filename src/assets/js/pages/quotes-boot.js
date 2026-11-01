/* The quotes page: the list and your collections (src/quotes.njk).

   One row per quote: the quote, linked to its own page, its author, a
   check if this profile has typed it, a heart if it is a favorite, and
   Type. Every row is drawn once; the search and the length filters hide
   the rows they rule out, so every quote's link stays in the page and
   focus stays where it was. Favorite, rating, Save to my texts and Share
   are on the quote's own page.

   A collection is a list of quotes you choose, typed in the order you
   set. "Add quotes" on a collection turns each row's Type into Add or
   Remove until Done. */

import { loadQuotes, bucket } from "../engine/quotes.js";
import {
  listCollections, createCollection, renameCollection, deleteCollection,
  addToCollection, removeFromCollection, reorderCollection, getCollection,
} from "../engine/collections.js";
import { htmlEscape, toast } from "../util/dom.js";
import { confirmModal, promptModal } from "../util/modal.js";
import { getActive, updateActive, markReset } from "../profiles.js";
import { favoriteIds, ratingOf } from "../engine/social.js";
import { icon } from "../util/icons.js";

const list = document.getElementById("quotes-list");
const search = document.getElementById("quote-search");
const chips = [...document.querySelectorAll(".lib-chip[data-bucket]")];
const randomBtn = document.getElementById("quote-random");
const countEl = document.getElementById("quotes-count");
const favLink = document.getElementById("quote-favorites");
const clearBtn = document.getElementById("quotes-clear-marks");
const collsGrid = document.getElementById("collections-grid");
const collsBar = document.getElementById("quotes-collection-bar");
const activeCollName = document.getElementById("active-collection-name");
const activeCollCount = document.getElementById("active-collection-count");

let allQuotes = [];
let bucketFilter = "all";
let q = "";
let collectingFor = null; // the collection "Add quotes" is filling
let favSet = new Set();

const progress = () => ((getActive().corpusProgress || {}).quote) || {};
const typeHref = (id) => `/practice/?mode=quote&quote=id&qid=${encodeURIComponent(id)}&from=quote`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* "Favorites" is a filter beside the lengths rather than a length: the
   quotes this profile has made favorites, read again on each draw so a
   favorite added on a quote's page shows when you come back. */
function matches(qt) {
  if (bucketFilter === "favorites") { if (!favSet.has(qt.id)) return false; }
  else if (bucketFilter !== "all" && bucket(qt) !== bucketFilter) return false;
  return !q || qt._hay.includes(q);
}

function actionHtml(qt, inColl) {
  const id = htmlEscape(qt.id);
  if (collectingFor) {
    return inColl.has(qt.id)
      ? `<button type="button" class="btn btn--small lib-item__type" data-action="coll-remove" data-id="${id}" aria-describedby="t-${id}">Remove</button>`
      : `<button type="button" class="btn btn--small lib-item__type" data-action="coll-add" data-id="${id}" aria-describedby="t-${id}">Add</button>`;
  }
  return `<a class="btn btn--small lib-item__type" href="${typeHref(qt.id)}" aria-describedby="t-${id}">Type</a>`;
}

function rowHtml(qt, done, inColl) {
  const id = htmlEscape(qt.id);
  const p = getActive();
  const r = favSet.has(qt.id) ? ratingOf(p, qt.id) : 0;
  const marks = (done ? `<span class="lib-item__mark lib-item__mark--done" role="img" aria-label="Typed" data-tip="You typed this">${icon("check")}</span>` : "")
    + (favSet.has(qt.id) ? `<span class="lib-item__mark lib-item__mark--fav" role="img" aria-label="Favorite" data-tip="In your favorites${r ? `, rated ${r} of 5` : ""}">${icon("heart")}</span>` : "");
  return `<li class="lib-item${done ? " is-done" : ""}" data-id="${id}">
    <div class="lib-item__main">
      <a class="lib-item__title" id="t-${id}" href="/quotes/${encodeURIComponent(qt.id)}/">${htmlEscape(qt.text)}</a>
      ${qt.author ? `<p class="lib-item__line">${htmlEscape(qt.author)}</p>` : ""}
    </div>
    <span class="lib-item__marks">${marks}</span>
    ${actionHtml(qt, inColl)}
  </li>`;
}

function render() {
  favSet = new Set(favoriteIds(getActive()));
  const done = progress();
  const inColl = new Set(collectingFor ? (getCollection(collectingFor) || {}).ids || [] : []);
  list.innerHTML = `<ul class="lib-list">${allQuotes.map((qt) => rowHtml(qt, !!done[qt.id], inColl)).join("")}</ul>
    <p class="lib-empty" id="quotes-empty" hidden></p>`;
  filter();
}

/* Hide the rows the filters rule out, and say how many are left. */
function filter() {
  const done = progress();
  let shown = 0, typed = 0;
  list.querySelectorAll(".lib-item").forEach((li, i) => {
    const ok = matches(allQuotes[i]);
    li.hidden = !ok;
    if (ok) { shown++; if (done[allQuotes[i].id]) typed++; }
  });
  countEl.textContent = plural(shown, "quote", "quotes") + (typed ? ` · ${typed} typed` : "");
  const empty = document.getElementById("quotes-empty");
  if (empty) {
    empty.hidden = shown > 0;
    empty.textContent = bucketFilter === "favorites" && !favSet.size
      ? "No favorites yet. Open a quote and press its heart, or the heart on a quote's results card."
      : "No quotes match your search.";
  }
  favLink.hidden = !(bucketFilter === "favorites" && favSet.size);
  clearBtn.hidden = Object.keys(done).length === 0;
}

chips.forEach((b) => b.addEventListener("click", () => {
  chips.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  bucketFilter = b.dataset.bucket;
  filter();
}));
search.addEventListener("input", () => { q = search.value.trim().toLowerCase(); filter(); });

randomBtn.addEventListener("click", () => {
  const shown = allQuotes.filter(matches);
  if (!shown.length) return;
  window.location.href = typeHref(shown[Math.floor(Math.random() * shown.length)].id);
});

clearBtn.addEventListener("click", async () => {
  const total = Object.keys(progress()).length;
  if (!total) return;
  const ok = await confirmModal({
    title: "Clear your marks on every quote?",
    message: `This takes the mark off ${plural(total, "typed quote", "typed quotes")}. It cannot be undone.`,
    confirmLabel: "Clear marks",
    danger: true,
  });
  if (!ok) return;
  updateActive((p) => {
    if (p.corpusProgress && p.corpusProgress.quote) p.corpusProgress.quote = {};
    // So they stay off on the person's other devices too.
    return markReset(p, "corpus:quote");
  });
  toast(`Cleared your marks on ${plural(total, "quote", "quotes")}.`);
  render();
});

list.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn || !collectingFor) return;
  const c = getCollection(collectingFor);
  if (!c) return;
  if (btn.dataset.action === "coll-add") addToCollection(collectingFor, btn.dataset.id);
  else removeFromCollection(collectingFor, btn.dataset.id);
  // Swap the one button, so focus stays on the row.
  const adding = btn.dataset.action === "coll-add";
  btn.dataset.action = adding ? "coll-remove" : "coll-add";
  btn.textContent = adding ? "Remove" : "Add";
  toast(adding ? `Added to "${c.name}".` : `Removed from "${c.name}".`);
  syncCollectingBar();
  renderCollections();
});

/* ── Adding quotes to a collection ───────────────────────────────── */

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
  render();
  renderCollections();
  if (collectingFor) {
    collsBar.scrollIntoView({ block: "center" });
    document.getElementById("quotes-clear-collection").focus({ preventScroll: true });
  }
}
document.getElementById("quotes-clear-collection").addEventListener("click", () => {
  const id = collectingFor;
  setCollecting(null);
  const card = id && collsGrid.querySelector(`.collection[data-id="${CSS.escape(id)}"] [data-coll="edit"]`);
  if (card) card.focus();
});

/* ── Your collections ─────────────────────────────────────────────── */

function renderCollections() {
  const colls = listCollections();
  if (!colls.length) {
    collsGrid.innerHTML = `<p class="lib-empty">No collections yet. Make one with New collection, then add quotes to it from the list above.</p>`;
    return;
  }
  collsGrid.innerHTML = colls.map((c) => {
    const items = c.ids.map((qid) => allQuotes.find((x) => x.id === qid)).filter(Boolean);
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
  const card = btn.closest(".collection");
  const id = card.dataset.id;
  const li = btn.closest("li[data-qid]");
  const act = btn.dataset.coll;
  if (act === "up" || act === "down") {
    const idx = Number(li.dataset.idx);
    reorderCollection(id, idx, act === "up" ? idx - 1 : idx + 1);
    renderCollections();
    // Keep focus on the same button of the quote that moved.
    const moved = collsGrid.querySelector(`.collection[data-id="${CSS.escape(id)}"] li[data-qid="${CSS.escape(li.dataset.qid)}"] [data-coll="${act}"]`);
    if (moved && !moved.disabled) moved.focus();
    else if (moved) moved.closest("li").querySelector("[data-coll]:not([disabled])").focus();
  } else if (act === "remove") {
    removeFromCollection(id, li.dataset.qid);
    renderCollections();
    if (collectingFor === id) { syncCollectingBar(); render(); }
    const again = collsGrid.querySelector(`.collection[data-id="${CSS.escape(id)}"] [data-coll="edit"]`);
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
   it from memory, so draw the marks and favorites again. */
window.addEventListener("pageshow", (e) => { if (e.persisted && allQuotes.length) { render(); renderCollections(); } });

(async () => {
  try {
    allQuotes = await loadQuotes();
    for (const qt of allQuotes) qt._hay = `${qt.text} ${qt.author || ""} ${(qt.tags || []).join(" ")}`.toLowerCase();
    render();
    renderCollections();
  } catch {
    list.innerHTML = `<p class="lib-empty">The quotes did not load. Reload the page to try again.</p>`;
  }
})();
