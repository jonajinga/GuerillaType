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

/* Icons: Lucide (lucide-static 1.57.0, ISC), drawn inline. Decorative:
   every one sits beside its label. */
const icon = (inner) => `<svg class="results__icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
export const RESULT_ICONS = {
  next: icon(`<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`),
  check: icon(`<path d="M20 6 9 17l-5-5"/>`),
  x: icon(`<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`),
  repeat: icon(`<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>`),
  target: icon(`<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>`),
  timer: icon(`<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>`),
  share: icon(`<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>`),
  /* Previous text: arrow-left. */
  prev: icon(`<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>`),
  skip: icon(`<path d="M21 4v16"/><path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/>`),
  medal: icon(`<path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15"/><path d="M11 12 5.12 2.2"/><path d="m13 12 5.88-9.8"/><path d="M8 7h8"/><circle cx="12" cy="17" r="5"/><path d="M12 18v-2h-.5"/>`),
  chevron: icon(`<path d="m6 9 6 6 6-6"/>`),
  /* Suggest to a friend (release 57): hand-heart. */
  suggest: icon(`<path d="M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m14.45 13.39 5.05-4.694C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95"/><path d="m2 15 6 6"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91"/>`),
  /* Start the lessons: graduation-cap. */
  lessons: icon(`<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>`),
  /* Share this test (release 45): link. */
  link: icon(`<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`),
  /* Duel (D1): swords. */
  swords: icon(`<path d="m13 19 6-6"/><path d="M14.5 17.5 3.586 6.586A2 2 0 013 5.172V3h2.172a2 2 0 011.414.586L17.5 14.5"/><path d="m14.828 6.172 2.586-2.586A2 2 0 0118.828 3H21v2.172a2 2 0 01-.586 1.414l-2.586 2.586"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/><path d="m5 14 4 4"/><path d="m5 21-2-2"/><path d="M7.5 16.5 4 20"/>`),
};

/* The sections of Details, with their titles, in the order of a person's
   questions (the owner, December 22, 2026): what to practice, was it good
   for me, its shape, its words, let me watch it, what it earned, and the
   housekeeping. */
export const RESULT_SECTIONS = [["coaching", "Coaching"], ["compared", "Compared with you"], ["chart", "Chart"], ["words", "Words"], ["replay", "Replay"], ["earned", "Earned"], ["run", "This run"]];

/* One of the card's buttons: its icon and its name, which it shows, so
   it has no tooltip. The first action is primary and answers Enter.
   `attrs` is { tag, attrs }: the element ("button" or "a") and its
   further attributes. */
export const actionHtml = (ico, label, attrs, primary) => `
    <${attrs.tag || "button"} class="btn results__btn${primary ? " btn--primary" : ""}" ${attrs.attrs || ""} aria-label="${label}"${primary ? ` aria-keyshortcuts="Enter"` : ""}>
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
          <summary class="results__section-summary"><h3 class="results__section-title" id="results-sec-${id}-title" tabindex="-1">${title}</h3>${RESULT_ICONS.chevron}</summary>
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

/* The Coaching section (plans/coach.md, section 4): each item from
   engine/coach/run.js is a name, one figure, one press. The sentence
   behind the figure is its tooltip and, with the figure, its spoken
   label: the figure takes the keyboard's focus so a tip is reachable
   without a pointer. Every string is escaped. */
export const coachingHtml = (items) => `<ul class="coaching">${items.map((i) => `<li class="coaching__item"><h4 class="coaching__name">${esc(i.name)}</h4><span class="coaching__fig" data-tip="${esc(i.tip)}" tabindex="0" aria-label="${esc(`${i.strong} ${i.rest}. ${i.tip}`)}"><strong>${esc(i.strong)}</strong> ${esc(i.rest)}</span><a class="btn btn--small coaching__go" href="${esc(i.go.href)}">${esc(i.go.label)}</a></li>`).join("")}</ul>`;
