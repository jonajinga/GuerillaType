import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso, randomToken } from "../crypto.js";
import { limitUser, readJsonObject } from "./common.js";
import { blockedEitherWay, putNotice, spendSend } from "./inbox.js";
import { MAX_LOG_CHARS, checkedRun } from "./replay.js";
import {
  blockedAmong, groupGone, groupRow, handlesOf, joinedIds, memberGroup, notMaker, ownNotice, playerOf, rand, randomSeed, touchNotice,
  type GroupRow,
} from "./group-games.js";
import { shuffled } from "../../../../src/assets/js/social/bracket.js";
import { MIN_MEMBERS, RELAY_BOARD, TURN_HOURS, nextAfter, partsOf, totalMs } from "../../../../src/assets/js/social/relay.js";
import { rankedText } from "../../../../src/assets/js/engine/ranked.js";
import type { Env } from "../env.js";

/* A relay (release 68; plans/social.md, section 6, 68, and
   plans/boards.md, "Release 68, brackets and relays").

   Inside a group, its maker starts a relay (POST /groups/:id/relay). The
   Worker picks the text, a seed for engine/ranked.js on RELAY_BOARD (100
   common words), and splits it into one part for each joined member
   (social/relay.js partsOf, shared with the site), in an order it draws
   at random (68.3 A). Every other member gets one notice in the inbox
   (kind relay), which comes back unread when it is their turn.

   The parts go in order. Each is typed once, by the member who holds it,
   and sent as its keystroke log; the Worker replays it against that part
   of the text (social/replay.ts) and keeps only the time its replay
   gives. The relay's time is the sum of those times (the plan's gate),
   never a figure a browser sends.

   A member whose turn it is has TURN_HOURS. One who leaves the relay, or
   the group, or lets the time run out, is out of it, and the next member
   in the order takes the part (68.5 A), and with it any other part that
   was theirs. With nobody left to take it, the relay ends unfinished.
   As with a bracket, this is settled whenever anyone looks or types.

   Members only. A relay and its rows go 30 days after it began
   (src/sweep.ts), and when the group is closed; a part typed by someone
   who has left the group keeps its time, with no name to it
   (social/group-games.ts). */

const TURN_MS = TURN_HOURS * 3600_000;

export interface RelayRow {
  id: string; group_id: string; starter_id: string; board: string; seed: number; parts: number;
  turn_at: string; created_at: string; ended_at: string | null; finished: number;
}
interface PartRow { relay_id: string; idx: number; user_id: string | null; ms: number | null; at: string | null }
interface MemberRow { user_id: string; pos: number; out_at: string | null }

const gone = () => new HttpError(404, "not_found", "That relay is gone.");
const isoAt = (ms: number) => new Date(ms).toISOString();

async function relayOf(env: Env, id: string) {
  return env.DB.prepare(`SELECT * FROM relays WHERE id = ?`).bind(id).first<RelayRow>();
}
async function latestOf(env: Env, groupId: string) {
  return env.DB.prepare(`SELECT * FROM relays WHERE group_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1`).bind(groupId).first<RelayRow>();
}
async function partsRows(env: Env, id: string): Promise<PartRow[]> {
  const { results } = await env.DB.prepare(`SELECT * FROM relay_parts WHERE relay_id = ? ORDER BY idx`).bind(id).all<PartRow>();
  return results ?? [];
}
async function membersOf(env: Env, id: string): Promise<MemberRow[]> {
  const { results } = await env.DB.prepare(`SELECT user_id, pos, out_at FROM relay_members WHERE relay_id = ? ORDER BY pos`).bind(id).all<MemberRow>();
  return results ?? [];
}

/* The text of each part, as the Worker replays it. */
export const partTexts = (r: Pick<RelayRow, "board" | "seed" | "parts">) => partsOf(rankedText(r.board, r.seed), r.parts);

/* Settle the relay as the rules stand at `nowMs`: while the part open
   now is held by someone who is out, or whose time has run out, hand it
   on; end the relay once every part is typed, or nobody is left. */
