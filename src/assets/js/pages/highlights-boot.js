/* /highlights/ (src/highlights.njk): every highlight and note in the open
   profile, grouped by kind of text and then by text, with a search over
   the quotes, the notes and the titles, filters by kind and style, two
   orders, Delete with Undo, and export of everything as Markdown or
   plain text. Highlights that could not be found in the current text
   (highlights/anchor.js, step 5) are listed in a group of their own,
   each with Find it again. */

import { getActiveId } from "../profiles.js";
import * as store from "../highlights/store.js";
import { renderNote, noteText } from "../highlights/markdown.js";
import { sourceOf, readerHref, registerBookGroup } from "../highlights/sources.js";
import { quoteOf, exportEverything } from "../highlights/export.js";
import { STYLE_LABELS } from "../highlights/controller.js";
import { icon } from "../util/icons.js";
import { toast } from "../util/dom.js";

const $ = (id) => document.getElementById(id);
const list = $("hl-list");
const status = $("hl-status");
const search = $("hl-search");
const kindSel = $("hl-kind");
const styleSel = $("hl-style");
const orderSel = $("hl-order");
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
const day = (iso) => { const d = new Date(iso); return Number.isNaN(+d) ? "" : d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }); };
const fold = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

let recs = [];

async function load() {
  try {
    recs = await store.listFor(getActiveId());
  } catch {
    status.textContent = "Your highlights could not be read from this browser. Reload the page to try again.";
    return;
  }
  /* A speech is a book to the reader; it is listed under Speeches. */
  if (recs.some((r) => /^book:/.test(r.text))) {
    try {
      const res = await fetch("/data/speeches.json");
      if (res.ok) registerBookGroup((await res.json()).map((x) => x.slug), "Speeches", 1.5);
    } catch {}
  }
  /* The kinds there are, for the filter. */
  const kinds = new Map();
  for (const r of recs) { const s = sourceOf(r.text); kinds.set(s.group, s.order); }
  const keep = kindSel.value;
  kindSel.innerHTML = `<option value="">Every kind of text</option>` + [...kinds].sort((a, b) => a[1] - b[1]).map(([g]) => `<option value="${esc(g)}">${esc(g)}</option>`).join("");
  if ([...kindSel.options].some((o) => o.value === keep)) kindSel.value = keep;
  $("hl-tools").hidden = !recs.length;
  $("hl-export").hidden = !recs.length;
  paint();
}

function matches(r, words) {
  if (kindSel.value && sourceOf(r.text).group !== kindSel.value) return false;
  const isNote = r.id.startsWith("n:");
  if (styleSel.value === "note") { if (!r.note) return false; }
  else if (styleSel.value && (isNote || String(r.style) !== styleSel.value)) return false;
  if (!words.length) return true;
  const hay = fold([r.exact, noteText(r.note), r.title, r.by, r.where].join(" "));
  return words.every((w) => hay.includes(w));
}

function itemHtml(r, { lost = false } = {}) {
  const href = readerHref(r.text, r.ch || 0, r.id);
  const quote = esc(quoteOf(r));
  const sw = `<span class="hl-swatch hl-swatch--${r.style || 1}" aria-hidden="true"></span><span class="visually-hidden">${esc(STYLE_LABELS[r.style || 1])}: </span>`;
  const where = [r.where, day(r.made || r.at)].filter(Boolean).join(" · ");
  const head = href && !lost
    ? `<a class="hl-item__quote" href="${esc(href)}">${sw}<span>${quote}</span></a>`
    : `<p class="hl-item__quote">${sw}<span>${quote}</span></p>`;
  return `<li class="hl-item" data-id="${esc(r.id)}">${where ? `<span class="hl-item__where">${esc(where)}</span>` : ""}${head}`
    + (r.note ? `<div class="hl-item__note note-md">${renderNote(r.note)}</div>` : "")
    + `<div class="hl-item__actions">`
    + (lost && href ? `<a class="btn btn--small" href="${esc(href)}">Find it again</a>` : "")
    + `<button type="button" class="btn btn--small btn--ghost" data-del aria-label="Delete this highlight">${icon("trash-2")}<span>Delete</span></button></div></li>`;
}

