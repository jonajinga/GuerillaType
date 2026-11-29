/* The coin line on the results card (release 201; the owner's approval of
   28 November 2026): when a run raises the coin balance, one line under
   the three numbers, the coin drawing, "+50" and why ("for today's
   mission"). The line rises in, the number counts up from 0 and the coin
   turns once on its vertical axis, all with anime.js, which the site
   serves itself (the same file the count-up and the games load).

   The line is in the page from the start with its final number, so a
   screen reader reads it whole; the drawing says GuerillaCoin to one
   (role="img"). With reduced motion the line is shown at once and still,
   and under automation it moves only when a gate asks
   (window.__ttCoin), as the supply drop does. */

import { ANIME_URL } from "./count-up.js";

const reduced = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

/* The coin drawing: the page's own copy of art/depot/items/coin.svg
   (the template in partials/practice/shell/results-card.njk), its
   gradient ids made new for each copy. */
let copies = 0;
export function coinMark() {
  const t = document.getElementById("tt-coin-mark");
  const src = t && t.content && t.content.firstElementChild;
  if (!src) return null;
  const id = `r${++copies}`;
  const holder = document.createElement("span");
  holder.className = "results__coin";
  holder.innerHTML = src.outerHTML.replace(/\b(coin-[gc])-[a-z0-9]+\b/g, `$1-${id}`);
  const svg = holder.firstElementChild;
  if (svg) { svg.removeAttribute("aria-hidden"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "GuerillaCoin"); }
  return holder;
}

/* { n, reason } -> the line, or null without the drawing. */
export function coinLine(c) {
  const mark = coinMark();
  if (!mark || !c || !(c.n > 0)) return null;
  const line = document.createElement("p");
  line.className = "results__earned";
  line.id = "tt-coins";
  line.dataset.coins = String(c.n);
  const num = document.createElement("b");
  num.className = "results__earned-n";
  num.append("+");
  const digits = document.createElement("span");
  digits.textContent = c.n.toLocaleString("en-US");
  num.append(digits);
  const why = document.createElement("span");
  why.className = "results__earned-why";
  why.textContent = c.reason;
  line.append(mark, num, " ", why);
  return line;
}

/* Play the line once. `still` draws it at once, as with reduced motion. */
export async function playCoinLine(line, still = false) {
  if (!line) return;
  const digits = line.querySelector(".results__earned-n span");
  const mark = line.querySelector(".results__coin");
  const n = Number(line.dataset.coins) || 0;
  if (still || reduced() || (navigator.webdriver && !window.__ttCoin) || !digits || !n) return;
  /* Hidden until anime.js answers, so the line does not flash in its
     final state and then jump; if it never answers, it is shown. */
  line.style.opacity = "0";
  let A = null;
  try { A = await import(ANIME_URL); } catch { A = null; }
  if (!A || !A.animate || !line.isConnected) { line.style.opacity = ""; return; }
  window.__ttCoinAnimated = true;
  const v = { n: 0 };
  const show = () => { digits.textContent = Math.round(v.n).toLocaleString("en-US"); };
  show();
  digits.setAttribute("aria-hidden", "true");
  A.animate(line, { opacity: [0, 1], translateY: [10, 0], duration: 420, ease: "outExpo", onComplete: () => { line.style.opacity = ""; line.style.transform = ""; } });
  A.animate(v, {
    n, duration: 900, delay: 150, ease: "outExpo", onUpdate: show,
    onComplete: () => { v.n = n; show(); digits.removeAttribute("aria-hidden"); },
  });
  if (mark) A.animate(mark, { rotateY: [0, 360], duration: 900, delay: 150, ease: "inOutQuad" });
}
