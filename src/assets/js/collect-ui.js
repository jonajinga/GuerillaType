/* Add to collection (release 44; plans/boards.md, releases 42 to 45):
   a sheet of your collections, one row each, opened wherever Add to
   favorites is: a quote's results card (marks-ui.js), the More of a
   poem's, an idiom's or a parable's page (partials/corpus/detail-
   actions.njk), and the reader's More for those four and a quote
   (pages/read-boot.js).

   A press on a row puts the text in that collection, at its end, or
   takes it out; the row's check says which. Under the rows, New
   collection names one and puts the text in it, in this same sheet: a
   sheet never opens another (plans/quiet.md, section 3, standard 6). The
   More it is opened from is closed by then (util/menu-button.js closes
   it before a row does its work), so no sheet opens over a menu either.

   Everything is the profile's, in this browser (engine/collections.js):
   nothing is sent anywhere. One sheet, built once, reused. */

import { listCollections, addToCollection, removeFromCollection, createCollection, hasEntry } from "./engine/collections.js";
import { isEntry, countLabel, COLLECTION_CAP } from "./engine/collection-items.js";
import { icon } from "./util/icons.js";

const NOT_SAVED = "Not saved: this browser has no room left.";
let sheet = null;
let entry = null;

function build() {
  const d = document.createElement("dialog");
  d.className = "dialog collect-sheet";
  d.id = "collect-sheet";
  d.setAttribute("aria-labelledby", "collect-sheet-title");
  d.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="collect-sheet-title">Add to collection</h2>
      <button type="button" class="dialog__close" aria-label="Close" data-closes>${icon("x")}</button>
    </div>
    <div class="dialog__body">
      <div class="glist glist--inset">
        <div class="glist__group" id="collect-sheet-group" hidden>
          <ul class="glist__rows" id="collect-sheet-list" aria-labelledby="collect-sheet-title"></ul>
        </div>
        <form class="glist__group collect-sheet__new" id="collect-sheet-new">
          <label class="glist__title" for="collect-sheet-name">New collection</label>
          <div class="collect-sheet__make">
            <input type="text" id="collect-sheet-name" maxlength="80" autocomplete="off" placeholder="Morning warm-up">
            <button type="submit" class="btn">Make</button>
          </div>
        </form>
      </div>
      <p class="glist__footnote collect-sheet__status" id="collect-sheet-status" role="status"></p>
    </div>`;
  d.querySelector("[data-closes]").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.querySelector("#collect-sheet-list").addEventListener("click", (e) => {
    const row = e.target.closest("button[data-coll]");
    if (row) toggle(row.dataset.coll);
  });
  d.querySelector("#collect-sheet-new").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = d.querySelector("#collect-sheet-name");
    const name = input.value.trim();
    if (!name) { say("Name the new collection first."); input.focus(); return; }
    const c = createCollection(name, [entry]);
    if (!c) { say(NOT_SAVED); return; }
    input.value = "";
    paint();
    say(`Made "${c.name}" with this in it.`);
    const row = d.querySelector(`button[data-coll="${CSS.escape(c.id)}"]`);
    if (row) row.focus();
  });
  document.body.append(d);
  return d;
}

function say(msg) { sheet.querySelector("#collect-sheet-status").textContent = msg || ""; }

function paint() {
  const list = sheet.querySelector("#collect-sheet-list");
  const colls = listCollections();
  sheet.querySelector("#collect-sheet-group").hidden = !colls.length;
  list.textContent = "";
  for (const c of colls) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "glist__row collect-sheet__row";
    b.dataset.coll = c.id;
    b.setAttribute("aria-pressed", hasEntry(c, entry) ? "true" : "false");
    const label = document.createElement("span");
    label.className = "glist__label";
    label.textContent = c.name;
    const value = document.createElement("span");
    value.className = "glist__value";
    value.textContent = countLabel(c.items);
    const check = document.createElement("span");
    check.className = "glist__icon collect-sheet__check";
    check.innerHTML = icon("check");
    b.append(label, value, check);
    li.append(b);
    list.append(li);
  }
}

function toggle(id) {
  const c = listCollections().find((x) => x.id === id);
  if (!c) { paint(); return; }
  if (hasEntry(c, entry)) {
    if (!removeFromCollection(id, entry)) { say(NOT_SAVED); return; }
    say(`Removed from "${c.name}".`);
  } else {
    const got = addToCollection(id, entry);
    if (got === "full") { say(`"${c.name}" holds ${COLLECTION_CAP}, as many as a collection can.`); return; }
    if (!got) { say(NOT_SAVED); return; }
    say(`Added to "${c.name}".`);
  }
  paint();
  const row = sheet.querySelector(`button[data-coll="${CSS.escape(id)}"]`);
  if (row) row.focus();
}

/* Opens the sheet for one text: { kind, id }. Focus goes back to
   `returnTo` when it closes. */
export function openCollectSheet(e, returnTo) {
  if (!isEntry(e)) return;
  sheet ||= build();
  entry = { kind: e.kind, id: e.id };
  say("");
  paint();
  if (returnTo) sheet.addEventListener("close", () => { try { returnTo.focus({ preventScroll: true }); } catch {} }, { once: true });
  if (!sheet.open) sheet.showModal();
  const first = sheet.querySelector("button[data-coll]") || sheet.querySelector("#collect-sheet-name");
  if (first) first.focus();
}

export default { openCollectSheet };
