/* The states the page's own frame is styled by, as marks on <html>, each kept
   in this one place:

     data-sheet          a sheet or a dialog that holds the page still is open
     data-sheet-menu     your picture's menu is open (a sheet on a phone)
     data-sheet-pins     the pinned tests hang under their button, not a sheet
     data-key-card       the card before a lesson with new keys is up
     data-results-up     the results card shows
     data-text-whole     a text shown whole is on the page
     data-tags-open      the list of tags on the results card is open
     data-held-header    focus is in the header, or it was called back in a run
     data-held-bar       focus is in the test's bar

   They were html:has(.sheet[open]) and its kin. Each :has() on the page's
   frame is looked at again whenever anything is added anywhere on the page:
   1.7 ms a time, and a key could pay it. What a page simply has is written at
   the build (lib/page-has.js).

   A mark is never set by whoever opens or closes a thing. It is read again
   from the page whenever that could have changed: the attribute itself,
   however it was changed (a press, Escape, a pull, a script), the thing taken
   off the page while it was open, and a page come back to from the browser's
   own memory. So no way of closing a thing can leave its mark behind. */
const html = typeof document === "undefined" ? null : document.documentElement;
const mark = (name, on) => { if (html.hasAttribute(name) !== !!on) html.toggleAttribute(name, !!on); };
const $ = (sel) => document.querySelector(sel);

export const LOCKING = ".dialog[open], .rules-dialog[open], .sheet[open], .mode-sheet[open], .tab-sheet[open]";
/* The box an open thing stands in, watched while it is open. */
const gone = html && new MutationObserver(() => sheets());
function sheets() {
  const open = [...document.querySelectorAll(`${LOCKING}, .picture-menu[open]`)];
  mark("data-sheet", open.some((d) => d.matches(LOCKING)));
  mark("data-sheet-menu", open.some((d) => d.matches(".picture-menu")));
  mark("data-sheet-pins", open.some((d) => d.matches(".pins-menu:not(:modal)")));
  mark("data-key-card", open.some((d) => d.matches(".key-card")));
  gone.disconnect();
  for (const d of open) for (let up = d.parentNode; up && up !== document; up = up.parentNode) gone.observe(up, { childList: true });
}
function held() {
  const header = $(".site-header"), bar = $(".test-bar");
  mark("data-held-header", header && (header.hasAttribute("data-awake") || header.matches(":focus-within")));
  mark("data-held-bar", bar && bar.matches(":focus-within"));
}
function card() {
  const r = document.getElementById("tt-results");
  mark("data-results-up", r && !r.hidden);
  mark("data-tags-open", $(".run-tags__list:not([hidden])"));
  whole();
}
function whole() { mark("data-text-whole", $(".tt-text--full, .tt-text--reader")); }

/* For a script that puts a text of its own on the page, or takes it away. */
export function refreshMarks() { sheets(); card(); held(); }

if (html) {
  new MutationObserver(sheets).observe(document, { subtree: true, attributes: true, attributeFilter: ["open"] });
  const r = document.getElementById("tt-results"), t = document.getElementById("tt-text"), h = $(".site-header"), b = document.body;
  /* The card is empty while a person types, so nothing here runs on a key. */
  if (r) new MutationObserver(card).observe(r, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden"] });
  if (t) new MutationObserver(whole).observe(t, { attributes: true, attributeFilter: ["class"] });
  if (h) new MutationObserver(held).observe(h, { attributes: true, attributeFilter: ["data-awake"] });
  /* A run's start looks again: a focused button may have left the page, which
     tells no one. */
  if (b) new MutationObserver(held).observe(b, { attributes: true, attributeFilter: ["data-running"] });
  document.addEventListener("focusin", held);
  document.addEventListener("focusout", () => queueMicrotask(held));
  window.addEventListener("pageshow", refreshMarks);
  refreshMarks();
}
