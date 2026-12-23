/* Numbers that count up when a card opens (the owner, 22 November 2026:
   "can we animate those numbers with anime.js"). Each element's own text
   is the final value: its first number (with any thousands commas and
   decimals) runs from zero to that value, and the words around it stay
   as they are, so "96.8%", "79 wpm" and "1,470" all keep their form.

   The zero is written in the caller's own task, before the card is ever
   painted, so the true number is never shown and then taken away; each
   element holds the width of its final number while it counts, so nothing
   beside it steps sideways (plans/motion-2.md, M4). That is why the count
   is done here and not by anime.js, which had to load first: the card
   showed the true speed for 90 ms, dropped to 0.00, and counted.

   A card laid out again while it counts makes its numbers afresh:
   rebind() carries the count on in the new ones, at the place it had
   reached.

   It never runs with reduced motion, and never under automation unless a
   gate asks for it (window.__ttCountUp), so a gate reading the card sees
   the final numbers. The element is hidden from screen readers only while
   it counts, so a screen reader always reads the true number. anime.js
   (MIT) is served from the site for the Earned section's tallies
   (fx/tallies.js). */

import { reducedMotion } from "../util/motion.js";

export const ANIME_URL = "/assets/vendor/animejs-4.5.0/anime.js";
const NUM = /(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?/;
/* --t-count and, near enough, --ease (partials/tokens.css). */
export const COUNT_MS = 600;
const ease = (t) => 1 - (1 - t) ** 4;

const reduced = () => reducedMotion();
let animeP = null;
/* anime.js, loaded once for the page parts that move with it; null if it
   will not load. */
export const loadAnime = () => (animeP ||= import(ANIME_URL).catch(() => { animeP = null; return null; }));

const keyOf = (el, i) => { const m = el.closest("[data-measure]"); return m ? m.dataset.measure : `#${i}`; };
/* The number an element holds: the one text node it is in, so a unit in
   its own element ("points") is left alone. */
function read(el, i) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node = null;
  while (w.nextNode()) if (NUM.test(w.currentNode.nodeValue)) { node = w.currentNode; break; }
  if (!node) return null;
  const text = node.nodeValue, m = NUM.exec(text);
  const to = Number(m[1].replace(/,/g, "") + (m[2] || ""));
  if (!Number.isFinite(to) || to === 0) return null;
  return { el, node, text, key: keyOf(el, i), pre: text.slice(0, m.index), post: text.slice(m.index + m[0].length), to, dec: m[2] ? m[2].length - 1 : 0, comma: m[1].includes(",") };
}
const readAll = (els) => [...els].filter(Boolean).map(read).filter(Boolean);

/* Count each of `els` up to the number it holds, `delay` ms from now.
   Returns { rebind }, or null when nothing counts. `asked`: the caller
   has answered for automation itself (fx/coin-line.js). */
export function countUp(els, { duration = COUNT_MS, delay = 0, asked = false } = {}) {
  if (reduced()) return null;
  if (!asked && navigator.webdriver && !window.__ttCountUp) return null;
  let list = readAll(els);
  if (!list.length) return null;
  let start = 0, over = false;
  const show = (x, t) => {
    const v = t >= 1 ? x.to : x.to * ease(t);
    const s = t >= 1 ? x.text : x.pre + (x.comma ? v.toLocaleString("en-US", { minimumFractionDigits: x.dec, maximumFractionDigits: x.dec }) : v.toFixed(x.dec)) + x.post;
    if (x.node.nodeValue !== s) x.node.nodeValue = s;
  };
  /* Every width is read first, then every element is written. */
  const hold = (t) => {
    for (const x of list) { x.w = x.el.getBoundingClientRect().width; x.inline = getComputedStyle(x.el).display === "inline"; }
    for (const x of list) {
      x.el.setAttribute("aria-hidden", "true");
      if (x.w) x.el.style.minWidth = `${x.w}px`;
      if (x.inline) { x.el.style.display = "inline-block"; x.el.style.textAlign = "end"; }
      show(x, t);
    }
  };
  const free = () => {
    for (const x of list) {
      show(x, 1);
      x.el.removeAttribute("aria-hidden");
      x.el.style.minWidth = "";
      if (x.inline) { x.el.style.display = ""; x.el.style.textAlign = ""; }
    }
  };
  const at = (now) => (start ? Math.min(1, Math.max(0, now - start) / duration) : 0);
  const step = (now) => {
    if (!start) start = now;
    const t = at(now);
    if (t >= 1) { over = true; free(); return; }
    for (const x of list) show(x, t);
    requestAnimationFrame(step);
  };
  hold(0);
  if (delay) setTimeout(() => { delay = 0; requestAnimationFrame(step); }, delay); else requestAnimationFrame(step);
  return {
    /* The card was laid out again: the same numbers, in new elements. One
       whose number is another now stays as it was written. */
    rebind(next) {
      if (over) return;
      const was = new Map(list.map((x) => [x.key, x.to]));
      list = readAll(next).filter((x) => was.get(x.key) === x.to);
      hold(at(performance.now()));
    },
  };
}