export async function settle(env: Env, start: RelayRow, nowMs = Date.now()): Promise<RelayRow> {
  let r = start;
  for (let step = 0; step < r.parts * 2 + 2 && !r.ended_at; step++) {
    const [parts, members, joined] = await Promise.all([partsRows(env, r.id), membersOf(env, r.id), joinedIds(env, r.group_id)]);
    const cur = parts.find((p) => !p.at);
    if (!cur) {
      const last = parts.reduce<string>((t, p) => (p.at && p.at > t ? p.at : t), r.turn_at);
      await env.DB.prepare(`UPDATE relays SET ended_at = ?, finished = 1 WHERE id = ? AND ended_at IS NULL`).bind(last, r.id).run();
    } else {
      const row = members.find((m) => m.user_id === cur.user_id);
      const there = (m: MemberRow) => !m.out_at && joined.has(m.user_id);
      const deadline = Date.parse(r.turn_at) + TURN_MS;
      if (row && there(row) && nowMs < deadline) break;
      /* Handed on now: when the holder left, or when their time ran out,
         whichever came first. */
      const outMs = row && row.out_at && there(row) === false ? Date.parse(row.out_at) : nowMs;
      const handedAt = isoAt(Math.max(Date.parse(r.turn_at), Math.min(deadline, outMs)));
      const steps = [];
      if (row && there(row)) {
        steps.push(env.DB.prepare(`UPDATE relay_members SET out_at = ? WHERE relay_id = ? AND user_id = ? AND out_at IS NULL`).bind(handedAt, r.id, row.user_id));
      }
      const next = nextAfter(members.map((m) => ({ pos: m.pos, in: there(m) && m.user_id !== cur.user_id, id: m.user_id })), row ? row.pos : -1) as { id: string } | null;
      if (!next) {
        steps.push(env.DB.prepare(`UPDATE relays SET ended_at = ?, finished = 0 WHERE id = ? AND ended_at IS NULL`).bind(handedAt, r.id));
        await env.DB.batch(steps);
      } else {
        steps.push(
          cur.user_id
            ? env.DB.prepare(`UPDATE relay_parts SET user_id = ? WHERE relay_id = ? AND at IS NULL AND user_id = ?`).bind(next.id, r.id, cur.user_id)
            : env.DB.prepare(`UPDATE relay_parts SET user_id = ? WHERE relay_id = ? AND at IS NULL AND user_id IS NULL`).bind(next.id, r.id),
          env.DB.prepare(`UPDATE relays SET turn_at = ? WHERE id = ? AND turn_at = ?`).bind(handedAt, r.id, r.turn_at),
        );
        await env.DB.batch(steps);
        await touchNotice(env, "relay", r.id, [next.id]);
      }
    }
    r = (await relayOf(env, r.id))!;
  }
  return r;
}

/* The relay as `viewer` may see it: each part, who holds it (as
   social/group-games.ts playerOf names them), its time once typed, and
   which part is open now; the total of the parts typed; and whether it
   is your turn. */
async function view(env: Env, r: RelayRow, g: GroupRow, viewer: string) {
  const [parts, members, joined] = await Promise.all([partsRows(env, r.id), membersOf(env, r.id), joinedIds(env, r.group_id)]);
  const ids = parts.map((p) => p.user_id).filter(Boolean) as string[];
  const [blocked, handles] = await Promise.all([blockedAmong(env, viewer, ids), handlesOf(env, ids)]);
  const cur = r.ended_at ? null : parts.find((p) => !p.at) ?? null;
  const me = members.find((m) => m.user_id === viewer);
  const turn = !!cur && cur.user_id === viewer;
  return {
    id: r.id,
    group: { id: g.id, name: g.name, mine: g.owner_id === viewer },
    board: r.board, seed: r.seed, parts: r.parts,
    startedAt: r.created_at, ended: !!r.ended_at, finished: !!r.finished, endedAt: r.ended_at,
    turnEndsAt: cur ? isoAt(Date.parse(r.turn_at) + TURN_MS) : null,
    open: turn, part: turn ? cur!.idx : null,
    totalMs: totalMs(parts.filter((p) => p.at)),
    playing: !!me && !me.out_at,
    list: parts.map((p) => ({
      idx: p.idx, holder: playerOf(p.user_id, viewer, joined, blocked, handles),
      typed: !!p.at, ms: p.at ? p.ms : null, turn: !!cur && cur.idx === p.idx,
    })),
  };
}

