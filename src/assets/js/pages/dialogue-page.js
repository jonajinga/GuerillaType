/* The dialogue page (release 267; plans/dialogue.md, DL2;
   src/dialogue.njk): the list of works runs on the shared list controls
   (util/list-controls.js), and a work opens in the page when the address
   names it, #w=<slug>, with #w=<slug>&x=<c>.<p> (or <c>.<p>:<k>, a piece of a long paragraph) for one exchange (the
   typing test's Back to dialogue).

   A work's exchanges come from the file that holds its locations
   (engine/dialogue.js, dialogueWork) and their words from the work's own
   chapter files, PAGE exchanges at a time (passageOf reads the outline
   and the part that holds a chapter, each fetched once), so a work of
   thousands of exchanges costs only what is shown. Each row is the
   exchange's opening sentence, whole (openingSentence: text is never cut
   off), its length, and Type, which opens it in the typing test as
   Dialogue mode does (?mode=dialogue&did=<id>&from=dialogue). The rows
   sit under their chapters' titles, and Chapters lists every chapter
   with its count, each a link to its first exchange. */
import { mountListControls, foldsFollowFilters } from "../util/list-controls.js";
import { dialogueWork, dialogueOutline, dialogueExchanges, dialogueIdOf, dialogueChars, passageOf, openingSentence } from "../engine/dialogue.js";

const PAGE = 25;
const SLUG = /^[a-z0-9-]{1,120}$/;
const fmt = (n) => Number(n).toLocaleString("en-US");
const $ = (id) => document.getElementById(id);
const baseTitle = document.title;

const root = document.querySelector('[data-lc="dialogue"]');
const results = document.querySelector(".dlg-all [data-lc-results]");
if (root && results) {
  mountListControls({ root, results, onRender: foldsFollowFilters(root, results) });
}

/* Random: a passage by the mode's own fair pick, at the length the
   person last chose there. */
const random = $("dialogue-random");
if (random) random.addEventListener("click", () => { location.href = "/practice/?mode=dialogue"; });

const all = $("dlg-all"), view = $("dlg-work"), list = $("dlg-list"), status = $("dlg-status");
const before = $("dlg-before"), after = $("dlg-after");
const titleEl = $("dlg-work-title"), lineEl = $("dlg-work-line");
const chapters = $("dlg-chapters"), chapterList = $("dlg-chapter-list");

/* What the address asks for: { slug, ch, x } or null. */
function wanted() {
  const h = new URLSearchParams(location.hash.slice(1));
  const slug = h.get("w");
  if (!slug || !SLUG.test(slug)) return null;
  const x = /^(\d+)\.(\d+)(?::(\d+))?$/.exec(h.get("x") || "");
  const ch = /^\d+$/.test(h.get("ch") || "") ? Number(h.get("ch")) : null;
  return { slug, ch, x: x ? { c: Number(x[1]), p: Number(x[2]), k: x[3] ? Number(x[3]) : 0 } : null };
}

let shown = null; /* { slug, work, ex, from, to, outline } */
let busy = 0;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function showList(focusSlug) {
  shown = null;
  view.hidden = true;
  all.hidden = false;
  list.textContent = "";
  status.textContent = "";
  document.title = baseTitle;
  if (focusSlug) {
    const a = all.querySelector(`[data-dlg-work="${focusSlug}"]`);
    if (a) {
      const fold = a.closest("details");
      if (fold && !fold.open) fold.open = true;
      a.focus();
    }
  }
}

/* The chapter's title, as the work's outline gives it. */
function chapterTitle(c) {
  const info = shown && shown.outline && shown.outline.chapters && shown.outline.chapters[c];
  return (info && String(info.title || "").trim()) || "Untitled chapter";
}

/* A chapter's box in the list: its title and the list of its rows. Rows
   are added in order, so a chapter's box is the first or the last. */
function chapterBox(c, atStart) {
  const boxes = list.querySelectorAll(".dlg-chapter");
  const edge = atStart ? boxes[0] : boxes[boxes.length - 1];
  if (edge && Number(edge.dataset.c) === c) return edge.querySelector("ol");
  const box = el("section", "dlg-chapter");
  box.dataset.c = String(c);
  const id = `dlg-ch-${c}`;
  box.setAttribute("aria-labelledby", id);
  const h = el("h3", "dlg-chapter__title", chapterTitle(c));
  h.id = id;
  const ol = el("ol", "lib-list dlg-rows");
  box.append(h, ol);
  if (atStart) list.prepend(box); else list.append(box);
  return ol;
}

