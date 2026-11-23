/* Search quotes, inside a quote test (the owner's request of 9 November
   2026, after the configurable test's quote search). A dialog over the
   practice page: a search box that reads every quote's words, its author,
   its work and its year, a length and a favorites filter, and a list of
   what matches; choosing one types it at once (window.ttTypeQuote in
   practice-boot.js), and it joins the quotes of this tab, so Previous
   quote comes back to the one before.

   Its rows are the quotes list's own, /data/quotes-list.json (src/
   quotes-list-data.njk, which the /quotes/ page reads too), not every
   quote's record: a passage there is its opening only. The rest of each
   passage's words, /data/quotes-passages.json, comes with the first
   search typed, and the search reads them from then on.

   Keyboard first: the box has focus when the dialog opens; Down moves
   into the list, Up and Down move along it, Home and End go to its ends,
   Enter types the quote, and Escape closes. The count is spoken as it
   changes. Loaded when Search quotes is first pressed. */

import { foldText } from "../util/fold.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { getActive } from "../profiles.js";
import { favoriteIds } from "../engine/social.js";
import { PASSAGE_MIN } from "../engine/quotes.js";

const PAGE = 50;
/* "Very long" only where the mode bar offers it (src/_data/held.js). */
const LENGTHS = [["", "Any length"], ["short", "Short"], ["medium", "Medium"], ["long", "Long"], ["very-long", "Very long (passages)"]]
  .filter(([v]) => v !== "very-long" || document.querySelector('[data-quote="very-long"]'));
const lengthOf = (n) => (n < 80 ? "short" : n < 200 ? "medium" : n < PASSAGE_MIN ? "long" : "very-long");
const fmt = (n) => Number(n).toLocaleString("en-US");

let dialog = null, box = null, lenSel = null, favBox = null, list = null, countEl = null, moreBtn = null;
let rows = null;          // [{ id, text, by, work, part, year, n, hay }]
let loading = null;
let passages = null;      // the passages' whole words, once asked for
let passagesAsked = false;
let shown = PAGE;
let opener = null;
let chosen = false;
let onPick = null;

function loadRows() {
  if (rows) return Promise.resolve(rows);
  if (!loading) {
    loading = fetch("/data/quotes-list.json", { cache: "default" })
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((data) => {
        const authors = data.authors || [];
        rows = (data.rows || []).map((q) => {
          /* A passage's whole length is at 10 (src/quotes-list-data.njk). */
          const [id, text, ai, source, part, year, , , , , n] = q;
          return { id, text: String(text || ""), by: (authors[ai] || [""])[0], work: source || "", part: !!part, year: year || null, n: Number(n) || String(text || "").length, hay: null };
        });
        return rows;
      })
      .catch((e) => { loading = null; throw e; });
  }
  return loading;
}

function loadPassages() {
  if (passagesAsked) return;
  passagesAsked = true;
  fetch("/data/quotes-passages.json", { cache: "default" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d || typeof d !== "object") { passagesAsked = false; return; }
      passages = d;
      if (rows) for (const r of rows) if (r.n >= PASSAGE_MIN) r.hay = null;
      if (dialog && dialog.open) draw(false);
    })
    .catch(() => { passagesAsked = false; });
}

function hay(r) {
  if (r.hay == null) {
    const words = passages && r.n >= PASSAGE_MIN && typeof passages[r.id] === "string" ? passages[r.id] : r.text;
    r.hay = foldText(`${words} ${r.by} ${r.work} ${r.year || ""}`.replace(/\s+/g, " "));
  }
  return r.hay;
}

