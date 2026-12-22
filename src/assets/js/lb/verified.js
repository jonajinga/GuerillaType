/* Verified (rating plan, P3): the mark a rated run's results card shows
   once the server has replayed the run and accepted it, so its numbers
   are the server's own. Lucide's badge-check beside the word, never the
   icon alone, as a link to what the word means (guide, How ranking
   works). A ranked run's card and a quote's card both draw it. */
import { icon } from "../util/icons.js";

/* `link: false` draws it as words alone, where a link would add a control
   for nothing: beside a board's heading, whose rows are all replayed. */
export function verifiedMark({ link = true } = {}) {
  const mark = document.createElement(link ? "a" : "span");
  mark.className = "ranked-result__verified";
  if (link) mark.href = "/guide/how-ranking-works/#verified";
  mark.innerHTML = `${icon("badge-check")}<span>Verified</span>`;
  return mark;
}
