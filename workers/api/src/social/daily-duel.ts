/* The duel of the day (release 418; plans/duels-and-live-races.md, D7;
   migration 0089).

   A duel that needs no friend and no link. The daily text is one text for
   everyone, the service replays every ranked run of it, and the keystrokes
   of a counted run are kept as its public proof (lb/service.ts). So a
   signed-in person may type that day's text once, as a duel, against one
   counted run of the English daily board that is a little faster than
   they are, with the run as a second cursor, shown by codename.

     GET  /duels/daily?wpm=N        today's duel for you: { day, board, seed,
                                    opponent: { handle, pic, wpm, acc }, typed,
                                    endsAt, me? }, or { none: true, day, endsAt }
                                    when nobody has a counted run yet
     GET  /duels/daily?peek=1       { day, typed, chosen, endsAt }: asks, chooses
                                    nothing; once typed, also { won, tie }; with
                                    no duel yet and nobody to race, { none: true }
                                    (the Today page's row: To type, Won, Lost,
                                    Tied, Nobody yet)
     GET  /duels/daily/ghost        { log, wpm }: the opponent's kept log, for
                                    the second cursor
     POST /duels/daily/run { log }  your run, replayed against today's text, once
                                    a day; no leaderboard entry, no ticket
     GET and PUT /duels/daily/sharing   { on }: Let others duel my daily run

   The day is the daily board's own period (UTC). The opponent is chosen
   once, when the person first asks, and kept: asking again answers the
   same one. An entry is eligible when it is a counted entry (not one
   waiting for review) of today on the board "daily" with a kept log, is
   not the person's, is not blocked either way, and its owner has not
   turned off Let others duel my daily run. Preferred is the entry nearest
   1.05 times the person's average inside 1.03 to 1.08 times it; else the
   nearest faster one; else the nearest of any. The person's average is the
   service's own replay of their runs (duels.ts averageFor) when it has
   enough, else the speed the browser sends; with neither, the median
   entry.

   Off, the person's entries are never chosen; rows that already name
   them stay as they are. The result joins Daily duels on the record
   (duel-record.ts recordDaily), a row for the person alone. Rows go with
   either account and, in the sweep, 30 days after they were made. */
import { judgeSpeeds } from "../../../../src/assets/js/engine/places.js";
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso } from "../crypto.js";
import { NO_STORE, limitUser, readJsonObject } from "./common.js";
import { ensureDefaults, notOptedOut, optedOut, setOptOut } from "./defaults.js";
import { picturesFor } from "./pictures.js";
import { averageFor } from "./duels.js";
import { recordDaily } from "./duel-record.js";
import { MAX_LOG_CHARS, checkedRun } from "./replay.js";
import { recordRatedRace } from "../lb/rating.js";
import { dailySeed, periodEnd, periodFor } from "../../../../src/assets/js/engine/ranked.js";
import { toBase64Url } from "../../../../src/assets/js/share/codec.js";
import type { Env } from "../env.js";

export const BOARD = "daily";
/* The band around 1.05 times the person's average the opponent is
   chosen from, and the middle of it. */
export const BAND_LOW = 1.03, BAND_HIGH = 1.08, BAND_AIM = 1.05;
/* A run against a leaderboard entry is judged by speed, to two decimals,
   as a race judges a recording (engine/places.js), and keeps its outcome.
   One judged before outcomes were kept was a tie within this many wpm. */
export const TIE = 0.5;
const wasTie = (row: { won: number | null; wpm: number | null; opp_wpm: number; outcome?: string | null }): boolean =>
  (row.outcome ? row.outcome === "tied" : row.won !== 1 && Math.abs((row.wpm ?? 0) - row.opp_wpm) < TIE);
/* How many entries are read, and how many are tried for a readable log. */
const MAX_ENTRIES = 2000;
const MAX_TRIES = 12;

