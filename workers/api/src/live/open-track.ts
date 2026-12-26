import { HttpError, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitUser } from "../social/common.js";
import { notOptedOut, optedOut } from "../social/defaults.js";
import { picturesFor } from "../social/pictures.js";
import { withRanks } from "../social/ranks.js";
import type { Env } from "../env.js";

/* The open track (plans/racing.md, section 5; migration 0131).

   Two people on a young site seldom press Race now in the same second,
   and they need not. Each racer's clock starts with their own first key,
   and every rival is drawn where they were that far into their own run.
   So a person who began a text a few seconds before you is, on your
   screen, a racer who moves as they did that far into their run: their
   own typing, a few seconds old, while they are still typing.

   The rule. A Race now's text stays open for OPEN_MS after it is made.
   The next person who presses Race now within that time, near that
   speed where both speeds are known, with no block either way and no rated run on that text, is
   given the same text in a room of their own, and the code of the race
   ahead (`ahead`, with the recordings of GET /live/now/<code>). Their
   page watches that race as anyone may watch a race, and draws its racer
   among its own seats, by that racer's own clock. Nobody waits, and no
   room changes: a race is found, or it is not, in one read.

   What is shown, and by whose leave. A person ahead is shown only what
   watching their race shows: so a person who turned off Let others watch
   my races is never ahead of anyone, and never listed to anyone, here. A
   person is said to be here only while their room says their seat is.

   The finish. Nobody's result waits for anybody's. GET
   /live/now/<code>/track lists the other people on the text, before and
   after, each as typing, done with the result the service worked out, or
   out; a page asks it at its finish, and again while someone types. */

export const OPEN_MS = 20_000;
/* The people ahead a page is given: a Race now has four seats. */
export const AHEAD = 3;
const HOUR_MS = 3_600_000;

type Row = { code: string; track: string; board: string; seed: number; wpm: number | null; user_id: string; began_at: number };

const noBlock = (a: string, b: string) => `NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ${a} AND b.blocked_id = ${b}) OR (b.user_id = ${b} AND b.blocked_id = ${a}))`;

/* A text someone near `wpm` began in the last OPEN_MS, whose racer is
   in their room now. null when there is none, or the table is not there
   yet. `band` says how far a figure may be from theirs. */
export async function trackFor(env: Env, userId: string, wpm: number | null, now: number, band: (w: number) => number): Promise<Row | null> {
  if (!env.RACE_ROOM) return null;
  /* A person who lets nobody watch their races joins nobody's track
     either: the two would then see each other at the finish. */
  if (await optedOut(env, userId, "live_watch")) return null;
  const rows = await env.DB.prepare(
    `SELECT t.code, t.track, t.board, t.seed, t.wpm, t.user_id, t.began_at FROM race_open_texts t
      WHERE t.code = t.track AND t.began_at > ?2 AND t.user_id != ?1
        AND ${noBlock("t.user_id", "?1")} AND ${notOptedOut("t.user_id", "live_watch")}
      ORDER BY ABS(COALESCE(t.wpm, ?3) - ?3), t.began_at DESC LIMIT 3`,
  ).bind(userId, now - OPEN_MS, wpm ?? 0).all<Row>().catch(() => ({ results: [] as Row[] }));
  for (const t of rows.results ?? []) {
    /* Near that speed, where both speeds are known; a person with no
       runs yet is matched with whoever is there, as a Race now that
       waits seats them. */
    if (wpm !== null && t.wpm !== null && Math.abs(t.wpm - wpm) > band(t.wpm)) continue;
    /* Here now, by the room's own word, and open to watch. */
    const at = await env.RACE_ROOM.get(env.RACE_ROOM.idFromName(t.code)).here("u:" + t.user_id).catch(() => null);
    if (!at || !at.here || !at.watch) continue;
    return t;
  }
  return null;
}

