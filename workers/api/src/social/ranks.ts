import { HANDLE_RE, limitUser, readJsonObject } from "./common.js";
import { assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { rankOfLevel, rankByNo, cleanKept, keptStep, mergeKept, KEPT_RUNS } from "../../../../src/assets/js/engine/rank.js";
import { flagsByHandle } from "./codename-flag.js";
import { ensureService } from "../lb/service.js";
import { looksByHandle } from "./worn.js";
import type { Env } from "../env.js";

/* Ranks beside codenames (plans/guerrilla-theme.md, items 1 and 2; the
   owner, 22 November 2026: "Definitely add their ranks to their
   handles").

   Wherever this service names a person, by the `handle` key of an
   object in a JSON answer (a board's row, a friend, a duel's two sides,
   a profile), withRanks adds `rankNo` beside it (and `fromRankNo` beside
   a dispatch's `from`, `withRankNo` beside a shared book's `with`): the
   number of that person's rank, 1 (Recruit) to 17 (Legend V), from
   src/assets/js/engine/rank.js. Only the rank's number travels, never
   the level or the speed under it.

   A rank is earned and kept (the owner, 5 December 2026; plans/ranks-
   and-honors.md, phase 2; engine/rank.js): ten qualifying runs at its
   first level or above earn it, and it is never lost. An account has
   two (release 612d), both in kept_ranks (migrations 0081 and 0112):

     By practice (rank_no). The person's own devices report it (PUT
     /me/rank, below), counting every run that counts toward a level.
     Friends, the inbox, Discover and the rest of the site show it. A
     rise of one rank shows to others at once, and a larger one after a
     day for each rank more (told_no, shows_at); until then others see
     the rank they saw before, or none. A person's own pages show their
     own rank all the while.

     Proven (proven_no). Only ranked runs this service replayed and kept
     for Skill count toward it (lb/time-skill.ts, recordSkill): an
     accepted timed or word run of 30 seconds or more, at the level the
     person's track shows after it. Ranked boards, the rating, leagues,
     duels and live races show it, and an account with none shows none
     there. The rank by practice is never under it.

   Nothing lowers either. Which one an answer carries is decided by its
   address (PROVEN_PLACES). An account with no row has no rank: its first
   report or ranked run makes one.

   A person signed in sees their own rank in the same way; their You page
   and Stats show the rank of this browser's own level (engine/skill.js).

   It never fails an answer: if the lookup fails (a table missing before
   its migration, say), the answer goes out as it was, without ranks. */

/* The keys a codename travels under, and the key its rank goes in: a
   board's row or a friend ({ handle }), a dispatch's sender ({ from }),
   a book read together ({ with }). */
const KEYS: Record<string, string> = { handle: "rankNo", from: "fromRankNo", with: "withRankNo" };

const CHUNK = 90; // D1 binds at most 100 values a statement
const MAX_BYTES = 1_000_000;
const MAX_HANDLES = 600;

function collect(v: unknown, out: Set<string>, depth = 0): void {
  if (depth > 12 || out.size >= MAX_HANDLES) return;
  if (Array.isArray(v)) { for (const x of v) collect(x, out, depth + 1); return; }
  if (!v || typeof v !== "object") return;
  const o = v as Record<string, unknown>;
  for (const key in KEYS) { const h = o[key]; if (typeof h === "string" && HANDLE_RE.test(h)) out.add(h); }
  for (const k in o) if (o[k] && typeof o[k] === "object") collect(o[k], out, depth + 1);
}

/* Where a country flag goes beside each (release flags). */
const FLAG_KEYS: Record<string, string> = { handle: "flagCc", from: "fromFlagCc", with: "withFlagCc" };

/* Where what a picture wears goes beside each (social/worn.ts): only in
   an object that carries the person's picture. */
const WORN_KEYS: Record<string, string> = { handle: "worn", from: "fromWorn", with: "withWorn" };
function stampWorn(v: unknown, worn: Map<string, string[]>, depth = 0): void {
  if (depth > 12) return;
  if (Array.isArray(v)) { for (const x of v) stampWorn(x, worn, depth + 1); return; }
  if (!v || typeof v !== "object") return;
  const o = v as Record<string, unknown>;
  /* Only the mark's head wears anything (lib/og/outfit-core.js). */
  if (typeof o.pic === "string" && o.pic.startsWith("m:head:")) {
    for (const key in WORN_KEYS) {
      const h = o[key], to = WORN_KEYS[key]!;
      if (typeof h === "string" && worn.has(h) && !(to in o)) o[to] = worn.get(h);
    }
  }
  for (const k in o) if (o[k] && typeof o[k] === "object") stampWorn(o[k], worn, depth + 1);
}

/* Where a person's body goes beside each (social/body.ts): as what is
   worn, only in an object that carries the picture of a character. */
const BODY_KEYS: Record<string, string> = { handle: "body", from: "fromBody", with: "withBody" };
function stampBody(v: unknown, body: Map<string, string>, depth = 0): void {
  if (depth > 12) return;
  if (Array.isArray(v)) { for (const x of v) stampBody(x, body, depth + 1); return; }
  if (!v || typeof v !== "object") return;
  const o = v as Record<string, unknown>;
  if (typeof o.pic === "string" && o.pic.startsWith("m:head:")) {
    for (const key in BODY_KEYS) {
      const h = o[key], to = BODY_KEYS[key]!;
      if (typeof h === "string" && body.has(h) && !(to in o)) o[to] = body.get(h);
    }
  }
  for (const k in o) if (o[k] && typeof o[k] === "object") stampBody(o[k], body, depth + 1);
}

function stamp(v: unknown, ranks: Map<string, number | string>, keys: Record<string, string> = KEYS, depth = 0): void {
  if (depth > 12) return;
  if (Array.isArray(v)) { for (const x of v) stamp(x, ranks, keys, depth + 1); return; }
  if (!v || typeof v !== "object") return;
  const o = v as Record<string, unknown>;
  for (const key in keys) {
    const h = o[key], to = keys[key]!;
    if (typeof h === "string" && ranks.has(h) && !(to in o)) o[to] = ranks.get(h);
  }
  for (const k in o) if (o[k] && typeof o[k] === "object") stamp(o[k], ranks, keys, depth + 1);
}

const notReady = (e: unknown) => /no such (column|table)/i.test(String((e as Error)?.message ?? e));

let made = false;
const ADDED = ["proven_no INTEGER NOT NULL DEFAULT 0", "proven_held TEXT NOT NULL DEFAULT '{}'", "told_no INTEGER NOT NULL DEFAULT 0", "shows_at INTEGER NOT NULL DEFAULT 0"];
/* Made on first use as well as by migrations 0081 and 0112, so a Worker
   deployed before them neither fails a run nor an answer. */
export async function ensureKeptRanks(env: Env): Promise<void> {
  if (made) return;
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS kept_ranks (
       user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
       rank_no INTEGER NOT NULL,
       held TEXT NOT NULL DEFAULT '{}',
       updated_at TEXT NOT NULL) WITHOUT ROWID`,
  ).run();
  try {
    await env.DB.prepare(`SELECT shows_at FROM kept_ranks LIMIT 0`).all();
  } catch {
    for (const c of ADDED) await env.DB.prepare(`ALTER TABLE kept_ranks ADD COLUMN ${c}`).run().catch(() => {});
  }
  made = true;
}

type Kept = ReturnType<typeof cleanKept>;
const parseHeld = (text: unknown): unknown => { try { return JSON.parse(String(text ?? "{}")); } catch { return {}; } };

/* An account's row: the rank others see, the one its devices report, when
   that one shows, the runs toward the next, and the proven rank. */
type Row = { shown: number; told: number; showsAt: number; held: unknown; proven: Kept };

const DAY_MS = 86_400_000;
/* The rank others see at `nowMs`. */
const shownAt = (r: Pick<Row, "shown" | "told" | "showsAt">, nowMs: number) => (r.told > r.shown && r.showsAt <= nowMs ? r.told : r.shown);

async function readRow(env: Env, userId: string, nowMs: number): Promise<Row | null> {
  const r = await env.DB.prepare(`SELECT rank_no, held, proven_no, proven_held, told_no, shows_at FROM kept_ranks WHERE user_id = ?`)
    .bind(userId).first<{ rank_no: number; held: string; proven_no: number; proven_held: string; told_no: number; shows_at: number }>();
  if (!r) return null;
  const row: Row = { shown: r.rank_no, told: r.told_no, showsAt: r.shows_at, held: parseHeld(r.held), proven: cleanKept({ n: r.proven_no, held: parseHeld(r.proven_held) }) };
  row.shown = shownAt(row, nowMs);
  return row;
}

/* The rank and runs the person's own devices are told: their own rank,
   shown to others yet or not. */
const ownKept = (r: Row): Kept => cleanKept({ n: Math.max(r.shown, r.told), held: r.held });

/* The row once its person has the rank and runs `own` and the proven
   rank `proven`. A rise of one rank shows at once when the last rise is
   a day old; each rank more waits a day. */
export function risen(r: Row | null, own: Kept, proven: Kept, nowMs: number): Row {
  const was = r ?? { shown: 0, told: 0, showsAt: 0, held: {}, proven: cleanKept(null) };
  const out: Row = { shown: Math.max(was.shown, proven.n), told: was.told, showsAt: was.showsAt, held: own.held, proven };
  if (own.n <= out.shown) return out;
  const waiting = was.told > was.shown && was.showsAt > nowMs;
  if (waiting && own.n === was.told && out.shown === was.shown) return out;
  /* A ranked run that raised the shown rank leaves fewer ranks to wait
     for; a higher report adds its own. The day of the last rise counts. */
  const from = waiting ? was.showsAt - (was.told - was.shown) * DAY_MS : Math.max(was.showsAt, nowMs - DAY_MS);
  out.told = own.n;
  out.showsAt = from + (own.n - out.shown) * DAY_MS;
  return out;
}

async function writeRow(env: Env, userId: string, r: Row): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO kept_ranks (user_id, rank_no, held, updated_at, proven_no, proven_held, told_no, shows_at)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1)
     ON CONFLICT (user_id) DO UPDATE SET rank_no = MAX(kept_ranks.rank_no, excluded.rank_no),
       held = excluded.held, updated_at = excluded.updated_at,
       proven_no = MAX(kept_ranks.proven_no, excluded.proven_no), proven_held = excluded.proven_held,
       told_no = MAX(kept_ranks.told_no, excluded.told_no), shows_at = excluded.shows_at`,
  ).bind(userId, r.shown, JSON.stringify(r.held), new Date().toISOString(), r.proven.n, JSON.stringify(r.proven.held), r.told, r.showsAt).run();
}

