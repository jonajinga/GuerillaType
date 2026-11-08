/* The leaderboard routes of the account API, as functions.

   A file of its own rather than more lines in net/api.js, but not a
   second door: every call below goes through apiFetch, so the one place
   that knows about credentials, the API origin and what a 401 means is
   still net/api.js. This file only knows the shapes of the routes
   (workers/api/src/lb/routes.ts and social/routes.ts; the contract is
   written down in the design under "Unit 1 as built").

   Nothing here is loaded in a build without accounts, and nothing here
   runs for a visitor who has not asked for it: the practice page calls
   it only for a signed-in person who pressed Start, and the leaderboards
   page only for a signed-in person or after a signed-out visitor pressed
   "Show the boards". */

import { apiFetch } from "./api.js";

const enc = encodeURIComponent;

/* POST /lb/ticket -> { ticket, seed, board, period, issuedAt, expiresAt }.
   Asked for the moment the person says they are ready, never on page
   load: a ticket lives ten minutes and its age is checked against the
   length of the run, so a ticket fetched early only shortens the time
   the person has. */
export const getTicket = (board) =>
  apiFetch("/lb/ticket", { method: "POST", body: JSON.stringify({ board }) });

/* POST /lb/submit. `log` is the base64url text of encodeLog(keylog,
   { quantum: 1 }), not deflated. `prefs` is the share mask, always 0 for
   a ranked run. A refused run is a 200 with accepted: false; problems
   with the ticket are HTTP errors (ApiError with .code). */
export const submitRun = ({ ticket, log, claimed, board }) =>
  apiFetch("/lb/submit", { method: "POST", body: JSON.stringify({ ticket, log, claimed, board, prefs: 0 }) });

/* GET /lb/:board. `quiet` because a board is readable signed out, and a
   401 here (friends=1 after the session ended elsewhere) must not send
   the person through the sign-out path from a page that is only
   reading. */
export function getBoard(board, { period, friends } = {}) {
  const q = new URLSearchParams();
  if (period) q.set("period", period);
  if (friends) q.set("friends", "1");
  const qs = q.toString();
  return apiFetch(`/lb/${enc(board)}${qs ? "?" + qs : ""}`, { quiet: true });
}

/* GET /lb/:board/proof/:handle?period= -> { board, period, handle, seed,
   text, prefs, log, wpm, raw, acc, consistency, ms, at }. Public. */
export const getProof = (board, handle, period) =>
  apiFetch(`/lb/${enc(board)}/proof/${enc(handle)}?period=${enc(period)}`, { quiet: true });

/* DELETE /lb/me -> { ok, removed }. Every entry and every proof. */
export const removeMyEntries = () => apiFetch("/lb/me", { method: "DELETE" });

/* POST /lb/report -> { ok }. reason: "bot" | "impossible" | "other". */
export const reportEntry = ({ board, period, handle, reason }) =>
  apiFetch("/lb/report", { method: "POST", body: JSON.stringify({ board, period, handle, reason }) });

/* POST /blocks/:handle -> { ok }. Hides their entries for you and ends
   any follow between you, both ways. */
export const blockHandle = (handle) => apiFetch(`/blocks/${enc(handle)}`, { method: "POST" });