function paint() {
  if (!recs.length) {
    status.textContent = "";
    /* One sentence and one button (plans/quiet.md, section 7, stream G). */
    /* The empty state (apple.empty's part): one line, one action. */
    list.innerHTML = `<div class="ap-empty ap-empty--in hl-page__empty"><p class="ap-empty__line">Select words of a text in the reader, and your highlights and notes will be listed here.</p><a class="btn btn--primary btn--big" href="/library/">Open the library</a></div>`;
    return;
  }
  const words = fold(search.value).split(/\s+/).filter(Boolean);
  const shown = recs.filter((r) => matches(r, words));
  const hs = shown.filter((r) => !r.id.startsWith("n:"));
  const texts = new Set(shown.map((r) => r.text));
  status.textContent = shown.length
    ? `${plural(hs.length, "highlight")}${shown.length > hs.length ? ` and ${plural(shown.length - hs.length, "note")} on a whole text` : ""}, in ${plural(texts.size, "text")}.`
    : "Nothing matches. Try other words, or clear the search.";
  const newest = orderSel.value !== "read";
  /* Group by kind, then by text. */
  const groups = new Map();
  const lost = [];
  for (const r of shown) {
    if (r.lost) { lost.push(r); continue; }
    const src = sourceOf(r.text);
    if (!groups.has(src.group)) groups.set(src.group, { order: src.order, texts: new Map() });
    const g = groups.get(src.group);
    if (!g.texts.has(r.text)) g.texts.set(r.text, { note: null, list: [], title: "", by: "", latest: "" });
    const t = g.texts.get(r.text);
    if (r.id.startsWith("n:")) t.note = r; else t.list.push(r);
    t.title = t.title || r.title || "";
    t.by = t.by || r.by || "";
    if (r.at > t.latest) t.latest = r.at;
  }
  let html = "";
  for (const [name, g] of [...groups].sort((a, b) => a[1].order - b[1].order)) {
    html += `<section class="hl-page__group" aria-labelledby="hl-g-${esc(slugOf(name))}"><h2 id="hl-g-${esc(slugOf(name))}">${esc(name)}</h2>`;
    const ts = [...g.texts].sort((a, b) => (newest ? b[1].latest.localeCompare(a[1].latest) : (a[1].title || a[0]).localeCompare(b[1].title || b[0])));
    for (const [key, t] of ts) {
      const href = readerHref(key, 0);
      const title = esc(t.title || key);
      t.list.sort((a, b) => (newest ? (b.made || b.at).localeCompare(a.made || a.at) : a.ch - b.ch || a.start - b.start));
      html += `<article class="hl-page__text"><h3>${href ? `<a href="${esc(href)}">${title}</a>` : title}</h3>${t.by ? `<p class="hl-page__by">${esc(t.by)}</p>` : ""}`;
      if (t.note) html += `<div class="hl-item"><p class="hl-item__where">A note on this text</p><div class="note-md">${renderNote(t.note.note)}</div><div class="hl-item__actions" data-id="${esc(t.note.id)}"><button type="button" class="btn btn--small btn--ghost" data-del aria-label="Delete the note on this text">${icon("trash-2")}<span>Delete</span></button></div></div>`;
      if (t.list.length) html += `<ol class="hl-panel__list">${t.list.map((r) => itemHtml(r)).join("")}</ol>`;
      html += `</article>`;
    }
    html += `</section>`;
  }
  if (lost.length) {
    html += `<section class="hl-page__group" aria-labelledby="hl-g-lost"><h2 id="hl-g-lost">Not found in the current text</h2><p class="hl-page__by">These texts changed since the highlights were made. Each is kept with its words and its note. Find it again opens the text: select the passage there, then choose Attach here.</p>`
      + `<ol class="hl-panel__list">${lost.map((r) => itemHtml({ ...r, where: [r.title, r.where].filter(Boolean).join(", ") }, { lost: true })).join("")}</ol></section>`;
  }
  list.innerHTML = html;
}
const slugOf = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-");

let timer = 0;
search.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(paint, 120); });
for (const el of [kindSel, styleSel, orderSel]) el.addEventListener("change", paint);

list.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-del]");
  if (!b) return;
  const holder = b.closest("[data-id]");
  const id = holder && holder.dataset.id;
  const r = recs.find((x) => x.id === id);
  if (!r) return;
  const next = b.closest(".hl-item") && (b.closest(".hl-item").nextElementSibling || b.closest(".hl-item").previousElementSibling);
  let was = null;
  try { was = await store.remove(getActiveId(), r); } catch { toast("The highlight could not be deleted. Reload the page and try again.", "bad"); return; }
  recs = recs.filter((x) => x.id !== id);
  paint();
  const focusTo = next && next.dataset && list.querySelector(`[data-id="${CSS.escape(next.dataset.id)}"] [data-del]`);
  (focusTo || search).focus({ preventScroll: true });
  const back = was || r;
  toast(r.id.startsWith("n:") ? "Note deleted." : "Highlight deleted.", null, { action: { label: "Undo", run: async () => { try { await store.restore(getActiveId(), back); await load(); } catch {} } } });
});

$("hl-export").addEventListener("click", (e) => {
  const b = e.target.closest("[data-export]");
  if (b) exportEverything(recs, b.dataset.export);
});

/* A highlight made in another tab, or brought by a sync. */
addEventListener("gt:highlights-folded", () => void load());
addEventListener("focus", () => void load());

void load();
