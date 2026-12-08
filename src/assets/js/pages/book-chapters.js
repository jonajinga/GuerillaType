/* A book's head and the chapters under it (partials/book-reader.njk;
   plans/apple-sitewide.md, phase 1). The head's progress line: the
   share typed as a thin bar, and in words where typing stopped (the
   owner's report of 22 November 2026), or how much is typed when no
   place is kept. The chapters: a quiet list, a row each, eight at a
   time from the one before the chapter being read, which says Reading;
   Show all draws every one. The list is folded until there is a place. A row opens its chapter on the page below.
   Kept out of the page's inline script, which counts toward a book
   page's 200 KB (check-book-reader). */
import { readingForm } from "../util/typeset.js";

const esc = (s) => String(s).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;" }[c]));

/* chapters: [{ title }]; parts: a story's, a speech's or a play's parts,
   named by their own titles; pick(ch): open a chapter; warm(ch): start
   fetching it. Returns paint(here), here the chapter being read or null. */
/* The chapter list under the page (the select), filled here from the
   chapters the page already holds rather than written into the page a
   second time: Bierce's poems have 929, which made the page 243 KB
   against the book pages' 224 KB. The page writes the first option, so
   the list reads right before this runs; its width is the layout's,
   not its options', so nothing moves. Names as the head's list. */
export function chapterName(c, i, parts) {
  return parts && c.title ? readingForm(c.title) : `${i + 1}${c.title ? `. ${readingForm(c.title)}` : ""}`;
}
export function fillChapterSelect(sel, chapters, parts) {
  if (!sel || sel.options.length >= chapters.length) return;
  const at = sel.value;
  const frag = document.createDocumentFragment();
  for (let i = sel.options.length; i < chapters.length; i++) {
    const o = document.createElement("option");
    o.value = String(i);
    o.textContent = chapterName(chapters[i], i, parts);
    frag.appendChild(o);
  }
  sel.appendChild(frag);
  sel.value = at;
}

export function mountChapters({ list, all, chapters, parts, pick, warm }) {
  if (!list) return () => {};
  let showAll = false, key = "", here = null;
  const name = (c, i) => chapterName(c, i, parts);
  /* Drawn again only when the window or the mark changes, so a row with
     the focus keeps it. */
  function paint(h) {
    here = h;
    const n = chapters.length;
    let from = 0, to = n;
    if (!showAll && n > 8) { from = here == null ? 0 : Math.max(0, Math.min(here - 1, n - 8)); to = from + 8; }
    const k = `${from}:${to}:${here}`;
    if (k === key) return;
    key = k;
    let html = "";
    for (let i = from; i < to; i++) {
      const on = i === here;
      html += `<li><a href="#ch=${i}&amp;page=0" data-ch="${i}"${on ? ` aria-current="true"` : ""}>${esc(name(chapters[i], i))}${on ? `<span>Reading</span>` : ""}</a></li>`;
    }
    list.innerHTML = html;
  }
  list.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-ch]");
    if (!a) return;
    e.preventDefault();
    pick(Math.min(chapters.length - 1, parseInt(a.dataset.ch, 10) || 0));
  });
  list.addEventListener("pointerover", (e) => { const a = e.target.closest("a[data-ch]"); if (a) warm(parseInt(a.dataset.ch, 10)); });
  if (all) {
    all.addEventListener("click", () => {
      showAll = true;
      all.remove();
      paint(here);
      const first = list.querySelector("a");
      if (first) first.focus();
    });
  }
  return paint;
}

/* The head and the chapters together. unit: "chapter", "part" or
   "scene". Returns paint(done, place, here): done, the paragraphs typed;
   place, where Continue goes ({ ch, page, next }) or null; here, the
   chapter being read or null. */
export function mountHead({ chapters, unit, parts, pick, warm }) {
  const bar = document.getElementById("book-bar");
  const fill = document.getElementById("book-bar-fill");
  const line = document.getElementById("book-place");
  const total = chapters.reduce((n, c) => n + c.n, 0);
  const list = mountChapters({ list: document.getElementById("book-chapters-list"), all: document.getElementById("book-chapters-all"), chapters, parts, pick, warm });
  const fold = document.getElementById("book-chapters");
  let opened = false;
  return (done, place, here) => {
    /* The list is folded for a new visitor; once there is a place in the
       book it opens, once, and the person's own folding is left alone. */
    if (fold && !opened && (done || place)) { opened = true; fold.open = true; }
    /* The bar to the paragraph; in numbers, at least 1% once one is typed. */
    const exact = total > 0 ? Math.min(100, (done / total) * 100) : 0;
    const pct = done ? Math.max(1, Math.round(exact)) : 0;
    bar.setAttribute("aria-valuenow", String(pct));
    fill.style.width = `${exact}%`;
    const of = chapters.length > 1 ? ` of ${unit} ${(place ? place.ch : 0) + 1}` : "";
    line.textContent = place && !place.next ? `You stopped on page ${place.page + 1}${of}.`
      : place ? `You stopped at the end of ${unit} ${place.ch}.`
      : pct >= 100 ? "Typed to the end."
      : pct > 0 ? `${pct}% typed.` : "";
    list(here);
  };
}
