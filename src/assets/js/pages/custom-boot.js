/* Your texts (/texts/): the texts you have saved, as a list. It opens on
   Where you left off, with one button to go on, then one row for each
   text: its title, how long it is, one fact about it (the percent typed,
   New, or a check) and one button to type it. The rest of what you can
   do with a text is under its More button. Adding a text is a page of
   its own (pages/texts-add-boot.js, /texts/add/); your word lists are
   the other view of this page (pages/word-lists-ui.js).

   The part and chapter pickers, the word test's form, rename and export
   open under the row they belong to, as they did on the card.

   A text has one place (release 483): where the reader stopped, which
   the practice page keeps in the profile. Every button here that goes
   on with a text goes there, and a part is one paragraph. */

import {
  listSaved, deleteSaved, togglePinAsLesson, startOver,
  getSegments, segCountOf, migrateInlineToIdb,
  getChapters, chapCountOf, renameSaved,
  getSaved, normalizePlay, compileWordFilter, buildPlayText, setPlayConfig,
  notKept, countWords, fillWordCounts, sweepOwnerless,
} from "../engine/custom-text.js";
import { keepStorage } from "../engine/custom-store.js";
import { exportText, exportAll } from "../engine/texts-backup.js";
import { recoverList, moveAll, flatParts } from "../engine/texts-move.js";
import { saveFile } from "../util/save-file.js";
import { ensureSample, sampleOffer } from "../engine/custom-sample.js";
import { PARAS_PER_PAGE } from "../engine/chapter-detect.js";
import { bookStructureSig, customBookSlug } from "../engine/book-structure.js";
import { getActive } from "../profiles.js";
import { speedNow } from "../util/time-fill.js";
import { typeTime } from "../util/time-text.js";
import { bookPlace, typedShare } from "../engine/resume-spot.js";
import { chapterParas, placeInChapter } from "../reader/doc.js";
import { $, toast, htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { confirmModal } from "../util/modal.js";
import { deviceOnlyTexts } from "../sync/keep-marks.js";
/* Your word lists, the other view of this page. */
import "./word-lists-ui.js";
import { nf, plural, partUrl, placeUrl, chapterUrl, ADD_URL } from "./texts-shared.js";

const list = $("#saved-list");
const leftOff = $("#left-off");
const exportAllBtn = $("#export-all");

/* ── Texts and Word lists ───────────────────────────────────────────
   Two views of one page, one at a time. The address says which: the
   word lists are #word-lists (and the older #word-lists-title and
   #wl-form still land there); choosing a view writes it without adding
   a step to the history. Done here, before anything is drawn, so the
   word lists' own script finds its form on screen. */
const viewTexts = $("#view-texts");
const viewLists = $("#word-lists");
const viewRadios = [...document.querySelectorAll('input[name="texts-view"]')];
const WORD_LISTS_HASH = /^#(word-lists|word-lists-title|wl-[\w-]*)$/;
const viewOfHash = () => (WORD_LISTS_HASH.test(location.hash || "") ? "word-lists" : "texts");
function showView(which, { writeHash = false } = {}) {
  const lists = which === "word-lists";
  if (viewTexts) viewTexts.hidden = lists;
  if (viewLists) viewLists.hidden = !lists;
  for (const r of viewRadios) r.checked = r.value === which;
  if (writeHash) {
    try { history.replaceState(history.state, "", location.pathname + location.search + (lists ? "#word-lists" : "")); } catch {}
  }
}
for (const r of viewRadios) r.addEventListener("change", () => { if (r.checked) showView(r.value, { writeHash: true }); });
showView(viewOfHash());
window.addEventListener("hashchange", () => {
  showView(viewOfHash());
  openFromHash();
  /* A link to #word-lists from this very page lands on the form, as a
     load of the address does (pages/word-lists-ui.js). */
  const first = location.hash === "#word-lists" ? $("#wl-name") : null;
  if (first) first.focus({ preventScroll: true });
});


/* ── Part picker ────────────────────────────────────────────────
   A 600-page PDF is thousands of parts, and a part is a paragraph.
   "Start at the top and press next" is not a way to find chapter 14, so
   this lists the parts, each with the start of its words, and each opens
   in the reader's paragraph mode. A part already typed has a check. One
   open picker at a time; the words are read from the database only when
   it opens. */

const PICKER_PAGE = 40;
const pickers = new Map(); // id -> { parts, page, query, host, typed, current }

function partPreview(s, q) {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  if (t.length <= 140) return t;
  // A search hit deeper than 140 characters into a part was invisible
  // in its own row -- the row matched, the preview did not show why.
  if (q) {
    const at = t.toLowerCase().indexOf(q.toLowerCase());
    if (at > 40) {
      const from = Math.max(0, at - 40);
      return "…" + t.slice(from, from + 140) + (from + 140 < t.length ? "…" : "");
    }
  }
  return t.slice(0, 140) + "…";
}

function renderPicker(id) {
  const st = pickers.get(id);
  if (!st) return;
  const q = st.query.trim().toLowerCase();
  // Keep original indices — a filtered list that renumbers would send
  // the user to the wrong part of the book.
  const matches = [];
  for (let i = 0; i < st.parts.length; i++) {
    if (!q || st.parts[i].text.toLowerCase().includes(q)) matches.push(i);
  }
  const pageCount = Math.max(1, Math.ceil(matches.length / PICKER_PAGE));
  if (st.page >= pageCount) st.page = pageCount - 1;
  const start = st.page * PICKER_PAGE;
  const shown = matches.slice(start, start + PICKER_PAGE);

  const rows = shown.map((i) => {
    const p = st.parts[i];
    const done = st.typed.has(`${p.ch}:${p.id}`);
    return `
    <li>
      <a class="seg-picker__item${i === st.current ? " is-current" : ""}" href="${partUrl(id, p.ch, p.id)}" data-seg="${i}">
        <span class="seg-picker__n">${nf.format(i + 1)}</span>
        <span class="seg-picker__preview">${htmlEscape(partPreview(p.text, q))}</span>${
          done ? `<span class="seg-picker__done">${icon("check")}<span class="visually-hidden">Typed</span></span>` : ""
        }
      </a>
    </li>`;
  }).join("");

  st.host.innerHTML = `
    <div class="seg-picker__bar">
      <input type="search" class="seg-picker__filter" id="segq-${id}" placeholder="Search this text…" value="${htmlEscape(st.query)}" aria-label="Search parts">
      <label class="seg-picker__jump">Go to
        <input type="number" class="seg-picker__jumpnum" min="1" max="${st.parts.length}" placeholder="1" aria-label="Part number">
      </label>
      <button type="button" class="btn btn--small" data-picker="jump">Go</button>
    </div>
    <p class="seg-picker__count">${
      matches.length
        ? `Showing ${nf.format(start + 1)}–${nf.format(start + shown.length)} of ${nf.format(matches.length)}${q ? " matching" : ""} part${matches.length === 1 ? "" : "s"}`
        : "No part contains that."
    }</p>
    <ol class="seg-picker__list">${rows}</ol>
    <div class="seg-picker__pager">
      <button type="button" class="btn btn--small" data-picker="prev"${st.page === 0 ? " disabled" : ""}>← Previous</button>
      <span class="seg-picker__page">Page ${nf.format(st.page + 1)} of ${nf.format(pageCount)}</span>
      <button type="button" class="btn btn--small" data-picker="next"${st.page >= pageCount - 1 ? " disabled" : ""}>Next</button>
    </div>`;

  const filter = st.host.querySelector(".seg-picker__filter");
  let debounce;
  filter.addEventListener("input", () => {
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      st.query = filter.value;
      st.page = 0;
      renderPicker(id);
      const again = st.host.querySelector(".seg-picker__filter");
      if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
    }, 180);
  });

  const jumpTo = () => {
    const numEl = st.host.querySelector(".seg-picker__jumpnum");
    const n = parseInt(numEl.value, 10);
    if (!n || n < 1 || n > st.parts.length) {
      toast(`Choose a part between 1 and ${nf.format(st.parts.length)}.`, "bad");
      return;
    }
    const p = st.parts[n - 1];
    window.location.href = partUrl(id, p.ch, p.id);
  };
  st.host.querySelector('[data-picker="jump"]').addEventListener("click", jumpTo);
  st.host.querySelector(".seg-picker__jumpnum").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); jumpTo(); }
  });
  const prev = st.host.querySelector('[data-picker="prev"]');
  const next = st.host.querySelector('[data-picker="next"]');
  prev.addEventListener("click", () => { st.page = Math.max(0, st.page - 1); renderPicker(id); });
  next.addEventListener("click", () => { st.page = Math.min(pageCount - 1, st.page + 1); renderPicker(id); });
}

