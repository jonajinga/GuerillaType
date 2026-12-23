/* The results card's markup: its icons, its buttons, a section of
   Details, the missed words, and the box of parts
   that util/results-layout.js lays out. Pure: HTML in strings, no state.

   Two callers draw a card with it, so they can never drift apart (the
   owner, December 9, 2026: the preview in Settings showed an old card):
   the practice page, after a run (pages/practice-boot.js, renderResults),
   and the editor's preview in Settings > After a run > Results card
   (pages/settings-card.js), from a sample run. */

import { earnedLine } from "../fx/coin-line.js";
import { dropNode } from "../fx/supply-drop.js";
import { tipButton } from "./tip-button.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Icons, written here by scripts/gen-icons.mjs. Decorative: every one sits
   beside its label. */
const PATHS = {
  /* icons:start next=arrow-right check x repeat=restart target timer share prev=arrow-left skip=skip-track medal chevron=chevron-down suggest lessons link swords to-train against-record speed-line words replay earned missions run-log */
  "next": "m18 9.3-6.4-6.4-.8-.3q-.3 0-.7.3a1 1 0 0 0 0 1.5L14.8 9H2a1 1 0 1 0 0 2h12.8L10 15.6a1 1 0 0 0 0 1.5l.7.3q.5 0 .8-.3l6.5-6.4q.3-.3.3-.7z",
  "check": "M7.6 14.2 3.3 9.9q-.8-.7-1.6 0-.6.7 0 1.6l5.2 5.1q.7.8 1.6 0l10-11.2q.3-.3.3-.8 0-.5-.4-.8-.8-.5-1.6.1z",
  "x": "M10 8.5 4.6 3a1 1 0 0 0-1.5 0 1 1 0 0 0 0 1.5L8.5 10 3 15.4a1 1 0 0 0 0 1.5 1 1 0 0 0 1.5 0l5.4-5.4 5.4 5.4a1 1 0 0 0 1.5 0 1 1 0 0 0 0-1.5L11.5 10 17 4.6a1 1 0 0 0 0-1.5 1 1 0 0 0-1.5 0z",
  "repeat": "m1.83 1.5 3.04 2.82a7.8 7.8 0 0 1 5.32-1.82 7.8 7.8 0 0 1 6.38 3.23 7.8 7.8 0 0 1 1.42 7.02 7.8 7.8 0 0 1-4.62 5.45 7.8 7.8 0 0 1-7.15-.25 7.8 7.8 0 0 1-4.24-5.76q-.07-.42.17-.78a1.03 1.03 0 0 1 1.87.4 5.8 5.8 0 0 0 3.16 4.31q2.63 1.4 5.35.19a5.8 5.8 0 0 0 3.46-4.08q.74-2.88-1.06-5.24a5.8 5.8 0 0 0-4.78-2.42A5.8 5.8 0 0 0 6.4 5.74L8.83 8l-7 .67z",
  "target": "M3.58 3.58a9.03 9.03 0 0 0 0 12.84 9.05 9.05 0 0 0 12.84 0A9 9 0 0 0 19 8.79v-.04a9 9 0 0 0-2.58-5.17 9.05 9.05 0 0 0-12.84 0m12.84 10.34.23-.23q.93-1.65.93-3.69a7.3 7.3 0 0 0-2.22-5.36A7.3 7.3 0 0 0 10 2.41q-3.14 0-5.36 2.23A7.3 7.3 0 0 0 2.42 10q0 2.04.93 3.69l.23.23a9.05 9.05 0 0 0 12.84 0M5 9.5a5 5 0 1 1 10 0 5 5 0 0 1-10 0m2.61-2.39a3.38 3.38 0 1 0 4.79 4.78 3.38 3.38 0 0 0-4.8-4.78m1 2.39a1.39 1.39 0 1 1 2.78 0 1.39 1.39 0 1 1-2.78 0",
  "timer": "M8 .58h4c.46 0 .83.38.83.84v.41c0 .46-.37.84-.83.84h-1.17v1.21a7.6 7.6 0 0 1 6.74 6.42q.1.6.1 1.2a7.68 7.68 0 1 1-8.5-7.62V2.67H8a.84.84 0 0 1-.83-.84v-.41c0-.46.37-.84.83-.84m7.87 5.79 2.25-2.25-1.4-1.4-2.25 2.25zm-.39 7.99a7.7 7.7 0 0 1-10.96 0 6 6 0 0 1-.69-2.86q0-2.55 1.81-4.36A6 6 0 0 1 10 5.33q2.55 0 4.36 1.81a6 6 0 0 1 1.81 4.36q0 1.57-.69 2.86m-6.21-3.29 2.83-3.5a.95.95 0 0 1 1.33-.14c.4.33.47.93.14 1.33l-2.84 3.5a.93.93 0 0 1-1.32.14.94.94 0 0 1-.14-1.33",
  "share": "M10 .7 4.8 6.2h4.3v6.3H11V6.2h4.2zM4 9.6h1.8q.9 0 1-1-.1-.7-1-.8H4q-2.7 0-2.7 2.7v5.7q0 2.7 2.7 2.7h12q2.7 0 2.7-2.7v-5.7q0-2.7-2.7-2.7h-1.8q-.9 0-1 .9.1.8 1 .9H16q1 0 1 .9v5.7q0 .9-1 .9H4q-1 0-1-1v-5.6q0-1 1-1",
  "prev": "m2 10.7 6.4 6.4q.3.3.8.3.4 0 .7-.3.6-.8 0-1.5L5.2 11H18q1 0 1-1 0-1-1-1H5.2L10 4.4q.6-.7 0-1.5l-.7-.3-.8.3L2 9.3l-.3.7q0 .5.3.7",
  "skip": "M16.5 2.5h.6q.7.1.8.8v13.4q0 .7-.8.8h-.6a1 1 0 0 1-.8-.8V3.3q0-.7.8-.8M2 3.7q0-.7.3-1l1 .3 9.6 6.2q.6.4.6.8 0 .4-.6.8L3.3 17q-.7.4-1 .3-.3-.3-.3-1zm8.8 6-7.3 4.7V4.9z",
  "medal": "m9.43 3.38-.85-2.13H4.17l2.62 6.24q.58-.34 1.21-.54l.1-.23-1.67-3.97h1.14L8.63 5.4zm6.4-2.13-2.62 6.24a6 6 0 0 0-1.38-.59l1.74-4.15h-1.14l-1.58 3.96a7 7 0 0 0-1.61-.01l2.18-5.45zM4.73 11.89q-.15.6-.15 1.24a5.42 5.42 0 1 0 .15-1.25zm8.89 2.77a5.43 5.43 0 0 1-7.24 0q-.3-.7-.3-1.53 0-1.63 1.15-2.77A3.8 3.8 0 0 1 10 9.21q1.62 0 2.77 1.15a3.8 3.8 0 0 1 1.15 2.77q0 .83-.3 1.53m-2.82-2.93L10 10l-.8 1.73-1.9.23 1.41 1.29-.38 1.88 1.67-.94 1.67.94-.38-1.88 1.41-1.29z",
  "chevron": "m10.7 14 6.7-6.6q.3-.3.3-.7l-.3-.8a1 1 0 0 0-1.5 0L10 12 4 6l-.7-.3-.7.3a1 1 0 0 0 0 1.5l6.7 6.7q.7.6 1.4 0",
  "suggest": "M10 10.5c-3.3-2.3-4.7-4-4.7-6a3 3 0 0 1 2.8-3q1.4 0 1.9 1.3a2 2 0 0 1 2-1.3c1.3 0 2.7 1.2 2.7 3 0 2-1.4 3.7-4.7 6m1.6 4.4H7.8l-.5-.3q-2.6-2-5.7 0-.7.2-1.1-.3l-.1-.7q0-.2.3-.5 4-2.4 7.4 0h3.2q1.3 0 1.7.8l3.2-2q1.8-1 2.8.4 1.1 1.5-.5 2.8l-4.7 3.7-.5.2H1.2a1 1 0 0 1-.8-.8q0-.8.8-.8H13l4.4-3.5q.4-.5.3-.6H17l-4 2.5q-.3 1-1.8 1H7.8A1 1 0 0 1 7 16q.1-.7.8-.8h3.7z",
  "lessons": "M13.5.9h-7q-.7 0-.7.7 0 .8.8.8h6.9q.6 0 .7-.7 0-.8-.7-.8m2 2.7h-11q-.8 0-.8.7a.7.7 0 0 0 .8.8h11a.7.7 0 0 0 0-1.5M3.8 6.4h12.6c1.3 0 2.4 1 2.4 2.4v7.9c0 1.3-1 2.4-2.4 2.4H3.7c-1.3 0-2.4-1-2.4-2.4V8.8c0-1.3 1-2.4 2.4-2.4m13.5 10-.9.2H3.7l-.9-.2V8.8q0-.9.9-.9h12.6q.9 0 .9.9zM6.9 14.6l2.3-6h1.7l2.2 6h-1.7l-.4-1.2H9l-.4 1.2zm3.6-2.5-.5-1.6-.5 1.6z",
  "link": "M10.11 9.02q-.45-.45-.88-.74-.03-1.09 1.06-2.18l3.06-3.06q2.12-2.11 4.24 0l.12.12q2.11 2.12 0 4.24l-3.06 3.06q-1.58 1.57-3.14.82a4.3 4.3 0 0 0-1.28-2.14zm1.58-1.52q-.72.72 0 1.44l.12.12q.72.72 1.44 0L16.31 6q.72-.72 0-1.44l-.12-.12q-.72-.72-1.44 0zm-9.4 9.34q-2.11-2.12 0-4.24l3.06-3.06q2.12-2.12 4.24 0l.12.12q2.11 2.12 0 4.24l-3.06 3.06q-2.12 2.11-4.24 0zM3.69 14q-.72.72 0 1.44l.12.12q.72.72 1.44 0l3.06-3.06q.72-.72 0-1.44l-.12-.12q-.72-.72-1.44 0z",
  "swords": "m4.44 1.13 4.84 5.22-1.02 1.11-4.52-4.88-1.25-.09.09 1.25 4.91 4.55-.83.89-1.17-1.17a1 1 0 0 0-.84-.31L1.13 4.44.87.87zm14.43 3.31.26-3.57-3.57.26-8.87 9.56-1.94-1.94-1.5 1.5 6.5 6.5 1.5-1.5-1.94-1.94zm-1.45-.7.09-1.25-1.25.09-8.15 8.79.52.52zm-6.6 9.6L15.5 9l1.25 1.25-4.55 4.55a1 1 0 0 0-.21-.29zM7 14.5 5.5 13l-2.78 2.78-.35-.03a1.88 1.88 0 0 0 0 3.75 1.88 1.88 0 0 0 1.85-2.22zm7.5-1.5L13 14.5l2.78 2.78q-.03.17-.03.34a1.88 1.88 0 1 0 1.53-1.84z",
  "to-train": "M.7 5.3V3.7q0-1.5.8-2.2A3 3 0 0 1 3.7.7h1.6q.9 0 1 .9-.1.8-1 .9H3.7q-.7 0-1 .3l-.2.9v1.6q0 .9-1 1a1 1 0 0 1-.8-1m14-4.6h1.6q3 0 3 3v1.6q0 .9-.9 1a1 1 0 0 1-.9-1V3.7q0-1.2-1.2-1.2h-1.6a1 1 0 0 1-1-1q.1-.7 1-.8m-1.4 3.8H6.7q-1 0-1.6.6-.6.7-.6 1.6v6.6c0 1.2 1 2.2 2.2 2.2h6.6c1.2 0 2.2-1 2.2-2.2V6.7c0-1.2-1-2.2-2.2-2.2m0 8.5.7-.1V6.7q0-.7-.7-.7H6.7q-.3 0-.5.2l-.2.5v6.2l.7.1zM2.5 14.7v1.6q0 1.2 1.2 1.2h1.6q.9 0 1 1-.1.7-1 .8H3.7q-3 0-3-3v-1.6q0-.9.9-1 .8.1.9 1m16.8 1.6q0 3-3 3h-1.6a1 1 0 0 1-1-.9q.1-.8 1-.9h1.6q1.2 0 1.2-1.2v-1.6q0-.9 1-1 .7.1.8 1z",
  "against-record": "M2.8 2.8H1.3q-.3 0-.3.4v1.1l.1.2.2.1H3V3.1q0-.3-.2-.4m1.9 0H6q.3 0 .3.4v1.3l-.3.1H4.4V3.1q0-.3.3-.4m4.7 0H8l-.2.1-.1.3v1.3l.3.1h1.7V3.1q0-.3-.3-.4m3.3 0h4q.5 0 .8.4.3.3.3.8v13.8q-.1 1.1-1.1 1.2h-4q-1.1 0-1.2-1.2V4q0-1 1.2-1.2m3.6 13.7H13V4.3h3.3zm-13-9h4q1.1 0 1.2 1.2v9.1q0 1.1-1.2 1.2h-4q-1 0-1.1-1.2V8.7q.1-1.1 1.1-1.2M7 9v7.5H3.7V9z",
  "speed-line": "M2.6 1.3v14.9q0 .9.9.9h15.2q.9 0 1 .9-.1.9-1 1H3.5Q.7 19 .7 16.2V1.3q0-.9 1-1 .9.1 1 1M8 6.5l-3.5 5.8a1 1 0 0 0 .3 1.4q.4.2.8 0 .4 0 .6-.4L9 8.6l2.6 2.6a1 1 0 0 0 1.5 0L18.8 4l.2-.8-.4-.6a1 1 0 0 0-1.4.1l-5 6.3-2.7-2.7-.2-.1a1 1 0 0 0-1.3.3",
  "words": "M1.83 1.71H9a1 1 0 0 1 1 1v1.24a1 1 0 0 1-1 1H1.83a1 1 0 0 1-1-1V2.71a1 1 0 0 1 1-1m16 5.5h-16a1 1 0 0 0-1 1v1.24a1 1 0 0 0 1 1h16c.56 0 1-.44 1-1V8.21a1 1 0 0 0-1-1m.75 4.57H1.08a.25.25 0 0 0-.25.25v1.03c0 .13.12.25.25.25h17.5c.14 0 .25-.12.25-.25v-1.03a.25.25 0 0 0-.25-.25M12 15.71H1.83a1 1 0 0 0-1 1v1.24a1 1 0 0 0 1 1H12a1 1 0 0 0 1-1v-1.24a1 1 0 0 0-1-1",
  "replay": "m4.9 4.3-3-2.8v7.2L8.3 8v5.3h.4l3.8-2.4.2-.2-.2-.3-3.7-2.3h-.2l.2-.1-2.4-2.3q1.5-1.2 3.8-1.1 3 0 4.7 2.4a6 6 0 0 1 1 5.2q-.7 3-3.4 4.1-2.7 1.2-5.3-.2A6 6 0 0 1 4 11.8a1 1 0 0 0-1.9-.4l-.1.8A8 8 0 0 0 6.2 18a8 8 0 0 0 7.2.2q3.7-1.6 4.6-5.4 1-4-1.4-7a8 8 0 0 0-6.4-3.3Q7 2.5 4.9 4.3",
  "earned": "M.7 6.8q0-2.5 1.8-4.3A6.2 6.2 0 0 1 13 6.8h-1.5q0-2-1.4-3.3-1.3-1.3-3.3-1.3-2 0-3.3 1.3Q2.2 5 2.2 6.8q0 2 1.3 3.3 1.4 1.4 3.3 1.4 2 0 3.3-1.4l.5-.5v2.1a6 6 0 0 1-8.1-.5A6 6 0 0 1 .7 6.8m5.2-2.3q0-.3.4-.3h1.3l.1.3v4.9l-.3.1H6.3L6 9.4zm5.8 3.3H19v11.5l-3.7-3-3.6 3zm5.8 8.4V9.3h-4.3v6.9l2.1-1.8z",
  "missions": "M.8 4.3q0-.6.6-.8l5-1.9h1.2l4.8 1.9h1.2l5-1.9h.5l.1.4v13.6q0 .6-.6.8l-5 1.9h-1.2l-4.8-1.9H6.4l-5 1.9H.9l-.1-.4zm1.5.4 4-1.5V14l-4 1.5zm10.1 11L7.6 14V3.3L12 4.9h.1a3 3 0 0 0 2 0l3.7-1.3v10.7l-4.1 1.5zm.5-10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7m-2.2 3.5c0-1.2 1-2.2 2.2-2.2q.9 0 1.6.6.6.7.6 1.6c0 1.2-1 2.2-2.2 2.2-1.2 0-2.2-1-2.2-2.2m2.2-1a1 1 0 0 0-1 1q0 1 1 1 .9 0 1-1-.1-.9-1-1m-10 4.7q0-.9.9-1 .9.1 1 1-.1.9-1 1a1 1 0 0 1-1-1",
  "run-log": "M7.5.67h5c.64 0 1.17.52 1.17 1.16v1.84q-.01.48-.35.82-.34.33-.82.34h-5c-.31 0-.61-.12-.82-.34a1.2 1.2 0 0 1-.35-.82V1.83c0-.64.53-1.16 1.17-1.16m.33 1.5h4.34v1.16H7.83zm-3.5.33h.95v1.17l.03.33h-.98a.5.5 0 0 0-.35.15q-.15.14-.15.35v11.94q.25.06.5.06h11.34q.25 0 .5-.06V4.5a.5.5 0 0 0-.15-.35.5.5 0 0 0-.35-.15h-.98q.03-.16.03-.33V2.5h.95c.53 0 1.04.21 1.41.59.38.37.59.88.59 1.41V17c0 .53-.21 1.04-.59 1.41-.37.38-.88.59-1.41.59H4.33c-.53 0-1.04-.21-1.41-.59A2 2 0 0 1 2.33 17V4.5c0-.53.21-1.04.59-1.41.37-.38.88-.59 1.41-.59m9.34 5.77H6.33c-.36 0-.66.3-.66.67v.37c0 .37.3.67.66.67h7.34a.67.67 0 0 0 .66-.67v-.37a.67.67 0 0 0-.66-.67m-7.34 3.5h4.17c.37 0 .67.3.67.67v.37c0 .37-.3.67-.67.67H6.33a.67.67 0 0 1-.66-.67v-.37c0-.37.3-.67.66-.67",
  /* icons:end */
};
export const RESULT_ICONS = Object.fromEntries(Object.entries(PATHS).map(([k, d]) => [k, `<svg class="icon results__icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`]));

