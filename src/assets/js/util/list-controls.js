/* The list controls every list page shares (partials/list-controls.njk;
   the owner's request of 8 November 2026): a search as you type, the
   page's filters, a sort, a count worked out from the rows, Show more,
   and an empty state with a way out.

   The rows are in the page's HTML, in the page's own order, so the list
   is whole without JavaScript and the menus' links are in it. This reads
   each row once:
     data-id          the item
     data-f-<key>     its value(s) for filter <key>, space-separated
     data-s-<key>     its value for sort <key> (a number, or text)
     data-more        words the search reads besides the row's own text
   and the page hands it the rest through `opts`:
     progress()       Map id -> { status: [tokens], best, recent, html }
                      from the person's record: the "status" filter reads
                      the tokens, the "best" and "recent" sorts the
                      numbers, and html goes in the row's
                      [data-lc-progress] (a space kept for it).
     prepare(rows)    work out filter values that depend on the person
                      (the drills' rows and fingers on their layout).
     tally(matched)   words after the count (" · 3 cleared").
     onRender(matched, shown, { idle })   after each draw.
     skip(row)        leave this row out altogether, from the list and
                      its count (the drills of places on a touch
                      screen); read again on each draw.
     idle(row)        with nothing searched, filtered or sorted, only
                      the rows this keeps are shown, and `idleCount` is
                      the count's words (a library page shows its own
                      hundred books until something is chosen).

     load(state, n)   for a list too long for one page (the poems, the
                      quotes): the rows live in data files, and this
                      returns the ones that could match what is chosen, as
                      a promise of [{ id, facets, hay, sv, make }], `make`
                      drawing the row when it is first shown; null leaves
                      the page's own rows. `n` is how many are to be shown.
                      `total` is then how many there are in all, and with
                      `goesOn` Show more counts to it with nothing chosen.

   With `keepOrder` (the quotes, poems, idioms, parables and songs),
   the order of the rows a search, a filter or a sort leaves is kept in
   this browser too (tt:list-order:<page>), so the reader's Previous and
   Next and a swipe there go through the same list (reader/siblings.js).
   With nothing chosen it is removed, and the list's own order holds.

   What is chosen lives in the address (?q=…&kind=…&sort=…), so a list
   can be shared and Back undoes a filter, and in this browser
   (tt:list:<page>), so the page opens as it was left. How many rows Show
   more has shown, and the row at the top of the screen, are kept with the
   page's place in the browser's history, so Back to a list finds the row
   that was opened. A list with groups
   (the lessons' stages, the word lists' kinds) keeps them in its own
   order and drops them for any other sort.

   Fast with thousands of rows: the search folds each row's text once,
   on the first search; at most `data-lc-page` rows (200) are shown at a
   time, with Show more; and a draw only moves the rows it shows. */

import { foldText } from "./fold.js";

const NS = "tt:list:";
const ORDER_NS = "tt:list-order:";
const fmt = (n) => Number(n).toLocaleString("en-US");
const cap = (k) => k.replace(/(^|-)([a-z])/g, (m, d, c) => c.toUpperCase());

/* For a page whose groups are folded (<details data-lc-group>; the
   lessons' stages, release 224, and the word lists' groups, release
   225): an onRender that opens every group while a search or a filter
   is on, so what matches shows, and puts back the groups that were
   open before once it is cleared. */
export function foldsFollowFilters(root, results) {
  let wasOpen = null;
  return () => {
    const on = !!(root.querySelector("[data-lc-q]").value.trim()) || [...root.querySelectorAll("[data-lc-filter]")].some((el) => el.value);
    const folds = [...results.querySelectorAll("details[data-lc-group]")];
    /* The groups open and shut together: their chevrons do not each turn
       (plans/motion-2.md, M6). */
    if (on === !wasOpen) {
      results.setAttribute("data-no-ease", "");
      requestAnimationFrame(() => requestAnimationFrame(() => results.removeAttribute("data-no-ease")));
    }
    if (on && !wasOpen) {
      wasOpen = new Set(folds.filter((d) => d.open));
      for (const d of folds) d.open = true;
    } else if (!on && wasOpen) {
      for (const d of folds) d.open = wasOpen.has(d);
      wasOpen = null;
    }
  };
}

