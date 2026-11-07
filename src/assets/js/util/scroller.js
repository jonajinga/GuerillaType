/* Where a part of the page scrolls, and what covers its top edge.

   Settings and Stats are pages, and they also open over any page in a
   full-screen dialog (panels.js), with the same markup and the same
   scripts. On the page the window scrolls and the site's header covers
   its top; in the dialog its own box scrolls ([data-panel-scroll]) and
   nothing covers it, since the dialog's bar sits above the box. The
   scripts those two pages share (contents.js, settings-page.js) ask here
   instead of asking the window, so one piece of code serves both.

   Every position is in the window's coordinates, as
   getBoundingClientRect() gives them. */

const WINDOW = {
  el: null,
  target: window,
  inPanel: false,
  get top() { return window.scrollY; },
  /* Where the visible part begins and ends, in the window. */
  viewTop() { return 0; },
  viewBottom() { return window.innerHeight; },
  scrollHeight() { return document.documentElement.scrollHeight; },
  to(top, behavior = "auto") { window.scrollTo({ top: Math.max(0, top), behavior }); },
  by(dy) { window.scrollBy(0, dy); },
  /* The bottom of what covers the top: the site's header. */
  coverBottom() {
    const header = document.getElementById("site-header") || document.querySelector(".site-header");
    return header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  },
};

function boxScroller(box) {
  return {
    el: box,
    target: box,
    inPanel: true,
    get top() { return box.scrollTop; },
    viewTop() { return box.getBoundingClientRect().top; },
    viewBottom() { return box.getBoundingClientRect().bottom; },
    scrollHeight() { return box.scrollHeight; },
    to(top, behavior = "auto") { box.scrollTo({ top: Math.max(0, top), behavior }); },
    by(dy) { box.scrollBy(0, dy); },
    coverBottom() { return Math.max(0, box.getBoundingClientRect().top); },
  };
}

/* The scroller that holds `el`. */
export function scrollerOf(el) {
  const box = el && el.closest ? el.closest("[data-panel-scroll]") : null;
  return box ? boxScroller(box) : WINDOW;
}

/* Put a section in the address. On the page that is a new entry, so
   Back returns to the section before; in the dialog the entry is
   replaced, so the dialog keeps the one entry it opened with and Back
   closes it (panels.js). */
export function addressHash(hash, el) {
  if (location.hash === hash) return;
  try {
    if (scrollerOf(el).inPanel) history.replaceState(history.state, "", hash);
    else history.pushState(null, "", hash);
  } catch {}
}
