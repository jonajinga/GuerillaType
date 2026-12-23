/* Your collections (src/you-collections.njk; plans/quiet.md, section 7,
   answer 4; release 44). A collection is a list of the site's texts you
   choose, a quote, a poem, an idiom or a parable, typed in the order you
   set, kept in the profile (engine/collections.js). Each one shows its
   texts, which move up and down and come out, and Type in order, Add
   quotes (the list of quotes, filling this one: /quotes/?collect=<id>,
   pages/quotes-boot.js), Share, Rename and Delete. New collection names
   one and opens the list of quotes to fill it; a poem, an idiom or a
   parable is added from Add to collection in its More (collect-ui.js).

   Type in order opens the first text on the practice page, and each
   results card offers the next (practice-boot.js, collectionStep).
   Share gives a link that carries the entries and a generated name,
   never this list's own name (engine/collection-items.js, shareUrl);
   opening it shows the collection and Save (pages/collection-shared-
   boot.js).

   What each text is called comes from the site's own lists (util/
   collection-titles.js); until they arrive, or if they cannot, a
   collection still shows its name, its count and its buttons. */

import {
  listCollections, createCollection, renameCollection, deleteCollection,
  addToCollection, removeFromCollection, reorderCollection, getCollection,
} from "../engine/collections.js";
import { entryKey, entryTypeHref, countLabel, shareUrl, generatedName, KIND_NAMES, sameEntry } from "../engine/collection-items.js";
import { loadTitles } from "../util/collection-titles.js";
import { htmlEscape, toast } from "../util/dom.js";
import { confirmModal, promptModal } from "../util/modal.js";
import { icon } from "../util/icons.js";
import { goneQuoteIds, heldQuoteIds, forgetGone } from "../engine/gone-quotes.js";
import { getActive } from "../profiles.js";

const grid = document.getElementById("collections-grid");
const newBtn = document.getElementById("collection-new");
const fillHref = (id) => `/quotes/?collect=${encodeURIComponent(id)}`;

/* "kind:id" -> what the text is called, and which kinds' lists came. */
let names = null;
function loadNames() {
  const all = listCollections().flatMap((c) => c.items);
  loadTitles(all).then((got) => {
    names = got;
    render();
    if (names.loaded.has("quote")) forgetGoneMarks();
  });
}

/* With a kind's list loaded, a text no longer in it is left out. */
const shownOf = (c) => (names ? c.items.filter((e) => !names.loaded.has(e.kind) || names.titles.has(entryKey(e))) : c.items.slice());

function render() {
  const colls = listCollections();
  if (!colls.length) {
    /* The empty state (apple.empty's part, the board's B5): one line,
       one action. New collection stays above it. */
    grid.innerHTML = `<div class="ap-empty ap-empty--in"><p class="ap-empty__line">No collections yet. Make one with New collection, or press Add to collection beside Add to favorites.</p><a class="btn btn--big" href="/quotes/">Browse quotes</a></div>`;
    return;
  }
  grid.innerHTML = colls.map((c) => {
    const items = shownOf(c);
    const mixed = new Set(items.map((e) => e.kind)).size > 1 || items.some((e) => e.kind !== "quote");
    const id = htmlEscape(c.id);
    const first = items.length ? c.items.findIndex((e) => sameEntry(e, items[0])) : -1;
    const name = generatedName(c.id);
    const titled = names && items.every((e) => names.titles.has(entryKey(e)));
    return `
      <article class="collection" data-id="${id}">
        <header class="collection__head">
          <h2 class="collection__name">${htmlEscape(c.name)}</h2>
          <span class="collection__count">${countLabel(items)}</span>
        </header>
        ${items.length && titled ? `<ol class="collection__list">
          ${items.map((e, i) => `
            <li data-key="${htmlEscape(entryKey(e))}" data-idx="${i}">
              <span class="collection__text">${htmlEscape(names.titles.get(entryKey(e)))}</span>
              ${mixed ? `<span class="collection__kind">${KIND_NAMES[e.kind]}</span>` : ""}
              <span class="collection__row-actions">
                <button type="button" class="btn btn--icon" data-coll="up" aria-label="Move up" data-tip="Move up"${i === 0 ? " disabled" : ""}>${icon("chevron-up")}</button>
                <button type="button" class="btn btn--icon" data-coll="down" aria-label="Move down" data-tip="Move down"${i === items.length - 1 ? " disabled" : ""}>${icon("chevron-down")}</button>
                <button type="button" class="btn btn--icon" data-coll="remove" aria-label="Remove from the collection" data-tip="Remove from the collection">${icon("x")}</button>
              </span>
            </li>`).join("")}
        </ol>` : items.length ? "" : `<p class="collection__empty">Nothing in it yet. Press Add quotes, or Add to collection in the More of a poem, an idiom or a parable.</p>`}
        <div class="collection__actions">
          ${items.length ? `<a class="btn btn--small btn--primary" data-start-key href="${htmlEscape(entryTypeHref(items[0], c.id, first))}">Type in order</a>` : ""}
          <a class="btn btn--small" data-coll="edit" href="${htmlEscape(fillHref(c.id))}">Add quotes</a>
          ${items.length ? `<button type="button" class="btn btn--small" data-share
            data-share-title="${htmlEscape(`${name}, a collection to type`)}"
            data-share-text="${htmlEscape(`${countLabel(items)} to type in order on GuerillaType.`)}"
            data-share-url="${htmlEscape(shareUrl(location.origin, { id: c.id, items }))}"
            data-share-kind="collection">Share</button>` : ""}
          <button type="button" class="btn btn--small" data-coll="rename">Rename</button>
          <button type="button" class="btn btn--small" data-coll="delete">Delete</button>
        </div>
      </article>`;
  }).join("");
}

