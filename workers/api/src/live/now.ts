import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitUser, readJsonObject } from "../social/common.js";
import { ensureDefaults, notOptedOut, optedOut } from "../social/defaults.js";
import { ensureOpenDuels } from "../social/open-duels.js";
import { picturesFor } from "../social/pictures.js";
import { withRanks } from "../social/ranks.js";
import { randomInvite } from "../../../../src/assets/js/social/invites.js";
import { toBase64Url } from "../../../../src/assets/js/share/codec.js";
import { spendDaily } from "./limits.js";
import { ensureRacePast, pastOf } from "./past.js";
import type { Env } from "../env.js";

/* Race now (release 540; plans/races-more.md, change 3, which was L8).

   One press races people near your speed, whoever is on the site. Four
   seats. Real people take seats first; every seat still empty is a
   recording: a real counted run on the same text, played from its kept
   keystroke log, and marked as a recording wherever it shows.

     POST /live/now { wpm? } -> { code, joined, startsAt }
       Joins the waiting Race now nearest your speed, if one starts more
       than a second and a half from now and has a seat; otherwise makes
       one, which starts by itself WAIT_MS from now (live/room.ts, the
       lobby alarm). Your speed is the average of your last ten ranked
       runs the service kept; with none, the browser's own average, which
       is used for matching only.
     GET /live/now/<code> -> { board, seed, startsAt, recs: [{ handle, pic,
       rankNo, wpm, acc, ms, log }], past? }
       The recordings of a Race now, with their logs, for anyone signed in.
       A race of a past race (release 546, past.ts) adds `past`, { day,
       hidden }: the day that race ended and how many racers are left out.

   The text and the recordings. The service keeps the keystroke log of
   every counted leaderboard run (lb_entries.proof_key, in the SYNC
   bucket), with the seed of its text. Every such run on today's Daily, or
   on a words board of 10, 25 or 50 in the last 30 days, is a candidate,
   unless its owner turned off Post my runs to the boards (`boards`) or,
   for the Daily, Let others duel my daily run (`daily_duel`), or a block
   stands between the two. The candidates are grouped by their text
   (board and seed); the text with the most runs within the band of your
   speed wins, then the wide band, then the nearest; a text you have a
   run on yourself is skipped. Up to RECS of its runs, the nearest to your
   speed, one for each person, are the recordings. With no candidate at
   all, the race is on a fresh 25-word text with no recordings.

   The band is 15 percent of your speed, at least 6 wpm either way; the
   wide band, 30 percent. Race now spends one of the day's RACE_NOW_DAILY
   (50, a var) and none of the rooms a person may open. */

export const SEATS = 4;
export const WAIT_MS = 10_000;
export const RECS = 3;
export const BAND = 0.15, BAND_WIDE = 0.30, BAND_MIN = 6;
export const DEFAULT_NOW_DAILY = 50;
const JOIN_MARGIN_MS = 1_500;
const DAY_MS = 86_400_000;
const BOARDS = ["daily", "words-10", "words-25", "words-50"];

const CREATE = `CREATE TABLE IF NOT EXISTS race_now (
  code TEXT PRIMARY KEY, board TEXT NOT NULL, seed INTEGER NOT NULL, wpm REAL,
  made_at TEXT NOT NULL, starts_at INTEGER NOT NULL, recs TEXT NOT NULL) WITHOUT ROWID`;
