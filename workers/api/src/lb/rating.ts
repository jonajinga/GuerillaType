import { mayShowSql } from "../social/holds.js";
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { HANDLE_RE, boardHeaders, cacheHeaders, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { FLAG_PREFIX } from "../../../../lib/og/flags.js";
import {
  BEST_RUNS, D_MAX, D_MIN, blendDifficulty, isFreshBoard, isSeason, isShortBoard, kindOf, observeDifficulty, placeText,
  priorOf, countedRuns, ratingOf, ratingByDay, raceKindOf, runPoints, seasonOf, textKey,
} from "../../../../src/assets/js/engine/rating.js";
import { boardLang, boardSpec, periodEnd, periodOf, periodStart, rankedText, shiftPeriod } from "../../../../src/assets/js/engine/ranked.js";
import { TICKET_TTL_MS } from "./ticket.js";
import { ensureDefaults, notOptedOut, optedOut, setOptOut } from "../social/defaults.js";
import type { Env } from "../env.js";

/* The rating (release 37, rebuilt in release 578; plans/rating-and-competition.md, P1).

   The rating is worked out only from runs this Worker replayed and
   accepted on a rated board: POST /lb/submit calls recordRated after its
   own verdict, with its own numbers, and the desk's Clear does the same
   for a run that waited for review. The rules are in engine/rating.js,
   shared with the browser.

   Each rated run is kept in rating_runs, one row per season, person and
   text (its best run), with its points: net speed x the text's
   difficulty x the length factor. The person's rating, the sum of their
   best 250 runs weighted by place, is kept in ratings so the season's
   list is one indexed read.

   Show my rating starts on (social/defaults.ts); turned off, the Rating
   page's list and the public profile leave the person out. */

const BOARD_SIZE = 100;
/* The first season. Nothing before it can exist. */
const FIRST_SEASON = "2026-Q4";
/* The best runs the Rating page lists for the person. */
const BEST_SHOWN = 10;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/* One accepted run, as recordRated takes it. chars is what stood at the
   end (the replay's correctChars); cursor how far into the text the run
   reached, for a fresh board's prior. */
export interface RatedRun {
  board: string; layout: string; text: string; wpm: number; acc: number;
  chars: number; cursor: number; nonce: string; startMs: number;
  /* A live race's or a duel's run is rated under its own kind, not its
     board's (recordRatedRace). */
  kind?: string;
}

/* The difficulty a run is worked out with, and its own prior: a fixed
   text's kept difficulty (its prior until results teach it), or for a
   fresh board, the run's own prior times the board's factor. A text seen
   for the first time is written with its prior. */
async function difficultyOf(env: Env, board: string, text: string, key: string, cursor: number, nowMs: number) {
  const lang = boardLang(board);
  if (isFreshBoard(board)) {
    const reached = Array.from(text).slice(0, Math.max(1, cursor)).join("");
    const prior = priorOf(reached, lang);
    const row = await env.DB.prepare(`SELECT d FROM text_difficulty WHERE key = ?`).bind(`b:${board}`).first<{ d: number }>();
    const k = row && row.d > 0 ? row.d : 1;
    return { prior, d: clamp(prior * k, D_MIN, D_MAX) };
  }
  const row = await env.DB.prepare(`SELECT prior, d FROM text_difficulty WHERE key = ?`).bind(key).first<{ prior: number; d: number }>();
  if (row) return { prior: row.prior, d: row.d };
  const prior = priorOf(text, lang);
  await env.DB.prepare(
    `INSERT INTO text_difficulty (key, prior, n, observed, d, updated) VALUES (?, ?, 0, NULL, ?, ?) ON CONFLICT (key) DO NOTHING`,
  ).bind(key, prior, clamp(prior, D_MIN, D_MAX), new Date(nowMs).toISOString()).run();
  return { prior, d: clamp(prior, D_MIN, D_MAX) };
}

/* What a run of a fixed text is worth, by the rating's own measure, for
   someone with no account (a guest in a competition, comp/competitions.ts):
   the text's kept difficulty and the same formula. No run is kept. */
export async function pointsOfFixed(env: Env, board: string, text: string, wpm: number, chars: number, nowMs: number): Promise<number> {
  const { d } = await difficultyOf(env, board, text, textKey(text), chars, nowMs);
  return runPoints({ wpm, d, chars });
}

/* The key a run's text is kept under: the words of a fixed text, or the
   ticket's nonce for a fresh board, where every run is its own text. */
const runKey = (board: string, text: string, nonce: string) => (isFreshBoard(board) ? `r${nonce}` : textKey(text));

/* The runs of a fresh board one person keeps in a season: as many as
   can count, since a run of the same board never outranks a better one
   (the board's factor multiplies them all alike). */
const keptOfBoard = (board: string) => (isShortBoard(board) ? 15 : 75);

/* Writes one run, keeping only the best run of each text. Returns
   whether the row moved, and the run's points. */
async function putRun(env: Env, userId: string, r: RatedRun, nowMs: number, at: string) {
  const kind = r.kind ?? kindOf(r.board);
  if (!kind) return null;
  const season = seasonOf(r.startMs) as string;
  const key = runKey(r.board, r.text, r.nonce);
  const { prior, d } = await difficultyOf(env, r.board, r.text, key, r.cursor, nowMs);
  const points = runPoints({ wpm: r.wpm, d, chars: r.chars });
  const w = await env.DB.prepare(
    `INSERT INTO rating_runs (season, user_id, text_key, kind, board, layout, wpm, acc, chars, prior, d, points, at)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
     ON CONFLICT (season, user_id, text_key) DO UPDATE SET
       kind = excluded.kind, board = excluded.board, layout = excluded.layout, wpm = excluded.wpm, acc = excluded.acc,
       chars = excluded.chars, prior = excluded.prior, d = excluded.d, points = excluded.points, at = excluded.at
     WHERE excluded.points > rating_runs.points`,
  ).bind(season, userId, key, kind, r.board, r.layout || "", r.wpm, r.acc || 0, Math.max(0, Math.round(r.chars)),
    prior, d, points, at, userId).run();
  const improved = (w.meta.changes ?? 0) > 0;
  if (improved && isFreshBoard(r.board)) {
    await env.DB.prepare(
      `DELETE FROM rating_runs WHERE season = ?1 AND user_id = ?2 AND board = ?3 AND text_key NOT IN
         (SELECT text_key FROM rating_runs WHERE season = ?1 AND user_id = ?2 AND board = ?3 ORDER BY points DESC, at LIMIT ?4)`,
    ).bind(season, userId, r.board, keptOfBoard(r.board)).run();
  }
  return { season, points, d, improved };
}

/* Works a person's rating out again from their runs and keeps it. The
   time is the moment the rating last changed, which breaks a tie. */
async function storeRating(env: Env, userId: string, season: string, at: string) {
  const s = await seasonRating(env, userId, season);
  if (!s.counted) {
    await env.DB.prepare(`DELETE FROM ratings WHERE season = ? AND user_id = ?`).bind(season, userId).run();
    return s;
  }
  await env.DB.prepare(
    `INSERT INTO ratings (season, user_id, points, texts, at)
     SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
     ON CONFLICT (season, user_id) DO UPDATE SET
       points = excluded.points, texts = excluded.texts,
       at = CASE WHEN ratings.points = excluded.points THEN ratings.at ELSE excluded.at END`,
  ).bind(season, userId, s.rating, s.counted, at, userId).run();
  return s;
}

/* Records one accepted run toward the season's rating. Returns the
   season's rating after it, or null when the board is not rated. A row
   is only written while the account exists. */
export async function recordRated(env: Env, userId: string, r: RatedRun, nowMs: number) {
  if (!(r.kind ?? kindOf(r.board))) return null;
  /* A season is frozen at its close (release 580): a run whose ticket
     began in a season already closed counts for nothing. */
  const season = seasonOf(r.startMs) as string;
  if (season !== seasonOf(nowMs) && (await isClosed(env, season))) return null;
  const at = new Date(nowMs).toISOString();
  /* The rating before this run, for the results card's line "+14 to your
     rating, your 12th best run" (plans/race-and-replay-polish.md, S1). */
  const before = await env.DB.prepare(`SELECT points FROM ratings WHERE season = ? AND user_id = ?`)
    .bind(seasonOf(r.startMs), userId).first<{ points: number }>();
  const put = await putRun(env, userId, r, nowMs, at);
  if (!put) return null;
  const s = put.improved ? await storeRating(env, userId, put.season, at) : await seasonRating(env, userId, put.season);
  const p = await placeOf(env, userId, put.season);
  /* The run's place among the person's runs this season, by points: only
     while it is kept (a better run of the same text keeps its place, and
     a fresh board keeps only its best runs). */
  const kept = put.improved ? await env.DB.prepare(
    `SELECT 1 + (SELECT COUNT(*) FROM rating_runs WHERE season = ?1 AND user_id = ?2 AND points > ?4) AS place
       FROM rating_runs WHERE season = ?1 AND user_id = ?2 AND text_key = ?3`,
  ).bind(put.season, userId, runKey(r.board, r.text, r.nonce), put.points).first<{ place: number }>() : null;
  return {
    season: put.season, points: s.rating, runs: s.counted, runPoints: put.points, d: Math.round(put.d * 100) / 100,
    improved: put.improved, place: p.place, of: p.of, placeText: placeText(p.place, p.of),
    added: Math.max(0, s.rating - (before?.points ?? 0)), runPlace: kept ? kept.place : null,
  };
}

/* A counted run of a live race or a friends' duel (P5; plans/rating-and-
   competition.md, Decisions, 7): the same points as any run, net speed x
   the text's difficulty x the length factor, with no bonus for a win. It
   is rated only on a text a board rates (raceKindOf), and only after the
   Worker replayed the run's keystrokes and accepted it (social/replay.ts
   checkedRun), which every caller has done. A fixed text, a quote or the
   Daily, is kept under the text's own key, so it counts once by its best
   run whether it was raced or typed on its board; a fresh text (50
   words) is its own text each time. `id` names the race or the duel, so
   a run is one row. A guest has no account and is never rated. Never
   throws: a run's result does not wait on its rating. */
export async function recordRatedRace(
  env: Env, userId: string, r: { board: string; seed: number; text?: string | null; wpm: number; acc: number; chars: number; id: string },
  nowMs = Date.now(),
) {
  try {
    if (!userId || !raceKindOf(r.board)) return null;
    const text = r.text || rankedText(r.board, r.seed);
    return await recordRated(env, userId, {
      board: r.board, layout: "", text, wpm: r.wpm, acc: r.acc, chars: r.chars, cursor: r.chars, nonce: r.id, startMs: nowMs,
      kind: "races",
    }, nowMs);
  } catch (e) {
    console.error("[guerillatype-api] a raced run was not rated", e);
    return null;
  }
}

/* A removed race run or duel run leaves the rating (lb/reported.ts): the
   person's raced rows on the run's text and speed, in any season. The
   stored rating is worked again at the next recompute, which reads only
   the rows that remain. */
export async function removeRatedRace(
  env: Env, userId: string, r: { board: string; seed: number; text?: string | null; wpm: number; id: string },
) {
  if (!raceKindOf(r.board)) return;
  const key = runKey(r.board, r.text || rankedText(r.board, r.seed), r.id);
  await env.DB.prepare(`DELETE FROM rating_runs WHERE user_id = ? AND kind = 'races' AND text_key = ? AND ABS(wpm - ?) < 0.01`)
    .bind(userId, key, r.wpm).run();
}

/* A season's rating from the person's runs, worked out again each time. */
async function seasonRating(env: Env, userId: string, season: string) {
  const { results } = await env.DB.prepare(
    `SELECT kind, board, points, wpm, acc, at FROM rating_runs WHERE season = ? AND user_id = ? ORDER BY points DESC`,
  ).bind(season, userId).all<{ kind: string; board: string; points: number; wpm: number; acc: number; at: string }>();
  const runs = (results ?? []).map((x) => ({ ...x, short: isShortBoard(x.board) }));
  const out = ratingOf(runs);
  return { ...out, runs, best: runs.slice(0, BEST_SHOWN).map((x) => ({ board: x.board, kind: x.kind, points: x.points, wpm: x.wpm, at: x.at })) };
}

/* A person's place in a season among everyone with a rating then, shown
   or not (a count names nobody): a closed season's as it was kept, this
   season's counted now. Higher first; the earlier rating first on a tie. */
async function placeOf(env: Env, userId: string, season: string): Promise<{ place: number | null; of: number }> {
  const row = await env.DB.prepare(
    `SELECT r.place, r.place_of,
       (SELECT COUNT(*) FROM ratings o WHERE o.season = r.season AND o.points > 0) AS n,
       1 + (SELECT COUNT(*) FROM ratings o WHERE o.season = r.season AND o.points > 0
              AND (o.points > r.points OR (o.points = r.points AND o.at < r.at))) AS live
       FROM ratings r WHERE r.season = ? AND r.user_id = ? AND r.points > 0`,
  ).bind(season, userId).first<{ place: number | null; place_of: number | null; n: number; live: number }>();
  if (!row) {
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ratings WHERE season = ? AND points > 0`).bind(season).first<{ n: number }>();
    return { place: null, of: n?.n ?? 0 };
  }
  if (row.place && row.place_of) return { place: row.place, of: row.place_of };
  return { place: row.live, of: row.n };
}

/* The season a request names: this season when none is named, else a
   season that has begun, from the first. */
export function seasonParam(url: URL, nowMs: number): string {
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
   switch off. */
async function isPublic(env: Env, userId: string): Promise<boolean> {
  return !(await optedOut(env, userId, "rating"));
}

/* GET /rating/me?season= -> { season, current, points, runs, full, place, of, placeText, kinds, best, line, public }
   `line` is the season's rating by day (engine/rating.js, ratingByDay), from the runs already read. */
export async function mine(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  const nowMs = Date.now();
  const season = seasonParam(new URL(request.url), nowMs);
  const s = await seasonRating(env, user.id, season);
  const p = await placeOf(env, user.id, season);
  return json({
    season, current: season === seasonOf(nowMs), points: s.rating, runs: s.counted, full: BEST_RUNS,
    place: p.place, of: p.of, placeText: placeText(p.place ?? 0, p.of), kinds: s.kinds, best: s.best,
    line: ratingByDay(s.runs),
    public: await isPublic(env, user.id),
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
  await setOptOut(env, user.id, "rating", !body.on).run();
  return json({ public: body.on }, request, env);
}

const ratingEntry = (r: { rank: number; handle: string; points: number; texts: number }) =>
  ({ rank: r.rank, handle: r.handle, points: r.points, runs: r.texts });

/* The rows around one person on the season's list, for GET /lb/find
   (lb/find.ts): the two places above, theirs and the two below, as the
   list draws them. A place is counted among everyone with a rating, as the
   list counts it, but a person who turned Show my rating off is not listed,
   so they are not found and their row is left out of the four around. The
   viewer's blocked people are left out and the places stay. */
export async function ratingAround(env: Env, season: string, userId: string, hide: Set<string>) {
  await ensureDefaults(env);
  const placed = `WITH x AS (
      SELECT r.user_id, r.points, r.texts, ROW_NUMBER() OVER (ORDER BY r.points DESC, r.at) AS rank
        FROM ratings r WHERE r.season = ?1 AND r.points > 0)`;
  const at = `(SELECT rank FROM x WHERE user_id = ?2)`;
  const { results } = await env.DB.prepare(
    `${placed} SELECT x.user_id, u.handle, x.points, x.texts, x.rank FROM x JOIN users u ON u.id = x.user_id
      WHERE x.rank BETWEEN ${at} - 2 AND ${at} + 2 AND ${notOptedOut("x.user_id", "rating")} ORDER BY x.rank`,
  ).bind(season, userId).all<{ user_id: string; handle: string; points: number; texts: number; rank: number }>();
  const rows = results ?? [];
  const own = rows.find((r) => r.user_id === userId);
  if (!own) return null;
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ratings WHERE season = ? AND points > 0`).bind(season).first<{ n: number }>();
  return { rank: own.rank, entries: rows.filter((r) => !hide.has(r.user_id)).map(ratingEntry), total: n?.n ?? 0 };
}

/* GET /rating?season= -> { season, current, of, entries: [{ rank, handle, points, runs }] }
   Only people whose switch is on (it starts on) are listed; a place is
   counted among everyone with a rating that season, as /rating/me
   counts it. Higher first; the earlier rating first on a tie. Signed in,
   the people you blocked are left out and the places stay the list's, as
   on every other board; the answer is then private (boardHeaders). */
export async function board(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const session = await authenticate(request, env, ctx);
  if (!session) await limitClient(env, request);
  const nowMs = Date.now();
  const season = seasonParam(new URL(request.url), nowMs);
  await ensureDefaults(env);
  const hide = new Set<string>();
  if (session) {
    const blocked = await env.DB.prepare(`SELECT blocked_id FROM blocks WHERE user_id = ?`).bind(session.user.id).all<{ blocked_id: string }>();
    for (const b of blocked.results ?? []) hide.add(b.blocked_id);
  }
  const rows = await env.DB.prepare(
    `SELECT x.user_id, u.handle, x.points, x.texts, x.rank FROM
       (SELECT r.user_id, r.points, r.texts, ROW_NUMBER() OVER (ORDER BY r.points DESC, r.at) AS rank
          FROM ratings r WHERE r.season = ? AND r.points > 0) x
       JOIN users u ON u.id = x.user_id
      WHERE ${notOptedOut("x.user_id", "rating")} ORDER BY x.rank LIMIT ?`,
  ).bind(season, BOARD_SIZE + hide.size).all<{ user_id: string; handle: string; points: number; texts: number; rank: number }>();
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ratings WHERE season = ? AND points > 0`).bind(season).first<{ n: number }>();
  const entries = (rows.results ?? []).filter((r) => !hide.has(r.user_id)).slice(0, BOARD_SIZE).map(ratingEntry);
  /* The season before this one, while it can be asked for (release 580):
     the page's Last season. */
  const before = shiftPeriod(seasonOf(nowMs) as string, -1) as string;
  return json({
    season, current: season === seasonOf(nowMs), of: n?.n ?? 0, entries, previous: before >= FIRST_SEASON ? before : null,
  }, request, env, { headers: boardHeaders(!!session) });
}

/* A person's rating for their public profile: null while the switch is
   off, and null with no rated run this season, since the switch starts
   on for everyone and a page should not say "no rating" for someone who
   never typed one. */
export async function publicRating(env: Env, userId: string, nowMs = Date.now()) {
  if (!(await isPublic(env, userId))) return null;
  const season = seasonOf(nowMs) as string;
  const row = await env.DB.prepare(`SELECT points, texts FROM ratings WHERE season = ? AND user_id = ? AND points > 0`)
    .bind(season, userId).first<{ points: number; texts: number }>();
  if (!row) return null;
  const p = await placeOf(env, userId, season);
  const s = await seasonRating(env, userId, season);
  const out: Record<string, unknown> = {
    season, points: row.points, runs: row.texts, place: p.place, of: p.of, placeText: placeText(p.place ?? 0, p.of),
    kinds: s.kinds,
  };
  /* The mean accuracy of the runs that count, to a tenth. */
  const accs = countedRuns(s.runs).map((r: { acc: number }) => r.acc).filter((a: number) => a > 0);
  if (accs.length) out.acc = Math.round((accs.reduce((a: number, b: number) => a + b, 0) / accs.length) * 10) / 10;
  /* The season's best run (rows come highest points first). */
  const top = s.runs[0];
  if (top) {
    const best: Record<string, unknown> = {
      points: Math.round(top.points * 10) / 10, kind: top.kind, board: top.board,
      wpm: Math.round(top.wpm * 10) / 10, day: top.at.slice(0, 10),
    };
    /* Its replay, only while the board kept a proof of that same run. */
    const proof = await env.DB.prepare(
      `SELECT period FROM lb_entries WHERE user_id = ? AND board = ? AND proof_key IS NOT NULL AND ABS(wpm - ?) < 0.01 ORDER BY at DESC LIMIT 1`,
    ).bind(userId, top.board, top.wpm).first<{ period: string }>();
    if (proof) best.proof = { board: top.board, period: proof.period };
    out.best = best;
  }
  const flag = await flagPlace(env, userId, season);
  if (flag) out.flag = flag;
  return out;
}

/* A person's place among those flying the same flag: the Performance
   card's place by flag, which reads the same rows as the Flags board
   (plans/race-and-replay-polish.md, S3). It counts flags and never
   countries. A flag shows by the rule of social/codename-flag.ts (worn,
   and held once the account has a purse), and people who turned Show my
   rating off are not counted. Like codename-flag.ts, it never fails the
   profile: a missing column or table leaves the flag out. */
async function flagPlace(env: Env, userId: string, season: string): Promise<{ cc: string; place: number; of: number } | null> {
  try {
    await ensureDefaults(env);
    const shows = (u: string) => `u.flag IS NOT NULL AND u.flag <> '' AND ${mayShowSql(`${u}.id`, `'${FLAG_PREFIX}' || u.flag`)}`;
    const me = await env.DB.prepare(`SELECT u.flag AS flag FROM users u WHERE u.id = ? AND ${shows("u")}`).bind(userId).first<{ flag: string }>();
    if (!me) return null;
    const { results } = await env.DB.prepare(
      `SELECT x.user_id AS id FROM ratings x JOIN users u ON u.id = x.user_id
        WHERE x.season = ? AND x.points > 0 AND u.flag = ? AND ${shows("u")} AND ${notOptedOut("x.user_id", "rating")}
        ORDER BY x.points DESC, x.at`,
    ).bind(season, me.flag).all<{ id: string }>();
    const ids = (results ?? []).map((r) => r.id);
    const at = ids.indexOf(userId);
    if (at < 0) return null;
    return { cc: me.flag, place: at + 1, of: ids.length };
  } catch {
    return null;
  }
}

/* GET /rating/of?h=<handle>&h=<handle> -> { season, ratings: { [handle]: points } }
   This is what the race lobby, race results and duel results read to
   show a rating beside each codename (P2). Show my rating off hides it
   there as everywhere: anyone off, unrated or unknown is simply absent. */
export async function ratingsOf(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const session = await authenticate(request, env, ctx);
  if (!session) await limitClient(env, request);
  const url = new URL(request.url);
  const asked = [...new Set(url.searchParams.getAll("h").flatMap((h) => h.split(",")).map((h) => h.trim()).filter(Boolean))];
  if (asked.length > 12) throw new HttpError(400, "too_many", "Ask for at most 12 codenames.");
  const handles = asked.filter((h) => HANDLE_RE.test(h));
  const season = seasonOf(Date.now()) as string;
  const ratings: Record<string, number> = {};
  if (handles.length) {
    await ensureDefaults(env);
    const { results } = await env.DB.prepare(
      `SELECT u.handle, x.points FROM ratings x JOIN users u ON u.id = x.user_id
        WHERE x.season = ? AND x.points > 0 AND u.handle IN (${handles.map(() => "?").join(", ")}) AND ${notOptedOut("x.user_id", "rating")}`,
    ).bind(season, ...handles).all<{ handle: string; points: number }>();
    for (const r of results ?? []) ratings[r.handle] = r.points;
  }
  return json({ season, ratings }, request, env, { headers: boardHeaders(!!session) });
}

/* DELETE /lb/me removes the rating with the runs it was worked from. */
export async function deleteRatingRows(env: Env, userId: string): Promise<void> {
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM rating_runs WHERE user_id = ?`).bind(userId),
    env.DB.prepare(`DELETE FROM ratings WHERE user_id = ?`).bind(userId),
  ]);
}

