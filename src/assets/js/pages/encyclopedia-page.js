/* The 1911 encyclopedia, A to Z (release 264; notes/eb1911.md), on
   /library/encyclopedia/ and a page for each letter,
   /library/encyclopedia/<letter>/ since release 275
   (src/library-encyclopedia.njk), on the pattern of the dictionary's
   page (pages/dictionary-page.js). The first page has the letters and
   the search; a letter's page has that letter's articles, and a search
   from either finds an article of any letter.

   FILES   /data/eb1911/index.json, each letter's pages of the A to Z
           list as [first id, count]; /data/eb1911/az/<l>-<n>.json, a
           page of rows up to about 32 KB, [id, title, characters,
           sections, paragraphs]; /data/eb1911/t/<c>.json, only for a
           search, the rows of every article with a word in its title
           that starts with c (release 274: one file of every row was
           too much for a phone). Only one file is asked for at a time.
   PAGES   The list is a run of pages, each a <section> under its
           letter. Show more, or nearing the end, brings the next page
           of the letter; Show earlier articles the page above.
   FINDING An id's page is the last of its letter whose first id is not
           after it (the files are in id order). The address names the
           article at the top (#<id>), so Back returns to it and a link
           opens there; an id of another letter goes to that letter's
           page.
   SEARCH  Every word typed, capitals and accents aside, starts a word
           of a title: the first 200 matches, in order, with a count.
           The longest word typed picks the one file to read.
   MARKS   How much of each article is typed, from the typed marks the
           practice page keeps (profile.bookProgress["eb:<id>"]): a
           check when every paragraph is typed, its share when begun.
   TIMES   Each row's time to type is the person's own once they have a
           few runs (util/time-fill.js), 40 wpm until then.

   A row drawn here (rowHtml) is the markup of the template's row():
   change both. */

import { getActive } from "../profiles.js";
import { icon } from "../util/icons.js";
import { htmlEscape as esc } from "../util/dom.js";
import { typeTime, DEFAULT_WPM } from "../util/time-text.js";
import { speedNow, fillTimes } from "../util/time-fill.js";
import { ebWords } from "../eb1911/slug.js";

const root = document.getElementById("eb");
if (root) mount();

