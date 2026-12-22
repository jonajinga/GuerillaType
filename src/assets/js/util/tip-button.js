/* The same small information button as partials/tip.njk, for a page the
   script draws (the declutter, December 9, 2026). Its words open as a
   tooltip on hover, focus and tap (tooltips.js), and a screen reader
   reads them. `text` is plain words, `label` names what it explains. */
import { icon } from "./icons.js";
import { htmlEscape } from "./dom.js";

export function tipButton(text, label = "More about this") {
  return `<button type="button" class="info-btn info-btn--tip" aria-label="${htmlEscape(label)}" data-tip="${htmlEscape(text)}" data-tip-touch>${icon("info")}</button>`;
}