/* Where an exchange is: its first passage's chapter and paragraph, and
   the piece of a long paragraph after the first (":k", release 266), as
   the address names it (&x=) and as its row's id. */
const xOf = (t) => `${t.c}.${t.p}${t.k ? `:${t.k}` : ""}`;
const rowId = (e) => `x-${xOf(e.parts[0]).replace(/[.:]/g, "-")}`;

/* One exchange's row, from its passages' words. */
function row(work, e, passages) {
  const li = el("li", "lib-item dlg-row");
  const first = e.parts[0];
  const id = dialogueIdOf(work.s, first);
  li.id = rowId(e);
  li.dataset.x = xOf(first);
  const main = el("div", "lib-item__main");
  const ok = passages.every(Boolean);
  const words = el("p", "dlg-row__words", ok ? openingSentence(passages[0].text[0]) : "The words of this conversation did not load.");
  words.id = `xw-${rowId(e).slice(2)}`;
  main.append(words);
  if (ok) {
    const chars = passages.reduce((n, p, i) => n + dialogueChars(p.text) + (i ? 1 : 0), 0);
    /* A long paragraph's pieces (release 266) are one paragraph. */
    const paras = new Set(e.parts.flatMap((t) => Array.from({ length: t.n }, (_, i) => `${t.c}.${t.p + i}`))).size;
    const bits = [`${fmt(chars)} characters`, paras === 1 ? "1 paragraph" : `${fmt(paras)} paragraphs`];
    if (e.parts.length > 1) bits.push(`in ${e.parts.length} parts`);
    main.append(el("p", "lib-item__line dlg-row__line", bits.join(" · ")));
  }
  const a = el("a", "btn btn--small lib-item__type", "Type");
  a.href = `/practice/?mode=dialogue&did=${encodeURIComponent(id)}&from=dialogue`;
  a.setAttribute("aria-describedby", words.id);
  li.append(main, a);
  return li;
}

/* The words of exchanges [from, to): every part of each, in order. */
async function wordsOf(work, exchanges) {
  return Promise.all(exchanges.map((e) => Promise.all(e.parts.map((t) => passageOf(work, t).catch(() => null)))));
}

async function draw(from, to, atStart) {
  const s = shown;
  const slice = s.ex.slice(from, to);
  const my = ++busy;
  status.textContent = "Loading the conversations.";
  const words = await wordsOf(s.work, slice);
  if (my !== busy || shown !== s) return false;
  const failed = words.filter((w) => !w.every(Boolean)).length;
  if (atStart) {
    for (let i = slice.length - 1; i >= 0; i--) chapterBox(slice[i].c, true).prepend(row(s.work, slice[i], words[i]));
  } else {
    slice.forEach((e, i) => chapterBox(e.c, false).append(row(s.work, e, words[i])));
  }
  status.textContent = failed === slice.length ? "The conversations did not load. Check your connection, then open the work again." : "";
  before.hidden = s.from <= 0;
  after.hidden = s.to >= s.ex.length;
  if (!after.hidden) $("dlg-next").textContent = `Show ${fmt(Math.min(PAGE, s.ex.length - s.to))} more`;
  return true;
}

function fillChapters(work, ex) {
  chapterList.textContent = "";
  const counts = new Map();
  for (const e of ex) counts.set(e.c, (counts.get(e.c) || 0) + 1);
  chapters.hidden = counts.size < 2;
  chapters.open = false;
  for (const [c, n] of counts) {
    const li = el("li", "dlg-chapters__item");
    const a = el("a", "dlg-chapters__link", chapterTitle(c));
    a.href = `#w=${work.s}&ch=${c}`;
    li.append(a, el("span", "dlg-chapters__n", ` · ${fmt(n)} ${n === 1 ? "conversation" : "conversations"}`));
    chapterList.append(li);
  }
}

