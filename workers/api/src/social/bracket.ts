import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso, randomToken } from "../crypto.js";
import { limitUser, readJsonObject, round2 } from "./common.js";
import { blockedEitherWay, putNotice, spendSend } from "./inbox.js";
import { DUEL_BOARD, replayedAverage } from "./duels.js";
import { MAX_LOG_CHARS, checkedRun } from "./replay.js";
import { recordRatedRace } from "../lb/rating.js";
import {
  blockedAmong, groupGone, groupRow, handlesOf, joinedIds, memberGroup, notMaker, ownNotice, playerOf, rand, randomSeed, touchNotice,
  type GroupRow,
} from "./group-games.js";
import {
  MIN_PLAYERS, ROUND_DAYS, firstRound, nextRound, roundsFor, settleMatch, shuffled,
} from "../../../../src/assets/js/social/bracket.js";
import { MIN_REPLAYED, shareOf } from "../../../../src/assets/js/social/handicap.js";
import type { Env } from "../env.js";

/* A bracket (release 68; plans/social.md, section 6, 68, and
   plans/boards.md, "Release 68, brackets and relays").

   Inside a group, its maker starts an elimination bracket of duels
   (POST /groups/:id/bracket); every joined member is seeded in, at
   random (68.1 A), and gets one notice in the inbox (kind bracket), which
   comes back unread when a round opens a duel for them. A duel of the
   bracket is a duel's text (a seed for engine/ranked.js on DUEL_BOARD)
   that the two type once each, replayed as a duel is (social/replay.ts),
   so only the replay's numbers are kept. Its matches live in their own
   table, not the inbox's duels: the two need not be friends, nor have
   Duels turned on, since the people in a group already see each other.

   The rules that settle a match are social/bracket.js's, shared with the
   site. A round lasts ROUND_DAYS (68.2 A); the next opens as soon as
   every match of this one is decided. Nothing moves on but a finished
   duel, a bye, someone who left, or the round's time running out (the
   one who typed goes through; if neither did, one picked at random).
   Settling happens when anyone looks or types (settle, below), so the
   bracket is right whenever it is read; a decision is written once,
   and a second request that races it loses to the first.

   The handicap of release 58 is off unless the maker turns it on when
   starting (68.4 A). Then each player's average is recorded when they
   type: the server's replayed runs when it holds MIN_REPLAYED, else the
   figure the browser sends, marked as not replayed.

   Members only: every route needs a session and a place in the group.
   Anyone can leave at any time (POST /brackets/:id/leave); their
   opponent goes through. Leaving the group does the same, and their
   speeds go (social/group-games.ts). A bracket and its rows go 30 days
   after it began (src/sweep.ts), and when the group is closed. */

/* A duel's board, read when a match is made: social/duels.ts imports
   social/shared-boss.ts (release 69), which imports social/groups.ts,
   which imports this file, so DUEL_BOARD is not yet set while this
   module loads. */
const bracketBoard = () => DUEL_BOARD;
const MAX_WPM = 400;

export interface BracketRow {
  id: string; group_id: string; starter_id: string; handicap: number; rounds: number; round: number;
  round_ends_at: string; winner_id: string | null; created_at: string; ended_at: string | null;
}
interface MatchRow {
  id: string; bracket_id: string; round: number; slot: number; a_id: string | null; b_id: string | null;
  board: string; seed: number;
  a_wpm: number | null; a_acc: number | null; a_at: string | null; a_avg: number | null; a_avg_replayed: number | null;
  b_wpm: number | null; b_acc: number | null; b_at: string | null; b_avg: number | null; b_avg_replayed: number | null;
  winner: string | null; how: string | null; decided_at: string | null;
}

const gone = () => new HttpError(404, "not_found", "That bracket is gone.");
const later = (a: string | null, b: string | null) => (!a ? b : !b ? a : a > b ? a : b);
const isoAt = (ms: number) => new Date(ms).toISOString();

async function bracketOf(env: Env, id: string) {
  return env.DB.prepare(`SELECT * FROM brackets WHERE id = ?`).bind(id).first<BracketRow>();
}
async function latestOf(env: Env, groupId: string) {
  return env.DB.prepare(`SELECT * FROM brackets WHERE group_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1`).bind(groupId).first<BracketRow>();
}
async function matchesOf(env: Env, bracketId: string, round?: number): Promise<MatchRow[]> {
  const { results } = round == null
    ? await env.DB.prepare(`SELECT * FROM bracket_matches WHERE bracket_id = ? ORDER BY round, slot`).bind(bracketId).all<MatchRow>()
    : await env.DB.prepare(`SELECT * FROM bracket_matches WHERE bracket_id = ? AND round = ? ORDER BY slot`).bind(bracketId, round).all<MatchRow>();
  return results ?? [];
}
async function leftOf(env: Env, bracketId: string): Promise<Set<string>> {
  const { results } = await env.DB.prepare(`SELECT user_id FROM bracket_players WHERE bracket_id = ? AND left_at IS NOT NULL`)
    .bind(bracketId).all<{ user_id: string }>();
  return new Set((results ?? []).map((r) => r.user_id));
}

