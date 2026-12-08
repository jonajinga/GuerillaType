/* The earned line on the results card (release 201; the owner's approval
   of 28 November 2026, regrouped on December 7, 2026): when a run earns
   something, one line under the three numbers, the coin drawing and what
   the run earned ("Earned 34 coins, 48 XP, ..."). The line rises in, the number counts up from 0 and the coin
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

/* What the run earned, in one line (December 7, 2026; the owner's
   decision: coins, XP, service points and achievements meet in one
   place on the card's face):

     "Earned 34 coins, 48 XP, 12 service points, and 2 achievements."

   Each part only when it is more than none, the serial comma from three
   parts, "and" between two, one in the singular ("1 coin"). The coin
   drawing leads the line when coins were earned, and the number of
   coins is the one that counts up. `p` is { coins, xp, service,
   achievements }, each a count. */
const num = (v) => Math.max(0, Math.round(Number(v) || 0));
const said = (n, one, many) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
/* The parts after the coins (or all of them, with no coins), each with
   the words that join it to the one before. */
function others(p) {
  return [
    num(p.xp) > 0 ? `${num(p.xp).toLocaleString("en-US")} XP` : "",
    num(p.service) > 0 ? said(num(p.service), "service point", "service points") : "",
    num(p.achievements) > 0 ? said(num(p.achievements), "achievement", "achievements") : "",
  ].filter(Boolean);
}
/* The sentence's tail, after "Earned " (and after the coins, when they
   lead it): the joins depend on how many parts the whole line has. */
function tailText(p) {
  const coins = num(p.coins) > 0, rest = others(p);
  const all = (coins ? 1 : 0) + rest.length;
  let out = "";
  rest.forEach((t, i) => {
    const at = (coins ? 1 : 0) + i;
    out += at === 0 ? t : all === 2 ? ` and ${t}` : at === all - 1 ? `, and ${t}` : `, ${t}`;
  });
  return `${out}.`;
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
  const text = document.createElement("span");
  text.className = "results__earned-text";
  text.append("Earned ");
  if (coins > 0) {
    const mark = coinMark();
    if (mark) line.append(mark);
    const c = document.createElement("span");
    c.className = "results__earned-coins";
    const n = document.createElement("b");
    n.className = "results__earned-n";
    const digits = document.createElement("span");
    digits.textContent = coins.toLocaleString("en-US");
    n.append(digits);
    c.append(n, coins === 1 ? " coin" : " coins");
    text.append(c);
  }
  const more = document.createElement("span");
  more.className = "results__earned-more";
  more.textContent = tailText(p);
  text.append(more);
  /* The line is the control: pressing it opens the Earned section of
     More about this run (pages/practice-boot.js). Its name is the line;
     a hidden sentence says what it does. */
  const link = document.createElement("button");
  link.type = "button";
  link.className = "results__earned-link";
  link.setAttribute("aria-describedby", "tt-earned-hint");
  link.append(text);
  line.append(link);
  const hint = document.createElement("span");
  hint.className = "visually-hidden";
  hint.id = "tt-earned-hint";
  hint.textContent = "Shows what each was for, in More about this run.";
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
  was.querySelector(".results__earned-more").textContent = now.querySelector(".results__earned-more").textContent;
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
