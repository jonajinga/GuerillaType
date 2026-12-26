/* The card of a golf match: a row for each person, nine holes and the
   total, and the one line that says how it stands (plans/golf-match.md,
   section 8). For the end of a round (games/golf-match.js), the page behind
   the link (pages/golf-match-view.js), and the balls on a hole.

   Each person has a shape and a color, so that neither is needed alone:
   you are the disk, and the others follow in their order. */
import { HOLES, overShort, overWords } from "./golf-rules.js";
import { icon } from "../util/icons.js";
import { htmlEscape as esc } from "../util/dom.js";

const SHAPES = [
  ["you", '<circle cx="8" cy="8" r="6"/>'],
  ["a", '<rect x="2.6" y="2.6" width="10.8" height="10.8" rx="1.5"/>'],
  ["b", '<path d="M8 1.8 14.6 13.6H1.4Z"/>'],
  ["c", '<path d="M8 1 15 8 8 15 1 8Z"/>'],
];
export const markOf = (n) => `<svg class="gm-mark gm-mark--${SHAPES[n][0]}" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">${SHAPES[n][1]}</svg>`;
/* The rows, each with its shape's number: yours is 0. */
export function withMarks(rows) { let n = 0; return rows.map((r) => ({ ...r, mark: r.you ? 0 : Math.min(3, ++n) })); }
export const nameOf = (r) => (r.you ? "You" : r.handle);

/* "You won by 2 strokes", "Level at 4 over par". While somebody may still
   play, nobody has won. */
export function standing(rows, over) {
  const done = rows.filter((r) => r.done), top = done.filter((r) => r.place === 1), next = done.find((r) => r.place > 1);
  if (!top.length) return "";
  if (done.length === 1) return top[0].you ? capital(overWords(top[0].over)) : `${nameOf(top[0])}, ${overWords(top[0].over)}`;
  if (top.length > 1) return `Level at ${overWords(top[0].over)}`;
  const by = next.over - top[0].over;
  return `${nameOf(top[0])} ${over ? "won" : top[0].you ? "lead" : "leads"} by ${by} ${by === 1 ? "stroke" : "strokes"}`;
}
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/* The hole's one lowest, where two or more have played it: its flag. */
export function flagsOf(rows) {
  return Array.from({ length: HOLES }, (_, i) => {
    const got = rows.filter((r) => r.holes && r.holes[i] != null), least = Math.min(...got.map((r) => r.holes[i]));
    const at = got.filter((r) => r.holes[i] === least);
    return got.length > 1 && at.length === 1 ? at[0] : null;
  });
}

export function cardHtml(rows) {
  const flags = flagsOf(rows);
  return `<table class="gm-card"><caption class="visually-hidden">Scorecard. E is even with par.</caption>
    <thead><tr><th scope="col">Hole</th>${flags.map((_, i) => `<th scope="col">${i + 1}</th>`).join("")}<th scope="col">Total</th></tr></thead>
    <tbody>${rows.map((r) => `<tr${r.you ? ' class="is-you"' : ""}><th scope="row"><span class="gm-card__who">${markOf(r.mark)}<span>${esc(nameOf(r))}${r.guest && !r.you ? ' <small>Guest</small>' : ""}</span></span></th>${
      r.holes ? r.holes.map((o, i) => `<td${flags[i] === r ? ' class="has-flag"' : ""}>${flags[i] === r ? icon("flag") : ""}${overShort(o)}</td>`).join("") : `<td class="gm-card__none" colspan="${HOLES}">Not finished</td>`
    }<td class="gm-card__sum">${r.holes ? overShort(r.over) : ""}</td></tr>`).join("")}</tbody></table>`;
}