const entryOfKey = (key) => {
  const i = String(key || "").indexOf(":");
  return i > 0 ? { kind: key.slice(0, i), id: key.slice(i + 1) } : null;
};

grid.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-coll]");
  if (!btn) return;
  const id = btn.closest(".collection").dataset.id;
  const li = btn.closest("li[data-key]");
  const act = btn.dataset.coll;
  const sel = (s) => grid.querySelector(`.collection[data-id="${CSS.escape(id)}"] ${s}`);
  if (act === "up" || act === "down") {
    /* The index among the texts shown; one no longer on the site is
       left out of those, so the move is made on the collection's own
       list. */
    const c = getCollection(id);
    const at = (key) => (c ? c.items.findIndex((x) => sameEntry(x, entryOfKey(key))) : -1);
    const shown = [...li.parentNode.children].map((x) => x.dataset.key);
    const from = at(li.dataset.key);
    const to = at(shown[Number(li.dataset.idx) + (act === "up" ? -1 : 1)]);
    if (from < 0 || to < 0) return;
    reorderCollection(id, from, to);
    render();
    // Focus stays with the text that moved, on the same button if it can.
    const moved = sel(`li[data-key="${CSS.escape(li.dataset.key)}"]`);
    if (moved) (moved.querySelector(`[data-coll="${act}"]:not([disabled])`) || moved.querySelector("[data-coll]:not([disabled])")).focus();
  } else if (act === "remove") {
    const entry = entryOfKey(li.dataset.key);
    const c = getCollection(id);
    const was = c ? c.items.findIndex((x) => sameEntry(x, entry)) : -1;
    removeFromCollection(id, entry);
    render();
    const again = sel('[data-coll="edit"]');
    if (again) again.focus();
    /* Undo, in the toast: the text back in its place. */
    toast("Removed from the collection.", null, { action: { label: "Undo", run: () => {
      if (addToCollection(id, entry) !== "added") { toast("Not saved: this browser has no room left.", "bad"); return; }
      const now = getCollection(id);
      if (now && was >= 0) reorderCollection(id, now.items.length - 1, was);
      render();
      toast("Back in the collection.");
    } } });
  } else if (act === "rename") {
    const cur = getCollection(id);
    const name = await promptModal({ title: "Rename the collection", label: "Name", initial: cur ? cur.name : "", maxLength: 80, confirmLabel: "Rename" });
    if (!name) return;
    renameCollection(id, name);
    render();
  } else if (act === "delete") {
    const cur = getCollection(id);
    const ok = await confirmModal({
      title: `Delete the collection "${cur ? cur.name : ""}"?`,
      message: "The collection is deleted. The texts in it are not.",
      confirmLabel: "Delete collection",
      danger: true,
      typed: "delete",
    });
    if (!ok) return;
    deleteCollection(id);
    render();
    newBtn.focus();
  }
});

newBtn.addEventListener("click", async () => {
  const name = await promptModal({ title: "New collection", label: "Name", placeholder: "Morning warm-up", maxLength: 80, confirmLabel: "Make collection" });
  if (!name) return;
  const c = createCollection(name);
  if (!c) { toast("Not saved: this browser has no room left.", "bad"); return; }
  toast(`Made the collection "${c.name}". Add quotes to it from the list.`);
  location.href = fillHref(c.id);
});

/* Back here from the list or a test: the browser may show the page from
   memory, so draw the collections again, and name what was added since. */
window.addEventListener("pageshow", (e) => { if (e.persisted) { render(); loadNames(); } });

/* A quote taken off the site (engine/gone-quotes.js) is let go from the
   collections quietly, as on /quotes/. */
function forgetGoneMarks() {
  if (![...heldQuoteIds(getActive())].some((id) => !names.titles.has(entryKey({ kind: "quote", id })))) return;
  goneQuoteIds().then((gone) => { if (forgetGone(gone)) render(); });
}

render();
loadNames();
