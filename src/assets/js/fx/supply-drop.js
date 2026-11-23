/* A supply drop on the results card (plans/guerrilla-theme.md, item 6;
   engine/depot.js dropFor): a small crate beside the line that says what
   it held. The crate is a drawing, not an icon: its ink follows the
   theme (currentColor) and only the coins keep their brass.

   It opens with anime.js once the card is shown, never during a run:
   the lid lifts and the coins rise. With reduced motion it is drawn open
   at once and nothing moves, and under automation it opens only when a
   gate asks (window.__ttDrop), as the count-up does. The words beside it
   are in the page from the start, so a screen reader reads them whole;
   the crate is hidden from one. */

import { ANIME_URL } from "./count-up.js";

const BRASS = "#C29A2C", BRASS_DARK = "#6A5007";
export function crateSvg() {
  const coin = (x, k) => `<g class="drop-crate__coin" data-k="${k}"><circle cx="${x}" cy="7" r="2.6" fill="${BRASS}" stroke="${BRASS_DARK}" stroke-width=".8"/></g>`;
  return `<svg class="drop-crate" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" focusable="false">`
    + coin(10, 0) + coin(14, 1) + coin(18, 2)
    + `<g class="drop-crate__box" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">`
    + `<rect x="4" y="12" width="20" height="12" rx="1.5"/><path d="M4 18h20M10 12v12M18 12v12"/></g>`
    + `<g class="drop-crate__lid"><rect x="3" y="8.5" width="22" height="3.5" rx="1" fill="currentColor"/></g></svg>`;
}

const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

/* Open the crate in `line`. */
export async function openDrop(line, still = false) {
  const svg = line && line.querySelector(".drop-crate");
  if (!svg) return;
  const done = () => { line.dataset.open = "true"; };
  if (still || reduced() || (navigator.webdriver && !window.__ttDrop)) { done(); return; }
  let A = null;
  try { A = await import(ANIME_URL); } catch { A = null; }
  if (!A || !A.animate) { done(); return; }
  line.dataset.open = "moving";
  window.__ttDropAnimated = true;
  const lid = svg.querySelector(".drop-crate__lid");
  const coins = [...svg.querySelectorAll(".drop-crate__coin")];
  A.animate(svg, { translateY: [0, -2, 0, -1, 0], duration: 420, ease: "inOutQuad" });
  A.animate(lid, { rotate: [0, -38], translateY: [0, -2], duration: 520, delay: 380, ease: "outBack" });
  coins.forEach((c, i) => A.animate(c, {
    opacity: [0, 1], translateY: [8, -1 - (i % 2) * 2], duration: 560, delay: 620 + i * 90, ease: "outExpo",
    onComplete: i === coins.length - 1 ? done : undefined,
  }));
}
