/* Endurance training (release 40; plans/boards.md, P1 to P3; plans/
   endurance.md, section 7): the stamina plan, intervals and tempo runs.

   Pure: plain data in and out, no storage, no DOM and no clock but the
   times handed in, so scripts/check-endurance-training.mjs can hold
   every rule to its numbers in Node. The Endurance page's Training
   group (P1, src/endurance.njk) and an interval or tempo run's pace
   cursor and line under the text (P3, pages/endurance-run.js) are
   drawn from what this file returns.

   STAMINA  Steps, with no calendar (P2): seven lengths from 5 minutes
            to 60. A step is done by a timed endurance run of its length
            or longer typed to its end. Those are exactly the runs that
            set profile.enduranceBests ("t:900" for 15 minutes; pages/
            endurance-run.js), so the plan is read from the bests: it
            keeps nothing of its own, travels with the bests when they
            sync, and fills in from runs typed before the plan existed.
            Nothing has a date, so nothing can fall behind.

   INTERVALS  Fast and easy blocks in turn, 2 minutes fast and 3 easy
            (plans/endurance.md, section 7), for the run's whole length.
            The fast block's pace is the target speed; the easy block's
            is four fifths of it.

   TEMPO    20 or 30 minutes held at the target speed.

   PACE     Each run moves the pace cursor that already exists at the
            speed of the block it is in (P3; paceCharsAt), and the line
            under the text names the block and its time left. Time is
            typing time: paused time never counts (release 25), so a
            block waits through a pause.

   SPEED    The target is the average of the recent timed runs, as the
            pace cursor's "average" reads it (engine/pace-caret.js), or
            40 wpm with none. An owner's question, still open: the pace
            cursor's own setting instead. */

/* The stamina plan's lengths, in minutes (P2's drawing). */
export const STAMINA_STEPS = [5, 10, 15, 20, 30, 45, 60];

/* Intervals: minutes of each block (plans/endurance.md, section 7). */
export const FAST_MIN = 2;
export const EASY_MIN = 3;
/* The easy block's pace, as a share of the target speed. */
export const EASY_SHARE = 0.8;

/* Tempo runs: the lengths offered, in minutes. */
export const TEMPO_MINUTES = [20, 30];

/* The longest length, in seconds, that a timed endurance run was typed
   to its end at: the largest "t:<seconds>" in the bests with a speed. */
export function longestTyped(bests) {
  let most = 0;
  for (const [k, r] of Object.entries(bests && typeof bests === "object" ? bests : {})) {
    const m = /^t:(\d+)$/.exec(k);
    if (!m || !r || !(Number(r.wpm) > 0)) continue;
    most = Math.max(most, Number(m[1]));
  }
  return most;
}

/* The plan as steps: each with its minutes, its seconds and whether it
   is done; `next` is the index of the step to type next (-1 when all
   are done) and `done` how many are. */
export function staminaPlan(bests) {
  const most = longestTyped(bests);
  const steps = STAMINA_STEPS.map((minutes) => ({ minutes, secs: minutes * 60, done: most >= minutes * 60 }));
  const next = steps.findIndex((s) => !s.done);
  return { steps, next, done: steps.filter((s) => s.done).length, total: steps.length };
}

/* The run a step opens: a timed endurance run of the step's length. */
export const stepHref = (step) => `/practice/?mode=time&duration=${Number(step.secs) || 300}&endurance=1`;

/* Where you stand, as the Stamina plan row's value on /endurance/ (P1):
   "Step 3 of 7", or "All 7 done". */
export function planValue(plan) {
  const total = Number(plan && plan.total) || STAMINA_STEPS.length;
  if (!plan || plan.next < 0) return `All ${total} done`;
  return `Step ${plan.next + 1} of ${total}`;
}

/* The kinds of training run (P1), as ?train= in a run's address, and
   their length on /endurance/: 20 minutes each. */
export const TRAIN_KINDS = ["intervals", "tempo"];
export const TRAIN_SECS = 1200;
export const trainKind = (v) => (TRAIN_KINDS.includes(v) ? v : "");

/* How far a pace at the blocks' speeds has gone after `typedMs`, in
   characters (five to a word): the pace cursor's place in a training
   run, so it slows in an easy block and quickens in a fast one without
   jumping. Past the last block it holds the last block's speed. */
export function paceCharsAt(blocks, typedMs) {
  let t = Math.max(0, Number(typedMs) || 0), chars = 0, last = null;
  for (const b of blocks || []) {
    const ms = Math.min(t, b.ms);
    chars += (b.wpm * 5) * (ms / 60000);
    t -= ms;
    last = b;
    if (t <= 0) return chars;
  }
  return last ? chars + (last.wpm * 5) * (t / 60000) : chars;
}

/* The blocks of a run, in order, each { kind, ms, wpm }. Intervals fill
   `totalMs` with fast and easy blocks in turn, the last cut to fit; a
   tempo run is one block. `wpm` is the target speed (the fast block's
   and the tempo run's). */
export function blocksOf(kind, totalMs, wpm) {
  const total = Math.max(0, Number(totalMs) || 0);
  const fast = Math.max(1, Math.round(Number(wpm) || 0));
  if (kind === "tempo") return total ? [{ kind: "tempo", ms: total, wpm: fast }] : [];
  if (kind !== "intervals") return [];
  const easy = Math.max(1, Math.round(fast * EASY_SHARE));
  const out = [];
  let left = total, i = 0;
  while (left > 0) {
    const isFast = i % 2 === 0;
    const ms = Math.min(left, (isFast ? FAST_MIN : EASY_MIN) * 60000);
    out.push({ kind: isFast ? "fast" : "easy", ms, wpm: isFast ? fast : easy });
    left -= ms;
    i++;
  }
  return out;
}

/* Where a run stands after `typedMs` of typing: the block it is in, its
   index, the time left in it, and its pace. Null before the run's
   first block or after its last. */
export function phaseAt(blocks, typedMs) {
  let t = Math.max(0, Number(typedMs) || 0);
  for (let i = 0; i < (blocks || []).length; i++) {
    const b = blocks[i];
    if (t < b.ms) return { kind: b.kind, index: i, leftMs: b.ms - t, wpm: b.wpm };
    t -= b.ms;
  }
  return null;
}

/* "1:20": a time left, in minutes and seconds, rounded up so a block
   never reads 0:00 while it lasts. */
export function clockText(ms) {
  const s = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const BLOCK_NAMES = { fast: "Fast block", easy: "Easy block", tempo: "Tempo" };

/* The line under the text (P3): "Fast block, 1:20 left. Pace 75 wpm."
   `speedText` writes a speed in the person's unit. */
export function phaseLine(phase, speedText = (w) => `${w} wpm`) {
  if (!phase || !BLOCK_NAMES[phase.kind]) return "";
  return `${BLOCK_NAMES[phase.kind]}, ${clockText(phase.leftMs)} left. Pace ${speedText(phase.wpm)}.`;
}