/* ── Chapter picker ─────────────────────────────────────────────
   The same text, read the way the library's books are read: by
   chapter, six paragraphs to a page. The reader itself is the
   practice page's book mode -- /practice/?book=custom:<id>&ch=N&page=M
   -- so this list only has to know the titles, how many pages each
   chapter makes, and how much of each has been typed.

   Progress comes from the profile's bookProgress under the same
   "custom:<id>" key the reader writes, keyed "<chapter>:<paragraphId>"
   exactly like a library book. Marks made against a DIFFERENT chapter
   structure (the text was re-imported, or its chapters were derived
   from segments and later recomputed) point at paragraphs that have
   moved, so the structure fingerprint is checked first and stale marks
   are shown as no progress rather than as wrong progress. */

const chapterPickers = new Map(); // id -> host
/* The chapters of a text, once read back from storage (the rows need
   them for the percent typed and for the page Resume opens). */
const chapterCache = new Map();   // id -> chapters

/* Where Resume by chapter goes on from (the owner's decision of 8
   November 2026): the page and character where typing last stopped, in
   whichever chapter that was, even a later one left part way
   (engine/resume-spot.js, bookPlace). Its address names no page, and the
   practice page finds the very character (practice-boot.js,
   continueBook); this finds the same page the same way, so the label
   names the page Resume opens. With nothing typed yet, the chapter and
   page of the last run (lastChapter, lastPage), as before. `chapters`
   is null until they are read back from storage; until then the page
   is told from the place alone (refineText puts it right).
   Returns { ch, page, url, para }: `para` is the paragraph the place is
   in, from 0 in its chapter, or null when it is not known yet. */
function chapterResume(id, bp, chapters) {
  const slug = customBookSlug(id);
  const place = bookPlace(getActive(), slug, chapters ? bookStructureSig(chapters) : (bp && bp.sig) || null);
  if (!place) {
    const ch = bp ? (bp.lastChapter | 0) : 0, page = bp ? (bp.lastPage | 0) : 0;
    return { ch, page, para: null, url: chapterUrl(id, ch, page) };
  }
  const url = `/practice/?book=${encodeURIComponent(slug)}`;
  if (chapters) {
    const c = chapters[place.ch];
    const got = c && Array.isArray(c.paragraphs) ? placeInChapter(place, chapterParas(c.paragraphs.map((x) => x.text), slug)) : null;
    if (got && !(got.next && !chapters[got.ch])) return { ch: got.ch, page: got.page, para: got.para, url };
    return { ch: 0, page: 0, para: 0, url };
  }
  const m = place.kind === "spot" ? /^p(\d+)$/.exec(place.key || "") : null;
  if (m) return { ch: place.ch, page: Number(m[1]), para: Number(m[1]) * PARAS_PER_PAGE, url };
  if (place.kind === "after") return { ch: place.ch, page: Math.floor((place.para + 1) / PARAS_PER_PAGE), para: place.para + 1, url };
  return { ch: place.ch, page: 0, para: 0, url };
}
/* The number, from 0, of the part the place is in, over the whole text; -1
   when nothing is typed. Before the chapters are read it is a guess from
   the place alone (refineText puts it right). */
function placePart(id, chapters, resume) {
  if (!resume || resume.para == null) return -1;
  if (!chapters) return resume.para;
  let before = 0;
  for (let i = 0; i < resume.ch && i < chapters.length; i++) before += (chapters[i].paragraphs || []).length;
  return before + resume.para;
}

function pagesIn(chapter) {
  return Math.max(1, Math.ceil(((chapter && chapter.paragraphs) || []).length / PARAS_PER_PAGE));
}

