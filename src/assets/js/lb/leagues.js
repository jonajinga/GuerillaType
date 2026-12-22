/* Weekly leagues (release 55), in words: what the page says for a
   league, a move, a board and its rows, and when it cannot be shown.
   Pure, so scripts/check-leagues.mjs reads the same sentences in Node
   that pages/leagues-boot.js paints. The rules are in engine/leagues.js;
   every number comes from the account service. */

import { SIZE, levelOfId } from "../engine/leagues.js";
import { ordinal } from "./boards.js";

/* An id from before the rename still names its league (levelOfId). */
const levelById = (id) => levelOfId(id);

/* "Foothill league": the heading of a member's page. */
export function leagueName(id) {
  const l = levelById(id);
  return l ? `${l.name} league` : "";
}

/* The one line at the top after a move (55.3 A), or "". */
export function movedText(moved) {
  const from = moved && levelById(moved.from);
  if (!from) return "";
  if (moved.dir === "up") return `Last week you moved up from ${from.name}.`;
  if (moved.dir === "down") return `Last week you moved down from ${from.name}.`;
  return "";
}

/* What the leagues are, for someone who left them, or signed out: from
   the service's own numbers. Everyone with an account is in them unless
   they leave (since 23 November 2026). */
export function introText(up, down) {
  return `Each Monday I place you on a board of about ${SIZE} typists near your rating. When the week ends, the top ${up} move up a league and the bottom ${down} move down.`;
}
export const NOTE = "Others on your board see only your rank, your codename and your best score of the week. Nothing can be sent to you from a board. You can leave in one step.";
export const SIGNED_OUT = "Weekly leagues need an account.";
export const NO_BOARD = "You have no board this week. Each Monday I place everyone who posted a ranked run the week before and has not left the leagues.";
export const UNLISTED = "You are listed once you post a rated run this week.";
export const EMPTY = "Nobody on your board has posted a rated run this week yet.";
export const LEFT = "You left weekly leagues.";

/* The three groups of a board (55.2 A), in order. */
export const GROUPS = Object.freeze([["up", "Moves up"], ["stay", "Stays"], ["down", "Moves down"]]);

/* A board's rows by group: { up: [], stay: [], down: [] }, each in place
   order. A row the service did not mark stays. */
export function groupsOf(entries) {
  const out = { up: [], stay: [], down: [] };
  for (const e of entries || []) (out[e && e.move] || out.stay).push(e);
  return out;
}

/* A row's score: the week's best rated run in points, one decimal. A
   service from before points answers `speed` instead, shown as it was,
   by the `speed` function given (the reader's unit). */
export function scoreText(e, speed) {
  if (e && Number.isFinite(Number(e.points)) && e.points !== null) return `${Number(e.points).toFixed(1)} points`;
  return speed(e && e.speed);
}

/* A row's label: "3rd QuietOtter", or "3rd You" for your own. */
export const entryLabel = (e) => `${ordinal(e.rank)} ${e.me ? "You" : e.handle}`;

/* The one line when the page cannot be shown. A service from before
   release 55 answers 404: not ready, said plainly. */
export function failText(err) {
  if (err && err.status === 404) return "Weekly leagues are not ready yet. Try again later.";
  if (err && err.offline) return "The leagues could not be reached. Check the connection and try again.";
  return "The leagues could not be loaded. Try again later.";
}

/* When joining or leaving fails. */
export function saveFailText(err) {
  if (err && err.offline) return "That did not go through: the leagues could not be reached. Check the connection and try again.";
  return "That did not go through. Try again later.";
}
