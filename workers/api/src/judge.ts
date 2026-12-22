import type { Env } from "./env.js";
import { VERIFY_LIMITS } from "../../../src/assets/js/engine/verify.js";
import { GAME_LIMITS } from "../../../src/assets/js/games/game-check.js";
import { SEQ_LIMITS } from "../../../src/assets/js/sequences/seq-check.js";
import { FLAG_WPM } from "../../../src/assets/js/engine/limits.js";
import { RANKED_LINES_FROM, RANKED_LINES_ONLY } from "../../../src/assets/js/engine/ranked.js";
import { LINES_UP } from "../../../src/assets/js/engine/word-line.js";
import { NEAR_CORR, REVIEW_WPM } from "./lb/fairness.js";

/* The numbers that set off suspicion, read from the Worker's private
   settings.

   How a run or a round is judged is public: the shared modules
   (engine/verify.js, games/game-check.js, sequences/seq-check.js) and
   the code beside this file say what is looked at. The exact numbers
   that decide it are the owner's to set, as Worker secrets or variables
   named JUDGE_*. Each one that is unset, empty, not a number, or out of
   its range means the default written in the file named here, so a
   Worker with none of them set judges as the site's own code does.

   Rules a player must know (how long a Sprint lasts, how long a text
   is, the accuracy a board asks for) are not here; they stay in code. */

/* name: [default, lowest, highest]. */
type Spec = readonly [number, number, number];
const SPEC = {
  /* engine/limits.js FLAG_WPM */
  JUDGE_FLAG_WPM: [FLAG_WPM, 30, 2000],
  /* engine/verify.js VERIFY_LIMITS */
  JUDGE_MEDIAN_GAP_MS: [VERIFY_LIMITS.medianMs, 0, 5000],
  JUDGE_BURST_GAP_MS: [VERIFY_LIMITS.burstMs, 0, 5000],
  JUDGE_BURST_RUN: [VERIFY_LIMITS.burstRun, 1, 10000],
  JUDGE_EVEN_STDEV_MS: [VERIFY_LIMITS.evenStdMs, 0, 5000],
  JUDGE_EVEN_MIN_KEYS: [VERIFY_LIMITS.evenMinKeys, 2, 10000],
  JUDGE_SHAPE_RATIO: [VERIFY_LIMITS.shapeRatio, 0, 1],
  JUDGE_MIN_TIMED_SHARE: [VERIFY_LIMITS.minTimedShare, 0, 1],
  JUDGE_OVERTIME_MS: [VERIFY_LIMITS.overtimeMs, 0, 60000],
  /* games/game-check.js GAME_LIMITS and sequences/seq-check.js SEQ_LIMITS */
  JUDGE_WALL_SLACK_MS: [GAME_LIMITS.wallSlackMs, 0, 60000],
  JUDGE_SEQ_MS_SLACK: [SEQ_LIMITS.msSlack, 0, 1000],
  /* lb/routes.ts, the claimed numbers against the replay's */
  JUDGE_CLAIM_TOLERANCE: [1, 0, 100],
  JUDGE_TIME_SHORT_MS: [250, 0, 60000],
  JUDGE_WORDS_MS_TOLERANCE: [1000, 0, 60000],
  /* lb/fairness.ts */
  JUDGE_REVIEW_WPM: [REVIEW_WPM, 30, 2000],
  JUDGE_NEAR_CORR: [NEAR_CORR, 0.5, 1],
  /* lb/ticket.ts: tickets issued from this moment (epoch ms) name the rule
     that lines up at each space (plans/slips.md, S5) */
  JUDGE_LINES_FROM: [RANKED_LINES_FROM, 0, 8.64e15],
  /* lb/routes.ts: from this moment a run on such a ticket must line up */
  JUDGE_LINES_ONLY: [RANKED_LINES_ONLY, 0, 8.64e15],
} as const satisfies Record<string, Spec>;

export type JudgeName = keyof typeof SPEC;

/* A setting's value: the number in `raw`, or the default for anything
   that is not a finite number inside the range. */
export function judgeNumber(raw: unknown, name: JudgeName): number {
  const [dflt, lo, hi] = SPEC[name];
  if (typeof raw !== "string" || raw.trim() === "") return dflt;
  const n = Number(raw);
  return Number.isFinite(n) && n >= lo && n <= hi ? n : dflt;
}

export interface Judge {
  /* engine/verify.js verifyRun's `limits`. */
  verify: { maxWpm: number; medianMs: number; burstMs: number; burstRun: number; evenStdMs: number; evenMinKeys: number; shapeRatio: number; minTimedShare: number; overtimeMs: number };
  /* games/game-check.js checkRound's `limits`. */
  game: { flagWpm: number; wallSlackMs: number; overtimeMs: number; timing: Judge["verify"] };
  /* sequences/seq-check.js checkSeqRun's `limits`. */
  seq: { flagWpm: number; wallSlackMs: number; msSlack: number; timing: Judge["verify"] };
  flagWpm: number;
  claimTolerance: number;
  timeShortMs: number;
  wordsMsTolerance: number;
  reviewWpm: number;
  nearCorr: number;
  /* Does a ranked run whose ticket is issued at `ms` line up at each space? */
  linesUp: (ms: number) => boolean;
  /* And must it, or is a page from before still taken? */
  linesOnly: (ms: number) => boolean;
}

export function buildJudge(env: Partial<Record<JudgeName, string>> | Env): Judge {
  const e = env as Record<string, unknown>;
  const n = (name: JudgeName) => judgeNumber(e[name], name);
  const flagWpm = n("JUDGE_FLAG_WPM");
  const verify = {
    maxWpm: flagWpm, medianMs: n("JUDGE_MEDIAN_GAP_MS"), burstMs: n("JUDGE_BURST_GAP_MS"), burstRun: n("JUDGE_BURST_RUN"),
    evenStdMs: n("JUDGE_EVEN_STDEV_MS"), evenMinKeys: n("JUDGE_EVEN_MIN_KEYS"), shapeRatio: n("JUDGE_SHAPE_RATIO"),
    minTimedShare: n("JUDGE_MIN_TIMED_SHARE"), overtimeMs: n("JUDGE_OVERTIME_MS"),
  };
  return {
    verify,
    game: { flagWpm, wallSlackMs: n("JUDGE_WALL_SLACK_MS"), overtimeMs: verify.overtimeMs, timing: verify },
    seq: { flagWpm, wallSlackMs: n("JUDGE_WALL_SLACK_MS"), msSlack: n("JUDGE_SEQ_MS_SLACK"), timing: verify },
    flagWpm,
    claimTolerance: n("JUDGE_CLAIM_TOLERANCE"),
    timeShortMs: n("JUDGE_TIME_SHORT_MS"),
    wordsMsTolerance: n("JUDGE_WORDS_MS_TOLERANCE"),
    reviewWpm: n("JUDGE_REVIEW_WPM"),
    nearCorr: n("JUDGE_NEAR_CORR"),
    linesUp: (ms) => LINES_UP && ms >= n("JUDGE_LINES_FROM"),
    linesOnly: (ms) => LINES_UP && ms >= n("JUDGE_LINES_ONLY"),
  };
}

/* Built once for each env object, so once for each isolate in the Worker
   (its env does not change between requests). */
const built = new WeakMap<object, Judge>();
export function judgeOf(env: Env): Judge {
  let j = built.get(env);
  if (!j) { j = buildJudge(env); built.set(env, j); }
  return j;
}