/* The reader's saved position for one text, or null. Never trusted
   across a structure change. */
function bookProgressFor(id, chapters) {
  const prof = getActive();
  const bp = (prof && prof.bookProgress && prof.bookProgress[customBookSlug(id)]) || null;
  if (!bp) return null;
  if (chapters && bp.sig && bp.sig !== bookStructureSig(chapters)) return null;
  return bp;
}

function renderChapterPicker(id, host, chapters) {
  const bp = bookProgressFor(id, chapters) || { typed: {}, lastChapter: 0, lastPage: 0 };
  const typed = bp.typed || {};
  const totalPages = chapters.reduce((n, c) => n + pagesIn(c), 0);
  /* The chapter Resume goes on in is the current one. */
  const resumeCh = chapterResume(id, bookProgressFor(id, chapters), chapters).ch;
  /* Each row reads from the left: its number, then its title; the pages
     and the percent typed go to the right of the title when they fit,
     and under it, from the title's edge, when they do not. */
  const rows = chapters.map((c, i) => {
    const paras = (c.paragraphs || []).length;
    const done = Object.keys(typed).filter((k) => k.startsWith(`${i}:`)).length;
    const pct = paras ? Math.round((Math.min(done, paras) / paras) * 100) : 0;
    const pages = pagesIn(c);
    const isCurrent = resumeCh === i;
    return `
    <li>
      <a class="seg-picker__item seg-picker__item--chapter${isCurrent ? " is-current" : ""}" href="${chapterUrl(id, i, 0)}" data-ch="${i}">
        <span class="seg-picker__n">${nf.format(i + 1)}</span>
        <span class="seg-picker__body">
          <span class="seg-picker__preview">${htmlEscape(c.title || `Chapter ${i + 1}`)}</span>
          <span class="seg-picker__meta">${nf.format(pages)} page${pages === 1 ? "" : "s"} · ${pct}% typed</span>
        </span>
      </a>
    </li>`;
  }).join("");
  host.innerHTML = `
    <p class="seg-picker__count">${nf.format(chapters.length)} chapter${chapters.length === 1 ? "" : "s"} · ${nf.format(totalPages)} page${totalPages === 1 ? "" : "s"} · six paragraphs a page</p>
    <ol class="seg-picker__list">${rows}</ol>`;
}

async function toggleChapters(id, host, btn) {
  const card = document.getElementById("text-" + id);
  if (!host.hidden) {
    host.hidden = true;
    if (card) card.dataset.chapterPicking = "false";
    chapterPickers.delete(id);
    if (btn) btn.textContent = "Choose chapter";
    return;
  }
  host.hidden = false;
  if (card) card.dataset.chapterPicking = "true";
  host.innerHTML = '<p class="seg-picker__count">Loading chapters…</p>';
  if (btn) btn.textContent = "Hide chapters";
  let chapters = [];
  try { chapters = await getChapters(id); } catch { chapters = []; }
  if (!chapters.length) {
    host.innerHTML = '<p class="seg-picker__count">This text could not be read back from storage. Add it again from Add a text.</p>';
    return;
  }
  chapterPickers.set(id, host);
  renderChapterPicker(id, host, chapters);
  /* The count on the row is written when a text is added, but a text
     added before chapters existed only learns it here, on the first
     open (getChapters derives and stores one). Patch the label in
     place -- calling render() would rebuild the list and close the
     picker that was just opened. */
  const label = card && card.querySelector(".saved-item__chapmeta");
  if (label) {
    label.textContent = chapters.length > 1 ? ` · ${nf.format(chapters.length)} chapters` : "";
    card.dataset.chapCount = String(chapters.length);
  }
}

async function togglePicker(id, host, btn) {
  const card = document.getElementById("text-" + id);
  if (!host.hidden) {
    host.hidden = true;
    if (card) card.dataset.picking = "false";
    pickers.delete(id);
    if (btn) btn.textContent = "Choose part";
    return;
  }
  host.hidden = false;
  if (card) card.dataset.picking = "true";
  host.innerHTML = '<p class="seg-picker__count">Loading parts…</p>';
  if (btn) btn.textContent = "Hide parts";
  let chapters = [];
  try { chapters = await getChapters(id); } catch { chapters = []; }
  const parts = flatParts(chapters);
  if (!parts.length) {
    host.innerHTML = '<p class="seg-picker__count">This text could not be read back from storage. Add it again from Add a text.</p>';
    return;
  }
  chapterCache.set(id, chapters);
  const bp = bookProgressFor(id, chapters);
  const typed = new Set(Object.keys((bp && bp.typed) || {}));
  const current = bp ? placePart(id, chapters, chapterResume(id, bp, chapters)) : -1;
  pickers.set(id, {
    parts,
    // Open on the page holding the place, not on page 1 — resuming
    // a book at part 3,900 should not mean 98 clicks of "next".
    page: Math.floor(Math.max(0, current) / PICKER_PAGE),
    query: "",
    host,
    typed,
    current,
  });
  renderPicker(id);
}

/* ── What a row says ────────────────────────────────────────────
   A text has one place: where the reader stopped (engine/resume-spot.js,
   bookPlace), and what is typed of it is the reader's marks
   (typedShare). A row's button, Where you left off and the pickers all
   go by that one place. The chapters are read back from the database a
   moment after the list is drawn (refineText); until then the row tells
   its place from what the profile keeps, and the rows are put right. */