const CREATE = [
  `CREATE TABLE IF NOT EXISTS daily_duels (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day TEXT NOT NULL,
    opp_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    opp_wpm REAL NOT NULL, opp_acc REAL, opp_ms INTEGER,
    wpm REAL, acc REAL, ms INTEGER, won INTEGER, outcome TEXT,
    at TEXT NOT NULL,
    PRIMARY KEY (user_id, day)) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS idx_daily_duels_at ON daily_duels(at)`,
  `CREATE INDEX IF NOT EXISTS idx_daily_duels_opp ON daily_duels(opp_id)`,
];
let made = false;
export async function ensureDailyDuels(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

interface Row {
  user_id: string; day: string; opp_id: string | null; opp_wpm: number; opp_acc: number | null; opp_ms?: number | null;
  wpm: number | null; acc: number | null; ms?: number | null; won: number | null; at: string; outcome?: string | null;
}
interface Entry { user_id: string; wpm: number; acc: number; ms?: number | null; at: string; proof_key: string | null; handle?: string }

const gone = () => new HttpError(404, "no_duel", "You have no duel of the day to type.");
const endsAtOf = (day: string): string => new Date(periodEnd(day) ?? Date.parse(day + "T00:00:00Z") + 86_400_000).toISOString();
const blockedEither = async (env: Env, a: string, b: string) => !!(await env.DB.prepare(
  `SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)`,
).bind(a, b, b, a).first());

/* GET and PUT /duels/daily/sharing: Let others duel my daily run, on from
   the start. Off, the person's daily entries are never chosen as an
   opponent; rows that already name them stay as they are. */
export async function getSharing(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "daily_duel")) }, request, env, { headers: NO_STORE });
}
export async function setSharing(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_sharing", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "daily_duel", !body.on).run();
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}

/* The counted entries of `day` on the English daily board that could be
   raced by `me`: a kept log, not theirs, no block either way, the switch
   not turned off. */
async function eligible(env: Env, me: string, day: string): Promise<Entry[]> {
  await ensureDefaults(env);
  const r = await env.DB.prepare(
    `SELECT e.user_id, e.wpm, e.acc, e.ms, e.at, e.proof_key FROM lb_entries e
      WHERE e.board = ?1 AND e.period = ?2 AND e.proof_key IS NOT NULL AND e.user_id != ?3
        AND ${notOptedOut("e.user_id", "daily_duel")}
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?3 AND b.blocked_id = e.user_id) OR (b.user_id = e.user_id AND b.blocked_id = ?3))
      ORDER BY e.wpm, e.at, e.user_id LIMIT ${MAX_ENTRIES}`,
  ).bind(BOARD, day, me).all<Entry>();
  return r.results ?? [];
}

/* The entries in the order they are tried: the band by nearness to the
   aim, then the faster by nearness, then every other by nearness; with no
   average, outward from the median. Pure, for the tests. */
export function orderEntries(entries: readonly Entry[], avg: number | null): Entry[] {
  const list = [...entries].sort((a, b) => a.wpm - b.wpm || a.at.localeCompare(b.at) || a.user_id.localeCompare(b.user_id));
  if (!list.length) return [];
  const seen = new Set<string>();
  const out: Entry[] = [];
  const push = (xs: Entry[]) => { for (const x of xs) if (!seen.has(x.user_id)) { seen.add(x.user_id); out.push(x); } };
  if (avg === null) {
    const mid = list[Math.floor(list.length / 2)]!.wpm;
    push([...list].sort((a, b) => Math.abs(a.wpm - mid) - Math.abs(b.wpm - mid)));
    return out;
  }
  const aim = avg * BAND_AIM;
  push(list.filter((e) => e.wpm >= avg * BAND_LOW && e.wpm <= avg * BAND_HIGH).sort((a, b) => Math.abs(a.wpm - aim) - Math.abs(b.wpm - aim)));
  push(list.filter((e) => e.wpm > avg));
  push([...list].sort((a, b) => Math.abs(a.wpm - avg) - Math.abs(b.wpm - avg)));
  return out;
}

/* Whether the entry's kept log can be read. */
async function hasLog(env: Env, e: Entry): Promise<boolean> {
  if (!e.proof_key) return false;
  try { return !!(await env.SYNC.head(e.proof_key)); } catch { return false; }
}

/* The opponent's entry for a row, if it can still be raced: the entry is
   there with a kept log and no block stands between the two. Untyped
   rows only; a row that names them stays as it is when they turn the
   switch off. */
async function entryFor(env: Env, row: Row): Promise<Entry | null> {
  if (!row.opp_id || (await blockedEither(env, row.user_id, row.opp_id))) return null;
  const e = await env.DB.prepare(
    `SELECT user_id, wpm, acc, ms, at, proof_key FROM lb_entries WHERE board = ? AND period = ? AND user_id = ?`,
  ).bind(BOARD, row.day, row.opp_id).first<Entry>();
  return e && (await hasLog(env, e)) ? e : null;
}

