/* The Art place's pictures (release 253): the site's own background
   pictures (engine/backgrounds.js), each a public-domain painting, print
   or textile from a museum, hung in a frame on your quarters' wall. The
   room draws a piece from its small picture (thumbs/, 240 by 150), so
   no file is added for the Art place.

   Kept apart from engine/quarters.js, which the summary, the ledger and
   the account service's prices read without the pictures' list; this
   file is what reads it: Your quarters, a public page with art up, and
   the account service, which keeps only the ids it knows
   (workers/api/src/profile/routes.ts cleanQuarters). The Space pictures
   are not hung: they are photographs, and their small pictures are
   cells of a sheet. Pure: no DOM, no storage. */

import { BACKGROUNDS, BACKGROUND_GROUPS, backgroundFiles } from "./backgrounds.js";
import { artShape, artOf, artIndex, ART_MAX } from "./quarters.js";

const BY_ID = new Map(BACKGROUNDS.map((b) => [b.id, b]));
export const ART_PIECES = BACKGROUNDS;
export const ART_GROUPS = BACKGROUND_GROUPS.filter((g) => BACKGROUNDS.some((b) => b.group === g.id));
export const isPiece = (id) => typeof id === "string" && BY_ID.has(id);
export const pieceById = (id) => BY_ID.get(id) || null;
/* The small picture the room hangs. */
export const pieceThumb = (id) => { const b = BY_ID.get(id); return b ? backgroundFiles(b).thumb : ""; };
/* Its name, as a card and a screen reader say it: the work's title, and
   who made it when the list knows. */
export const pieceName = (id) => { const b = BY_ID.get(id); return b ? b.title : ""; };
export const pieceBy = (id) => { const b = BY_ID.get(id); return b && b.artist ? b.artist : ""; };
export const pieceLabel = (id) => { const t = pieceName(id), by = pieceBy(id); return by ? `${t}, by ${by}` : t; };
/* What a search matches: the title, the maker, the year and the kind. */
export function pieceMatches(id, words) {
  const b = BY_ID.get(id);
  if (!b) return false;
  const g = BACKGROUND_GROUPS.find((x) => x.id === b.group);
  const hay = `${b.title} ${b.artist || ""} ${b.year || ""} ${g ? g.name : ""}`.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  return String(words || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}

/* An Art value with only the site's pieces in it (the account service's
   check, and a profile's own). */
export const cleanArt = (v) => artShape(v, { isPiece });
/* A profile's Art place, its pieces the site's. */
export const myArt = (profile) => artOf(profile, isPiece);
/* The piece up at `now`: its id, or "" when none is chosen. */
export function pieceNow(art, now = new Date(), visit = null) {
  const i = artIndex(art, now, visit);
  return i < 0 ? "" : art.pieces[i];
}
export { ART_MAX };
