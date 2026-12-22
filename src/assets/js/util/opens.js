/* Opening and closing a dialog from markup (components/dialog.css):

     <button data-opens="about-x">        opens <dialog id="about-x">
     <a href="/guide/x/" data-opens="about-x">
                                          the same, where the control
                                          is a link that works with
                                          scripts off: an information
                                          button (release 41a)
     <button data-closes>                 inside a dialog, closes it

   and a press on the dimmed page behind an open .dialog closes it too.
   A link opens its dialog only for a plain press: with Ctrl, Cmd,
   Shift or a middle button it goes where it leads, in a new tab or
   window. Escape and the return of focus are the browser's own, since
   every dialog is a native <dialog> opened with showModal(); a link
   that was not focused by the press (Safari does not focus a link on a
   click) gets the focus back by hand. One listener on the document;
   main.js wires it on every page, and a page that uses these may
   import it again: it is wired once. */

let wired = false;
export function wireOpens() {
  if (wired) return;
  wired = true;
  document.addEventListener("click", (ev) => {
    const t = ev.target instanceof Element ? ev.target : null;
    if (!t) return;
    const opener = t.closest("[data-opens]");
    if (opener) {
      const d = document.getElementById(opener.dataset.opens);
      if (!d || typeof d.showModal !== "function") return;
      if (opener.matches("a[href]")) {
        if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
        ev.preventDefault();
      }
      if (d.open) return;
      d.showModal();
      d.addEventListener("close", () => {
        const at = document.activeElement;
        if ((!at || at === document.body) && opener.isConnected) opener.focus({ preventScroll: true });
      }, { once: true });
      return;
    }
    const closer = t.closest("[data-closes]");
    if (closer) { const d = closer.closest("dialog"); if (d) d.close(); return; }
    /* A press on the backdrop lands on the dialog itself, outside its box. */
    if (t.matches("dialog.dialog[open]")) {
      const r = t.getBoundingClientRect();
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) t.close();
    }
  });
}
