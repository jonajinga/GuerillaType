export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export function on(el, ev, fn, opts) { if (el) el.addEventListener(ev, fn, opts); return () => el && el.removeEventListener(ev, fn, opts); }
export function htmlEscape(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
/* A short message at the foot of the page. `action`, when given, is a
   button after the message, such as Undo ({ label, run }): the message
   then stays longer, and stays while the pointer or focus is on it. */
export function toast(msg, kind, { action } = {}) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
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