let made = false;
export async function ensureRaceNow(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([env.DB.prepare(CREATE), env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_race_now_starts ON race_now(starts_at)`)]);
  made = true;
}

const nowCap = (env: Env) => {
  const n = Number(env.RACE_NOW_DAILY ?? DEFAULT_NOW_DAILY);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : DEFAULT_NOW_DAILY;
};
export const bandOf = (wpm: number, wide = false) => Math.max(BAND_MIN, wpm * (wide ? BAND_WIDE : BAND));
const roomOf = (env: Env, code: string) => env.RACE_ROOM!.get(env.RACE_ROOM!.idFromName(code));

export type Cand = { user_id: string; handle: string; board: string; seed: number; wpm: number; acc: number; ms: number; proof_key: string };
export type Rec = { user_id: string; handle: string; wpm: number; acc: number; ms: number; proof_key: string; race_id?: string };

/* The text and its recordings, from the candidates. Pure, for the tests. */
export function chooseText(cands: readonly Cand[], mine: readonly string[], wpm: number | null, max = RECS): { board: string; seed: number; recs: Rec[] } | null {
  const skip = new Set(mine);
  const groups = new Map<string, Cand[]>();
  for (const c of cands) {
    const k = `${c.board}:${c.seed}`;
    if (skip.has(k)) continue;
    (groups.get(k) || groups.set(k, []).get(k)!).push(c);
  }
  if (!groups.size) return null;
  const aim = wpm ?? (() => { const all = [...cands].map((c) => c.wpm).sort((a, b) => a - b); return all[Math.floor(all.length / 2)] ?? 40; })();
  const within = (list: Cand[], wide: boolean) => list.filter((c) => Math.abs(c.wpm - aim) <= bandOf(aim, wide)).length;
  const nearest = (list: Cand[]) => Math.min(...list.map((c) => Math.abs(c.wpm - aim)));
  const best = [...groups.values()].sort((a, b) =>
    within(b, false) - within(a, false) || within(b, true) - within(a, true) || nearest(a) - nearest(b) || a[0]!.board.localeCompare(b[0]!.board) || a[0]!.seed - b[0]!.seed)[0]!;
  const seen = new Set<string>();
  const recs: Rec[] = [];
  for (const c of [...best].sort((a, b) => Math.abs(a.wpm - aim) - Math.abs(b.wpm - aim) || a.handle.localeCompare(b.handle))) {
    if (seen.has(c.user_id) || recs.length >= max) continue;
    seen.add(c.user_id);
    recs.push({ user_id: c.user_id, handle: c.handle, wpm: c.wpm, acc: c.acc, ms: c.ms, proof_key: c.proof_key });
  }
  return { board: best[0]!.board, seed: best[0]!.seed, recs };
}

async function speedOf(env: Env, userId: string, hint: unknown): Promise<number | null> {
  const r = await env.DB.prepare(`SELECT AVG(w) AS w FROM (SELECT wpm AS w FROM lb_runs WHERE user_id = ? ORDER BY at DESC LIMIT 10)`).bind(userId).first<{ w: number | null }>().catch(() => null);
  if (r && typeof r.w === "number" && r.w > 0) return r.w;
  const h = Number(hint);
  return Number.isFinite(h) && h >= 5 && h <= 300 ? h : null;
}

/* POST /live/now */
export async function raceNow(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "That is too much to send.");
  if (Object.keys(body).some((k) => k !== "wpm")) throw new HttpError(400, "bad_request", "That is not a race.");
  await Promise.all([ensureRaceNow(env), ensureRacePast(env), ensureDefaults(env), ensureOpenDuels(env)]);
  const wpm = await speedOf(env, user.id, body.wpm);
  const now = Date.now();

  /* A Race now still waiting, nearest your speed, with a seat free. */
  const waiting = await env.DB.prepare(
    `SELECT code, wpm FROM race_now WHERE starts_at > ? AND NOT EXISTS (SELECT 1 FROM race_past p WHERE p.code = race_now.code) ORDER BY ABS(COALESCE(wpm, ?2) - ?2) LIMIT 5`,
  ).bind(now + JOIN_MARGIN_MS, wpm ?? 0).all<{ code: string; wpm: number | null }>();
  for (const w of waiting.results ?? []) {
    if (wpm !== null && w.wpm !== null && Math.abs(w.wpm - wpm) > bandOf(w.wpm, true)) continue;
    const blocked = await env.DB.prepare(
      `SELECT 1 FROM open_duels d JOIN blocks b ON (b.user_id = d.maker_id AND b.blocked_id = ?2) OR (b.user_id = ?2 AND b.blocked_id = d.maker_id) WHERE d.code = ?1 LIMIT 1`,
    ).bind(w.code, user.id).first();
    if (blocked) continue;
    const f = await roomOf(env, w.code).facts();
    if (f.open && f.seats < f.cap) {
      await spendDaily(env, "u:" + user.id, "race_now", nowCap(env), `You can press Race now ${nowCap(env)} times a day. Try again tomorrow.`);
      const row = await env.DB.prepare(`SELECT starts_at FROM race_now WHERE code = ?`).bind(w.code).first<{ starts_at: number }>();
      return json({ code: w.code, joined: true, startsAt: row?.starts_at ?? f.startsAt ?? now }, request, env, { headers: NO_STORE });
    }
  }

  await spendDaily(env, "u:" + user.id, "race_now", nowCap(env), `You can press Race now ${nowCap(env)} times a day. Try again tomorrow.`);
  const since = new Date(now - 30 * DAY_MS).toISOString();
  const today = new Date(now).toISOString().slice(0, 10);
  const marks = BOARDS.map((_, i) => `?${i + 4}`).join(", ");
  const cands = await env.DB.prepare(
    `SELECT e.user_id, u.handle, e.board, e.seed, e.wpm, e.acc, e.ms, e.proof_key FROM lb_entries e JOIN users u ON u.id = e.user_id
      WHERE e.proof_key IS NOT NULL AND e.user_id != ?1 AND e.board IN (${marks}) AND e.at >= ?2
        AND (e.board != 'daily' OR (e.period = ?3 AND ${notOptedOut("e.user_id", "daily_duel")}))
        AND ${notOptedOut("e.user_id", "boards")}
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = e.user_id) OR (b.user_id = e.user_id AND b.blocked_id = ?1))
      ORDER BY e.at DESC LIMIT 400`,
  ).bind(user.id, since, today, ...BOARDS).all<Cand>().catch(() => ({ results: [] as Cand[] }));
  const mineRows = await env.DB.prepare(`SELECT board, seed FROM lb_entries WHERE user_id = ? AND at >= ?`).bind(user.id, since).all<{ board: string; seed: number }>().catch(() => ({ results: [] as { board: string; seed: number }[] }));
  const pick = chooseText(cands.results ?? [], (mineRows.results ?? []).map((m) => `${m.board}:${m.seed}`), wpm)
    ?? { board: "words-25", seed: crypto.getRandomValues(new Uint32Array(1))[0]!, recs: [] };

  const startsAt = now + WAIT_MS;
  const code = await makeNowRoom(env, user.id, pick, wpm, startsAt, SEATS);
  return json({ code, joined: false, startsAt }, request, env, { headers: NO_STORE });
}

/* A room that starts by itself at `startsAt` on a fixed text, with its
   recordings: an open duel row to name it (unlisted, as a duel its maker
   has not typed), a race_now row, and the room. Shared with the daily
   race (daily-race.ts). */
export async function makeNowRoom(env: Env, makerId: string, pick: { board: string; seed: number; recs: Rec[] }, wpm: number | null, startsAt: number, seats: number, extra: D1PreparedStatement[] = [], codeOut?: (code: string) => D1PreparedStatement[]): Promise<string> {
  const now = Date.now();
  const watch = !(await optedOut(env, makerId, "live_watch"));
  const at = new Date(now).toISOString();
  const ends = new Date(Math.max(now, startsAt) + DAY_MS).toISOString();
  for (let i = 0; i < 5; i++) {
    const code = randomInvite();
    try {
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO open_duels (code, maker_id, board, seed, created_at, ends_at) VALUES (?, ?, ?, ?, ?, ?)`).bind(code, makerId, pick.board, pick.seed, at, ends),
        env.DB.prepare(`INSERT INTO race_now (code, board, seed, wpm, made_at, starts_at, recs) VALUES (?, ?, ?, ?, ?, ?, ?)`)
          .bind(code, pick.board, pick.seed, wpm, at, startsAt, JSON.stringify(pick.recs)),
        ...extra, ...(codeOut ? codeOut(code) : []),
      ]);
      await roomOf(env, code).open({ code, kind: "group", cap: seats, board: pick.board, maker: "u:" + makerId, watch, now: { seed: pick.seed, startsAt } });
      return code;
    } catch (e) {
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
    }
  }
  throw new HttpError(503, "busy", "A race could not be made just now. Try again.");
}

