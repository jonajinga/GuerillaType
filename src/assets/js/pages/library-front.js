/* The front of /library/ (src/library.njk): the search and Filters over
   every book, in place, and the shelves of covers.

   What is fetched, and when. A first visit asks for none of the data
   files. /data/library-list.json, every book in one file, and
   pages/library-list.js, which draws it, are asked for

     at a touch   a press on the search or on Filters, or either taking
                  the focus from the keyboard; the letters typed and the
                  choices made while they are on their way count;
     at once      when the address or this browser holds a search, a
                  filter or a sort (/library/?genre=mystery), or in a
                  child's place, whose page is the list;
     after load   for a person who has typed or read in a book since
                  their last visit here, to set Continue reading and
                  Recommended for you right. With nothing new, both are
                  drawn from what this browser kept. */

import { getActive } from "../profiles.js";
import { arrowsFor } from "../util/shelf-arrows.js";
import { bookList, mountShelves, fillReading, kept, keep, markOf } from "./library-shelves.js";

/* An old link to a book withdrawn from the library lands here with
   ?gone=1 (src/_redirects, engine/gone-books.js), and the page says so. */
if (new URLSearchParams(location.search).has("gone")) { const line = document.getElementById("library-gone"); if (line) line.hidden = false; }

const root = document.querySelector('[data-lc="library"]');
const results = document.querySelector("[data-lc-results]");
const frontEl = document.getElementById("library-front");
if (root && results && frontEl) start();

function start() {
  const front = mountShelves(frontEl);
  const count = root.querySelector("[data-lc-count]");
  const rec = document.getElementById("library-rec");
  const search = root.querySelector("[data-lc-q]");
  const opener = root.querySelector("[data-lc-open]");
  const sheet = root.querySelector("[data-lc-sheet]");
  const kid = window.__childBooks;
  const profile = (() => { try { return getActive(); } catch { return null; } })();
  /* The page's early script saw a search in the address or kept here. */
  const holds = frontEl.hidden;

  /* ── the list, asked for ─────────────────────────────────────────── */
  const whole = count.textContent;
  let asked = null;
  /* The few things the controls do before their own script has come
     (util/list-controls.js), which takes them over. */
  const early = new AbortController();
  const until = { signal: early.signal };
  function ask() {
    if (asked) return asked;
    frontEl.parentNode.removeAttribute("data-list-failed");
    asked = Promise.all([bookList(), import("./library-list.js")]).then(async ([data, m]) => {
      count.textContent = kid ? `${kid.count} books` : whole;
      await m.mountLibraryList({ root, results, data, front, onReady: () => early.abort() });
    }).catch((e) => {
      console.warn("[library] list", e);
      asked = null;
      results.removeAttribute("data-lc-wait");
      /* The front comes back with the reason above it, and the next
         touch asks again. */
      front.busy(false);
      frontEl.parentNode.setAttribute("data-list-failed", "");
      count.textContent = "The list of books did not load, so search and the filters are off. Check your connection, then try again.";
    });
    return asked;
  }

  if (kid) root.dataset.childBooks = "";
  for (const el of [search, opener]) {
    el.addEventListener("pointerdown", ask, until);
    el.addEventListener("focus", ask, until);
  }
  search.addEventListener("input", () => {
    ask();
    results.toggleAttribute("data-lc-wait", !!search.value.trim());
    front.busy(!!search.value.trim());
  }, until);
  opener.addEventListener("click", () => {
    ask();
    if (sheet.open) return;
    sheet.showModal();
    const title = sheet.querySelector(".sheet__title");
    if (title) title.focus();
  }, until);
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet || e.target.closest("[data-lc-close]")) { sheet.close(); opener.focus(); }
  }, until);
  root.dataset.lcAsks = "";
  if (holds || kid || search.value) ask();

  /* ── the shelves ─────────────────────────────────────────────────── */
  const reading = document.getElementById("library-reading");
  const mark = markOf(profile);
  if (kid && rec && !Object.keys((profile && profile.bookProgress) || {}).length) rec.hidden = true;
  if (!mark) { if (reading) reading.hidden = true; keep(null); return; }
  const was = kept(profile);
  if (was && was.mark === mark) {
    /* The early script has drawn the books begun. */
    if (reading) { reading.hidden = !was.books.length; arrowsFor(reading); }
    if (rec && was.rec && was.rec.length) import("./library-rec.js").then((m) => { m.drawRecommended(rec, was.rec); arrowsFor(rec); });
    return;
  }
  Promise.all([bookList(), import("./library-rec.js")]).then(async ([data, m]) => {
    if (reading) await fillReading(reading, data.books || []);
    const cards = rec ? await m.mountRecommended(rec, data) : null;
    if (rec) arrowsFor(rec);
    keep(profile, { mark, rec: cards || [] });
  }).catch((e) => {
    console.warn("[library] shelves", e);
    if (reading && !reading.querySelector(".shelf__item")) reading.hidden = true;
  });
}
