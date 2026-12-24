/* What release-check makes of a gate: its first run, and the second it had if
 * that did not pass. A code of OWED (scripts/lib/yardstick.mjs) means nothing
 * failed, and something was not judged, since the machine was too slow.
 *
 *   passed   the first run passed
 *   late     the first was not judged, and the second passed
 *   flaky    the first failed, and the second passed
 *   owed     neither run could judge it: never a pass
 *   failed   a run failed, and none passed. A failure is not taken back by a
 *            second run that could not judge. */
import { OWED } from "./yardstick.mjs";

export function outcome({ code, retry }) {
  if (code === 0) return "passed";
  if (!retry) return code === OWED ? "owed" : "failed";
  if (retry.code === 0) return code === OWED ? "late" : "flaky";
  return code === OWED && retry.code === OWED ? "owed" : "failed";
}
/* The run that says what went wrong. */
export const telling = (r) => (r.retry && r.retry.code !== OWED ? r.retry : r.retry && r.code === OWED ? r.retry : r);
/* A whole run: 0 when all is judged and passed, 1 when something failed, OWED
   when nothing failed and something is owed. */
export const codeOf = (results) => { const all = results.map(outcome); return all.includes("failed") ? 1 : all.includes("owed") ? OWED : 0; };
