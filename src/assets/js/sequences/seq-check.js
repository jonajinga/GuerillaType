/* The endless runs' boards' check (plans/boards.md, "Endless runs"):
   what the account service (workers/api/src/lb/sequences.ts) asks of a
   run before it goes on a board. Shared with the gate and the Worker's
   tests, so the rules are written once, as games/game-check.js is for
   the game boards.

   A run arrives with its board (the ticket's), the page's log of keys
   (sequences.js readSeqLog) and the card's figures. The service plays
   the keys again on the same rules against the same text (sequences.js
   replaySeq; the digits from src/data/digits/), and records only its
   own numbers. Checked:
     - the log reads, and is not longer than a run can be;
     - the card's items and time are the replay's;
     - a sprint that must finish (every one but the periodic table and
       Countries A to Z) finished;
     - ten right keys or more;
     - the run took no longer than its ticket has existed;
     - no faster than a person types (FLAG_WPM over the run's time),
       and the keys' timing a person's (engine/verify.js timingFlags,
       the checks a test's replay makes).

   Pure. The caller hands in the digits and the rows. */

import { SEQ_MIN_KEYS, readSeqLog, replaySeq, seqBoard, sequenceOf } from "./sequences.js";
import { timingFlags } from "../engine/verify.js";
import { FLAG_WPM } from "../engine/limits.js";

export const SEQ_LIMITS = Object.freeze({
  maxKeys: 400000,
  wallSlackMs: 2000,
  /* The card's time and the replay's are the same integer log: a ms of
     rounding either way. */
  msSlack: 2,
});

const REASON = (flags) => (flags.some((f) => f.startsWith("bot_")) ? "bot" : flags[0] || "rejected");

/* checkSeqRun({ board, log, claimed, digits, rows, wallMs })
     claimed  { items, ms }: the card's
     digits   the constant's places (a digit board)
     rows     QWERTY's rows (the keyboard's rows)
   -> { ok, items, ms, chars, errors, finished, flags, reason } */
/* `limits`, optional: { flagWpm, wallSlackMs, msSlack, timing } replacing
   those values (timing is a partial engine/verify.js VERIFY_LIMITS); the
   account service passes the ones it keeps private (workers/api/src/judge.ts). */
/** @param {{ board: string, log: any, claimed: any, digits?: string, rows?: string[] | null, wallMs?: number, limits?: { flagWpm?: number, wallSlackMs?: number, msSlack?: number, timing?: object } }} args */
export function checkSeqRun({ board, log, claimed, digits = "", rows = null, wallMs = Infinity, limits } = {}) {
  const L = { ...SEQ_LIMITS, ...(limits?.wallSlackMs != null ? { wallSlackMs: limits.wallSlackMs } : {}), ...(limits?.msSlack != null ? { msSlack: limits.msSlack } : {}) };
  const flagWpm = limits?.flagWpm ?? FLAG_WPM;
  const flags = [];
  const out = (r = {}) => ({
    ok: !flags.length, items: r.items || 0, ms: r.ms || 0, chars: r.chars || 0, errors: r.errors || 0, finished: !!r.finished,
    flags: [...new Set(flags)], reason: flags.length ? REASON(flags) : null,
  });
  const b = seqBoard(board);
  if (!b) { flags.push("no_board"); return out(); }
  const s = sequenceOf(b.seq);
  const events = readSeqLog(log, SEQ_LIMITS.maxKeys);
  if (!events || !events.length) { flags.push("bad_log"); return out(); }
  if (s.digits && !digits) { flags.push("no_digits"); return out(); }
  const r = replaySeq({ seq: b.seq, rule: b.rule, events, digits, rows });
  const c = claimed && typeof claimed === "object" ? claimed : {};
  if (c.items !== r.items || typeof c.ms !== "number" || Math.abs(c.ms - r.ms) > L.msSlack) flags.push("mismatch");
  if (s.sprint && !s.partial && !r.finished) flags.push("not_finished");
  if (r.chars < SEQ_MIN_KEYS) flags.push("short");
  if (r.ms > wallMs + L.wallSlackMs) flags.push("too_quick");
  if (r.ms > 0 && r.chars / 5 / (r.ms / 60000) > flagWpm && r.chars > SEQ_MIN_KEYS) flags.push("too_fast");
  const typed = events.filter((e) => e[1] !== "\b");
  flags.push(...timingFlags(typed.map((e, i) => ["k", i ? e[0] - typed[i - 1][0] : 0]), limits?.timing));
  return out(r);
}

export default { checkSeqRun, SEQ_LIMITS };
