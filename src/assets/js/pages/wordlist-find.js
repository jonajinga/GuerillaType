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
   rows the shared grouped list (glist), so it adds no new look.

   Several lists at once (release 616; the owner, December 22, 2026). A
   press on a list's name chooses that list alone and closes the sheet,
   as ever. The checkbox before the name is the second way: it adds the
   list to a mix of up to ten, of any kind or language
   (engine/list-mix.js), and the bar at the foot, which comes with the
   first check, says how many are chosen, names them, and types them,
   saves them under a name or clears them. The mixes you saved
   (word-mixes.js) are the sheet's first group. */
import { FAMILIES } from "../engine/themed-lists.js";
import { MIX_MAX, isMix, mixId, mixLists } from "../engine/list-mix.js";
import { mixesOf, saveMix, deleteMix, oneListName, MIX_NAME_MAX } from "../word-mixes.js";
import { scriptForWordlist, SCRIPT_NAMES } from "../engine/typing-fonts.js";
import { sharedTestAddress } from "../engine/shared-test.js";
import { iconNode } from "../util/icons.js";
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

const CROSS = `<svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
function build() {
  dialog = document.createElement("dialog");
  dialog.className = "dialog wordlist-find";
  dialog.id = "tt-find-dialog";
  dialog.setAttribute("aria-labelledby", "tt-find-title");
  dialog.innerHTML = `
    <div class="dialog__head">
      <div class="wordlist-find__title"><h2 class="dialog__title" id="tt-find-title">Find a list</h2><button type="button" class="info-btn wordlist-find__info" id="tt-find-info" aria-label="How to choose" aria-expanded="false" aria-controls="tt-find-how"></button></div>
      <button type="button" class="dialog__close" id="tt-find-close" aria-label="Close">${CROSS}</button>
    </div>
    <div class="dialog__body">
      <div class="wordlist-find__bar">
        <label class="glist__rows wordlist-find__lang"><span class="glist__row"><span class="glist__label">Language</span><select class="wordlist-find__select" id="tt-find-lang"></select></span></label>
        <label class="lib-search wordlist-find__search">
          <span class="visually-hidden">Search the word lists</span>
          <input type="search" id="tt-find-input" placeholder="A list, a theme or a word" autocomplete="off" autocapitalize="off" spellcheck="false">
        </label>
      </div>
      <p class="wordlist-find__note" id="tt-find-how" hidden>Press a list to type it, or check up to ${MIX_MAX} to type them together. Each gives the same share of the words.</p>
      <p class="wordlist-find__note" id="tt-find-note" aria-live="polite"></p>
      <div class="wordlist-find__groups" id="tt-find-rows"></div>
    </div>
    <section class="wordlist-mix" id="tt-mix" aria-label="The lists you checked" hidden>
      <p class="wordlist-mix__say visually-hidden" id="tt-mix-say" role="status"></p>
      <button type="button" class="wordlist-mix__count" id="tt-mix-count" aria-expanded="false" aria-controls="tt-mix-list"><span></span></button>
      <ul class="wordlist-mix__list" id="tt-mix-list" hidden></ul>
      <p class="wordlist-mix__line" id="tt-mix-keys" hidden></p>
      <form class="wordlist-mix__name" id="tt-mix-form" hidden>
        <label class="wordlist-mix__field"><span>Name</span><input type="text" id="tt-mix-name" maxlength="${MIX_NAME_MAX}" autocomplete="off" spellcheck="false"></label>
        <button type="submit" class="btn">Save</button>
      </form>
      <p class="wordlist-mix__line" id="tt-mix-note" role="status" hidden></p>
      <div class="wordlist-mix__acts"><div class="wordlist-mix__less">
        <button type="button" class="btn btn--quiet" id="tt-mix-clear">Clear</button>
        <button type="button" class="btn btn--quiet" id="tt-mix-delete" hidden>Delete</button>
        <button type="button" class="btn btn--quiet" id="tt-mix-copy" hidden>Copy link</button>
        <button type="button" class="btn btn--quiet" id="tt-mix-save">Save as a mix</button>
      </div>
        <button type="button" class="btn btn--primary" id="tt-mix-type"></button>
      </div>
    </section>`;
  document.body.appendChild(dialog);
  dialog.querySelector("#tt-find-close").addEventListener("click", () => dialog.close());
  const info = dialog.querySelector("#tt-find-info"), how = dialog.querySelector("#tt-find-how");
  info.append(iconNode("info"));
  info.addEventListener("click", () => { how.hidden = !how.hidden; info.setAttribute("aria-expanded", String(!how.hidden)); });
  dialog.querySelector("#tt-mix-count").append(iconNode("chevron-down"));
  return dialog;
}

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const plural = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`;