/* The recordings of a room, as `viewerId` may see them ("" for someone
   signed out), with their logs: for Race now's own route and for the
   replay of the race (routes.ts, release 559), so a replay plays every
   seat. null when the room was not a Race now. */
export type RecOut = { handle: string | null; pic: string | null; wpm: number; acc: number; ms: number; log: string };
export async function recordingsOf(env: Env, viewerId: string, code: string): Promise<{ row: { board: string; seed: number; starts_at: number }; recs: RecOut[]; dropped: number } | null> {
  await ensureRaceNow(env);
  const row = await env.DB.prepare(`SELECT board, seed, starts_at, recs FROM race_now WHERE code = ?`).bind(code).first<{ board: string; seed: number; starts_at: number; recs: string }>();
  if (!row) return null;
  let recs: Rec[] = [];
  try { recs = JSON.parse(row.recs) as Rec[]; } catch { recs = []; }
  /* A block made since, or a switch turned off since, keeps that run out. */
  const out: { handle: string; wpm: number; acc: number; ms: number; log: string; named: boolean }[] = [];
  for (const r of recs) {
    if (viewerId && await env.DB.prepare(`SELECT 1 FROM blocks WHERE (user_id = ?1 AND blocked_id = ?2) OR (user_id = ?2 AND blocked_id = ?1)`).bind(viewerId, r.user_id).first()) continue;
    const named = !(await optedOut(env, r.user_id, "live_names"));
    if (r.race_id) {
      /* A past race's racer (past.ts): their log as the race kept it, while
         they still let others replay their races. */
      if (await optedOut(env, r.user_id, "live_replay")) continue;
      const run = await env.DB.prepare(`SELECT log FROM live_race_runs WHERE race_id = ? AND user_id = ?`).bind(r.race_id, r.user_id).first<{ log: string | null }>();
      if (!run || !run.log) continue;
      out.push({ handle: r.handle, wpm: r.wpm, acc: r.acc, ms: r.ms, log: run.log, named });
      continue;
    }
    if (await optedOut(env, r.user_id, "boards")) continue;
    if (row.board === "daily" && await optedOut(env, r.user_id, "daily_duel")) continue;
    const obj = await env.SYNC.get(r.proof_key).catch(() => null);
    if (!obj) continue;
    out.push({ handle: r.handle, wpm: r.wpm, acc: r.acc, ms: r.ms, log: toBase64Url(new Uint8Array(await obj.arrayBuffer())), named });
  }
  const pics = await picturesFor(env, viewerId, out.filter((o) => o.named).map((o) => o.handle));
  const recsOut: RecOut[] = out.map((o) => o.named
    ? { handle: o.handle, pic: pics.get(o.handle) ?? null, wpm: o.wpm, acc: o.acc, ms: o.ms, log: o.log }
    : { handle: null, pic: null, wpm: o.wpm, acc: o.acc, ms: o.ms, log: o.log });
  return { row, recs: recsOut, dropped: recs.length - out.length };
}