/* What a group's row on Groups says of its relay: "none", "turn",
   "open" or "ended". */
export async function relayStatus(env: Env, groupId: string, viewer: string): Promise<string> {
  const latest = await latestOf(env, groupId);
  if (!latest) return "none";
  const r = await settle(env, latest);
  if (r.ended_at) return "ended";
  const cur = (await partsRows(env, r.id)).find((p) => !p.at);
  return cur && cur.user_id === viewer ? "turn" : "open";
}

/* POST /groups/:id/relay -> { group, relay }: the maker starts one. */
export async function start(request: Request, env: Env, ctx: ExecutionContext, groupId: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await groupRow(env, groupId);
  if (!g) throw groupGone();
  if (g.owner_id !== user.id) throw notMaker();
  const members = [...(await joinedIds(env, groupId))];
  if (members.length < MIN_MEMBERS) throw new HttpError(409, "alone", "A relay needs two people. Invite a friend first.");
  const latest = await latestOf(env, groupId);
  if (latest && !(await settle(env, latest)).ended_at) throw new HttpError(409, "open", "This camp already has a relay under way.");
  await spendSend(env, user.id);
  const id = randomToken(12);
  const now = nowIso();
  const order = shuffled(members, rand);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO relays (id, group_id, starter_id, board, seed, parts, turn_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(id, groupId, user.id, RELAY_BOARD, randomSeed(), order.length, now, now),
    ...order.map((m, pos) => env.DB.prepare(`INSERT INTO relay_members (relay_id, user_id, pos) VALUES (?, ?, ?)`).bind(id, m, pos)),
    ...order.map((m, idx) => env.DB.prepare(`INSERT INTO relay_parts (relay_id, idx, user_id) VALUES (?, ?, ?)`).bind(id, idx, m)),
  ]);
  for (const m of members) {
    if (m === user.id || (await blockedEitherWay(env, user.id, m))) continue;
    await putNotice(env, m, user.id, "relay", { name: g.name }, id);
  }
  await ownNotice(env, user.id, "relay", g.name, id);
  const r = (await relayOf(env, id))!;
  return json({ group: { id: g.id, name: g.name, mine: true }, relay: await view(env, r, g, user.id) }, request, env);
}

/* GET /groups/:id/relay -> { group, relay }: its relay under way, or
   else its latest, or null; for a member of the group. */
export async function get(request: Request, env: Env, ctx: ExecutionContext, groupId: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await memberGroup(env, groupId, user.id);
  const latest = await latestOf(env, groupId);
  const r = latest ? await settle(env, latest) : null;
  return json({ group: { id: g.id, name: g.name, mine: g.owner_id === user.id }, relay: r ? await view(env, r, g, user.id) : null }, request, env);
}

/* A relay of a group you are in, settled. */
async function yours(env: Env, id: string, userId: string) {
  const r0 = await relayOf(env, id);
  if (!r0) throw gone();
  const g = await memberGroup(env, r0.group_id, userId).catch(() => { throw gone(); });
  return { r: await settle(env, r0), g };
}

/* GET /relays/:id -> the relay, for the practice page: `open` and `part`
   say whether it is your turn and which part. */
export async function getRelay(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const { r, g } = await yours(env, id, user.id);
  return json(await view(env, r, g, user.id), request, env);
}

/* POST /relays/:id/run { log } -> the relay, with your part's time. Only
   the member whose turn it is, once; the next part opens at once. */
