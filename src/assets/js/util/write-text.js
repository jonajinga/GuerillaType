/* A number or a line that changes while a person types is written into the
   text already there. Setting textContent puts a new piece of text in its
   place, and anything added to a page has the browser look again at every
   element a :has() rule hangs on, the whole page among them (html:has(.sheet
   [open]) and its kin): 1 to 3 ms a time, and five times that on a slow
   phone (December 23, 2026). Nothing is written when nothing changed. */
export function writeText(el, text) {
  if (!el) return;
  const t = String(text), n = el.firstChild;
  if (n && n === el.lastChild && n.nodeType === 3) { if (n.data !== t) n.data = t; } else if (el.textContent !== t) el.textContent = t;
}
export default writeText;