/* ---- Filling this season from the boards ---- */

interface EntryRow {
  board: string; user_id: string; wpm: number; acc: number; ms: number; seed: number;
  layout: string | null; at: string; proof_key: string | null;
}

/* The ticket's nonce a proof was kept under (lb/routes.ts:
   u/<user>/lb/<board>/<nonce>.bin), so a run filled from the boards and
   the same run recorded when it was posted are one row. */
const nonceOf = (proofKey: string | null, board: string, at: string) => {
  const m = proofKey ? /\/([^/]+)\.bin$/.exec(proofKey) : null;
  return m ? m[1]! : `${board}:${at}`;
};

/* The season's runs already on the boards count toward the rating
   (plans/rating-and-competition.md, Decisions, 1): every best that
   stands on a rated board, typed this season, is recorded as a run would
   be, its text rebuilt from the board and the seed. Run once per job
   name, in the hourly sweep; a release that rates more boards names a
   new job. The board kept only each period's best, so a run that was
   beaten there is not found. */
export async function fillSeasonFromBoards(env: Env, job: string, nowMs = Date.now()): Promise<number | null> {
  const at = new Date(nowMs).toISOString();
  const claim = await env.DB.prepare(`INSERT INTO rating_jobs (job, at) VALUES (?, ?) ON CONFLICT (job) DO NOTHING`).bind(job, at).run();
  if ((claim.meta?.changes ?? 0) === 0) return null;
  const season = seasonOf(nowMs) as string;
  const from = new Date(periodStart(season)!).toISOString();
  const to = new Date(periodEnd(season)!).toISOString();
  const { results } = await env.DB.prepare(
    `SELECT board, user_id, wpm, acc, ms, seed, layout, at, proof_key FROM lb_entries
      WHERE at >= ? AND at < ? AND instr(board, '~') = 0`,
  ).bind(from, to).all<EntryRow>();
  const users = new Set<string>();
  let n = 0;
  for (const e of results ?? []) {
    if (!kindOf(e.board)) continue;
    const spec = boardSpec(e.board);
    let text: string;
    try { text = rankedText(e.board, e.seed); } catch { continue; }
    const length = Array.from(text).length;
    /* A board kept no count of characters. A fixed text was typed to its
       end; a fresh board's run typed about its speed's worth. */
    const typed = isFreshBoard(e.board) && spec && spec.mode === "time"
      ? Math.min(length, Math.round(e.wpm * 5 * (e.ms / 60000)))
      : length;
    const put = await putRun(env, e.user_id, {
      board: e.board, layout: e.layout || "", text, wpm: e.wpm, acc: e.acc, chars: typed, cursor: typed,
      nonce: nonceOf(e.proof_key, e.board, e.at), startMs: Date.parse(e.at),
    }, nowMs, e.at);
    if (put) users.add(e.user_id);
    if (put && put.improved) n++;
  }
  for (const u of users) await storeRating(env, u, season, at);
  /* A rating kept by the rule before release 578 that no run fills
     again is left out, rather than shown by the old rule. */
  await env.DB.prepare(
    `DELETE FROM ratings WHERE season = ? AND NOT EXISTS (SELECT 1 FROM rating_runs x WHERE x.season = ratings.season AND x.user_id = ratings.user_id)`,
  ).bind(season).run();
  return n;
}

