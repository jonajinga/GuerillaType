import type { Env } from "../env.js";

/* Where the account service keeps each device that turned notifications
   on (release 78; migration 0049, also made here on first use, so a
   Worker deployed before the migration is applied fails nothing).

   One row a device: the address its browser's push service gave it
   (endpoint), the device's public key and secret (p256dh, auth), the
   switches it chose (kinds, JSON, social/push-rules.js), its quiet
   hours and its time zone, and the small state P.4 needs: when it was
   last told (last_at, ms) and how many notices are held for the next
   notification (held). Nothing a notice said is kept here.

   A row belongs to the session that turned it on, so it goes when that
   session ends: signing out of the device, Sign out everywhere, the
   session's expiry (the hourly sweep, and a sign-in that clears the
   account's dead sessions) and the account's deletion each delete it,
   by these functions and by the foreign keys besides. This module
   imports nothing of the routes, so auth/routes.ts can use it. */

const CREATE = `CREATE TABLE IF NOT EXISTS push_devices (
  endpoint   TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
  p256dh     TEXT NOT NULL,
  auth       TEXT NOT NULL,
  kinds      TEXT NOT NULL,
  quiet_on   INTEGER NOT NULL,
  quiet_from INTEGER NOT NULL,
  quiet_to   INTEGER NOT NULL,
  tz         TEXT,
  tz_offset  INTEGER NOT NULL DEFAULT 0,
  last_at    INTEGER NOT NULL DEFAULT 0,
  held       INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
) WITHOUT ROWID`;

let made = false;
export async function ensurePushTable(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([
    env.DB.prepare(CREATE),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_push_devices_user ON push_devices(user_id)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_push_devices_held ON push_devices(held) WHERE held > 0`),
  ]);
  made = true;
}

/* Signing out of one device: its row goes with its session. */
export async function dropSessionDevice(env: Env, sessionId: string): Promise<void> {
  await ensurePushTable(env);
  await env.DB.prepare(`DELETE FROM push_devices WHERE session_id = ?`).bind(sessionId).run();
}

/* Sign out everywhere, or the account deleted: every device's row. */
export async function dropUserDevices(env: Env, userId: string): Promise<void> {
  await ensurePushTable(env);
  await env.DB.prepare(`DELETE FROM push_devices WHERE user_id = ?`).bind(userId).run();
}

/* The statement that deletes an account's devices, for a batch that
   must not fail on a missing table: call ensurePushTable first. */
export const dropUserDevicesStep = (env: Env, userId: string) =>
  env.DB.prepare(`DELETE FROM push_devices WHERE user_id = ?`).bind(userId);
