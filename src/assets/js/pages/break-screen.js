/* The break row on the results card and the stretch screen it opens
   (release 40; plans/boards.md, P6 and P7; engine/breaks.js keeps the
   count).

   The row is one line of the card, under its notes: how long the
   person has typed and a Take a break button. The button puts the
   stretch screen in the card's place, between runs and never over the
   test: a few stretches, each in plain words beside a simple line
   drawing. Done brings the card back as it was.

   The drawings are pictures, not icons (CLAUDE.md, Icons): plain lines
   in the theme's ink (currentColor), with no fill and no color of their
   own. The words say everything the drawings show, so the drawings are
   hidden from screen readers. */

import { tookBreak } from "../engine/breaks.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);

/* Each drawing is drawn on a 64 by 64 grid. */
const picture = (inner) => `<svg class="break-screen__picture" viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;

/* An arrowhead at (x, y), pointing along the angle (degrees). */
const head = (x, y, deg) => `<path d="M-5 -4 L0 0 L-5 4" transform="translate(${x} ${y}) rotate(${deg})"/>`;

export const STRETCHES = [
  {
    id: "eyes",
    name: "Eyes",
    words: "Look at something far away for 20 seconds, then blink a few times.",
    // An eye, and a tree far off.
    drawing: `<path d="M6 32 Q17 21 28 32 Q17 43 6 32 Z"/><circle cx="17" cy="32" r="3.5"/>`
      + `<path d="M33 32 H45" stroke-dasharray="2 4"/>${head(47, 32, 0)}`
      + `<path d="M55 20 L61 36 H49 Z"/><path d="M55 36 V44"/>`,
  },
  {
    id: "neck",
    name: "Neck",
    words: "Tip your head toward one shoulder and hold it for 10 seconds. Then the other side.",
    // Shoulders, and a head tipped to one side.
    drawing: `<path d="M10 56 Q32 42 54 56"/><path d="M32 47 L37 38"/><circle cx="41" cy="29" r="9"/>`
      + `<path d="M20 22 Q24 12 34 11"/>${head(34, 11, -10)}`,
  },
  {
    id: "shoulders",
    name: "Shoulders",
    words: "Roll your shoulders back slowly five times, then forward five times.",
    // A head and shoulders, with a turning arrow over each shoulder.
    drawing: `<circle cx="32" cy="17" r="7"/><path d="M32 24 V29"/><path d="M13 40 Q32 26 51 40"/><path d="M17 38 L19 58"/><path d="M47 38 L45 58"/>`
      + `<path d="M8 34 A7 7 0 1 1 18 26"/>${head(18, 26, -40)}`
      + `<path d="M56 34 A7 7 0 1 0 46 26"/>${head(46, 26, 220)}`,
  },
  {
    id: "wrists",
    name: "Wrists",
    words: "Hold one arm out with the palm up. With the other hand, ease the fingers down for 10 seconds. Then switch hands.",
    // An arm held out, the hand bent down, and the way it eases.
    drawing: `<path d="M4 26 H34"/><path d="M4 34 H32"/><path d="M34 26 Q42 27 44 36 L44 50"/><path d="M32 34 Q36 36 37 42 L37 50"/>`
      + `<path d="M55 30 Q57 40 52 48"/>${head(52, 48, 120)}`,
  },
  {
    id: "hands",
    name: "Hands",
    words: "Make a loose fist, then spread your fingers wide. Do it five times.",
    // An open hand with the fingers spread.
    drawing: `<path d="M24 58 Q19 46 22 36 H42 Q45 46 40 58"/>`
      + `<path d="M25 36 L18 15"/><path d="M30 36 L28 9"/><path d="M35 36 L37 9"/><path d="M40 36 L46 15"/><path d="M22 42 L9 32"/>`,
  },
];

/* The row on the results card, or "" when no reminder is due. `due`
   is what engine/breaks.js countRun() returned. */
export function breakRowHtml(due) {
  if (!due || !(due.minutes > 0)) return "";
  const time = `${due.minutes} minute${due.minutes === 1 ? "" : "s"}`;
  const next = due.rhythm <= 10 ? "Time to rest your eyes." : "Time for a short break.";
  return `<p class="results__note results__break" id="tt-break-note" data-minutes="${due.minutes}" data-rhythm="${due.rhythm}">`
    + `<span>You have typed for ${esc(time)}. ${esc(next)}</span> `
    + `<button type="button" class="btn btn--quiet results__break-open" id="tt-break-open">Take a break</button></p>`;
}

function screenHtml() {
  const items = STRETCHES.map((s) => `<li class="break-screen__item" data-stretch="${s.id}">${picture(s.drawing)}<div class="break-screen__words"><h3 class="break-screen__name">${esc(s.name)}</h3><p class="break-screen__text">${esc(s.words)}</p></div></li>`).join("");
  return `<section class="break-screen" id="tt-break-screen" aria-labelledby="tt-break-title" tabindex="-1">
      <h2 class="break-screen__title" id="tt-break-title">A short break</h2>
      <ol class="break-screen__list">${items}</ol>
      <button type="button" class="btn btn--primary break-screen__done" id="tt-break-done">Done</button>
    </section>`;
}

/* Put the stretch screen in the card's place. The card's own parts are
   hidden, not removed, so Done brings them back as they were. */
function openScreen(card) {
  if (card.querySelector("#tt-break-screen")) return;
  const parts = [...card.children];
  parts.forEach((el) => { if (!el.hidden) { el.hidden = true; el.dataset.breakHid = ""; } });
  card.insertAdjacentHTML("beforeend", screenHtml());
  tookBreak();
  const screen = card.querySelector("#tt-break-screen");
  if (screen) screen.focus({ preventScroll: false });
}

function closeScreen(card) {
  const screen = card.querySelector("#tt-break-screen");
  if (screen) screen.remove();
  card.querySelectorAll("[data-break-hid]").forEach((el) => { el.hidden = false; delete el.dataset.breakHid; });
  const row = card.querySelector("#tt-break-note");
  if (row) row.remove();
  card.focus({ preventScroll: true });
}

/* Once, at page start: the card is drawn afresh after every run, so its
   buttons are found by delegation. */
export function wireBreakScreen(card) {
  if (!card || card._breakWired) return;
  card._breakWired = true;
  card.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    if (t.closest("#tt-break-open")) { e.preventDefault(); openScreen(card); }
    else if (t.closest("#tt-break-done")) { e.preventDefault(); closeScreen(card); }
  });
}
