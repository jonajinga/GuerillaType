/* A list too long for one page (the quotes, the first and last lines of
   the books): its rows from a file, for the list controls every list page
   shares (util/list-controls.js, `load`).

   The page's HTML holds its own hundred and fifty rows, with plain links,
   and a pager to the rest (partials/list-pager.njk): that is the whole
   list for a search engine and for a reader without JavaScript. With it,
   the first page shows 80, and Show more goes on through them all; a page
   past the first shows its own and the pager until a search, a filter or
   a sort is chosen.

   The other rows are in one file, in the same order and with the same
   words. It is asked for when something needs it, or is about to (a
   search, a filter, a sort, a random one, Show more), and a row is drawn
   when it is first shown: thousands of rows drawn and hidden kept a phone
   busy for seconds (December 24, 2026).

   fileList({ root, results, box, url, early, rowsOf, first, cls })
     root, results   the controls and the box of the list
     box             the <ul> of rows, with data-from (the first row's
                     place in the list) and data-total
     url             the file
     early           a request for it begun before the scripts came
     rowsOf(data)    its rows, each { id, facets, sv, words(), html() }:
                     what the filters and the sorts read, the words the
                     search reads, and the inside of its <li>
     first()         something more to wait for when the page opens with a
                     search (a promise)
     cls             a class more for each row
   -> { opts, own, every(), atRest(), pager(idle), mounted(list), pool() }:
      `opts` goes into mountListControls, and mounted() takes the list it
      returns; pager() is for its onRender, and pool() is for Random. */
import { foldText } from "./fold.js";
import { toast } from "./dom.js";

export function fileList({ root, results, box, url, early = null, rowsOf, first = null, cls = "" }) {
  const own = new Map([...box.querySelectorAll(".lib-item")].map((el) => [el.dataset.id, el]));
  const from = Number(box.dataset.from) || 0, total = Number(box.dataset.total) || 0;
  /* A child's place (src/child-place-js.njk): its rows alone are in the
     file, and few or none of them on the page, so the file is the list. */
  const child = !!window.__childBooks;

  /* A row as the list controls take one: its words folded at the first
     search, its element drawn when it is first shown. */
  function row(r) {
    let hay = null;
    return {
      id: r.id, facets: r.facets, sv: r.sv,
      get hay() { return hay ?? (hay = foldText(r.words().replace(/\s+/g, " "))); },
      set hay(v) { hay = v; },
      make() {
        if (own.has(r.id)) return own.get(r.id);
        const li = document.createElement("li");
        li.className = `lib-item lc-row${cls ? ` ${cls}` : ""}`;
        li.dataset.id = r.id;
        li.innerHTML = r.html();
        return li;
      },
    };
  }

  /* Every row, in the list's order, once it is asked for. */
  let all = null;
  function every() {
    if (!all) {
      const got = early || fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
      early = null;
      all = got.then((d) => rowsOf(d).map(row));
      all.catch(() => { all = null; });
    }
    return all;
  }

  /* Nothing chosen and no more asked for than the page holds: the page's
     own rows stand, and the file is left alone. */
  let resting = false, list = null;
  async function load(state, n) {
    const chosen = !!state.q.trim() || Object.keys(state.f).length > 0 || !!state.sort;
    resting = !chosen;
    if (!chosen && !child && (from > 0 || n <= own.size)) return null;
    /* Opened with a search: its first draw has all the words there are to
       search, so no row joins above the one Back returned to. */
    const opening = !list && !!state.q.trim();
    try {
      const rows = await every();
      if (opening && first) await first();
      return rows;
    } catch (e) {
      if (chosen || child) throw e;
      /* Show more, with no connection: the page's own rows stay. */
      console.warn("[list] file", e);
      toast("This did not load. Check your connection and reload the page.", "bad");
      return null;
    }
  }

  /* The file, asked for a moment before it is needed. */
  const soon = () => { every().catch(() => {}); };
  root.querySelector("[data-lc-q]").addEventListener("focus", soon, { once: true });
  root.querySelector("[data-lc-open]").addEventListener("click", soon, { once: true });
  function near() {
    if (from > 0 || !window.IntersectionObserver) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); soon(); } }, { rootMargin: "600px" });
    io.observe(results.querySelector(".lc-more"));
  }

  const pager = document.querySelector("[data-list-pager]");
  return {
    own, every,
    /* With nothing chosen on the first page, the count is of every row
       and the rows shown are the page's own. */
    atRest: () => resting && from === 0 && !child,
    opts: {
      root, results, box, load,
      total: child ? 0 : total,
      goesOn: !child && from === 0,
      idle: from > 0 && !child ? (r) => own.has(r.id) : null,
      idleCount: root.querySelector("[data-lc-count]").textContent,
    },
    /* A page past the first keeps its pager until something is chosen. */
    pager(idle) { if (pager) pager.hidden = !(idle && from > 0); },
    mounted(l) { list = l; near(); return l; },
    /* The rows a random one is picked from: the ones that match, or with
       nothing chosen every one. */
    async pool() {
      const here = list ? list.matched() : [];
      return resting && from === 0 ? every().catch(() => here) : here;
    },
  };
}
