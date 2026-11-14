/* Opening and closing a dialog from markup (components/dialog.css):

     <button data-opens="about-x">        opens <dialog id="about-x">
     <button data-closes>                 inside a dialog, closes it

   and a press on the dimmed page behind an open .dialog closes it too.
   Escape and the return of focus are the browser's own, since every
   dialog is a native <dialog> opened with showModal(). One listener on
   the document; a page that uses these imports this file once. */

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
      if (d && typeof d.showModal === "function" && !d.open) d.showModal();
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
