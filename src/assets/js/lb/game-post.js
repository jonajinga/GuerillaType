/* A game round on its board (plans/boards.md, "Game boards").

   When a round begins, a signed-in person's browser asks the account
   service for a ticket for the board of the game and mode
   (games/game-boards.js); Ciphers and Typing Golf draw the round from
   its seed, so the service can play it again. When the round ends, it
   posts itself, with no press, as a ranked run does (the owner, 23
   November 2026: "Any qualifying run should be automatically posted"),
   and one quiet line under the end card's buttons says where it went:
   "Posted to Ciphers, Sprint: 3rd this week.", or why the service
   refused it, or that posting is off, with a link to the switch. First
   place on the board's first window sets off the fireworks
   (fx/best-fireworks.js, under its rules).

   Accounts-on builds only: the shell loads this only when the page has
   the gt-api tag. Signed out it does nothing and says nothing. */

import { OFF_TEXT, offHtml, postingNow, rememberPosting } from "./posting.js";
import { gameBoard } from "../games/game-boards.js";
import { overText, stepsOver } from "../puzzles/ladder.js";
import { dailyOver, overText as parText } from "../games/golf-rules.js";
import { exactTime } from "../util/exact-time.js";
import { htmlEscape } from "../util/dom.js";
import { speedUnit, speedText } from "../util/speed-unit.js";

/* "1st", "2nd", "23rd". */
export function ordinal(n) {
  const v = Math.abs(Math.round(n)), t = v % 100;
  const s = t >= 11 && t <= 13 ? "th" : ["th", "st", "nd", "rd"][v % 10] || "th";
  return `${v.toLocaleString("en-US")}${s}`;
}

/* A score as the board shows it: points, a race's speed, Word chain's
   words, Word ladder's steps over the shortest, or the daily golf
   course's strokes over par. */
export function scoreText(board, n, ms) {
  const spec = gameBoard(board) || {};
  if (spec.speed) return speedText(n, speedUnit());
  if (spec.over) return overText(stepsOver(n));
  if (spec.par) return parText(dailyOver(n));
  const v = Math.round(Number(n) || 0);
  const unit = spec.unit || "point";
  return `${v.toLocaleString("en-US")} ${v === 1 ? unit : `${unit}s`}${spec.ties && ms > 0 ? `, ${exactTime(ms)}` : ""}`;
}

/* Why a round was refused, as the end of "Not posted: ...". */
const REASONS = {
  bot: "the keys' timing looks like a program's, not a person's.",
  too_fast: "it is faster than a person types.",
  score_bound: "the score is more than its keys could earn.",
  mismatch: "the server's count of the round differs from the card's.",
  overtime: "it ran past the mode's time.",
  too_quick: "it took longer than its ticket has existed.",
  short: "it had fewer than 10 right keys.",
  not_won: "only a win goes on the board.",
  bad_log: "the round's record could not be read.",
  bad_mark: "the round's record could not be read.",
  bad_holes: "the round's holes are not the course's.",
  no_round: "the round could not be drawn again.",
  not_finished: "only a course played to its ninth hole goes on the board.",
  not_whole: "only a whole constellation goes on the board.",
  not_solved: "only a ladder climbed to its end goes on the board.",
};
export const reasonLine = (code) => `Not posted: ${REASONS[code] || "the server would not take it."} Your next round can post.`;

const WHEN = { week: "this week", day: "today", all: "of all time" };

/* The line for the service's answer. `name` is "Ciphers, Sprint". */
export function outcomeOf(res, board, name) {
  if (!res) return { state: "refused", text: "Not posted: the server did not answer. Your next round can post." };
  if (!res.accepted && res.reason === "posting_off") return { state: "refused", reason: "posting_off", text: OFF_TEXT };
  if (!res.accepted) return { state: "refused", reason: res.reason, text: reasonLine(res.reason) };
  const w = (Array.isArray(res.windows) && res.windows[0]) || { window: "week", rank: res.rank, improved: true };
  const when = WHEN[w.window] || WHEN.week;
  const place = w.rank ? ordinal(w.rank) : "";
  if (w.improved) return { state: "posted", rank: w.rank, top: w.rank === 1, text: `Posted to ${name}: ${place} ${when}.` };
  const best = w.best || {};
  return { state: "posted", rank: w.rank, text: `Posted to ${name}. Your best ${when} is still higher: ${scoreText(board, best.score, best.ms)}, ${place}.` };
}