function mount() {
  const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const $ = (id) => document.getElementById(id);
  const list = $("eb-list"), main = list.parentElement;
  const before = $("eb-before"), after = $("eb-after");
  const status = $("eb-status"), empty = $("eb-empty");
  const input = $("eb-q");
  const fmt = (n) => Number(n).toLocaleString("en-US");
  /* The page's own letter, none on the page that opens the encyclopedia
     (release 275): its list is that letter's pages, and the other
     letters are links to pages of their own. */
  const mine = root.dataset.letter || "";
  const letters = [...document.querySelectorAll("#eb-index .dict-index__a[data-count]")].map((a) => ({ l: a.dataset.letter, pages: Number(a.dataset.pages), a }));
  const letterOf = new Map(letters.map((L) => [L.l, L]));
  const allPages = letters.filter((L) => L.l === mine).flatMap((L) => Array.from({ length: L.pages }, (_, n) => ({ l: L.l, n })));
  const pageIx = (l, n) => allPages.findIndex((p) => p.l === l && p.n === n);

  /* ---- the files, one at a time ---- */
  let chain = Promise.resolve();
  const files = new Map();
  function one(url) {
    if (!files.has(url)) {
      const p = chain.then(() => fetch(url, { cache: "default" })).then((r) => {
        if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
        return r.json();
      });
      chain = p.catch(() => {});
      p.catch(() => files.delete(url));
      files.set(url, p);
    }
    return files.get(url);
  }
  const index = () => one("/data/eb1911/index.json");
  const pageOf = (l, n) => one(`/data/eb1911/az/${l}-${n}.json`);

  /* ---- the marks ---- */
  let progress = {};
  function readMarks() {
    const bp = (getActive() || {}).bookProgress || {};
    progress = {};
    let typed = 0, begun = 0;
    for (const [slug, rec] of Object.entries(bp)) {
      if (!slug.startsWith("eb:") || !rec || !rec.typed) continue;
      const n = Object.keys(rec.typed).length;
      if (!n) continue;
      progress[slug.slice(3)] = n;
    }
    for (const el of list.querySelectorAll(".eb-row")) markRow(el);
    /* The counts over every article typed or begun, from the marks
       alone: an article's paragraph count is on its row, so a mark
       whose row is not drawn counts as begun until it is. */
    for (const [id, n] of Object.entries(progress)) {
      const el = document.getElementById(`a-${id}`);
      const total = el ? Number(el.dataset.paras) || 0 : 0;
      if (total && n >= total) typed++; else begun++;
    }
    $("eb-typed").textContent = fmt(typed);
    $("eb-begun").textContent = fmt(begun);
  }
  const DONE = `<span class="lib-item__mark lib-item__mark--done" role="img" aria-label="Typed" data-tip="You typed this article to its end">${icon("check")}</span>`;
  function markRow(li) {
    const marks = li.querySelector(".lib-item__marks");
    if (!marks) return;
    const n = progress[li.dataset.id] || 0;
    const total = Number(li.dataset.paras) || 0;
    const html = !n ? "" : total && n >= total ? DONE : `<span class="eb-row__pct" data-tip="Typed so far">${Math.min(99, Math.floor((n / Math.max(1, total)) * 100))}%</span>`;
    if (marks.innerHTML !== html) marks.innerHTML = html;
  }

  /* ---- rows ---- */
  const speed = speedNow();
  function rowHtml([id, title, chars, sections, paras]) {
    const t = typeTime(chars, speed.wpm || DEFAULT_WPM);
    return `<li class="lib-item dict-row eb-row" id="a-${esc(id)}" data-id="${esc(id)}" data-chars="${chars}" data-paras="${paras}">`
      + `<div class="lib-item__main"><p class="dict-row__head"><a class="dict-row__w eb-row__t" id="t-${esc(id)}" href="/read/?eb=${esc(id)}">${esc(title)}</a></p>`
      + `<p class="lib-item__line eb-row__meta"><span class="time-est__type" data-time-type data-time-chars="${chars}">${esc(t)}</span>${sections > 1 ? ` · ${sections} sections` : ""}</p></div>`
      + `<span class="lib-item__marks"></span>`
      + `<a class="btn btn--small lib-item__type" href="/practice/?book=eb:${esc(id)}&amp;ch=0&amp;p=p0" aria-describedby="t-${esc(id)}">Type</a></li>`;
  }
  function sectionHtml(l, n, rows, withHead) {
    const head = withHead ? `<h2 class="dict-letter" id="eb-letter-${l}">${l.toUpperCase()}</h2>` : "";
    return `<section class="dict-page" data-letter="${l}" data-n="${n}"${withHead ? ` aria-labelledby="eb-letter-${l}"` : ` aria-label="${l.toUpperCase()}, continued"`}>${head}<ul class="lib-list dict-rows">${rows.map(rowHtml).join("")}</ul></section>`;
  }
  const shown = () => [...list.querySelectorAll(".dict-page")].map((s) => ({ l: s.dataset.letter, n: Number(s.dataset.n), s }));
  function paint(scope) {
    fillTimes(scope);
    for (const el of scope.querySelectorAll(".eb-row")) markRow(el);
  }

  /* The first page, whole: the HTML holds its first screen. */
  async function fillFirst() {
    const s = list.querySelector(".dict-page");
    if (!s) return;
    const rows = await pageOf(s.dataset.letter, Number(s.dataset.n));
    const ul = s.querySelector("ul");
    const have = ul.children.length;
    if (rows.length > have) ul.insertAdjacentHTML("beforeend", rows.slice(have).map(rowHtml).join(""));
    paint(s);
  }

  /* Draw one page in place of the list, or after or before it. */
  async function showPage(l, n, how = "replace") {
    const rows = await pageOf(l, n);
    const html = sectionHtml(l, n, rows, n === 0 || how === "replace");
    if (how === "replace") list.innerHTML = html;
    else if (how === "after") list.insertAdjacentHTML("beforeend", html);
    else {
      const y = window.scrollY, h = document.documentElement.scrollHeight;
      list.insertAdjacentHTML("afterbegin", html);
      window.scrollTo(0, y + document.documentElement.scrollHeight - h);
    }
    const s = how === "before" ? list.firstElementChild : list.lastElementChild;
    paint(s);
    edges();
    return s;
  }
  function edges() {
    const p = shown();
    if (!p.length || searching) { before.hidden = true; after.hidden = true; return; }
    before.hidden = pageIx(p[0].l, p[0].n) <= 0;
    after.hidden = pageIx(p[p.length - 1].l, p[p.length - 1].n) >= allPages.length - 1;
  }
  let busy = false;
  async function more() {
    if (busy || searching) return;
    const p = shown();
    if (!p.length) return;
    const i = pageIx(p[p.length - 1].l, p[p.length - 1].n);
    if (i < 0 || i >= allPages.length - 1) return;
    busy = true;
    try { await showPage(allPages[i + 1].l, allPages[i + 1].n, "after"); } catch { status.textContent = "The next articles did not load. Check your connection and press Show more."; }
    busy = false;
  }
  async function earlier() {
    if (busy || searching) return;
    const p = shown();
    const i = p.length ? pageIx(p[0].l, p[0].n) : -1;
    if (i <= 0) return;
    busy = true;
    try { await showPage(allPages[i - 1].l, allPages[i - 1].n, "before"); } catch { status.textContent = "The earlier articles did not load. Check your connection and try again."; }
    busy = false;
  }
  $("eb-next").addEventListener("click", more);
  $("eb-prev").addEventListener("click", earlier);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) more(); }, { rootMargin: "800px 0px" }).observe(after);
  }

  /* ---- going to an article or a letter ---- */
  async function goTo(id, { focus = false } = {}) {
    const l = id[0];
    if (!letterOf.has(l)) return false;
    /* An address from before the letters had pages of their own, or an
       article of another letter: that letter's page, at the article. */
    if (l !== mine) { location.replace(`/library/encyclopedia/${l}/#${id}`); return true; }
    const idx = await index();
    const pages = (idx.l && idx.l[l]) || [];
    let n = 0;
    pages.forEach(([first], k) => { if (first <= id) n = k; });
    let el = document.getElementById(`a-${id}`);
    if (!el) { await showPage(l, n); el = document.getElementById(`a-${id}`); }
    main.removeAttribute("data-wait");
    if (!el) return false;
    el.scrollIntoView({ block: "start" });
    if (focus) { el.tabIndex = -1; el.focus({ preventScroll: true }); }
    return true;
  }
  /* ---- search ---- */
  let searching = false;
  let savedList = null;
  function clearSearch() {
    if (!searching) return;
    searching = false;
    root.removeAttribute("data-found");
    empty.hidden = true;
    status.textContent = "";
    if (savedList != null) { list.innerHTML = savedList; savedList = null; paint(list); }
    edges();
  }
  let timer = 0, ask = 0;
  async function search() {
    const words = ebWords(input.value);
    if (!words.length) { clearSearch(); return; }
    const mine = ++ask;
    if (!searching) { savedList = list.innerHTML; searching = true; }
    /* The file of the longest word's first character; none when no
       title has a word that starts with it. */
    const key = words.reduce((a, b) => (b.length > a.length ? b : a))[0];
    let rows;
    try {
      const idx = await index();
      rows = (idx.w || []).includes(key) ? await one(`/data/eb1911/t/${key}.json`) : [];
    } catch {
      status.textContent = "The list of articles did not load. Check your connection and try again.";
      return;
    }
    if (mine !== ask) return;
    const hits = rows.filter((r) => { const t = ebWords(r[1]); return words.every((w) => t.some((x) => x.startsWith(w))); });
    list.innerHTML = hits.length ? `<section class="dict-page" aria-label="Articles found"><ul class="lib-list dict-rows">${hits.slice(0, 200).map(rowHtml).join("")}</ul></section>` : "";
    paint(list);
    root.toggleAttribute("data-found", hits.length > 0);
    empty.hidden = hits.length > 0;
    empty.textContent = hits.length ? "" : `No article's title holds "${input.value.trim()}". Try fewer letters, or pick a letter.`;
    status.textContent = !hits.length ? "No articles found." : hits.length > 200 ? `${fmt(hits.length)} articles found. The first 200 show; type more to narrow them.` : `${fmt(hits.length)} ${hits.length === 1 ? "article" : "articles"} found.`;
    edges();
  }
  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(search, 150); });
  $("eb-find").addEventListener("submit", (e) => { e.preventDefault(); clearTimeout(timer); search(); });
  input.addEventListener("keydown", (e) => { if (e.key === "Escape" && input.value) { e.preventDefault(); input.value = ""; clearSearch(); } });

  /* ---- the address ---- */
  const fromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); return ID.test(h) ? h : null; };
  window.addEventListener("popstate", () => { const id = fromHash(); if (id) goTo(id).catch(() => {}); });

  readMarks();
  edges();
  const start = fromHash();
  (start ? goTo(start, { focus: true }) : fillFirst()).catch(() => { main.removeAttribute("data-wait"); }).finally(() => { main.removeAttribute("data-wait"); readMarks(); });
  window.addEventListener("pageshow", (e) => { if (e.persisted) readMarks(); });
}