/* One ranked run the service kept for Skill, at `level` once its track
   was worked out. Call it BEFORE the track's row is written: with no
   row yet, the rank of the best level the account already had measured
   is taken as its rank, so a first run never lowers anyone, and the new
   level counts as a run, not as a rank. It never fails a run. */
export async function keepRankStep(env: Env, userId: string, level: number, nowMs = Date.now()): Promise<void> {
  try {
    await ensureKeptRanks(env);
    const row = await readRow(env, userId, nowMs);
    let proven = row?.proven ?? null;
    if (!row) {
      const had = await env.DB.prepare(
        `SELECT MAX(COALESCE(level, 1 + CAST(wpm / 5 AS INTEGER))) AS lvl FROM lb_skill WHERE user_id = ?`,
      ).bind(userId).first<{ lvl: number | null }>();
      proven = cleanKept({ n: rankOfLevel(had?.lvl ?? 0)?.n ?? 0 });
    }
    proven = keptStep(proven, level);
    if (proven.n < 1) return;
    const own = mergeKept(keptStep(row ? ownKept(row) : null, level), proven);
    await writeRow(env, userId, risen(row, own, proven, nowMs));
  } catch (e) {
    console.error("[guerillatype-api] keeping a rank failed", e);
  }
}

/* The typing a rank takes at least: ten runs of 30 seconds. A report is
   kept for others to see once this service has counted that much for the
   account (lb/service.ts), or has a rank for it already. */