function infoOf(it) {
  const id = it.id;
  const count = segCountOf(it);
  const chapters = chapterCache.get(id) || null;
  const bp = bookProgressFor(id, chapters);
  const chCount = chapters ? chapters.length : chapCountOf(it);
  const sig = chapters ? bookStructureSig(chapters) : (bp && bp.sig) || null;
  const place = bookPlace(getActive(), customBookSlug(id), sig);
  let frac = 0, done = false;
  if (chapters) {
    const counts = chapters.map((c) => (c.paragraphs || []).length);
    const sh = typedShare(getActive(), customBookSlug(id), counts, sig);
    frac = sh.total > 0 ? sh.done / sh.total : 0;
    done = sh.total > 0 && sh.done >= sh.total;
  } else if (bp && Object.keys(bp.typed || {}).length > 0) {
    /* Until the chapters are read back, the chapter it is in over the
       chapters there are; refineText puts it right. */
    frac = chCount > 0 ? Math.min(1, (bp.lastChapter | 0) / chCount) : 0;
  }
  const has = !!place || frac > 0;
  const resume = chapterResume(id, bp, chapters);
  const part = Math.max(0, placePart(id, chapters, resume));
  return {
    id, count, chCount, bp, resume, has, frac, done,
    /* The part the place is in, counted from 1, over every part. */
    partNo: Math.min(count || 1, part + 1),
    /* A text that has been begun is never 0%, and one not finished is never 100%. */
    pct: done ? 100 : has ? Math.max(1, Math.min(99, Math.floor(frac * 100))) : 0,
    url: has ? resume.url : chapterUrl(id, 0, 0),
    estimated: !!bp && !chapters,
  };
}

/* The one fact at the right of a row. */
function factHtml(inf) {
  if (!inf.has) return '<span class="saved-item__fact" data-fact="new">New</span>';
  if (inf.done) return `<span class="saved-item__fact" data-fact="done">${icon("check")}<span class="visually-hidden">Finished</span></span>`;
  return `<span class="saved-item__fact" data-fact="percent">${inf.pct}%<span class="visually-hidden"> typed</span></span>`;
}

/* How long what is left takes to type at the person's recent speed
   ("about 2 hours left"). */
function leftText(it, inf) {
  const chars = Number(it.bytes) || 0;
  if (!chars) return "";
  return typeTime(chars, speedNow().wpm, Math.round(chars * (1 - inf.frac)));
}

/* How much there is of a text, in the unit a reader has: its words.
   (Its chapters are on the line under the title.) It was a count of
   characters divided by 1,024 and called KB, which is no file's size
   and nothing a person needs. Empty until the words are counted (a
   text saved before the count was kept; see countPending). */
function sizeText(words) {
  return typeof words === "number" ? plural(words, "word") : "";
}

/* Count the words of the texts that have no count yet, and fill their
   rows in as each answer comes. One pass at a time. */
let counting = false;
async function countPending() {
  if (counting) return;
  counting = true;
  try {
    const counts = await fillWordCounts();
    for (const [id, n] of Object.entries(counts)) {
      const el = list.querySelector(`#text-${CSS.escape(id)} .saved-item__size`);
      if (el) el.textContent = sizeText(n);
    }
  } catch {} finally {
    counting = false;
  }
}

/* The menu's rows, in this order: Start over, the two pickers, the word
   test, then what is done to the text itself. Each keeps the data-action
   it has always had. */
function menuItemsHtml(it, inf, here = {}) {
  const id = it.id;
  const b = (action, label, extra = "") =>
    `<button type="button" class="more-menu__item" role="menuitem" tabindex="-1" data-id="${id}" data-action="${action}"${extra}>${label}</button>`;
  const rows = [];
  if (inf.has) rows.push(b("start-over", "Start over"));
  rows.push(b("chapters", here.chapterPicking ? "Hide chapters" : "Choose chapter"));
  if (inf.count > 1) rows.push(b("segments", here.picking ? "Hide parts" : "Choose part"));
  rows.push(b("play", "Word test", ` aria-expanded="${here.play ? "true" : "false"}" aria-controls="play-${id}"`));
  rows.push(b("pin", it.forLesson ? "Remove from lessons" : "Save as lesson"));
  rows.push(b("rename", "Rename"));
  rows.push(b("export", "Export", ` aria-expanded="${here.export ? "true" : "false"}" aria-controls="export-${id}"`));
  rows.push(b("delete", "Delete"));
  return rows.join("\n        ");
}

/* What is open under a row, so a menu drawn again says so. */
function openStateOf(id) {
  const card = document.getElementById("text-" + id);
  const open = (sel) => { const el = card && card.querySelector(sel); return !!el && !el.hidden; };
  return {
    picking: open(`#pick-${CSS.escape(id)}`),
    chapterPicking: open(`#chapters-${CSS.escape(id)}`),
    play: open(`#play-${CSS.escape(id)}`),
    export: open(`#export-${CSS.escape(id)}`),
  };
}

/* One saved text, as a row.

   Who it is, on the left: the title, wrapping like prose, and under it
   one quiet line (its words, its chapters, the badges). Then one fact,
   one button, and More. The three at the right stay together: they sit
   on the title's row, or, when the title would be squeezed, wrap onto a
   row under it as one. Everything else is under More. */