function build() {
  dialog = document.createElement("dialog");
  dialog.className = "dialog rules-dialog quote-search";
  dialog.id = "tt-quote-search";
  dialog.setAttribute("aria-labelledby", "tt-qs-title");
  dialog.innerHTML = `
    <div class="dialog__head rules-dialog__top">
      <h2 class="dialog__title rules-dialog__title" id="tt-qs-title">Search quotes</h2>
      <button type="button" class="dialog__close rules-dialog__close" data-qs-close aria-label="Close">${icon("x")}</button>
    </div>
    <div class="quote-search__body">
      <label class="quote-search__label" for="tt-qs-q">Words, an author, a work or a year</label>
      <input class="quote-search__box" type="search" id="tt-qs-q" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-controls="tt-qs-list" aria-describedby="tt-qs-count tt-qs-keys">
      <p class="quote-search__keys" id="tt-qs-keys">Press Down to move into the list, and Enter to type the quote.</p>
      <div class="quote-search__filters">
        <label class="quote-search__field"><span>Length</span>
          <select id="tt-qs-len">${LENGTHS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>
        </label>
        <label class="quote-search__fav"><input type="checkbox" id="tt-qs-fav"><span>Only my favorites</span></label>
      </div>
      <p class="quote-search__count" id="tt-qs-count" role="status" aria-live="polite"></p>
      <ul class="quote-search__list" id="tt-qs-list" aria-label="Quotes found"></ul>
      <button type="button" class="btn btn--small quote-search__more" id="tt-qs-more" hidden></button>
    </div>`;
  document.body.appendChild(dialog);
  box = dialog.querySelector("#tt-qs-q");
  lenSel = dialog.querySelector("#tt-qs-len");
  favBox = dialog.querySelector("#tt-qs-fav");
  list = dialog.querySelector("#tt-qs-list");
  countEl = dialog.querySelector("#tt-qs-count");
  moreBtn = dialog.querySelector("#tt-qs-more");

  let timer = 0;
  box.addEventListener("input", () => {
    if (box.value.trim()) loadPassages();
    clearTimeout(timer);
    timer = setTimeout(() => draw(true), 120);
  });
  lenSel.addEventListener("change", () => draw(true));
  favBox.addEventListener("change", () => draw(true));
  moreBtn.addEventListener("click", () => {
    const first = list.children.length;
    shown += PAGE;
    draw(false);
    const next = list.children[first] && list.children[first].querySelector("button");
    if (next) next.focus();
  });
  dialog.querySelector("[data-qs-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => {
    if (!chosen && opener && opener.isConnected && opener.offsetParent) opener.focus({ preventScroll: true });
  });

  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-qid]");
    if (b) pick(b.dataset.qid);
  });
  /* The arrows: from the box into the list, and along it. */
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      const first = list.querySelector("button");
      if (first) { e.preventDefault(); first.focus(); }
    } else if (e.key === "Enter") {
      /* Enter in the box types the first quote found, once the list
         holds just the one, or after Down otherwise. */
      e.preventDefault();
      const all = list.querySelectorAll("button");
      if (all.length === 1) pick(all[0].dataset.qid);
      else if (all.length) all[0].focus();
    }
  });
  list.addEventListener("keydown", (e) => {
    const items = [...list.querySelectorAll("button")];
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    let to = -1;
    if (e.key === "ArrowDown") to = Math.min(items.length - 1, i + 1);
    else if (e.key === "ArrowUp") to = i - 1;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = items.length - 1;
    else return;
    e.preventDefault();
    if (to < 0) box.focus();
    else items[to].focus();
  });
}

function matches() {
  const words = foldText(box.value.trim()).split(/\s+/).filter(Boolean);
  const len = lenSel.value;
  const favs = favBox.checked ? new Set(favoriteIds(getActive())) : null;
  const out = [];
  for (const r of rows || []) {
    if (len && lengthOf(r.n) !== len) continue;
    if (favs && !favs.has(r.id)) continue;
    if (words.length) { const h = hay(r); if (!words.every((w) => h.includes(w))) continue; }
    out.push(r);
  }
  return { out, words, favs };
}

function itemHtml(r) {
  const work = !r.work ? "" : r.part ? `“${htmlEscape(r.work)}”` : `<cite class="work">${htmlEscape(r.work)}</cite>`;
  const line = [htmlEscape(r.by), work, r.year ? String(r.year) : "", r.n >= PASSAGE_MIN ? `passage, ${fmt(r.n)} characters` : ""].filter(Boolean).join(" · ");
  return `<li><button type="button" class="quote-search__item" data-qid="${htmlEscape(r.id)}"><span class="quote-search__text">${htmlEscape(r.text.replace(/[ \t]*\n+[ \t]*/g, " / "))}</span><span class="quote-search__by">${line}</span></button></li>`;
}

function draw(reset) {
  if (!rows) return;
  if (reset) shown = PAGE;
  const { out, words, favs } = matches();
  const idle = !words.length && !lenSel.value && !favs;
  if (idle) {
    list.innerHTML = "";
    moreBtn.hidden = true;
    countEl.textContent = `${fmt(rows.length)} quotes. Type a word to find one.`;
    return;
  }
  const part = out.slice(0, shown);
  list.innerHTML = part.map(itemHtml).join("");
  moreBtn.hidden = out.length <= part.length;
  if (!moreBtn.hidden) moreBtn.textContent = `Show ${fmt(Math.min(PAGE, out.length - part.length))} more`;
  if (!out.length) {
    countEl.textContent = favs && !favs.size
      ? "You have no favorite quotes yet. Add one under a quote in the reader, or on its results card."
      : `No quotes match${words.length ? ` "${box.value.trim()}"` : ""}. Try fewer letters, or another length.`;
  } else {
    countEl.textContent = `${fmt(out.length)} ${out.length === 1 ? "quote matches" : "quotes match"}${out.length > part.length ? `, ${fmt(part.length)} shown` : ""}.`;
  }
}

function pick(id) {
  if (!id) return;
  chosen = true;
  dialog.close();
  if (onPick) onPick(id);
}

/* Open the dialog. `from` gets focus back when it closes without a
   choice; `typeQuote(id)` types the quote chosen. */
export async function openQuoteSearch({ from, typeQuote } = {}) {
  if (!dialog) build();
  opener = from || document.activeElement;
  onPick = typeQuote;
  chosen = false;
  if (!dialog.open) dialog.showModal();
  box.focus();
  box.select();
  if (!rows) {
    countEl.textContent = "Loading the quotes.";
    try {
      await loadRows();
    } catch {
      countEl.textContent = "The quotes did not load. Check your connection, then close this and try again.";
      return;
    }
  }
  if (box.value.trim()) loadPassages();
  draw(true);
}