/* GET /live/now/<code> */
export async function recordings(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = String(rawCode || "").toUpperCase();
  const got = await recordingsOf(env, user.id, code);
  if (!got) throw new HttpError(404, "not_open", "This race is not open.");
  const { row, recs: recsOut, dropped } = got;
  /* A race of a past race says so, with the day of that race and how
     many of its racers are left out (past.ts). */
  const past = await pastOf(env, code);
  const shownOut = past ? { ...past, hidden: past.hidden + dropped } : null;
  return withRanks(json({ board: row.board, seed: row.seed, startsAt: row.starts_at, recs: recsOut, ...(shownOut ? { past: shownOut } : {}) }, request, env, { headers: NO_STORE }), env);
}

/* POST /live/now/<code>/wait (release 552): Wait longer. A person in a
   Race now lobby puts its start off by WAIT_STEP_MS, up to WAIT_MAX_MS past
   the start first set; while it waits it is listed under Open races, so
   others can find it, and Race now seats people in it as before. */
export const WAIT_STEP_MS = 20_000;
export const WAIT_MAX_MS = 60_000;
export async function waitLonger(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await Promise.all([ensureRaceNow(env), ensureRacePast(env)]);
  const code = String(rawCode || "").toUpperCase();
  const row = await env.DB.prepare(`SELECT n.code, d.maker_id FROM race_now n JOIN open_duels d ON d.code = n.code
    WHERE n.code = ? AND NOT EXISTS (SELECT 1 FROM race_past p WHERE p.code = n.code)`).bind(code).first<{ code: string; maker_id: string }>();
  if (!row) throw new HttpError(404, "not_open", "This race is not open.");
  const r = await roomOf(env, code).wait("u:" + user.id, WAIT_STEP_MS, WAIT_MAX_MS);
  if (!r.ok || typeof r.startsAt !== "number") throw new HttpError(409, "not_open", "This race has started, or you are not in it.");
  await env.DB.prepare(`UPDATE race_now SET starts_at = ? WHERE code = ?`).bind(r.startsAt, code).run();
  const { ensureLiveOpen } = await import("./open-rooms.js");
  await ensureLiveOpen(env);
  /* Listed under the name of the person who made it, unless they turned
     Make my races open off. */
  if (!(await optedOut(env, row.maker_id, "live_open"))) {
    await env.DB.prepare(`INSERT OR IGNORE INTO live_open (code, maker_id, made_at) VALUES (?, ?, ?)`).bind(code, row.maker_id, new Date().toISOString()).run();
  }
  return json({ startsAt: r.startsAt, more: !!r.more }, request, env, { headers: NO_STORE });
}

/* Rows of Race now go with their rooms, a day after they were made. */
export async function sweepRaceNow(env: Env): Promise<number> {
  try {
    /* Kept as long as a race's replay (30 days), so a replay plays its
       recordings (release 559); a day until then. */
    const r = await env.DB.prepare(`DELETE FROM race_now WHERE starts_at < ?`).bind(Date.now() - 30 * DAY_MS).run();
    return r.meta?.changes ?? 0;
  } catch { return 0; }
}