export async function run(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 256, "That run is too long.");
  const { r, g } = await yours(env, id, user.id);
  if (r.ended_at) throw new HttpError(410, "ended", "This relay has ended.");
  const cur = (await partsRows(env, r.id)).find((p) => !p.at);
  if (!cur || cur.user_id !== user.id) throw new HttpError(409, "not_turn", "It is not your turn.");
  const { ms } = checkedRun(r.board, r.seed, body.log, gone, partTexts(r)[cur.idx], env);
  const at = nowIso();
  const done = await env.DB.prepare(`UPDATE relay_parts SET ms = ?, at = ? WHERE relay_id = ? AND idx = ? AND user_id = ? AND at IS NULL`)
    .bind(ms, at, r.id, cur.idx, user.id).run();
  if (!done.meta.changes) throw new HttpError(409, "not_turn", "It is not your turn.");
  await env.DB.batch([
    env.DB.prepare(`UPDATE relays SET turn_at = ? WHERE id = ?`).bind(at, r.id),
    env.DB.prepare(`UPDATE notices SET seen = 1 WHERE kind = 'relay' AND ref = ? AND user_id = ?`).bind(r.id, user.id),
  ]);
  /* The baton: the next part's holder hears it is their turn. */
  const next = (await partsRows(env, r.id)).find((p) => !p.at);
  if (next && next.user_id && next.user_id !== user.id) await touchNotice(env, "relay", r.id, [next.user_id]);
  const after = await settle(env, (await relayOf(env, r.id))!);
  return json(await view(env, after, g, user.id), request, env);
}

/* POST /relays/:id/leave -> { group, relay }: you are out of it, and the
   next member takes any part of yours not typed yet. */
export async function leave(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const r0 = await relayOf(env, id);
  if (!r0) throw gone();
  const g = await memberGroup(env, r0.group_id, user.id).catch(() => { throw gone(); });
  await env.DB.batch([
    env.DB.prepare(`UPDATE relay_members SET out_at = COALESCE(out_at, ?) WHERE relay_id = ? AND user_id = ?`).bind(nowIso(), id, user.id),
    env.DB.prepare(`UPDATE notices SET seen = 1 WHERE kind = 'relay' AND ref = ? AND user_id = ?`).bind(id, user.id),
  ]);
  /* A part of yours later in the order goes to the next member now,
     not when the baton reaches it. */
  await handOnLater(env, r0, user.id);
  const r = await settle(env, r0);
  return json({ group: { id: g.id, name: g.name, mine: g.owner_id === user.id }, relay: await view(env, r, g, user.id) }, request, env);
}

/* Every part not typed yet that `userId` holds, past the one open now,
   to the next member in the order who is still in. The one open now is
   settle's to hand on, with its time. */
async function handOnLater(env: Env, r: RelayRow, userId: string): Promise<void> {
  const [parts, members, joined] = await Promise.all([partsRows(env, r.id), membersOf(env, r.id), joinedIds(env, r.group_id)]);
  const cur = parts.find((p) => !p.at);
  const mine = parts.filter((p) => !p.at && p.user_id === userId && (!cur || p.idx !== cur.idx));
  if (!mine.length) return;
  const row = members.find((m) => m.user_id === userId);
  const next = nextAfter(members.map((m) => ({ pos: m.pos, in: !m.out_at && joined.has(m.user_id) && m.user_id !== userId, id: m.user_id })), row ? row.pos : -1) as { id: string } | null;
  if (!next) return;
  await env.DB.batch(mine.map((p) => env.DB.prepare(`UPDATE relay_parts SET user_id = ? WHERE relay_id = ? AND idx = ? AND at IS NULL`).bind(next.id, r.id, p.idx)));
}

/* The relay a relay notice points to, for the inbox: its group, whether
   it is your turn and until when, and whether it is over, with its
   time; null once it is gone or you have left its group. */
export async function relayNotice(env: Env, id: string, viewer: string) {
  const r0 = await relayOf(env, id);
  if (!r0 || !(await joinedIds(env, r0.group_id)).has(viewer)) return null;
  const r = await settle(env, r0);
  const parts = await partsRows(env, r.id);
  const cur = r.ended_at ? null : parts.find((p) => !p.at);
  return {
    group: r.group_id, turn: !!cur && cur.user_id === viewer,
    turnEndsAt: cur ? isoAt(Date.parse(r.turn_at) + TURN_MS) : null,
    ended: !!r.ended_at, finished: !!r.finished, totalMs: totalMs(parts.filter((p) => p.at)),
  };
}
