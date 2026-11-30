import { HttpError } from "../http.js";
import { sha256Hex } from "../crypto.js";
import { boardSpec, periodEnd } from "../../../../src/assets/js/engine/ranked.js";
import type { Env } from "../env.js";

/* A board entry is a run its holder typed, and one typed run counts once
   (release 246; the data audit of 30 November 2026, F1 to F3).

   Every keystroke log a board, a duel or a camp race accepts leaves a
   fingerprint in lb_logs (migration 0076): SHA-256 of its keys and the
   gaps between them. A log whose fingerprint is there already is
   refused by every board (`copied`) and counts nothing more, so a
   replayed log adds no team characters, league characters, rival
   average, Most improved run, Skill run, boss damage or time typed:
   everything a run adds hangs on its first acceptance.

   On a board whose text is the same for everyone that period (the daily,
   weekly and yearly boards, the weekly hour, a quote's own board) a run
   can also be a copy of someone else's with every gap scaled or nudged.
   For those the row keeps the keys alone (`ops`, their fingerprint) and
   the gaps, and a run with the same keys, slip for slip, whose gaps
   correlate above NEAR_CORR with an accepted run's is refused too. Two
   people never type the same text with the same slips and fixes, key
   for key; two runs of one person rarely do, and when they do their
   rhythm is not the same to 0.95. The proofs of those boards are not
   published until the period closes (proofHeld; a quote's own board,
   which never closes, 30 days after the entry), so there is nothing to
   copy while the board is open.

   A run faster than REVIEW_WPM waits for the owner (lb_pending, the
   desk's Runs to review): its typist sees it as pending, and nobody
   else sees it until it is cleared.

   Every helper that writes here and is called after a run was accepted
   never throws: a failure must not cost a run its place. */

/* Correlation of the gaps above which a run of the same keys is a copy. */
export const NEAR_CORR = 0.95;
/* Accepted runs of the same keys compared against, at most. */
const NEAR_MAX_ROWS = 200;
/* A run faster than this waits for the owner's review. */
export const REVIEW_WPM = 180;
/* How long a fingerprint is kept: a year, longer than any board's
   period but all time, whose texts never repeat except a quote's. */
const KEEP_MS = 400 * 86_400_000;

