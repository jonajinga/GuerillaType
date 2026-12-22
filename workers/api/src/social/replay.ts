import { HttpError } from "../http.js";
import type { Env } from "../env.js";
import { judgeOf } from "../judge.js";
import { round2 } from "./common.js";
import { boardSpec, rankedText } from "../../../../src/assets/js/engine/ranked.js";
import { verifyRun } from "../../../../src/assets/js/engine/verify.js";
import { decodeLog, fromBase64Url } from "../../../../src/assets/js/share/codec.js";

/* The replay check a duel's run, a group race's run, a bracket's duel
   and a relay's part share (releases 35, 41e and 68).

   A run is sent as its keystroke log, share/codec.js's, base64url, as a
   ranked run sends it. The Worker replays it against the text it picked
   (engine/verify.js) and keeps only the numbers its replay gives, so
   nobody's numbers are taken on trust. */

export const MAX_LOG_CHARS = 64 * 1024;

/* What a run may not be: anything that is not a whole, honest run of
   the text. Low accuracy is allowed: it is a game between friends, and
   the result shows it. */
/* "held" (release 563): a key past a mistake left in, which the engine
   refuses in a race or a duel. */
const REFUSED = new Set(["board", "empty", "too_long", "bad_log", "skip", "paused", "stopped", "short", "overrun", "speed", "cursor", "held", "rule"]);

/* The log `log` on `board` with `seed` -> { wpm, acc, ms, correctChars, entries }:
   the speed and accuracy to two places, the time in whole milliseconds,
   and `correctChars` (release 65), what a team counts. 400 for a log
   that cannot be read, 422 for a run that does not count, and `gone`
   for a board this Worker no longer knows. `target`, when given, is the
   part of that text the run was typed on (a relay's part, release 68,
   social/relay.ts); otherwise it is the whole text. */
export function checkedRun(board: string, seed: number, log: unknown, gone: () => HttpError, target?: string, env?: Env): { wpm: number; acc: number; ms: number; correctChars: number; entries: [string, number][] } {
  if (typeof log !== "string" || log.length > MAX_LOG_CHARS) throw new HttpError(400, "bad_log", "That run could not be read.");
  let entries: [string, number][];
  try {
    const decoded = decodeLog(fromBase64Url(log));
    if (decoded.quantum !== 1) throw new Error("quantum");
    entries = decoded.entries as [string, number][];
  } catch {
    throw new HttpError(400, "bad_log", "That run could not be read.");
  }
  if (!boardSpec(board)) throw gone();
  /* Every duel and race ends only when every letter is right (the owner,
     December 16, 2026; lb/boards.js RACE_ENGINE): a run left with a
     mistake in it is short. A leaderboard run is checked elsewhere. */
  const v = verifyRun({ target: target ?? rankedText(board, seed), log: entries, board, fix: true, limits: env ? judgeOf(env).verify : undefined });
  const bad = v.flags.find((f: string) => REFUSED.has(f) || f.startsWith("bot_"));
  /* `flag` says why, for the route alone: the answer does not carry it. */
  if (bad) throw Object.assign(new HttpError(422, "refused", bad === "stopped" || bad === "paused" || bad === "short"
    ? "Only a run typed to the end counts. Type it again."
    : "This run could not be counted. Type it again."), { flag: bad });
  /* `entries` (release 246): the log as read, for its fingerprint
     (lb/fairness.ts), so a run counts once. */
  return { wpm: round2(v.wpm), acc: round2(v.acc), ms: Math.round(v.ms), correctChars: v.correctChars, entries };
}
