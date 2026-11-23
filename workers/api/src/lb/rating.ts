import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { boardHeaders, cacheHeaders, limitClient, limitUser, readJsonObject } from "../social/common.js";
import {
  RATING_TEXTS, TIERS, isRatedBoard, isSeason, nextTier, ratingOf, runPoints, seasonOf, textKey, tierOf,
} from "../../../../src/assets/js/engine/rating.js";
import { ensureDefaults, notOptedOut, optedOut, setOptOut } from "../social/defaults.js";
import type { Env } from "../env.js";

/* The rating, seasons and tiers (release 37; plans/boards.md, Q6 to Q10).

   The rating is worked out only from runs this Worker replayed and
   accepted on a rated board (quotes and passages): POST /lb/submit calls
   recordRated after its own verdict, with its own numbers. The rules are
   in engine/rating.js, shared with the browser.

   Nobody but the person sees their rating or tier until they turn on the
   switch on Your public page (PUT /rating/public). The season's board
   lists only people who turned it on. */

const BOARD_SIZE = 100;
/* The first season. Nothing before it can exist. */
const FIRST_SEASON = "2026-Q4";

type Tier = { id: string; name: string; points: number } | null | undefined;
const tierView = (t: Tier) => (t ? { id: t.id, name: t.name, points: t.points } : null);

/* Records one accepted run toward the season's rating. Returns the
   season's rating after it, or null when the board is not rated. A row
   is only written while the account exists. */
export async function recordRated(
  env: Env, userId: string, board: string, text: string, wpm: number, startMs: number, nowMs: number,
): Promise<{ season: string; points: number; texts: number; tier: Tier; improved: boolean; runPoints: number } | null> {
  if (!isRatedBoard(board)) return null;
  const season = seasonOf(startMs) as string;
  const pts = runPoints({ wpm });
  const at = new Date(nowMs).toISOString();
  const key = textKey(text);
  const w = await env.DB.prepare(
    `INSERT INTO rating_texts (season, user_id, text_key, board, points, at)
     SELECT ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
     ON CONFLICT (season, user_id, text_key) DO UPDATE SET
       board = excluded.board, points = excluded.points, at = excluded.at
     WHERE excluded.points > rating_texts.points`,
  ).bind(season, userId, key, board, pts, at, userId).run();
  const improved = (w.meta.changes ?? 0) > 0;
  const { points, texts } = await seasonRating(env, userId, season);
  if (improved && texts) {
    await env.DB.prepare(
      `INSERT INTO ratings (season, user_id, points, texts, at)
       SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
       ON CONFLICT (season, user_id) DO UPDATE SET points = excluded.points, texts = excluded.texts, at = excluded.at`,
    ).bind(season, userId, points, texts, at, userId).run();
  }
  return { season, points, texts, tier: tierView(tierOf(points, texts)), improved, runPoints: pts };
}

/* A season's rating from the person's rows, worked out again each time. */
async function seasonRating(env: Env, userId: string, season: string) {
  const rows = await env.DB.prepare(
    `SELECT points FROM rating_texts WHERE season = ? AND user_id = ? ORDER BY points DESC LIMIT ?`,
  ).bind(season, userId, RATING_TEXTS).all<{ points: number }>();
  const pts = (rows.results ?? []).map((r) => r.points);
  const all = await env.DB.prepare(`SELECT COUNT(*) AS n FROM rating_texts WHERE season = ? AND user_id = ?`)
    .bind(season, userId).first<{ n: number }>();
  return { points: ratingOf(pts), texts: all?.n ?? 0, best: pts };
}

/* The season a request names: this season when none is named, else a
   season that has begun, from the first. */
function seasonParam(url: URL, nowMs: number): string {
  const now = seasonOf(nowMs) as string;
  const asked = url.searchParams.get("season");
  if (asked === null || asked === "") return now;
  if (!isSeason(asked) || asked < FIRST_SEASON || asked > now) {
    throw new HttpError(400, "bad_season", "A season is a calendar quarter, YYYY-Qn, from 2026-Q4 to this one.");
  }
  return asked;
}

/* Show my rating starts on (the owner, 23 November 2026;
   social/defaults.ts): a rating is shown unless its person turned the
   switch off. rating_public, where a row meant on, is no longer read. */
async function isPublic(env: Env, userId: string): Promise<boolean> {
  return !(await optedOut(env, userId, "rating"));
}

/* GET /rating/me?season= -> { season, current, points, texts, full, tier, next, public, tiers, best } */
export async function mine(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  const nowMs = Date.now();
  const season = seasonParam(new URL(request.url), nowMs);
  const { points, texts, best } = await seasonRating(env, user.id, season);
  const tier = tierOf(points, texts);
  const next = nextTier(tier);
  return json({
    season, current: season === seasonOf(nowMs), points, texts, full: RATING_TEXTS,
    tier: tierView(tier), next: tierView(next), public: await isPublic(env, user.id),
    tiers: TIERS.map((t) => tierView(t)), best,
  }, request, env, { headers: cacheHeaders(true) });
}

/* PUT /rating/public { on: boolean } -> { public } */
export async function setPublic(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Request too large.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_request", "Send on: true or on: false.");
  await ensureDefaults(env);
  await env.DB.batch([
    setOptOut(env, user.id, "rating", !body.on),
    env.DB.prepare(`DELETE FROM rating_public WHERE user_id = ?`).bind(user.id),
  ]);
  return json({ public: body.on }, request, env);
}

/* GET /rating?season= -> { season, current, entries: [{ rank, handle, points, texts, tier }], tiers }
   Only people whose switch is on (it starts on) are listed, and only they are counted
   for a place. Higher first; the earlier rating first on a tie. */
export async function board(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const session = await authenticate(request, env, ctx);
  if (!session) await limitClient(env, request);
  const nowMs = Date.now();
  const season = seasonParam(new URL(request.url), nowMs);
  await ensureDefaults(env);
  const rows = await env.DB.prepare(
    `SELECT u.handle, r.points, r.texts
       FROM ratings r JOIN users u ON u.id = r.user_id
      WHERE r.season = ? AND ${notOptedOut("r.user_id", "rating")} ORDER BY r.points DESC, r.at LIMIT ?`,
  ).bind(season, BOARD_SIZE).all<{ handle: string; points: number; texts: number }>();
  const entries = (rows.results ?? []).map((r, i) => ({
    rank: i + 1, handle: r.handle, points: r.points, texts: r.texts, tier: tierView(tierOf(r.points, r.texts)),
  }));
  return json({
    season, current: season === seasonOf(nowMs), entries, tiers: TIERS.map((t) => tierView(t)),
  }, request, env, { headers: boardHeaders(!!session) });
}

/* A person's rating and tier for their public profile: null while the
   switch is off, and null with no rated text this season, since the
   switch starts on for everyone and a page should not say "no rating"
   for someone who never typed one. */
export async function publicRating(env: Env, userId: string, nowMs = Date.now()) {
  if (!(await isPublic(env, userId))) return null;
  const season = seasonOf(nowMs) as string;
  const { points, texts } = await seasonRating(env, userId, season);
  if (!texts) return null;
  return { season, points, texts, tier: tierView(tierOf(points, texts)) };
}

/* DELETE /lb/me removes the rating with the runs it was worked from. */
export async function deleteRatingRows(env: Env, userId: string): Promise<void> {
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM rating_texts WHERE user_id = ?`).bind(userId),
    env.DB.prepare(`DELETE FROM ratings WHERE user_id = ?`).bind(userId),
  ]);
}