/* A Race now's row, written as it is made. Quiet where the table is not. */
export async function noteTrack(env: Env, code: string, lead: Row | null, text: { board: string; seed: number }, wpm: number | null, userId: string, now: number): Promise<void> {
  await env.DB.prepare(`INSERT OR IGNORE INTO race_open_texts (code, track, board, seed, wpm, user_id, began_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .bind(code, lead ? lead.track : code, text.board, text.seed, wpm, userId, now).run().catch(() => {});
}

async function mine(env: Env, code: string, userId: string): Promise<Row | null> {
  return env.DB.prepare(`SELECT code, track, board, seed, wpm, user_id, began_at FROM race_open_texts WHERE code = ? AND user_id = ?`).bind(code, userId).first<Row>().catch(() => null);
}

/* The others on a race's text that `userId` may be shown: no block, and
   each still lets others watch their races. */
async function others(env: Env, me: Row, userId: string): Promise<Row[]> {
  const r = await env.DB.prepare(
    `SELECT t.code, t.track, t.board, t.seed, t.wpm, t.user_id, t.began_at FROM race_open_texts t
      WHERE t.track = ?1 AND t.code != ?2 AND t.user_id != ?3 AND ${noBlock("t.user_id", "?3")} AND ${notOptedOut("t.user_id", "live_watch")}
      ORDER BY t.began_at LIMIT 8`,
  ).bind(me.track, me.code, userId).all<Row>().catch(() => ({ results: [] as Row[] }));
  return r.results ?? [];
}

/* The codes of the races ahead of this one on its text, for the page to
   watch: the nearest before it first. */
export async function aheadOf(env: Env, code: string, userId: string): Promise<string[]> {
  const me = await mine(env, code, userId);
  if (!me || me.track === me.code || await optedOut(env, userId, "live_watch")) return [];
  return (await others(env, me, userId)).filter((t) => t.began_at <= me.began_at).reverse().slice(0, AHEAD).map((t) => t.code);
}

/* GET /live/now/<code>/track. Five reads however many are on the text:
   this race's row, the asker's switch, the others with their names, their
   results, and their pictures; and a room is asked only about a person
   with no result yet. */
export async function track(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = String(rawCode || "").toUpperCase();
  const me = await mine(env, code, user.id);
  if (!me) throw new HttpError(404, "not_open", "This race is not open.");
  type Out = { handle: string | null; pic: string | null; state: "typing" | "done" | "out"; earlier: boolean; wpm?: number; acc?: number; ms?: number };
  const out: Out[] = [];
  const list = (await optedOut(env, user.id, "live_watch")) ? [] : await others(env, me, user.id);
  if (!list.length) return json({ racers: out }, request, env, { headers: NO_STORE });
  const marks = list.map((_, i) => `?${i + 1}`).join(", ");
  const who = await env.DB.prepare(
    `SELECT u.id, u.handle, ${notOptedOut("u.id", "live_names")} AS named FROM users u WHERE u.id IN (${marks})`,
  ).bind(...list.map((t) => t.user_id)).all<{ id: string; handle: string; named: number }>();
  const runs = await env.DB.prepare(
    `SELECT l.code, r.user_id, r.wpm, r.acc, r.ms FROM live_race_runs r JOIN live_races l ON l.id = r.race_id
      WHERE l.code IN (${marks}) AND r.place IS NOT NULL AND r.removed_at IS NULL ORDER BY l.round`,
  ).bind(...list.map((t) => t.code)).all<{ code: string; user_id: string; wpm: number; acc: number; ms: number }>().catch(() => ({ results: [] as { code: string; user_id: string; wpm: number; acc: number; ms: number }[] }));
  const names: string[] = [];
  for (const t of list) {
    const u = (who.results ?? []).find((x) => x.id === t.user_id);
    if (!u) continue;
    const run = (runs.results ?? []).filter((x) => x.code === t.code && x.user_id === t.user_id).pop() ?? null;
    let state: "typing" | "done" | "out" = run ? "done" : "out";
    if (!run && env.RACE_ROOM) {
      /* Typing only while their room says their seat is here, in a race
         that has not ended. */
      const at = await env.RACE_ROOM.get(env.RACE_ROOM.idFromName(t.code)).here("u:" + t.user_id).catch(() => null);
      if (at && at.here) state = "typing";
    }
    if (u.named) names.push(u.handle);
    out.push({ handle: u.named ? u.handle : null, pic: null, state, earlier: t.began_at <= me.began_at, ...(run ? { wpm: run.wpm, acc: run.acc, ms: run.ms } : {}) });
  }
  const pics = await picturesFor(env, user.id, names);
  for (const o of out) if (o.handle) o.pic = pics.get(o.handle) ?? null;
  return withRanks(json({ racers: out }, request, env, { headers: NO_STORE }), env, true);
}

/* The sweep's call: a row is of use for minutes, and goes an hour on. */
export async function sweepTracks(env: Env, now = Date.now()): Promise<number> {
  try {
    const r = await env.DB.prepare(`DELETE FROM race_open_texts WHERE began_at < ?`).bind(now - HOUR_MS).run();
    return r.meta?.changes ?? 0;
  } catch { return 0; }
}
