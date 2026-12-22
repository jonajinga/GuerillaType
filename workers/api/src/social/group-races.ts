import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso, randomToken } from "../crypto.js";
import { limitUser, readJsonObject } from "./common.js";
import { blockedEitherWay, putNotice, spendSend } from "./inbox.js";
import { picturesFor } from "./pictures.js";
import { DUEL_BOARD } from "./duels.js";
import { MAX_LOG_CHARS, checkedRun } from "./replay.js";
import { recordRatedRace } from "../lb/rating.js";
import { recordTeamRun } from "./teams.js";
import { recordTime } from "../lb/time-skill.js";
import { activeMsOfLog } from "../../../../src/assets/js/engine/active-time.js";
import { claimLog, fingerprint } from "../lb/fairness.js";
import { groupOf, notFound, notOwner } from "./groups.js";
import { recordBossDamage } from "./shared-boss.js";
import type { Env } from "../env.js";

/* A group race (release 41e; plans/boards.md, "Release 41e, a group
   race").

   The person who made a group starts a race, from the Group race page
   or from Start a race on the group on Groups. The Worker picks the
   text as it does a duel's: a seed for engine/ranked.js on DUEL_BOARD,
   25 common words (the owner, 15 November 2026). Each member of the
   group types it once within RACE_HOURS; a run is sent as its
   keystroke log and replayed (social/replay.ts), so only the replay's
   numbers are kept. A member who joins while a race is open may type
   it too.

   Every other member gets one notice in the inbox (kind group_race),
   which shows the race's state as it changes: open, typed, ended. There
   is no second notice when the race ends (the owner, 15 November 2026).

   Who sees what: only the group's members, and among them nobody
   either has blocked. A member sees the others' speeds once they have
   typed it themselves, and everyone's once the race has ended (the
   owner, 15 November 2026); before that, only who has typed it. The
   result is speed only.

   One race open at a time in a group, and a race needs two members.
   Starting one costs one of the day's 20 sends (inbox.ts, spendSend).
   A race and its runs go 30 days after it began (src/sweep.ts), when
   the group is closed, and a member's runs when they leave it. */

export const RACE_HOURS = 24;

interface RaceRow {
  id: string; group_id: string; starter_id: string; board: string; seed: number;
  created_at: string; ends_at: string; name: string;
}

const gone = () => new HttpError(404, "not_found", "That race is gone.");

async function joined(env: Env, groupId: string, userId: string): Promise<boolean> {
  const r = await env.DB.prepare(`SELECT 1 FROM group_members WHERE group_id = ? AND user_id = ? AND joined = 1`)
    .bind(groupId, userId).first();
  return !!r;
}

async function raceOf(env: Env, id: string): Promise<RaceRow | null> {
  return env.DB.prepare(
    `SELECT r.*, g.name FROM group_races r JOIN friend_groups g ON g.id = r.group_id WHERE r.id = ?`,
  ).bind(id).first<RaceRow>();
}

/* A race as `viewer` may see it.

   members: the group's members now, fastest first, with nobody either
   has blocked: { handle, pic, wpm, typed, me }. `wpm` is your own once
   you have typed it, and another's once you have typed it too or the
   race has ended; otherwise null. Those whose speed is hidden follow by
   handle, so the order says nothing either. `place` and `of` are yours
   among those who have typed it, once you have. `open` is whether you
   may still type it. */
export async function raceView(env: Env, r: RaceRow, viewer: string) {
  const now = nowIso();
  const ended = r.ends_at <= now;
  const { results } = await env.DB.prepare(
    `SELECT u.id, u.handle, rr.wpm, rr.at
       FROM group_members m
       JOIN users u ON u.id = m.user_id
       LEFT JOIN group_race_runs rr ON rr.race_id = ? AND rr.user_id = m.user_id
      WHERE m.group_id = ? AND m.joined = 1
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ? AND b.blocked_id = m.user_id)
                                                  OR (b.user_id = m.user_id AND b.blocked_id = ?))`,
  ).bind(r.id, r.group_id, viewer, viewer).all<{ id: string; handle: string; wpm: number | null; at: string | null }>();
  const rows = results ?? [];
  const mine = rows.find((p) => p.id === viewer);
  const typed = !!(mine && mine.at);
  const shown = typed || ended;
  const pics = await picturesFor(env, viewer, rows.map((p) => p.handle));
  const members = rows.map((p) => ({
    handle: p.handle,
    pic: pics.get(p.handle) ?? null,
    wpm: p.at && (shown || p.id === viewer) ? p.wpm : null,
    typed: !!p.at,
    me: p.id === viewer,
  }));
  const rank = (m: typeof members[number]) => (m.wpm != null ? 0 : m.typed ? 1 : 2);
  members.sort((a, b) => rank(a) - rank(b) || (a.wpm != null && b.wpm != null ? b.wpm - a.wpm : 0) || (a.handle < b.handle ? -1 : a.handle > b.handle ? 1 : 0));
  const done = members.filter((m) => m.typed);
  const place = typed ? members.filter((m) => m.wpm != null && mine!.wpm != null && m.wpm > mine!.wpm).length + 1 : null;
  return {
    id: r.id,
    group: { id: r.group_id, name: r.name },
    board: r.board, seed: r.seed,
    startedAt: r.created_at, endsAt: r.ends_at,
    open: !ended && !typed,
    ended, typed,
    mine: typed ? { wpm: mine!.wpm } : null,
    place, of: done.length,
    members,
  };
}

/* POST /groups/:id/race -> the race, as raceView has it: the maker
   starts one. */
