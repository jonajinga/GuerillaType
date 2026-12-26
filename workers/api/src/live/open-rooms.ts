import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { guestMade } from "./guest-make.js";
import { ensureDefaults, optedOut, setOptOut } from "../social/defaults.js";
import { ensureOpenDuels } from "../social/open-duels.js";
import { picturesFor } from "../social/pictures.js";
import { withRanks } from "../social/ranks.js";
import { normalizeInvite } from "../../../../src/assets/js/social/invites.js";
import type { Env } from "../env.js";

/* Open races (release 549; plans/races-more.md, change 5).

   A live race its maker leaves open is listed under Open races on the Race
   page until it starts, so anyone signed in can join it.

     GET /live/open -> { races: [{ code, handle, pic, rankNo, board, kind,
       seats, cap, wpm }] }
       Up to OPEN_LIST rooms whose lobby is open with a seat free, made in
       the last OPEN_HOURS hours, never your own and never a maker between
       whom and you a block stands. Ordered by how near the maker's recent
       speed is to yours, the newest first among equals.
     GET and PUT /live/race/<code>/open -> { on }
       The maker's switch for one race, Open race, in its lobby.
     GET and PUT /live/open-switch -> { on }
       Make my races open, in Settings under Privacy: on from the start (an
       opt_outs row, live_open, only when turned off). It decides whether a
       race you make starts open; the lobby switch can change it for that
       race either way.

   A row in live_open is the listing. It is made when a group race is
   made, while the maker's switch is on (a duel starts unlisted, so a
   friend asked to it never finds its seat taken), or when the maker turns
   Open race on in the lobby, and goes when the maker turns the race's switch
   off, or a day later in the sweep. Whether a room still has a seat is
   asked of the room itself when the list is read. */

export const OPEN_LIST = 10;
export const OPEN_HOURS = 2;
const SCAN = 30;
const DAY_MS = 86_400_000;

const CREATE = `CREATE TABLE IF NOT EXISTS live_open (
  code TEXT PRIMARY KEY, maker_id TEXT NOT NULL, made_at TEXT NOT NULL) WITHOUT ROWID`;
