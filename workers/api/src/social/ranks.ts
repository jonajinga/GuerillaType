import { HANDLE_RE, limitUser, readJsonObject } from "./common.js";
import { assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { rankOfLevel, rankByNo, cleanKept, keptStep, mergeKept } from "../../../../src/assets/js/engine/rank.js";
import { flagsByHandle } from "./codename-flag.js";
import { wornByHandle } from "./worn.js";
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
   first level or above earn it, and it is never lost. This service keeps
   each account's rank in kept_ranks (migration 0081), and it is the rank
   that goes beside the codename. Two things raise it:
     1. A ranked run this service replayed and kept for Skill
        (lb/time-skill.ts, recordSkill): a qualifying run here is an
        accepted timed or word run of 30 seconds or more, at the level
        the person's track shows after it.
     2. The rank the person's own devices report (PUT /me/rank, below):
        their device counts every run that counts toward its level, not
        only ranked ones.
   The higher of the two wins, and nothing lowers it. The migration gave
   every account that had a level the rank of that level, once, so nobody
   lost a rank in the change.

   An account with no row yet falls back to what it had before, in this
   order: the level the service measured (lb_skill, its level kept with
   the level's own grace, migration 0061), or the level its public
   profile publishes (PUT /me/public, the summary's skill), or none, and
   the page shows the codename alone. These are public already: a Skill
   standing is on the public Skill board, and a published level on the
   public page. A kept rank says nothing that was not shown before, in
   coarser words.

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

/* The level a person's rank stands on: their measured Skill level, or
   the level their public profile publishes. Exported for the tests. */
export function rankLevel(verified: unknown, published: unknown): number | null {
  const v = Number(verified), p = Number(published);
  if (verified !== null && verified !== undefined && Number.isFinite(v) && v >= 1) return Math.floor(v);
  if (published !== null && published !== undefined && Number.isFinite(p) && p >= 1) return Math.floor(p);
  return null;
}

const notReady = (e: unknown) => /no such (column|table)/i.test(String((e as Error)?.message ?? e));

let made = false;
/* Made on first use as well as by migration 0081, so a Worker deployed
   before the migration neither fails a run nor an answer. */
export async function ensureKeptRanks(env: Env): Promise<void> {
  if (made) return;
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS kept_ranks (
       user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
       rank_no INTEGER NOT NULL,
       held TEXT NOT NULL DEFAULT '{}',
       updated_at TEXT NOT NULL) WITHOUT ROWID`,
  ).run();
  made = true;
}

type Kept = ReturnType<typeof cleanKept>;
const parseHeld = (text: unknown): unknown => { try { return JSON.parse(String(text ?? "{}")); } catch { return {}; } };

/* The rank kept for an account, or null with no row. */
async function readKept(env: Env, userId: string): Promise<Kept | null> {
  const row = await env.DB.prepare(`SELECT rank_no, held FROM kept_ranks WHERE user_id = ?`)
    .bind(userId).first<{ rank_no: number; held: string }>();
  return row ? cleanKept({ n: row.rank_no, held: parseHeld(row.held) }) : null;
}

/* Write a kept rank, never below the row's own: the rank is the higher,
   and the counts the larger of the two (the same fold the devices use). */
async function writeKept(env: Env, userId: string, kept: Kept): Promise<Kept> {
  const k = cleanKept(kept);
  if (k.n < 1) return k;
  await env.DB.prepare(
    `INSERT INTO kept_ranks (user_id, rank_no, held, updated_at)
       SELECT ?1, ?2, ?3, ?4 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1)
     ON CONFLICT (user_id) DO UPDATE SET rank_no = MAX(kept_ranks.rank_no, excluded.rank_no),
       held = excluded.held, updated_at = excluded.updated_at`,
  ).bind(userId, k.n, JSON.stringify(k.held), new Date().toISOString()).run();
  return (await readKept(env, userId)) ?? k;
}

/* One ranked run the service kept for Skill, at `level` once its track
   was worked out. Call it BEFORE the track's row is written: with no
   rank kept yet, the rank of the best level the account already had is
   taken as its rank (the lazy form of the migration's backfill, for an
   account that had no level when the migration ran), so a first run
   never lowers anyone, and the new level counts as a run, not as a rank.
   It never fails a run. */
export async function keepRankStep(env: Env, userId: string, level: number): Promise<void> {
  try {
    await ensureKeptRanks(env);
    let kept = await readKept(env, userId);
    if (!kept) {
      const had = await env.DB.prepare(
        `SELECT MAX(COALESCE(level, 1 + CAST(wpm / 5 AS INTEGER))) AS lvl FROM lb_skill WHERE user_id = ?`,
      ).bind(userId).first<{ lvl: number | null }>();
      kept = cleanKept({ n: rankOfLevel(had?.lvl ?? 0)?.n ?? 0 });
    }
    await writeKept(env, userId, keptStep(kept, level));
  } catch (e) {
    console.error("[guerillatype-api] keeping a rank failed", e);
  }
}

/* PUT /me/rank { rankNo, held? } -> { rankNo, held }: the rank this
   account's browser has kept, folded into the one the service keeps (the
   higher rank, the larger counts), and the folded rank sent back, so a
   device that typed less takes the rank another device or a ranked run
   earned. Only numbers: a rank from 0 to 17, and counts for the ranks
   above it. It is believed as a published level is: every rank is shown
   to the person's own friends and boards only as a rank, never as a
   speed. */
export async function putMyRank(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 512, "That is not a rank.");
  const sent = cleanKept({ n: body.rankNo, held: body.held });
  try {
    await ensureKeptRanks(env);
    const have = await readKept(env, user.id);
    const merged = mergeKept(have, sent);
    const kept = merged.n >= 1 ? await writeKept(env, user.id, merged) : merged;
    return json({ rankNo: kept.n, held: kept.held }, request, env);
  } catch (e) {
    if (!notReady(e)) console.error("[guerillatype-api] keeping a rank from a device failed", e);
    return json({ rankNo: sent.n, held: sent.held }, request, env);
  }
}

/* Handles -> rank numbers, for those with one. */
export async function ranksByHandle(env: Env, handles: Iterable<string>, kept = true): Promise<Map<string, number>> {
  const list = [...new Set(handles)].filter((h) => HANDLE_RE.test(h)).slice(0, MAX_HANDLES);
  const out = new Map<string, number>();
  if (!list.length) return out;
  if (kept) {
    /* A database made before migration 0081 has no table until the first
       run or report makes it; until then the level's own rank stands. */
    try { await ensureKeptRanks(env); } catch { kept = false; }
  }
  const stmts = [];
  for (let i = 0; i < list.length; i += CHUNK) {
    const part = list.slice(i, i + CHUNK);
    stmts.push(env.DB.prepare(
      `SELECT u.handle AS handle,
              (SELECT MAX(COALESCE(s.level, 1 + CAST(s.wpm / 5 AS INTEGER))) FROM lb_skill s WHERE s.user_id = u.id) AS verified,
              json_extract(p.summary, '$.skill.level') AS published,
              ${kept ? "k.rank_no" : "NULL"} AS kept
         FROM users u LEFT JOIN public_profiles p ON p.user_id = u.id
         ${kept ? "LEFT JOIN kept_ranks k ON k.user_id = u.id" : ""}
        WHERE u.handle IN (${part.map(() => "?").join(", ")})`,
    ).bind(...part));
  }
  const res = await env.DB.batch<{ handle: string; verified: number | null; published: number | null; kept: number | null }>(stmts);
  for (const r of res) {
    for (const row of r.results ?? []) {
      /* The kept rank, else the level's own (an account with no row). */
      const keptNo = Number(row.kept);
      const rank = keptNo >= 1 ? rankByNo(keptNo) : rankOfLevel(rankLevel(row.verified, row.published));
      if (rank) out.set(row.handle, rank.n);
    }
  }
  return out;
}

/* A JSON answer with `rankNo` beside every handle that has a rank, and
   `flagCc` beside every one that shows a country flag (release flags,
   social/codename-flag.ts). */
export async function withRanks(response: Response, env: Env): Promise<Response> {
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
    const ranks = await ranksByHandle(env, handles);
    /* The country flag each person shows beside their codename (release
       flags, social/codename-flag.ts), looked up on its own so that a
       failure there never costs the ranks. */
    let flags = new Map<string, string>();
    try { flags = await flagsByHandle(env, handles); } catch (e) {
      if (!/no such (column|table)/i.test(String((e as Error)?.message ?? e))) console.error("[guerillatype-api] adding flags to an answer failed", e);
    }
    let worn = new Map<string, string[]>();
    if (/"pic":"m:head:/.test(text)) {
      try { worn = await wornByHandle(env, handles); } catch (e) {
        if (!notReady(e)) console.error("[guerillatype-api] adding what is worn to an answer failed", e);
      }
    }
    if (!ranks.size && !flags.size && !worn.size) return response;
    stamp(data, ranks);
    stamp(data, flags, FLAG_KEYS);
    stampWorn(data, worn);
    const headers = new Headers(response.headers);
    headers.delete("Content-Length");
    return new Response(JSON.stringify(data), { status: response.status, statusText: response.statusText, headers });
  } catch (e) {
    console.error("[guerillatype-api] adding ranks to an answer failed", e);
    return response;
  }
}
