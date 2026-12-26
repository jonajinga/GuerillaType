/* The reader (the owner's requests of 2 and 7 November 2026): a library
   text as clean prose in the person's theme. Used by the reader page
   (src/read.njk, pages/read-boot.js) and by Read on the practice page
   (reader/practice-read.js), so the two look and behave the same.

   What it draws into its host:
   - one row of tools at the top (plans/quiet.md, section 7): Type this
     book (or poem, parable, quote, idiom), and More, which holds a
     book's chapters, Highlights and notes, Zen reading, what the page
     adds (o.more) and the ways to take a mark off. The text size is one
     setting (readerSize, Settings, Reading), kept on this device like
     the typing text's size; the reader has no buttons for it, no Print
     (the owner's request of 8 November 2026) and no reading or typing
     times (the quiet sweep, 14 November 2026);
   - the text: its title (or, on the practice page, only the line under
     it, since the title is already above), a book's chapter as a
     heading, and one block per paragraph (a stanza of a poem);
   - after the last paragraph, a quiet line of the marks (a book read to
     its end; a quote's, an idiom's, a poem's or a parable's Typed and
     Read), a book's way to the chapters either side, and the texts
     either side as plain links.

   Two views. The whole chapter (or the whole poem or parable), and one
   paragraph alone: choosing a paragraph (a click or a tap on it, or
   Enter on it) shows only that one, under a thin line of how far
   through the chapter it is, with Previous paragraph and Next
   paragraph (the arrow keys, J and K), which go on into the chapters
   either side, and Whole chapter (or Escape), which goes back to the
   chapter at that paragraph. Type this book types from the paragraph in view, or
   the one chosen, through the practice page's &at= (practice-boot.js,
   resumeAt).

   Zen reading hides everything of the site but the text, asks the
   browser for the full screen where it allows it, and keeps the theme,
   the size and the background picture. Escape, or the X in the corner
   (shown as it begins, on a scroll up and on a focus), leaves it. The
   choice is kept on this device (tt:reader-zen).

   It remembers the place: the paragraph at the top of the window, or
   the one chosen, saved a moment after the reading stops and when the
   page is left (engine/reading.js). It marks the text read once its end
   has been on the screen for a second (a book: the end of its last
   chapter; one paragraph at a time: the last paragraph). It reads no
   typing state and writes no run.

   Light: no typing engine, no charts; this, doc.js, reading.js and the
   small helpers they use. */

import { reducedMotion } from "../util/motion.js";
import { icon } from "../util/icons.js";
import { getActive, updateActive, markReset } from "../profiles.js";
import { readPlace, readRecord, saveReadPlace, markRead, isRead, clearRead } from "../engine/reading.js";
import { bookPlace, readSpot, spotKey, targetLength, SPOT_KINDS } from "../engine/resume-spot.js";
import { chapterParas, placeInChapter, locate } from "./doc.js";
import { swipePages } from "../util/page-swipe.js";
import { toast } from "../util/dom.js";
import { speedUnit, speedText } from "../util/speed-unit.js";

export const READER_SIZES = 5;
export const READER_SIZE_DEFAULT = 3;
export function readerSize(profile) {
  const v = Number(((profile || getActive() || {}).preferences || {}).readerSize);
  return Number.isInteger(v) && v >= 1 && v <= READER_SIZES ? v : READER_SIZE_DEFAULT;
}

/* Zen reading, remembered on this device. */
export const ZEN_KEY = "tt:reader-zen";
export function zenRemembered() {
  try { return localStorage.getItem(ZEN_KEY) === "1"; } catch { return false; }
}
function rememberZen(on) {
  try { localStorage.setItem(ZEN_KEY, on ? "1" : "0"); } catch {}
}

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduced = () => reducedMotion();
const behavior = () => (reduced() ? "auto" : "smooth");
const SAVE_AFTER_MS = 700;
const READ_AFTER_MS = 1000;
/* The kinds whose typed mark the reader page shows, as their own pages
   do (partials/corpus/detail-actions.njk). */
const MARK_KINDS = new Set(["quote", "idiom", "poem", "parable"]);
const NOUN = { book: "book", myth: "myth", recipe: "recipe", correspondence: "letter", poem: "poem", parable: "parable", quote: "quote", idiom: "idiom", wiki: "article", eb: "article", song: "song", rhyme: "rhyme", twister: "tongue twister", selftalk: "line", fact: "fact" };

/* A row of the reader's More: an icon and its words, as the test's More
   draws one (components/test-bar.css, .more-menu). read-boot.js builds
   the rows it adds with this too. */
export function menuRow(tag, iconName, label, cls) {
  const el = document.createElement(tag);
  if (tag === "button") el.type = "button";
  el.className = `more-menu__item${cls ? " " + cls : ""}`;
  el.innerHTML = `<span class="more-menu__icon">${icon(iconName)}</span><span class="more-menu__label">${esc(label)}</span>`;
  return el;
}

/* The one-key shortcuts (J, K, Z) can be turned off in Settings
   (WCAG 2.1.4), as ? and / can (shortcuts.js). */
