/* Your collections (src/you-collections.njk; plans/quiet.md, section 7,
   answer 4). A collection is a list of quotes you choose, typed in the
   order you set, kept in the profile (engine/collections.js). Each one
   shows its quotes, which move up and down and come out, and Type
   collection, Add quotes (the list of quotes, filling this one:
   /quotes/?collect=<id>, pages/quotes-boot.js), Rename and Delete. New
   collection names one and opens the list to fill it.

   The quotes' words come from /data/quotes-list.json, the list /quotes/
   reads; until it arrives, or if it cannot, a collection still shows
   its name, its count and its buttons. */

import {
  listCollections, createCollection, renameCollection, deleteCollection,
  removeFromCollection, reorderCollection, getCollection,
} from "../engine/collections.js";
import { htmlEscape, toast } from "../util/dom.js";
import { confirmModal, promptModal } from "../util/modal.js";
import { icon } from "../util/icons.js";
import { goneQuoteIds, heldQuoteIds, forgetGone } from "../engine/gone-quotes.js";
import { getActive } from "../profiles.js";

const grid = document.getElementById("collections-grid");
const newBtn = document.getElementById("collection-new");
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const fillHref = (id) => `/quotes/?collect=${encodeURIComponent(id)}`;

/* id -> the quote's words, one line. */
let texts = null;
fetch("/data/quotes-list.json")
  .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
  .then((d) => {
    texts = new Map((d.rows || []).map((q) => [q[0], String(q[1] || "").replace(/[ \t]*\n+[ \t]*/g, " / ")]));
    render();
    forgetGoneMarks();
  })
  .catch((e) => { console.warn("[collections] quotes", e); });

function render() {
  const colls = listCollections();
  if (!colls.length) {
    grid.innerHTML = `<p class="lib-empty">No collections yet. Make one with New collection, then add quotes to it from the list of quotes.</p>`;
    return;
  }
  grid.innerHTML = colls.map((c) => {
    /* With the words loaded, a quote no longer on the site is left out. */
    const items = texts ? c.ids.filter((qid) => texts.has(qid)) : c.ids.slice();
    const id = htmlEscape(c.id);
    return `
      <article class="collection" data-id="${id}">
        <header class="collection__head">
          <h2 class="collection__name">${htmlEscape(c.name)}</h2>
          <span class="collection__count">${plural(items.length, "quote", "quotes")}</span>
        </header>
        ${items.length && texts ? `<ol class="collection__list">
          ${items.map((qid, i) => `
            <li data-qid="${htmlEscape(qid)}" data-idx="${i}">
              <span class="collection__text">${htmlEscape(texts.get(qid))}</span>
              <span class="collection__row-actions">
                <button type="button" class="btn btn--icon" data-coll="up" aria-label="Move up" data-tip="Move up"${i === 0 ? " disabled" : ""}>${icon("chevron-up")}</button>
                <button type="button" class="btn btn--icon" data-coll="down" aria-label="Move down" data-tip="Move down"${i === items.length - 1 ? " disabled" : ""}>${icon("chevron-down")}</button>
                <button type="button" class="btn btn--icon" data-coll="remove" aria-label="Remove from the collection" data-tip="Remove from the collection">${icon("x")}</button>
              </span>
            </li>`).join("")}
        </ol>` : items.length ? "" : `<p class="collection__empty">No quotes in it yet. Press Add quotes, then Add beside each quote you want.</p>`}
        <div class="collection__actions">
          ${items.length ? `<a class="btn btn--small btn--primary" href="/practice/?mode=quote&amp;collection=${encodeURIComponent(c.id)}">Type collection</a>` : ""}
          <a class="btn btn--small" data-coll="edit" href="${htmlEscape(fillHref(c.id))}">Add quotes</a>
          <button type="button" class="btn btn--small" data-coll="rename">Rename</button>
          <button type="button" class="btn btn--small" data-coll="delete">Delete</button>
        </div>
      </article>`;
  }).join("");
}

grid.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-coll]");
  if (!btn) return;
  const id = btn.closest(".collection").dataset.id;
  const li = btn.closest("li[data-qid]");
  const act = btn.dataset.coll;
  const sel = (s) => grid.querySelector(`.collection[data-id="${CSS.escape(id)}"] ${s}`);
  if (act === "up" || act === "down") {
    /* The index among the quotes shown; a gone quote is left out of
       those, so the move is made on the collection's own list. */
    const c = getCollection(id);
    const from = c ? c.ids.indexOf(li.dataset.qid) : -1;
    const shown = [...li.parentNode.children].map((x) => x.dataset.qid);
    const to = c ? c.ids.indexOf(shown[Number(li.dataset.idx) + (act === "up" ? -1 : 1)]) : -1;
    if (from < 0 || to < 0) return;
    reorderCollection(id, from, to);
    render();
    // Focus stays with the quote that moved, on the same button if it can.
    const moved = sel(`li[data-qid="${CSS.escape(li.dataset.qid)}"]`);
    if (moved) (moved.querySelector(`[data-coll="${act}"]:not([disabled])`) || moved.querySelector("[data-coll]:not([disabled])")).focus();
  } else if (act === "remove") {
    removeFromCollection(id, li.dataset.qid);
    render();
    const again = sel('[data-coll="edit"]');
    if (again) again.focus();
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
      message: "The collection is deleted. The quotes in it are not.",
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
  toast(`Made the collection "${c.name}". Add quotes to it from the list.`);
  location.href = fillHref(c.id);
});

/* Back here from the list or a test: the browser may show the page from
   memory, so draw the collections again. */
window.addEventListener("pageshow", (e) => { if (e.persisted) render(); });

/* A quote taken off the site (engine/gone-quotes.js) is let go from the
   collections quietly, as on /quotes/. */
function forgetGoneMarks() {
  if (![...heldQuoteIds(getActive())].some((id) => !texts.has(id))) return;
  goneQuoteIds().then((gone) => { if (forgetGone(gone)) render(); });
}

render();