async function openWork(want) {
  const same = shown && shown.slug === want.slug;
  all.hidden = true;
  view.hidden = false;
  if (!same) {
    shown = null;
    list.textContent = "";
    titleEl.textContent = "";
    lineEl.textContent = "";
    chapters.hidden = true;
    before.hidden = after.hidden = true;
    status.textContent = "Loading the work.";
    let work = null, outline = null;
    try {
      work = await dialogueWork(want.slug);
      if (work) outline = await dialogueOutline(work.s);
    } catch { work = work || null; }
    const now = wanted();
    if (!now || now.slug !== want.slug) return;
    const ex = work ? dialogueExchanges(work) : [];
    if (!work || !ex.length) {
      status.textContent = work ? "This work has no conversations." : "That work did not load. Check your connection, then try again.";
      return;
    }
    shown = { slug: want.slug, work, ex, from: 0, to: 0, outline };
    titleEl.textContent = work.t;
    document.title = `${work.t} · ${baseTitle}`;
    const home = work.k === "story" ? `/stories/${work.s}/` : `/library/${work.s}/`;
    lineEl.textContent = `${work.a} · ${fmt(ex.length)} ${ex.length === 1 ? "conversation" : "conversations"} · `;
    const read = el("a", "", work.k === "story" ? "Read the story" : "Read the book");
    read.href = home;
    lineEl.append(read);
    fillChapters(work, ex);
  }
  const s = shown;
  /* Where to start: the exchange named, or a chapter's first, or the
     work's first. */
  let at = 0;
  if (want.x) {
    const has = (exact) => (e) => e.parts.some((t) => t.c === want.x.c && t.p === want.x.p && (!exact || (t.k || 0) === want.x.k));
    let i = s.ex.findIndex(has(true));
    if (i < 0) i = s.ex.findIndex(has(false));
    if (i >= 0) at = i;
  } else if (want.ch != null) {
    const i = s.ex.findIndex((e) => e.c === want.ch);
    if (i >= 0) at = i;
  }
  const inView = s.to > s.from && at >= s.from && at < s.to;
  if (!inView) {
    list.textContent = "";
    s.from = Math.max(0, at - (want.x ? at % PAGE : 0));
    s.to = Math.min(s.ex.length, s.from + PAGE);
    if (!(await draw(s.from, s.to, false))) return;
  }
  if (want.x || want.ch != null) {
    const e = s.ex[at];
    const target = want.x ? document.getElementById(rowId(e)) : list.querySelector(`.dlg-chapter[data-c="${e.c}"]`);
    if (target) {
      target.scrollIntoView({ block: "start" });
      const t = target.querySelector(".lib-item__type, h3");
      if (t) { if (t.tagName === "H3") t.tabIndex = -1; t.focus({ preventScroll: true }); }
    }
    if (chapters.open) chapters.open = false;
  } else {
    titleEl.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

$("dlg-next").addEventListener("click", async () => {
  const s = shown;
  if (!s) return;
  const from = s.to;
  s.to = Math.min(s.ex.length, s.to + PAGE);
  if (await draw(from, s.to, false)) {
    const e = s.ex[from];
    const link = e && document.querySelector(`#${rowId(e)} .lib-item__type`);
    if (link) link.focus();
  }
});
$("dlg-prev").addEventListener("click", async () => {
  const s = shown;
  if (!s) return;
  const to = s.from;
  s.from = Math.max(0, s.from - PAGE);
  const keep = document.getElementById(rowId(s.ex[to]));
  const y = keep ? keep.getBoundingClientRect().top : 0;
  if (await draw(s.from, to, true) && keep) {
    window.scrollBy(0, keep.getBoundingClientRect().top - y);
    const link = document.querySelector(`#${rowId(s.ex[s.from])} .lib-item__type`);
    if (link) link.focus({ preventScroll: true });
  }
});
/* All works: back where the list was, when the list is where the person
   came from; else the list itself. */
let cameFromList = false;
$("dlg-back").addEventListener("click", (ev) => {
  ev.preventDefault();
  if (cameFromList) history.back();
  else { const slug = shown && shown.slug; history.pushState(history.state, "", location.pathname + location.search); showList(slug); }
});
document.addEventListener("click", (ev) => {
  const a = ev.target.closest && ev.target.closest("[data-dlg-work], .dlg-chapters__link");
  if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
  if (a.matches("[data-dlg-work]")) { cameFromList = true; return; }
  /* A chapter replaces the place in the history, so All works and Back
     go back to the list in one step. */
  ev.preventDefault();
  try { history.replaceState(history.state, "", a.getAttribute("href")); } catch { location.hash = a.getAttribute("href"); return; }
  route();
});

function route() {
  const want = wanted();
  if (want) openWork(want).catch((e) => { console.warn("[dialogue]", e); status.textContent = "That work did not load. Check your connection, then try again."; });
  else { const slug = shown && shown.slug; cameFromList = false; showList(slug); }
}
window.addEventListener("hashchange", route);
if (wanted()) route();