const CREATE = [
  `CREATE TABLE IF NOT EXISTS lb_logs (
    hash TEXT PRIMARY KEY, board TEXT NOT NULL, period TEXT NOT NULL,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL, ops TEXT, gaps TEXT, at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_lb_logs_ops ON lb_logs(board, period, ops)`,
  `CREATE INDEX IF NOT EXISTS idx_lb_logs_user ON lb_logs(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_lb_logs_at ON lb_logs(at)`,
  `CREATE TABLE IF NOT EXISTS lb_pending (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    board TEXT NOT NULL, layout TEXT NOT NULL, seed INTEGER NOT NULL, start_ms INTEGER NOT NULL,
    wpm REAL NOT NULL, raw REAL NOT NULL, acc REAL NOT NULL, consistency REAL NOT NULL, ms INTEGER NOT NULL,
    chars INTEGER NOT NULL, correct INTEGER NOT NULL, proof_key TEXT NOT NULL, at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_lb_pending_user ON lb_pending(user_id, board)`,
];
let made = false;
/* Made on first use as well as by migration 0076. */
export async function ensureFairness(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

/* ── Which boards ─────────────────────────────────────────────────── */

/* Is this board's text the same for everyone in a period? */
export function fixedText(board: string): boolean {
  const s = boardSpec(board);
  return !!s && !!(s.daily || s.weekly || s.yearly || s.hour || s.list === "quote-one");
}

/* How long a quote's own board holds an entry's proof (the owner, 30
   November 2026): its board never closes, so its proofs are held a
   fixed time from the run instead, while the near match guards it. */
export const QUOTE_PROOF_HOLD_MS = 30 * 86_400_000;

/* Whether the proof of an entry on `board` in `period`, set at `at`, is
   held back now, and from when it may be watched: a fixed text's board
   publishes its proofs once its period has closed, and a quote's own
   board, which never closes, 30 days after the entry was set. Every
   other board's text is drawn afresh for each ticket, so its proofs are
   public at once. */
export function proofHeld(board: string, period: string, nowMs = Date.now(), at?: string): { held: boolean; opensAt: string | null } {
  if (!fixedText(board)) return { held: false, opensAt: null };
  const s = boardSpec(board)!;
  if (s.list === "quote-one") {
    const set = Date.parse(at ?? "");
    if (!Number.isFinite(set)) return { held: true, opensAt: null };
    const opens = set + QUOTE_PROOF_HOLD_MS;
    return opens <= nowMs ? { held: false, opensAt: null } : { held: true, opensAt: new Date(opens).toISOString() };
  }
  const end = periodEnd(period);
  if (end == null) return { held: true, opensAt: null };
  return end <= nowMs ? { held: false, opensAt: null } : { held: true, opensAt: new Date(end).toISOString() };
}

/* ── Fingerprints ─────────────────────────────────────────────────── */

export interface Print { hash: string; ops: string; gaps: number[] }

/* A log's fingerprints: of every key and gap (whole milliseconds, as a
   log at quantum 1 holds them), and of the keys alone. */
export async function fingerprint(entries: [string, number][]): Promise<Print> {
  const gaps = entries.map((e) => Math.round(Number(e[1]) || 0));
  const keys = entries.map((e) => String(e[0]));
  const [hash, ops] = await Promise.all([
    sha256Hex(JSON.stringify([keys, gaps])),
    sha256Hex(JSON.stringify(keys)),
  ]);
  return { hash, ops, gaps };
}

/* Pearson's correlation of two equally long lists of gaps, the first
   (the time to the first key, always 0) left out. Two lists with no
   spread at all correlate fully when they are equal. */
export function correlation(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  if (n < 3) return a.length === b.length && a.every((x, i) => x === b[i]) ? 1 : 0;
  let sa = 0, sb = 0;
  for (let i = 1; i < n; i++) { sa += a[i]!; sb += b[i]!; }
  const m = n - 1, ma = sa / m, mb = sb / m;
  let ab = 0, aa = 0, bb = 0;
  for (let i = 1; i < n; i++) {
    const x = a[i]! - ma, y = b[i]! - mb;
    ab += x * y; aa += x * x; bb += y * y;
  }
  if (!aa || !bb) return aa === bb && a.slice(1, n).every((x, i) => x === b[i + 1]) ? 1 : 0;
  return ab / Math.sqrt(aa * bb);
}

/* Is this log, or a copy of it with its gaps changed, one this board
   accepted already? `fixed` asks the near match too. */
export async function seenBefore(env: Env, board: string, period: string, p: Print): Promise<boolean> {
  await ensureFairness(env);
  if (await env.DB.prepare(`SELECT 1 FROM lb_logs WHERE hash = ?`).bind(p.hash).first()) return true;
  if (!fixedText(board)) return false;
  const { results } = await env.DB.prepare(
    `SELECT gaps FROM lb_logs WHERE board = ? AND period = ? AND ops = ? AND gaps IS NOT NULL LIMIT ${NEAR_MAX_ROWS}`,
  ).bind(board, period, p.ops).all<{ gaps: string }>();
  for (const r of results ?? []) {
    const g = r.gaps.split(",").map(Number);
    if (g.length === p.gaps.length && correlation(g, p.gaps) > NEAR_CORR) return true;
  }
  return false;
}

/* Record a log as accepted. -> true if it was not seen before; false if
   another request recorded the same log first (two sent at once), or
   the account is gone, so the caller counts nothing. The gaps are kept only for a fixed text's
   board, where the near match reads them. */
export async function claimLog(env: Env, p: Print, board: string, period: string, userId: string, nowMs = Date.now()): Promise<boolean> {
  try {
    await ensureFairness(env);
    const fixed = fixedText(board);
    const r = await env.DB.prepare(
      `INSERT INTO lb_logs (hash, board, period, user_id, ops, gaps, at)
       SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?4)
       ON CONFLICT (hash) DO NOTHING`,
    ).bind(p.hash, board, period, userId, fixed ? p.ops : null, fixed ? p.gaps.join(",") : null, new Date(nowMs).toISOString()).run();
    return (r.meta.changes ?? 0) > 0;
  } catch (e) {
    /* Counted rather than lost: a failure here must not cost the run. */
    console.error("[guerillatype-api] could not record a run's fingerprint", e);
    return true;
  }
}

/* Remove my entries: the account and the gaps go; the fingerprint,
   which names nobody, stays, so the same log is still refused. */
export async function forgetLogs(env: Env, userId: string): Promise<void> {
  try {
    await ensureFairness(env);
    await env.DB.prepare(`UPDATE lb_logs SET user_id = NULL, gaps = NULL WHERE user_id = ?`).bind(userId).run();
  } catch (e) {
    console.error("[guerillatype-api] could not clear a person's run fingerprints", e);
  }
}

/* The hourly sweep: the gaps of a period that has closed (no run can be
   sent to it any more), and fingerprints a year old. */
export async function sweepLogs(env: Env, nowMs = Date.now(), limit = 500): Promise<number> {
  await ensureFairness(env);
  const old = await env.DB.prepare(`DELETE FROM lb_logs WHERE rowid IN (SELECT rowid FROM lb_logs WHERE at < ? LIMIT ?)`)
    .bind(new Date(nowMs - KEEP_MS).toISOString(), limit).run();
  /* A day's or a week's gaps once it has been closed a day: the longest
     ticket has long expired by then. */
  const { results } = await env.DB.prepare(
    `SELECT DISTINCT board, period FROM lb_logs WHERE gaps IS NOT NULL AND period <> 'all' LIMIT 200`,
  ).all<{ board: string; period: string }>();
  for (const r of results ?? []) {
    const end = periodEnd(r.period);
    if (end != null && end + 86_400_000 < nowMs) {
      await env.DB.prepare(`UPDATE lb_logs SET gaps = NULL WHERE board = ? AND period = ?`).bind(r.board, r.period).run();
    }
  }
  return old.meta.changes ?? 0;
}

/* ── Rate ─────────────────────────────────────────────────────────── */

/* Submits per account per board (SUBMIT_LIMIT, wrangler.jsonc): far
   more than a person can type on the shortest board, far fewer than a
   script would send. Checked before the ticket is spent, so a refused
   submit can be sent again. */
export async function limitSubmit(env: Env, userId: string, board: string): Promise<void> {
  if (!env.SUBMIT_LIMIT) return;
  const { success } = await env.SUBMIT_LIMIT.limit({ key: `${userId}:${board}` });
  if (!success) throw new HttpError(429, "rate_limited", "Too many runs sent to this board just now. Wait a minute and try again.");
}
