/* Find a list (plans/word-lists.md, phase 2; the owner's answer to
   question 5, December 21, 2026): every word list, a language at a time,
   opened from the first option of the word list menu, in the typing test
   and in Settings.

   The menu stays the one control in Options, so every run mode, Settings
   and the gates still read and set the native select; this sheet only
   chooses a value for it. Language, kept as a theme's page keeps it
   (util/list-lang.js), chooses the index to read
   (/data/wordlists-index/<code>.json). With nothing typed, the sheet
   shows your lists, the favorites and the ones typed last, then the
   language's lists by family. A search matches a list by its name, its
   family and its words (the first 300 of a themed list), forgiving case and
   accents: "eleve" finds élève, "eagle" finds Birds of prey. It is the
   shared dialog (components/dialog.css, a sheet under 640 px) and its
   rows the shared grouped list (glist), so it adds no new look. */
import { FAMILIES, themedName } from "../engine/themed-lists.js";
import { yourLists } from "../engine/your-lists.js";
import { listLangNow, keepListLang } from "../util/list-lang.js";
import { getActive } from "../profiles.js";
import { foldText } from "../util/fold.js";

const cache = new Map();
let langs = null;
let dialog = null;

/* The rows of one language's index, ready to search. */
/* A deep list is two rows, its best known and all of it. */
const both = (rows) => rows.flatMap((r) => (r.top ? [{ ...r, id: `${r.id}-top`, name: `${r.name}, best known`, count: r.top }, r] : [r]));
export const readied = (rows) => both(rows).map((r) => ({ ...r, _name: foldText(r.name), _meta: foldText(`${r.group} ${r.theme ? "theme themes" : ""}`), _words: (r.words || []).map(foldText) }));

function getJson(url) {
  return fetch(url, { credentials: "same-origin" }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
}
function loadIndex(code) {
  if (!cache.has(code)) {
    const p = getJson(`/data/wordlists-index/${code}.json`).then(readied);
    p.catch(() => cache.delete(code));
    cache.set(code, p);
  }
  return cache.get(code);
}
function loadLangs() {
  if (!langs) { langs = getJson("/data/wordlists-langs.json"); langs.catch(() => { langs = null; }); }
  return langs;
}

/* Lists that match every word of the query, best first: a name that
   starts with it, then a name that holds it, then a family, then words,
   where the list with more of them leads. */
export function search(rows, query, limit = 40) {
  const terms = foldText(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const scored = [];
  for (const r of rows) {
    let score = 0, ok = true;
    for (const t of terms) {
      let s = 0;
      if (r._name.startsWith(t)) s = 40;
      else if (r._name.includes(t)) s = 30;
      else if (r._meta.includes(t)) s = 20;
      else {
        /* Among lists that hold it, the one with more of it first: "eagle"
           finds Birds of prey before Birds. */
        const holds = (test) => r._words.filter(test).length / r._words.length;
        const [tier, share] = r._words.some((w) => w === t) ? [15, holds((w) => w.includes(t))]
          : r._words.some((w) => w.split(/[ -]/).includes(t)) ? [13, holds((w) => w.includes(t))]
            : [10, holds((w) => w.includes(t))];
        if (share) s = tier + share;
      }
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
      <button type="button" class="dialog__close" id="tt-find-close" aria-label="Close"><svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
    </div>
    <div class="dialog__body">
      <div class="wordlist-find__bar">
        <label class="glist__rows wordlist-find__lang"><span class="glist__row"><span class="glist__label">Language</span><select class="wordlist-find__select" id="tt-find-lang"></select></span></label>
        <label class="lib-search wordlist-find__search">
          <span class="visually-hidden">Search the word lists</span>
          <input type="search" id="tt-find-input" placeholder="A list, a theme or a word" autocomplete="off" autocapitalize="off" spellcheck="false">
        </label>
      </div>
      <p class="wordlist-find__note" id="tt-find-note" aria-live="polite"></p>
      <div class="wordlist-find__groups" id="tt-find-rows"></div>
    </div>`;
  document.body.appendChild(dialog);
  dialog.querySelector("#tt-find-close").addEventListener("click", () => dialog.close());
  return dialog;
}

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
/* One group: a heading and its rows, each a button that chooses a list. */
function group(title, rows, pick) {
  const g = el("section", "glist__group");
  if (title) g.append(el("h3", "glist__title", title));
  const box = el("ul", "glist__rows");
  for (const r of rows) {
    const li = el("li");
    const b = el("button", "glist__row wordlist-find__row");
    b.type = "button";
    b.dataset.id = r.id;
    b.append(el("span", "glist__label", r.name));
    if (r.count) b.append(el("span", "glist__value", `${r.count.toLocaleString("en-US")} words`));
    b.addEventListener("click", () => pick(r.id));
    li.append(b);
    box.append(li);
  }
  g.append(box);
  return g;
}

/* The name of one of your lists, whatever its language: a themed list's
   from its id, any other from the menu the sheet was opened from. */
function nameOf(id) {
  const themed = themedName(id);
  if (themed) return themed;
  for (const o of document.querySelectorAll("#tt-wordlist option, #set-language option")) if (o.value === id) return o.textContent.trim();
  return "";
}

/* Opens the sheet; `choose(id)` is called with the list picked. */
export async function openFind(choose) {
  const d = dialog || build();
  const input = d.querySelector("#tt-find-input");
  const sel = d.querySelector("#tt-find-lang");
  const out = d.querySelector("#tt-find-rows");
  const note = d.querySelector("#tt-find-note");
  const pick = (id) => { d.close(); choose(id); };
  input.value = "";
  out.textContent = "";
  note.textContent = "";
  d.showModal();
  const failed = () => { note.textContent = "The lists did not load. Check your connection, then open this again."; };
  let all;
  try { all = await loadLangs(); } catch { failed(); return; }
  if (!sel.options.length) for (const [code, name] of all) sel.add(new Option(name, code));
  sel.value = listLangNow(all.map(([code]) => code));

  const yours = yourLists(getActive()).map((x) => ({ id: x.id, name: nameOf(x.id) })).filter((x) => x.name);
  let turn = 0;
  const draw = async () => {
    const mine = ++turn;
    let rows;
    try { rows = await loadIndex(sel.value); } catch { if (mine === turn) { out.textContent = ""; failed(); } return; }
    if (mine !== turn) return;
    out.textContent = "";
    const q = input.value.trim();
    const lang = sel.selectedOptions[0].textContent;
    if (q) {
      const found = search(rows, q);
      note.textContent = found.length ? `${found.length === 40 ? "The first 40" : found.length} ${found.length === 1 ? "list" : "lists"}` : `No list under ${lang} holds that. Try a shorter word, or another language.`;
      if (found.length) out.append(group("", found, pick));
      return;
    }
    note.textContent = "";
    if (yours.length) out.append(group("Your lists", yours, pick));
    const order = [...new Set(rows.map((r) => r.group))];
    const last = FAMILIES.map(([, name]) => name);
    order.sort((a, b) => last.indexOf(a) - last.indexOf(b));
    for (const g of order) out.append(group(g === "Other languages" ? "By how common the words are" : g, rows.filter((r) => r.group === g), pick));
  };
  let timer = 0;
  input.oninput = () => { clearTimeout(timer); timer = setTimeout(draw, 60); };
  input.onkeydown = async (e) => {
    if (e.key !== "Enter" || !input.value.trim()) return;
    e.preventDefault();
    clearTimeout(timer);
    await draw();
    const first = out.querySelector("button");
    if (first) first.click();
  };
  sel.onchange = () => { keepListLang(sel.value); draw(); };
  await draw();
}
