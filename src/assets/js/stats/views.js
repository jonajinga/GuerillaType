/* Stats shows one thing at a time: the summary, or one of the six
   reports (plans/quiet.md, T1). The address names what is shown
   (/stats/#progress), and an address that names anything inside a
   report (/stats/#mode-bests) shows that report and goes to the part.

   A report that is not shown carries [data-off]: it stays laid out, out
   of sight (stats-summary.css), so its charts keep the width they were
   drawn at. The short script in stats.njk does the first showing before
   the page is painted; this does every later one, on the page and when
   Stats is open over another page (panels.js), where the dialog's box
   scrolls and its one history entry is replaced, never added to
   (util/scroller.js). */
import { scrollerOf, addressHash } from "../util/scroller.js";

/* The element an id names in Stats: the element with that id, or, for
   an id a merged part had (release 255: Recent runs into History, the
   Records timeline into Personal bests, Keys at a glance and the
   characters table into the keyboard, the lesson charts into a list),
   the element that lists it in data-alias, so every older link lands.
   stats.njk's first-paint script and panels.js follow the same rule. */
/* Parts that are gone, and where their old addresses now lead: the
   bigram chord's drawing and chains, which Slowest letter pairs replaced
   in release 256. */
const GONE = { "bigram-chord-svg": "bigram-chord", "bigram-chord-chains": "bigram-chord" };
export function byId(root, id) {
  if (!id) return null;
  const doc = root.ownerDocument || root;
  const el = doc.getElementById(GONE[id] || id);
  if (el && root.contains(el)) return el;
  return root.querySelector(`[data-alias~="${String(id).replace(/["\\]/g, "")}"]`);
}

export function mountViews(root, { signal, onShow } = {}) {
  const app = root.querySelector("[data-stats]");
  if (!app) return null;
  const views = [...app.querySelectorAll("[data-stats-view]")];
  const links = [...app.querySelectorAll(".stats-nav a[href^='#']")];
  const byHash = (hash) => {
    let el = null;
    try { el = hash && hash.length > 1 ? byId(app, decodeURIComponent(hash.slice(1))) : null; } catch {}
    return el && app.contains(el) ? el : null;
  };

  let going = 0;
  /* A wheel, a touch or a key is the person scrolling: stop following. */
  for (const type of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(type, () => { going++; }, { signal, passive: true, capture: true });
  function show(el, { focus = true, scroll = true } = {}) {
    const view = (el && el.closest("[data-stats-view]")) || views[0];
    const changed = view.hasAttribute("data-off");
    for (const v of views) v.toggleAttribute("data-off", v !== view);
    app.dataset.view = view.id;
    for (const a of links) {
      if (a.getAttribute("href") === "#" + view.id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    if (changed && onShow) { try { onShow(view.id); } catch (e) { console.warn("[stats] view", e); } }
    const part = el && el !== view && view.contains(el) ? el : null;
    /* A part inside a closed "Show as a table" opens it. */
    for (let d = part && part.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) d.open = true;
    const sc = scrollerOf(app);
    if (scroll) {
      if (part) {
        /* The report fills in after it is shown (charts, lists that
           load), which moves the part. Go to it again as that happens,
           until the person scrolls or goes elsewhere. */
        const box = part.closest(".stats-section") || part;
        const my = ++going;
        const go = () => {
          if (my !== going) return;
          sc.to(box.getBoundingClientRect().top + sc.top - sc.coverBottom() - 12);
        };
        go();
        for (const ms of [120, 400, 900, 1600, 2600]) setTimeout(go, ms);
      } else {
        going++;
        if (changed) sc.to(0);
      }
    }
    if (focus) {
      const target = part || view.querySelector(".page-title__heading");
      if (target) {
        if (!target.matches("a[href], button, input, select, textarea, summary, [tabindex]")) target.setAttribute("tabindex", "-1");
        try { target.focus({ preventScroll: true }); } catch {}
      }
    }
    return view;
  }

  /* A link to a part of Stats, anywhere in it. */
  app.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest("a[href^='#']");
    if (!a || !app.contains(a)) return;
    const hash = a.getAttribute("href");
    const home = hash === "#summary";
    const el = home ? views[0] : byHash(hash);
    if (!el) return;
    e.preventDefault();
    if (!home) addressHash(hash, app);
    else if (location.hash) addressHash(location.pathname + location.search, app);
    show(el);
  }, { signal });

  /* Back, Forward, and a link from outside to this page. */
  const follow = () => { show(byHash(location.hash) || views[0], { focus: false }); };
  addEventListener("hashchange", follow, { signal });
  addEventListener("popstate", follow, { signal });

  /* The first showing: the address as it stands. Focus stays where the
     page put it. */
  const first = byHash(location.hash);
  show(first || views[0], { focus: false, scroll: !!first });

  return { show, reveal: (el) => show(el) };
}
