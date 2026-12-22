/* Find a list (plans/word-lists.md, phase 2; the owner's answer to
   question 5, December 21, 2026): a search over every word list, opened
   from the first option of the word list menu in the typing test.

   The menu stays the one control in Options, so every run mode, Settings
   and the gates still read and set the native select; this sheet only
   chooses a value for it. It reads /data/wordlists-index.json once, when
   first opened, and matches a list by its name, its group, and its words
   (every word of a themed list), forgiving case and accents: "eleve"
   finds élève, "eagle" finds Birds of prey. It is the shared dialog
   (components/dialog.css, a sheet under 640 px) and its rows the shared
   grouped list (glist), so it adds no new look. */

let index = null;
let dialog = null;

const fold = (s) => String(s || "").normalize("NFD").replace(/\p{M}+/gu, "").toLowerCase();

function loadIndex() {
  if (!index) {
    index = fetch("/data/wordlists-index.json", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => rows.map((r) => ({ ...r, _name: fold(r.name), _meta: fold(`${r.group} ${r.theme ? "theme themes" : ""}`), _words: (r.words || []).map(fold) })))
      .catch(() => { index = null; return []; });
  }
  return index;
}

/* Lists that match every word of the query, best first: a name that
   starts with it, then a name that holds it, then a group, then words. */
export function search(rows, query, limit = 40) {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored = [];
  for (const r of rows) {
    let score = 0, ok = true;
    for (const t of terms) {
      let s = 0;
      if (r._name.startsWith(t)) s = 40;
      else if (r._name.includes(t)) s = 30;
      else if (r._meta.includes(t)) s = 20;
      else if (r._words.some((w) => w === t)) s = 15;
      else if (r._words.some((w) => w.includes(t))) s = 10;
      if (!s) { ok = false; break; }
      score += s;
    }
    if (ok) scored.push([score, r]);
  }
  scored.sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name));
  return scored.slice(0, limit).map(([, r]) => r);
}

function build() {
  dialog = document.createElement("dialog");
  dialog.className = "dialog wordlist-find";
  dialog.id = "tt-find-dialog";
  dialog.setAttribute("aria-labelledby", "tt-find-title");
  dialog.innerHTML = `
    <div class="dialog__head">
      <h2 class="dialog__title" id="tt-find-title">Find a list</h2>
      <button type="button" class="dialog__close" id="tt-find-close" aria-label="Close"></button>
    </div>
    <div class="dialog__body">
      <label class="lib-search wordlist-find__search">
        <span class="visually-hidden">Search the word lists</span>
        <input type="search" id="tt-find-input" placeholder="A list, a theme or a word" autocomplete="off" autocapitalize="off" spellcheck="false">
      </label>
      <p class="wordlist-find__note" id="tt-find-note" aria-live="polite"></p>
      <div class="glist"><div class="glist__group"><div class="glist__rows" id="tt-find-rows" role="list"></div></div></div>
    </div>`;
  const x = document.querySelector("#tt-rules-close svg");
  if (x) dialog.querySelector("#tt-find-close").appendChild(x.cloneNode(true));
  document.body.appendChild(dialog);
  dialog.querySelector("#tt-find-close").addEventListener("click", () => dialog.close());
  return dialog;
}

/* Opens the sheet; `choose(id)` is called with the list picked. */
export async function openFind(choose) {
  const d = dialog || build();
  const input = d.querySelector("#tt-find-input");
  const rowsEl = d.querySelector("#tt-find-rows");
  const note = d.querySelector("#tt-find-note");
  input.value = "";
  rowsEl.textContent = "";
  note.textContent = "Type the name of a list, a theme such as birds, or a word it holds.";
  d.showModal();
  input.focus();
  const rows = await loadIndex();
  const draw = () => {
    const found = search(rows, input.value);
    rowsEl.textContent = "";
    if (!input.value.trim()) { note.textContent = "Type the name of a list, a theme such as birds, or a word it holds."; return; }
    note.textContent = found.length ? `${found.length === 40 ? "The first 40" : found.length} ${found.length === 1 ? "list" : "lists"}` : "No list holds that. Try a shorter word.";
    for (const r of found) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "glist__row wordlist-find__row";
      b.setAttribute("role", "listitem");
      b.dataset.id = r.id;
      const name = document.createElement("span");
      name.className = "glist__label";
      name.textContent = r.name;
      const size = document.createElement("span");
      size.className = "glist__value";
      size.textContent = `${r.count.toLocaleString("en-US")} words`;
      b.append(name, size);
      b.addEventListener("click", () => { d.close(); choose(r.id); });
      rowsEl.appendChild(b);
    }
  };
  input.oninput = draw;
  input.onkeydown = (e) => {
    if (e.key === "Enter") {
      const first = rowsEl.querySelector("button");
      if (first) { e.preventDefault(); first.click(); }
    }
  };
}
