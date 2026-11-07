/* The reader (the owner's request of 2 November 2026): a library text
   as clean prose in the person's theme, a paragraph at a time, each
   with "Type from here". Used by the reader page (src/read.njk,
   pages/read-boot.js) and by Read on the practice page
   (reader/practice-read.js), so the two look and behave the same.

   What it draws into its host:
   - a short row of tools: a book's chapters, the text size (one
     preference, readerSize, kept on this device like the typing text's
     size), and Print;
   - the text: its title (or, on the practice page, only the line under
     it, since the title is already above), a book's chapter as a
     heading, and one block per paragraph (a stanza of a poem), each
     with a "Type from here" link to the practice page at that spot;
   - after the last paragraph, a note once the text is read, and a
     book's way to the chapters either side.

   It remembers the place: the paragraph at the top of the window,
   saved a moment after the reading stops and when the page is left
   (engine/reading.js). It marks the text read once its end has been on
   the screen for a second (a book: the end of its last chapter). It
   reads no typing state and writes no run.

   Light: no typing engine, no charts; this, doc.js, reading.js and the
   small helpers they use. */

import { icon } from "../util/icons.js";
import { getActive, updateActive } from "../profiles.js";
import { readPlace, saveReadPlace, markRead, isRead } from "../engine/reading.js";
import { chapterParas } from "./doc.js";

export const READER_SIZES = 5;
export const READER_SIZE_DEFAULT = 3;
export function readerSize(profile) {
  const v = Number(((profile || getActive() || {}).preferences || {}).readerSize);
  return Number.isInteger(v) && v >= 1 && v <= READER_SIZES ? v : READER_SIZE_DEFAULT;
}

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduced = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const SAVE_AFTER_MS = 700;
const READ_AFTER_MS = 1000;

/* opts:
     kind, id          the text, for its place and read mark
     doc               a quote, idiom, poem or parable (doc.js itemDoc)
     book              { slug, title, author, chapters: [{ title, n }],
                         sig, load(ch) -> Promise<paragraph texts> }
     heading           1: the title is the page's h1 (the reader page);
                       0: no title, the page shows it already
     srTitle           a title for a screen reader when none is shown
                       (a quote, an idiom)
     open              { ch, para }: where to open; else the saved place
     cursor            { ch, para, part, char }: the typing cursor, marked
                       (the practice page)
     hrefFor(spec)     the address of "Type from here": spec is
                       { ch, para, page, at }
     onTypeFrom(spec)  when set, the link does this instead of leaving
     onChapter(ch)     a book's chapter changed (the page's address)
     quietChapter      a chapter whose heading the page shows already
     focusOpen         move focus to the paragraph it opens at */
