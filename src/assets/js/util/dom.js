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
   B"). The mark is Lucide's circle-check or circle-alert, the files of
   src/assets/img/icons/, path for path. */
const MARKS = {
  done: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  bad: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
};
export function toast(msg, kind, { action } = {}) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = "";
  const t = document.createElement("template");
  t.innerHTML = `<svg class="icon toast__mark" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${MARKS[kind === "bad" ? "bad" : "done"]}</svg>`;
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
