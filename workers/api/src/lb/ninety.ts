import { HttpError, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { limitUser } from "../social/common.js";
import { keyFor } from "../sync/routes.js";
import { NINETY_MS, typedMsOfCopy, minutesLeft, waitText } from "../../../../src/assets/js/engine/ninety.js";
import type { Env } from "../env.js";

/* Ninety minutes before any leaderboard (release 84; plans/boards.md,
   "Release 84, ninety minutes before any leaderboard").

   A person's runs go on a leaderboard, any board, only once they have
   typed for 90 minutes in all, in any mode, in the profiles in their
   account. lb/routes.ts asks here at the ticket of the weekly hour and
   at every submission, before a ticket is spent; the ticket of any
   other board is still given, so a ranked run can be typed (and counts
   toward the 90 minutes, as any typing does), and its answer says how
   much is left, so the card offers no Submit.

   The source of "time typed in all", and its limits. The service never
   takes a figure for it: it reads the copies of the profiles the
   account already holds (sync/routes.ts), and from each copy that
   device's own part of every day's time typed, in runs and in games
   (engine/ninety.js, typedMsOfCopy), whose sum is what Stats shows.
   So a person's own count is right with nothing sent for it, and no
   figure made up at the moment of a ranked run is believed. The limits:
     - a copy is still written by the person's browser, so someone with
       a script could write a copy that claims 90 minutes. That is no
       worse than before: the 24 hours of an account's age still hold,
       and every run that goes on a board is still replayed here;
     - only the profiles in the account count: a profile kept on one
       device only does not, and neither does typing not yet synced (a
       device sends its copy about 20 seconds after a change, or when
       the page is left);
     - a day counts for 24 hours at most, and a copy too large to read
       counts nothing.
   The copies are read only while the account is under 90 minutes, and
   nothing of them is kept. Once it reaches them, one mark is kept
   (lb_ready, migration 0051, made here on first use too), and the
   copies are never read for this again: 90 minutes typed stay typed,
   even if a profile leaves the account later. */

const CREATE = `CREATE TABLE IF NOT EXISTS lb_ready (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE
) WITHOUT ROWID`;
let made = false;
async function ensureTable(env: Env): Promise<void> {
  if (made) return;
  await env.DB.prepare(CREATE).run();
  made = true;
}

/* A copy is read only up to this many bytes once inflated: a profile is
   held in one browser's storage of about 5 MB, so a real one is far
   smaller, and a copy past it is not one this site wrote. */
const MAX_INFLATED = 16 * 1024 * 1024;
/* As many copies as an account may hold (sync/routes.ts). */
const MAX_COPIES = 200;

async function readCopy(bytes: Uint8Array): Promise<unknown> {
  let raw = bytes;
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
    const parts: Uint8Array[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_INFLATED) { await reader.cancel().catch(() => {}); return null; }
      parts.push(value);
    }
    raw = new Uint8Array(total);
    let at = 0;
    for (const p of parts) { raw.set(p, at); at += p.byteLength; }
  } else if (bytes.byteLength > MAX_INFLATED) {
    return null;
  }
  return JSON.parse(new TextDecoder().decode(raw));
}

/* The time typed in every copy the account holds, in ms, stopping once
   it reaches `enough`. A copy that cannot be read counts nothing. */
export async function typedMs(env: Env, userId: string, enough = NINETY_MS): Promise<number> {
  const { results } = await env.DB.prepare(
    `SELECT profile_id, device_id FROM profile_blobs WHERE user_id = ? ORDER BY updated_at DESC LIMIT ?`,
  ).bind(userId, MAX_COPIES).all<{ profile_id: string; device_id: string }>();
  let total = 0;
  for (const r of results ?? []) {
    try {
      const obj = await env.SYNC.get(keyFor(userId, r.profile_id, r.device_id));
      if (!obj) continue;
      total += typedMsOfCopy(await readCopy(new Uint8Array(await obj.arrayBuffer())));
    } catch {
      continue;
    }
    if (total >= enough) break;
  }
  return total;
}

export type Readiness = { ready: true } | { ready: false; leftMs: number; minutes: number };

/* Whether the account has typed its 90 minutes, and if not, how much is
   left. The mark is written the first time they are found. */
export async function readiness(env: Env, userId: string): Promise<Readiness> {
  await ensureTable(env);
  const had = await env.DB.prepare(`SELECT 1 AS x FROM lb_ready WHERE user_id = ?`).bind(userId).first();
  if (had) return { ready: true };
  const ms = await typedMs(env, userId);
  if (ms >= NINETY_MS) {
    await env.DB.prepare(
      `INSERT INTO lb_ready (user_id) SELECT ?1 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1) ON CONFLICT (user_id) DO NOTHING`,
    ).bind(userId).run();
    return { ready: true };
  }
  const leftMs = Math.round(NINETY_MS - ms);
  return { ready: false, leftMs, minutes: minutesLeft(leftMs) };
}

/* What a ticket's answer and GET /lb/mine carry for an account under
   its 90 minutes: how much is left. Nothing once there. */
export const waitOf = (r: Readiness) => (r.ready ? {} : { wait: { leftMs: r.leftMs, minutes: r.minutes } });

/* Refuse, before anything is spent, a run of an account under its 90
   minutes. */
export async function assertReady(env: Env, userId: string): Promise<void> {
  const r = await readiness(env, userId);
  if (!r.ready) throw new HttpError(403, "not_ninety", waitText(r.leftMs), { leftMs: r.leftMs, minutes: r.minutes });
}

/* GET /lb/ready -> { ready: true } | { ready: false, leftMs, minutes }.
   Signed in, private. The leaderboards page and a quote's card ask it
   once, to say how much is left instead of offering what would be
   refused. */
export async function ready(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json(await readiness(env, user.id), request, env);
}