/* The sections of Details, with their titles, in the order of a person's
   questions (the owner, December 22, 2026): what to practice, was it good
   for me, its shape, its words, let me watch it, what it earned, what it
   moved toward, and the run's own record. Missions stands by itself, and the
   names are these, since December 23, 2026 (plans/results-sections.md,
   section 8); each id is as it was. */
export const RESULT_SECTIONS = [["coaching", "What to train"], ["compared", "Against your record"], ["chart", "Speed"], ["words", "Words"], ["replay", "Replay"], ["earned", "Earned"], ["missions", "Missions"], ["run", "Run log"]];

/* The icon before each section's name, the same one its switch has in Settings
   (partials/settings/after-a-run.njk). */
export const SECTION_ICONS = { coaching: "to-train", compared: "against-record", chart: "speed-line", words: "words", replay: "replay", earned: "earned", missions: "missions", run: "run-log" };

/* One of the card's buttons: its icon and its name, which it shows, so
   it has no tooltip. The first action is primary and answers Enter.
   `attrs` is { tag, attrs }: the element ("button" or "a") and its
   further attributes. */
export const actionHtml = (ico, label, attrs, primary) => `
    <${attrs.tag || "button"} class="btn results__btn${primary ? " btn--primary" : ""}"${primary ? ` data-start-key` : ""} ${attrs.attrs || ""} aria-label="${label}"${primary ? ` aria-keyshortcuts="Enter"` : ""}>
      ${ico}<span class="results__btn-label">${label}</span>${primary ? `<kbd class="results__key" aria-hidden="true">Enter</kbd>` : ""}
    </${attrs.tag || "button"}>`;