const TYPED_MS = KEPT_RUNS * 30_000;
async function hasTyped(env: Env, userId: string): Promise<boolean> {
  await ensureService(env);
  const r = await env.DB.prepare(`SELECT ms FROM service_points WHERE period = 'all' AND user_id = ?`).bind(userId).first<{ ms: number }>();
  return (r?.ms ?? 0) >= TYPED_MS;
}

/* PUT /me/rank { rankNo, held? } -> { rankNo, held, provenNo, showsAt? }:
   the rank this account's browser has kept, folded into the account's
   (the higher rank, the larger counts), and the folded rank sent back, so
   a device that typed less takes the rank another device or a ranked run
   earned. Only numbers: a rank from 0 to 17, and counts for the ranks
   above it. provenNo is the rank ranked runs have earned, 0 for none.
   showsAt is when (ms) others will see a rank that waits, and is null
   when it waits for the first typing this service counts; it is left out
   when nothing waits. */
export async function putMyRank(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 512, "That is not a rank.");
  const sent = cleanKept({ n: body.rankNo, held: body.held });
  const nowMs = Date.now();
  try {
    await ensureKeptRanks(env);
    const row = await readRow(env, user.id, nowMs);
    const merged = mergeKept(row ? ownKept(row) : null, sent);
    const provenNo = row?.proven.n ?? 0;
    if (merged.n < 1) return json({ rankNo: 0, held: merged.held, provenNo }, request, env);
    if (merged.n > Math.max(1, row?.shown ?? 0, row?.told ?? 0) && !(await hasTyped(env, user.id))) {
      return json({ rankNo: merged.n, held: merged.held, provenNo, showsAt: null }, request, env);
    }
    const next = risen(row, merged, row?.proven ?? cleanKept(null), nowMs);
    await writeRow(env, user.id, next);
    const waits = next.told > next.shown && next.showsAt > nowMs;
    return json({ rankNo: merged.n, held: merged.held, provenNo, ...(waits ? { showsAt: next.showsAt } : {}) }, request, env);
  } catch (e) {
    if (!notReady(e)) console.error("[guerillatype-api] keeping a rank from a device failed", e);
    return json({ rankNo: sent.n, held: sent.held }, request, env);
  }
}

