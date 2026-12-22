import { HttpError, json } from "../http.js";
import { authenticate } from "../auth/session.js";
import { boardHeaders, limitClient, limitUser } from "../social/common.js";
import { ensureDefaults, notOptedOut } from "../social/defaults.js";
import { isCountry } from "../social/codename-flag.js";
import { FLAG_PREFIX } from "../../../../lib/og/flags.js";
import { blockedIds } from "./find.js";
import { seasonParam } from "./rating.js";
import type { Env } from "../env.js";

/* The Flags board (owner, December 20, 2026; plans/race-and-replay-
   polish.md, S3): flags worn, labeled as flags and never as countries. A
   flag says nothing about where a person lives; anyone may fly any flag
   they hold.

   Who counts: a person who wears a flag (users.flag, which the Show my
   flag beside my codename switch keeps empty when it is off) and holds it
   (the same check as flagsByHandle in social/codename-flag.ts: a flag
   counts only while the person's trade holdings include it, or before
   they have a purse, when the browser's own count is believed), who has a
   rating this season, and who has not turned Show my rating off.

   Nothing here is kept. Every answer is a read of the live users.flag
   column joined to ratings, so taking a flag off, or turning the switch
   off, removes the person from the next answer at once. */

const BOARD_SIZE = 100;

/* The people who wear a flag they hold, as the codename's flag is shown
   (flagsByHandle), read from the user row `u`. */
const WEARING = `u.flag IS NOT NULL AND u.flag <> ''
  AND (NOT EXISTS (SELECT 1 FROM trade_purses p WHERE p.user_id = u.id)
       OR EXISTS (SELECT 1 FROM trade_holdings h WHERE h.user_id = u.id AND h.item = '${FLAG_PREFIX}' || u.flag))`;

/* GET /lb/flags?season= -> { season, flags: [{ cc, people, avg }], total }

   One row for each flag flown by someone with a rating this season:
   how many people, and their average rating points to one place. The best
   average first, then the most people, then the code. Counts are of
   everyone, since no one is named, so the viewer's blocks do not change
   them; the answer is the same for everyone. total is how many flags are
   listed. */
export async function board(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  const season = seasonParam(new URL(request.url), Date.now());
  await ensureDefaults(env);
  const { results } = await env.DB.prepare(
    `SELECT u.flag AS cc, COUNT(*) AS people, AVG(r.points) AS avg
       FROM users u JOIN ratings r ON r.user_id = u.id AND r.season = ? AND r.points > 0
      WHERE ${WEARING} AND ${notOptedOut("u.id", "rating")}
      GROUP BY u.flag`,
  ).bind(season).all<{ cc: string; people: number; avg: number }>();
  const flags = (results ?? []).filter((r) => isCountry(r.cc))
    .map((r) => ({ cc: r.cc, people: r.people, avg: Math.round(r.avg * 10) / 10 }))
    .sort((a, b) => b.avg - a.avg || b.people - a.people || (a.cc < b.cc ? -1 : 1));
  return json({ season, flags, total: flags.length }, request, env, { headers: boardHeaders(!!session) });
}

/* GET /lb/flags/:cc?season= -> { season, cc, entries: [{ rank, handle, points, runs }], total }

   The people flying one flag, by rating (the most points first, the
   earlier rating first on a tie), the top 100, ranked among themselves.
   Signed in, the people you blocked are left out and the ranks stay. As
   everywhere, the codename carries its rank and flag (withRanks). total is
   how many fly the flag. */
export async function people(request: Request, env: Env, ctx: ExecutionContext, cc: string): Promise<Response> {
  if (!isCountry(cc)) throw new HttpError(404, "no_flag", "No such flag.");
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  const season = seasonParam(new URL(request.url), Date.now());
  await ensureDefaults(env);
  const hide = await blockedIds(env, session?.user.id);
  const { results } = await env.DB.prepare(
    `SELECT x.user_id, x.handle, x.points, x.texts, x.rank, x.n FROM (
       SELECT u.id AS user_id, u.handle, r.points, r.texts,
              ROW_NUMBER() OVER (ORDER BY r.points DESC, r.at) AS rank, COUNT(*) OVER () AS n
         FROM users u JOIN ratings r ON r.user_id = u.id AND r.season = ?1 AND r.points > 0
        WHERE u.flag = ?2 AND ${WEARING} AND ${notOptedOut("u.id", "rating")}) x
      ORDER BY x.rank LIMIT ?3`,
  ).bind(season, cc, BOARD_SIZE + hide.size).all<{ user_id: string; handle: string; points: number; texts: number; rank: number; n: number }>();
  const rows = results ?? [];
  const entries = rows.filter((r) => !hide.has(r.user_id)).slice(0, BOARD_SIZE)
    .map((r) => ({ rank: r.rank, handle: r.handle, points: r.points, runs: r.texts }));
  return json({ season, cc, entries, total: rows[0]?.n ?? 0 }, request, env, { headers: boardHeaders(!!session) });
}