function savedItemHtml(it, here) {
  const inf = infoOf(it);
  const title = htmlEscape(it.title);
  const chCount = inf.chCount;
  const go = inf.has ? "Continue" : "Type";
  return `
    <article class="saved-item saved-row${it.forLesson ? " is-pinned" : ""}" id="text-${it.id}"${chCount ? ` data-chap-count="${chCount}"` : ""}>
      <div class="saved-item__main">
        <div class="saved-item__head">
          <h3 class="saved-item__title">${title}</h3>
          <p class="saved-item__tags"><span class="saved-item__size">${sizeText(it.words)}</span><span class="saved-item__chapmeta">${chCount > 1 ? ` · ${nf.format(chCount)} chapters` : ""}</span>${
          it.forLesson ? '<span class="saved-item__pin">Saved as lesson</span>' : ""
        }${it.sample ? '<span class="saved-item__sample">Sample</span>' : ""}${
          here && here.has(it.id) ? '<span class="saved-item__here">On this device only</span>' : ""
        }</p>
        </div>
        <div class="saved-item__side">
          ${factHtml(inf)}
          <a class="btn btn--small btn--primary saved-item__go" data-action="go" aria-label="${go} ${title}" href="${inf.url}">${go}</a>
          <div class="saved-item__more">
            <button type="button" class="btn btn--small saved-item__morebtn" id="more-${it.id}" data-id="${it.id}" aria-label="More for ${title}" aria-haspopup="menu" aria-expanded="false" aria-controls="menu-${it.id}">${icon("ellipsis")}</button>
            <div class="more-menu saved-item__menu" id="menu-${it.id}" role="menu" aria-label="More for ${title}" hidden>
        ${menuItemsHtml(it, inf)}
            </div>
          </div>
        </div>
      </div>
      <div class="saved-item__rename saved-item__export" id="export-${it.id}" hidden>
        <span class="saved-item__exportlabel" id="export-label-${it.id}">Export as</span>
        <button class="btn btn--small" type="button" data-id="${it.id}" data-action="export-txt" aria-describedby="export-label-${it.id}">Plain text</button>
        <button class="btn btn--small" type="button" data-id="${it.id}" data-action="export-md" aria-describedby="export-label-${it.id}">Markdown</button>
        <button class="btn btn--small" type="button" data-id="${it.id}" data-action="export-cancel">Cancel</button>
      </div>
      <div class="saved-item__rename" id="rename-${it.id}" hidden>
        <label class="visually-hidden" for="rename-field-${it.id}">New title for ${title}</label>
        <input class="saved-item__renamefield" id="rename-field-${it.id}" type="text" maxlength="80" value="${title}" data-id="${it.id}" data-action="rename-field">
        <button class="btn btn--small btn--primary" type="button" data-id="${it.id}" data-action="rename-save">Save</button>
        <button class="btn btn--small" type="button" data-id="${it.id}" data-action="rename-cancel">Cancel</button>
      </div>${
        it.sample ? '\n      <p class="saved-item__note">A sample so you can try this out. Type it by page or pick any part. Delete it and it stays gone.</p>' : ""
      }${
        /* This browser had no database to keep the chapter structure in
           and the text was too long to carry it in the index record, so
           what the picker shows is derived from the old cut of the words: one long
           chapter, not the document's own. Say it here rather than let
           the list quietly disagree with the file. */
        it.chaptersUnavailable
          ? `\n      <p class="saved-item__hint" data-hint="chapters-unavailable">This browser has no database for the site, so a text this long could not keep its chapters, and it is read as one text.</p>`
          : ""
      }
      <div class="seg-picker" id="play-${it.id}" hidden></div>
      <div class="seg-picker" id="pick-${it.id}" hidden></div>
      <div class="seg-picker" id="chapters-${it.id}" hidden></div>
    </article>
  `;
}

/* Put a row right once the text's chapters are read back: the percent,
   the button's address, and Resume's page, which the place alone could
   not tell (the paragraph after the last one typed may open the next
   chapter). Only what changed is touched, so nothing the person has
   open moves. */
function paintRow(it) {
  const card = document.getElementById("text-" + it.id);
  if (!card) return;
  const inf = infoOf(it);
  const fact = card.querySelector(".saved-item__fact");
  if (fact) fact.outerHTML = factHtml(inf);
  const go = card.querySelector(".saved-item__go");
  if (go) {
    const word = inf.has ? "Continue" : "Type";
    go.setAttribute("href", inf.url);
    go.textContent = word;
    go.setAttribute("aria-label", `${word} ${it.title}`);
  }
  const menu = card.querySelector(".saved-item__menu");
  if (menu && menu.hidden) menu.innerHTML = menuItemsHtml(it, inf, openStateOf(it.id));
  const chap = card.querySelector(".saved-item__chapmeta");
  if (chap && inf.chCount > 1 && !chap.textContent) chap.textContent = ` · ${nf.format(inf.chCount)} chapters`;
}

async function refineText(id) {
  const it = getSaved(id);
  if (!it || !infoOf(it).has) return;
  let chapters = [];
  try { chapters = await getChapters(id); } catch { chapters = []; }
  if (!chapters.length) return;
  chapterCache.set(id, chapters);
  const now = getSaved(id);
  if (now) { paintRow(now); paintLeftOff(); }
}

/* ── Where you left off ─────────────────────────────────────────
   The text typed most recently. A text without a time (typed before
   the time was kept) still counts as typed, after those that have one. */
function paintLeftOff() {
  if (!leftOff) return;
  let best = null;
  listSaved().forEach((it, order) => {
    const inf = infoOf(it);
    if (!inf.has) return;
    const t = it.typedAt ? Date.parse(it.typedAt) : NaN;
    const key = Number.isNaN(t) ? -1 : t;
    if (!best || key > best.key) best = { it, inf, key, order };
  });
  leftOff.hidden = !best;
  if (!best) return;
  const { it, inf } = best;
  leftOff.dataset.id = it.id;
  $("#left-off-title").textContent = it.title;
  const bar = $("#left-off-bar");
  bar.setAttribute("aria-valuenow", String(inf.pct));
  bar.setAttribute("aria-valuetext", inf.done ? "Finished" : `${inf.pct}% typed`);
  bar.setAttribute("aria-label", `Progress in ${it.title}`);
  bar.firstElementChild.style.width = `${inf.pct}%`;
  /* The chapter for a text of more than one; the part for a text of one,
     where a chapter says nothing. */
  const place = inf.chCount > 1
    ? `Chapter ${nf.format(inf.resume.ch + 1)}/${nf.format(inf.chCount)}`
    : `Part ${nf.format(inf.partNo)}/${nf.format(inf.count)}`;
  const left = inf.done ? "finished" : leftText(it, inf);
  $("#left-off-line").textContent = [place, left].filter(Boolean).join(" · ");
  const go = $("#left-off-go");
  go.setAttribute("href", inf.url);
  go.setAttribute("aria-label", `Continue ${it.title}`);
}

/* What the list shows, to tell whether a sync changed it. */
let drawnSig = "";
const listSig = (saved, here) => JSON.stringify(saved.map((it) => [it.id, it.title, !!it.forLesson, here.has(it.id)]));
/* A sync can bring a text from another device, delete one, or mark one
   as kept here: the list is drawn again, unless a title is being edited. */
window.addEventListener("gt:synced", () => {
  if (listSig(listSaved(), deviceOnlyTexts()) === drawnSig) return;
  if (document.activeElement && document.activeElement.closest && document.activeElement.closest(".saved-item__rename")) return;
  render();
});

/* The sample, shown on a first visit and not stored (release 191, the
   owner's answer F12 of November 24, 2026: a visit stores nothing until
   the person acts). Kept, or opened to type, it becomes the saved text
   it always was (engine/custom-sample.js). Drawn as a row, with its two
   buttons in place of the fact and More. */