/* A row of a section: its title and its content. `about` is { tip, label },
   the words behind an i beside the title, where the content needs them. */
export const detailRowHtml = (title, body, attrs = "", about = null) => {
  const h = `<h4 class="results__row-title">${title}</h4>`;
  return `<div class="results__row"${attrs ? " " + attrs : ""}>${about ? `<div class="results__row-head">${h}${tipButton(about.tip, about.label)}</div>` : h}<div class="results__row-body">${body}</div></div>`;
};
/* The answer first in Words: the words by name, and the run that practices
   them beside them. `lead` is the figure before the names, `button` is
   { id, label } or null. */
export const wordsRowHtml = ({ lead = "", names, button }) => `<div class="results__named"><p class="results__named-words">${lead ? `${lead} ` : ""}${names}</p>${button ? `<button type="button" class="btn btn--small results__more-btn" data-practice-words="${button.id}">${button.label}</button>` : ""}</div>`;
/* Names in a row, some of them: "person, whether, shall, and 4 more". */
export function namesHtml(list, most = 8) {
  const isolate = (w) => `<bdi>${esc(w)}</bdi>`;
  const left = list.length - most;
  return list.slice(0, left > 1 ? most : list.length).map(isolate).join(", ") + (left > 1 ? `, and ${left.toLocaleString("en-US")} more` : "");
}
/* The three slowest words, each with its speed. `words` is analyseRun's
   list; `say` writes a speed in the person's unit. */
