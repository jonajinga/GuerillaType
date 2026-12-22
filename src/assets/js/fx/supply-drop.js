/* A supply drop on the results card (plans/guerrilla-theme.md, item 6;
   engine/depot.js dropFor; release 229, the owner, November 30, 2026: "i
   envision an aircraft flying by and dropping a better drawn crate and
   it opening to reveal the guerilla coin. no need to write the supply
   drop text. animate it nicely").

   Over the card, on a stage that takes no room (December 22, 2026: the
   drop kept 96 px for as long as the card was up, and showed a second
   coin figure that read as extra): a small cargo aircraft crosses, a
   wooden crate with two straps falls from it under a parachute, lands on
   the Earned button over its coin figure, its lid opens, and what it held
   sinks into that figure, which counts it already. Then the stage is
   gone. About 2.7 seconds, with the browser's own Web Animations; no
   library.

   The aircraft, the parachute and the crate are pictures, not icons:
   ink and paper are the theme's (currentColor, --bg-0), and only the
   coin keeps its brass. The stage says nothing to a screen reader and
   takes no pointer or focus; one plain sentence beside it ("Supply
   drop: 23 coins.") is in the page from the start and stays. The page is
   drawn in its last state, which has no stage, so with reduced motion, or
   if anything fails, the Earned button simply holds the coins, and its
   section says how many came from the drop. Under automation it moves only when a gate asks
   (window.__ttDrop), as the count-up does. */

import { reducedMotion } from "../util/motion.js";
import { coinMark } from "./coin-line.js";

/* Seen from the side, flying right: a high wing over a deep body, an
   engine and its propeller's blur, an upswept tail with the cargo ramp
   under it, the cockpit's windows and a side door. */
const PLANE = `<svg class="drop__plane" viewBox="0 0 80 30" width="80" height="30" focusable="false">`
  + `<g fill="var(--bg-0)" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">`
  + `<path d="M5 6h6l9 8"/>`
  + `<path d="M20 13h40c7 0 12 2.5 14 6c-2 3.5-7 5-14 5H24c-6 0-11-2-14-6l-5-12h6l9 8"/>`
  + `<path d="M3 15h11"/>`
  + `<path d="M31 12.5 33 9h24l1 3.5"/>`
  + `<rect x="44" y="12.5" width="11" height="4.5" rx="2"/>`
  + `<path d="M40 24v2h9v-2"/></g>`
  + `<g fill="currentColor"><path d="M64 15.5h3.5l2.5 2h-6z"/><rect x="29" y="16" width="5" height="6" rx=".8" fill="none" stroke="currentColor" stroke-width="1.1"/></g>`
  + `<path d="M56.5 9v12" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".5"/></svg>`;

/* The canopy and its four cords, meeting at the crate's top. */
const CHUTE = `<svg class="drop__chute" viewBox="0 0 40 26" width="40" height="26" focusable="false">`
  + `<path d="M3 11C3 4 11 1 20 1s17 3 17 10c-3-1.6-5.5-1.6-8.5 0c-3-1.6-6-1.6-8.5 0c-2.5-1.6-5.5-1.6-8.5 0C8.5 9.4 6 9.4 3 11z" fill="var(--bg-0)" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`
  + `<path d="M11.5 10.5 9 7M20 10.5V2M28.5 10.5 31 7" fill="none" stroke="currentColor" stroke-width=".9" opacity=".6"/>`
  + `<path d="M3 11l14 15M11.5 11 18 26M28.5 11 22 26M37 11 23 26" fill="none" stroke="currentColor" stroke-width=".8"/></svg>`;

/* The crate: planks in the paper's color drawn in the theme's ink, the
   grain, two straps across it with their buckles, and its lid, which
   pops off and comes to rest against its side. */
const CRATE = `<svg class="drop__crate" viewBox="0 0 44 34" width="52" height="40" focusable="false">`
  + `<g class="drop__box"><rect x="3" y="9" width="38" height="23.5" rx="1.2" fill="var(--bg-0)" stroke="currentColor" stroke-width="1.4"/>`
  + `<path d="M3 17h38M3 25h38" fill="none" stroke="currentColor" stroke-width=".9" opacity=".55"/>`
  + `<path d="M15 13.5l1.5-1M28 20l1.5-1M19 28.5l1.5-1" fill="none" stroke="currentColor" stroke-width=".8" opacity=".5"/>`
  + `<path d="M7 9v23.5M37 9v23.5" stroke="currentColor" stroke-width="2.6"/>`
  + `<rect x="5.2" y="18.5" width="3.6" height="4" rx=".6" fill="var(--bg-0)" stroke="currentColor" stroke-width="1"/>`
  + `<rect x="35.2" y="18.5" width="3.6" height="4" rx=".6" fill="var(--bg-0)" stroke="currentColor" stroke-width="1"/></g>`
  + `<g class="drop__lid"><rect x="1.5" y="3" width="41" height="6" rx="1.2" fill="var(--bg-0)" stroke="currentColor" stroke-width="1.4"/>`
  + `<path d="M7 3v6M37 3v6" stroke="currentColor" stroke-width="2.6"/></g></svg>`;

/* The drop on the card: the sentence a screen reader hears, and the
   stage. `n` is the coins it held. */
