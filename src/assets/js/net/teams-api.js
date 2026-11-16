/* The team routes of the account API, as functions
   (workers/api/src/social/teams.ts; release 65).

   Every call goes through apiFetch in net/api.js. Only parts that exist
   in builds with accounts import this, and only while somebody is
   signed in. Reads are `quiet`: a 401 from a page that was only looking
   must not sign anybody out.

   An account service from before release 65 answers 404 to all of
   these; the Teams page then says teams are not ready, and the Compete
   page shows no team row. */

import { apiFetch } from "./api.js";

/* GET /teams -> { season, week, resetsAt, nextSeason, min, teams: [{ id, score, place }], last: [ids], mine: { team, picked, changeOpen } } */
export const getTeams = () => apiFetch("/teams", { quiet: true });
/* PUT /teams/me { team } -> the same; team is a team's id, or "any" for Choose for me */
export const joinTeam = (team) => apiFetch("/teams/me", { method: "PUT", body: JSON.stringify({ team }) });
/* DELETE /teams/me -> the same: you leave your team */
export const leaveTeam = () => apiFetch("/teams/me", { method: "DELETE" });

/* An account service from before release 65: it knows none of these. */
export const notReady = (err) => !!err && err.status === 404 && err.message === "No such endpoint.";

/* An ApiError from these routes, as a sentence. */
export function teamsErrorText(err) {
  if (err && err.offline) return "The account service could not be reached. Check the connection and try again.";
  if (notReady(err)) return "Teams are not ready yet. Try again later.";
  switch (err && err.code) {
    case "changed_already": return "You have changed team this season. You can change again when the next season begins.";
    case "rate_limited": return "Too many requests just now. Wait a minute and try again.";
    case "unauthenticated": return "You are signed out. Sign in again to join a team.";
    default: return "That did not work. Try again.";
  }
}