/* The speed and accuracy the opponent's run has now (they may have beaten
   their own best since), kept in the row while it is not typed. */
async function refresh(env: Env, row: Row, e: Entry): Promise<Row> {
  if (e.wpm === row.opp_wpm && e.acc === row.opp_acc && (e.ms ?? null) === (row.opp_ms ?? null)) return row;
  await env.DB.prepare(`UPDATE daily_duels SET opp_wpm = ?, opp_acc = ?, opp_ms = ? WHERE user_id = ? AND day = ? AND wpm IS NULL`)
    .bind(e.wpm, e.acc, e.ms ?? null, row.user_id, row.day).run();
  return { ...row, opp_wpm: e.wpm, opp_acc: e.acc, opp_ms: e.ms };
}

const rowOf = (env: Env, userId: string, day: string) =>
  env.DB.prepare(`SELECT * FROM daily_duels WHERE user_id = ? AND day = ?`).bind(userId, day).first<Row>();

async function viewOf(env: Env, row: Row, viewerId: string) {
  const typed = row.wpm !== null;
  let handle: string | null = null;
  if (row.opp_id) {
    const u = await env.DB.prepare(`SELECT handle FROM users WHERE id = ?`).bind(row.opp_id).first<{ handle: string }>();
    handle = u?.handle ?? null;
  }
  const pics = handle ? await picturesFor(env, viewerId, [handle]) : new Map<string, string | null>();
  const out: Record<string, unknown> = {
    day: row.day, board: BOARD, seed: dailySeed(row.day), typed, endsAt: endsAtOf(row.day),
    opponent: handle ? { handle, pic: pics.get(handle) ?? null, wpm: row.opp_wpm, acc: row.opp_acc ?? 0, ms: row.opp_ms ?? null } : null,
  };
  if (typed) out.me = { wpm: row.wpm, acc: row.acc, ms: row.ms ?? null, won: row.won === 1, tie: wasTie(row),
    outcome: row.outcome ? ({ won: "mine", lost: "theirs", tied: "tie" } as Record<string, string>)[row.outcome] ?? null : null };
  return out;
}

/* GET /duels/daily?wpm=N: today's duel for you, chosen if it was not
   yet. `wpm` is the browser's own average (social/my-average.js), used
   only when the service has too few runs of yours it replayed. */
export async function today(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureDailyDuels(env);
  const url = new URL(request.url);
  const day = periodFor(BOARD, Date.now())!;
  let row = await rowOf(env, user.id, day);
  if (url.searchParams.get("peek") === "1") {
    /* It asks and chooses nothing. For the Today page's row it also says
       how a typed duel ended, as viewOf does, and, where no duel is
       chosen yet, whether there is nobody to race. */
    const typed = !!row && row.wpm !== null;
    const out: Record<string, unknown> = { day, typed, chosen: !!row, endsAt: endsAtOf(day) };
    if (row && typed) {
      out.won = row.won === 1;
      out.tie = wasTie(row);
    } else if (!row && (await eligible(env, user.id, day)).length === 0) {
      out.none = true;
    }
    return json(out, request, env, { headers: NO_STORE });
  }
  if (row && row.wpm === null) {
    /* Not typed: it stays the same opponent for as long as they can still
       be raced; if their entry is gone, the duel is chosen again. */
    const e = await entryFor(env, row);
    if (e) row = await refresh(env, row, e);
    else {
      await env.DB.prepare(`DELETE FROM daily_duels WHERE user_id = ? AND day = ? AND wpm IS NULL`).bind(user.id, day).run();
      row = null;
    }
  }
  if (!row) {
    const entries = await eligible(env, user.id, day);
    if (!entries.length) return json({ none: true, day, endsAt: endsAtOf(day) }, request, env, { headers: NO_STORE });
    const asked = Number(url.searchParams.get("wpm"));
    const avg = (await averageFor(env, user.id, Number.isFinite(asked) && asked > 0 ? asked : undefined))?.avg ?? null;
    const order = orderEntries(entries, avg).slice(0, MAX_TRIES);
    let pick: Entry | null = null;
    for (const e of order) { if (await hasLog(env, e)) { pick = e; break; } }
    if (!pick) return json({ none: true, day, endsAt: endsAtOf(day) }, request, env, { headers: NO_STORE });
    await env.DB.prepare(
      `INSERT INTO daily_duels (user_id, day, opp_id, opp_wpm, opp_acc, opp_ms, at) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (user_id, day) DO NOTHING`,
    ).bind(user.id, day, pick.user_id, pick.wpm, pick.acc, pick.ms ?? null, nowIso()).run();
    /* Two presses at once: the first one's opponent stands. */
    row = (await rowOf(env, user.id, day))!;
  }
  return json(await viewOf(env, row, user.id), request, env, { headers: NO_STORE });
}