const matchStatement = (env: Env, bracketId: string, round: number, slot: number, a: string | null, b: string | null) =>
  env.DB.prepare(
    `INSERT OR IGNORE INTO bracket_matches (id, bracket_id, round, slot, a_id, b_id, board, seed) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(randomToken(12), bracketId, round, slot, a, b, bracketBoard(), randomSeed());

/* Settle the bracket as the rules stand at `nowMs`: decide every match
   that can be decided, and open the next round once every match of this
   one is, until a match waits or the final is decided. Returns the
   bracket as it is after. */
export async function settle(env: Env, start: BracketRow, nowMs = Date.now()): Promise<BracketRow> {
  let b = start;
  for (let step = 0; step <= b.rounds + 1 && !b.ended_at; step++) {
    const now = isoAt(nowMs);
    const [joined, left, matches] = await Promise.all([joinedIds(env, b.group_id), leftOf(env, b.id), matchesOf(env, b.id, b.round)]);
    const there = (id: string | null) => !!id && joined.has(id) && !left.has(id);
    const timeUp = b.round_ends_at <= now;
    const decidedAt = timeUp ? b.round_ends_at : now;
    let waiting = false;
    for (const m of matches) {
      if (m.winner) continue;
      const side = (id: string | null, wpm: number | null, acc: number | null, at: string | null, avg: number | null) => (id ? {
        there: there(id), typed: !!at, wpm, acc, share: b.handicap && avg != null ? shareOf(wpm, avg) : null,
      } : null);
      const s = settleMatch({
        a: side(m.a_id, m.a_wpm, m.a_acc, m.a_at, m.a_avg),
        b: side(m.b_id, m.b_wpm, m.b_acc, m.b_at, m.b_avg),
        handicap: !!b.handicap, timeUp,
      }, rand);
      if (!s) { waiting = true; continue; }
      const at = s.how === "played" ? later(m.a_at, m.b_at)! : decidedAt;
      await env.DB.prepare(`UPDATE bracket_matches SET winner = ?, how = ?, decided_at = ? WHERE id = ? AND winner IS NULL`)
        .bind(s.winner, s.how, at < b.round_ends_at ? at : b.round_ends_at, m.id).run();
    }
    if (waiting) break;
    /* Every match of the round is decided: read them back, since another
       request may have decided one first, and move on. */
    const done = await matchesOf(env, b.id, b.round);
    if (!done.length || done.some((m) => !m.winner)) break;
    const winners = done.map((m) => (m.winner === "a" ? m.a_id : m.winner === "b" ? m.b_id : null));
    const closedAt = done.reduce<string>((t, m) => later(t, m.decided_at)!, b.created_at);
    if (b.round >= b.rounds) {
      await env.DB.prepare(`UPDATE brackets SET ended_at = ?, winner_id = ? WHERE id = ? AND ended_at IS NULL`)
        .bind(closedAt, winners[0] ?? null, b.id).run();
    } else {
      const next = b.round + 1;
      const pairs = nextRound(winners, done.map((m) => m.how === "bye"));
      await env.DB.batch([
        ...pairs.map(([x, y], slot) => matchStatement(env, b.id, next, slot, x, y)),
        env.DB.prepare(`UPDATE brackets SET round = ?, round_ends_at = ? WHERE id = ? AND round = ?`)
          .bind(next, isoAt(Date.parse(closedAt) + ROUND_DAYS * DAY_MS), b.id, b.round),
      ]);
      /* A duel opens for everyone in the new round who has someone to
         type it against: their notice comes back. */
      const turn = pairs.filter(([x, y]) => there(x) && there(y)).flat() as string[];
      await touchNotice(env, "bracket", b.id, turn);
    }
    b = (await bracketOf(env, b.id))!;
  }
  return b;
}

/* The bracket as `viewer` may see it: every round opened so far, each
   match's two players (social/group-games.ts playerOf), whether each has
   typed, and who went through and how. No speed: those are the two
   players' own, on the duel's page. */
async function view(env: Env, b: BracketRow, g: GroupRow, viewer: string) {
  const [joined, left, matches] = await Promise.all([joinedIds(env, b.group_id), leftOf(env, b.id), matchesOf(env, b.id)]);
  const ids = [...new Set(matches.flatMap((m) => [m.a_id, m.b_id]).concat(b.winner_id).filter(Boolean) as string[])];
  const [blocked, handles, seeded] = await Promise.all([
    blockedAmong(env, viewer, ids), handlesOf(env, ids),
    env.DB.prepare(`SELECT 1 FROM bracket_players WHERE bracket_id = ? AND user_id = ?`).bind(b.id, viewer).first(),
  ]);
  const who = (id: string | null) => playerOf(id, viewer, joined, blocked, handles);
  const rounds: { round: number; matches: unknown[] }[] = [];
  for (const m of matches) {
    let r = rounds.find((x) => x.round === m.round);
    if (!r) rounds.push(r = { round: m.round, matches: [] });
    const mine = m.a_id === viewer ? "a" : m.b_id === viewer ? "b" : null;
    r.matches.push({
      id: m.id, a: who(m.a_id), b: who(m.b_id),
      typed: { a: !!m.a_at, b: !!m.b_at },
      winner: m.winner, how: m.how,
      open: !!mine && !m.winner && !b.ended_at && m.round === b.round && !(mine === "a" ? m.a_at : m.b_at) && !left.has(viewer),
    });
  }
  return {
    id: b.id,
    group: { id: g.id, name: g.name, mine: g.owner_id === viewer },
    handicap: !!b.handicap,
    round: b.round, rounds: b.rounds, endsAt: b.round_ends_at,
    startedAt: b.created_at, ended: !!b.ended_at, endedAt: b.ended_at,
    winner: b.ended_at ? who(b.winner_id) : null,
    playing: !!seeded && !left.has(viewer),
    left: left.has(viewer),
    list: rounds,
  };
}

/* What a group's row on Groups says of its bracket: "none", "turn" (a
   duel of yours is open), "open" or "ended". */
export async function bracketStatus(env: Env, groupId: string, viewer: string): Promise<string> {
  const latest = await latestOf(env, groupId);
  if (!latest) return "none";
  const b = await settle(env, latest);
  if (b.ended_at) return "ended";
  const yours = await env.DB.prepare(
    `SELECT 1 FROM bracket_matches m JOIN bracket_players p ON p.bracket_id = m.bracket_id AND p.user_id = ?1 AND p.left_at IS NULL
      WHERE m.bracket_id = ?2 AND m.round = ?3 AND m.winner IS NULL
        AND ((m.a_id = ?1 AND m.a_at IS NULL) OR (m.b_id = ?1 AND m.b_at IS NULL))`,
  ).bind(viewer, b.id, b.round).first();
  return yours ? "turn" : "open";
}

/* POST /groups/:id/bracket { handicap? } -> { group, bracket }: the maker
   starts one. */
export async function start(request: Request, env: Env, ctx: ExecutionContext, groupId: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  if (body.handicap !== undefined && typeof body.handicap !== "boolean") throw new HttpError(400, "bad_handicap", "The handicap is on or off.");
  const g = await groupRow(env, groupId);
  if (!g) throw groupGone();
  if (g.owner_id !== user.id) throw notMaker();
  const members = [...(await joinedIds(env, groupId))];
  if (members.length < MIN_PLAYERS) throw new HttpError(409, "alone", "A bracket needs two people. Invite a friend first.");
  const latest = await latestOf(env, groupId);
  if (latest && !(await settle(env, latest)).ended_at) throw new HttpError(409, "open", "This camp already has a bracket under way.");
  await spendSend(env, user.id);
  const id = randomToken(12);
  const nowMs = Date.now();
  const now = isoAt(nowMs);
  const rounds = roundsFor(members.length);
  const pairs = firstRound(shuffled(members, rand));
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO brackets (id, group_id, starter_id, handicap, rounds, round, round_ends_at, created_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
    ).bind(id, groupId, user.id, body.handicap === true ? 1 : 0, rounds, isoAt(nowMs + ROUND_DAYS * DAY_MS), now),
    ...members.map((m) => env.DB.prepare(`INSERT INTO bracket_players (bracket_id, user_id) VALUES (?, ?)`).bind(id, m)),
    ...pairs.map(([a, b], slot) => matchStatement(env, id, 1, slot, a, b)),
  ]);
  for (const m of members) {
    if (m === user.id || (await blockedEitherWay(env, user.id, m))) continue;
    await putNotice(env, m, user.id, "bracket", { name: g.name }, id);
  }
  await ownNotice(env, user.id, "bracket", g.name, id);
  const b = await settle(env, (await bracketOf(env, id))!, nowMs);
  return json({ group: { id: g.id, name: g.name, mine: true }, bracket: await view(env, b, g, user.id) }, request, env);
}

/* GET /groups/:id/bracket -> { group, bracket }: its bracket under way,
   or else its latest, or null; for a member of the group. */
export async function get(request: Request, env: Env, ctx: ExecutionContext, groupId: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await memberGroup(env, groupId, user.id);
  const latest = await latestOf(env, groupId);
  const b = latest ? await settle(env, latest) : null;
  return json({ group: { id: g.id, name: g.name, mine: g.owner_id === user.id }, bracket: b ? await view(env, b, g, user.id) : null }, request, env);
}

/* POST /brackets/:id/leave -> { group, bracket }: you leave it; your
   opponent goes through. */
export async function leave(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const b0 = await bracketOf(env, id);
  if (!b0) throw gone();
  const g = await memberGroup(env, b0.group_id, user.id).catch(() => { throw gone(); });
  await env.DB.prepare(`UPDATE bracket_players SET left_at = COALESCE(left_at, ?) WHERE bracket_id = ? AND user_id = ?`)
    .bind(nowIso(), id, user.id).run();
  await env.DB.prepare(`UPDATE notices SET seen = 1 WHERE kind = 'bracket' AND ref = ? AND user_id = ?`).bind(id, user.id).run();
  const b = await settle(env, b0);
  return json({ group: { id: g.id, name: g.name, mine: g.owner_id === user.id }, bracket: await view(env, b, g, user.id) }, request, env);
}

/* ---- one duel of the bracket, for the practice page ---- */

/* A match of yours, in a bracket of a group you are in. */
async function yourMatch(env: Env, id: string, userId: string) {
  const m0 = await env.DB.prepare(`SELECT * FROM bracket_matches WHERE id = ?`).bind(id).first<MatchRow>();
  if (!m0 || (m0.a_id !== userId && m0.b_id !== userId)) throw gone();
  const b0 = await bracketOf(env, m0.bracket_id);
  if (!b0) throw gone();
  const g = await memberGroup(env, b0.group_id, userId).catch(() => { throw gone(); });
  const b = await settle(env, b0);
  const m = (await env.DB.prepare(`SELECT * FROM bracket_matches WHERE id = ?`).bind(id).first<MatchRow>())!;
  return { m, b, g };
}

/* The duel as one of its two sees it: the text (board, seed), whether
   you may type it, the other's name, your numbers once typed, theirs
   once the duel is decided by both typing it, and the result. */
async function matchView(env: Env, m: MatchRow, b: BracketRow, g: GroupRow, viewer: string) {
  const a = m.a_id === viewer;
  const other = a ? m.b_id : m.a_id;
  const [joined, left, blocked, handles] = await Promise.all([
    joinedIds(env, b.group_id), leftOf(env, b.id), blockedAmong(env, viewer, other ? [other] : []), handlesOf(env, other ? [other] : []),
  ]);
  const them = playerOf(other, viewer, joined, blocked, handles);
  const mineAt = a ? m.a_at : m.b_at;
  const played = m.how === "played";
  const avg = (v: number | null, r: number | null) => (v == null ? null : { avg: v, replayed: r === 1 });
  const myAvg = a ? avg(m.a_avg, m.a_avg_replayed) : avg(m.b_avg, m.b_avg_replayed);
  const theirAvg = a ? avg(m.b_avg, m.b_avg_replayed) : avg(m.a_avg, m.a_avg_replayed);
  const myWpm = a ? m.a_wpm : m.b_wpm, theirWpm = a ? m.b_wpm : m.a_wpm;
  return {
    id: m.id, board: m.board, seed: m.seed,
    bracket: b.id, group: { id: g.id, name: g.name },
    round: m.round, rounds: b.rounds, endsAt: b.round_ends_at,
    open: !m.winner && !b.ended_at && m.round === b.round && !mineAt && !left.has(viewer),
    with: them ? (them.hidden ? null : them.handle) : null,
    bye: !other,
    mine: mineAt ? { wpm: myWpm, acc: a ? m.a_acc : m.b_acc } : null,
    theirs: played && theirWpm != null ? { wpm: theirWpm, acc: a ? m.b_acc : m.a_acc } : null,
    result: !m.winner ? null : m.winner === "none" ? "none" : (m.winner === "a") === a ? "you" : "them",
    how: m.how,
    handicap: b.handicap ? {
      mine: myAvg,
      theirs: played ? theirAvg : null,
      shares: played && myAvg && theirAvg && myWpm != null && theirWpm != null
        ? { mine: shareOf(myWpm, myAvg.avg), theirs: shareOf(theirWpm, theirAvg.avg) } : null,
    } : null,
  };
}

/* GET /bracket-matches/:id -> the duel, for one of its two. */
export async function getMatch(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const { m, b, g } = await yourMatch(env, id, user.id);
  return json(await matchView(env, m, b, g, user.id), request, env);
}

/* The average recorded for a handicap bracket's player: the server's
   replayed runs when there are MIN_REPLAYED of them, else the browser's
   own figure, or null with neither. */
async function averageFor(env: Env, userId: string, given: unknown): Promise<{ avg: number; replayed: boolean } | null> {
  const r = await replayedAverage(env, userId);
  if (r.avg != null && r.runs >= MIN_REPLAYED) return { avg: r.avg, replayed: true };
  if (typeof given === "number" && Number.isFinite(given) && given > 0 && given <= MAX_WPM) return { avg: round2(given), replayed: false };
  return null;
}

/* POST /bracket-matches/:id/run { log, avg? } -> the duel, with your
   numbers. Once only, while the round is open; `avg` is the browser's
   own average, for a handicap bracket. */
export async function runMatch(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 256, "That run is too long.");
  const { m, b, g } = await yourMatch(env, id, user.id);
  const a = m.a_id === user.id;
  if (a ? m.a_at : m.b_at) throw new HttpError(409, "typed", "You have already typed this duel.");
  if (m.winner || b.ended_at || m.round !== b.round) throw new HttpError(410, "ended", "This duel is over.");
  if ((await leftOf(env, b.id)).has(user.id)) throw new HttpError(410, "ended", "You have left this bracket.");
  let avg: { avg: number; replayed: boolean } | null = null;
  if (b.handicap) {
    avg = await averageFor(env, user.id, body.avg);
    if (!avg) throw new HttpError(409, "no_average", "A handicap bracket needs your average. Type a few tests first.");
  }
  const { wpm, acc, correctChars } = checkedRun(m.board, m.seed, body.log, gone, undefined, env);
  const col = a ? "a" : "b";
  const done = await env.DB.prepare(
    `UPDATE bracket_matches SET ${col}_wpm = ?, ${col}_acc = ?, ${col}_at = ?, ${col}_avg = ?, ${col}_avg_replayed = ?
      WHERE id = ? AND ${col}_at IS NULL AND winner IS NULL`,
  ).bind(wpm, acc, nowIso(), avg ? avg.avg : null, avg ? +avg.replayed : null, id).run();
  if (!done.meta.changes) throw new HttpError(409, "typed", "You have already typed this duel.");
  /* A rated run (P5; lb/rating.ts), on a text a board rates. */
  await recordRatedRace(env, user.id, { board: m.board, seed: m.seed, wpm, acc, chars: correctChars, id: `bracket:${id}` });
  await env.DB.prepare(`UPDATE notices SET seen = 1 WHERE kind = 'bracket' AND ref = ? AND user_id = ?`).bind(b.id, user.id).run();
  const after = await settle(env, b);
  const m2 = (await env.DB.prepare(`SELECT * FROM bracket_matches WHERE id = ?`).bind(id).first<MatchRow>())!;
  return json(await matchView(env, m2, after, g, user.id), request, env);
}

/* The bracket a bracket notice points to, for the inbox: its group, and
   the duel of yours that is open now, or null once the bracket is gone
   or you have left its group. */
export async function bracketNotice(env: Env, id: string, viewer: string) {
  const b0 = await bracketOf(env, id);
  if (!b0 || !(await joinedIds(env, b0.group_id)).has(viewer)) return null;
  const b = await settle(env, b0);
  const open = b.ended_at ? null : await env.DB.prepare(
    `SELECT m.id FROM bracket_matches m JOIN bracket_players p ON p.bracket_id = m.bracket_id AND p.user_id = ?1 AND p.left_at IS NULL
      WHERE m.bracket_id = ?2 AND m.round = ?3 AND m.winner IS NULL
        AND ((m.a_id = ?1 AND m.a_at IS NULL) OR (m.b_id = ?1 AND m.b_at IS NULL))`,
  ).bind(viewer, b.id, b.round).first<{ id: string }>();
  return { group: b.group_id, match: open ? open.id : null, endsAt: b.round_ends_at, ended: !!b.ended_at, won: !!b.ended_at && b.winner_id === viewer };
}
