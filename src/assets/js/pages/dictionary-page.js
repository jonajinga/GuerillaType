/* The dictionary, A to Z (release 214, plans/dictionary.md, D1; the
   whole dictionary since release 236), on /library/dictionary/
   (src/library-dictionary.njk).

   FILES   The alphabetical files lib/dictionary-az.js writes at build
           time: /data/dictionary/az/<l>-<n>.json, whole entries of one
           letter up to about 32 KB, each { e, w, p, s: [[suffix, d]] },
           and /data/dictionary/az/<l>.json, the letter's pages, each
           [its first entry's key, its senses]. Only one file is asked
           for at a time (`one`).
   ENTRIES An entry is a headword and its part of speech over its
           senses, numbered when there are more than one; each sense is a
           row with its own check, star and Type, and its own id
           ("bear-2", "bear-2-s3"), which the profile keeps.
   PAGES   The list is a run of pages, each a <section>. A page of the
           file is drawn about a screen at a time (ROWS senses, whole
           entries; batch 6a: since release 236 a file holds some 300),
           the rest from the file already fetched. More rows, then the
           next page, come as the reader nears the end, while it is the
           same letter, and Show more brings them from the keyboard and
           a screen reader, and into the next letter, so the footer can
           always be reached. Show earlier entries loads the page above,
           whole, without moving what is on the screen. Going to a sense
           draws its page down to it, and a screen more.
   FINDING An id's page, and a word's, come from the letter's file: the
           pages are in order of key (engine/dictionary.js, azKeyOf and
           azIdKeys, as lib/dictionary-az.js orders them), so the page is
           the last whose first key is not after it.
   ADDRESS The address names the sense at the top of the screen
           (#lucid, replaced as the reader scrolls), so Back returns to
           it and a link to a word opens there. A letter or a search adds
           a step to the history; Back goes to the place before it.
   SHOW    All, Favorites, Typed and Not yet. Favorites and Typed are
           the pages that hold one; Not yet is every page, less the rows
           typed. Type carries the view (&view=fav, typed or todo), and
           the test's Next word walks it in the same order
           (practice-boot.js, dictionaryAfter).
   MARKS   A check once typed (profile.corpusProgress.dictionary, as the
           test writes it) and the star of a favorite
           (profile.itemFavorites, "dictionary:<id>", engine/social.js),
           which follows the profile through sync as a quote's does.

   An entry drawn here (entryHtml) is the markup of the template's
   entry(): change both. */

import { getActive } from "../profiles.js";
import { setItemFavorite } from "../personal.js";
import { itemFavoritesOf } from "../engine/social.js";
import { icon } from "../util/icons.js";
import { htmlEscape as esc } from "../util/dom.js";
import { speedText, speedUnit } from "../util/speed-unit.js";
import { azKeyOf, azEntryOf, azIdKeys, azPagesForKey } from "../engine/dictionary.js";
import { dataUrl } from "../engine/data-url.js";

const root = document.getElementById("dict");
if (root) mount();