export function mountListControls(opts) {
  const root = opts.root;
  const results = opts.results;
  if (!root || !results) return null;
  /* A child's place (src/child-place-js.njk): the page as it was built
     holds rows that are no part of it. */
  const kid = typeof window !== "undefined" && window.__childBooks;
  if (kid) {
    for (const el of [...results.querySelectorAll(opts.rowSelector || ".lc-row")]) { const a = el.querySelector("a[href]"); if (a && !kid.open(a.href)) el.remove(); }
    root.dataset.childBooks = "";
  }
  const page = root.dataset.lc;
  const one = root.dataset.lcOne || "item", many = root.dataset.lcMany || "items";
  const pageSize = Number(root.dataset.lcPage) || opts.pageSize || 200;
  /* How many Show more adds, when not the first draw's number. */
  const moreSize = opts.moreSize || pageSize;
  /* As many past the limit are shown with it, so that no button stands for
     one row. */
  const spare = opts.spare || 0;
  const $ = (s) => root.querySelector(s);
  const search = $("[data-lc-q]");
  const filterEls = [...root.querySelectorAll("[data-lc-filter]")];
  const filterKeys = filterEls.map((el) => el.dataset.lcFilter);
  const sortEl = $("[data-lc-sort]");
  const sheet = $("[data-lc-sheet]");
  const openBtn = $("[data-lc-open]");
  const badge = $("[data-lc-badge]");
  const countEl = $("[data-lc-count]");
  const liveEl = $("[data-lc-live]");
  const showBtn = $("[data-lc-show]");
  const summaryClear = root.querySelector(".lc-summary [data-lc-clear]");
  const flat = results.querySelector("[data-lc-flat]");
  const groupsWrap = results.querySelector("[data-lc-groups]");
  const groups = [...results.querySelectorAll("[data-lc-group]")];
  const moreWrap = results.querySelector(".lc-more");
  const moreBtn = results.querySelector("[data-lc-more]");
  const emptyEl = results.querySelector("[data-lc-empty]");
  const emptyText = results.querySelector("[data-lc-empty-text]");

  const readRows = () => [...results.querySelectorAll(opts.rowSelector || ".lc-row")].map((el, i) => {
    const facets = {};
    for (const k of filterKeys) {
      const v = el.dataset["f" + cap(k)];
      if (v != null) facets[k] = v.split(" ").filter(Boolean);
    }
    return { el, i, id: el.dataset.id, home: el.parentNode, group: el.closest("[data-lc-group]"), facets, prog: null, hay: null, sv: {}, slot: el.querySelector("[data-lc-progress]") };
  });
  const rows = readRows();
  const ownRows = rows.slice();
  /* Rows from data files, asked for before a draw (opts.load). */
  let loadedFor = null, lastGot = null;
  if (opts.load) rows.now = ownRows;
  async function loadRows() {
    const mine = (loadedFor = {});
    let got = null, failed = false;
    try { got = await opts.load(state, limit); } catch (e) { console.warn("[list] load", e); failed = true; }
    if (loadedFor !== mine) return false;
    results.toggleAttribute("data-lc-failed", failed);
    const next = got && got === lastGot && rows.got ? rows.got : got ? got.map((r, i) => (r.i = i, "el" in r ? r : Object.defineProperty(Object.assign(r, { home: null, group: null, prog: null, slot: null }), "el", { configurable: true, get() { const el = r.make(); Object.defineProperty(r, "el", { value: el }); return el; } }))) : failed ? [] : ownRows;
    if (got) { lastGot = got; rows.got = next; }
    if (next !== rows.now) {
      for (const el of results.querySelectorAll(opts.rowSelector || ".lc-row")) el.remove();
      rows.splice(0, rows.length, ...next);
      rows.now = next;
      loadProgress();
    }
    return true;
  }

  /* ── the person's record ─────────────────────────────────────────── */
  function loadProgress() {
    let map = null;
    try { map = opts.progress ? opts.progress() : null; } catch (e) { console.warn("[list] progress", e); }
    for (const r of rows) {
      const p = (map && map.get(r.id)) || null;
      r.prog = p;
      if (r.slot) {
        const html = (p && p.html) || "";
        if (r.slot.innerHTML !== html) r.slot.innerHTML = html;
      }
    }
  }

  /* ── what is chosen ──────────────────────────────────────────────── */
  const state = { q: "", f: {}, sort: "" };
  const hasOption = (sel, v) => [...sel.options].some((o) => o.value === v);
  function fromParams(sp) {
    const s = { q: (sp.get("q") || "").slice(0, 100), f: {}, sort: "" };
    for (const el of filterEls) {
      const v = sp.get(el.dataset.lcFilter);
      if (v && hasOption(el, v)) s.f[el.dataset.lcFilter] = v;
    }
    const so = sp.get("sort");
    if (so && hasOption(sortEl, so)) s.sort = so;
    return s;
  }
  const ours = (k) => k === "q" || k === "sort" || filterKeys.includes(k);
  const anyOurs = (sp) => [...sp.keys()].some(ours);
  function query(s) {
    const sp = new URLSearchParams();
    if (s.q.trim()) sp.set("q", s.q.trim());
    for (const k of filterKeys) if (s.f[k]) sp.set(k, s.f[k]);
    if (s.sort) sp.set("sort", s.sort);
    return sp.toString();
  }
  const filtered = () => !!state.q.trim() || Object.keys(state.f).length > 0;
  function toControls() {
    if (search.value !== state.q) search.value = state.q;
    for (const el of filterEls) el.value = state.f[el.dataset.lcFilter] || "";
    sortEl.value = state.sort;
  }
  /* A list whose bar says it forgets (`forgets`, partials/list-controls.njk)
     keeps nothing for the next visit: the library's pages of all books. */
  const forgets = root.hasAttribute("data-lc-forgets");
  function save() {
    if (forgets) return;
    const qs = query(state);
    try { if (qs) localStorage.setItem(NS + page, qs); else localStorage.removeItem(NS + page); } catch {}
  }
  /* What the browser keeps with this place in its history: how many rows
     are shown, when Show more has shown more than a page. */
  function placeState() {
    const { lcShown, lcRow, ...rest } = history.state || {};
    return limit > pageSize ? { ...rest, lcShown: limit } : Object.keys(rest).length ? rest : null;
  }
  /* A list with more shown than a page is drawn after the browser has
     looked for the old place on it, so the place is kept as a row. */
  function keepRow() {
    if (limit <= pageSize) return;
    const at = shown.find((r) => r.el.getBoundingClientRect().bottom > 0);
    try { history.replaceState({ ...placeState(), ...(at && scrollY > 0 ? { lcRow: [at.id, Math.round(at.el.getBoundingClientRect().top)] } : {}) }, ""); } catch {}
  }
  function backToRow() {
    const [id, top] = (history.state && history.state.lcRow) || [];
    const r = id && shown.find((x) => x.id === id);
    if (r) window.scrollBy(0, r.el.getBoundingClientRect().top - top);
  }
  const keptLimit = () => Math.max(pageSize, Number(history.state && history.state.lcShown) || 0);
  /* The address follows the controls. A new filter or sort is a step
     Back can undo; typing in the search changes the step it is on. */
  function commit(push) {
    const sp = new URLSearchParams(location.search);
    for (const k of [...sp.keys()]) if (ours(k)) sp.delete(k);
    for (const [k, v] of new URLSearchParams(query(state))) sp.set(k, v);
    const s = sp.toString();
    const url = location.pathname + (s ? "?" + s : "") + location.hash;
    if (url !== location.pathname + location.search + location.hash) {
      try { history[push ? "pushState" : "replaceState"](placeState(), "", url); } catch {}
    }
    save();
  }

  /* ── matching and order ──────────────────────────────────────────── */
  function hay(r) {
    if (r.hay == null) {
      const main = r.el.querySelector(".lib-item__main") || r.el;
      r.hay = foldText(`${main.textContent} ${r.el.dataset.more || ""}`.replace(/\s+/g, " "));
    }
    return r.hay;
  }
  function matches(r, k, v) {
    if (r.facets[k]) return r.facets[k].includes(v);
    if (k === "status") return ((r.prog && r.prog.status) || ["todo"]).includes(v);
    if (opts.match) return !!opts.match(r, k, v);
    return false;
  }
  function sortValue(r, key) {
    if (key === "best") return r.prog && Number.isFinite(r.prog.best) ? r.prog.best : null;
    if (key === "recent") return r.prog && Number.isFinite(r.prog.recent) ? r.prog.recent : null;
    if (!(key in r.sv)) {
      let v = r.el.dataset["s" + cap(key)];
      if (v == null && key === "name") v = (r.el.querySelector(".lib-item__title") || r.el).textContent.trim();
      r.sv[key] = v == null || v === "" ? null : /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : foldText(v);
    }
    return r.sv[key];
  }
  function order(list) {
    const s = state.sort;
    if (!s) return list;
    const key = s.replace(/-(asc|desc)$/, "");
    const opt = sortEl.selectedOptions[0];
    const dir = Number(opt && opt.dataset.dir) || 1;
    return list.slice().sort((a, b) => {
      const x = sortValue(a, key), y = sortValue(b, key);
      if (x == null || y == null) return x == null && y == null ? a.i - b.i : x == null ? 1 : -1;
      const c = typeof x === "number" && typeof y === "number" ? (x - y) * dir : String(x).localeCompare(String(y)) * dir;
      return c || a.i - b.i;
    });
  }

  /* ── drawing ─────────────────────────────────────────────────────── */
  let skipped = 0;
  let limit = keptLimit(), matched = [], shown = [], mode = groups.length ? "grouped" : "flat";
  function draw() {
    if (!opts.load) return drawNow();
    return loadRows().then((ok) => { if (ok) drawNow(); });
  }
  function drawNow() {
    const words = foldText(state.q.trim()).split(/\s+/).filter(Boolean);
    matched = [];
    const idle = !!opts.idle && !filtered() && !state.sort;
    skipped = 0;
    for (const r of rows) {
      if (opts.skip && opts.skip(r)) { skipped++; continue; }
      if (idle && !opts.idle(r)) continue;
      let ok = true;
      if (words.length) { const h = hay(r); ok = words.every((w) => h.includes(w)); }
      if (ok) for (const k in state.f) if (!matches(r, k, state.f[k])) { ok = false; break; }
      if (ok) matched.push(r);
    }
    matched = order(matched);
    shown = matched.slice(0, matched.length <= limit + spare ? matched.length : limit);
    const on = new Set(shown);
    const grouped = groups.length && !state.sort;
    if (grouped) {
      if (mode !== "grouped") {
        for (const r of rows) r.home.appendChild(r.el);
        if (groupsWrap) groupsWrap.hidden = false;
        if (flat) flat.hidden = true;
        mode = "grouped";
      }
      for (const r of rows) { const h = !on.has(r); if (r.el.hidden !== h) r.el.hidden = h; }
      for (const g of groups) {
        const h = !rows.some((r) => r.group === g && on.has(r));
        if (g.hidden !== h) g.hidden = h;
      }
    } else {
      const box = flat || opts.box || (rows[0] && rows[0].home);
      if (mode !== "flat" && flat) {
        if (groupsWrap) groupsWrap.hidden = true;
        flat.hidden = false;
      }
      mode = "flat";
      if (opts.load) { const els = new Set(shown.map((r) => r.el)); for (const el of [...box.children]) if (!els.has(el)) el.remove(); }
      else for (const r of rows) if (!on.has(r) && !r.el.hidden) r.el.hidden = true;
      /* Move only the rows shown, and only when their order changed: rows
         already in order where they stand, with hidden ones between, stay.
         To lift them out and put them back painted the list twice. */
      const inOrder = () => { let k = 0; for (const el of box.children) if (k < shown.length && shown[k].el === el) k++; return k === shown.length; };
      if (box && !inOrder()) {
        const frag = document.createDocumentFragment();
        for (const r of shown) frag.appendChild(r.el);
        box.appendChild(frag);
      }
      for (const r of shown) if (r.el.hidden) r.el.hidden = false;
    }
    if (moreWrap) {
      const left = (opts.goesOn && !filtered() && !state.sort ? Math.max(opts.total, matched.length) : matched.length) - shown.length;
      moreWrap.hidden = left <= 0;
      if (left > 0) moreBtn.textContent = `Show ${fmt(Math.min(moreSize, left))} more`;
    }
    say(idle);
    if (opts.keepOrder) keepOrderSoon();
    if (opts.onRender) { try { opts.onRender(matched, shown, { idle }); } catch (e) { console.warn("[list] render", e); } }
    /* A list of folds keeps the screen's height while a filter or a
       sort is on (list-controls.css, .lc-results--folds). */
    results.toggleAttribute("data-lc-on", filtered() || !!state.sort);
    results.removeAttribute("data-lc-wait");
    if (!window.__lcDrawnAt) window.__lcDrawnAt = performance.now();
  }

  let orderTimer = 0;
  function keepOrderSoon() {
    clearTimeout(orderTimer);
    orderTimer = setTimeout(keepOrder, 400);
  }
  function keepOrder() {
    clearTimeout(orderTimer);
    orderTimer = 0;
    try {
      if (filtered() || state.sort) localStorage.setItem(ORDER_NS + page, JSON.stringify(matched.map((r) => r.id)));
      else localStorage.removeItem(ORDER_NS + page);
    } catch {}
  }
  if (opts.keepOrder) addEventListener("pagehide", () => { if (orderTimer) keepOrder(); });

  let liveTimer = 0;
  function say(idle) {
    const n = matched.length;
    const f = filtered();
    const total = opts.total || rows.length - skipped;
    const noun = (k) => (k === 1 ? one : many);
    let tally = "";
    try { tally = opts.tally ? opts.tally(matched) || "" : ""; } catch {}
    countEl.textContent = (f ? `${fmt(n)} of ${fmt(total)} ${many}` : idle && opts.idleCount ? opts.idleCount : `${fmt(total)} ${noun(total)}`) + tally;
    const nChosen = Object.keys(state.f).length;
    if (badge) {
      badge.hidden = nChosen === 0;
      badge.innerHTML = nChosen ? `${nChosen}<span class="visually-hidden"> chosen</span>` : "";
    }
    if (summaryClear) {
      summaryClear.hidden = !f;
      summaryClear.textContent = Object.keys(state.f).length ? "Clear filters" : "Clear search";
    }

    if (showBtn) showBtn.textContent = `Show ${fmt(n)} ${noun(n)}`;
    if (emptyEl) {
      /* A list with nothing in it and nothing chosen is the page's own
         empty state ("Nothing is on the board yet."): "No matches"
         would say a second thing at once (16 November
         2026). */
      emptyEl.hidden = n > 0 || (!f && total === 0);
      if (!n && emptyText) {
        emptyText.textContent = results.hasAttribute("data-lc-failed") ? "This did not load. Check your connection and reload the page." : (opts.emptyText && opts.emptyText(state)) || "No matches";
      }
    }
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => {
      if (liveEl) liveEl.textContent = n ? countEl.textContent : `${emptyText ? emptyText.textContent : ""} ${countEl.textContent}`.trim();
    }, 500);
  }

  let raf = 0;
  const later = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };

  /* ── the controls ────────────────────────────────────────────────── */
  let typing = 0;
  search.addEventListener("input", () => {
    const was = state.q.trim();
    state.q = search.value;
    limit = pageSize;
    later();
    /* The first letters make a step Back can undo; the rest change it. */
    clearTimeout(typing);
    if (!was && state.q.trim()) commit(true);
    else typing = setTimeout(() => commit(false), 250);
  });
  search.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && search.value) { e.preventDefault(); search.value = ""; search.dispatchEvent(new Event("input")); }
  });
  for (const el of filterEls) {
    el.addEventListener("change", () => {
      const k = el.dataset.lcFilter;
      if (el.value) state.f[k] = el.value; else delete state.f[k];
      limit = pageSize;
      draw();
      commit(true);
    });
  }
  sortEl.addEventListener("change", () => {
    state.sort = sortEl.value;
    limit = pageSize;
    draw();
    commit(true);
  });
  function clear(focusSearch) {
    state.q = "";
    state.f = {};
    limit = pageSize;
    toControls();
    draw();
    commit(true);
    if (focusSearch) search.focus();
  }
  for (const b of [...root.querySelectorAll("[data-lc-clear]"), ...results.querySelectorAll("[data-lc-clear]")]) {
    b.addEventListener("click", () => clear(!b.closest("[data-lc-sheet]")));
  }
  if (moreBtn) moreBtn.addEventListener("click", () => {
    const from = shown.length;
    limit += moreSize;
    const drawn = draw();
    const goOn = () => {
      const first = shown[from];
      const link = first && first.el.querySelector("a[href]");
      if (link) link.focus();
      try { history.replaceState(placeState(), ""); } catch {}
    };
    /* Rows from data files come a moment later. */
    if (drawn) drawn.then(goOn); else goOn();
  });

  results.addEventListener("click", (e) => { if (e.target.closest("a[href]")) keepRow(); }, true);
  window.addEventListener("pagehide", keepRow);

  /* ── the sheet: the sort and the filters, at every width ─────────── */
  let returnFocus = false;
  function openSheet() {
    if (!sheet || sheet.open) return;
    try { sheet.showModal(); } catch { sheet.setAttribute("open", ""); }
    const title = sheet.querySelector(".sheet__title");
    if (title) title.focus();
  }
  function closeSheet() {
    if (!sheet || !sheet.open) return;
    returnFocus = true;
    sheet.close();
  }
  if (sheet) {
    openBtn.addEventListener("click", openSheet);
    sheet.addEventListener("cancel", () => { returnFocus = true; });
    sheet.addEventListener("close", () => {
      if (returnFocus) openBtn.focus();
      returnFocus = false;
    });
    sheet.addEventListener("click", (e) => {
      if (e.target === sheet || e.target.closest("[data-lc-close]")) closeSheet();
    });
    /* What a page keeps in the sheet (Clear all marks, a link) closes it
       first, so a confirmation never opens over the sheet. */
    sheet.addEventListener("click", (e) => {
      if (e.target.closest(".lc-sheet__more button") && sheet.open) { returnFocus = false; sheet.close(); }
    }, true);
  }

  /* An address that names a row (/changelog/#release-47) shows it, however
     far down the list it stands: the list draws one page at a time, and a
     row past the first page was hidden, so the address led nowhere. */
  const named = () => {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch {}
    return (id && rows.find((r) => r.el.id === id)) || null;
  };
  function showNamed() {
    const r = named(), i = r ? matched.indexOf(r) : -1;
    if (i < limit) return;
    limit = Math.ceil((i + 1) / pageSize) * pageSize;
    draw();
    r.el.scrollIntoView();
  }

  /* ── Back and Forward, and a page shown again from memory ────────── */
  window.addEventListener("popstate", () => {
    Object.assign(state, fromParams(new URLSearchParams(location.search)));
    limit = keptLimit();
    toControls();
    draw();
    save();
    showNamed();
  });
  window.addEventListener("pageshow", (e) => { if (e.persisted) { loadProgress(); draw(); } });

  /* ── the first draw ──────────────────────────────────────────────── */
  const sp = new URLSearchParams(location.search);
  /* ?fresh=1 is the way back from an item to the list as it is, with no
     remembered search (util/back-trail.js): forget it and drop the mark. */
  if (sp.has("fresh")) {
    sp.delete("fresh");
    try { localStorage.removeItem(NS + page); } catch {}
    const rest = sp.toString();
    try { history.replaceState(history.state, "", location.pathname + (rest ? "?" + rest : "") + location.hash); } catch {}
  }
  let stored = null;
  /* Nor may a search kept from last time hide the row an address names. */
  if (!forgets && !anyOurs(sp) && !named()) { try { stored = localStorage.getItem(NS + page); } catch {} }
  Object.assign(state, fromParams(stored ? new URLSearchParams(stored) : sp));
  loadProgress();
  if (opts.prepare) { try { opts.prepare(rows); } catch (e) { console.warn("[list] prepare", e); } }
  toControls();
  const first = draw();
  if (stored) commit(false);
  showNamed();
  /* Ready when the first draw is: with rows from data files, when they come. */
  const ready = () => {
    root.dataset.lcReady = "";
    if (limit > pageSize) requestAnimationFrame(backToRow);
  };
  if (first) first.then(ready); else ready();

  return {
    rows, state,
    matched: () => matched,
    shown: () => shown,
    /* Read the person's record again and redraw (after Clear all marks). */
    refresh() { loadProgress(); draw(); },
    redraw: draw,
    /* Another set of rows (What's new, another day): from its start, with
       nothing chosen, and as far down as the row `id`. */
    async restart(id) {
      state.q = ""; state.f = {}; state.sort = "";
      limit = pageSize;
      toControls();
      await draw();
      const i = id ? matched.findIndex((r) => r.id === id) : -1;
      if (i >= limit) { limit = matched.length; await draw(); }
      commit(false);
    },
    /* The page has drawn its rows again, in its own order (the board,
       from the account service's latest): read them, and keep what is
       searched, chosen and shown. A choice whose option is gone goes. */
    reread() {
      rows.splice(0, rows.length, ...readRows());
      for (const el of filterEls) { const k = el.dataset.lcFilter; if (state.f[k] && !hasOption(el, state.f[k])) delete state.f[k]; }
      loadProgress();
      toControls();
      draw();
    },
  };
}

/* Small helpers the pages share. */

/* When the person last typed something, and their best, from the runs
   in history: `pick(session)` returns the item's id for a run of it, or
   null. Failed and flagged runs count for nothing, and an assisted or
   modified run sets no best, as everywhere on the site. */
export function fromHistory(sessions, pick) {
  const out = new Map();
  for (const s of sessions || []) {
    if (!s || s.suspect) continue;
    const id = pick(s);
    if (id == null) continue;
    const at = Date.parse(s.at) || 0;
    const cur = out.get(id) || { runs: 0, best: null, recent: null };
    cur.runs++;
    if (cur.recent == null || at > cur.recent) cur.recent = at;
    const fair = s.rule !== "assisted" && !s.mods;
    if (fair && Number.isFinite(s.wpm) && (cur.best == null || s.wpm > cur.best)) cur.best = s.wpm;
    out.set(id, cur);
  }
  return out;
}

/* "today", "yesterday", "3 days ago", "November 2" for a time. */
export function whenText(ms) {
  if (!ms) return "";
  const d = new Date(ms), now = new Date();
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((day(now) - day(d)) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}) });
}