export function mountReader(host, opts) {
  const o = opts || {};
  const isBook = !!o.book;
  const kind = o.kind;
  const id = o.id;
  const sig = isBook ? o.book.sig : null;
  const unit = isBook ? "paragraph" : (o.doc && o.doc.unit) || "paragraph";
  const lastCh = isBook ? o.book.chapters.length - 1 : 0;

  let ch = 0;
  let paras = [];
  let size = readerSize();
  let saveTimer = 0;
  let readTimer = 0;
  let pending = null;   // a place not yet saved
  let destroyed = false;
  let loadingCh = -1;

  const root = document.createElement("div");
  root.className = "reader";
  root.dataset.kind = kind || "";
  root.dataset.size = String(size);

  /* ── The tools ── */
  const tools = document.createElement("div");
  tools.className = "reader__tools";
  let picker = null;
  if (isBook) {
    const wrap = document.createElement("label");
    wrap.className = "reader__chapter-pick";
    const pickId = `reader-chapter-${Math.random().toString(36).slice(2, 8)}`;
    wrap.innerHTML = `<span class="visually-hidden">Chapter</span><select id="${pickId}" class="reader__select">${o.book.chapters.map((c, i) => `<option value="${i}">${i + 1}${c.title ? ". " + esc(c.title) : ""}</option>`).join("")}</select>`;
    picker = wrap.querySelector("select");
    tools.appendChild(wrap);
  }
  const sizeGroup = document.createElement("div");
  sizeGroup.className = "reader__size";
  sizeGroup.setAttribute("role", "group");
  sizeGroup.setAttribute("aria-label", "Text size");
  sizeGroup.innerHTML = `<button type="button" class="btn btn--icon" data-step="-1" aria-label="Smaller text" data-tip="Smaller text">${icon("a-arrow-down")}</button><button type="button" class="btn btn--icon" data-step="1" aria-label="Larger text" data-tip="Larger text">${icon("a-arrow-up")}</button>`;
  tools.appendChild(sizeGroup);
  const printBtn = document.createElement("button");
  printBtn.type = "button";
  printBtn.className = "btn btn--icon reader__print";
  printBtn.setAttribute("aria-label", "Print");
  printBtn.dataset.tip = "Print the text";
  printBtn.innerHTML = icon("printer");
  tools.appendChild(printBtn);
  root.appendChild(tools);

  /* ── The text ── */
  const article = document.createElement("article");
  article.className = "reader__text";
  const head = document.createElement("header");
  head.className = "reader__head";
  const title = isBook ? o.book.title : (o.doc && o.doc.title) || "";
  const byline = isBook ? o.book.author : (o.doc && o.doc.byline) || "";
  const note = !isBook && o.doc && o.doc.note ? o.doc.note : "";
  let headHtml = "";
  if (o.heading === 1) {
    headHtml += title && kind !== "idiom"
      ? `<h1 class="reader__title">${esc(title)}</h1>`
      : `<h1 class="visually-hidden">${esc(o.srTitle || title)}</h1>`;
  }
  /* A quote's and an idiom's own line comes after the text (doc.byline,
     doc.note, below); a poem's, a parable's and a book's under the title. */
  const lineFirst = kind === "poem" || kind === "parable" || isBook;
  /* On the practice page a book's author is under the typing text, and
     its title is in the way back; the reader starts at the chapter. */
  if (byline && lineFirst && !(isBook && o.heading === 0)) headHtml += `<p class="reader__byline">${esc(byline)}</p>`;
  head.innerHTML = headHtml;
  if (headHtml) article.appendChild(head);

  const chapterHead = document.createElement("h2");
  chapterHead.className = "reader__chapter";
  if (isBook) article.appendChild(chapterHead);

  const body = document.createElement("div");
  body.className = "reader__body";
  article.appendChild(body);

  if (!lineFirst && (byline || note)) {
    const after = document.createElement("div");
    after.className = "reader__after";
    after.innerHTML = (byline ? `<p class="reader__byline">${esc(byline)}</p>` : "")
      + (note ? `<p class="reader__note"><strong>Meaning:</strong> ${esc(note)}</p>` : "");
    article.appendChild(after);
  }

  const end = document.createElement("div");
  end.className = "reader__end";
  const doneNote = document.createElement("p");
  doneNote.className = "reader__done";
  doneNote.setAttribute("role", "status");
  end.appendChild(doneNote);
  let pager = null;
  if (isBook) {
    pager = document.createElement("nav");
    pager.className = "reader__pager";
    pager.setAttribute("aria-label", "Chapters");
    pager.innerHTML = `<button type="button" class="btn reader__prev">${icon("chevron-left")}<span>Previous chapter</span></button><span class="reader__count"></span><button type="button" class="btn reader__next"><span>Next chapter</span>${icon("chevron-right")}</button>`;
    end.appendChild(pager);
  }
  article.appendChild(end);
  root.appendChild(article);

  host.replaceChildren(root);

  /* ── Drawing the paragraphs ── */
  function unitLabel(i) {
    return `${unit} ${i + 1}`;
  }
  function linkFor(p, i) {
    const spec = isBook ? { ch, para: p.idx, page: p.page, at: p.parts[0].start } : { para: i, at: p.parts[0].start };
    const href = o.hrefFor ? o.hrefFor(spec) : "#";
    const only = paras.length === 1;
    return `<a class="reader__from" href="${esc(href)}" data-para="${i}">Type from here${only ? "" : `<span class="visually-hidden">: ${esc(unitLabel(i))}</span>`}</a>`;
  }
  function partHtml(part, j, i, cursor) {
    let t = esc(part.text);
    if (cursor && cursor.para === i && cursor.part === j) {
      const raw = part.text;
      const c = Math.max(0, Math.min(raw.length, cursor.char || 0));
      let e = c;
      while (e < raw.length && !/\s/.test(raw[e])) e++;
      if (e === c && c < raw.length) e = c + 1;
      t = `${esc(raw.slice(0, c))}<span class="reader__here"><span class="visually-hidden">Your place: </span>${esc(raw.slice(c, e))}</span>${esc(raw.slice(e))}`;
    }
    return t;
  }
  function paint(list, cursor) {
    paras = list;
    body.innerHTML = list.map((p, i) => {
      const inner = p.parts.length > 1 || kind === "poem"
        ? `<p class="reader__stanza">${p.parts.map((part, j) => `<span class="reader__line">${partHtml(part, j, i, cursor)}</span>`).join("")}</p>`
        : `<p class="reader__p">${partHtml(p.parts[0], 0, i, cursor)}</p>`;
      const here = cursor && cursor.para === i ? " is-here" : "";
      return `<div class="reader__para${p.cls ? " reader__para--" + p.cls : ""}${here}" data-para="${i}" tabindex="-1">${linkFor(p, i)}${inner}</div>`;
    }).join("");
    if (o.onTypeFrom) {
      body.querySelectorAll(".reader__from").forEach((a) => {
        a.addEventListener("click", (e) => {
          if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          const i = Number(a.dataset.para);
          const p = paras[i];
          o.onTypeFrom(isBook ? { ch, para: p.idx, page: p.page, at: p.parts[0].start } : { para: i, at: p.parts[0].start });
        });
      });
    }
    paintDone();
    watchEnd();
  }
  function paintDone() {
    const atEnd = !isBook || ch === lastCh;
    const read = isRead(null, kind, id);
    doneNote.hidden = !(read && atEnd);
    doneNote.innerHTML = read && atEnd ? `${icon("book-open-check")}<span>${isBook ? "You read this book to the end." : "You read this to the end."}</span>` : "";
  }

  /* ── A book's chapters ── */
  function paintPager() {
    if (!pager) return;
    pager.querySelector(".reader__prev").disabled = ch <= 0;
    pager.querySelector(".reader__next").disabled = ch >= lastCh;
    pager.querySelector(".reader__count").textContent = `Chapter ${ch + 1} of ${lastCh + 1}`;
    if (picker) picker.value = String(ch);
  }
  async function showChapter(next, at, cursor) {
    if (!isBook) return;
    const c = Math.max(0, Math.min(lastCh, next));
    /* Back in the chapter the cursor is in, its place is marked again. */
    if (cursor === undefined) cursor = o.cursor && o.cursor.ch === c ? o.cursor : null;
    ch = c;
    loadingCh = c;
    chapterHead.textContent = o.book.chapters[c].title || `Chapter ${c + 1}`;
    /* The chapter being typed is named in the practice page's title row
       already: its heading here is for a screen reader only. */
    chapterHead.classList.toggle("visually-hidden", o.quietChapter === c);
    paintPager();
    stopEnd();
    body.innerHTML = `<p class="reader__status">Loading this chapter.</p>`;
    paras = [];
    let texts;
    try {
      texts = await o.book.load(c);
    } catch {
      texts = null;
    }
    if (destroyed || loadingCh !== c) return;
    if (!texts) {
      body.innerHTML = `<p class="reader__status">This chapter did not load. Check your connection, then try again. <button type="button" class="btn btn--small" data-retry>Try again</button></p>`;
      body.querySelector("[data-retry]").addEventListener("click", () => showChapter(c, at, cursor));
      return;
    }
    paint(chapterParas(texts, o.book.slug), cursor);
    if (o.onChapter) o.onChapter(c);
    if (at != null) goTo(at, false);
  }

  /* ── Where the reader is ── */
  /* The top of the window that is not under the sticky header (and, on
     the practice page, the test bar that sticks under it while reading). */
  function topLine() {
    let line = 0;
    for (const el of document.querySelectorAll(".site-header, .practice-page[data-reading] > .test-bar")) {
      const r = el.getBoundingClientRect();
      if (r.height && r.top <= line + 1) line = Math.max(line, r.bottom);
    }
    return Math.max(0, line) + 8;
  }
  function placeNow() {
    const els = body.querySelectorAll(".reader__para");
    if (!els.length) return null;
    const line = topLine();
    let lo = 0, hi = els.length - 1, hit = els.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (els[mid].getBoundingClientRect().bottom > line) { hit = mid; hi = mid - 1; } else lo = mid + 1;
    }
    const p = paras[hit];
    return isBook ? { ch, para: p ? p.idx : hit, sig } : { para: hit };
  }
  function flush() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    if (!pending) return;
    const place = pending;
    pending = null;
    /* A one-paragraph text has no place to keep: only its read mark. */
    if (!isBook && paras.length < 2) return;
    saveReadPlace(kind, id, place);
  }
  function onScroll() {
    if (destroyed || !paras.length) return;
    const place = placeNow();
    if (!place) return;
    pending = place;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, SAVE_AFTER_MS);
  }
  let ticking = false;
  const scrolled = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; onScroll(); });
  };
  addEventListener("scroll", scrolled, { passive: true });
  const leave = () => flush();
  addEventListener("pagehide", leave);
  const hidden = () => { if (document.visibilityState === "hidden") flush(); };
  document.addEventListener("visibilitychange", hidden);

  /* Scroll so paragraph `i` (of this chapter) is at the top, unless it
     is on the screen already. */
  function goTo(i, focus) {
    const el = body.querySelector(`.reader__para[data-para="${i}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const shown = r.top >= topLine() && r.top < innerHeight * 0.6;
    if (!shown) el.scrollIntoView({ block: "start", behavior: "auto" });
    if (focus) el.focus({ preventScroll: true });
  }

  /* ── The end of the text ── */
  let endObs = null;
  function stopEnd() {
    clearTimeout(readTimer);
    readTimer = 0;
    if (endObs) { endObs.disconnect(); endObs = null; }
  }
  function watchEnd() {
    stopEnd();
    if (isBook && ch !== lastCh) return;
    if (isRead(null, kind, id) || typeof IntersectionObserver === "undefined") return;
    endObs = new IntersectionObserver((entries) => {
      const on = entries.some((e) => e.isIntersecting);
      clearTimeout(readTimer);
      readTimer = 0;
      if (!on) return;
      readTimer = setTimeout(() => {
        if (destroyed) return;
        const last = paras.length - 1;
        markRead(kind, id, isBook ? { ch, para: paras[last] ? paras[last].idx : 0, sig } : { para: Math.max(0, last) });
        stopEnd();
        paintDone();
        if (o.onRead) o.onRead();
      }, READ_AFTER_MS);
    });
    endObs.observe(end);
  }

  /* ── Tools ── */
  function setSize(next) {
    const v = Math.max(1, Math.min(READER_SIZES, next));
    if (v === size) return;
    const keep = placeNow();
    size = v;
    root.dataset.size = String(v);
    sizeGroup.querySelector('[data-step="-1"]').disabled = v <= 1;
    sizeGroup.querySelector('[data-step="1"]').disabled = v >= READER_SIZES;
    updateActive((p) => {
      p.preferences = p.preferences || {};
      p.preferences.readerSize = v;
      return p;
    });
    /* The paragraph that was at the top stays there. */
    if (keep && paras.length) {
      const i = isBook ? paras.findIndex((p) => p.idx === keep.para) : keep.para;
      if (i > 0) goTo(i, false);
    }
  }
  sizeGroup.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (b) setSize(size + Number(b.dataset.step));
  });
  sizeGroup.querySelector('[data-step="-1"]').disabled = size <= 1;
  sizeGroup.querySelector('[data-step="1"]').disabled = size >= READER_SIZES;
  printBtn.addEventListener("click", () => { flush(); window.print(); });
  if (picker) picker.addEventListener("change", () => { showChapter(Number(picker.value) || 0, null).then(() => { scrollTop(); onScroll(); }); });
  function scrollTop() {
    const top = root.getBoundingClientRect().top + scrollY - topLine();
    if (root.getBoundingClientRect().top < topLine()) scrollTo({ top: Math.max(0, top), behavior: reduced() ? "auto" : "smooth" });
  }
  if (pager) {
    pager.querySelector(".reader__prev").addEventListener("click", () => { showChapter(ch - 1, null).then(() => { scrollTop(); onScroll(); }); });
    pager.querySelector(".reader__next").addEventListener("click", () => { showChapter(ch + 1, null).then(() => { scrollTop(); onScroll(); }); });
  }

  /* ── Open ── */
  const saved = readPlace(null, kind, id, sig);
  const open = o.open || saved || { ch: 0, para: 0 };
  const opened = (async () => {
    if (isBook) {
      const c = Math.max(0, Math.min(lastCh, open.ch || 0));
      await showChapter(c, null, o.cursor && o.cursor.ch === c ? o.cursor : null);
      const i = paras.findIndex((p) => p.idx === (open.para || 0));
      if (i > 0 || o.focusOpen) goTo(Math.max(0, i), !!o.focusOpen);
    } else {
      paint((o.doc && o.doc.paras) || [], o.cursor || null);
      const i = Math.max(0, Math.min(paras.length - 1, open.para || 0));
      if (i > 0 || o.focusOpen) goTo(i, !!o.focusOpen);
    }
  })();

  return {
    el: root,
    opened,
    get chapter() { return ch; },
    place: () => placeNow(),
    flush,
    destroy() {
      if (destroyed) return;
      flush();
      destroyed = true;
      stopEnd();
      removeEventListener("scroll", scrolled);
      removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hidden);
      host.replaceChildren();
    },
  };
}
