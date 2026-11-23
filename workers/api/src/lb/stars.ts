/* Starred leaderboards (release 95; migration 0054).

   GET /lb/stars -> { boards }        this account's starred boards
   PUT /lb/stars { boards } -> { boards }
                                      the browser's list, replacing the
                                      last; at most 12 (pins.js PINS_CAP),
                                      each a board this service knows;
                                      stored only while the inbox switch
                                      Starred boards reset is on

   And the hourly sweep's notice: in the first hour after a reset, each
   person with the switch "Starred boards reset" on hears once which of
   their starred boards reset, in one notice ("lb_reset") whatever the
   number. A notice for the same reset replaces the last, so a sweep run
   twice in the hour sends one. */
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitUser, readJsonObject } from "../social/common.js";
import { putNotice, prefsOf } from "../social/inbox.js";
import { ensureDefaults, switchOnSql } from "../social/defaults.js";
import { boardSpec } from "../../../../src/assets/js/engine/ranked.js";
import { PINS_CAP } from "../../../../src/assets/js/engine/pins.js";
import { nowIso } from "../crypto.js";
import type { Env } from "../env.js";
import { ensureStars } from "./stars-table.js";

const BOARD_RE = /^[a-z0-9][a-z0-9-]{0,60}$/;
export const isStarrable = (b: unknown): b is string => typeof b === "string" && BOARD_RE.test(b) && !!boardSpec(b) && b !== "hour";

async function starsOf(env: Env, userId: string): Promise<string[]> {
  await ensureStars(env);
  const r = await env.DB.prepare(`SELECT board FROM lb_stars WHERE user_id = ? ORDER BY board`).bind(userId).all<{ board: string }>();
  return (r.results ?? []).map((x) => x.board);
}

export async function getStars(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  return json({ boards: await starsOf(env, user.id) }, request, env, { headers: NO_STORE });
}

export async function putStars(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 4096, "Too much to save.");
  const list = body.boards;
  if (!Array.isArray(list) || list.length > PINS_CAP || !list.every(isStarrable)) {
    throw new HttpError(400, "bad_stars", `Star at most ${PINS_CAP} leaderboards.`);
  }
  const boards = [...new Set(list as string[])];
  await ensureStars(env);
  /* Kept only while Starred boards reset is on: with it off, nothing is
     stored and the answer is an empty list. */
  if (!(await prefsOf(env, user.id)).boards) return json({ boards: [] }, request, env, { headers: NO_STORE });
  const at = nowIso();
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM lb_stars WHERE user_id = ?`).bind(user.id),
    ...boards.map((b) => env.DB.prepare(`INSERT INTO lb_stars (user_id, board, at) VALUES (?, ?, ?)`).bind(user.id, b, at)),
  ]);
  return json({ boards }, request, env, { headers: NO_STORE });
}

/* The window a board resets on: the Daily each day, a test's board and
   the weekly ones each week (their week, as the hub shows), the text of
   the year each year. */
export function resetWindow(board: string): "day" | "week" | "year" | null {
  const s = boardSpec(board) as { daily?: boolean; weekly?: boolean; yearly?: boolean; windowed?: boolean } | null;
  if (!s) return null;
  if (s.daily) return "day";
  if (s.yearly) return "year";
  if (s.weekly || s.windowed) return "week";
  return null;
}

/* Which windows began in the hour that holds `ms` (UTC): a day at
   00:00, a week on Monday at 00:00, a year on January 1. */
export function windowsOpened(ms: number): Set<string> {
  const d = new Date(ms);
  const out = new Set<string>();
  if (d.getUTCHours() !== 0) return out;
  out.add("day");
  if (d.getUTCDay() === 1) out.add("week");
  if (d.getUTCMonth() === 0 && d.getUTCDate() === 1) out.add("year");
  return out;
}

export async function notifyResets(env: Env, ms: number): Promise<number> {
  const opened = windowsOpened(ms);
  if (!opened.size) return 0;
  await ensureStars(env);
  await ensureDefaults(env);
  const r = await env.DB.prepare(
    `SELECT s.user_id, s.board FROM lb_stars s LEFT JOIN inbox_prefs p ON p.user_id = s.user_id
      WHERE ${switchOnSql("p", "boards", "inbox")} ORDER BY s.user_id, s.board`,
  ).all<{ user_id: string; board: string }>();
  const by = new Map<string, string[]>();
  for (const row of r.results ?? []) {
    const w = resetWindow(row.board);
    if (!w || !opened.has(w)) continue;
    (by.get(row.user_id) || by.set(row.user_id, []).get(row.user_id)!).push(row.board);
  }
  const ref = `lb_reset:${new Date(ms).toISOString().slice(0, 10)}`;
  let sent = 0;
  for (const [userId, boards] of by) {
    await env.DB.prepare(`DELETE FROM notices WHERE user_id = ? AND kind = 'lb_reset' AND ref = ?`).bind(userId, ref).run();
    /* The notice is the person's own: it names no one, and comes from no
       one else. */
    await putNotice(env, userId, userId, "lb_reset", { boards: boards.slice(0, 12) }, ref);
    sent++;
  }
  return sent;
}
