/* Migration 0054's table and column, made on first use as well, so a
   Worker deployed before the migration is applied still answers: the
   inbox's switches read the new column, and must never fail for it. */
import type { Env } from "../env.js";

let made = false;
export async function ensureStars(env: Env): Promise<void> {
  if (made) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS lb_stars (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    board TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (user_id, board)) WITHOUT ROWID`).run();
  try {
    await env.DB.prepare(`ALTER TABLE inbox_prefs ADD COLUMN boards INTEGER NOT NULL DEFAULT 0`).run();
  } catch (e) {
    /* Already there, from the migration or an earlier first use. */
    if (!/duplicate column/i.test(String((e as Error)?.message || e))) throw e;
  }
  made = true;
}