/* The signed-in person's id, or null when signed out. */
export async function signedIn() {
  try {
    const account = await import("../account.js");
    const st = await account.bootAccount();
    const a = account.getAccount() || (st && st.state === "signed-in" ? st.account || null : null);
    if (!a && !(st && st.state === "signed-in")) return null;
    return { id: (a && a.user && a.user.id) || null };
  } catch {
    return null;
  }
}

/* When a round begins: its ticket. Resolves to { ticket, seed, day },
   { off: true } with posting off, { error: code } when the service
   refused or could not be reached (or, with `ticket: false`, none was
   asked for: a round that cannot count), or null when signed out. */
export async function startRound(board, { ticket = true } = {}) {
  if (!gameBoard(board)) return null;
  const me = await signedIn();
  if (!me) return null;
  if (!ticket) return { error: "no_ticket", me };
  try {
    const lb = await import("../net/lb-api.js");
    const t = await lb.getGameTicket(board);
    if (t && t.posting === false) { rememberPosting(me.id, false); return { off: true, me }; }
    if (!t || typeof t.ticket !== "string") return { error: "no_ticket", me };
    rememberPosting(me.id, true);
    return { ticket: t.ticket, seed: t.seed >>> 0, day: t.day || "", me };
  } catch (err) {
    return { error: (err && (err.offline ? "offline" : err.code)) || "no_ticket", me };
  }
}

/* The end card's line. `box` is the line held for it (game-shell.njk);
   `start` the promise startRound gave; `round` what the shell sends:
   { board, name, log, claimed, texts, counts, notCounted }. */
export async function postRound(box, start, round) {
  if (!box) return;
  box.hidden = true;
  box.textContent = "";
  for (const k of ["state", "reason", "rank", "accepted", "top"]) delete box.dataset[k];
  const s = await start;
  if (!s) return;
  const show = (o) => {
    if (!box.isConnected) return;
    if (o.reason === "posting_off") {
      if (s.me) rememberPosting(s.me.id, false);
      box.innerHTML = offHtml(htmlEscape);
    } else box.textContent = o.text;
    box.dataset.state = o.state;
    if (o.state === "posted" || o.state === "refused") box.dataset.accepted = o.state === "posted" ? "1" : "0";
    if (o.reason) box.dataset.reason = o.reason;
    if (o.rank) box.dataset.rank = String(o.rank);
    box.hidden = false;
    /* First on the board: fireworks over the card, as for a ranked run. */
    if (o.top && !box.dataset.top) {
      box.dataset.top = "1";
      Promise.all([import("../fx/best-fireworks.js"), import("../profiles.js")])
        .then(([fx, profiles]) => {
          const prefs = ((profiles.getActive() || {}).preferences) || null;
          return fx.celebrateBest({ prefs, deed: { place: 1 }, quiet: !!prefs && prefs.gameSounds === false });
        })
        .catch(() => {});
    }
  };
  if (s.off || (s.me && !(await postingNow(s.me.id)))) { show({ state: "off", reason: "posting_off" }); return; }
  /* A round that asked for no ticket because it cannot count says why. */
  if (!round.counts || (s.error === "no_ticket" && round.notCounted)) { show({ state: "refused", reason: "not_counted", text: round.notCounted || "Not posted: this round does not count toward a best." }); return; }
  if (s.error === "played_today") { show({ state: "refused", reason: s.error, text: `Not posted: this account has had today's ${gameBoard(round.board)?.thing || (gameBoard(round.board)?.par ? "course" : round.board === "fire-tonight" ? "night" : "dispatch")}, and it counts once a day.` }); return; }
  if (s.error || !s.ticket) { show({ state: "refused", reason: s.error || "no_ticket", text: "Not posted: the round began without a ticket from the server. Your next round can post." }); return; }
  show({ state: "posting", text: `Posting to ${round.name}…` });
  let res = null;
  try {
    const lb = await import("../net/lb-api.js");
    res = await lb.submitGameRound({ ticket: s.ticket, board: round.board, log: round.log, claimed: round.claimed, texts: round.texts });
  } catch (err) {
    const code = err && err.code;
    show({
      state: "refused", reason: code || "error",
      text: err && err.offline ? "Not posted: the account service could not be reached. Your next round can post."
        : code === "ticket_expired" ? "Not posted: the round's ticket lasts three hours, and this round took longer. Your next round can post."
          : code === "rate_limited" ? "Not posted: too many requests just now. Your next round can post."
            : "Not posted: the server would not take it. Your next round can post.",
    });
    return;
  }
  show(outcomeOf(res, round.board, round.name));
}

export default { startRound, postRound, outcomeOf, ordinal, scoreText, reasonLine };