/* ---- Each Monday, and at a season's close (release 580) ---- */

/* Statements a D1 batch takes at once, kept well under its limits. */
const CHUNK = 80;
async function inChunks(env: Env, stmts: D1PreparedStatement[]) {
  for (let i = 0; i < stmts.length; i += CHUNK) await env.DB.batch(stmts.slice(i, i + CHUNK));
}

const isClosed = async (env: Env, season: string) =>
  !!(await env.DB.prepare(`SELECT 1 FROM rating_jobs WHERE job = ?`).bind(`close-${season}`).first());

interface SeasonRun {
  user_id: string; text_key: string; board: string; wpm: number; chars: number; prior: number; d: number; points: number;
}

/* Works a season out again with what its results say (the plan,
   "Calibrated by results"): each text's difficulty, and each fresh
   board's factor, from the runs of everyone with five rated runs or
   more; then every run's points, and every rating. Between Mondays a
   rating moves only by new runs (Decisions, 2). */
export async function recomputeSeason(env: Env, season: string, nowMs = Date.now()): Promise<{ runs: number; texts: number; people: number }> {
  const at = new Date(nowMs).toISOString();
  const { results } = await env.DB.prepare(
    `SELECT user_id, text_key, board, wpm, chars, prior, d, points FROM rating_runs WHERE season = ?`,
  ).bind(season).all<SeasonRun>();
  const runs = results ?? [];
  const unitOf = (r: SeasonRun) => (isFreshBoard(r.board) ? `b:${r.board}` : r.text_key);
  const seen = observeDifficulty(runs.map((r) => ({
    user: r.user_id, unit: unitOf(r), fresh: isFreshBoard(r.board), wpm: r.wpm, prior: r.prior, d: r.d,
  })));
  /* Each unit's difficulty: a fixed text's from its prior, a fresh
     board's factor from 1. */
  const priors = new Map<string, number>();
  for (const r of runs) if (!priors.has(unitOf(r))) priors.set(unitOf(r), isFreshBoard(r.board) ? 1 : r.prior);
  const dOf = new Map<string, number>();
  const writes: D1PreparedStatement[] = [];
  for (const [unit, prior] of priors) {
    const o = seen.get(unit);
    const d = blendDifficulty(prior, o ? o.n : 0, o ? o.observed : NaN);
    dOf.set(unit, d);
    writes.push(env.DB.prepare(
      `INSERT INTO text_difficulty (key, prior, n, observed, d, updated) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (key) DO UPDATE SET prior = excluded.prior, n = excluded.n, observed = excluded.observed, d = excluded.d, updated = excluded.updated`,
    ).bind(unit, prior, o ? o.n : 0, o ? o.observed : null, d, at));
  }
  const people = new Set<string>();
  for (const r of runs) {
    const unit = unitOf(r);
    const d = isFreshBoard(r.board) ? clamp(r.prior * dOf.get(unit)!, D_MIN, D_MAX) : dOf.get(unit)!;
    const points = runPoints({ wpm: r.wpm, d, chars: r.chars });
    people.add(r.user_id);
    if (points === r.points && Math.abs(d - r.d) < 1e-9) continue;
    writes.push(env.DB.prepare(`UPDATE rating_runs SET d = ?, points = ? WHERE season = ? AND user_id = ? AND text_key = ?`)
      .bind(d, points, season, r.user_id, r.text_key));
  }
  await inChunks(env, writes);
  for (const u of people) await storeRating(env, u, season, at);
  /* Someone whose every run was removed after a report (lb/reported.ts)
     has no rows left to work a rating from, and so none. */
  await env.DB.prepare(
    `DELETE FROM ratings WHERE season = ? AND NOT EXISTS (SELECT 1 FROM rating_runs x WHERE x.season = ratings.season AND x.user_id = ratings.user_id)`,
  ).bind(season).run();
  return { runs: runs.length, texts: priors.size, people: people.size };
}

