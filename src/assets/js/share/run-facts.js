/* What a shared run's own keystrokes say, and what the account service
   says about them (release 612c).

   A link holds a run twice: as numbers in its address and, usually, as
   keystrokes. The numbers shown come from the keystrokes, so the card,
   the chart and the replay agree, and a name is stated as the typist's
   for a run the account service keeps under it.

   Pure but for vouchedRun, which asks the account service for a run it
   shows to anyone. Nothing from the link goes with that request but the
   codename, the board and the period. */

import { DEADLINE_SLACK, analyseRun } from "../engine/metrics.js";
import { localeForList } from "../engine/case-fold.js";
import { decodeLog, fromBase64Url, MARK_END } from "./codec.js";
import { runMsFor } from "./run-link.js";

const TIMED_MODES = new Set(["time", "tape"]);

/* How a link's keystrokes are read, for the numbers here and for the
   chart and the word strip under them (stats/run-detail.js): the same
   length, the same bell, the same settings. */
export function readingOf(model, entries, prefs) {
  const stopped = entries.some((e) => Array.isArray(e) && e[0] === MARK_END);
  const ms = runMsFor(model, entries);
  const bell = (Number(model.dur) || 0) * 1000;
  const held = !stopped && bell > 0 && ms <= bell + DEADLINE_SLACK;
  return {
    ms,
    /* A timed test the clock ended is as long as its bell. A length the
       keys run well past was never its bell: they are read to their own
       end, as the replay reads them (share/replay.js bellFor). */
    deadline: TIMED_MODES.has(model.mode) ? (held ? bell : ms) : 0,
    prefs,
    locale: localeForList(model.lang),
    mode: model.mode,
  };
}

/* The numbers the keystrokes give, or null when there is nothing to
   work them out from. */
export function numbersFromLog({ model, entries, target, prefs }) {
  if (!model || !Array.isArray(entries) || !entries.length || !target) return null;
  const run = analyseRun(entries, target, readingOf(model, entries, prefs));
  if (!run.totalKeys || !(run.ms > 0) || !Number.isFinite(run.wpm)) return null;
  return { wpm: run.wpm, raw: run.raw, acc: run.accuracy, n: run.totalKeys, err: run.wrongKeys };
}

/* A run the account service keeps, named in the fragment by Watch on a
   public page (pages/u-boot.js): its board and the board's period. */
const BOARD_RE = /^[a-z0-9-]{2,80}$/;
const PERIOD_RE = /^[A-Za-z0-9-]{1,20}$/;
export function keptRunOf(frag) {
  const board = (frag && frag.get("b")) || "";
  const period = (frag && frag.get("bp")) || "";
  return BOARD_RE.test(board) && PERIOD_RE.test(period) ? { board, period } : null;
}

/* Are these the same keys? A long run's times are kept to 2, 4 or 8 ms
   to fit its link (share/codec.js), so a gap may differ by one step. */
export function sameKeys(a, b, quantum = 1) {
  if (!Array.isArray(a) || !Array.isArray(b) || !a.length || a.length !== b.length) return false;
  const slack = quantum > 1 ? quantum : 0;
  return a.every((e, i) => e[0] === b[i][0] && e[2] === b[i][2] && Math.abs(e[1] - b[i][1]) <= slack);
}

/* The run as the account service keeps it, when it keeps this very run
   under this codename: the same keys on the same text. Null otherwise,
   and when the service does not answer. */
export async function vouchedRun({ by, kept, log, target, mask = 0, getProof }) {
  if (!by || !kept || !log || !log.entries || !target || mask) return null;
  try {
    const ask = getProof || (await import("../net/lb-api.js")).getProof;
    const p = await ask(kept.board, by, kept.period);
    if (!p || p.handle !== by || typeof p.log !== "string") return null;
    const text = String(p.text || "");
    /* A timed run's link carries the text only as far as it was typed. */
    if (text !== target && !text.startsWith(target)) return null;
    if (!sameKeys(decodeLog(fromBase64Url(p.log)).entries, log.entries, log.quantum || 1)) return null;
    const wpm = Number(p.wpm), raw = Number(p.raw), acc = Number(p.acc);
    return [wpm, raw, acc].every(Number.isFinite) ? { wpm, raw, acc } : null;
  } catch { return null; }
}
