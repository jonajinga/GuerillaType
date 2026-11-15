/* Your word lists, under Your texts (src/custom.njk, #word-lists; the
   owner's request of 9 November 2026): make a list of words or phrases
   (typed, pasted or read from a plain text file), choose what stays
   together and the order a test draws them in, and type it in a time or
   word test. The lists and the test's draw are engine/own-lists.js; the
   practice page lists them under Word list. Nothing here leaves this
   browser, and nothing here is filtered: a person's own words are
   theirs. */

import {
  listWordLists, getWordList, saveWordList, deleteWordList, parseItems, LIMITS,
} from "../engine/own-lists.js";
import { htmlEscape, toast } from "../util/dom.js";
import { confirmModal } from "../util/modal.js";

const root = document.getElementById("word-lists");
if (root) mount();

function mount() {
  const form = root.querySelector("#wl-form");
  const title = root.querySelector("#wl-form-title");
  const name = root.querySelector("#wl-name");
  const box = root.querySelector("#wl-words");
  const count = root.querySelector("#wl-count");
  const split = root.querySelector("#wl-split");
  const order = root.querySelector("#wl-order");
  const fileBtn = root.querySelector("#wl-file-btn");
  const file = root.querySelector("#wl-file");
  const error = root.querySelector("#wl-error");
  const save = root.querySelector("#wl-save");
  const cancel = root.querySelector("#wl-cancel");
  const saved = root.querySelector("#wl-saved");
  let editing = null;
  /* "Nothing" was not chosen by hand: a | typed or pasted in moves the
     choice to the | sign, as the configurable test's pipe does. */
  let splitChosen = false;

  const fmt = (n) => Number(n).toLocaleString("en-US");
  const ORDER_WORDS = { shuffle: "shuffled", random: "drawn at random", order: "in order" };
  const SPLIT_WORDS = { words: "", lines: "a line stays together", pipe: "the words between | stay together" };

  function showCount() {
    const items = parseItems(box.value, split.value);
    const phrases = items.some((w) => / /.test(w));
    count.textContent = box.value.trim() ? `${fmt(items.length)} ${phrases ? (items.length === 1 ? "item" : "items") : (items.length === 1 ? "word" : "words")} in this list${items.length >= LIMITS.items ? `, the most one list holds` : ""}.` : "";
  }
  box.addEventListener("input", () => {
    if (!splitChosen && split.value === "words" && box.value.includes("|")) split.value = "pipe";
    error.hidden = true;
    showCount();
  });
  split.addEventListener("change", () => { splitChosen = true; showCount(); });

  fileBtn.addEventListener("click", () => file.click());
  file.addEventListener("change", async () => {
    const f = file.files && file.files[0];
    file.value = "";
    if (!f) return;
    if (f.size > LIMITS.raw * 4) { showError("That file is too large for a word list. Use a plain text file under 800 KB."); return; }
    let text = "";
    try { text = await f.text(); } catch { showError("That file could not be read. Try saving it as plain text, then add it again."); return; }
    if (/\u0000/.test(text.slice(0, 2000))) { showError("That file is not plain text. Save it as a .txt file, then add it again."); return; }
    box.value = box.value.trim() ? `${box.value.replace(/\s+$/, "")}\n${text}` : text;
    if (!name.value.trim()) name.value = f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, LIMITS.name);
    box.dispatchEvent(new Event("input"));
    box.focus();
  });

  function showError(text) {
    error.textContent = text;
    error.hidden = false;
  }
  function reset() {
    editing = null;
    splitChosen = false;
    form.reset();
    title.textContent = "Make a word list";
    save.textContent = "Save word list";
    cancel.hidden = true;
    error.hidden = true;
    count.textContent = "";
  }
  cancel.addEventListener("click", () => { reset(); name.focus(); });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const res = saveWordList({ id: editing, name: name.value, raw: box.value, split: split.value, order: order.value });
    if (res.error) { showError(res.error); box.focus(); return; }
    const was = editing;
    reset();
    draw();
    toast(was ? `Saved the changes to “${res.list.name}”.` : `Saved “${res.list.name}”. Type it from here, or choose it under Word list on the practice page.`);
    const card = document.getElementById(`wl-${res.list.id}`);
    if (card) { card.scrollIntoView({ block: "nearest" }); card.querySelector("a") && card.querySelector("a").focus({ preventScroll: true }); }
  });

  function cardHtml(l) {
    const phrases = l.items.some((w) => / /.test(w));
    const n = `${fmt(l.items.length)} ${phrases ? (l.items.length === 1 ? "item" : "items") : (l.items.length === 1 ? "word" : "words")}`;
    const how = [n, ORDER_WORDS[l.order], SPLIT_WORDS[l.split]].filter(Boolean).join(" · ");
    const sample = l.items.slice(0, 12).join(l.split === "words" ? " " : " | ");
    const id = encodeURIComponent(l.id);
    return `<article class="saved-item word-list" id="wl-${htmlEscape(l.id)}">
      <div class="saved-item__head"><h3 class="saved-item__title">${htmlEscape(l.name)}</h3></div>
      <span class="saved-item__meta">${htmlEscape(how)}</span>
      <p class="word-list__sample">${htmlEscape(sample)}${l.items.length > 12 ? " …" : ""}</p>
      <div class="saved-item__actions">
        <a class="btn btn--small btn--primary" href="/practice/?mode=time&amp;duration=30&amp;lang=${id}">Type for 30 seconds</a>
        <a class="btn btn--small" href="/practice/?mode=words&amp;words=25&amp;lang=${id}">Type 25 ${phrases ? "items" : "words"}</a>
      </div>
      <div class="saved-item__manage">
        <button class="btn btn--small" type="button" data-wl-edit="${htmlEscape(l.id)}">Edit</button>
        <button class="btn btn--small" type="button" data-wl-delete="${htmlEscape(l.id)}">Delete</button>
      </div>
    </article>`;
  }
  let drawn = "";
  function draw() {
    const lists = listWordLists();
    drawn = JSON.stringify(lists);
    saved.innerHTML = lists.length ? `<div class="saved-list">${lists.map(cardHtml).join("")}</div>` : "";
  }
  /* Signed in, a sync can bring a list from another device or delete one
     (release 41c): drawn again when it did, unless one is being edited. */
  window.addEventListener("gt:synced", () => {
    if (JSON.stringify(listWordLists()) === drawn || (form && form.contains(document.activeElement))) return;
    draw();
  });
  saved.addEventListener("click", async (e) => {
    const ed = e.target.closest("[data-wl-edit]");
    const del = e.target.closest("[data-wl-delete]");
    if (ed) {
      const l = getWordList(ed.dataset.wlEdit);
      if (!l) { draw(); return; }
      editing = l.id;
      splitChosen = true;
      name.value = l.name;
      box.value = l.raw;
      split.value = l.split;
      order.value = l.order;
      title.textContent = `Change “${l.name}”`;
      save.textContent = "Save changes";
      cancel.hidden = false;
      error.hidden = true;
      showCount();
      form.scrollIntoView({ block: "start" });
      name.focus({ preventScroll: true });
    } else if (del) {
      const l = getWordList(del.dataset.wlDelete);
      if (!l) { draw(); return; }
      const ok = await confirmModal({
        title: `Delete “${l.name}”?`,
        message: "The list is deleted from this browser. Your runs on it stay in your stats.",
        confirmLabel: "Delete list",
        danger: true,
        typed: "delete",
      });
      if (!ok) return;
      deleteWordList(l.id);
      if (editing === l.id) reset();
      draw();
      toast(`Deleted "${l.name}".`);
    }
  });
  draw();
  /* /custom/#word-lists lands on the form. */
  if (location.hash === "#word-lists") setTimeout(() => name.focus({ preventScroll: true }), 0);
}