/* GET /duels/daily/ghost: the opponent's kept log for your row of today,
   for the second cursor. The proof is the one the board shows publicly. */
export async function ghost(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureDailyDuels(env);
  const day = periodFor(BOARD, Date.now())!;
  let row = await rowOf(env, user.id, day);
  if (!row) throw gone();
  const e = await entryFor(env, row);
  if (!e || !e.proof_key) throw gone();
  if (row.wpm === null) row = await refresh(env, row, e);
  const obj = await env.SYNC.get(e.proof_key);
  if (!obj) throw gone();
  const bytes = new Uint8Array(await obj.arrayBuffer());
  return json({ log: toBase64Url(bytes), wpm: e.wpm, board: BOARD, seed: dailySeed(day) }, request, env, { headers: NO_STORE });
}

/* POST /duels/daily/run { log }: your run, replayed against the day's
   text. Once a day. It is a duel, not a ranked run: no ticket, and
   nothing reaches a board. A run begun before midnight UTC may end after
   it, so an untyped duel of yesterday's is accepted too. */
export async function run(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureDailyDuels(env);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 256, "That run is too long.");
  const nowMs = Date.now();
  const day = periodFor(BOARD, nowMs)!;
  const before = periodFor(BOARD, nowMs - 86_400_000)!;
  const open = await env.DB.prepare(
    `SELECT * FROM daily_duels WHERE user_id = ? AND day IN (?, ?) AND wpm IS NULL ORDER BY day DESC LIMIT 1`,
  ).bind(user.id, day, before).first<Row>();
  if (!open) {
    if (await rowOf(env, user.id, day)) throw new HttpError(409, "typed", "You have typed today's duel.");
    throw gone();
  }
  const { wpm, acc, ms, correctChars } = checkedRun(BOARD, dailySeed(open.day), body.log, () => new HttpError(404, "no_board", "That text is not one this version of the site has."), undefined, env);
  /* Against the opponent's run as it stands, if it still does. */
  const e = await entryFor(env, open);
  const theirs = e ? (await refresh(env, open, e)).opp_wpm : open.opp_wpm;
  const j = judgeSpeeds({ wpm }, { wpm: theirs });
  const won = j === "a" ? 1 : 0;
  const outcome = j === "a" ? "won" : j === "b" ? "lost" : "tied";
  const done = await env.DB.prepare(`UPDATE daily_duels SET wpm = ?, acc = ?, ms = ?, won = ?, outcome = ?, at = ? WHERE user_id = ? AND day = ? AND wpm IS NULL`)
    .bind(wpm, acc, ms, won, outcome, nowIso(), user.id, open.day).run();
  if (!done.meta.changes) throw new HttpError(409, "typed", "You have typed today's duel.");
  /* A rated run (P5; lb/rating.ts): the Daily is a text a board rates, and counts once with the same text typed on its board. */
  await recordRatedRace(env, user.id, { board: BOARD, seed: dailySeed(open.day), wpm, acc, chars: correctChars, id: `daily:${open.day}` });
  /* Typing it is counted once; what becomes of the record never costs the run. */
  try { await recordDaily(env, user.id, won === 1); } catch (err) { console.error("[guerillatype-api] the daily duel's record failed", err); }
  const row = (await rowOf(env, user.id, open.day))!;
  return json(await viewOf(env, row, user.id), request, env, { headers: NO_STORE });
}

/* Rows 30 days old, as the sweep deletes a duel. */
export async function sweepDailyDuels(env: Env, cutoffIso: string, limit: number): Promise<number> {
  await ensureDailyDuels(env);
  const r = await env.DB.prepare(
    `DELETE FROM daily_duels WHERE (user_id, day) IN (SELECT user_id, day FROM daily_duels WHERE at < ? LIMIT ?)`,
  ).bind(cutoffIso, limit).run();
  return r.meta.changes ?? 0;
}
