/* The rules of a vote with fixed answers (release 71; plans/social.md,
   section 6, and plans/boards.md, "Release 71"), shared unchanged by the
   account service (workers/api, src/votes/routes.ts), the board's pages
   and scripts/check-fixed-votes.mjs.

   - The answers are fixed: the owner writes them in votes/list.js, and
     the service refuses any other.
   - One vote at a time (71.1 A): the vote shown is the last one to have
     opened. Open from the start of its `opens` day to the end of its
     `closes` day (UTC); after that its result stays until the next one
     opens (71.4 A).
   - The result is the true one from the first vote (the owner,
     22 November 2026, ended the floor of 10 votes); with no vote there
     is none. */

export const RESULT_FLOOR = 1;
export const MIN_ANSWERS = 2;
export const MAX_ANSWERS = 6;
export const QUESTION_MAX = 120;
export const LABEL_MAX = 40;

const DAY_MS = 86400000;
const ID_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/* A day "YYYY-MM-DD" as the time it starts in UTC, or NaN. */
function dayStart(day) {
  const m = DAY_RE.exec(typeof day === "string" ? day : "");
  if (!m) return NaN;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  return new Date(t).toISOString().slice(0, 10) === day ? t : NaN;
}
export const opensAt = (v) => dayStart(v && v.opens);
export const closesAt = (v) => dayStart(v && v.closes) + DAY_MS;

/* What is wrong with a list of votes, in words; empty when nothing is. */
export function problems(list) {
  const out = [];
  if (!Array.isArray(list)) return ["The list of votes is not a list."];
  const ids = new Set();
  for (const v of list) {
    const name = (v && typeof v.id === "string" && v.id) || "a vote";
    if (!v || !ID_RE.test(v.id || "")) out.push(`${name}: its id is not lower-case letters, digits, and hyphens.`);
    else if (ids.has(v.id)) out.push(`${name}: its id is used twice.`);
    else ids.add(v.id);
    if (!v || typeof v.question !== "string" || !v.question.trim() || v.question.length > QUESTION_MAX) out.push(`${name}: the question is empty or longer than ${QUESTION_MAX} characters.`);
    const answers = v && Array.isArray(v.answers) ? v.answers : [];
    if (answers.length < MIN_ANSWERS || answers.length > MAX_ANSWERS) out.push(`${name}: it needs ${MIN_ANSWERS} to ${MAX_ANSWERS} answers.`);
    const aIds = new Set();
    for (const a of answers) {
      if (!a || !ID_RE.test(a.id || "") || aIds.has(a.id)) out.push(`${name}: an answer's id is missing, malformed, or used twice.`);
      else aIds.add(a.id);
      if (!a || typeof a.label !== "string" || !a.label.trim() || a.label.length > LABEL_MAX) out.push(`${name}: an answer is empty or longer than ${LABEL_MAX} characters.`);
    }
    if (!Number.isFinite(opensAt(v)) || !Number.isFinite(closesAt(v))) out.push(`${name}: opens and closes are days written YYYY-MM-DD.`);
    else if (closesAt(v) <= opensAt(v)) out.push(`${name}: it closes before it opens.`);
  }
  const timed = list.filter((v) => Number.isFinite(opensAt(v)) && Number.isFinite(closesAt(v))).sort((a, b) => opensAt(a) - opensAt(b));
  for (let i = 1; i < timed.length; i++) {
    if (opensAt(timed[i]) < closesAt(timed[i - 1])) out.push(`${timed[i].id}: it opens before ${timed[i - 1].id} has closed.`);
  }
  return out;
}

/* The vote to show at `now` (ms): the last to have opened, and whether
   it is still open; null before the first opens. */
export function currentVote(list, now) {
  let best = null;
  for (const v of list || []) {
    const o = opensAt(v);
    if (!Number.isFinite(o) || o > now) continue;
    if (!best || o > opensAt(best)) best = v;
  }
  return best ? { vote: best, open: now < closesAt(best) } : null;
}

export const isAnswer = (vote, id) => typeof id === "string" && !!vote && Array.isArray(vote.answers) && vote.answers.some((a) => a.id === id);

/* What anyone may read of a vote: the question, the answers and the
   days. */
export const publicVote = (v) => ({
  id: v.id,
  question: v.question,
  answers: v.answers.map((a) => ({ id: a.id, label: a.label })),
  opens: v.opens,
  closes: v.closes,
});

/* The result from the counts ({ answerId: n }): the number of votes and
   each answer's share in whole percents that add up to 100 (the largest
   remainders round up, the earlier answer first on a tie). Null with no
   vote. A count under an id that is not an answer is not counted. */
export function resultOf(vote, counts) {
  const ns = vote.answers.map((a) => {
    const n = counts && Number.isInteger(counts[a.id]) && counts[a.id] > 0 ? counts[a.id] : 0;
    return n;
  });
  const total = ns.reduce((s, n) => s + n, 0);
  if (total < RESULT_FLOOR) return null;
  const exact = ns.map((n) => (n * 100) / total);
  const pct = exact.map(Math.floor);
  let left = 100 - pct.reduce((s, n) => s + n, 0);
  const order = exact.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of order) {
    if (left <= 0) break;
    pct[i]++;
    left--;
  }
  return { total, answers: vote.answers.map((a, i) => ({ id: a.id, pct: pct[i] })) };
}

/* A result from the service, checked against the vote: every answer
   once, in its order, whole percents adding up to 100, and a vote or
   more. Anything else is null. */
export function cleanResult(vote, r) {
  if (!vote || !r || typeof r !== "object" || !Number.isInteger(r.total) || r.total < RESULT_FLOOR || !Array.isArray(r.answers)) return null;
  if (r.answers.length !== vote.answers.length) return null;
  const out = [];
  for (let i = 0; i < vote.answers.length; i++) {
    const a = r.answers[i];
    if (!a || a.id !== vote.answers[i].id || !Number.isInteger(a.pct) || a.pct < 0 || a.pct > 100) return null;
    out.push({ id: a.id, pct: a.pct });
  }
  if (out.reduce((s, a) => s + a.pct, 0) !== 100) return null;
  return { total: r.total, answers: out };
}

/* A vote from the service, checked: the shape publicVote gives. */
export function cleanVote(v) {
  if (!v || typeof v !== "object") return null;
  const one = { id: v.id, question: v.question, answers: Array.isArray(v.answers) ? v.answers.map((a) => ({ id: a && a.id, label: a && a.label })) : [], opens: v.opens, closes: v.closes };
  return problems([one]).length ? null : one;
}
