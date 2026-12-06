/* Season honors, the browser's half (release 270; plans/coins.md, C2;
   workers/api/src/lb/honors.ts).

   The account service records the top three of each ranked board when a
   season closes; this names them. Each place is a badge (the award
   drawing and the place) and a title: "Daily 50 words, fall 2026, 1st".
   The public profile (pages/u-boot.js) and You (pages/you-honors.js)
   draw them; the switch that hides them from others is on Your public
   page (pages/honors-switch.js).

   Pure: no DOM, no fetch. */

import { boardName, ordinal } from "./boards.js";
import { boardSpec } from "../engine/ranked.js";
import { isSeasonKey, seasonName } from "../engine/seasons.js";
import { SERVICE_BOARD } from "../engine/service.js";

/* An honor as the service sends it, checked: { season, board, place,
   wpm } with a season, a ranked board or Service (release 311, whose
   `wpm` is the season's service points) and a place of 1 to 3; else
   null. */
export function cleanHonor(h) {
  if (!h || typeof h !== "object") return null;
  const place = Number(h.place);
  if (!isSeasonKey(h.season) || typeof h.board !== "string" || !(h.board === SERVICE_BOARD || boardSpec(h.board)) || !(place >= 1 && place <= 3 && Number.isInteger(place))) return null;
  return { season: h.season, board: h.board, place, wpm: Number.isFinite(Number(h.wpm)) ? Number(h.wpm) : null };
}

/* "Daily 50 words, fall 2026, 1st"; "Service, fall 2026, 1st". */
export const honorTitle = (h) => `${h.board === SERVICE_BOARD ? "Service" : boardName(h.board)}, ${seasonName(h.season)}, ${ordinal(h.place)}`;

/* The honors of a list, checked, newest season first, then by place. */
export function honorsList(list) {
  return (Array.isArray(list) ? list : []).map(cleanHonor).filter(Boolean)
    .sort((a, b) => (a.season === b.season ? a.place - b.place : a.season < b.season ? 1 : -1));
}

/* The rows a list draws: the award drawing, then the title. `iconSvg`
   is util/icons.js's icon("award"); `esc` escapes text for markup. */
export function honorRows(list, iconSvg, esc) {
  return list.map((h) => `<li class="glist__row u-honor" data-place="${h.place}"><span class="u-honor__mark" aria-hidden="true">${iconSvg}</span><span class="glist__label u-honor__title">${esc(honorTitle(h))}</span></li>`).join("");
}