export function slowestHtml(words, say) {
  const slow = new Map();
  for (const w of words) if (w && w.word && w.burst > 0 && !w.partial && w.word.length >= 2 && !(slow.get(w.word) <= w.burst)) slow.set(w.word, w.burst);
  return [...slow].sort((a, b) => a[1] - b[1]).slice(0, 3).map(([w, b]) => `<span class="results__named-word"><bdi>${esc(w)}</bdi> <b class="results__fig">${esc(say(b))}</b></span>`).join(", ");
}

/* One section of Details, closed unless `open`. */
export const sectionHtml = ({ id, title, rows, open = false, hidden = false }) => `<details class="results__section" id="results-sec-${id}" data-section="${id}"${open ? " open" : ""}${hidden ? " hidden" : ""}>
          <summary class="results__section-summary">${RESULT_ICONS[SECTION_ICONS[id]] || ""}<h3 class="results__section-title" id="results-sec-${id}-title" tabindex="-1">${title}</h3>${RESULT_ICONS.chevron}</summary>
          <div class="results__section-body">${rows.join("")}</div>
        </details>`;

/* A short figure in a row of Details, with its words in a
   tooltip: on one line at 390 px, wrapping rather than cut, reachable by
   keyboard, and read whole by a screen reader (the owner, December 12,
   2026). */
