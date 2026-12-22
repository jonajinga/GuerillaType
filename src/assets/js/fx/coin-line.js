/* The earned line on the results card (release 201; the owner's approval
   of 28 November 2026, regrouped on December 7, 2026): when a run earns
   something, one line under the three numbers, the coin drawing and what
   the run earned ("Earned 34 coins, 0.40 wpm measured speed, ..."). The line rises in, the number counts up from 0 and the coin
   turns once on its vertical axis, all with anime.js, which the site
   serves itself (the same file the count-up and the games load).

   The line is in the page from the start with its final number, so a
   screen reader reads it whole; the drawing says GuerillaCoin to one
   (role="img"). With reduced motion the line is shown at once and still,
   and under automation it moves only when a gate asks
   (window.__ttCoin), as the supply drop does. */

import { reducedMotion } from "../util/motion.js";
import { icon } from "../util/icons.js";
import { ANIME_URL } from "./count-up.js";
import { insigniaSvg } from "../og/rank-art.js";
import { ownRankNo } from "../social/rank-tag.js";

const reduced = () => reducedMotion();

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

/* The service mark (the field logbook, plans/service-mark-and-books.md):
   the page's own copy of the drawing (the template in
   partials/practice/shell/results-card.njk), its ids made new for each
   copy. A picture: the words it stands for stay beside it for a screen
   reader. */
let books = 0;
export function logbookMark() {
  const t = document.getElementById("tt-logbook-mark");
  const src = t && t.content && t.content.firstElementChild;
  if (!src) return null;
  const holder = document.createElement("span");
  holder.className = "results__logbook";
  holder.innerHTML = src.outerHTML.replace(/\b(fc\d+)-lb\d+\b/g, `$1-rl${++books}`);
  return holder;
}

/* The measured speed's mark: your own rank's insignia (the owner,
   December 13, 2026: "use the user's current rank for that logo"). The measured speed sets the level and a
   rank is a band of levels, so the mark grows with you. Before a first
   rank it is the Recruit's. The kind keeps its old name, "compass", in
   the card's data attributes. */
export function compassMark() {
  let n = 1;
  try { n = ownRankNo() || 1; } catch { n = 1; }
  const holder = document.createElement("span");
  holder.className = "results__logbook results__rankmark";
  holder.innerHTML = insigniaSvg(n, { size: 20 });
  const svg = holder.firstElementChild;
  if (svg) { svg.removeAttribute("role"); svg.removeAttribute("aria-label"); svg.setAttribute("aria-hidden", "true"); }
  return holder;
}

/* The achievements mark, the brass medal on its olive drape (release 346;
   plans/earned-tallies.md), the same way, its gradient ids made new for
   each copy. */
let medals = 0;
export function honorMark() {
  const t = document.getElementById("tt-honor-mark");
  const src = t && t.content && t.content.firstElementChild;
  if (!src) return null;
  const holder = document.createElement("span");
  holder.className = "results__logbook results__honor";
  holder.innerHTML = src.outerHTML.replace(/\b(hg\d+[a-z])-h\d+\b/g, `$1-rh${++medals}`);
  return holder;
}

/* What the run earned, as one button (release 344; named by the word
   Earned and ended by a chevron since December 22, 2026, so the numbers
   say what they are and that they open):

     Earned  [coin] 34   [compass] 48   [logbook] 12   [medal] 2  >

   Each figure is a number beside its mark, the coin for GuerillaCoin, the
   logbook for service points, the compass for the measured speed and the brass medal
   (release 346) for achievements.
   A figure with none is left out, and one alone shows alone. Every
   figure carries its words for a screen reader and for a tooltip
   ("34 GuerillaCoin", "0.40 wpm measured speed", "12 service points", "2 achievements"),
   and the whole row is one button that opens the Earned section, named
   by the whole sentence ("Earned 34 coins, 0.40 wpm measured speed, 12 service points,
   and 2 achievements."). The row wraps between figures, never inside
   one. `p` is { coins, speed, service, achievements }: the others are counts, and `speed` is the measured speed's rise, { value: "0.40", unit: "wpm" }. */
const num = (v) => Math.max(0, Math.round(Number(v) || 0));
const said = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const fmt = (n) => n.toLocaleString("en-US");
/* The figures after the coins, in order. */
function others(p) {
  const out = [];
  if (p.speed && Number(p.speed.value) > 0) out.push({ n: String(p.speed.value), words: `${p.speed.value} ${p.speed.unit} measured speed`, mark: "compass" });
  if (num(p.service) > 0) out.push({ n: num(p.service), words: said(num(p.service), "service point", "service points"), mark: "logbook" });
  if (num(p.achievements) > 0) out.push({ n: num(p.achievements), words: said(num(p.achievements), "achievement", "achievements"), mark: "medal" });
  return out;
}
/* The sentence the button is named by: "Earned 34 coins, 0.40 wpm measured speed, and 2
   achievements." (the serial comma, "and" between two). */
