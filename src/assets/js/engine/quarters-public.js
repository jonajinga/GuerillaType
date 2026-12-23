/* Your quarters on your public page (plans/quarters.md, Q2b; quarters
   board 1, decisions 10 to 12, 19 and 26), with accounts: the part of
   the public summary (engine/public-summary.js) that draws the room.

     quarters: { step, kind, style?, places: { <place>: <id> },
                 pet?: { name, coat, home, cloth, collar },
                 since?: "YYYY-MM-DD", day?: "YYYY-MM-DD" }

   The step, the kind you live in and the step's style, what stands in
   each place, the day the step was built, and the last day you typed,
   which lights the desk lamp (decision 45). The Country flag place holds
   the country flag worn ("flag-cc-<code>"), so a public page flies it.
   The Art place (release 253) holds { pieces, frame, every } in place of
   an id, so a visitor sees the piece up at their visit. Ids from the site's own
   lists and dates, never words. Sent only while Show my room is on
   (summary.show.quarters), and only once the tent is up. The first
   three trophies and Reading now come from the achievements and
   library parts, each behind its own switch as well (decisions 19 and
   26). The account service checks the same shape again
   (workers/api/src/profile/routes.ts, cleanSummary).

   Pure: a profile in, an object or null out. Kept apart from
   public-summary.js, which every page loads, because it reads the
   quarters' and the Depot's catalogs. */

import { stepOf, kindOf, styleOf, placesOf, artOf, petOfThing, petLookOf, PREFIX, ART_PLACE } from "./quarters.js";
import { itemById, ownedIds, countryWorn } from "./depot.js";
import { pieceOf, settledKeyboard, wornFor } from "../keyboards/parts.js";
import { publicBuildOf } from "../keyboards/public-build.js";
import { boardMark } from "./board-time.js";
import { quartersShown } from "../util/quarters-switch.js";

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function quartersPart(profile) {
  const p = profile && typeof profile === "object" ? profile : {};
  const step = stepOf(p);
  if (!step) return null;
  const out = { step, kind: kindOf(p).id };
  const style = styleOf(p, step);
  if (style) out.style = style.id;
  out.places = placesOf(p, ownedIds(p).filter((id) => (itemById(id) || {}).slot === "keyboard"), countryWorn(p));
  /* the Art place (release 253): the pieces, the frame and how often the
     art changes, so a visitor sees the piece up now; the account service
     keeps only the pieces and frames it knows */
  const art = artOf(p);
  if (art.pieces.length) out.places[ART_PLACE] = art;
  /* the pet in its place (release 308, WQ9): its name, coat, home, cloth
     and collar, each an id of the site's own lists */
  const pet = out.places.pet ? petOfThing(out.places.pet) : null;
  if (pet) out.pet = petLookOf(p, pet.id);
  const built = step > 1 ? ((p.depot && p.depot.bought) || {})[`${PREFIX}step-${step}`] : null;
  const at = built && typeof built.at === "string" ? built.at.slice(0, 10) : "";
  if (DAY_RE.test(at)) out.since = at;
  const last = p.lifetime && typeof p.lifetime.lastDay === "string" ? p.lifetime.lastDay : "";
  if (DAY_RE.test(last)) out.day = last;
  return out;
}

/* The board of the active build: the id of a keyboard the profile owns, or
   "". The build carries it too; it is sent on its own as well for a page
   from before boards, which reads only this. */
export function deskKeyboard(profile) {
  return wornFor(profile && typeof profile === "object" ? profile : {}).ids.board || "";
}

/* The active build, while Show my keyboard is on (release K7, "The
   showcase"): its name, its free choices and the ids of the parts it wears
   and the person owns, its board among them, with the mark its board has
   earned by use, well under 1 KB (keyboards/public-build.js). None for a person with no build and no board. */
export function buildPart(profile) {
  const p = profile && typeof profile === "object" ? profile : {};
  try { return publicBuildOf(settledKeyboard(p), new Set(ownedIds(p)), pieceOf, (p.preferences || {}).freeBoards, (id) => boardMark(p, id)); } catch { return null; }
}

/* A summary with its quarters part, while the switch is on, and its
   keyboard, while Show my keyboard is on (every part starts on): the
   keyboard shows as a showcase of its own and on the desk of the room, and
   with the switch off it is in neither. The active build goes with the
   keyboard, under the same switch. */
export function withQuarters(summary, profile) {
  if (!summary || !summary.show) return summary;
  let out = summary;
  const kb = summary.show.keyboard ? deskKeyboard(profile) : "";
  /* Your room is put away while site.quarters.shown is false (December
     20, 2026): its part is not sent, so a public page holds none of it.
     The profile keeps the room, and it is sent again when the room is back. */
  if (summary.show.quarters && quartersShown()) {
    const q = quartersPart(profile);
    if (q) {
      if (!summary.show.keyboard) delete q.places.keyboard;
      out = { ...out, quarters: q };
    }
  }
  if (kb) out = { ...out, keyboard: kb };
  if (summary.show.keyboard) { const build = buildPart(profile); if (build) out = { ...out, build }; }
  return out;
}