export const figureHtml = (value, tip, attrs = "") => `<span class="results__figure" tabindex="0" data-tip="${esc(tip)}" aria-label="${esc(`${value}. ${tip}`)}"${attrs ? " " + attrs : ""}>${esc(value)}</span>`;
/* Missed words, in the Words section (the owner, December 12, 2026:
   "missed words belongs in the word section"): how many of the run's
   words had a wrong key, as 4/15, with the words themselves in the
   tooltip. Each word row under it marks them in place. */
export function missedCountHtml(list, missed, total, shown = 30) {
  const words = list.slice(0, shown).join(", ") + (list.length > shown ? `, and ${(list.length - shown).toLocaleString("en-US")} more` : "");
  const tip = missed ? `${missed.toLocaleString("en-US")} of ${total.toLocaleString("en-US")} words had a wrong key: ${words}.` : "No word had a wrong key.";
  return figureHtml(`${missed.toLocaleString("en-US")}/${total.toLocaleString("en-US")}`, tip);
}

/* The box of parts under the top row, which arrangeCard orders and
   hides: the actions, what follows
   them (`afterActions`: the Assembly's line, the quiet achievements),
   and Details, which holds the sections. */
export function partsHtml({ actions = [], afterActions = "", detailsOpen = false, sections = "" }) {
  return `<div class="results__parts">
    <div class="results__actions" data-part="actions">${actions.join("")}</div>
    ${afterActions}
    <details class="results__details" id="tt-results-details" data-part="details"${detailsOpen ? " open" : ""}>
      <summary class="results__details-summary"><span>Details</span>${RESULT_ICONS.chevron}</summary>
      <div class="results__details-body" id="results-detail">
        ${sections}
      </div>
    </details>
    </div>`;
}

