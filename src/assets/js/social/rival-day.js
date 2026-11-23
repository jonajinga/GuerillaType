/* A rival (release 60; plans/boards.md, "Release 60, a rival"): the
   day this device typed.

   With a rival, this browser tells the account service the days it
   typed (PUT /rival/day, at most once a day), as it does for a study
   partner (social/partner-line.js): when the Compete page or the Rival
   page finds the rival, if it typed today, and after a run (social/
   feed-share.js). The mark that says so is kept for the account it was
   learned for, and goes with the session (auth/session.js). Builds with
   accounts only.

   Compete's Your rival row (release 76, M.3) is a menu row; its value,
   whether your rival practiced today, is written by lb/compete-values.js,
   which calls rememberRival with what GET /rival said. Until release 76
   this file was social/rival-row.js and drew a group of its own on
   Compete's page. */

import { todayIso } from "../util/format.js";
import { getActive } from "../profiles.js";

export const RIVAL_KEY = "gt:rival";
let api = null;
const loadApi = () => (api ||= import("../net/rival-api.js"));

function mark() {
  try { return JSON.parse(localStorage.getItem(RIVAL_KEY) || "null"); } catch { return null; }
}
function setMark(v) {
  try { if (v) localStorage.setItem(RIVAL_KEY, JSON.stringify(v)); else localStorage.removeItem(RIVAL_KEY); } catch {}
}

/* What the account service said, for `uid`: a rival or not. With one,
   and a run typed today, the day goes now. The site's owner, standing
   in as the rival of others (standingIn, "A rival for everyone"),
   sends the day as anyone with a rival does. */
export function rememberRival(uid, box) {
  if (!uid) return;
  const prev = mark();
  const has = !!(box && (box.rival || Number(box.standingIn) > 0));
  setMark(has ? { uid, on: true, sent: prev && prev.uid === uid ? prev.sent : null } : null);
  const p = getActive();
  if (has && p && p.daily && p.daily[todayIso()]) sendRivalDay(uid);
}

/* Tell the account service this device typed today, once a day, and
   only with a rival. */
export async function sendRivalDay(uid) {
  const m = mark();
  const day = todayIso();
  if (!m || m.uid !== uid || !m.on || m.sent === day) return;
  try {
    await (await loadApi()).putRivalDay(day);
    setMark({ ...m, sent: day });
  } catch { /* the day must never cost a run */ }
}
