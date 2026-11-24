import { HANDLE_RE } from "./common.js";
import { rankOfLevel } from "../../../../src/assets/js/engine/rank.js";
import { flagsByHandle } from "./codename-flag.js";
import type { Env } from "../env.js";

/* Ranks beside codenames (plans/guerrilla-theme.md, items 1 and 2; the
   owner, 22 November 2026: "Definitely add their ranks to their
   handles").

   Wherever this service names a person, by the `handle` key of an
   object in a JSON answer (a board's row, a friend, a duel's two sides,
   a profile), withRanks adds `rankNo` beside it (and `fromRankNo` beside
   a dispatch's `from`, `withRankNo` beside a shared book's `with`): the
   number of that person's rank, 1 (Recruit) to 12 (Legend), from
   src/assets/js/engine/rank.js. Only the rank's number travels, never
   the level or the speed under it.

   Where it comes from, in this order:
     1. The skill this service measured itself: the person's Skill
        standing (lb/time-skill.ts, lb_skill), from ranked runs it
        replayed, on their best track. Its level keeps the level's own
        grace (lb_skill.level, migration 0061), so it cannot be claimed.
     2. Otherwise the level their public profile publishes (PUT
        /me/public, the summary's skill), which that page already shows.
     3. Otherwise none, and the page shows the codename alone.
   Both are public already: a Skill standing is on the public Skill
   board, and a published level on the public page. So a rank says
   nothing about anyone that was not shown before, in coarser words.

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

/* Handles -> rank numbers, for those with one. */
export async function ranksByHandle(env: Env, handles: Iterable<string>): Promise<Map<string, number>> {
  const list = [...new Set(handles)].filter((h) => HANDLE_RE.test(h)).slice(0, MAX_HANDLES);
  const out = new Map<string, number>();
  if (!list.length) return out;
  const stmts = [];
  for (let i = 0; i < list.length; i += CHUNK) {
    const part = list.slice(i, i + CHUNK);
    stmts.push(env.DB.prepare(
      `SELECT u.handle AS handle,
              (SELECT MAX(COALESCE(s.level, 1 + CAST(s.wpm / 5 AS INTEGER))) FROM lb_skill s WHERE s.user_id = u.id) AS verified,
              json_extract(p.summary, '$.skill.level') AS published
         FROM users u LEFT JOIN public_profiles p ON p.user_id = u.id
        WHERE u.handle IN (${part.map(() => "?").join(", ")})`,
    ).bind(...part));
  }
  const res = await env.DB.batch<{ handle: string; verified: number | null; published: number | null }>(stmts);
  for (const r of res) {
    for (const row of r.results ?? []) {
      const rank = rankOfLevel(rankLevel(row.verified, row.published));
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
    if (!ranks.size && !flags.size) return response;
    stamp(data, ranks);
    stamp(data, flags, FLAG_KEYS);
    const headers = new Headers(response.headers);
    headers.delete("Content-Length");
    return new Response(JSON.stringify(data), { status: response.status, statusText: response.statusText, headers });
  } catch (e) {
    console.error("[guerillatype-api] adding ranks to an answer failed", e);
    return response;
  }
}