let offer = null;

function offerHtml(data) {
  const title = htmlEscape(`${data.title || "Sample"} (sample)`);
  const size = sizeText(countWords(data.text));
  return `
    <article class="saved-item saved-row" id="text-sample-offer">
      <div class="saved-item__main">
        <div class="saved-item__head">
          <h3 class="saved-item__title">${title}</h3>
          <p class="saved-item__tags"><span class="saved-item__size">${size}</span><span class="saved-item__sample">Sample</span></p>
        </div>
        <div class="saved-item__side">
          <button class="btn btn--small btn--primary" type="button" data-action="sample-type">Type</button>
          <button class="btn btn--small" type="button" data-action="sample-keep">Keep</button>
        </div>
      </div>
      <p class="saved-item__note">A sample so you can try this out. It is not saved until you keep it or start typing it.</p>
    </article>`;
}

function wireOffer() {
  const keep = async (go) => {
    const rec = await ensureSample({ keep: true });
    offer = null;
    if (go && rec) { location.href = placeUrl(rec.id); return; }
    render();
    if (!rec) toast("The sample could not be kept. Try again in a moment.");
    else keepStorage();
  };
  list.querySelector('[data-action="sample-type"]').addEventListener("click", () => keep(true));
  list.querySelector('[data-action="sample-keep"]').addEventListener("click", () => keep(false));
}

/* Export all: every text in one file (engine/texts-backup.js). */
if (exportAllBtn) exportAllBtn.addEventListener("click", async () => {
  exportAllBtn.disabled = true;
  try {
    const out = await exportAll();
    if (!out.count) { toast("None of your texts could be read back from this browser, so no backup was made. Reload the page and try again.", "bad"); return; }
    saveFile(out.blob, out.name);
    const left = out.missing.length
      ? ` ${out.missing.length === 1 ? "One text" : `${nf.format(out.missing.length)} texts`} could not be read back and ${out.missing.length === 1 ? "is" : "are"} not in it: ${out.missing.join(", ")}.`
      : "";
    toast(`Exported ${plural(out.count, "text")} as ${out.name}.${left}`, left ? "bad" : undefined);
  } catch {
    toast("The backup could not be made. Reload the page and try again.", "bad");
  } finally {
    exportAllBtn.disabled = false;
  }
});

function render() {
  closeMenu();
  const saved = listSaved();
  /* Export all is shown when there is a text to save. */
  if (exportAllBtn) exportAllBtn.hidden = !saved.length;
  if (!saved.length) {
    if (leftOff) leftOff.hidden = true;
    if (offer) {
      list.innerHTML = offerHtml(offer);
      wireOffer();
    } else {
      list.innerHTML = `<div class="stats-empty">No texts yet. Paste one or add a file, and it will be listed here.</div>
<p class="saved-empty__add"><a class="btn btn--small" id="saved-empty-add" href="${ADD_URL}">Add a text</a></p>`;
    }
    return;
  }
  offer = null;
  /* Signed in, a text the account keeps on this device only is marked
     so (release 41c, 41c.2; sync/keep-marks.js). */
  const here = deviceOnlyTexts();
  drawnSig = listSig(saved, here);
  list.innerHTML = saved.map((it) => savedItemHtml(it, here)).join("");
  paintLeftOff();
  saved.forEach((it) => { refineText(it.id); });
  if (saved.some((it) => typeof it.words !== "number")) countPending();
}

/* ── More ───────────────────────────────────────────────────────
   One pop-up menu at a time, from the row's More button. It opens
   under the button (from the bottom on a phone, as every More menu
   does: .more-menu, components/test-bar.css), takes focus on its first
   row, moves with the arrow keys (Home and End too), and closes on
   Escape (focus back on More), on a press outside, on Tab and after a
   row is chosen. Done once for the whole list, so a list drawn again
   leaves nothing behind. */
let openMenu = null; // { btn, menu }
function closeMenu({ focus = false } = {}) {
  if (!openMenu) return;
  const { btn, menu } = openMenu;
  openMenu = null;
  menu.hidden = true;
  btn.setAttribute("aria-expanded", "false");
  if (focus && btn.isConnected) btn.focus({ preventScroll: true });
}
function openMenuFor(btn) {
  closeMenu();
  const menu = document.getElementById(btn.getAttribute("aria-controls"));
  if (!menu) return;
  menu.hidden = false;
  btn.setAttribute("aria-expanded", "true");
  openMenu = { btn, menu };
  /* Under the button, unless that runs off the bottom of the screen and
     there is room above it; on a phone it is a sheet and has no side. */
  menu.classList.remove("is-up");
  if (getComputedStyle(menu).position === "absolute") {
    const m = menu.getBoundingClientRect(), b = btn.getBoundingClientRect();
    if (m.bottom > window.innerHeight && b.top - m.height - 4 >= 0) menu.classList.add("is-up");
    else if (m.bottom > window.innerHeight) menu.scrollIntoView({ block: "nearest" });
  }
  const first = menuRows(menu)[0];
  if (first) first.focus({ preventScroll: true });
}
const menuRows = (menu) => [...menu.querySelectorAll(".more-menu__item")].filter((el) => !el.hidden && el.getClientRects().length);
document.addEventListener("pointerdown", (e) => {
  if (openMenu && !openMenu.menu.contains(e.target) && !openMenu.btn.contains(e.target)) closeMenu();
}, true);
list.addEventListener("keydown", (e) => {
  if (!openMenu) return;
  const { btn, menu } = openMenu;
  if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeMenu({ focus: true }); return; }
  if (e.key === "Tab") { closeMenu(); return; }
  if (!menu.contains(e.target)) return;
  const rows = menuRows(menu);
  if (!rows.length) return;
  const i = rows.indexOf(document.activeElement);
  let j = -1;
  if (e.key === "ArrowDown") j = (i + 1) % rows.length;
  else if (e.key === "ArrowUp") j = (i - 1 + rows.length) % rows.length;
  else if (e.key === "Home") j = 0;
  else if (e.key === "End") j = rows.length - 1;
  if (j < 0) return;
  e.preventDefault();
  rows[j].focus({ preventScroll: true });
});

