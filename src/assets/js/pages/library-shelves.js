/* The front of /library/ (src/library.njk, partials/shelf.njk;
   plans/apple-sitewide.md, phase 5): what the browser adds to the
   shelves the build wrote.

     Continue reading   the books this browser's active profile has
                        started and not typed to the end, the latest
                        first, from its own bookProgress (the record the
                        list's "How far you are" filter reads), each with
                        how much is typed. The page's early script opened
                        the shelf's room when the profile has typed in a
                        book; this fills it, or closes it when none of
                        those is a book still to finish (a story, a
                        speech, a book typed to its end). Nothing is
                        sent. The cards are kept in this browser
                        (tt:library-reading), so the next visit draws
                        them with the page and asks for their covers at
                        once, not after the lists of books and covers.
     the arrows         on a computer with a mouse, Back and More beside
                        See all move a row by about its width, and each
                        is off at its end.
     the front          steps aside while a search, a filter or a sort
                        is on, so the list is under the search.

   The covers of the books it draws are /data/library-covers.json
   (src/_data/libraryShelves.js, files), asked for only when there is a
   book to draw. */

import { getActive } from "../profiles.js";
import { arrowsFor } from "../util/shelf-arrows.js";

export const SHOWN = 12;

const esc = (s) => String(s == null ? "" : s).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;" }[c]));
const stamp = (t) => (typeof t === "number" ? t : Date.parse(t && t.at) || 0);

let coversAsked = null;
/* slug -> the cover's address, or "" for a book without one. */
export function coverFiles() {
  if (!coversAsked) {
    coversAsked = (window.__libraryCovers || fetch(`/data/library-covers.json?v=${encodeURIComponent(window.__cssVersion || "")}`)
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }))
      .then((d) => (slug) => (d && d.books && d.books[slug] ? `${d.dir}${d.books[slug]}${d.ext}` : ""))
      .catch((e) => { console.warn("[library] covers", e); return () => ""; });
  }
  return coversAsked;
}

/* One card, as partials/shelf.njk writes it. A book's title is in
   italics. */
export function cardHtml({ slug, title, cover, line, why, cls, now }) {
  const art = cover
    ? `<img src="${esc(cover)}" alt="" width="140" height="210" loading="${now ? "eager" : "lazy"}" fetchpriority="high" decoding="async" onerror="this.remove()">`
    : `<span class="author-book__blank">${esc(title)}</span>`;
  return `<li class="shelf__item${cls ? ` ${cls}` : ""}" data-id="${esc(slug)}"><a class="author-book shelf__card" href="/library/${encodeURIComponent(slug)}/"><span class="author-book__cover" aria-hidden="true">${art}</span><span class="author-book__title shelf__name"><cite class="work">${esc(title)}</cite></span><span class="author-book__line shelf__line">${line}</span>${why ? `<span class="author-book__line shelf__line rec__why">${esc(why)}</span>` : ""}</a></li>`;
}

const KEPT = "tt:library-reading";
/* What the page's early script draws on the next visit: the profile, and
   each card's address, title, cover and length. */
function keep(profile, cards) {
  try {
    if (cards.length) localStorage.setItem(KEPT, JSON.stringify({ id: profile.id, books: cards.map((c) => [c.slug, c.title, c.cover, c.total]) }));
    else localStorage.removeItem(KEPT);
  } catch {}
}

/* The books started and not finished, the latest first: [{ i, done,
   total, at }], i the book's place in the library's list. */
export function inProgress(profile, books) {
  const at = new Map(books.map((b, i) => [b[0], i]));
  const out = [];
  for (const [slug, bp] of Object.entries((profile && profile.bookProgress) || {})) {
    if (!at.has(slug) || !bp || !bp.typed) continue;
    const marks = Object.values(bp.typed);
    const i = at.get(slug);
    const total = Number(books[i][6]) || 0;
    if (!marks.length || (total && marks.length >= total)) continue;
    out.push({ i, done: marks.length, total, at: marks.reduce((m, t) => Math.max(m, stamp(t)), 0) });
  }
  return out.sort((a, b) => b.at - a.at || a.i - b.i);
}

async function fillReading(section, books) {
  let profile = null;
  try { profile = getActive(); } catch {}
  const list = inProgress(profile, books).slice(0, SHOWN);
  if (!list.length) { keep(profile, []); section.hidden = true; return; }
  const coverOf = await coverFiles();
  const row = section.querySelector("[data-shelf-row]");
  const cards = list.map(({ i, done, total }, n) => {
    const [slug, title] = books[i];
    const pct = total ? Math.max(1, Math.min(99, Math.floor((done / total) * 100))) : 0;
    return { slug, title, cover: coverOf(slug), total, line: pct ? `${pct}% typed` : "Started", now: n < 4 };
  });
  /* The early script's cards stay when they are right, so no cover is
     drawn twice. A list of covers that did not come changes nothing. */
  const drawn = [...row.children];
  const src = (li) => { const img = li.querySelector("img"); return img ? img.getAttribute("src") : ""; };
  const known = cards.some((c) => c.cover);
  const same = drawn.length === cards.length && cards.every((c, n) => drawn[n].dataset.id === c.slug
    && drawn[n].querySelector(".shelf__name").textContent === c.title && drawn[n].querySelector(".shelf__line").textContent === c.line
    && (!known || src(drawn[n]) === c.cover));
  if (!same) row.innerHTML = cards.map(cardHtml).join("");
  if (known) keep(profile, cards);
  section.hidden = false;
  arrowsFor(section);
}

/* ── the front ────────────────────────────────────────────────────── */
export function mountShelves(front, data) {
  if (!front) return { busy() {}, refresh() {} };
  for (const s of front.querySelectorAll(".shelf")) if (!s.hidden) arrowsFor(s);
  /* A card the keyboard reaches is brought wholly into view, with room
     for its ring: the browser leaves one that shows in part where it is. */
  front.addEventListener("focusin", (e) => {
    const li = e.target.closest && e.target.closest(".shelf__item");
    const row = li && li.parentElement;
    if (!row) return;
    const r = li.getBoundingClientRect(), b = row.getBoundingClientRect(), pad = 12;
    if (r.left < b.left + pad) row.scrollBy({ left: r.left - b.left - pad });
    else if (r.right > b.right - pad) row.scrollBy({ left: r.right - b.right + pad });
  });
  const reading = document.getElementById("library-reading");
  if (reading) {
    if (data && Array.isArray(data.books)) fillReading(reading, data.books).catch((e) => { console.warn("[library] continue reading", e); reading.hidden = true; });
    else reading.hidden = true;
  }
  return {
    /* A search, a filter or a sort: the list is the page. */
    busy(on) {
      if (front.hidden === !!on) return;
      front.hidden = !!on;
    },
    /* A row filled again (Recommended for you): its arrows are read
       again. */
    refresh(section) { arrowsFor(section); },
  };
}