/* What the run earned, under the numbers: a supply drop's crate, when
   the run found one, over the one line of coins, XP, service points and
   achievements (fx/coin-line.js). `parts` is { coins, xp, service,
   achievements }; null when the run earned nothing. */
export function earnedStackNode(parts, dropCoins = null) {
  const line = earnedLine(parts);
  if (!line) return null;
  const box = document.createElement("div");
  box.className = "results__earned-stack";
  if (dropCoins != null) box.append(dropNode(dropCoins));
  box.append(line);
  return box;
}

/* The advice in What to train (plans/coach.md, section 4): each item from
   engine/coach/run.js is a name, one figure, one press. The sentence
   behind the figure is its tooltip and, with the figure, its spoken
   label: the figure takes the keyboard's focus so a tip is reachable
   without a pointer. Every string is escaped. */
export const coachingHtml = (items) => `<ul class="coaching">${items.map((i) => `<li class="coaching__item"><h4 class="coaching__name">${esc(i.name)}</h4><span class="coaching__fig" data-tip="${esc(i.tip)}" tabindex="0" aria-label="${esc(`${i.strong} ${i.rest}. ${i.tip}`)}"><strong>${esc(i.strong)}</strong> ${esc(i.rest)}</span><a class="btn btn--small coaching__go" href="${esc(i.go.href)}">${esc(i.go.label)}</a></li>`).join("")}</ul>`;