/* The places that rank people by runs this service replayed: every
   leaderboard, the rating, the leagues, duels and live races. The list
   of who is online is not one. */
export const PROVEN_PLACES = /^\/(lb|rating|leagues|service|duels|live)(\/|$)/;
export const provenPlace = (pathname: string): boolean => PROVEN_PLACES.test(pathname) && pathname !== "/live/online";

/* Handles -> rank numbers, for those with one: by practice, or proven. */
export async function ranksByHandle(env: Env, handles: Iterable<string>, proven = false): Promise<Map<string, number>> {
  const list = [...new Set(handles)].filter((h) => HANDLE_RE.test(h)).slice(0, MAX_HANDLES);
  const out = new Map<string, number>();
  if (!list.length) return out;
  await ensureKeptRanks(env);
  const stmts = [];
  for (let i = 0; i < list.length; i += CHUNK) {
    const part = list.slice(i, i + CHUNK);
    stmts.push(env.DB.prepare(
      `SELECT u.handle AS handle, k.rank_no AS shown, k.told_no AS told, k.shows_at AS showsAt, k.proven_no AS proven
         FROM users u JOIN kept_ranks k ON k.user_id = u.id
        WHERE u.handle IN (${part.map(() => "?").join(", ")})`,
    ).bind(...part));
  }
  const nowMs = Date.now();
  const res = await env.DB.batch<{ handle: string; shown: number; told: number; showsAt: number; proven: number }>(stmts);
  for (const r of res) {
    for (const row of r.results ?? []) {
      const rank = rankByNo(proven ? row.proven : shownAt(row, nowMs));
      if (rank) out.set(row.handle, rank.n);
    }
  }
  return out;
}

/* A JSON answer with `rankNo` beside every handle that has a rank, and
   `flagCc` beside every one that shows a country flag (release flags,
   social/codename-flag.ts). `proven` sends the rank ranked runs earned. */
export async function withRanks(response: Response, env: Env, proven = false): Promise<Response> {
  try {
    if (response.status !== 200 || !(response.headers.get("Content-Type") || "").startsWith("application/json")) return response;
    const len = Number(response.headers.get("Content-Length") || 0);
    if (len > MAX_BYTES) return response;
    const text = await response.clone().text();
    if (text.length > MAX_BYTES || !/"(handle|from|with)"/.test(text)) return response;
    const data = JSON.parse(text) as unknown;
    const handles = new Set<string>();
    collect(data, handles);
    if (!handles.size) return response;
    const ranks = await ranksByHandle(env, handles, proven);
    /* The country flag each person shows beside their codename (release
       flags, social/codename-flag.ts), looked up on its own so that a
       failure there never costs the ranks. */
    let flags = new Map<string, string>();
    try { flags = await flagsByHandle(env, handles); } catch (e) {
      if (!/no such (column|table)/i.test(String((e as Error)?.message ?? e))) console.error("[guerillatype-api] adding flags to an answer failed", e);
    }
    let worn = new Map<string, string[]>(), body = new Map<string, string>();
    if (/"pic":"m:head:/.test(text)) {
      try { ({ worn, body } = await looksByHandle(env, handles)); } catch (e) {
        if (!notReady(e)) console.error("[guerillatype-api] adding what is worn to an answer failed", e);
      }
    }
    if (!ranks.size && !flags.size && !worn.size && !body.size) return response;
    stamp(data, ranks);
    stamp(data, flags, FLAG_KEYS);
    stampWorn(data, worn);
    stampBody(data, body);
    const headers = new Headers(response.headers);
    headers.delete("Content-Length");
    return new Response(JSON.stringify(data), { status: response.status, statusText: response.statusText, headers });
  } catch (e) {
    console.error("[guerillatype-api] adding ranks to an answer failed", e);
    return response;
  }
}