/* ── What the buttons do ────────────────────────────────────────── */

/* The word-test form: use a saved text as a word list (repeat, random
   or shuffle), with a limit and an optional filter. Typing the text by
   page or by part is untouched; this is another way in. The settings
   are remembered on the saved text itself (setPlayConfig), and the
   practice link carries only "&cm=1". */
function togglePlayForm(id, btn) {
  const host = document.getElementById("play-" + id);
  if (!host) return;
  if (!host.hidden) { host.hidden = true; btn.setAttribute("aria-expanded", "false"); return; }
  const cur = normalizePlay((getSaved(id) || {}).play);
  const opt = (v, label, sel) => `<option value="${v}"${v === sel ? " selected" : ""}>${label}</option>`;
  host.innerHTML = `
    <form class="play-form" data-play-form novalidate>
      <div class="field"><label for="play-mode-${id}">Order</label>
        <select id="play-mode-${id}" data-play="mode">
          ${opt("repeat", "Repeat: in order, looping", cur.mode)}
          ${opt("random", "Random: words drawn at random", cur.mode)}
          ${opt("shuffle", "Shuffle: every word once, shuffled", cur.mode)}
        </select></div>
      <div class="field"><label for="play-kind-${id}">Limit by</label>
        <select id="play-kind-${id}" data-play="kind">
          ${opt("words", "Words", cur.limit.kind)}
          ${opt("time", "Time (seconds)", cur.limit.kind)}
          ${opt("sections", "Parts (paragraphs of this text)", cur.limit.kind)}
        </select></div>
      <div class="field"><label for="play-n-${id}">How many</label>
        <input id="play-n-${id}" data-play="n" type="number" min="1" max="9999" step="1" inputmode="numeric" value="${cur.limit.n}"></div>
      <div class="field"><label for="play-filter-${id}">Word filter (optional)</label>
        <input id="play-filter-${id}" data-play="filter" type="text" maxlength="200" autocomplete="off" spellcheck="false" value="${htmlEscape(cur.filter)}" placeholder="For example, ^th or ing$">
        <span class="field__hint">A regular expression. Only the words it matches are used.</span></div>
      <p class="saved-item__hint" data-play="error" role="alert" hidden></p>
      <button class="btn btn--small btn--primary" type="submit" data-play="start">Start word test</button>
    </form>`;
  host.hidden = false;
  btn.setAttribute("aria-expanded", "true");
  const form = host.querySelector("form");
  const q = (k) => form.querySelector(`[data-play="${k}"]`);
  const errEl = q("error");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const play = normalizePlay({ mode: q("mode").value, limit: { kind: q("kind").value, n: q("n").value }, filter: q("filter").value });
    let problem = compileWordFilter(play.filter).error;
    if (!problem) {
      const built = buildPlayText(await getSegments(id), play);
      if (!built.words) problem = play.filter ? "No words in this text match that pattern." : "This text has no words to draw from.";
    }
    if (problem) { errEl.textContent = problem; errEl.hidden = false; return; }
    errEl.hidden = true;
    /* The practice page reads the setup from the text's record. Not
       kept, the test would start with the old one, so say so and stay. */
    if (setPlayConfig(id, play) === false) { errEl.textContent = notKept("The word test's setup"); errEl.hidden = false; return; }
    location.href = `/practice/?mode=custom&custom=${encodeURIComponent(id)}&cm=1`;
  });
}

/* Rename, inline.

   window.prompt() would have been three lines. It is also modal to
   the whole browser, is blocked outright in some embedded contexts,
   cannot be styled to match either theme, and gives a screen-reader
   user a dialog with no relationship to the row it came from. An
   input that lives in the row can be reached by Tab, is labelled by
   the title it is about to replace, and takes Enter and Escape --
   which is what someone renaming a file expects of any text field.

   openRename() re-reads the stored title rather than scraping the
   <h3>: the heading is escaped HTML and the record is the truth. */
const moreBtnOf = (id) => list.querySelector(`.saved-item__morebtn[data-id="${CSS.escape(id)}"]`);
function openRename(id) {
  const box = document.getElementById("rename-" + id);
  const field = box && box.querySelector('[data-action="rename-field"]');
  if (!box || !field) return;
  const rec = listSaved().find((x) => x.id === id);
  field.value = rec ? rec.title : field.value;
  box.hidden = false;
  field.focus();
  field.select();
}
function closeRename(id, focusBack) {
  const box = document.getElementById("rename-" + id);
  if (box) box.hidden = true;
  if (focusBack) { const btn = moreBtnOf(id); if (btn) btn.focus(); }
}
function commitRename(id) {
  const box = document.getElementById("rename-" + id);
  const field = box && box.querySelector('[data-action="rename-field"]');
  if (!field) return;
  const before = (listSaved().find((x) => x.id === id) || {}).title;
  const rec = renameSaved(id, field.value);
  if (rec === false) {
    toast(notKept("The new title"), "bad");
    field.focus();
    return;
  }
  // Blank or whitespace-only: leave the title alone and say nothing
  // was changed, rather than silently saving "" or "Untitled".
  if (!rec) {
    toast("A text needs a title.", "bad");
    field.focus();
    return;
  }
  closeRename(id, false);
  toast(rec.title === before ? "The title is unchanged." : `Renamed to "${rec.title}".`);
  /* A full re-render is right here even though it closes an open
     picker: the title appears in the row's heading, in the rename
     field's own label and in the confirm dialog, and patching three
     places by hand is how one of them goes stale. */
  render();
}

/* Export one text, as a file to read or to add somewhere else
   (release 481). The menu's Export opens the two formats under the row,
   as Rename opens its field. */
