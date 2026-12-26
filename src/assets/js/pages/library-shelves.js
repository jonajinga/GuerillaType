/* The shelves of the front of /library/ (src/library.njk,
   partials/shelf.njk; plans/apple-sitewide.md, phase 5): what the
   browser adds to them. pages/library-front.js runs these.

     Continue reading   the books this browser's active profile has
                        started and not typed to the end, the latest
                        first, from its own bookProgress (the record the
                        list's "How far you are" filter reads), each with
                        how much is typed. The page's early script opened
                        the shelf's room when the profile has typed in a
                        book, and drew the cards kept from the last visit
                        (tt:library-reading); this sets right what has
                        changed since, or closes the shelf when none of
                        those is a book still to finish (a story, a
                        speech, a book typed to its end). Nothing is
                        sent.
     the arrows         on a computer with a mouse, Back and More move a
                        row by about its width, and each is off at its
                        end.
     the front          steps aside while a search, a filter or a sort
                        is on, so the list is under the search.

   What is kept has a mark of the person's record beside it (markOf), so
   that a visit with nothing typed or read since asks for no file.

   The covers of the books drawn here are /data/library-covers.json
   (src/_data/libraryShelves.js, files), asked for only when there is a
   book to draw. */

import { getActive } from "../profiles.js";
import { readIds } from "../engine/reading.js";
import { arrowsFor } from "../util/shelf-arrows.js";

export const SHOWN = 12;

const esc = (s) => String(s == null ? "" : s).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;" }[c]));
const stamp = (t) => (typeof t === "number" ? t : Date.parse(t && t.at) || 0);

/* The list, asked for once: the page's early script may have asked. A
   request that failed is asked again the next time. */
let asked = null;
export function bookList() {
  asked ||= window.__libraryList || fetch("/data/library-list.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
  asked.catch(() => { asked = null; window.__libraryList = null; });
  return asked;
}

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
    ? `<img src="${esc(cover)}" alt="" width="140" height="210" loading="${now ? "eager" : "lazy"}" fetchpriority="${now ? "high" : "low"}" decoding="async" onerror="this.remove()">`
    : `<span class="author-book__blank">${esc(title)}</span>`;
  return `<li class="shelf__item${cls ? ` ${cls}` : ""}" data-id="${esc(slug)}"><a class="author-book shelf__card" href="/library/${encodeURIComponent(slug)}/"><span class="author-book__cover" aria-hidden="true">${art}</span><span class="author-book__title shelf__name"><cite class="work">${esc(title)}</cite></span><span class="author-book__line shelf__line">${line}</span>${why ? `<span class="author-book__line shelf__line rec__why">${esc(why)}</span>` : ""}</a></li>`;
}

const KEPT = "tt:library-reading";
/* What the page draws on the next visit: the profile, each card's
   address, title, cover and length, the books recommended then, and the
   mark of the record both were worked out from. */
export function keep(profile, more) {
  try {
    if (!profile) { localStorage.removeItem(KEPT); return; }
    const was = kept(profile) || { id: profile.id, books: [] };
    localStorage.setItem(KEPT, JSON.stringify({ ...was, ...more }));
  } catch {}
}
export function kept(profile) {
  try {
    const k = JSON.parse(localStorage.getItem(KEPT) || "null");
    return k && profile && k.id === profile.id && Array.isArray(k.books) ? k : null;
  } catch { return null; }
}
/* A short mark of the books this profile has typed in and read, and of
   the build, whose covers have their own addresses. "" with none. */
export function markOf(profile) {
  const rows = Object.entries((profile && profile.bookProgress) || {}).map(([slug, bp]) => {
    const marks = Object.values((bp && bp.typed) || {});
    return marks.length ? `${slug} ${marks.length} ${marks.reduce((m, t) => Math.max(m, stamp(t)), 0)}` : "";
  }).filter(Boolean);
  const read = profile ? [...readIds(profile, "book")] : [];
  if (!rows.length && !read.length) return "";
  let h = 5381;
  for (const c of [window.__cssVersion || "", ...rows.sort(), "read", ...read.sort()].join("|")) h = (h * 33 + c.codePointAt(0)) >>> 0;
  return h.toString(36);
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

export async function fillReading(section, books) {
  let profile = null;
  try { profile = getActive(); } catch {}
  const list = inProgress(profile, books).slice(0, SHOWN);
  if (!list.length) { if (profile) keep(profile, { books: [] }); section.hidden = true; return; }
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
  if (known) keep(profile, { books: cards.map((c) => [c.slug, c.title, c.cover, c.total]) });
  section.hidden = false;
  arrowsFor(section);
}

/* ── the front ────────────────────────────────────────────────────── */
export function mountShelves(front) {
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
  return {
    /* A search, a filter or a sort: the list is the page. */
    busy(on) {
      front.hidden = !!on;
      front.parentNode.toggleAttribute("data-list", !!on);
    },
    /* A row filled again (Recommended for you): its arrows are read
       again. */
    refresh(section) { arrowsFor(section); },
  };
}
