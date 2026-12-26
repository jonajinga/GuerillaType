import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitUser, readJsonObject } from "../social/common.js";
import { ensureDefaults, notOptedOut, optedOut } from "../social/defaults.js";
import { ensureOpenDuels } from "../social/open-duels.js";
import { picturesFor } from "../social/pictures.js";
import { withRanks } from "../social/ranks.js";
import { randomInvite } from "../../../../src/assets/js/social/invites.js";
import { kindOf, perRunAverage, seasonOf, textKey } from "../../../../src/assets/js/engine/rating.js";
import { boardSpec, rankedText } from "../../../../src/assets/js/engine/ranked.js";
import { toBase64Url } from "../../../../src/assets/js/share/codec.js";
import { spendDaily } from "./limits.js";
import { noteRaceCode } from "./codes.js";
import { ensureRacePast, pastOf } from "./past.js";
import { AHEAD, aheadOf, noteTrack, trackFor } from "./open-track.js";
import type { Env } from "../env.js";

/* Race now (release 540; plans/races-more.md, change 3, which was L8).

   One press races people near your speed, whoever is on the site. Four
   seats. Real people take seats first; every seat still empty is a
   recording: a real counted run on the same text, played from its kept
   keystroke log, and marked as a recording wherever it shows.

     POST /live/now { wpm? } -> { code, joined, startsAt, open? }
       First an open race a person made and is waiting in (`open`, its
       maker's codename; release 983).
       Joins the waiting Race now nearest your figure (never the daily
       race), if one starts more than a second and a half from now and has
       a seat; otherwise makes one, which starts by itself when you reach
       it (WAIT_MS; live/room.ts, takeSeat and the lobby alarm). Your figure (release 584, P5) is your season's
       rating's per-run average: the rating divided by the sum of the
       place weights of the runs it counts (engine/rating.js
       perRunAverage), so a typist with few runs is not matched low. With
       no rating yet, the old rule: the average of your last ten ranked
       runs the service kept, and with none, the browser's own average,
       which is used for matching only.
     GET /live/now/<code> -> { board, seed, startsAt, recs: [{ handle, pic,
       rankNo, wpm, acc, ms, log }], past? }
       The recordings of a Race now, with their logs, for anyone signed in.
       A race of a past race (release 546, past.ts) adds `past`, { day,
       hidden }: the day that race ended and how many racers are left out.

   The text and the recordings. The service keeps the keystroke log of
   every counted leaderboard run (lb_entries.proof_key, in the SYNC
   bucket), with the seed of its text. Every such run on today's Daily, or
   on a quote, the Weekly or 50 words in the last 30 days, is a candidate,
   unless its owner turned off Post my runs to the boards (`boards`) or,
   for the Daily, Let others duel my daily run (`daily_duel`), or a block
   stands between the two. The candidates are grouped by their text
   (board and seed); the text with the most runs within the band of your
   speed wins, then the wide band, then the nearest; a text you have a
   run on yourself is skipped. Up to RECS of its runs, the nearest to your
   speed, one for each person, are the recordings. With no candidate at
   all, the race is on a fresh 50-word text with no recordings.

   The band is 15 percent of your speed, at least 6 wpm either way; the
   wide band, 30 percent. Race now has no daily limit (the owner,
   December 16, 2026). */

export const SEATS = 4;
/* A new Race now waits for nobody (it was 10 seconds until release 978):
   its start is due as it is made, its room calls the countdown when its
   first person arrives (room.ts, takeSeat; limits.ts, NOW_COUNTDOWN_MS),
   and a second person who presses Race now is given the next room, at
   once, since a room is joined only while its start is more than
   JOIN_MARGIN_MS away. A room that waits, by Wait longer from a page
   older than that release, is still joined as before. */
export const WAIT_MS = 0;
export const RECS = 3;
export const BAND = 0.15, BAND_WIDE = 0.30, BAND_MIN = 6;
export const DEFAULT_NOW_DAILY = 50;
const JOIN_MARGIN_MS = 1_500;
const DAY_MS = 86_400_000;
/* The boards a recording may come from: the rated texts. The quote
   boards (and each quote's own, "q-...") and the Weekly's passage first
   in the choice, then the Daily and 50 words. */
export const BOARDS = ["quote-short", "quote-medium", "quote-long", "weekly", "daily", "words-50"];

