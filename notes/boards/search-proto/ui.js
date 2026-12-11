/* The board's search panel, drawn over a page of the built site
   (plans/search.md). window.__ssp = { near, far, icons, synonyms,
   device, accounts } is set by shots.mjs before this runs. Not shipped. */
(function () {
  const S = window.__ssp;
  const M = window.GTMatch;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
  const icon = (n) => S.icons[n] || S.icons["chevron-right"];
  const near = M.makeIndex(S.near, S.synonyms);
  const far = M.makeIndex(S.far, []);

  /* The groups while typing, in this order when their best results tie. */
  const GROUPS = [["action", "Actions"], ["setting", "Settings"], ["page", "Pages"], ["lesson", "Lessons"], ["library", "Library"], ["game", "Games"], ["dictionary", "Dictionary"]];
  const PER = 3, MAX = 12;

  const el = document.createElement("dialog");
  el.className = "site-search ssp";
  el.setAttribute("aria-label", "Search");
  el.innerHTML = `
    <div class="site-search__head">${icon("search")}
      <input type="search" class="site-search__input" role="combobox" aria-expanded="true" aria-controls="ssp-results" aria-autocomplete="list" aria-label="Search the site" placeholder="Search the site" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
      <button type="button" class="site-search__close">Close</button>
    </div>
    <div class="site-search__panel">
      <p class="ssp-note" hidden></p>
      <p class="ssp-none" hidden></p>
      <div class="site-search__results" id="ssp-results" role="listbox" aria-label="Search"></div>
      <div class="site-search__foot" hidden><a class="site-search__see-all" href="/search/">See all results</a></div>
    </div>
    <p class="sr-only" role="status" aria-live="polite"></p>`;
  document.body.appendChild(el);
  const input = el.querySelector("input"), list = el.querySelector("[role=listbox]");
  const note = el.querySelector(".ssp-note"), none = el.querySelector(".ssp-none"), foot = el.querySelector(".site-search__foot");
  const status = el.querySelector("[role=status]");
  let rows = [], active = -1, n = 0;

  /* The matched words of a title, set heavier. */
  const marked = (title, q) => {
    const toks = M.fold(q).split(" ").filter(Boolean);
    if (!toks.length) return esc(title);
    return title.split(/(\s+)/).map((w) => {
      const f = M.fold(w);
      const t = toks.find((x) => f && (f.startsWith(x) || M.stem(f) === M.stem(x)));
      if (!t) return esc(w);
      const k = f.startsWith(t) ? Math.min(w.length, t.length + (w.length - f.length)) : w.length;
      return `<b>${esc(w.slice(0, k))}</b>${esc(w.slice(k))}`;
    }).join("");
  };
  const row = (r, q) => {
    const i = n++;
    rows.push(r);
    return `<a class="site-search__row${r.sub ? " site-search__row--two" : ""}" id="ssp-opt-${i}" role="option" aria-selected="false" tabindex="-1" href="${esc(r.url || "#")}">${icon(r.icon)}<span class="ssp-row__text"><span class="site-search__title">${q ? marked(r.title, q) : esc(r.title)}</span>${r.sub ? `<span class="site-search__sub">${esc(r.sub)}</span>` : ""}</span></a>`;
  };
  const group = (id, title, items, q) => (items.length ? `<div class="ssp-group" role="group" aria-labelledby="ssp-g-${id}"><div class="ssp-group__title" id="ssp-g-${id}">${esc(title)}</div>${items.map((r) => row(r, q)).join("")}</div>` : "");

  function setActive(i) {
    const opts = list.querySelectorAll("[role=option]");
    if (opts[active]) opts[active].setAttribute("aria-selected", "false");
    active = i;
    if (opts[i]) { opts[i].setAttribute("aria-selected", "true"); input.setAttribute("aria-activedescendant", opts[i].id); opts[i].scrollIntoView({ block: "nearest" }); }
    else input.removeAttribute("aria-activedescendant");
  }

  function empty() {
    const d = S.device;
    const left = group("continue", "Continue", d.continue || []) + group("start", "Start", d.start);
    const right = group("recent", "Recent", (d.recent || []).length ? d.recent.concat([{ title: "Clear recent searches", icon: "trash-2", url: "#" }]) : []) + group("places", "Places", d.places);
    list.innerHTML = `<div class="ssp-cols ssp-cols--two" role="presentation"><div role="presentation">${left}</div><div role="presentation">${right}</div></div>`;
    note.hidden = none.hidden = foot.hidden = true;
    setActive(-1);
  }

  function typed(q, dict) {
    const t0 = performance.now();
    /* As typed first, in both indexes; set right only when neither
       holds anything. */
    let a = near.query(q, false), b = far.query(q, false), corrected = null;
    if (!a.results.length && !b.results.length && !dict) {
      a = near.query(q); b = far.query(q);
      corrected = a.corrected || b.corrected;
      if (a.corrected && b.corrected && a.corrected !== b.corrected) b = { results: [] };
    }
    const all = a.results.concat(b.results.map((r) => ({ ...r, score: r.score * 0.85 })), dict ? [dict] : []);
    const by = new Map();
    for (const r of all) { const g = by.get(r.kind) || []; if (g.length < PER) g.push(r); by.set(r.kind, g); }
    let groups = GROUPS.filter(([k]) => by.has(k)).map(([k, name], i) => ({ k, name, items: by.get(k), best: by.get(k)[0].score, i }));
    groups.sort((x, y) => (y.best - x.best) || (x.i - y.i));
    let left = MAX;
    groups = groups.map((g) => { const items = g.items.slice(0, Math.max(0, left)); left -= items.length; return { ...g, items }; }).filter((g) => g.items.length);
    const shownQ = corrected || q;
    window.__sspTook = performance.now() - t0;
    if (!groups.length) {
      none.hidden = false; none.textContent = `Nothing matches “${q}”.`;
      note.hidden = true; foot.hidden = true;
      const offers = [{ title: "Terrain", sub: "Every page", icon: "map-pin", url: "/sitemap/" }];
      if (S.accounts) offers.push({ title: "Ask the guide", sub: `About “${q}”`, icon: "message-square", url: "#" });
      offers.push({ title: "Contact", sub: "Say what is missing", icon: "message-square-quote", url: "/contact/" });
      list.innerHTML = group("try", "Try", offers);
      setActive(-1);
      status.textContent = "No results";
      return;
    }
    none.hidden = true;
    note.hidden = !corrected;
    if (corrected) note.textContent = `Results for “${corrected}”`;
    foot.hidden = false;
    list.innerHTML = groups.map((g) => group(g.k, g.name, g.items, shownQ)).join("");
    setActive(0);
    status.textContent = `${all.length} results`;
  }

  /* The dictionary: one word of three letters or more is looked up in
     its letter's list of pages (260 bytes to 1 KB), then in the one
     page that would hold it. Nothing is fetched for any other query. */
  let found = null, asked = "";
  async function lookUp(q) {
    const w = M.fold(q);
    if (asked === w || !/^[a-z]{3,}$/.test(w)) return;
    asked = w;
    try {
      const pages = await (await fetch(`/data/dictionary/az/${w[0]}.json`)).json();
      let n = 0;
      for (let i = 0; i < pages.length; i++) if (pages[i][0] <= w) n = i;
      const page = await (await fetch(`/data/dictionary/az/${w[0]}-${n}.json`)).json();
      const e = page.find((x) => x.e === w);
      if (!e || input.value.trim() !== q) return;
      found = { q, row: { kind: "dictionary", title: e.w, sub: `${e.p} ${e.s[0][1]}`.trim(), url: `/library/dictionary/#${e.e}`, icon: "book-open-text", score: 100 } };
      render();
    } catch {}
  }
  function render() {
    rows = []; n = 0;
    const q = input.value.trim();
    if (!q) { empty(); return; }
    typed(q, found && found.q === q ? found.row : null);
    lookUp(q);
  }
  input.addEventListener("input", render);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (rows.length) setActive((active + (e.key === "ArrowDown" ? 1 : -1) + rows.length + (active < 0 && e.key === "ArrowUp" ? 1 : 0)) % rows.length); }
    else if (e.key === "Home" && rows.length) { e.preventDefault(); setActive(0); }
    else if (e.key === "End" && rows.length) { e.preventDefault(); setActive(rows.length - 1); }
  });
  window.__sspOpen = (q, arrow = 0) => {
    if (!el.open) el.showModal();
    input.value = q || "";
    input.focus();
    render();
    for (let i = 0; i < arrow; i++) input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
  };
  window.__sspQuery = (q) => { const a = near.query(q), b = far.query(q); return { near: a.results.slice(0, 5).map((r) => r.title), far: b.results.slice(0, 3).map((r) => r.title), corrected: a.corrected || b.corrected }; };
})();