export async function start(request: Request, env: Env, ctx: ExecutionContext, groupId: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await groupOf(env, groupId);
  if (!g) throw notFound();
  if (g.owner_id !== user.id) throw notOwner();
  const { results } = await env.DB.prepare(`SELECT user_id FROM group_members WHERE group_id = ? AND joined = 1`)
    .bind(groupId).all<{ user_id: string }>();
  const members = (results ?? []).map((m) => m.user_id);
  if (members.length < 2) throw new HttpError(409, "alone", "A race needs two people. Invite a friend first.");
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();
  const open = await env.DB.prepare(`SELECT 1 FROM group_races WHERE group_id = ? AND ends_at > ?`).bind(groupId, now).first();
  if (open) throw new HttpError(409, "open", "This camp already has a race open.");
  await spendSend(env, user.id);
  const id = randomToken(12);
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
  const endsAt = new Date(nowMs + RACE_HOURS * 3600_000).toISOString();
  await env.DB.prepare(
    `INSERT INTO group_races (id, group_id, starter_id, board, seed, created_at, ends_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).bind(id, groupId, user.id, DUEL_BOARD, seed, now, endsAt).run();
  for (const m of members) {
    if (m === user.id || (await blockedEitherWay(env, user.id, m))) continue;
    await putNotice(env, m, user.id, "group_race", { name: g.name }, id);
  }
  const r = (await raceOf(env, id))!;
  return json(await raceView(env, r, user.id), request, env);
}

/* GET /groups/races -> { races: [{ group: { id, name, mine, size }, race }] }

   One entry for each group you are in, in the order you joined them:
   `mine` when you made it, `size` its members, and `race`, its open
   race or else its latest, as raceView has it, or null. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const { results } = await env.DB.prepare(
    `SELECT g.id, g.name, g.owner_id,
            (SELECT COUNT(*) FROM group_members x WHERE x.group_id = g.id AND x.joined = 1) AS size
       FROM group_members m JOIN friend_groups g ON g.id = m.group_id
      WHERE m.user_id = ? AND m.joined = 1
      ORDER BY g.created_at`,
  ).bind(user.id).all<{ id: string; name: string; owner_id: string; size: number }>();
  const races = [];
  for (const g of results ?? []) {
    const r = await env.DB.prepare(
      `SELECT r.*, ? AS name FROM group_races r WHERE r.group_id = ? ORDER BY r.created_at DESC LIMIT 1`,
    ).bind(g.name, g.id).first<RaceRow>();
    races.push({
      group: { id: g.id, name: g.name, mine: g.owner_id === user.id, size: g.size },
      race: r ? await raceView(env, r, user.id) : null,
    });
  }
  return json({ races }, request, env);
}

/* A race you may see: you are in its group now. */
async function yours(env: Env, id: string, userId: string): Promise<RaceRow> {
  const r = await raceOf(env, id);
  if (!r || !(await joined(env, r.group_id, userId))) throw gone();
  return r;
}

/* GET /group-races/:id -> the race, for a member of its group. */
export async function get(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json(await raceView(env, await yours(env, id, user.id), user.id), request, env);
}

/* POST /group-races/:id/run { log } -> the race, with your speed. Once
   only, and only while it is open. Typing it answers your notice. */
export async function run(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 256, "That run is too long.");
  const r = await yours(env, id, user.id);
  const had = await env.DB.prepare(`SELECT 1 FROM group_race_runs WHERE race_id = ? AND user_id = ?`).bind(id, user.id).first();
  if (had) throw new HttpError(409, "typed", "You have already typed this race.");
  if (r.ends_at <= nowIso()) throw new HttpError(410, "ended", "This race has ended.");
  const { wpm, acc, ms, correctChars, entries } = checkedRun(r.board, r.seed, body.log, gone, undefined, env);
  const done = await env.DB.prepare(
    `INSERT INTO group_race_runs (race_id, user_id, wpm, acc, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`,
  ).bind(id, user.id, wpm, acc, nowIso()).run();
  if (!done.meta.changes) throw new HttpError(409, "typed", "You have already typed this race.");
  /* A run counts once (release 246, lb/fairness.ts): the race's text is
     the same for its whole group, so a member's log sent again by
     another, or one accepted before anywhere, adds nothing more. */
  if (await claimLog(env, await fingerprint(entries), "race", id, user.id)) {
    /* A team (release 65): the run's characters count toward the week. */
    await recordTeamRun(env, user.id, correctChars);
    /* Time typed (release 88, lb/time-skill.ts): the replay's own length. */
    await recordTime(env, user.id, { board: r.board, ms, acc, active: activeMsOfLog(entries) });
    /* A counted run: damage to the boss of each group this person is in
       (release 69, social/shared-boss.ts). */
    await recordBossDamage(env, user.id, correctChars);
    /* A rated run (P5; lb/rating.ts), on a text a board rates. */
    await recordRatedRace(env, user.id, { board: r.board, seed: r.seed, wpm, acc, chars: correctChars, id: `group:${id}` });
  }
  await env.DB.prepare(`UPDATE notices SET seen = 1 WHERE kind = 'group_race' AND ref = ? AND user_id = ?`).bind(id, user.id).run();
  return json(await raceView(env, r, user.id), request, env);
}

/* The race a group_race notice points to, for the inbox: its state for
   `viewer`, or null once it is gone or they have left its group. */
export async function noticeState(env: Env, id: string, viewer: string) {
  const r = await raceOf(env, id);
  if (!r) return null;
  const v = await raceView(env, r, viewer);
  return { open: v.open, ended: v.ended, typed: v.typed, endsAt: v.endsAt, place: v.place, of: v.of };
}