function mount() {
  const TOTAL = Number(root.dataset.total) || 0;
  const ID = /^[a-z0-9-]{1,80}$/;
  const $ = (id) => document.getElementById(id);
  const list = $("dict-list"), main = list.parentElement;
  const before = $("dict-before"), after = $("dict-after");
  const prevBtn = $("dict-prev"), nextBtn = $("dict-next");
  const status = $("dict-status"), live = $("dict-live"), empty = $("dict-empty");
  const show = $("dict-show"), showText = $("dict-show-text");
  const fmt = (n) => Number(n).toLocaleString("en-US");

  /* The letters, from the index: each with its count and pages. */
  const letters = [...document.querySelectorAll(".dict-index__a[data-count]")].map((a) => ({ l: a.dataset.letter, count: Number(a.dataset.count), pages: Number(a.dataset.pages), a }));
  const letterOf = new Map(letters.map((L) => [L.l, L]));
  /* Every page in order, for All and Not yet. */
  const allPages = letters.flatMap((L) => Array.from({ length: L.pages }, (_, n) => ({ l: L.l, n })));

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
  const indexOf = (l) => one(dataUrl(`/data/dictionary/az/${l}.json`));
  const pageOf = (l, n) => one(dataUrl(`/data/dictionary/az/${l}-${n}.json`));

  /* ---- keys (engine/dictionary.js, as lib/dictionary-az.js orders them) ---- */
  const keyOf = azKeyOf, entryOf = azEntryOf, idKeys = azIdKeys, pagesForKey = azPagesForKey;
  async function pagesForId(id) {
    const keys = idKeys(id);
    const l = keys[0][0];
    if (!letterOf.has(l)) return [];
    const index = await indexOf(l);
    const ns = new Set();
    for (const k of keys) for (const n of pagesForKey(index, k)) ns.add(n);
    return [...ns].sort((a, b) => a - b).map((n) => ({ l, n }));
  }
  /* An entry's senses, each with its id and number. */
  const sensesOf = (g) => g.s.map(([suf, d], i) => ({ id: g.e + suf, d, n: g.s.length > 1 ? i + 1 : 0 }));

  /* ---- the profile's marks ---- */
  let typed = {}, favs = new Set();
  function readMarks() {
    const p = getActive() || {};
    typed = ((p.corpusProgress || {}).dictionary) || {};
    favs = new Set(itemFavoritesOf(p).filter((f) => f.id.startsWith("dictionary:")).map((f) => f.id.slice(11)));
    const ids = Object.keys(typed);
    $("dict-typed").textContent = `${fmt(ids.length)} of ${fmt(TOTAL)}`;
    $("dict-typed-short").textContent = `${fmt(ids.length)}/${fmt(TOTAL)}`;
    $("dict-favs").textContent = fmt(favs.size);
    let best = 0;
    for (const id of ids) best = Math.max(best, Number(typed[id] && typed[id].wpm) || 0);
    $("dict-best").textContent = best > 0 ? speedText(best, speedUnit(p)) : "";
    $("dict-best-item").hidden = !(best > 0);
  }
  const TYPED = `<span class="lib-item__mark lib-item__mark--done" role="img" aria-label="Typed" data-tip="You typed this">${icon("check")}</span>`;
  function markRow(li) {
    const id = li.dataset.id;
    const done = !!typed[id];
    const marks = li.querySelector(".lib-item__marks");
    if (marks && marks.dataset.done !== String(done)) { marks.innerHTML = done ? TYPED : ""; marks.dataset.done = String(done); }
    li.classList.toggle("is-done", done);
    const star = li.querySelector("[data-fav]");
    const fav = favs.has(id);
    if (star && star.getAttribute("aria-pressed") !== String(fav)) {
      star.setAttribute("aria-pressed", String(fav));
      star.dataset.tip = fav ? "In your favorites" : "Add to your favorites";
    }
  }
  const markAll = () => list.querySelectorAll(".dict-row").forEach(markRow);
  /* A page is laid out in full once, then left out while far from the
     screen (dictionary.css, data-cv). */
  const settle = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    for (const s of list.querySelectorAll(".dict-page:not([data-cv])")) {
      /* Not while any of it is on the screen: leaving a page out as it is
         shown moved its rows (release 286), so it waits until it has
         been scrolled past. */
      const r = s.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) s.dataset.cv = "";
    }
  }));
  let settleLater = 0;
  window.addEventListener("scroll", () => { clearTimeout(settleLater); settleLater = setTimeout(settle, 250); }, { passive: true });

  /* ---- the entries ---- */
  const typeHref = (id) => `/practice/?mode=dictionary&wid=${encodeURIComponent(id)}&from=dictionary`;
  const rowHtml = (g, x) => {
    const of = x.n ? `w-${esc(g.e)} n-${esc(x.id)}` : `w-${esc(g.e)}`;
    return `<li class="lib-item dict-row" id="e-${esc(x.id)}" data-id="${esc(x.id)}">
  <div class="lib-item__main">
    <p class="lib-item__line dict-row__d">${x.n ? `<span class="dict-row__n" id="n-${esc(x.id)}">${x.n}.</span> ` : ""}${esc(x.d)}</p>
  </div>
  <span class="lib-item__marks"></span>
  <button type="button" class="dict-row__fav" data-fav aria-pressed="false" aria-label="Favorite" aria-describedby="${of}" data-tip="Add to your favorites">${icon("star")}</button>
  <a class="btn btn--small lib-item__type" href="${esc(typeHref(x.id))}" aria-describedby="${of}">Type</a>
</li>`;
  };
  const entryHtml = (g, senses) => `<li class="dict-entry" data-e="${esc(g.e)}">
  <p class="dict-row__head"><dfn class="dict-row__w" id="w-${esc(g.e)}">${esc(g.w)}</dfn>${g.p ? ` <span class="dict-row__p">${esc(g.p)}</span>` : ""}</p>
  <ul class="lib-list dict-senses">${senses.map((x) => rowHtml(g, x)).join("")}</ul>
</li>`;

  /* ---- a page a screen at a time ---- */
  /* About a screen of senses at a time, in whole entries; the template
     draws A's first page the same way (src/_data/dictionaryAz.js,
     FIRST_ROWS). */
  const ROWS = 40;
  /* The pages of seq drawn only in part: index -> { vis, at }, the
     page's entries in this view and how many are drawn. */
  const pending = new Map();
  /* How many entries of `vis` to draw for at least `min` senses. */
  const upTo = (vis, min) => { let at = 0, rows = 0; while (at < vis.length && rows < min) { rows += vis[at].ss.length; at++; } return at; };
  const visOf = (groups) => groups.map((g) => ({ g, ss: sensesOf(g).filter(shows) })).filter((x) => x.ss.length);
  const htmlOf = (vis) => vis.map((x) => entryHtml(x.g, x.ss)).join("");

  /* ---- what shows ---- */
  const SHOW_WORDS = { all: "All", fav: "Favorites", typed: "Typed", todo: "Not yet" };
  let mode = "all";
  let seq = allPages;        // the pages this view walks, in order
  let keep = null;           // the ids the view shows, or null for every row
  let from = -1, to = -1;    // the pages of seq on the screen
  let busy = false;
  /* Each go() starts a new list: a page still loading for the old one
     is dropped when it comes. */
  let gen = 0;

  /* The pages that may hold the given ids, in order. */
  async function pagesHolding(ids) {
    const want = new Set();
    for (const id of ids) for (const pg of await pagesForId(id)) want.add(`${pg.l}-${pg.n}`);
    return allPages.filter((pg) => want.has(`${pg.l}-${pg.n}`));
  }

  async function setMode(m) {
    mode = SHOW_WORDS[m] ? m : "all";
    show.value = mode;
    showText.textContent = SHOW_WORDS[mode];
    readMarks();
    if (mode === "fav" || mode === "typed") {
      const ids = mode === "fav" ? [...favs] : Object.keys(typed);
      keep = new Set(ids);
      seq = ids.length ? await pagesHolding(ids) : [];
    } else {
      keep = null;
      seq = allPages;
    }
  }
  const shows = (x) => (keep ? keep.has(x.id) : mode === "todo" ? !typed[x.id] : true);

  /* A page's section, drawn down to `min` senses (every one by
     default); the rest wait in `pending`. */
  function sectionHtml(i, groups, min = Infinity) {
    const pg = seq[i];
    const vis = visOf(groups);
    const at = upTo(vis, min);
    if (at < vis.length) pending.set(i, { vis, at }); else pending.delete(i);
    const drawn = vis.slice(0, at);
    const count = drawn.reduce((n, x) => n + x.ss.length, 0);
    const html = htmlOf(drawn);
    /* A letter's heading on its first page in this view. */
    const head = i === 0 || seq[i - 1].l !== pg.l;
    const L = pg.l.toUpperCase();
    return { html: `<section class="dict-page" data-letter="${pg.l}" data-n="${pg.n}" data-i="${i}"${head ? ` aria-labelledby="dict-letter-${pg.l}"` : ` aria-label="${L}, page ${pg.n + 1}"`}>${head ? `<h2 class="dict-letter" id="dict-letter-${pg.l}">${L}</h2>` : ""}<ul class="lib-list dict-rows" data-calm-content>${html}</ul></section>`, count };
  }
  function place() {
    before.hidden = from <= 0;
    after.hidden = to < 0 || (to >= seq.length - 1 && !pending.has(to));
    const none = !list.querySelector(".dict-row");
    empty.hidden = !none || busy;
    if (none && !busy) {
      empty.textContent = mode === "fav" ? "No favorites yet. Press the star on an entry to keep it here."
        : mode === "typed" ? "Nothing typed yet. Press Type on an entry to type it."
        : mode === "todo" ? "You typed every entry here." : "The dictionary did not load. Check your connection, then reload the page.";
    }
  }
  async function load(i) {
    const pg = seq[i];
    return pageOf(pg.l, pg.n);
  }
  function fail() {
    status.textContent = "Part of the dictionary did not load. Check your connection, then try again.";
    status.dataset.failed = "1";
  }
  /* More of the last page on the screen, or the page after it. */
  async function next() {
    if (busy || to < 0) return;
    const part = pending.get(to);
    if (part) {
      const ul = list.lastElementChild && list.lastElementChild.querySelector(".dict-rows");
      const at = part.at + upTo(part.vis.slice(part.at), ROWS);
      const before = ul ? ul.children.length : 0;
      if (ul) ul.insertAdjacentHTML("beforeend", htmlOf(part.vis.slice(part.at, at)));
      if (at < part.vis.length) part.at = at; else pending.delete(to);
      if (ul) [...ul.children].slice(before).forEach((e) => e.querySelectorAll(".dict-row").forEach(markRow));
      place();
      nearEnd();
      return;
    }
    if (to >= seq.length - 1) return;
    busy = true;
    const g0 = gen;
    try {
      const i = to + 1;
      const items = await load(i);
      if (g0 !== gen) return;
      const s = sectionHtml(i, items, ROWS);
      list.insertAdjacentHTML("beforeend", s.html);
      to = i;
      list.lastElementChild.querySelectorAll(".dict-row").forEach(markRow);
      settle();
      if (status.dataset.failed) { status.textContent = ""; delete status.dataset.failed; }
    } catch { fail(); }
    busy = false;
    place();
    nearEnd();
  }
  /* The page before the first one, with what is on the screen kept still. */
  async function prev() {
    if (busy || from <= 0) return;
    busy = true;
    const g0 = gen;
    try {
      const i = from - 1;
      const items = await load(i);
      if (g0 !== gen) return;
      const s = sectionHtml(i, items);
      const anchor = list.firstElementChild;
      const top = anchor ? anchor.getBoundingClientRect().top : 0;
      /* The first page's letter heading moves to the page above when
         that page is the same letter's. */
      if (anchor && seq[i].l === seq[from].l) { const h = anchor.querySelector(".dict-letter"); if (h) { h.remove(); anchor.removeAttribute("aria-labelledby"); anchor.setAttribute("aria-label", `${seq[from].l.toUpperCase()}, page ${seq[from].n + 1}`); } }
      list.insertAdjacentHTML("afterbegin", s.html);
      from = i;
      list.firstElementChild.querySelectorAll(".dict-row").forEach(markRow);
      settle();
      if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - top);
      if (status.dataset.failed) { status.textContent = ""; delete status.dataset.failed; }
    } catch { fail(); }
    busy = false;
    place();
  }

  /* Go to a sense: its page alone on the screen, the sense at the top.
     `id` may be a letter ("s"), for its first entry in this view. */
  async function go(id, { push = false, focus = false } = {}) {
    if (!id) return;
    const l = id.length > 1 ? idKeys(id)[0][0] : id;
    if (!letterOf.has(l)) { status.textContent = `No entry starts with ${l.toUpperCase()}.`; return; }
    busy = true;
    const g0 = ++gen;
    try {
      /* The page that holds it: of the pages its key may be on, the one
         whose entries name it. */
      let want = { l, n: 0 };
      if (id.length > 1) {
        const cands = await pagesForId(id);
        want = cands[0] || want;
        for (const c of cands) {
          const items = await pageOf(c.l, c.n);
          if (items.some((g) => g.e === entryOf(id))) { want = c; break; }
        }
      }
      /* The page in this view: that page, or the first after it. */
      if (g0 !== gen) return;
      let i = seq.findIndex((pg) => pg.l === want.l && pg.n === want.n);
      if (i < 0) i = seq.findIndex((pg) => pg.l > want.l || (pg.l === want.l && pg.n > want.n));
      if (i < 0 && seq.length) i = seq.length - 1;
      list.textContent = "";
      pending.clear();
      from = to = -1;
      if (i >= 0) {
        const items = await load(i);
        if (g0 !== gen) return;
        /* Drawn down to the sense, and a screen more under it. */
        const vis = visOf(items);
        const k = vis.findIndex((x) => x.ss.some((y) => y.id === id));
        const min = (k < 0 ? 0 : vis.slice(0, k + 1).reduce((n, x) => n + x.ss.length, 0)) + ROWS;
        list.innerHTML = sectionHtml(i, items, min).html;
        from = to = i;
        /* A sense near the page's end comes to the top of the screen
           only with the next page under it. */
        if (!pending.has(i) && k >= 0 && vis.slice(k).reduce((n, x) => n + x.ss.length, 0) < ROWS && i < seq.length - 1) {
          list.insertAdjacentHTML("beforeend", sectionHtml(i + 1, await load(i + 1), ROWS).html);
          to = i + 1;
        }
        markAll();
        settle();
      }
      status.textContent = "";
      busy = false;
      place();
      const row = document.getElementById(`e-${id}`) || list.querySelector(".dict-row");
      const target = row ? row.dataset.id : "";
      if (row) {
        row.scrollIntoView({ block: "start" });
        if (focus) { row.tabIndex = -1; row.focus({ preventScroll: true }); }
      } else window.scrollTo(0, 0);
      if (target) addr(target, push);
      else if (push) history.pushState({ show: mode }, "", location.pathname + location.search);
      nearEnd();
    } catch {
      busy = false;
      fail();
      place();
    } finally {
      main.removeAttribute("data-wait");
    }
  }

  /* ---- the address ---- */
  let shown = "", shownMode = "";
  function addr(id, push) {
    if (!id || (id === shown && mode === shownMode && !push)) return;
    shown = id;
    shownMode = mode;
    const url = `${location.pathname}${location.search}#${id}`;
    if (push) history.pushState({ show: mode }, "", url);
    else history.replaceState({ show: mode }, "", url);
  }
  /* The entry at the top of the screen: the page under the line below
     the header, then the row in it. */
  function topRow() {
    const line = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 64) + 12;
    const pages = list.children;
    let page = null;
    for (const s of pages) { const r = s.getBoundingClientRect(); if (r.bottom > line) { page = s; break; } }
    if (!page) return null;
    for (const li of page.querySelectorAll(".dict-row")) if (li.getBoundingClientRect().bottom > line) return li;
    return null;
  }
  let scrollTimer = 0;
  window.addEventListener("scroll", () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      if (busy) return;
      nearEnd();
      const li = topRow();
      if (li) addr(li.dataset.id, false);
      else if (window.scrollY < 40 && location.hash) { shown = ""; history.replaceState({ show: mode }, "", location.pathname + location.search); }
    }, 150);
  }, { passive: true });

  /* ---- nearing the end ---- */
  /* Only once the reader scrolls (a wheel, a finger, a key or a press):
     a page that is only opened, or scrolled by a script, stays at what
     it drew. */
  let reading = false;
  for (const t of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(t, () => { reading = true; }, { passive: true, capture: true });
  function nearEnd() {
    if (!reading || busy || after.hidden || to < 0) return;
    if (!pending.has(to)) {
      if (to >= seq.length - 1) return;
      /* Only on into the same letter: at a letter's end the button
         waits, so the footer can be reached. */
      if (seq[to + 1].l !== seq[to].l) return;
    }
    if (after.getBoundingClientRect().top < window.innerHeight + 900) next();
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) nearEnd(); }, { rootMargin: "0px 0px 900px 0px" }).observe(after);
  }

  /* ---- the controls ---- */
  nextBtn.addEventListener("click", () => {
    const n = list.querySelectorAll(".dict-row").length;
    next().then(() => {
      /* The first new row takes the focus, so the keyboard goes on. */
      const rows = list.querySelectorAll(".dict-row");
      if (rows.length > n) {
        rows[n].tabIndex = -1;
        rows[n].focus({ preventScroll: true });
        live.textContent = `${fmt(rows.length - n)} more ${rows.length - n === 1 ? "entry" : "entries"} shown.`;
      }
    });
  });
  prevBtn.addEventListener("click", () => prev());
  document.getElementById("dict-index").addEventListener("click", (ev) => {
    const a = ev.target.closest("a.dict-index__a");
    if (!a) return;
    ev.preventDefault();
    go(a.dataset.letter, { push: true, focus: true });
  });
  list.addEventListener("click", (ev) => {
    const star = ev.target.closest("[data-fav]");
    if (star) {
      const id = star.closest(".dict-row").dataset.id;
      const on = star.getAttribute("aria-pressed") !== "true";
      setItemFavorite("dictionary", id, on);
      readMarks();
      markRow(star.closest(".dict-row"));
      return;
    }
    /* Type: the address names this entry first, so Back returns to it.
       Favorites, Typed or Not yet go with it (&view=), so Next word
       there walks the same view (release 233). */
    const type = ev.target.closest("a.lib-item__type");
    if (type) {
      const id = type.closest(".dict-row").dataset.id;
      addr(id, false);
      type.href = typeHref(id) + (mode === "all" ? "" : `&view=${mode}`);
    }
  });
  show.addEventListener("change", async () => {
    const at = topRow();
    await setMode(show.value);
    const id = at ? at.dataset.id : (seq[0] ? seq[0].l : "a");
    await go(id);
    if (!list.querySelector(".dict-row")) place();
    status.textContent = "";
    live.textContent = mode === "all" ? "" : `${SHOW_WORDS[mode]}: ${fmt(mode === "fav" ? favs.size : mode === "typed" ? Object.keys(typed).length : TOTAL - Object.keys(typed).length)} ${mode === "fav" && favs.size === 1 || mode === "typed" && Object.keys(typed).length === 1 ? "entry" : "entries"}.`;
  });

  /* Find a word: the letter's page whose first key is not after the
     words typed, then the first entry there that starts with them, or
     the nearest after them. */
  $("dict-find").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const raw = $("dict-q").value.trim();
    const q = keyOf(raw);
    if (!q || !/^[a-z]/.test(q)) { status.textContent = raw ? "Type a word of the letters a to z." : ""; return; }
    const l = q[0];
    if (!letterOf.has(l)) { status.textContent = `No entry starts with ${l.toUpperCase()}.`; return; }
    if (mode !== "all") await setMode("all");
    let found = null;
    try {
      const index = await indexOf(l);
      let n = 0;
      for (let k = 0; k < index.length; k++) if (index[k][0] <= q) n = k;
      for (; n < index.length && !found; n++) found = (await pageOf(l, n)).find((g) => keyOf(g.w) >= q) || null;
      if (!found) { const last = await pageOf(l, index.length - 1); found = last[last.length - 1]; }
    } catch { fail(); return; }
    const near = !keyOf(found.w).startsWith(q);
    await go(sensesOf(found)[0].id, { push: true, focus: true });
    status.textContent = near ? `No entry starts with "${raw}". The nearest is ${found.w}.` : "";
  });

  /* Back and Forward, and a link to a word on this page. */
  const hashId = () => { try { const h = decodeURIComponent(location.hash.slice(1)); return ID.test(h) ? h : ""; } catch { return ""; } };
  window.addEventListener("popstate", async (ev) => {
    const m = (ev.state && ev.state.show) || "all";
    if (m !== mode) await setMode(m);
    const id = hashId();
    shown = id;
    go(id || (seq[0] ? seq[0].l : "a"));
  });
  window.addEventListener("hashchange", () => { const id = hashId(); if (id && id !== shown) go(id); });
  window.addEventListener("gt:profiles-saved", () => { readMarks(); markAll(); });
  window.addEventListener("pageshow", (ev) => { if (ev.persisted) { readMarks(); markAll(); } });

  /* ---- the start ---- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  readMarks();
  const startMode = history.state && SHOW_WORDS[history.state.show] ? history.state.show : "all";
  const startId = hashId();
  (async () => {
    if (startMode !== "all") await setMode(startMode);
    if (startId) { await go(startId); return; }
    /* A's first page is in the HTML: it is the first of the view. */
    if (mode === "all") {
      const s = list.querySelector(".dict-page");
      if (s) {
        s.dataset.i = "0"; from = to = 0;
        /* The rest of A's first page, from its file. */
        busy = true;
        try {
          const vis = visOf(await load(0));
          const at = s.querySelectorAll(".dict-entry").length;
          if (at < vis.length) pending.set(0, { vis, at });
        } catch { /* the rows drawn stay; Show more goes on to the next page */ }
        busy = false;
      }
      markAll();
      settle();
      place();
      main.removeAttribute("data-wait");
      nearEnd();
    } else go(seq[0] ? seq[0].l : "a");
  })();
}
