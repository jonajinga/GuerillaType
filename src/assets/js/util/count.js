/* A count is drawn short and spoken in words (owner, December 9, 2026):
   "12th/1,204" on screen, "12th of 1,204" for a screen reader. The two
   spans are how every page writes one. Text passed in is escaped. */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* The markup, for a caller that builds a string. */
export const countHtml = (short, words) =>
  `<span aria-hidden="true">${esc(short)}</span><span class="visually-hidden">${esc(words)}</span>`;

/* The two spans, for a caller that appends nodes. */
export function countNodes(short, words) {
  const a = document.createElement("span");
  a.setAttribute("aria-hidden", "true");
  a.textContent = short;
  const b = document.createElement("span");
  b.className = "visually-hidden";
  b.textContent = words;
  return [a, b];
}

/* Write a count into an element. */
export function setCount(el, short, words) {
  el.replaceChildren(...countNodes(short, words));
}
