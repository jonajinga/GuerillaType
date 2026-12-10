/* What every panel shares (plans/world-town.md, section 3, "Panels").

   A panel is one page's code made to mount anywhere: in its own page, or
   in a sheet of the world. Each panel module (panels/<name>.js) exports

     mount(el, opts)   draws and wires the panel inside `el`, and returns
                       { root, ready, destroy() }

   and is made here by definePanel():

     definePanel({ page, root, extras, start })

       page     the address of the page the panel comes from, such as
                "/town/central/". Its markup is the panel's markup: the
                page holds it once, either as the page itself or in a
                <template data-panel="<page>"> (partials/town/panels.njk),
                and a panel mounted anywhere else reads it from there.
       root     the selector of the panel's own element on that page,
                such as "[data-missions]".
       extras   ids of elements the panel needs that stand outside its
                root on the page (the Cache's item sheet).
       start    (root, opts, scope) => api. Paints and wires the panel.
                Every listener, timer, frame and observer it makes goes
                through `scope`, so destroy() takes away all of them.

   The markup, in two ways:

     - In its page, `el` is the root itself (or holds it): the markup is
       already there, from the template, and the panel starts at once,
       as the page's script always did. Nothing is fetched.
     - Anywhere else, `el` is empty: the panel reads its page's template
       when this page holds one, or else fetches its page once; it copies
       the root (and its extras) into `el`, and starts. destroy() takes
       the copy out again.

   opts.compact means a sheet: the page's title block (its large title,
   its way back and its information button) is hidden. opts.without
   lists selectors left out of a copy (an extra, or anything inside the
   root): a panel mounted in the town's sheet leaves out its page's own
   #item-sheet, since the town's is the one sheet there. Other options
   belong to each panel (which part or tab to open). A panel never reads
   location.hash itself: its page's script reads it and passes what it
   means as an option.

   A second mount() on the same element destroys the first. */

const live = new WeakMap();
const pages = new Map();

/* A page's markup: the template this page holds for it, or else the page
   fetched once a visit and kept as a parsed document (its template's
   content, when it holds the panel in one). */
const holder = (doc, url) => doc.querySelector(`template[data-panel="${CSS.escape(url)}"]`);
function pageDoc(url) {
  const here = holder(document, url);
  if (here) return Promise.resolve(here.content);
  if (!pages.has(url)) {
    const p = fetch(url, { credentials: "same-origin" })
      .then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.text(); })
      .then((t) => { const doc = new DOMParser().parseFromString(t, "text/html"), tpl = holder(doc, url); return tpl ? tpl.content : doc; });
    p.catch(() => pages.delete(url));
    pages.set(url, p);
  }
  return pages.get(url);
}

/* The scope one mount works in: what it adds, it takes away. */
export function makeScope() {
  const ac = new AbortController();
  const undo = [];
  const scope = {
    signal: ac.signal,
    get alive() { return !ac.signal.aborted; },
    /* target.addEventListener, removed on destroy */
    on(target, type, fn, opts = {}) {
      if (!target || ac.signal.aborted) return;
      target.addEventListener(type, fn, { ...(typeof opts === "boolean" ? { capture: opts } : opts), signal: ac.signal });
    },
    later(fn, ms) { const t = setTimeout(() => { if (!ac.signal.aborted) fn(); }, ms); undo.push(() => clearTimeout(t)); return t; },
    every(fn, ms) { const t = setInterval(fn, ms); undo.push(() => clearInterval(t)); return t; },
    frame(fn) { const t = requestAnimationFrame((now) => { if (!ac.signal.aborted) fn(now); }); undo.push(() => cancelAnimationFrame(t)); return t; },
    /* an observer (Mutation, Resize, Intersection), disconnected on destroy */
    observe(obs) { undo.push(() => obs.disconnect()); return obs; },
    /* anything else to undo */
    add(fn) { undo.push(fn); },
    destroy() {
      if (ac.signal.aborted) return;
      ac.abort();
      for (const f of undo.splice(0).reverse()) { try { f(); } catch { /* keep undoing */ } }
    },
  };
  return scope;
}

export function definePanel({ page, root: rootSel, extras = [], start }) {
  return function mount(el, opts = {}) {
    if (!el) throw new Error("mount: no element");
    if (live.has(el)) live.get(el).destroy();
    opts = { compact: false, ...opts };
    const scope = makeScope();
    const added = [];
    const hidden = [];
    const inst = { root: null, api: null, ready: null, destroy };
    live.set(el, inst);

    function begin(root) {
      inst.root = root;
      if (opts.compact) {
        for (const h of root.querySelectorAll(":scope > .ap-title, :scope > header.page-title")) {
          if (!h.hidden) { h.hidden = true; hidden.push(h); }
        }
      }
      inst.api = start(root, opts, scope) || null;
      return inst;
    }

    const here = el.matches(rootSel) ? el : el.querySelector(rootSel);
    if (here) {
      inst.ready = Promise.resolve(begin(here));
    } else {
      inst.ready = pageDoc(opts.page || page).then((doc) => {
        if (!scope.alive) return inst;
        const src = doc.querySelector(rootSel);
        if (!src) throw new Error(`${page} has no ${rootSel}`);
        const without = opts.without || [];
        const nodes = [src, ...extras.map((id) => doc.getElementById(id)).filter((n) => n && !without.some((s) => n.matches(s)))];
        for (const n of nodes) {
          const c = document.importNode(n, true);
          for (const s of without) for (const x of c.querySelectorAll(s)) x.remove();
          el.append(c); added.push(c);
        }
        return begin(added[0]);
      });
    }

    function destroy() {
      scope.destroy();
      if (inst.api && typeof inst.api.destroy === "function") { try { inst.api.destroy(); } catch { /* gone */ } }
      for (const h of hidden.splice(0)) h.hidden = false;
      for (const n of added.splice(0)) {
        for (const d of n.querySelectorAll("dialog[open]")) d.close();
        n.remove();
      }
      if (live.get(el) === inst) live.delete(el);
    }
    return inst;
  };
}
