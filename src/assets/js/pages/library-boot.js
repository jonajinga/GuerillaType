/* The list of books on /library/ (src/library.njk), with the list
   controls every list page shares (util/list-controls.js; the owner's
   request of 8 November 2026): a search, the genre, the era, the
   author, the length and how far you are, and a sort.

   The page's HTML holds its own hundred books, which is the list
   without JavaScript (a hundred to a page, with a pager). This draws
   every other book from /data/library-list.json (src/_data/coverSheets.js,
   libraryList), in the same order and with the same words, hidden until
   the controls show them, and runs the controls over all of them:
   /library/ then shows the whole library 200 at a time, with Show more.
   A page past the first shows its own hundred and the pager until a
   search, a filter or a sort is chosen.

   A drawn row's cover is a cell of a library page's sheet, asked for
   only as the row comes near the screen: a search that finds a book on
   each of ten pages does not fetch ten sheets before they are seen. */

import { getActive } from "../profiles.js";
import { readIds } from "../engine/reading.js";
import { icon } from "../util/icons.js";
import { mountListControls } from "../util/list-controls.js";
import { typeRowHtml } from "../util/time-text.js";
import { fillTimes } from "../util/time-fill.js";
import { mountShelves } from "./library-shelves.js";

/* An old link to a book withdrawn from the library lands here with
   ?gone=1 (src/_redirects, engine/gone-books.js), and the page says so. */
if (new URLSearchParams(location.search).has("gone")) { const line = document.getElementById("library-gone"); if (line) line.hidden = false; }

const root = document.querySelector('[data-lc="library"]');
const results = document.querySelector("[data-lc-results]");
const list = document.getElementById("library-list");
if (root && results && list) start();