/* The scripts some lists are typed in, by name: "Latin", "Arabic". */
const scriptsOf = (ids) => [...new Set(ids.map((id) => { const s = scriptForWordlist(id); return s && s !== "vietnamese" ? SCRIPT_NAMES[s] : "Latin"; }))];

/* Opens the sheet; `choose(id)` is called with the list picked, or the
   mix. `now` is the list in use: a mix opens with its lists checked. */
export async function openFind(choose, now = "") {
  const d = dialog || build();
  const $ = (id) => d.querySelector(`#${id}`);
  const input = $("tt-find-input"), sel = $("tt-find-lang"), out = $("tt-find-rows"), note = $("tt-find-note");
  const bar = $("tt-mix"), count = $("tt-mix-count"), list = $("tt-mix-list"), form = $("tt-mix-form"), name = $("tt-mix-name"), said = $("tt-mix-note");
  const pick = (id) => { d.close(); choose(id); };
  let chosen = isMix(now) ? mixLists(now) : [];
  /* The saved mix being changed, by its id, or "". */
  let editing = "";
  input.value = "";
  out.textContent = "";
  note.textContent = "";

  /* A button says what it did for a moment, in the room it has; a screen
     reader hears the whole of it. */
  const flash = (b, word, whole) => {
    clearTimeout(Number(b.dataset.back) || 0);
    if (!b.dataset.was) b.dataset.was = b.textContent;
    b.style.minWidth = `${b.offsetWidth}px`;
    b.textContent = word;
    $("tt-mix-say").textContent = whole;
    b.dataset.back = setTimeout(() => { b.textContent = b.dataset.was; }, 1800);
  };

  /* ── The bar at the foot ── */
  const say = (text) => { said.textContent = text; said.hidden = !text; };
  const naming = (on) => { form.hidden = !on; $("tt-mix-save").hidden = on; };
  const nameOf = (id) => oneListName(id);
  function paintBar() {
    const n = chosen.length;
    bar.hidden = !n;
    count.firstElementChild.textContent = `${plural(n, "list")} chosen${n === MIX_MAX ? ", the most a mix holds" : ""}`;
    list.textContent = "";
    for (const id of chosen) {
      const li = el("li");
      const b = el("button", "wordlist-mix__one");
      b.type = "button";
      b.append(el("span", "", nameOf(id)), iconNode("x"));
      b.setAttribute("aria-label", `Take out ${nameOf(id)}`);
      b.addEventListener("click", () => {
        const at = chosen.indexOf(id);
        toggle(id, false);
        const left = list.querySelectorAll("button");
        (left[Math.min(at, left.length - 1)] || input).focus();
      });
      li.append(b);
      list.append(li);
    }
    const scripts = scriptsOf(chosen);
    const keys = $("tt-mix-keys");
    keys.hidden = scripts.length < 2;
    keys.textContent = scripts.length < 2 ? "" : `These lists are typed in ${scripts.length === 2 ? scripts.join(" and ") : `${scripts.slice(0, -1).join(", ")}, and ${scripts[scripts.length - 1]}`} letters. You will change keyboards as you type.`;
    $("tt-mix-type").textContent = n < 2 ? "Type this list" : `Type these ${n} lists`;
    $("tt-mix-delete").hidden = $("tt-mix-copy").hidden = !editing;
    if (n < 2) naming(false);
    $("tt-mix-save").hidden = n < 2 || !form.hidden;
    const full = n >= MIX_MAX;
    for (const box of out.querySelectorAll("input[data-mix]")) {
      box.checked = chosen.includes(box.dataset.mix);
      box.disabled = full && !box.checked;
    }
  }
  function toggle(id, on) {
    if (on && !chosen.includes(id) && chosen.length < MIX_MAX) chosen.push(id);
    if (!on) chosen = chosen.filter((x) => x !== id);
    say("");
    paintBar();
    $("tt-mix-say").textContent = chosen.length ? count.textContent : "No list chosen";
  }
  function setChosen(ids, mix = null) {
    chosen = ids.slice(0, MIX_MAX);
    editing = mix ? mix.id : "";
    name.value = mix ? mix.name : "";
    say("");
    naming(!!mix);
    paintBar();
  }
  count.onclick = () => { const open = list.hidden; list.hidden = !open; count.setAttribute("aria-expanded", String(open)); };
  $("tt-mix-clear").onclick = () => { setChosen([]); input.focus(); };
  $("tt-mix-type").onclick = () => pick(mixId(chosen));
  $("tt-mix-save").onclick = () => { naming(true); say(""); name.focus(); };
  form.onsubmit = (e) => {
    e.preventDefault();
    const r = saveMix(name.value, chosen, editing);
    if (r.error) { say(r.error); name.focus(); return; }
    editing = r.mix.id;
    name.value = r.mix.name;
    paintBar();
    say("");
    flash(form.querySelector("button"), "Saved", `${r.mix.name} is saved, at the top of Find a list.`);
    draw();
  };
  $("tt-mix-delete").onclick = () => {
    const was = name.value;
    deleteMix(editing);
    setChosen([]);
    note.textContent = `${was} is deleted.`;
    draw(true);
    input.focus();
  };
  $("tt-mix-copy").onclick = async () => {
    const link = sharedTestAddress(`/practice/?mode=time&duration=30&lang=${mixId(chosen)}`);
    if (!link.ok) { say("One of these lists is your own, so the mix cannot be shared."); return; }
    const url = location.origin + link.address;
    try { await navigator.clipboard.writeText(url); flash($("tt-mix-copy"), "Copied", "Link copied. It holds the lists, and not the name."); }
    catch { say(`This browser would not copy the link. Here it is: ${url}`); }
  };

  /* ── The lists ── */
  /* One group: a heading and its rows. A list has a checkbox, which adds
     it to the mix, and its name, which chooses it alone. */
  function group(title, rows) {
    const g = el("section", "glist__group");
    if (title) g.append(el("h3", "glist__title", title));
    const box = el("ul", "glist__rows");
    for (const r of rows) {
      const li = el("li", "wordlist-find__item");
      const mark = el("label", "wordlist-find__mark");
      const c = el("input");
      c.type = "checkbox";
      c.dataset.mix = r.id;
      c.setAttribute("aria-label", `Add ${r.name} to a mix`);
      c.addEventListener("change", () => toggle(r.id, c.checked));
      mark.append(c);
      const b = el("button", "glist__row wordlist-find__row");
      b.type = "button";
      b.dataset.id = r.id;
      b.append(el("span", "glist__label", r.name));
      if (r.count) b.append(el("span", "glist__value", `${r.count.toLocaleString("en-US")} words`));
      b.addEventListener("click", () => pick(r.id));
      li.append(mark, b);
      box.append(li);
    }
    g.append(box);
    return g;
  }
  /* Your mixes: a press types one, and Change opens it in the bar. */
  function mixGroup(mixes) {
    const g = el("section", "glist__group");
    g.append(el("h3", "glist__title", "Your mixes"));
    const box = el("ul", "glist__rows");
    for (const m of mixes) {
      const li = el("li", "wordlist-find__item");
      const b = el("button", "glist__row wordlist-find__row");
      b.type = "button";
      b.dataset.id = m.id;
      const label = el("span", "glist__label", m.name);
      label.append(el("span", "glist__sub", mixLists(m.id).map(nameOf).join(", ")));
      b.append(label);
      b.addEventListener("click", () => pick(m.id));
      const change = el("button", "btn btn--quiet wordlist-find__change", "Change");
      change.type = "button";
      change.setAttribute("aria-label", `Change ${m.name}`);
      change.addEventListener("click", () => { setChosen(mixLists(m.id), m); name.focus(); });
      li.append(b, change);
      box.append(li);
    }
    g.append(box);
    return g;
  }

  list.hidden = true;
  count.setAttribute("aria-expanded", "false");
  setChosen(chosen, isMix(now) ? mixesOf(getActive()).find((m) => m.id === now) : null);
  d.showModal();
  const failed = () => { note.textContent = "The lists did not load. Check your connection, then open this again."; };
  let all;
  try { all = await loadLangs(); } catch { failed(); return; }
  if (!sel.options.length) for (const [code, label] of all) sel.add(new Option(label, code));
  sel.value = listLangNow(all.map(([code]) => code));

  const yours = yourLists(getActive()).filter((x) => !isMix(x.id)).map((x) => ({ id: x.id, name: nameOf(x.id) })).filter((x) => x.name !== x.id);
  let turn = 0;
  const draw = async (keepNote = false) => {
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
      if (found.length) out.append(group("", found));
      paintBar();
      return;
    }
    if (!keepNote) note.textContent = "";
    const mixes = mixesOf(getActive());
    if (mixes.length) out.append(mixGroup(mixes));
    if (yours.length) out.append(group("Your lists", yours));
    const order = [...new Set(rows.map((r) => r.group))];
    const last = FAMILIES.map(([, label]) => label);
    order.sort((a, b) => last.indexOf(a) - last.indexOf(b));
    for (const g of order) out.append(group(g === "Other languages" ? "By how common the words are" : g, rows.filter((r) => r.group === g)));
    paintBar();
  };
  let timer = 0;
  input.oninput = () => { clearTimeout(timer); timer = setTimeout(() => draw(), 60); };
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
