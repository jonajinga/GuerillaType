/* Wearing: what a person's picture wears, on their public page
   (/u/<codename>; plans/shop-items.md). A row for each thing, its drawing,
   its name and its grade, and a press opens the one sheet for every thing
   (social/item-sheet.js), here only to read: what the thing is, with the
   way to the Shop and to Trades.

   The list is the account service's own (`worn`, and the country flag
   beside the codename), so it holds only what the account holds, and
   nothing while Show what I wear is off. The page loads this file, and
   with it the catalog, only when there is something to list. */

import { itemById, FEATS, GRADE_NAMES, SEASON_NAMES, SEASON_WHEN, forSale } from "../engine/depot.js";
import { tradable } from "../engine/trading-post.js";
import { flagItemId } from "../og/flags.js";
import { portraitMark, portraitSvg, fillPortraits } from "../util/shop-portrait.js";
import { htmlEscape } from "../util/dom.js";
import { icon } from "../util/icons.js";
import { sheetCore, itemName } from "./item-sheet.js";

/* From the head down, then what is around the picture: the order Your
   items shows. */
const ORDER = ["head", "face", "neck", "back", "flag", "frame", "bandana", "look"];
const FIRST = 4;

export function wearingItems(worn, flagCc) {
  const ids = [...(Array.isArray(worn) ? worn : []), ...(flagCc ? [flagItemId(flagCc)] : [])];
  return [...new Set(ids)].map((id) => itemById(id)).filter((it) => it && ORDER.includes(it.slot))
    .sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot));
}

const gradeOf = (it) => [GRADE_NAMES[it.grade], it.season ? `${SEASON_NAMES[it.season]} only` : ""].filter(Boolean).join(", ");

/* The sheet, to read. A thing that is earned has no way to the Shop or to
   Trades, and says how it is earned; one out of its season says when it
   is sold. */
function open(it) {
  const core = sheetCore();
  if (!core) return;
  const earned = FEATS[it.id];
  const rows = earned ? [] : [
    { label: "Shop", href: it.country ? "/you/shop/" : `/you/shop/#item-${it.id}` },
    ...(tradable(it.id) ? [{ label: "Trades", href: "/you/trades/" }] : []),
  ];
  core.show({
    name: itemName(it), grade: gradeOf(it),
    line: earned ? `${earned.how}, never sold.` : !forSale(it, new Date()) && it.season ? `Sold ${SEASON_WHEN[it.season]}, every year.` : "",
    pic: () => portraitSvg(it.id, 160), rows,
  });
}

/* Fill the section, or leave it hidden with nothing to list. */
export function paintWearing(section, { worn, flagCc }) {
  const items = wearingItems(worn, flagCc);
  const list = section.querySelector("[data-wearing]");
  section.hidden = !items.length;
  if (!items.length) { list.innerHTML = ""; return; }
  /* One more than FIRST shows as itself: a row that reads "All 5" would take its place. */
  const cut = items.length > FIRST + 1 ? FIRST : items.length;
  list.innerHTML = items.map((it, i) => `<li${i >= cut ? " hidden" : ""}><button type="button" class="glist__row cache-row" data-thing="${htmlEscape(it.id)}" aria-haspopup="dialog">`
    + `<span class="cache-row__art" aria-hidden="true">${portraitMark(it.id, 48)}</span>`
    + `<span class="glist__label cache-row__name">${htmlEscape(itemName(it))}</span>`
    + `<span class="glist__value">${htmlEscape(GRADE_NAMES[it.grade] || "")}</span></button></li>`).join("")
    + (cut < items.length ? `<li><button type="button" class="glist__row" data-wearing-all><span class="glist__label">All ${items.length}</span><span class="glist__chevron" aria-hidden="true">${icon("chevron-down")}</span></button></li>` : "");
  fillPortraits(list);
  list.onclick = (e) => {
    const all = e.target.closest("[data-wearing-all]");
    if (all) {
      const more = [...list.querySelectorAll("li[hidden]")];
      for (const li of more) li.hidden = false;
      all.closest("li").remove();
      more[0].querySelector("button").focus();
      return;
    }
    const b = e.target.closest("[data-thing]");
    const it = b && items.find((x) => x.id === b.dataset.thing);
    if (it) open(it);
  };
}