function start() {
  const FROM = Number(list.dataset.from) || 0;
  const pager = document.getElementById("library-pager");
  const countEl = root.querySelector("[data-lc-count]");
  /* A child's place (src/child-place-js.njk): the page as it was built
     holds every book's row, and the list that comes the child's alone. */
  const kid = window.__childBooks;
  if (kid) {
    for (const el of [...list.querySelectorAll(".lc-row")]) if (!kid.has(el.dataset.id)) el.remove();
    countEl.textContent = `${kid.count} books`;
    root.dataset.childBooks = "";
    if (pager) pager.hidden = true;
    /* The short books to start with are for grown people; the row comes
       back as Recommended for you once a book is begun. */
    const rec = document.getElementById("library-rec");
    if (rec && !Object.keys((getActive() || {}).bookProgress || {}).length) rec.hidden = true;
  }
  const pageCount = countEl.textContent;
  const search = root.querySelector("[data-lc-q]");
  const own = new Map([...list.querySelectorAll(".lc-row")].map((el) => [el.dataset.id, el]));
  const got = window.__libraryList || fetch("/data/library-list.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
  /* The front of the first page: its shelves, and Continue reading
     once the list says which books there are (pages/library-shelves.js). */
  const frontEl = document.getElementById("library-front");
  got.then(mount).catch((e) => {
    console.warn("[library] list", e);
    if (frontEl) { mountShelves(frontEl, null).busy(false); }
    /* The page's own hundred and its pager stay; the controls, which
       need every book, go. */
    results.removeAttribute("data-lc-wait");
    const bar = root.querySelector(".lc-bar");
    if (bar) bar.style.display = "none";
    countEl.textContent = `${pageCount}. The rest of the list did not load, so search and the filters are off. Check your connection, then reload the page.`;
  });

  async function mount(data) {
    const front = mountShelves(frontEl, data);
    await pause();
    const sortSel = root.querySelector("[data-lc-sort]");
    const filterSels = [...root.querySelectorAll("[data-lc-filter]")];
    const GENRE = data.genres || {};
    const [cw, ch] = data.shown || [32, 48];
    const esc = (s) => String(s == null ? "" : s).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;" }[c]));
    const authors = new Map();

    /* What the filters and sorts read, for a book. */
    function facts(b) {
      const [slug, , author, year, genre, chars] = b;
      const by = authorOf(author);
      if (!authors.has(by.id)) authors.set(by.id, by);
      const f = { id: slug, fGenre: genre, fBy: by.id, fLength: lengthOf(chars), sAuthor: by.key, sYear: year ? String(year) : "", sLength: String(chars) };
      const era = eraOf(year);
      if (era) f.fEra = era;
      return f;
    }
    const attrs = (f) => Object.entries(f).map(([k, v]) => ` data-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}="${esc(v)}"`).join("");
    function row(b, f) {
      const [slug, title, author, year, genre, chars, paras, sheet, col, rowAt] = b;
      const y = year ? ` · ${year > 0 ? year : `${-year} BC`}` : "";
      const cover = sheet >= 0
        ? `<span class="lib-item__cover" data-cover="book:${esc(slug)}" data-sheet="${Number(sheet)}" data-col="${Number(col)}" data-row="${Number(rowAt)}" aria-hidden="true"></span>`
        : `<span class="lib-item__cover lib-item__cover--none" aria-hidden="true"></span>`;
      return `<li class="lib-item lc-row library-row"${attrs(f)} hidden>${cover}<div class="lib-item__main"><a class="lib-item__title" href="/library/${encodeURIComponent(slug)}/">${esc(title)}</a><p class="lib-item__line">${esc(author)}${y} · ${esc(GENRE[genre] || genre)} · ${typeRowHtml(chars)}</p></div><span class="library-row__progress" data-slug="${esc(slug)}" data-total="${Number(paras) || 0}"></span></li>`;
    }

    /* Every book in the list's order: the page's own rows where they
       are, the rest drawn around them, hidden until shown. They go in a
       few hundred at a time, with a pause between for the page to
       answer: all fifteen hundred at once held a phone still for half a
       second (December 13, 2026). */
    const before = [], after = [];
    let seenOwn = false;
    for (const b of data.books || []) {
      const f = facts(b);
      const el = own.get(b[0]);
      if (el) { seenOwn = true; const { id, ...rest } = f; Object.assign(el.dataset, rest); continue; }
      (seenOwn ? after : before).push(row(b, f));
    }
    const ref = list.firstElementChild;
    for (const [rows, put] of [[before, (h) => (ref ? ref.insertAdjacentHTML("beforebegin", h) : list.insertAdjacentHTML("beforeend", h))], [after, (h) => list.insertAdjacentHTML("beforeend", h)]]) {
      for (let i = 0; i < rows.length; i += CHUNK) {
        await pause();
        put(rows.slice(i, i + CHUNK).join(""));
      }
    }
    await pause();

    /* The authors, by surname, for the Author filter. */
    const sel = root.querySelector('[data-lc-filter="by"]');
    if (sel) {
      const opts = [...authors.values()].sort((a, b) => a.key.localeCompare(b.key));
      sel.insertAdjacentHTML("beforeend", opts.map((a) => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join(""));
    }

    /* Covers, as rows come near the screen. */
    const sheets = data.sheets || [];
    const draw = (el) => {
      const s = sheets[Number(el.dataset.sheet)];
      if (!s) return;
      el.style.cssText = `background-image:url(${s[0]});background-size:${s[1] * cw}px ${s[2] * ch}px;background-position:${-Number(el.dataset.col) * cw}px ${-Number(el.dataset.row) * ch}px`;
    };
    const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { draw(e.target); io.unobserve(e.target); }
    }, { rootMargin: "600px 0px" }) : null;
    for (const el of list.querySelectorAll(".lib-item__cover[data-sheet]")) { if (io) io.observe(el); else draw(el); }

    await pause();
    /* Letters typed into the search before the list was whole, kept
       over the first draw (below). */
    const typed = search.value;
    const READ = `<span class="library-row__read" role="img" aria-label="Read" data-tip="You read this book to its end">${icon("book-open-check")}</span>`;
    const CHECK = icon("check");
    mountListControls({
      root, results,
      /* A page past the first shows its own hundred until something is
         chosen, with its pager; /library/ shows them all. */
      idle: FROM > 0 ? (r) => own.has(r.id) : null,
      idleCount: pageCount,
      /* Started, not finished, with nothing begun: say what shows here
         and how to begin, where the filter's own line would only say no
         book matches. The button is Type until a book is begun. */
      emptyText(state) {
        return state.f.status === "started" && !state.q.trim() ? "No books started yet." : "";
      },
      onRender(matched, shown, { idle }) {
        if (pager) pager.hidden = !(idle && FROM > 0);
        /* With a search, a filter or a sort on, the list is the page:
           the front steps aside, and is back when they are cleared. */
        front.busy(!!(search.value.trim() || (sortSel && sortSel.value) || filterSels.some((el) => el.value)));
      },
      /* How far you are in each book, from the active profile's
         bookProgress, and the read mark when the book has been read to
         its end in the reader (engine/reading.js), apart from typing.
         The space is kept for both, so nothing moves. The same record
         feeds the "How far you are" filter and "Recently typed". */
      progress() {
        const active = getActive();
        const progMap = active.bookProgress || {};
        const read = readIds(active, "book");
        const out = new Map();
        /* The rows that show a time left, found once: one look in each of
           fifteen hundred rows held a phone still (December 13, 2026). */
        const left = new Map([...list.querySelectorAll("[data-time-left]")].map((t) => [t.closest(".lc-row"), t]));
        for (const el of list.querySelectorAll(".library-row__progress")) {
          const slug = el.dataset.slug;
          const prog = progMap[slug];
          const has = read.has(slug);
          if (!prog && !has) {
            const tt0 = left.get(el.parentNode);
            if (tt0) tt0.removeAttribute("data-time-left");
            if (el.firstChild) { el.textContent = ""; el.classList.remove("is-done"); }
            continue;
          }
          const total = parseInt(el.dataset.total, 10) || 0;
          const typedAt = prog && prog.typed ? Object.values(prog.typed) : [];
          const done = typedAt.length;
          const mark = has ? READ : "";
          const recent = typedAt.reduce((m, t) => Math.max(m, typeof t === "number" ? t : Date.parse(t && t.at) || 0), 0) || null;
          const status = [done && total && done >= total ? "done" : done ? "started" : "", done >= total && total ? "" : "todo", has ? "read" : ""].filter(Boolean);
          out.set(slug, { status, best: null, recent });
          /* The row's typing time becomes the time left, from the share
             of paragraphs still to type, while the book is part typed. */
          const tt = el.parentNode && el.parentNode.querySelector("[data-time-type]");
          if (tt) {
            if (done && total && done < total) tt.setAttribute("data-time-left", String(Math.round(Number(tt.dataset.timeChars) * (1 - done / total))));
            else tt.removeAttribute("data-time-left");
          }
          el.classList.remove("is-done");
          if (!done || !total) { el.innerHTML = mark; continue; }
          if (done >= total) {
            el.innerHTML = mark + CHECK + "<span>Typed</span>";
            el.classList.add("is-done");
          } else {
            const pct = Math.max(1, Math.floor((done / total) * 100));
            el.innerHTML = `${mark}<span role="img" aria-label="${pct}% typed">${pct}%</span>`;
          }
        }
        fillTimes(list);
        return out;
      },
    });
    /* Every row's typing time at the person's own speed, and the time
       left in a book part typed (util/time-fill.js). */
    fillTimes(root);
    /* Recommended for you, from what this profile has typed and read
       (pages/library-rec.js). */
    const rec = document.getElementById("library-rec");
    if (rec) import("./library-rec.js").then((m) => m.mountRecommended(rec, data, front.refresh)).catch((e) => console.warn("[library] recommended", e));
    /* Letters typed into the search before the list arrived. */
    if (typed && !search.value) { search.value = typed; search.dispatchEvent(new Event("input")); }
  }
}

/* Rows put in at a time, and the pause between: the browser's own
   yield where it has one, else a task of its own. */
const CHUNK = 250;
const pause = () => (globalThis.scheduler && typeof scheduler.yield === "function" ? scheduler.yield() : new Promise((ok) => setTimeout(ok, 0)));

function eraOf(y) {
  if (!y) return "";
  if (y < 1500) return "ancient";
  if (y < 1800) return "early";
  if (y < 1900) return "1800s";
  return "1900s";
}
function lengthOf(n) {
  if (n < 100000) return "short";
  if (n < 400000) return "medium";
  if (n < 1000000) return "long";
  return "epic";
}
/* An author's filter value and sort key: the first named author, by
   surname ("Doyle, Arthur Conan"), a suffix such as "Jr." kept out. */
function authorOf(name) {
  const n = String(name || "").trim() || "Unknown";
  const first = n.split(/\s+(?:and|&)\s+|,\s+/)[0];
  const words = first.split(/\s+/);
  while (words.length > 1 && /^(jr\.?|sr\.?|i{2,3}|iv)$/i.test(words[words.length - 1])) words.pop();
  const last = words.pop();
  const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  return { id: plain(n).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "unknown", name: n, key: plain(`${last} ${words.join(" ")}`).trim() };
}
