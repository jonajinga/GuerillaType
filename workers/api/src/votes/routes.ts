import { HttpError, assertTrustedOrigin, json } from "../http.js";
import type { Env } from "../env.js";
import { requireUser } from "../auth/session.js";
import { cacheHeaders, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { oldEnough } from "../board/votes.js";
import { VOTES } from "../../../../src/assets/js/votes/list.js";
import { closesAt, currentVote, isAnswer, publicVote, resultOf } from "../../../../src/assets/js/votes/rules.js";

/* Votes with fixed answers (release 71; plans/social.md, section 6, and
   plans/boards.md, "Release 71").

   The owner writes each question and its answers in
   src/assets/js/votes/list.js; this counts them. One vote at a time, at
   the top of the board (71.1 A).

   The rules, each with a test in test/fixed-votes.test.ts:
   - fixed answers only: an answer that is not in the list is refused;
   - one vote per account, from an account at least a day old, as for
     ranked runs, and only while the vote is open;
   - what is kept is a mark that an account voted and, apart from it, a
     count for each answer, with nothing joining the two (71.2 A;
     migrations/0043_fixed_votes.sql), so no answer is ever tied to an
     account, and a vote cannot be changed or taken back;
   - a result shows after you vote, or to everyone once the vote has
     closed, however few voted (the owner, 22 November 2026, ended the
     floor of 10 votes); with no vote there is no result;
   - the marks of a vote go at the first sweep after it closes; the
     counts stay. */

type Vote = (typeof VOTES)[number];
let list: readonly Vote[] = VOTES;

/* For the tests only: the votes to count instead of the owner's list,
   or the owner's list again with none. */
export function useVotes(other?: readonly Vote[]): void {
  list = other ?? VOTES;
}

const now = () => currentVote(list, Date.now());

async function resultFor(env: Env, vote: Vote) {
  const r = await env.DB.prepare(`SELECT answer, n FROM vote_tallies WHERE vote_id = ?`).bind(vote.id).all<{ answer: string; n: number }>();
  const counts: Record<string, number> = {};
  for (const row of r.results ?? []) counts[row.answer] = row.n;
  return resultOf(vote, counts);
}

/* GET /votes -> { vote, open, result }: the vote to show now, or
   { vote: null }. Public, with no cookie and nothing about the visitor;
   the result only once the vote has closed. */
export async function get(request: Request, env: Env): Promise<Response> {
  await limitClient(env, request);
  const cur = now();
  if (!cur) return json({ vote: null, open: false, result: null }, request, env, { headers: cacheHeaders(false) });
  const result = cur.open ? null : await resultFor(env, cur.vote);
  return json({ vote: publicVote(cur.vote), open: cur.open, result }, request, env, { headers: cacheHeaders(false) });
}

async function mineOf(env: Env, userId: string) {
  const cur = now();
  if (!cur) return { vote: null, open: false, voted: false, canVote: false, result: null };
  const [mark, old] = await Promise.all([
    env.DB.prepare(`SELECT 1 FROM vote_marks WHERE vote_id = ? AND user_id = ?`).bind(cur.vote.id, userId).first(),
    oldEnough(env, userId),
  ]);
  const voted = !!mark;
  const result = voted || !cur.open ? await resultFor(env, cur.vote) : null;
  return { vote: cur.vote.id, open: cur.open, voted, canVote: old, result };
}

/* GET /votes/me -> { vote, open, voted, canVote, result }: whether this
   account has voted on the vote shown now, and the result once it has.
   Never which answer: nothing kept says. */
export async function mine(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json(await mineOf(env, user.id), request, env, { headers: cacheHeaders(true) });
}

/* POST /votes/:id { answer } -> mine. The mark and the count are written
   together, and the count only when the mark is new (changes() is the
   rows the mark's INSERT OR IGNORE wrote, in the same batch), so a
   second press counts nothing. */
export async function cast(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  const cur = now();
  if (!cur || cur.vote.id !== id) throw new HttpError(404, "no_vote", "That vote is not open. Open the board for the vote now.");
  if (!cur.open) throw new HttpError(409, "vote_closed", "This vote has closed. Its result stays on the board until the next one.");
  if (!isAnswer(cur.vote, body.answer)) throw new HttpError(400, "bad_answer", "Choose one of the answers.");
  if (!(await oldEnough(env, user.id))) throw new HttpError(403, "account_too_new", "Voting opens 24 hours after an account is created.");
  const [mark] = await env.DB.batch([
    env.DB.prepare(`INSERT OR IGNORE INTO vote_marks (vote_id, user_id) VALUES (?, ?)`).bind(id, user.id),
    env.DB.prepare(
      `INSERT INTO vote_tallies (vote_id, answer, n) SELECT ?, ?, 1 WHERE changes() = 1
       ON CONFLICT (vote_id, answer) DO UPDATE SET n = n + 1`,
    ).bind(id, body.answer as string),
  ]);
  if (!mark!.meta.changes) throw new HttpError(409, "already_voted", "You have voted on this one, and a vote cannot be changed.");
  return json(await mineOf(env, user.id), request, env, { headers: cacheHeaders(true) });
}

/* The sweep: the marks of every vote but one still open. A mark is only
   there to stop a second vote, and once a vote closes everyone sees its
   result, so nothing needs it. */
export async function sweepVoteMarks(env: Env, at = Date.now()): Promise<number> {
  const cur = currentVote(list, at);
  const keep = cur && at < closesAt(cur.vote) ? cur.vote.id : "";
  const r = await env.DB.prepare(`DELETE FROM vote_marks WHERE vote_id != ?`).bind(keep).run();
  return r.meta.changes ?? 0;
}
