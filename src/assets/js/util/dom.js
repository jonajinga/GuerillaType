export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export function on(el, ev, fn, opts) { if (el) el.addEventListener(ev, fn, opts); return () => el && el.removeEventListener(ev, fn, opts); }
export function htmlEscape(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
/* A short message at the foot of the page (components/toast.css; the
   board's B6): a mark, the message, and `action`, when given, a button
   after it, such as Undo ({ label, run }). With an action it stays
   longer, and stays while the pointer or focus is on it. Wherever
   something can be undone, its toast carries Undo; a confirmation asks
   first only where it cannot (plans/boards.md, "The Apple way, family
   B"). The mark is the family's worked or alert (art/icons/site.json),
   written here by scripts/gen-icons.mjs with the close, information, and
   trash signs that other scripts take from here. */
const MARKS = {
  /* icons:start done=worked bad=alert x=close info trash share */
  "done": "M1.09 8.75a9 9 0 0 1 17.82 0l.01.03q.08.6.08 1.22A9 9 0 1 1 1.09 8.75m15.49 4.89a9 9 0 0 1-13.16 0A7.3 7.3 0 0 1 2.5 10a7.2 7.2 0 0 1 2.2-5.3A7.2 7.2 0 0 1 10 2.5a7.2 7.2 0 0 1 5.3 2.2 7.2 7.2 0 0 1 2.2 5.3q0 2-.92 3.64m-7.64-2.73L6.68 8.78a1 1 0 0 0-1.4.04 1 1 0 0 0 .04 1.4l3 2.83a1 1 0 0 0 1.4-.04l.02-.02 5.17-5.83a1 1 0 0 0-.8-1.65 1 1 0 0 0-.68.33z",
  "bad": "M10 1.71q-.48 0-.96.88L1.9 15.61l-.44.8q-.48.89-.22 1.32.26.45 1.26.44h15q1 0 1.26-.44.26-.44-.22-1.32l-.44-.8-7.14-13.02q-.48-.88-.96-.88m0 2.25L3.58 15.67h12.84zm-.84 2.45a.8.8 0 0 1 .59-.24h.5q.34 0 .59.24.23.25.24.59v3.67c0 .46-.37.83-.83.83h-.5a.83.83 0 0 1-.83-.83V7q0-.34.24-.59m-.33 7.26c0-.65.52-1.17 1.17-1.17a1.17 1.17 0 1 1-1.17 1.17",
  "x": "M10 8.5 4.6 3a1 1 0 0 0-1.5 0 1 1 0 0 0 0 1.5L8.5 10 3 15.4a1 1 0 0 0 0 1.5 1 1 0 0 0 1.5 0l5.4-5.4 5.4 5.4a1 1 0 0 0 1.5 0 1 1 0 0 0 0-1.5L11.5 10 17 4.6a1 1 0 0 0 0-1.5 1 1 0 0 0-1.5 0z",
  "info": "M10 1a9 9 0 1 0 9 7.8A9 9 0 0 0 10 1m0 15.5a9 9 0 0 0 6.6-2.9q.9-1.6.9-3.6 0-3-2.2-5.3A7 7 0 0 0 10 2.5q-3 0-5.3 2.2A7 7 0 0 0 2.5 10q0 2 1 3.6a9 9 0 0 0 6.5 2.9m0-12.3a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 1 0 0-2.6m.3 4q.7 0 .8.8v4.3q-.1.8-.8.9h-.6a1 1 0 0 1-.8-.9V9q.1-.8.8-.8z",
  "trash": "M12.33.83H7.67a1 1 0 0 0-1 1v1q0 .23.09.43H2.33c-.36 0-.66.3-.66.67v.64c0 .37.3.67.66.67h15.34c.36 0 .66-.3.66-.67v-.64c0-.37-.3-.67-.66-.67h-4.43q.09-.2.09-.43v-1a1 1 0 0 0-1-1m-8.8 5.92q0-.2.08-.31.1-.1.31-.11h12.16q.2 0 .31.11.1.1.08.31l-.84 10.76q-.13 1.66-1.8 1.66H6.17q-1.67 0-1.8-1.66zm2.34 10.64-.75-9.56h9.76l-.75 9.56q-.02.28-.3.28H6.17q-.29 0-.3-.28m2.24-8.22h.2c.36 0 .66.3.66.66v5.34c0 .36-.3.66-.66.66h-.2a.67.67 0 0 1-.67-.66V9.83c0-.36.3-.66.67-.66m3.86 0h-.19c-.37 0-.67.3-.67.66v5.34c0 .36.3.66.67.66h.19c.37 0 .67-.3.67-.66V9.83c0-.36-.3-.66-.67-.66",
  "share": "M10 .7 4.8 6.2h4.3v6.3H11V6.2h4.2zM4 9.6h1.8q.9 0 1-1-.1-.7-1-.8H4q-2.7 0-2.7 2.7v5.7q0 2.7 2.7 2.7h12q2.7 0 2.7-2.7v-5.7q0-2.7-2.7-2.7h-1.8q-.9 0-1 .9.1.8 1 .9H16q1 0 1 .9v5.7q0 .9-1 .9H4q-1 0-1-1v-5.6q0-1 1-1",
  /* icons:end */
};
export const mark = (name, extra = "") => `<svg class="icon${extra && ` ${extra}`}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><path d="${MARKS[name]}"/></svg>`;
export function toast(msg, kind, { action } = {}) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = "";
  const t = document.createElement("template");
  t.innerHTML = mark(kind === "bad" ? "bad" : "done", "toast__mark");
  el.append(t.content.firstChild);
  const words = document.createElement("span");
  words.className = "toast__text";
  words.textContent = msg;
  el.append(words);
  el.classList.toggle("toast--bad", kind === "bad");
  el.classList.toggle("toast--action", !!action);
  const hide = () => { el.dataset.show = "false"; setTimeout(() => { if (el.dataset.show !== "true") el.hidden = true; }, 240); };
  const wait = (ms) => { clearTimeout(toast._t); toast._t = setTimeout(hide, ms); };
  if (action) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "toast__action";
    b.textContent = action.label;
    b.addEventListener("click", () => { clearTimeout(toast._t); hide(); action.run(); });
    el.append(" ", b);
    el.onpointerenter = el.onfocusin = () => clearTimeout(toast._t);
    el.onpointerleave = el.onfocusout = () => wait(4000);
  } else {
    el.onpointerenter = el.onfocusin = el.onpointerleave = el.onfocusout = null;
  }
  el.hidden = false;
  el.dataset.show = "true";
  wait(action ? 8000 : 2400);
}