let made = false;
export async function ensureLiveOpen(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([env.DB.prepare(CREATE), env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_live_open_made ON live_open(made_at)`)]);
  made = true;
}
const roomOf = (env: Env, code: string) => env.RACE_ROOM!.get(env.RACE_ROOM!.idFromName(code));

/* A room just made: listed while its maker's setting is on. For routes.ts make(). */
export async function listIfOpen(env: Env, code: string, makerId: string): Promise<void> {
  try {
    await Promise.all([ensureLiveOpen(env), ensureDefaults(env)]);
    if (await optedOut(env, makerId, "live_open")) return;
    await env.DB.prepare(`INSERT OR REPLACE INTO live_open (code, maker_id, made_at) VALUES (?, ?, ?)`).bind(code, makerId, new Date().toISOString()).run();
  } catch { /* a race is never refused for its listing */ }
}

type Row = { code: string; handle: string; board: string; wpm: number | null };

/* Race now looks here first (release 983, now.ts): the newest open race
   that a person made, is still in its lobby with its maker or another
   racer there, and has a seat free; never the asker's own, and never
   across a block. Up to NOW_SCAN listings are tried, so the press costs
   one query and at most that many calls to rooms. Every live race is on
   the site's one word list today, so there is no language to match yet;
   when races have languages, the board must match here. A Race now that
   an older page asked to wait is not taken here: now.ts seats people in
   it by its own rule. */
const NOW_SCAN = 3;
export async function openRaceFor(env: Env, userId: string): Promise<{ code: string; handle: string } | null> {
  await ensureLiveOpen(env);
  const since = new Date(Date.now() - OPEN_HOURS * 3_600_000).toISOString();
  const rows = (await env.DB.prepare(
    `SELECT o.code, u.handle FROM live_open o JOIN users u ON u.id = o.maker_id
      WHERE o.made_at >= ?1 AND o.maker_id != ?2
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = o.maker_id) OR (b.user_id = o.maker_id AND b.blocked_id = ?2))
      ORDER BY o.made_at DESC LIMIT ${NOW_SCAN}`,
  ).bind(since, userId).all<{ code: string; handle: string }>().catch(() => ({ results: [] as { code: string; handle: string }[] }))).results ?? [];
  for (const r of rows) {
    const f = await roomOf(env, r.code).facts().catch(() => null);
    if (f && f.open && f.seats < f.cap && f.here >= 1 && typeof f.startsAt !== "number") return r;
  }
  return null;
}

/* GET /live/open */
export async function openRaces(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await Promise.all([ensureLiveOpen(env), ensureOpenDuels(env)]);
  const since = new Date(Date.now() - OPEN_HOURS * 3_600_000).toISOString();
  const mine = await env.DB.prepare(`SELECT AVG(w) AS w FROM (SELECT wpm AS w FROM lb_runs WHERE user_id = ? ORDER BY at DESC LIMIT 10)`).bind(user.id).first<{ w: number | null }>().catch(() => null);
  const rows = (await env.DB.prepare(
    `SELECT o.code, u.handle, d.board,
            (SELECT AVG(w) FROM (SELECT l.wpm AS w FROM lb_runs l WHERE l.user_id = o.maker_id ORDER BY l.at DESC LIMIT 10)) AS wpm
       FROM live_open o JOIN users u ON u.id = o.maker_id JOIN open_duels d ON d.code = o.code
      WHERE o.made_at >= ?1 AND o.maker_id != ?2
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = o.maker_id) OR (b.user_id = o.maker_id AND b.blocked_id = ?2))
      ORDER BY o.made_at DESC LIMIT ${SCAN}`,
  ).bind(since, user.id).all<Row>().catch(() => ({ results: [] as Row[] }))).results ?? [];
  const live: { code: string; handle: string; board: string; kind: string; seats: number; cap: number; wpm: number | null; i: number }[] = [];
  let i = 0;
  for (const r of rows) {
    const f = await roomOf(env, r.code).facts().catch(() => null);
    i++;
    /* A Race now that someone asked to wait longer is listed while it
       waits (release 552); one about to start is not worth the walk. */
    if (!f || !f.open || f.seats >= f.cap || (typeof f.startsAt === "number" && f.startsAt - Date.now() < 5_000)) continue;
    live.push({ code: r.code, handle: r.handle, board: r.board, kind: f.kind || "group", seats: f.seats, cap: f.cap, wpm: typeof r.wpm === "number" && r.wpm > 0 ? Math.round(r.wpm) : null, i });
  }
  const aim = mine && typeof mine.w === "number" && mine.w > 0 ? mine.w : null;
  if (aim !== null) live.sort((a, b) => (a.wpm === null ? 1e9 : Math.abs(a.wpm - aim)) - (b.wpm === null ? 1e9 : Math.abs(b.wpm - aim)) || a.i - b.i);
  const list = live.slice(0, OPEN_LIST);
  const pics = list.length ? await picturesFor(env, user.id, list.map((r) => r.handle)) : new Map<string, string | null>();
  const races = list.map(({ i: _i, ...r }) => ({ ...r, pic: pics.get(r.handle) ?? null }));
  return withRanks(json({ races }, request, env, { headers: NO_STORE }), env, true);
}

async function makerOf(env: Env, rawCode: string, userId: string): Promise<string> {
  const code = normalizeInvite(String(rawCode || ""));
  if (!code) throw new HttpError(404, "not_open", "This race is not open.");
  await ensureOpenDuels(env);
  const d = await env.DB.prepare(`SELECT maker_id FROM open_duels WHERE code = ?`).bind(code).first<{ maker_id: string }>();
  if (!d || d.maker_id !== userId) throw new HttpError(404, "not_open", "This race is not open.");
  return code;
}

/* GET /live/race/<code>/open */
export async function getRoomOpen(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = await makerOf(env, rawCode, user.id);
  await ensureLiveOpen(env);
  const row = await env.DB.prepare(`SELECT 1 FROM live_open WHERE code = ?`).bind(code).first();
  return json({ on: !!row }, request, env, { headers: NO_STORE });
}

/* PUT /live/race/<code>/board { board } -> { board } (release 990): the
   race's maker sets its length before the first start, in its room: one
   of the four words boards a duel can be. The open duel that names the
   race takes the board too, so the recorded duel it falls back to, and
   its record, are of the same length. */
const ROOM_BOARDS = ["words-10", "words-25", "words-50", "words-100"];
export async function setRoomBoard(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const body = await readJsonObject(request, 1024, "Too much to save.");
  if (Object.keys(body).some((k) => k !== "board" && k !== "g") || typeof body.board !== "string" || !ROOM_BOARDS.includes(body.board)) throw new HttpError(400, "bad_board", "A race is 10, 25, 50 or 100 words.");
  const started = () => new HttpError(409, "not_open", "This race has started, so its length stays as it is.");
  /* A race a visitor made (guest-make.ts): the token that made it sets
     its length, and there is no open duel to take the board. */
  if (body.g !== undefined) {
    await limitClient(env, request);
    const code = normalizeInvite(String(rawCode || ""));
    if (!code || !(await guestMade(env, code, body.g))) throw new HttpError(404, "not_open", "This race is not open.");
    if (!(await roomOf(env, code).setBoard(body.board)).ok) throw started();
    return json({ board: body.board }, request, env, { headers: NO_STORE });
  }
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = await makerOf(env, rawCode, user.id);
  const done = await roomOf(env, code).setBoard(body.board);
  if (!done.ok) throw started();
  await env.DB.prepare(`UPDATE open_duels SET board = ? WHERE code = ? AND maker_id = ?`).bind(body.board, code, user.id).run();
  return json({ board: body.board }, request, env, { headers: NO_STORE });
}

/* PUT /live/race/<code>/open { on } */
export async function setRoomOpen(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = await makerOf(env, rawCode, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (Object.keys(body).some((k) => k !== "on") || typeof body.on !== "boolean") throw new HttpError(400, "bad_open", "It is on or off.");
  await ensureLiveOpen(env);
  if (body.on) {
    const f = await roomOf(env, code).facts();
    if (!f.open) throw new HttpError(409, "not_open", "This race is not open.");
    await env.DB.prepare(`INSERT OR REPLACE INTO live_open (code, maker_id, made_at) VALUES (?, ?, ?)`).bind(code, user.id, new Date().toISOString()).run();
  } else {
    await env.DB.prepare(`DELETE FROM live_open WHERE code = ?`).bind(code).run();
  }
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}

/* GET and PUT /live/open-switch: Make my races open, on from the start. */
export async function getOpenSwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureDefaults(env);
  return json({ on: !(await optedOut(env, user.id, "live_open")) }, request, env, { headers: NO_STORE });
}
export async function setOpenSwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (Object.keys(body).some((k) => k !== "on") || typeof body.on !== "boolean") throw new HttpError(400, "bad_open", "It is on or off.");
  await Promise.all([ensureDefaults(env), ensureLiveOpen(env)]);
  const stmts = [setOptOut(env, user.id, "live_open", !body.on)];
  /* Off takes every race of yours off the list at once. */
  if (!body.on) stmts.push(env.DB.prepare(`DELETE FROM live_open WHERE maker_id = ?`).bind(user.id));
  await env.DB.batch(stmts);
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}

/* Listings go a day after they were made. */
export async function sweepLiveOpen(env: Env): Promise<number> {
  try {
    await ensureLiveOpen(env);
    const r = await env.DB.prepare(`DELETE FROM live_open WHERE made_at < ?`).bind(new Date(Date.now() - DAY_MS).toISOString()).run();
    return r.meta?.changes ?? 0;
  } catch { return 0; }
}