const exportBtn = (id) => list.querySelector(`[data-action="export"][data-id="${CSS.escape(id)}"]`);
function setExportOpen(id, open, focusBack) {
  const box = document.getElementById("export-" + id);
  const btn = exportBtn(id);
  if (!box || !btn) return;
  box.hidden = !open;
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  if (open) box.querySelector("button").focus();
  else if (focusBack) { const more = moreBtnOf(id); if (more) more.focus(); }
}
async function exportOne(id, format) {
  let out = null;
  try { out = await exportText(id, format); } catch {}
  if (!out) { toast("This text could not be read back from this browser, so there is nothing to export. Reload the page and try again.", "bad"); return; }
  saveFile(out.blob, out.name);
  setExportOpen(id, false, true);
  toast(`Exported as ${out.name}.`);
}

async function deleteText(id) {
  const isSample = (listSaved().find((x) => x.id === id) || {}).sample;
  const ok = await confirmModal({
    title: isSample ? "Delete the sample text?" : "Delete this text?",
    message: isSample
      ? "It will not come back. You can always add a text of your own."
      : "The text is deleted from this browser.",
    confirmLabel: "Delete text",
    danger: true,
    typed: "delete",
  });
  if (!ok) return;
  if (deleteSaved(id) === false) {
    toast("The text was not deleted, and is still here. This browser would not save the change. Reload the page and try again.", "bad");
    return;
  }
  pickers.delete(id);
  chapterCache.delete(id);
  render();
}

/* Start a text over: its place and its typed marks are cleared, so it
   opens at the beginning with nothing typed. The text, its title and its
   word test stay. Asked first, since the marks do not come back. */
async function startOverText(id) {
  const it = getSaved(id);
  if (!it) return;
  const ok = await confirmModal({
    title: `Start “${it.title}” over?`,
    message: `Your place in “${it.title}” goes back to the beginning, and its typed marks are cleared. The text itself stays.`,
    confirmLabel: "Start over",
    danger: true,
  });
  if (!ok) return;
  if (!startOver(id)) {
    toast(notKept("Starting over"), "bad");
    return;
  }
  toast(`“${it.title}” starts from the beginning.`);
  render();
}

function pinText(id) {
  const it = togglePinAsLesson(id);
  if (it === false) { toast(notKept("The change to the lessons page"), "bad"); return; }
  if (it && it.forLesson) toast(`Saved "${it.title}" as a lesson, on the lessons page.`);
  /* Taking it off the lessons page can be undone, in the toast. */
  else toast("Removed from the lessons page.", null, { action: { label: "Undo", run: () => { const back = togglePinAsLesson(id); render(); if (back === false) toast(notKept("The change to the lessons page"), "bad"); else toast("Back on the lessons page."); } } });
  render();
}

/* One listener for every button of every row, set once: a list drawn
   again needs none of them set again. A row of the menu closes it first
   (focus goes to More), then does its work, so what it opens may take
   focus for itself. */
list.addEventListener("click", (e) => {
  const t = e.target.closest && e.target.closest("button, a");
  if (!t) return;
  if (t.classList.contains("saved-item__morebtn")) {
    if (openMenu && openMenu.btn === t) closeMenu(); else openMenuFor(t);
    return;
  }
  if (t.classList.contains("more-menu__item")) closeMenu({ focus: true });
  const id = t.dataset.id;
  switch (t.dataset.action) {
    case "start-over": startOverText(id); break;
    case "delete": deleteText(id); break;
    case "pin": pinText(id); break;
    case "segments": togglePicker(id, document.getElementById("pick-" + id), t); break;
    case "chapters": toggleChapters(id, document.getElementById("chapters-" + id), t); break;
    case "play": togglePlayForm(id, t); break;
    case "rename": openRename(id); break;
    case "export": setExportOpen(id, t.getAttribute("aria-expanded") !== "true", false); break;
    case "export-txt": exportOne(id, "txt"); break;
    case "export-md": exportOne(id, "md"); break;
    case "export-cancel": setExportOpen(id, false, true); break;
    case "rename-save": commitRename(id); break;
    case "rename-cancel": closeRename(id, true); break;
    default: break;
  }
});
list.addEventListener("keydown", (e) => {
  const f = e.target;
  if (f && f.dataset && f.dataset.action === "rename-field") {
    if (e.key === "Enter") { e.preventDefault(); commitRename(f.dataset.id); }
    else if (e.key === "Escape") { e.preventDefault(); closeRename(f.dataset.id, true); }
    return;
  }
  const box = f && f.closest && f.closest(".saved-item__export");
  if (box && e.key === "Escape") { e.preventDefault(); setExportOpen(box.id.slice("export-".length), false, true); }
});

/* The results screen links back here as /texts/#pick-<id> so "choose a
   part" is one click from finishing one, and as /texts/#chapters-<id>
   from the chapter reader's "Back to chapter list". */
function openFromHash() {
  const hash = location.hash || "";
  const seg = hash.match(/^#pick-(.+)$/);
  const chap = hash.match(/^#chapters-(.+)$/);
  const m = seg || chap;
  if (!m) return;
  const id = decodeURIComponent(m[1]);
  const host = document.getElementById((seg ? "pick-" : "chapters-") + id);
  const btn = list.querySelector(`[data-action="${seg ? "segments" : "chapters"}"][data-id="${CSS.escape(id)}"]`);
  const card = document.getElementById("text-" + id);
  if (!host || !btn || !host.hidden) return;
  if (seg) togglePicker(id, host, btn);
  else toggleChapters(id, host, btn);
  if (card) card.scrollIntoView({ block: "start" });
}

(async () => {
  /* A browser that cleared the list and left the database: the texts
     come back onto the list first (engine/texts-move.js). */
  try { await recoverList(); } catch {}
  // Pull any pre-IndexedDB texts out of localStorage first, so the list
  // below reports part counts from one place and the quota comes back.
  try { await migrateInlineToIdb(); } catch {}
  // Bodies that no saved text owns, deleted on the second look (custom-text.js).
  sweepOwnerless();
  // Brings a kept sample up to date. A first visit stores nothing: the
  // sample is shown, and stored when the person keeps it or types it.
  try { await ensureSample(); } catch {}
  try { offer = await sampleOffer(); } catch {}
  render();
  openFromHash();
  /* Texts saved before release 483 move to where texts are kept now, one
     after another behind the list; the list is drawn once more if any
     moved, for the counts a part is. */
  try {
    if ((await moveAll()) > 0) { render(); openFromHash(); }
  } catch {}
})();
