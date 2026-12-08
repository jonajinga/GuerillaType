/* Your quarters on your public page (plans/quarters.md, Q2b; quarters
   board 1, decisions 10 to 12, 19 and 26), with accounts: the part of
   the public summary (engine/public-summary.js) that draws the room.

     quarters: { step, kind, style?, places: { <place>: <id> },
                 pet?: { name, coat, home, cloth, collar },
                 layout?: { v, step, things } (engine/layout-public.js),
                 since?: "YYYY-MM-DD", day?: "YYYY-MM-DD" }

   The step, the kind you live in and the step's style, what stands in
   each place, the day the step was built, and the last day you typed,
   which lights the desk lamp (decision 45). The Country flag place holds
   the country flag worn ("flag-cc-<code>"), so a public page flies it.
   The Art place (release 253) holds { pieces, frame, every } in place of
   an id, so a visitor sees the piece up at their visit. Ids from the site's own
   lists and dates, never words. Sent only while Show my quarters is on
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
import { partOf } from "../keyboards/parts.js";
import { publicBuildOf } from "../keyboards/public-build.js";
import { publicLayout } from "./layout-public.js";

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
  /* where each thing stands (plans/world.md, phase 2): the layout as ids and small whole numbers (engine/layout-public.js) */
  const layout = publicLayout(((p.preferences || {}).quarters || {}).layout);
  if (layout) out.layout = layout;
  const built = step > 1 ? ((p.depot && p.depot.bought) || {})[`${PREFIX}step-${step}`] : null;
  const at = built && typeof built.at === "string" ? built.at.slice(0, 10) : "";
  if (DAY_RE.test(at)) out.since = at;
  const last = p.lifetime && typeof p.lifetime.lastDay === "string" ? p.lifetime.lastDay : "";
  if (DAY_RE.test(last)) out.day = last;
  return out;
}

/* The keyboard on the desk (release 303, WQ6; plans/keyboards.md): the
   id of a keyboard of the Depot that the profile owns and has put on the
   desk of its quarters, or "". */
export function deskKeyboard(profile) {
  const p = profile && typeof profile === "object" ? profile : {};
  return placesOf(p, ownedIds(p).filter((id) => (itemById(id) || {}).slot === "keyboard"), countryWorn(p)).keyboard || "";
}

/* The active build, while Show my keyboard is on (release K7, "The
   showcase"): its name, its free choices and the ids of the parts it wears
   and the person owns, well under 1 KB (keyboards/public-build.js). None
   for a person who has made no build. */
export function buildPart(profile) {
  const p = profile && typeof profile === "object" ? profile : {};
  try { return publicBuildOf(p.preferences, new Set(ownedIds(p)), partOf); } catch { return null; }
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
  if (summary.show.quarters) {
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