function sentence(p) {
  const parts = [];
  if (num(p.coins) > 0) parts.push(said(num(p.coins), "coin", "coins"));
  for (const o of others(p)) parts.push(o.words);
  const all = parts.length;
  const body = all <= 2 ? parts.join(" and ") : `${parts.slice(0, -1).join(", ")}, and ${parts[all - 1]}`;
  return `Earned ${body}.`;
}
function fig(words, mark) {
  const f = document.createElement("span");
  f.className = "results__fig";
  f.setAttribute("data-tip", words);
  f.setAttribute("data-tip-quiet", "");
  if (mark) f.append(mark);
  return f;
}
function hiddenWords(words) {
  const w = document.createElement("span");
  w.className = "visually-hidden";
  w.textContent = ` ${words}`;
  return w;
}
function writeFigures(el, p) {
  const nodes = [];
  for (const o of others(p)) {
    const f = fig(o.words);
    f.dataset.earned = o.mark;
    if (o.mark === "logbook") { const m = logbookMark(); if (m) f.append(m); }
    else if (o.mark === "compass") { const m = compassMark(); if (m) f.append(m); }
    else if (o.mark === "medal") { const m = honorMark(); if (m) f.append(m); }
    const n = document.createElement("b");
    n.className = "results__fig-n";
    n.textContent = typeof o.n === "string" ? o.n : fmt(o.n);
    f.append(n);
    f.append(hiddenWords(o.words.replace(/^[\d,.]+ /, "")));
    nodes.push(f);
  }
  el.replaceChildren(...nodes);
}
export function earnedLine(p) {
  if (!p || !(num(p.coins) > 0 || others(p).length)) return null;
  const coins = num(p.coins);
  const box = document.createElement("div");
  box.className = "results__earned-box";
  const line = document.createElement("p");
  line.className = "results__earned results__earned-line";
  line.id = "tt-coins";
  line.dataset.coins = String(coins);
  /* The line is the control: pressing it opens the Earned section of
     Details (pages/practice-boot.js). A hidden sentence says
     what it does. */
  const link = document.createElement("button");
  link.type = "button";
  link.className = "results__earned-link";
  link.setAttribute("aria-describedby", "tt-earned-hint");
  link.setAttribute("aria-label", sentence(p));
  const word = document.createElement("span");
  word.className = "results__earned-word";
  word.textContent = "Earned";
  link.append(word);
  if (coins > 0) {
    const mark = coinMark();
    const svg = mark && mark.firstElementChild;
    if (svg) { svg.removeAttribute("role"); svg.removeAttribute("aria-label"); svg.setAttribute("aria-hidden", "true"); }
    const f = fig(`${fmt(coins)} GuerillaCoin`, mark);
    f.classList.add("results__fig--coins");
    const n = document.createElement("b");
    n.className = "results__fig-n results__earned-n";
    const digits = document.createElement("span");
    digits.textContent = fmt(coins);
    n.append(digits);
    f.append(n, hiddenWords("GuerillaCoin"));
    link.append(f);
  }
  const more = document.createElement("span");
  more.className = "results__earned-more";
  writeFigures(more, p);
  link.append(more);
  link.insertAdjacentHTML("beforeend", `<span class="results__earned-chevron" aria-hidden="true">${icon("chevron-right")}</span>`);
  line.append(link);
  const hint = document.createElement("span");
  hint.className = "visually-hidden";
  hint.id = "tt-earned-hint";
  hint.textContent = "Shows what each was for, in Details.";
  box.append(line, hint);
  return box;
}
/* The line again, when a part arrives after the card is drawn (the
   service points). The coins already counting up are left alone. */
export function updateEarned(box, p) {
  const fresh = earnedLine(p);
  if (!box || !fresh) return false;
  const was = box.querySelector("#tt-coins"), now = fresh.querySelector("#tt-coins");
  if (!was || was.dataset.coins !== now.dataset.coins) {
    const off = box.querySelector(".results__earned-link");
    const wasOff = off ? off.disabled : false;
    box.replaceChildren(...fresh.childNodes);
    if (wasOff) box.querySelector(".results__earned-link").disabled = true;
    return true;
  }
  was.querySelector(".results__earned-more").replaceChildren(...now.querySelector(".results__earned-more").childNodes);
  was.querySelector(".results__earned-link").setAttribute("aria-label", now.querySelector(".results__earned-link").getAttribute("aria-label"));
  return true;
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
