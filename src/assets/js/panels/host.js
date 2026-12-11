/* What every panel shares.

   A panel is one page's code, kept apart from the page's script so the
   page's script stays a thin wrapper. Each panel module (panels/<name>.js)
   exports

     mount(el, opts)   wires the panel inside `el`, and returns
                       { root, ready, destroy() }

   and is made here by definePanel():

     definePanel({ root, start })

       root     the selector of the panel's own element on its page,
                such as "[data-missions]". Its markup is the page's own,
                from the template; `el` is the root itself or holds it.
       start    (root, opts, scope) => api. Paints and wires the panel.
                Every listener, timer, frame and observer it makes goes
                through `scope`, so destroy() takes away all of them.

   Options belong to each panel (which part or tab to open). A panel never
   reads location.hash itself: its page's script reads it and passes what
   it means as an option.

   A second mount() on the same element destroys the first. */

const live = new WeakMap();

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

export function definePanel({ root: rootSel, start }) {
  return function mount(el, opts = {}) {
    if (!el) throw new Error("mount: no element");
    if (live.has(el)) live.get(el).destroy();
    const scope = makeScope();
    const inst = { root: null, api: null, ready: null, destroy };
    live.set(el, inst);

    const here = el.matches(rootSel) ? el : el.querySelector(rootSel);
    if (!here) throw new Error(`mount: no ${rootSel}`);
    inst.root = here;
    inst.api = start(here, opts, scope) || null;
    inst.ready = Promise.resolve(inst);

    function destroy() {
      scope.destroy();
      if (inst.api && typeof inst.api.destroy === "function") { try { inst.api.destroy(); } catch { /* gone */ } }
      if (live.get(el) === inst) live.delete(el);
    }
    return inst;
  };
}