const CREATE = `CREATE TABLE IF NOT EXISTS race_now (
  code TEXT PRIMARY KEY, board TEXT NOT NULL, seed INTEGER NOT NULL, wpm REAL,
  made_at TEXT NOT NULL, starts_at INTEGER NOT NULL, recs TEXT NOT NULL) WITHOUT ROWID`;
/* Which room is a day's daily race (daily-race.ts). Read here too, since its
   lobby is a row of race_now and must never be taken for a Race now. */
const CREATE_DAILY = `CREATE TABLE IF NOT EXISTS race_daily (day TEXT PRIMARY KEY, code TEXT NOT NULL) WITHOUT ROWID`;
let made = false;
export async function ensureRaceNow(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([env.DB.prepare(CREATE), env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_race_now_starts ON race_now(starts_at)`), env.DB.prepare(CREATE_DAILY)]);
  made = true;
}

const nowCap = (env: Env) => {
  const n = Number(env.RACE_NOW_DAILY ?? DEFAULT_NOW_DAILY);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : DEFAULT_NOW_DAILY;
};
export const bandOf = (wpm: number, wide = false) => Math.max(BAND_MIN, wpm * (wide ? BAND_WIDE : BAND));
const roomOf = (env: Env, code: string) => env.RACE_ROOM!.get(env.RACE_ROOM!.idFromName(code));

/* `fig` is the figure a candidate is matched by: its owner's per-run
   average when you are matched by rating, else the run's own speed. */
export type Cand = { user_id: string; handle: string; board: string; seed: number; wpm: number; acc: number; ms: number; proof_key: string; fig?: number | null };
export type Rec = { user_id: string; handle: string; wpm: number; acc: number; ms: number; proof_key: string; race_id?: string };

const figOf = (c: Cand) => c.fig ?? c.wpm;
/* A text's key, whatever board it was typed on; a board this Worker does
   not know has none, and its runs are left out. */
function keyOf(c: Cand): string | null {
  try { return textKey(rankedText(c.board, c.seed)); } catch { return null; }
}
/* Quotes and passages come before the Daily and the words. */
const isLibrary = (board: string) => kindOf(board) === "quotes" || (boardSpec(board) || {} as { list?: string }).list === "passage";

/* The text and its recordings, from the candidates. `mine` is the keys of
   the texts you have a rated run on. Pure, for the tests. */
export function chooseText(cands: readonly Cand[], mine: readonly string[], aimIn: number | null, max = RECS): { board: string; seed: number; recs: Rec[] } | null {
  const skip = new Set(mine);
  const groups = new Map<string, Cand[]>();
  for (const c of cands) {
    const k = keyOf(c);
    if (k === null || skip.has(k)) continue;
    (groups.get(k) || groups.set(k, []).get(k)!).push(c);
  }
  if (!groups.size) return null;
  const aim = aimIn ?? (() => { const all = [...cands].map(figOf).sort((a, b) => a - b); return all[Math.floor(all.length / 2)] ?? 40; })();
  const within = (list: Cand[], wide: boolean) => list.filter((c) => Math.abs(figOf(c) - aim) <= bandOf(aim, wide)).length;
  const nearest = (list: Cand[]) => Math.min(...list.map((c) => Math.abs(figOf(c) - aim)));
  const best = [...groups.values()].sort((a, b) =>
    Number(within(b, true) > 0) - Number(within(a, true) > 0) || Number(isLibrary(b[0]!.board)) - Number(isLibrary(a[0]!.board))
    || within(b, false) - within(a, false) || within(b, true) - within(a, true) || nearest(a) - nearest(b)
    || a[0]!.board.localeCompare(b[0]!.board) || a[0]!.seed - b[0]!.seed)[0]!;
  const seen = new Set<string>();
  const recs: Rec[] = [];
  /* Matched by rating, a recording is someone near you: inside the wide
     band, as the text was chosen for. The group's nearest stand in only
     when no one is. */
  const near = best.some((c) => c.fig != null) && within(best, true) > 0;
  for (const c of [...best].sort((a, b) => Math.abs(figOf(a) - aim) - Math.abs(figOf(b) - aim) || a.handle.localeCompare(b.handle))) {
    if (seen.has(c.user_id) || recs.length >= max) continue;
    if (near && Math.abs(figOf(c) - aim) > bandOf(aim, true)) continue;
    seen.add(c.user_id);
    recs.push({ user_id: c.user_id, handle: c.handle, wpm: c.wpm, acc: c.acc, ms: c.ms, proof_key: c.proof_key });
  }
  return { board: best[0]!.board, seed: best[0]!.seed, recs };
}

/* The figure a person is matched by (release 584, P5): this season's
   rating's per-run average and true, or with no rating yet the average of
   the last ten ranked runs, else the browser's own average. */
async function figureOf(env: Env, userId: string, hint: unknown, nowMs: number): Promise<{ fig: number | null; rated: boolean }> {
  const season = seasonOf(nowMs) as string;
  const x = await env.DB.prepare(`SELECT points, texts FROM ratings WHERE season = ? AND user_id = ? AND points > 0`).bind(season, userId).first<{ points: number; texts: number }>().catch(() => null);
  const per = x ? perRunAverage(x.points, x.texts) : null;
  if (per !== null) return { fig: per, rated: true };
  const r = await env.DB.prepare(`SELECT AVG(w) AS w FROM (SELECT wpm AS w FROM lb_runs WHERE user_id = ? ORDER BY at DESC LIMIT 10)`).bind(userId).first<{ w: number | null }>().catch(() => null);
  if (r && typeof r.w === "number" && r.w > 0) return { fig: r.w, rated: false };
  const h = Number(hint);
  return { fig: Number.isFinite(h) && h >= 5 && h <= 300 ? h : null, rated: false };
}

/* POST /live/now */
export async function raceNow(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "That is too much to send.");
  if (Object.keys(body).some((k) => k !== "wpm")) throw new HttpError(400, "bad_request", "That is not a race.");
  await Promise.all([ensureRaceNow(env), ensureRacePast(env), ensureDefaults(env), ensureOpenDuels(env)]);
  const now = Date.now();
  const { fig: wpm, rated } = await figureOf(env, user.id, body.wpm, now);

  /* A Race now still waiting, nearest your speed, with a seat free. Not a
     race of a past race, which is one person's own, and not the daily
     race, whose lobby opens ten minutes before it starts. */
  const waiting = await env.DB.prepare(
    `SELECT code, wpm FROM race_now WHERE starts_at > ? AND NOT EXISTS (SELECT 1 FROM race_past p WHERE p.code = race_now.code)
        AND NOT EXISTS (SELECT 1 FROM race_daily y WHERE y.code = race_now.code) ORDER BY ABS(COALESCE(wpm, ?2) - ?2) LIMIT 5`,
  ).bind(now + JOIN_MARGIN_MS, wpm ?? 0).all<{ code: string; wpm: number | null }>();
  for (const w of waiting.results ?? []) {
    if (wpm !== null && w.wpm !== null && Math.abs(w.wpm - wpm) > bandOf(w.wpm, true)) continue;
    const blocked = await env.DB.prepare(
      `SELECT 1 FROM open_duels d JOIN blocks b ON (b.user_id = d.maker_id AND b.blocked_id = ?2) OR (b.user_id = ?2 AND b.blocked_id = d.maker_id) WHERE d.code = ?1 LIMIT 1`,
    ).bind(w.code, user.id).first();
    if (blocked) continue;
    const f = await roomOf(env, w.code).facts();
    if (f.open && f.seats < f.cap) {
      const row = await env.DB.prepare(`SELECT starts_at FROM race_now WHERE code = ?`).bind(w.code).first<{ starts_at: number }>();
      return json({ code: w.code, joined: true, startsAt: row?.starts_at ?? f.startsAt ?? now }, request, env, { headers: NO_STORE });
    }
  }

  /* A person's own race comes before recordings (release 983): one that
     somebody made, left open to everyone, and is waiting in, with a seat
     free (open-rooms.ts). The answer names its maker, so the page can say
     which it was; a page older than the release goes to the code all the
     same, and finds that race's lobby. */
  const { openRaceFor } = await import("./open-rooms.js");
  const open = await openRaceFor(env, user.id);
  if (open) return json({ code: open.code, joined: true, startsAt: now, open: open.handle }, request, env, { headers: NO_STORE });

  const since = new Date(now - 30 * DAY_MS).toISOString();
  const today = new Date(now).toISOString().slice(0, 10);
  const season = seasonOf(now) as string;
  const marks = BOARDS.map((_, i) => `?${i + 5}`).join(", ");
  const cands = await env.DB.prepare(
    `SELECT e.user_id, u.handle, e.board, e.seed, e.wpm, e.acc, e.ms, e.proof_key, x.points AS pts, x.texts AS cnt
       FROM lb_entries e JOIN users u ON u.id = e.user_id
       LEFT JOIN ratings x ON x.season = ?4 AND x.user_id = e.user_id AND x.points > 0
      WHERE e.proof_key IS NOT NULL AND e.user_id != ?1 AND (e.board IN (${marks}) OR (e.board LIKE 'q-%' AND instr(e.board, '~') = 0)) AND e.at >= ?2
        AND (e.board != 'daily' OR (e.period = ?3 AND ${notOptedOut("e.user_id", "daily_duel")}))
        AND ${notOptedOut("e.user_id", "boards")}
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = e.user_id) OR (b.user_id = e.user_id AND b.blocked_id = ?1))
      ORDER BY e.at DESC LIMIT 400`,
  ).bind(user.id, since, today, season, ...BOARDS).all<Cand & { pts: number | null; cnt: number | null }>().catch(() => ({ results: [] as (Cand & { pts: number | null; cnt: number | null })[] }));
  /* By rating, a candidate is matched by their own per-run average and
     one with no rating this season is left out; with no rating of your
     own, by the speed of the run, as before. */
  const pool: Cand[] = [];
  for (const c of cands.results ?? []) {
    if (!kindOf(c.board)) continue;
    if (!rated) { pool.push(c); continue; }
    const per = c.pts != null && c.cnt != null ? perRunAverage(c.pts, c.cnt) : null;
    if (per !== null) pool.push({ ...c, fig: per });
  }
  const mineRows = await env.DB.prepare(`SELECT text_key FROM rating_runs WHERE user_id = ? AND season = ? AND text_key LIKE 't%'`).bind(user.id, season).all<{ text_key: string }>().catch(() => ({ results: [] as { text_key: string }[] }));
  const mineKeys = (mineRows.results ?? []).map((m) => m.text_key);
  /* The open track (open-track.ts): the text a person near this speed
     began in the last seconds, if they are in their room now, and this
     person has no rated run on it. The race is this person's own, on
     that text, with a seat kept for the one ahead and the recordings of
     that text nearest this speed in the rest, never one of the person
     who is there in person. */
  let lead = await trackFor(env, user.id, wpm, now, (w) => bandOf(w, true));
  if (lead) {
    const key = keyOf({ board: lead.board, seed: lead.seed } as Cand);
    if (key === null || mineKeys.includes(key)) lead = null;
  }
  const onText = lead ? pool.filter((c) => c.board === lead!.board && c.seed === lead!.seed && c.user_id !== lead!.user_id) : [];
  const pick = lead
    ? { board: lead.board, seed: lead.seed, recs: chooseText(onText, [], wpm, RECS - 1)?.recs ?? [] }
    : chooseText(pool, mineKeys, wpm) ?? { board: "words-50", seed: crypto.getRandomValues(new Uint32Array(1))[0]!, recs: [] };

  const startsAt = now + WAIT_MS;
  const code = await makeNowRoom(env, user.id, pick, wpm, startsAt, SEATS);
  await noteTrack(env, code, lead, pick, wpm, user.id, now);
  return json({ code, joined: false, startsAt }, request, env, { headers: NO_STORE });
}

/* A room that starts by itself at `startsAt` on a fixed text, with its
   recordings: an open duel row to name it (unlisted, as a duel its maker
   has not typed), a race_now row, and the room. Shared with the daily
   race (daily-race.ts), whose start nobody can put off (`onHour`). */
export async function makeNowRoom(env: Env, makerId: string, pick: { board: string; seed: number; recs: Rec[] }, wpm: number | null, startsAt: number, seats: number, extra: D1PreparedStatement[] = [], codeOut?: (code: string) => D1PreparedStatement[], onHour = false): Promise<string> {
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
      await roomOf(env, code).open({ code, kind: "group", cap: seats, board: pick.board, maker: "u:" + makerId, watch, now: { seed: pick.seed, startsAt, ...(onHour ? { onHour } : {}) } });
      await noteRaceCode(env, code, makerId, ends);
      return code;
    } catch (e) {
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
    }
  }
  throw new HttpError(503, "busy", "A race could not be made just now. Try again.");
}

export type RecOut = { handle: string | null; pic: string | null; wpm: number; acc: number; ms: number; log: string };
/* The recordings chosen, as `viewerId` may see them now, with their logs.
   `visitor` is a race for someone signed out (guest-race.ts): Let visitors
   race my recordings, off, keeps a run out of it. */
export async function playable(env: Env, viewerId: string, board: string, recs: readonly Rec[], visitor = false): Promise<RecOut[]> {
  /* A block made since, or a switch turned off since, keeps that run out. */
  const out: { handle: string; wpm: number; acc: number; ms: number; log: string; named: boolean }[] = [];
  for (const r of recs) {
    if (viewerId && await env.DB.prepare(`SELECT 1 FROM blocks WHERE (user_id = ?1 AND blocked_id = ?2) OR (user_id = ?2 AND blocked_id = ?1)`).bind(viewerId, r.user_id).first()) continue;
    const named = !(await optedOut(env, r.user_id, "live_names"));
    if (r.race_id) {
      /* A past race's racer (past.ts): their log as the race kept it, while
         they still let others replay their races. */
      if (await optedOut(env, r.user_id, "live_replay")) continue;
      const run = await env.DB.prepare(`SELECT log FROM live_race_runs WHERE race_id = ? AND user_id = ? AND removed_at IS NULL`).bind(r.race_id, r.user_id).first<{ log: string | null }>();
      if (!run || !run.log) continue;
      out.push({ handle: r.handle, wpm: r.wpm, acc: r.acc, ms: r.ms, log: run.log, named });
      continue;
    }
    if (await optedOut(env, r.user_id, "boards")) continue;
    if (visitor && await optedOut(env, r.user_id, "visitor_races")) continue;
    if (board === "daily" && await optedOut(env, r.user_id, "daily_duel")) continue;
    const obj = await env.SYNC.get(r.proof_key).catch(() => null);
    if (!obj) continue;
    out.push({ handle: r.handle, wpm: r.wpm, acc: r.acc, ms: r.ms, log: toBase64Url(new Uint8Array(await obj.arrayBuffer())), named });
  }
  const pics = await picturesFor(env, viewerId, out.filter((o) => o.named).map((o) => o.handle));
  return out.map((o) => o.named
    ? { handle: o.handle, pic: pics.get(o.handle) ?? null, wpm: o.wpm, acc: o.acc, ms: o.ms, log: o.log }
    : { handle: null, pic: null, wpm: o.wpm, acc: o.acc, ms: o.ms, log: o.log });
}

/* The recordings of a room, as `viewerId` may see them ("" for someone
   signed out), with their logs: for Race now's own route and for the
   replay of the race (routes.ts, release 559), so a replay plays every
   seat. null when the room was not a Race now. */
export async function recordingsOf(env: Env, viewerId: string, code: string): Promise<{ row: { board: string; seed: number; starts_at: number }; recs: RecOut[]; dropped: number } | null> {
  await ensureRaceNow(env);
  const row = await env.DB.prepare(`SELECT board, seed, starts_at, recs FROM race_now WHERE code = ?`).bind(code).first<{ board: string; seed: number; starts_at: number; recs: string }>();
  if (!row) return null;
  let recs: Rec[] = [];
  try { recs = JSON.parse(row.recs) as Rec[]; } catch { recs = []; }
  const recsOut = await playable(env, viewerId, row.board, recs);
  return { row, recs: recsOut, dropped: recs.length - recsOut.length };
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
  /* The races ahead on this text (open-track.ts), for the person whose
     race this is: their page watches them. */
  const ahead = (await aheadOf(env, code, user.id)).slice(0, AHEAD);
  return withRanks(json({ board: row.board, seed: row.seed, startsAt: row.starts_at, recs: recsOut, ...(shownOut ? { past: shownOut } : {}), ...(ahead.length ? { ahead } : {}) }, request, env, { headers: NO_STORE }), env, true);
}

/* POST /live/now/<code>/wait (release 552): Wait longer. A person in a
   Race now lobby puts its start off by WAIT_STEP_MS, up to WAIT_MAX_MS past
   the start first set; while it waits it is listed under Open races, so
   others can find it, and Race now seats people in it as before. The
   daily race is refused: it starts at its hour for everyone. */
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
  if (r.onHour) throw new HttpError(409, "on_the_hour", "The daily race starts at the same moment for everyone, so it can't wait longer.");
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

/* The sweep's call for Race now's rows, which are kept. */
export async function sweepRaceNow(env: Env): Promise<number> {
  try {
    /* Kept as long as the race's replay, which is kept (the owner,
       December 16, 2026), so a replay plays its recordings. */
    return 0;
  } catch { return 0; }
}