function singleKeyOff() {
  try { const p = getActive(); return !!(p && p.preferences && p.preferences.singleKeyShortcutsOff); } catch { return false; }
}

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
     view              "paragraph" to open on that paragraph alone
     cursor            { ch, para, part, char }: the typing cursor, marked
                       (the practice page)
     hrefFor(spec)     the address Type this book goes to: spec is
                       { ch, para, page, at }
     onTypeFrom(spec)  when set, Type this book does this instead
     onPlace(place)    the place or the view changed: { ch, para, view }
     quietChapter      a chapter whose heading the page shows already
     focusOpen         move focus to the paragraph it opens at
     zen               open in Zen reading, without remembering it
     source            the text's id for whatever attaches to it (a
                       highlight), on the reader as data-text-source:
                       "<kind>:<id>" unless given
     lead              an element shown after the title, before the text
                       (a Wikipedia article's picture and attribution)
     foot              an element shown after the text's end
     typing            true on the reader page: where typing stopped in
                       the text (engine/resume-spot.js) is marked, Type
                       this book types from that very character when the
                       paragraph in view holds it, and the reader opens
                       there when it is newer than the place read; a
                       book's typed paragraphs are marked
     book.unit         what a chapter is called: "chapter", or "page" for
                       a Wikipedia article, whose pages are its sections,
                       or "part" for a long song
     book.single       a text in one chapter (a song): no chapter list,
                       heading or pager
     siblings          the texts either side in their list (read-boot.js,
                       reader/siblings.js): { prev, next }, each
                       { href, title } or null, or a promise of them.
                       Drawn as Previous and Next <noun> after the text,
                       and where a swipe goes past the text's own
                       chapters. */
export function mountReader(host, opts) {
  const o = opts || {};
  const isBook = !!o.book;
  const kind = o.kind;
  const id = o.id;
  const sig = isBook ? o.book.sig : null;
  const unit = isBook ? "paragraph" : (o.doc && o.doc.unit) || "paragraph";
  const Unit = unit[0].toUpperCase() + unit.slice(1);
  const lastCh = isBook ? o.book.chapters.length - 1 : 0;
  const uid = Math.random().toString(36).slice(2, 8);
  /* A book's chapter, or a Wikipedia article's page. */
  const chap = (isBook && o.book.unit) || "chapter";
  const Chap = chap[0].toUpperCase() + chap.slice(1);

  /* ── Where typing stopped (the reader page only) ── */
  const typing = !!o.typing && !o.cursor;
  /* A book's place, kept as the profile has it (engine/resume-spot.js),
     and fitted to a chapter once its text is here. */
  const bookTp = typing && isBook ? bookPlace(null, o.book.slug, sig) : null;
  /* The chapter the place falls in, without its text: a place at the end
     of a chapter is the start of the next. */
  function typingChapter() {
    if (!bookTp) return -1;
    const n = (o.book.chapters[bookTp.ch] || {}).n || 0;
    if (bookTp.kind === "after" && bookTp.para + 1 >= n) return bookTp.ch + 1 <= lastCh ? bookTp.ch + 1 : -1;
    return bookTp.ch <= lastCh ? bookTp.ch : -1;
  }
  /* The place in chapter c, as { ch, para (index in `list`), page, at,
     char }, or null. */
  function typingIn(c, list) {
    if (!bookTp || typingChapter() !== c) return null;
    if (bookTp.ch !== c) return { ch: c, para: 0, page: 0, at: 0, char: 0 };
    const got = placeInChapter(bookTp, list);
    return got && !got.next ? got : null;
  }
  /* An item's place: its spot (a poem, a parable, a quote or an idiom by
     its id), as an offset in its target. */
  const itemSpot = typing && !isBook && SPOT_KINDS.has(kind) && o.doc ? readSpot(spotKey({ kind, id }), targetLength(o.doc.target)) : null;
  /* The typed marks of a book, chapter by chapter ("<ch>:p<n>"), when
     they were saved against this structure. */
  const typedMarks = (() => {
    if (!typing || !isBook) return {};
    const bp = ((getActive() || {}).bookProgress || {})[o.book.slug];
    return bp && bp.typed && (!bp.sig || !sig || bp.sig === sig) ? bp.typed : {};
  })();
  const isTypedPara = (c, i) => !!typedMarks[`${c}:p${i}`];
  const chapterTyped = (c) => {
    const n = (o.book.chapters[c] || {}).n || 0;
    for (let i = 0; i < n; i++) if (!isTypedPara(c, i)) return false;
    return n > 0;
  };
  let tpHere = null;   // the typing place in the chapter shown

  let ch = 0;
  let paras = [];
  let view = "chapter";
  let cur = 0;          // the paragraph shown alone, in the paragraph view
  const size = readerSize();
  let saveTimer = 0;
  let readTimer = 0;
  let pending = null;   // a place not yet saved
  let destroyed = false;
  let loadingCh = -1;
  let hlApi = null;     // highlights/reader-hl.js, once it has loaded

  /* One paragraph alone is on the page, for what stands outside the reader. */
  const markOne = () => document.documentElement.toggleAttribute("data-reader-one", !destroyed && view === "paragraph");
  const root = document.createElement("div");
  root.className = "reader";
  root.dataset.kind = kind || "";
  root.dataset.textSource = o.source || (kind && id != null ? `${kind}:${id}` : "");
  root.dataset.size = String(size);
  root.dataset.view = view;
    markOne();

  /* ── The tools: the way back, and one More (plans/quiet.md, section
     7, answers 7 and 9; the owner's requests of 22 November 2026) ──
     One row: More at the right; on the reader page it rises into the
     line of the page's way back, at the left (reader.css). More holds the rest:
     Type this book (or poem, parable and so on), a book's chapters,
     Highlights and notes, Zen, then what the page adds (o.more: Save to
     my texts, Share, a quote's favorite and rating, a Wikipedia
     article's own links), then the ways to take the typed and read marks
     off. Sound is in the site's header, never here. More is a
     disclosure, not a menu: it holds a chapter list and a rating, which
     keep their own keys. It looks like the test's More (.more-menu,
     components/test-bar.css), and on a phone it rises from the bottom as
     that one does. */
  const tools = document.createElement("div");
  tools.className = "reader__tools";
  const typeBtn = menuRow("a", "keyboard", `Type this ${NOUN[kind] || "text"}`, "reader__type");
  typeBtn.href = "#";
  const moreWrap = document.createElement("div");
  moreWrap.className = "reader__more-wrap";
  const moreBtn = document.createElement("button");
  moreBtn.type = "button";
  moreBtn.className = "btn btn--icon reader__more";
  moreBtn.setAttribute("aria-label", "More");
  moreBtn.setAttribute("aria-expanded", "false");
  moreBtn.setAttribute("aria-controls", `reader-more-${uid}`);
  moreBtn.innerHTML = icon("ellipsis");
  const menu = document.createElement("div");
  menu.className = "more-menu reader__menu";
  menu.id = `reader-more-${uid}`;
  menu.setAttribute("role", "group");
  menu.setAttribute("aria-label", "More");
  /* Focus goes to the list itself when it opens, not to its first row:
     on a phone a chapter list that took focus opened its picker at once
     (the owner's report of 22 November 2026). */
  menu.tabIndex = -1;
  menu.hidden = true;
  menu.appendChild(typeBtn);
  moreWrap.append(moreBtn, menu);
  tools.appendChild(moreWrap);
  let picker = null;
  const several = isBook && !o.book.single;
  if (several) {
    const wrap = document.createElement("label");
    wrap.className = "more-menu__item reader__chapter-pick";
    wrap.innerHTML = `<span class="more-menu__icon">${icon("book")}</span><span class="visually-hidden">${Chap}</span><select id="reader-chapter-${uid}" class="reader__select">${o.book.chapters.map((c, i) => `<option value="${i}">${i + 1}${c.title ? ". " + esc(c.title) : ""}${typing && chapterTyped(i) ? ", typed" : ""}</option>`).join("")}</select>`;
    picker = wrap.querySelector("select");
    menu.appendChild(wrap);
  }
  /* Highlights and notes (highlights/reader-hl.js): this text's list.
     A row of More says what it is; its keys (H, N, S, and Z for Zen)
     are in the guide and in the ? list. */
  const hlBtn = menuRow("button", "highlighter", "Highlights and notes", "reader__hl");
  hlBtn.setAttribute("aria-haspopup", "dialog");
  hlBtn.disabled = o.highlights === false;
  if (o.highlights !== false) menu.appendChild(hlBtn);
  const zenBtn = menuRow("button", "maximize", "Zen", "reader__zen");
  zenBtn.setAttribute("aria-pressed", "false");
  menu.appendChild(zenBtn);
  for (const el of o.more || []) if (el) menu.appendChild(el);
  root.appendChild(tools);

  function openMore() {
    menu.hidden = false;
    moreBtn.setAttribute("aria-expanded", "true");
    menu.focus({ preventScroll: true });
  }
  function closeMore({ focus = true } = {}) {
    if (menu.hidden) return;
    const had = menu.contains(document.activeElement);
    menu.hidden = true;
    moreBtn.setAttribute("aria-expanded", "false");
    if (focus && had) moreBtn.focus({ preventScroll: true });
  }
  moreBtn.addEventListener("click", () => { if (menu.hidden) openMore(); else closeMore(); });
  /* A row chosen closes More first, before the row does its work, so
     what it opens (the highlights' list, the share sheet, Zen) finds
     focus on More and gives it back there. The chapter list and the
     rating, and a row marked data-keep-open (the favorite), stay open
     until they are left. */
  menu.addEventListener("click", (e) => {
    const row = e.target.closest && e.target.closest("button.more-menu__item, a.more-menu__item");
    if (row && !row.disabled && !row.hasAttribute("data-keep-open")) closeMore();
  }, true);
  if (picker) picker.addEventListener("change", () => closeMore());
  moreWrap.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || menu.hidden) return;
    e.preventDefault();
    e.stopPropagation();
    closeMore();
  });
  const outside = (e) => { if (!menu.hidden && !moreWrap.contains(e.target)) closeMore({ focus: false }); };
  document.addEventListener("pointerdown", outside, true);
  moreWrap.addEventListener("focusout", (e) => { if (e.relatedTarget && !moreWrap.contains(e.relatedTarget)) closeMore({ focus: false }); });

  /* The typed and read marks of a quote, an idiom, a poem, or a parable,
     on the reader page (answer 7): a quiet line after the text, and the
     ways to take each off at the end of More. */
  const marked = typing && !isBook && MARK_KINDS.has(kind);
  const typedRec = () => (marked ? ((((getActive() || {}).corpusProgress || {})[kind] || {})[id] || null) : null);
  let clearTyped = null, clearReadRow = null;
  if (marked) {
    clearTyped = menuRow("button", "eraser", "Take the typed mark off", "reader__clear-typed more-menu__item--rule");
    clearReadRow = menuRow("button", "eraser", "Take the read mark off", "reader__clear-read");
    clearTyped.hidden = true;
    clearReadRow.hidden = true;
    menu.append(clearTyped, clearReadRow);
    clearTyped.addEventListener("click", () => {
      updateActive((p) => {
        if (p.corpusProgress && p.corpusProgress[kind]) delete p.corpusProgress[kind][id];
        return markReset(p, `corpus:${kind}:${id}`);
      });
      paintDone();
      toast("The typed mark is off.");
    });
    clearReadRow.addEventListener("click", () => {
      clearRead(kind, id);
      paintDone();
      toast("The read mark is off.");
    });
  }
  /* The way out of Zen reading: an X in the corner (the owner's request
     of 8 November 2026), shown when Zen begins, gone while the reader
     scrolls down and back when they scroll up, as a phone's browser
     shows its toolbar; shown too when it has focus. Escape leaves as
     well. */
  const zenExit = document.createElement("button");
  zenExit.type = "button";
  zenExit.className = "reader__zen-exit";
  zenExit.setAttribute("aria-label", "Leave Zen");
  zenExit.dataset.tip = "<strong>Leave Zen</strong><br>Or press <kbd>Esc</kbd>.";
  zenExit.innerHTML = icon("x");
  root.appendChild(zenExit);
  /* What a screen reader is told: entering and leaving Zen reading, and
     which paragraph is shown alone. */
  const say = document.createElement("p");
  say.className = "visually-hidden";
  say.setAttribute("role", "status");
  root.appendChild(say);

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
  const lineFirst = kind === "poem" || kind === "parable" || kind === "myth" || kind === "recipe" || kind === "correspondence" || isBook;
  /* On the practice page a book's author is under the typing text, and
     its title is in the way back; the reader starts at the chapter. */
  if (byline && lineFirst && !(isBook && o.heading === 0)) headHtml += `<p class="reader__byline">${esc(byline)}</p>`;
  head.innerHTML = headHtml;
  if (headHtml) article.appendChild(head);
  if (o.lead) { o.lead.classList.add("reader__lead"); article.appendChild(o.lead); }

  const chapterHead = document.createElement("h2");
  chapterHead.className = "reader__chapter";
  if (several) article.appendChild(chapterHead);
  /* One paragraph alone: under it only a thin line, how far through the
     chapter (or the text) this paragraph is, between Previous and Next,
     and the way back to the whole chapter (the owner's requests of 8
     November 2026: no title, author, source or count in this view, a
     screen reader still hears which paragraph, of how many; and of 22
     November 2026: the arrows at the bottom, under the paragraph). */
  const whole = `Whole ${isBook ? chap : NOUN[kind] || "text"}`;
  const single = document.createElement("nav");
  single.className = "reader__single";
  single.setAttribute("aria-label", `${Unit}s`);
  single.hidden = true;
  single.innerHTML = `<button type="button" class="btn btn--icon reader__single-prev" aria-label="Previous ${unit}" aria-keyshortcuts="ArrowLeft K" data-tip="<strong>Previous ${unit}</strong><br>Or press <kbd>&larr;</kbd> or <kbd>K</kbd>.">${icon("chevron-left")}</button>`
    + `<span class="reader__single-line" aria-hidden="true"><span class="reader__single-fill"></span></span>`
    + `<span class="reader__single-count visually-hidden"></span>`
    + `<button type="button" class="btn btn--icon reader__single-next" aria-label="Next ${unit}" aria-keyshortcuts="ArrowRight J" data-tip="<strong>Next ${unit}</strong><br>Or press <kbd>&rarr;</kbd> or <kbd>J</kbd>.">${icon("chevron-right")}</button>`
    + `<button type="button" class="btn btn--icon reader__single-all" aria-label="${whole}" aria-keyshortcuts="Escape" data-tip="<strong>${whole}</strong><br>Or press <kbd>Esc</kbd>.">${icon("book-open")}</button>`;
  const prevOne = single.querySelector(".reader__single-prev");
  const nextOne = single.querySelector(".reader__single-next");
  const countOne = single.querySelector(".reader__single-count");
  const fillOne = single.querySelector(".reader__single-fill");
  const allBtn = single.querySelector(".reader__single-all");

  const body = document.createElement("div");
  body.className = "reader__body";
  article.appendChild(body);
  article.appendChild(single);
  /* What Enter on a paragraph does, for a screen reader. */
  const hint = document.createElement("p");
  hint.id = `reader-hint-${uid}`;
  hint.className = "visually-hidden";
  hint.textContent = `Press Enter to read this ${unit} alone.`;
  article.appendChild(hint);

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
  if (several) {
    pager = document.createElement("nav");
    pager.className = "reader__pager";
    pager.setAttribute("aria-label", `${Chap}s`);
    pager.innerHTML = `<button type="button" class="btn reader__prev">${icon("chevron-left")}<span>Previous ${chap}</span></button><span class="reader__count-short" aria-hidden="true"></span><span class="reader__count visually-hidden"></span><button type="button" class="btn reader__next"><span>Next ${chap}</span>${icon("chevron-right")}</button><span class="reader__fin" hidden>The end</span>`;
    end.appendChild(pager);
  }
  /* The texts either side, in their list's order (the owner's request
     of 8 November 2026): its room is kept from the start, so nothing
     moves when a list that comes late fills it. */
  let others = null;
  let sibs = { prev: null, next: null };
  if (o.siblings) {
    others = document.createElement("nav");
    others.className = "reader__others";
    others.setAttribute("aria-label", `Other ${NOUN[kind] || "text"}s`);
    others.innerHTML = `<span class="reader__other reader__other--prev"></span><span class="reader__other reader__other--next"></span>`;
    end.appendChild(others);
  }
  function paintOthers(got) {
    sibs = { prev: (got && got.prev) || null, next: (got && got.next) || null };
    if (!others) return;
    const n = NOUN[kind] || "text";
    const link = (x, rel) => {
      if (!x || !x.href) return "";
      const tip = x.title ? ` data-tip="${esc(x.title)}"` : "";
      return rel === "prev"
        ? `<a class="reader__other-link" href="${esc(x.href)}" rel="prev"${tip}>${icon("chevron-left")}<span>Previous ${n}</span></a>`
        : `<a class="reader__other-link" href="${esc(x.href)}" rel="next"${tip}><span>Next ${n}</span>${icon("chevron-right")}</a>`;
    };
    others.querySelector(".reader__other--prev").innerHTML = link(sibs.prev, "prev");
    others.querySelector(".reader__other--next").innerHTML = link(sibs.next, "next");
  }
  const sibsReady = o.siblings ? Promise.resolve(o.siblings).then(paintOthers, () => paintOthers(null)) : Promise.resolve();
  article.appendChild(end);
  if (o.foot) { o.foot.classList.add("reader__foot"); article.appendChild(o.foot); }
  root.appendChild(article);

  host.replaceChildren(root);

  /* ── Drawing the paragraphs ── */
  const choosable = () => paras.length > 1 || isBook;
  function partHtml(part, j, i, cursor) {
    let t = esc(part.text);
    /* No mark at the very start of a text (cursor.atStart, set by the
       practice page when nothing has been typed): there is no place to
       show yet, and a mark before the first word read as a typing
       cursor (the owner's report of 8 November 2026). */
    if (cursor && cursor.para === i && cursor.part === j && !cursor.atStart) {
      const raw = part.text;
      const c = Math.max(0, Math.min(raw.length, cursor.char || 0));
      let e = c;
      while (e < raw.length && !/\s/.test(raw[e])) e++;
      if (e === c && c < raw.length) e = c + 1;
      t = `${esc(raw.slice(0, c))}<span class="reader__here"><span class="visually-hidden" data-hl-ui>Your place: </span>${esc(raw.slice(c, e))}</span>${esc(raw.slice(e))}`;
    }
    return t;
  }
  function paint(list, cursor) {
    paras = list;
    readIdx = null;
    const pick = choosable();
    body.innerHTML = list.map((p, i) => {
      const inner = p.parts.length > 1 || kind === "poem"
        ? `<p class="reader__stanza">${p.parts.map((part, j) => `<span class="reader__line">${partHtml(part, j, i, cursor)}</span>`).join("")}</p>`
        : `<p class="reader__p">${partHtml(p.parts[0], 0, i, cursor)}</p>`;
      const here = cursor && cursor.para === i ? " is-here" : "";
      const desc = pick ? ` aria-describedby="${hint.id}"` : "";
      /* A paragraph typed to its end (a book's typed mark), on the
         reader page: a quiet check beside it, and "Typed" said first. */
      const typed = typing && isBook && isTypedPara(ch, p.idx);
      const tick = typed ? `<span class="reader__tick" aria-hidden="true" data-hl-ui>${icon("check")}</span>` : "";
      const body = typed ? inner.replace(/^(<p class="[^"]*">(?:<span class="reader__line">)?)/, `$1<span class="visually-hidden" data-hl-ui>Typed. </span>`) : inner;
      return `<div class="reader__para${p.cls ? " reader__para--" + p.cls : ""}${here}${typed ? " is-typed" : ""}" data-para="${i}" tabindex="-1"${desc}>${tick}${body}</div>`;
    }).join("");
    rove(0);
    paintDone();
    watchEnd();
    if (hlApi) hlApi.painted();
  }
  /* One paragraph is in the Tab order, the place; the arrow keys and J
     and K move between them, Enter reads the one with focus alone. */
  function rove(i) {
    if (!choosable()) return;
    const els = body.querySelectorAll(".reader__para");
    els.forEach((el, k) => { el.tabIndex = k === i ? 0 : -1; });
  }
  function paintDone() {
    const atEnd = !isBook || ch === lastCh;
    const read = isRead(null, kind, id);
    if (marked) {
      /* Typed and Read, as a quiet line (answer 7). */
      const t = typedRec();
      const w = t && Math.round(t.wpm || 0) ? ` · ${speedText(t.wpm, speedUnit())}` : "";
      let html = "";
      if (t) html += `<span class="reader__mark">${icon("check")}<span>Typed${w}</span></span>`;
      if (read) html += `<span class="reader__mark">${icon("book-open-check")}<span>Read</span></span>`;
      doneNote.hidden = !html;
      doneNote.innerHTML = html;
      clearTyped.hidden = !t;
      clearReadRow.hidden = !read;
      clearReadRow.classList.toggle("more-menu__item--rule", !t);
      return;
    }
    doneNote.hidden = !(read && atEnd);
    doneNote.innerHTML = read && atEnd ? `<span class="reader__mark">${icon("book-open-check")}<span>Read</span></span>` : "";
  }

  /* ── A book's chapters ── */
  function paintPager() {
    if (!pager) return;
    pager.querySelector(".reader__prev").disabled = ch <= 0;
    /* On the last chapter the button has nowhere to go, so its place says
       so (plans/small-details.md, number 15). */
    pager.querySelector(".reader__next").hidden = ch >= lastCh;
    pager.querySelector(".reader__fin").hidden = ch < lastCh;
    /* "3/18" to see, "Chapter 3 of 18" for a screen reader (the card rules of 9 December 2026). */
    pager.querySelector(".reader__count").textContent = `${Chap} ${ch + 1} of ${lastCh + 1}`;
    pager.querySelector(".reader__count-short").textContent = `${ch + 1}/${lastCh + 1}`;
    if (picker) picker.value = String(ch);
  }
  async function showChapter(next, at, cursor) {
    if (!isBook) return false;
    const c = Math.max(0, Math.min(lastCh, next));
    /* Back in the chapter the cursor is in, its place is marked again. */
    if (cursor === undefined) cursor = o.cursor && o.cursor.ch === c ? o.cursor : null;
    ch = c;
    loadingCh = c;
    chapterHead.textContent = o.book.chapters[c].title || `${Chap} ${c + 1}`;
    /* The chapter being typed is named in the practice page's title row
       already: its heading here is for a screen reader only. */
    chapterHead.classList.toggle("visually-hidden", o.quietChapter === c);
    paintPager();
    stopEnd();
    /* A long chapter keeps the window's height while its text comes, so
       the chapter buttons and the end controls under it are not in view
       to be pushed down when it arrives (release 285). */
    body.toggleAttribute("data-reserve", (o.book.chapters[c].n || 0) >= 12);
    body.innerHTML = `<p class="reader__status">Loading this ${chap}.</p>`;
    paras = [];
    let texts;
    try {
      texts = await o.book.load(c);
    } catch {
      texts = null;
    }
    if (destroyed || loadingCh !== c) return false;
    if (!texts) {
      body.innerHTML = `<p class="reader__status">This ${chap} did not load. Check your connection, then try again. <button type="button" class="btn btn--small" data-retry>Try again</button></p>`;
      body.querySelector("[data-retry]").addEventListener("click", () => showChapter(c, at, cursor));
      return false;
    }
    const list = chapterParas(texts, o.book.slug);
    /* Where typing stopped, when it is in this chapter: marked, and the
       place Type this book types from. */
    tpHere = typingIn(c, list);
    if (!cursor && tpHere) cursor = { ch: c, para: tpHere.para, part: 0, char: tpHere.char, atStart: false };
    paint(list, cursor);
    body.removeAttribute("data-reserve");
    if (o.onChapter) o.onChapter(c);
    if (at != null) goTo(at, false);
    return true;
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
  /* What covers the bottom of the window: a phone's tab bar, when it shows. */
  function bottomRoom() {
    const bar = document.querySelector(".tab-bar");
    const r = bar ? bar.getBoundingClientRect() : null;
    return (r && r.height && r.top < innerHeight ? innerHeight - r.top : 0) + 16;
  }
  /* The paragraph being read: the one alone, or the first whose end is
     below the top of the window. Its index in this chapter's list. */
  function placeIndex() {
    if (view === "paragraph") return cur;
    const els = body.querySelectorAll(".reader__para");
    if (!els.length) return 0;
    const line = topLine();
    let lo = 0, hi = els.length - 1, hit = els.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (els[mid].getBoundingClientRect().bottom > line) { hit = mid; hi = mid - 1; } else lo = mid + 1;
    }
    return hit;
  }
  function placeOf(i) {
    const p = paras[i];
    return isBook ? { ch, para: p ? p.idx : i, sig } : { para: i };
  }
  function placeNow() {
    if (!paras.length) return null;
    return placeOf(placeIndex());
  }
  /* The paragraph Type this book types from: the one being read. Type
     this book is a row of More, at the top of the page (the owner's
     request of 22 November 2026), so scrolling up to reach it must not
     move it: while the row of tools is in the window, the paragraph read
     last before it came into view holds. */
  let readIdx = null;
  function typeIndex() {
    if (view === "paragraph") return cur;
    return readIdx != null && readIdx < paras.length ? readIdx : placeIndex();
  }
  function noteRead() {
    const r = tools.getBoundingClientRect();
    if (!r.height || r.bottom <= topLine()) readIdx = placeIndex();
  }
  /* Type this book: from the paragraph being read. */
  function typeSpec(i) {
    const p = paras[i];
    if (!p) return isBook ? { ch, para: 0, page: 0, at: 0 } : { para: 0, at: 0 };
    /* The paragraph where typing stopped: from that very character. */
    if (isBook && tpHere && tpHere.para === p.idx) return { ch, para: p.idx, page: tpHere.page, at: tpHere.at };
    if (!isBook && itemHit && itemHit.para === i) return { para: i, at: itemSpot.offset };
    return isBook ? { ch, para: p.idx, page: p.page, at: p.parts[0].start } : { para: i, at: p.parts[0].start };
  }
  function paintType() {
    const spec = typeSpec(paras.length ? typeIndex() : 0);
    if (o.hrefFor) typeBtn.href = o.hrefFor(spec);
    const where = paras.length > 1 ? `, from ${unit} ${spec.para + 1}` : "";
    typeBtn.setAttribute("aria-label", `Type this ${NOUN[kind] || "text"}${where}`);
  }
  typeBtn.addEventListener("click", (e) => {
    if (!o.onTypeFrom || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    o.onTypeFrom(typeSpec(typeIndex()));
  });
  function tellPlace() {
    if (o.onPlace && paras.length) {
      const p = placeOf(placeIndex());
      o.onPlace({ ch: isBook ? ch : 0, para: p.para, view });
    }
  }
  function flush() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    if (!pending) return;
    const place = pending;
    pending = null;
    tellPlace();
    /* A one-paragraph text has no place to keep: only its read mark. */
    if (!isBook && paras.length < 2) return;
    saveReadPlace(kind, id, place);
  }
  function placeChanged() {
    if (destroyed || !paras.length) return;
    const place = placeNow();
    if (!place) return;
    pending = place;
    noteRead();
    paintType();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, SAVE_AFTER_MS);
  }
  let ticking = false;
  const scrolled = () => {
    if (ticking || view === "paragraph") return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; placeChanged(); });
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
    rove(i);
    if (focus) el.focus({ preventScroll: true });
  }

  /* ── One paragraph alone ── */
  function paintSingle() {
    root.dataset.view = view;
    markOne();
    single.hidden = view !== "paragraph";
    body.querySelectorAll(".reader__para").forEach((el, k) => {
      const on = view === "paragraph" && k === cur;
      el.classList.toggle("is-current", on);
      if (choosable()) {
        if (view === "paragraph") el.removeAttribute("aria-describedby");
        else el.setAttribute("aria-describedby", hint.id);
      }
    });
    if (view !== "paragraph") return;
    const n = paras.length;
    countOne.textContent = `${Unit} ${cur + 1} of ${n}${isBook ? `, ${chap} ${ch + 1}` : ""}`;
    fillOne.style.transform = `scaleX(${n ? (cur + 1) / n : 0})`;
    prevOne.disabled = cur <= 0 && (!isBook || ch <= 0);
    nextOne.disabled = cur >= n - 1 && (!isBook || ch >= lastCh);
  }
  /* Show paragraph `i` alone. */
  function showOne(i, { focus = false, announce = true } = {}) {
    if (!paras.length || !choosable()) return;
    flushIfChapter();
    view = "paragraph";
    cur = Math.max(0, Math.min(paras.length - 1, i));
    paintSingle();
    rove(cur);
    /* The paragraph in view, and the way back and forth under it,
       scrolling as little as that takes; the paragraph's top first. */
    const nav = single.getBoundingClientRect();
    const pEl = body.querySelector(`.reader__para[data-para="${cur}"]`);
    const pr = pEl ? pEl.getBoundingClientRect() : nav;
    if (pr.top < topLine()) scrollTo({ top: Math.max(0, pr.top + scrollY - topLine()), behavior: behavior() });
    else if (nav.bottom > innerHeight - bottomRoom()) scrollBy({ top: Math.min(nav.bottom - innerHeight + bottomRoom(), pr.top - topLine()), behavior: behavior() });
    if (focus) body.querySelector(`.reader__para[data-para="${cur}"]`).focus({ preventScroll: true });
    if (announce) say.textContent = countOne.textContent;
    placeChanged();
    watchEnd();
  }
  function flushIfChapter() { if (view === "chapter") flush(); }
  /* One press, one paragraph, every time (the owner's report of 8
     November 2026: the arrow keys had to be pressed twice). Three
     things could lose a press, and none does now:
     - focus left on the paragraph just hidden, which a browser may move
       to nothing in its own time; focus that was on the text, or on
       nothing, follows the paragraph shown instead;
     - a press while the next chapter loads, which found no paragraphs
       and did nothing; presses now wait their turn and each one counts;
     - a press while the reader is still opening on one paragraph alone
       (&view=paragraph), before that view was drawn; it now counts once
       the paragraph is there. */
  function focusFollows() {
    const a = document.activeElement;
    if (!a || a === document.body || a === document.documentElement || !a.isConnected) return true;
    if (body.contains(a)) return true;
    return !a.getClientRects().length;
  }
  let steps = Promise.resolve();
  function step(d) {
    steps = steps.then(() => stepNow(d)).catch((err) => console.error(err));
    return steps;
  }
  async function stepNow(d) {
    if (destroyed) return;
    if (view !== "paragraph" && openingOne) await opened;
    if (view !== "paragraph" || !paras.length) return;
    const follow = focusFollows();
    const n = cur + d;
    if (n >= 0 && n < paras.length) { showOne(n, { focus: follow }); return; }
    if (!isBook) return;
    if (d > 0 && ch < lastCh) { if (await showChapter(ch + 1, null)) showOne(0, { focus: follow }); }
    else if (d < 0 && ch > 0) { if (await showChapter(ch - 1, null)) showOne(paras.length - 1, { focus: follow }); }
  }
  /* Back to the whole chapter, at the paragraph that was alone. */
  function showAll({ focus = true } = {}) {
    if (view !== "paragraph") return;
    view = "chapter";
    paintSingle();
    const el = body.querySelector(`.reader__para[data-para="${cur}"]`);
    if (el) {
      el.scrollIntoView({ block: "start", behavior: "auto" });
      rove(cur);
      if (focus) el.focus({ preventScroll: true });
    }
    say.textContent = `The whole ${isBook ? chap : NOUN[kind] || "text"}, at ${unit} ${cur + 1}.`;
    pending = placeOf(cur);
    readIdx = cur;
    paintType();
    flush();
    watchEnd();
  }
  prevOne.addEventListener("click", () => step(-1));
  nextOne.addEventListener("click", () => step(1));
  allBtn.addEventListener("click", () => showAll());
  /* Choosing a paragraph: a click or a tap on it (not the end of a
     selection), or Enter on it. */
  /* A tap that ends a selection, or that only takes one away, is not a
     choice of paragraph (notes/reading-features-plan.md, D1): nor is a
     tap on a highlight, which opens it (highlights/reader-hl.js). */
  let hadSelection = false;
  body.addEventListener("pointerdown", () => {
    const sel = typeof getSelection === "function" ? getSelection() : null;
    hadSelection = !!(sel && !sel.isCollapsed && String(sel).trim());
  });
  body.addEventListener("click", (e) => {
    if (hlApi && hlApi.tap(e)) return;
    if (view !== "chapter" || !choosable()) return;
    const el = e.target.closest && e.target.closest(".reader__para");
    if (!el || e.target.closest("a, button")) return;
    const sel = typeof getSelection === "function" ? getSelection() : null;
    if (sel && !sel.isCollapsed && String(sel).trim()) return;
    if (hadSelection || (hlApi && hlApi.busy())) { hadSelection = false; return; }
    showOne(Number(el.dataset.para), { focus: true });
  });
  body.addEventListener("keydown", (e) => {
    const el = e.target.closest && e.target.closest(".reader__para");
    if (!el || e.ctrlKey || e.metaKey || e.altKey || view !== "chapter" || !choosable()) return;
    const i = Number(el.dataset.para);
    const move = (k) => {
      const t = body.querySelector(`.reader__para[data-para="${k}"]`);
      if (!t) return;
      e.preventDefault();
      rove(k);
      t.focus({ preventScroll: true });
      t.scrollIntoView({ block: "nearest", behavior: behavior() });
    };
    if (e.key === "Enter") { e.preventDefault(); showOne(i, { focus: true }); }
    else if (e.key === "ArrowDown" || ((e.key === "j" || e.key === "J") && !singleKeyOff())) move(i + 1);
    else if (e.key === "ArrowUp" || ((e.key === "k" || e.key === "K") && !singleKeyOff())) move(i - 1);
  });
  body.addEventListener("focusin", (e) => {
    const el = e.target.closest && e.target.closest(".reader__para");
    if (el && choosable()) rove(Number(el.dataset.para));
  });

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
    if (view === "paragraph" && cur !== paras.length - 1) return;
    if (isRead(null, kind, id) || typeof IntersectionObserver === "undefined") return;
    endObs = new IntersectionObserver((entries) => {
      const on = entries.some((e) => e.isIntersecting);
      clearTimeout(readTimer);
      readTimer = 0;
      if (!on) return;
      readTimer = setTimeout(() => {
        if (destroyed) return;
        if (view === "paragraph" && cur !== paras.length - 1) return;
        const last = paras.length - 1;
        markRead(kind, id, isBook ? { ch, para: paras[last] ? paras[last].idx : 0, sig } : { para: Math.max(0, last) });
        stopEnd();
        paintDone();
        if (o.onRead) o.onRead();
      }, READ_AFTER_MS);
    });
    endObs.observe(end);
  }

  /* ── Zen reading ── */
  const html = document.documentElement;
  let fullscreenByUs = false;
  function inZen() { return html.hasAttribute("data-zen"); }
  function paintZen() {
    zenBtn.setAttribute("aria-pressed", inZen() ? "true" : "false");
  }
  /* The clear band at the top of a phone's screen in Zen (reader.css,
     .zen-band): one element on the page, kept after Zen ends; CSS shows
     it only in Zen on a phone. */
  function zenBand() {
    if (document.querySelector(".zen-band")) return;
    const band = document.createElement("div");
    band.className = "zen-band";
    band.setAttribute("aria-hidden", "true");
    document.body.append(band);
  }
  /* Zen may already be on, from the early script (partials/read/early.njk). */
  zenBand();
  function enterZen({ fullscreen = true, quiet = false, remember = true } = {}) {
    zenBand();
    html.setAttribute("data-zen", "");
    showExit(true);
    if (remember) rememberZen(true);
    paintZen();
    if (fullscreen && html.requestFullscreen && !document.fullscreenElement) {
      try {
        const pr = html.requestFullscreen({ navigationUI: "hide" });
        fullscreenByUs = true;
        if (pr && pr.catch) pr.catch(() => { fullscreenByUs = false; });
      } catch { fullscreenByUs = false; }
    }
    if (!quiet) {
      say.textContent = "Zen: only the text shows. Press Escape to leave.";
      if (root.contains(document.activeElement) && tools.contains(document.activeElement)) zenExit.focus({ preventScroll: true });
    }
  }
  function leaveZen({ remember = true, focus = true } = {}) {
    if (!inZen()) return;
    html.removeAttribute("data-zen");
    html.removeAttribute("data-zen-awake");
    if (remember) rememberZen(false);
    paintZen();
    if (document.fullscreenElement && document.exitFullscreen) {
      fullscreenByUs = false;
      document.exitFullscreen().catch(() => {});
    }
    say.textContent = "Zen is off.";
    /* Zen's own row is in More, which is closed: focus goes to More. */
    if (focus && (document.activeElement === zenExit || document.activeElement === document.body)) moreBtn.focus({ preventScroll: true });
  }
  zenBtn.addEventListener("click", () => { if (inZen()) leaveZen(); else enterZen(); });
  zenExit.addEventListener("click", () => leaveZen());
  /* The browser's own way out of the full screen (Escape, which the
     page never hears) leaves Zen reading too. */
  const fsChange = () => { if (!document.fullscreenElement && fullscreenByUs) { fullscreenByUs = false; leaveZen(); } };
  document.addEventListener("fullscreenchange", fsChange);
  /* The X: shown (data-zen-awake) as Zen begins and whenever the reader
     scrolls up, gone when they scroll down. Only a scroll the person
     made counts, one within a second of a wheel, a touch, a key or a
     press: the reader's own scroll to the place it opens at hides
     nothing. */
  let lastY = scrollY, lastInput = 0;
  function showExit(on) {
    lastY = scrollY;
    html.toggleAttribute("data-zen-awake", !!on);
  }
  const moved = () => { lastInput = performance.now(); };
  const MOVES = ["wheel", "touchmove", "keydown", "pointerdown"];
  for (const t of MOVES) addEventListener(t, moved, { passive: true, capture: true });
  const zenScrolled = () => {
    if (!inZen()) return;
    const y = scrollY, dy = y - lastY;
    if (Math.abs(dy) < 8 && y > 0) return;
    lastY = y;
    if (performance.now() - lastInput > 1000) return;
    html.toggleAttribute("data-zen-awake", dy < 0 || y <= 0);
  };
  addEventListener("scroll", zenScrolled, { passive: true });
  /* Read on a book's page opens the reader in Zen (o.zen, from &zen=1;
     the owner's request of 22 November 2026), without making Zen the
     reader's choice on this device. */
  if (o.zen) enterZen({ fullscreen: false, quiet: true, remember: false });
  else if (zenRemembered()) enterZen({ fullscreen: false, quiet: true });
  paintZen();

  /* ── Keys: Escape leaves Zen reading; Z enters it; the arrow keys, J
     and K move through the paragraphs one at a time. In the capture
     phase on the window, so Escape is this before it is anything else
     on the page (Read on the practice page closes on Escape). ── */
  const onKey = (e) => {
    if (destroyed || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    /* A dialog, a menu, a field, and the highlight bar (a toolbar,
       whose arrow keys move between its buttons) keep their own keys. */
    if (t && t.closest && t.closest("dialog, [role='dialog'], [role='menu'], [role='toolbar'], [role='radiogroup'], input, textarea, select, [contenteditable='true']")) return;
    /* More keeps its own keys while it is open (Escape closes it). */
    if (!menu.hidden && t && t.closest && t.closest(".reader__more-wrap")) return;
    /* Highlights' keys first (H, N, S, and Escape while selecting). */
    if (hlApi && hlApi.key(e)) return;
    if (e.key === "Escape" && inZen()) { e.preventDefault(); e.stopImmediatePropagation(); leaveZen(); return; }
    if ((e.key === "z" || e.key === "Z") && !singleKeyOff() && !e.repeat) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (inZen()) leaveZen(); else enterZen();
      return;
    }
    if (view !== "paragraph" && !openingOne) return;
    /* One paragraph alone is one Escape from the whole chapter (on the
       practice page, a second Escape goes back to the typing). */
    if (e.key === "Escape") { if (view !== "paragraph") return; e.preventDefault(); e.stopImmediatePropagation(); showAll(); return; }
    const next = e.key === "ArrowRight" || ((e.key === "j" || e.key === "J") && !singleKeyOff());
    const prev = e.key === "ArrowLeft" || ((e.key === "k" || e.key === "K") && !singleKeyOff());
    if (!next && !prev) return;
    e.preventDefault(); e.stopImmediatePropagation();
    step(next ? 1 : -1);
  };
  addEventListener("keydown", onKey, true);

  /* ── Tools ── */
  async function changeChapter(c) {
    const wasOne = view === "paragraph";
    view = "chapter";
    if (await showChapter(c, null)) {
      if (wasOne) showOne(0); else { paintSingle(); scrollTop(); placeChanged(); }
    }
  }
  if (picker) picker.addEventListener("change", () => changeChapter(Number(picker.value) || 0));
  function scrollTop() {
    const top = root.getBoundingClientRect().top + scrollY - topLine();
    if (root.getBoundingClientRect().top < topLine()) scrollTo({ top: Math.max(0, top), behavior: behavior() });
  }
  if (pager) {
    pager.querySelector(".reader__prev").addEventListener("click", () => changeChapter(ch - 1));
    pager.querySelector(".reader__next").addEventListener("click", () => changeChapter(ch + 1));
  }

  /* ── Swipe to turn the page (util/page-swipe.js) ──
     A swipe does what the view's own Next and Previous do: one
     paragraph alone, the next or previous paragraph, on into the
     chapters either side (the arrow keys' step); the whole chapter, the
     next or previous chapter (the pager); past a text's own chapters,
     or for a text of one, the next or previous text in its list. */
  function swipeTo(d) {
    if (destroyed || !paras.length || openingOne) return null;
    if (view === "paragraph") {
      const more = d > 0 ? cur < paras.length - 1 || (isBook && ch < lastCh) : cur > 0 || (isBook && ch > 0);
      return more ? "paragraph" : null;
    }
    if (several && (d > 0 ? ch < lastCh : ch > 0)) return "chapter";
    return (d > 0 ? sibs.next : sibs.prev) ? "text" : null;
  }
  const swiper = swipePages(article, {
    can: (d) => !!swipeTo(d),
    go: (d) => {
      const to = swipeTo(d);
      if (to === "paragraph") return step(d);
      if (to === "chapter") return changeChapter(ch + d);
      if (to === "text") { flush(); location.assign((d > 0 ? sibs.next : sibs.prev).href); return "leave"; }
      return null;
    },
    movers: (d) => {
      const to = swipeTo(d);
      if (view === "paragraph") return [body];
      if (to === "text") return [article];
      return [chapterHead, body];
    },
    blocked: () => !!(hlApi && hlApi.busy()),
    /* Anywhere in the page's main part, so a short paragraph alone
       leaves no dead space under it. */
    zone: document.getElementById("main"),
  });

  /* ── Open ── */
  /* Where typing stopped in an item, as a paragraph and a character. */
  const itemHit = itemSpot && o.doc ? locate(o.doc.paras || [], itemSpot.offset) : null;
  const saved = readPlace(null, kind, id, sig);
  /* Typing that stopped later than the reading did: the reader opens at
     it. The same when the address names a chapter and no paragraph (the
     practice page's way back) and typing stopped in that chapter. */
  const readAt = (readRecord(null, kind, id) || {}).at || "";
  const typedAt = bookTp ? bookTp.at : itemSpot ? itemSpot.at || "" : "";
  const typingNewer = !!typedAt && (!saved || typedAt > readAt);
  let open = o.open || (typingNewer ? null : saved) || { ch: 0, para: 0 };
  let toTyping = false;
  if (isBook && typing && typingChapter() >= 0) {
    if (o.open ? o.open.para == null && (o.open.ch || 0) === typingChapter() : typingNewer) { open = { ch: typingChapter(), para: 0 }; toTyping = true; }
  } else if (!isBook && itemHit && !o.open && typingNewer) { open = { para: itemHit.para }; }
  /* Opening on one paragraph alone: true until it is drawn. */
  let openingOne = o.view === "paragraph";
  const opened = (async () => {
    let i = 0;
    if (isBook) {
      const c = Math.max(0, Math.min(lastCh, open.ch || 0));
      await showChapter(c, null, o.cursor && o.cursor.ch === c ? o.cursor : undefined);
      i = Math.max(0, paras.findIndex((p) => p.idx === (toTyping && tpHere ? tpHere.para : open.para || 0)));
    } else {
      paint((o.doc && o.doc.paras) || [], o.cursor || (itemHit && !(itemSpot.offset <= 0) ? { ...itemHit, atStart: false } : null));
      i = Math.max(0, Math.min(paras.length - 1, open.para || 0));
    }
    if (o.view === "paragraph" && choosable()) showOne(i, { focus: !!o.focusOpen, announce: false });
    else {
      paintSingle();
      if (i > 0 || o.focusOpen) goTo(i, !!o.focusOpen);
      else rove(0);
    }
    paintType();
  })().finally(() => { openingOne = false; });

  /* Highlights and notes: loaded once the text is drawn, so the first
     paint never waits for them. */
  const hlHost = {
    root, body, tools, hlBtn, kind, id, isBook, unit,
    book: o.book || null, doc: o.doc || null, title, byline,
    findHighlight: o.findHighlight || null,
    say: (msg) => { say.textContent = ""; setTimeout(() => { say.textContent = msg; }, 30); },
    chapter: () => ch,
    paras: () => paras,
    view: () => view,
    current: () => cur,
    focusedPara: () => {
      const a = document.activeElement;
      const el = a && a.closest ? a.closest(".reader__para") : null;
      if (el && body.contains(el)) return Number(el.dataset.para);
      const roving = body.querySelector('.reader__para[tabindex="0"]');
      return view === "paragraph" ? cur : roving ? Number(roving.dataset.para) : placeIndex();
    },
    goTo: (i, focus) => { if (view === "paragraph") showOne(i, { focus, announce: false }); else goTo(i, focus); },
    showChapter: async (c) => { if (!isBook || c === ch) return true; const wasOne = view === "paragraph"; view = "chapter"; const ok = await showChapter(c, null); if (ok) { paintSingle(); if (wasOne) showOne(0, { announce: false }); placeChanged(); } return ok; },
    flush,
  };
  /* The note that a swipe turns the page, once on a touch screen. */
  Promise.all([opened, sibsReady]).then(() => { if (!destroyed) swiper.hint(article.querySelector(".reader__pager")); }).catch(() => {});
  if (o.highlights !== false) {
    opened.then(() => import("../highlights/reader-hl.js")).then((m) => {
      if (destroyed) return;
      hlApi = m.attachReader(hlHost);
    }).catch((err) => { console.error(err); hlBtn.disabled = true; });
  }

  return {
    el: root,
    opened,
    get chapter() { return ch; },
    get view() { return view; },
    place: () => placeNow(),
    flush,
    destroy() {
      if (destroyed) return;
      flush();
      destroyed = true;
      markOne();
      stopEnd();
      swiper.destroy();
      /* Zen reading belongs to the reader: it goes with it, and stays
         remembered for the next time. */
      leaveZen({ remember: false, focus: false });
      html.removeAttribute("data-zen-awake");
      removeEventListener("scroll", scrolled);
      removeEventListener("pagehide", leave);
      removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", outside, true);
      removeEventListener("scroll", zenScrolled);
      for (const t of MOVES) removeEventListener(t, moved, { capture: true });
      if (hlApi) { hlApi.destroy(); hlApi = null; }
      document.removeEventListener("visibilitychange", hidden);
      document.removeEventListener("fullscreenchange", fsChange);
      host.replaceChildren();
    },
  };
}