export function dropNode(n) {
  const coins = Math.round(Number(n) || 0);
  const box = document.createElement("div");
  box.className = "drop";
  box.id = "tt-drop";
  box.dataset.coins = String(coins);
  box.dataset.open = "true";
  const said = document.createElement("p");
  said.className = "sr-only";
  said.textContent = `Supply drop: ${coins.toLocaleString("en-US")} ${coins === 1 ? "coin" : "coins"}.`;
  const stage = document.createElement("div");
  stage.className = "drop__stage";
  stage.setAttribute("aria-hidden", "true");
  const fall = document.createElement("span");
  fall.className = "drop__fall";
  fall.innerHTML = CHUTE + CRATE;
  stage.innerHTML = PLANE;
  stage.append(fall);
  /* What the drop brought (December 9, 2026): the GuerillaCoin drawing and
     "+N" above the open crate, from the same number the sentence says. It
     is a picture for the eye, so the sentence stays the one thing a
     screen reader hears; it shows when the lid is open, and sinks into
     the coin figure. */
  const got = document.createElement("span");
  got.className = "drop__got";
  const mark = coinMark();
  const svg = mark && mark.firstElementChild;
  if (svg) { svg.removeAttribute("role"); svg.removeAttribute("aria-label"); svg.setAttribute("aria-hidden", "true"); got.append(mark); }
  const plus = document.createElement("b");
  plus.className = "drop__got-n";
  plus.textContent = `+${coins.toLocaleString("en-US")}`;
  got.append(plus);
  stage.append(got);
  box.append(said, stage);
  return box;
}

const reduced = () => reducedMotion();

/* Play the drop once, over the coin figure of the button under it, `delay`
   ms from now: the aircraft crosses the card's numbers, so it waits until
   they have counted (plans/motion-2.md, M4). `still` leaves the card as it
   is, as with reduced motion. */
export function openDrop(box, still = false, { delay = 0 } = {}) {
  const stage = box && box.querySelector(".drop__stage");
  if (!stage) return;
  const done = () => { box.dataset.open = "true"; stage.remove(); };
  if (still || reduced() || (navigator.webdriver && !window.__ttDrop) || typeof stage.animate !== "function") { done(); return; }
  if (delay) {
    box.dataset.open = "waiting";
    stage.style.visibility = "hidden";
    /* Gone by then, the person has moved on, and there is nothing to land on. */
    setTimeout(() => { stage.style.visibility = ""; if (stage.isConnected) openDrop(box); else done(); }, delay);
    return;
  }
  const q = (s) => stage.querySelector(s);
  const plane = q(".drop__plane"), fall = q(".drop__fall"), chute = q(".drop__chute"), body = q(".drop__box"), lid = q(".drop__lid"), got = q(".drop__got");
  box.dataset.open = "moving";
  window.__ttDropAnimated = true;
  const sr = stage.getBoundingClientRect();
  const w = sr.width || 320;
  /* Where the crate comes down: on the coin figure. */
  const to = box.parentElement && box.parentElement.querySelector(".results__fig--coins");
  const aim = () => {
    if (!to || !stage.isConnected) return;
    const r = to.getBoundingClientRect(), s = stage.getBoundingClientRect();
    stage.style.setProperty("--at", `${Math.max(30, Math.min(w - 30, r.left + r.width / 2 - s.left)).toFixed(1)}px`);
    requestAnimationFrame(aim);
  };
  /* The figure moves when a later one joins the button (the service
     points), so the crate keeps its aim. */
  aim();
  const pw = plane.getBoundingClientRect().width || 80;
  /* How far the crate falls: from under the aircraft to the button. */
  const fallBy = Math.max(24, (sr.height || 96) - 41 - 22);
  const at = to ? parseFloat(stage.style.getPropertyValue("--at")) : w / 2;
  /* The aircraft crosses in 1.1 s; the crate leaves it as it passes over. */
  plane.animate([
    { transform: `translateX(${-at - pw / 2 - 4}px)`, opacity: 1 },
    { transform: `translateX(${w - at + pw / 2 + 4}px)`, opacity: 1 },
  ], { duration: 1100, easing: "linear", fill: "backwards" });
  fall.animate([
    { transform: `translateY(${-fallBy}px)`, opacity: 0, offset: 0 },
    { transform: `translateY(${-fallBy + 4}px)`, opacity: 1, offset: 0.08 },
    { transform: "translateY(0)", opacity: 1 },
  ], { duration: 880, delay: 520, easing: "cubic-bezier(.3,0,.2,1)", fill: "backwards" });
  chute.animate([
    { transform: "scale(.15,.1)", opacity: 0, offset: 0 },
    { transform: "scale(1)", opacity: 1, offset: 0.26 },
    { transform: "scale(1)", opacity: 1, offset: 0.74 },
    { transform: "translateX(6px) scale(1,.25)", opacity: 0, offset: 1 },
  ], { duration: 1150, delay: 520, easing: "ease-out", fill: "backwards" });
  body.animate([
    { transform: "none" }, { transform: "scale(1.05,.9)", offset: 0.4 }, { transform: "none" },
  ], { duration: 220, delay: 1400, easing: "ease-out" });
  lid.animate([
    { transform: "none" },
    { transform: "translate(-3px,-9px) rotate(-28deg)", offset: 0.35 },
    { transform: "translate(-40px,18px) rotate(-12deg)" },
  ], { duration: 420, delay: 1520, easing: "ease-in", fill: "backwards" });
  /* The coins show over the open crate, then sink into the figure, and
     the crate goes. */
  got.animate([
    { opacity: 0, transform: "translateY(10px)", offset: 0 },
    { opacity: 1, transform: "none", offset: 0.25 },
    { opacity: 1, transform: "none", offset: 0.6 },
    { opacity: 0, transform: "translateY(62px)", offset: 1 },
  ], { duration: 900, delay: 1780, easing: "ease-in-out", fill: "both" });
  const last = fall.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 2420, easing: "ease-in", fill: "forwards" });
  last.finished.then(done, done);
}