/* The Monday recompute: in the first sweep of each UTC week once the
   longest ticket of last week has expired, as the weekly leagues place
   (lb/leagues.ts), once a week. */
export async function weeklyRecompute(env: Env, nowMs = Date.now()) {
  const week = periodOf("week", nowMs) as string;
  const since = nowMs - periodStart(week)!;
  if (since < TICKET_TTL_MS || since >= 24 * 3600_000) return null;
  const claim = await env.DB.prepare(`INSERT INTO rating_jobs (job, at) VALUES (?, ?) ON CONFLICT (job) DO NOTHING`)
    .bind(`recompute-${week}`, new Date(nowMs).toISOString()).run();
  if ((claim.meta?.changes ?? 0) === 0) return null;
  return recomputeSeason(env, seasonOf(nowMs) as string, nowMs);
}

/* A season's close: once the longest ticket begun in it has expired, it
   is worked out a last time and frozen, with each person's place kept
   (Decisions, 2). Nothing changes it after. */
export async function closeRatingSeason(env: Env, nowMs = Date.now()) {
  const now = seasonOf(nowMs) as string;
  if (nowMs - periodStart(now)! < TICKET_TTL_MS) return null;
  const season = shiftPeriod(now, -1) as string;
  if (season < FIRST_SEASON) return null;
  const claim = await env.DB.prepare(`INSERT INTO rating_jobs (job, at) VALUES (?, ?) ON CONFLICT (job) DO NOTHING`)
    .bind(`close-${season}`, new Date(nowMs).toISOString()).run();
  if ((claim.meta?.changes ?? 0) === 0) return null;
  await recomputeSeason(env, season, nowMs);
  const { results } = await env.DB.prepare(
    `SELECT user_id, ROW_NUMBER() OVER (ORDER BY points DESC, at) AS place FROM ratings WHERE season = ? AND points > 0`,
  ).bind(season).all<{ user_id: string; place: number }>();
  const rows = results ?? [];
  await inChunks(env, rows.map((r) => env.DB.prepare(`UPDATE ratings SET place = ?, place_of = ? WHERE season = ? AND user_id = ?`)
    .bind(r.place, rows.length, season, r.user_id)));
  return rows.length;
}
