/* Numbers that count up when a card opens (the owner, 22 November 2026:
   "can we animate those numbers with anime.js"). Each element's own text
   is the final value: its first number (with any thousands commas and
   decimals) runs from zero to that value, and the words around it stay
   as they are, so "96.8%", "79 wpm" and "1,470" all keep their form.

   It never runs with reduced motion, and never under automation unless a
   gate asks for it (window.__ttCountUp), so a gate reading the card sees
   the final numbers. The text is set to its final value first and the
   element is hidden from screen readers only while it counts, so a
   screen reader always reads the true number. anime.js (MIT) is served
   from the site and loaded only when a card counts. */

import { reducedMotion } from "../util/motion.js";

export const ANIME_URL = "/assets/vendor/animejs-4.5.0/anime.js";
const NUM = /(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?/;

const reduced = () => reducedMotion();
let animeP = null;
/* anime.js, loaded once for every page part that moves with it (the
   Earned section's tallies too, fx/tallies.js); null if it will not load. */
export const loadAnime = () => (animeP ||= import(ANIME_URL).catch(() => { animeP = null; return null; }));

/* `within`: with anime.js still on its way after so many ms, the numbers
   stay as they are, rather than fall to zero after they have been read. */
export async function countUp(els, { duration = 900, within = Infinity } = {}) {
  if (reduced()) return;
  if (navigator.webdriver && !window.__ttCountUp) return;
  /* The number lives in one text node; only that node changes, so a
     unit in its own element ("points") is left alone. */
  const textNodes = (el) => { const out = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) out.push(w.currentNode); return out; };
  const list = [...els].filter(Boolean).map((el) => {
    const node = textNodes(el).find((t) => NUM.test(t.nodeValue));
    if (!node) return null;
    const text = node.nodeValue, m = NUM.exec(text);
    const to = Number(m[1].replace(/,/g, "") + (m[2] || ""));
    if (!Number.isFinite(to) || to === 0) return null;
    return { el, node, pre: text.slice(0, m.index), post: text.slice(m.index + m[0].length), to, dec: m[2] ? m[2].length - 1 : 0, comma: m[1].includes(","), v: 0 };
  }).filter(Boolean);
  if (!list.length) return;
  const asked = performance.now();
  const A = await loadAnime();
  if (!A || !A.animate || performance.now() - asked > within) return;
  const show = (x) => {
    const n = x.comma
      ? x.v.toLocaleString(undefined, { minimumFractionDigits: x.dec, maximumFractionDigits: x.dec })
      : x.v.toFixed(x.dec);
    x.node.nodeValue = x.pre + n + x.post;
  };
  for (const x of list) {
    x.el.setAttribute("aria-hidden", "true");
    show(x);
    A.animate(x, {
      v: x.to, duration, ease: "outExpo",
      onUpdate: () => show(x),
      onComplete: () => { x.v = x.to; show(x); x.el.removeAttribute("aria-hidden"); },
    });
  }
}
