import { SELF, env } from "cloudflare:test";
import { resolveUser } from "../src/db.js";
import { mintSession } from "../src/auth/session.js";
import { issueTicket } from "../src/lb/ticket.js";
import { boardSpec, rankedText } from "../../../src/assets/js/engine/ranked.js";
import { verifyRun } from "../../../src/assets/js/engine/verify.js";
import { encodeLog, toBase64Url, MARK_BACKSPACE } from "../../../src/assets/js/share/codec.js";
import { mulberry32 } from "../../../src/assets/js/util/rng.js";

/* Shared by lb.test.ts, profile.test.ts and social.test.ts. */

export const ORIGIN = "https://guerillatype.com";
export const API = "https://api.test";
const DAY = 86_400_000;

export async function clearAll(): Promise<void> {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM keyboard_shelf"),
    env.DB.prepare("DELETE FROM kept_ranks"),
    env.DB.prepare("DELETE FROM lb_logs"),
    env.DB.prepare("DELETE FROM lb_pending"),
    env.DB.prepare("DELETE FROM trade_arrivals"),
    env.DB.prepare("DELETE FROM trade_import_owed"),
    env.DB.prepare("DELETE FROM trade_import_holds"),
    env.DB.prepare("DELETE FROM trade_additions"),
    env.DB.prepare("DELETE FROM seq_entries"),
    env.DB.prepare("DELETE FROM seq_tickets"),
    env.DB.prepare("DELETE FROM seq_near_end"),
    env.DB.prepare("DELETE FROM game_entries"),
    env.DB.prepare("DELETE FROM game_tickets"),
    env.DB.prepare("DELETE FROM game_daily"),
    env.DB.prepare("DELETE FROM trade_log"),
    env.DB.prepare("DELETE FROM trade_offers"),
    env.DB.prepare("DELETE FROM trade_listings"),
    env.DB.prepare("DELETE FROM trade_credits"),
    env.DB.prepare("DELETE FROM trade_holdings"),
    env.DB.prepare("DELETE FROM given_badges"),
    env.DB.prepare("DELETE FROM test_grants"),
    env.DB.prepare("DELETE FROM trade_purses"),
    env.DB.prepare("DELETE FROM family_members"),
    env.DB.prepare("DELETE FROM families"),
    env.DB.prepare("DELETE FROM class_pupils"),
    env.DB.prepare("DELETE FROM classes"),
    env.DB.prepare("DELETE FROM team_typing"),
    env.DB.prepare("DELETE FROM team_members"),
    env.DB.prepare("DELETE FROM shared_achievements"),
    env.DB.prepare("DELETE FROM shared_counts"),
    env.DB.prepare("DELETE FROM group_league_typing"),
    env.DB.prepare("DELETE FROM group_league"),
    env.DB.prepare("DELETE FROM bracket_matches"),
    env.DB.prepare("DELETE FROM bracket_players"),
    env.DB.prepare("DELETE FROM brackets"),
    env.DB.prepare("DELETE FROM relay_parts"),
    env.DB.prepare("DELETE FROM relay_members"),
    env.DB.prepare("DELETE FROM relays"),
    env.DB.prepare("DELETE FROM rival_pairs"),
    env.DB.prepare("DELETE FROM rival_standins"),
    env.DB.prepare("DELETE FROM rival_optouts"),
    env.DB.prepare("DELETE FROM rival_optins"),
    env.DB.prepare("DELETE FROM rival_speeds"),
    env.DB.prepare("DELETE FROM rival_weeks"),
    env.DB.prepare("DELETE FROM study_partners"),
    env.DB.prepare("DELETE FROM book_pairs"),
    env.DB.prepare("DELETE FROM feed_events"),
    env.DB.prepare("DELETE FROM feed_prefs"),
    env.DB.prepare("DELETE FROM group_reading_progress"),
    env.DB.prepare("DELETE FROM group_readings"),
    env.DB.prepare("DELETE FROM group_boss_parts"),
    env.DB.prepare("DELETE FROM group_boss_wins"),
    env.DB.prepare("DELETE FROM group_bosses"),
    env.DB.prepare("DELETE FROM group_race_runs"),
    env.DB.prepare("DELETE FROM group_races"),
    env.DB.prepare("DELETE FROM group_members"),
    env.DB.prepare("DELETE FROM friend_groups"),
    env.DB.prepare("DELETE FROM week_time"),
    env.DB.prepare("DELETE FROM notices"),
    env.DB.prepare("DELETE FROM duel_rounds"),
    env.DB.prepare("DELETE FROM duel_series"),
    env.DB.prepare("DELETE FROM duels"),
    env.DB.prepare("DELETE FROM inbox_prefs"),
    env.DB.prepare("DELETE FROM send_budget"),
    env.DB.prepare("DELETE FROM suggest_budget"),
    env.DB.prepare("DELETE FROM ratings"),
    env.DB.prepare("DELETE FROM rating_runs"),
    env.DB.prepare("DELETE FROM text_difficulty"),
    env.DB.prepare("DELETE FROM rating_jobs"),
    env.DB.prepare("DELETE FROM lb_flags"),
    env.DB.prepare("DELETE FROM league_places"),
    env.DB.prepare("DELETE FROM league_members"),
    env.DB.prepare("DELETE FROM league_weeks"),
    env.DB.prepare("DELETE FROM lb_time"),
    env.DB.prepare("DELETE FROM lb_time_clock"),
    env.DB.prepare("DELETE FROM lb_skill_runs"),
    env.DB.prepare("DELETE FROM lb_skill"),
    env.DB.prepare("DELETE FROM lb_runs"),
    env.DB.prepare("DELETE FROM hour_runs"),
    env.DB.prepare("DELETE FROM season_honors"),
    env.DB.prepare("DELETE FROM season_closes"),
    env.DB.prepare("DELETE FROM lb_entries"),
    env.DB.prepare("DELETE FROM place_days"),
    env.DB.prepare("DELETE FROM lb_tickets"),
    env.DB.prepare("DELETE FROM friend_asks"),
    env.DB.prepare("DELETE FROM follows"),
    env.DB.prepare("DELETE FROM owner_friend_done"),
    env.DB.prepare("DELETE FROM blocks"),
    env.DB.prepare("DELETE FROM public_profiles"),
    env.DB.prepare("DELETE FROM sessions"),
    env.DB.prepare("DELETE FROM identities"),
    env.DB.prepare("DELETE FROM users"),
  ]);
}

let seq = 0;

/* A signed-in account. `ageMs` backdates its creation (votes need an
   account at least a day old), so the default is two days. */
export async function signIn(ageMs = 2 * DAY, { welcome = false }: { welcome?: boolean } = {}) {
  seq++;
  const id = `${Date.now()}-${seq}-${Math.random().toString(36).slice(2, 8)}`;
  const u = await resolveUser(env, "google", { providerUserId: id, email: `p${id}@example.com`, name: null, avatarUrl: null });
  /* A new account's welcome dispatch (social/welcome.ts) is tested in
     welcome.test.ts; every other test starts from an empty Field Post,
     as it did before, unless it asks to keep it. */
  if (!welcome) await env.DB.prepare("DELETE FROM notices WHERE user_id = ? AND kind = 'welcome'").bind(u.id).run();
  await env.DB.prepare("UPDATE users SET created_at = ? WHERE id = ?")
    .bind(new Date(Date.now() - ageMs).toISOString(), u.id).run();
  const { token } = await mintSession(env, u.id, "test");
  return { u, token, h: { Authorization: `Bearer ${token}`, Origin: ORIGIN } as Record<string, string> };
}

/* Each public read from its own address, as real visitors are: the
   public routes are limited per address. */
let ipSeq = 0;
export const anonHeaders = (): Record<string, string> => ({ "CF-Connecting-IP": `198.51.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`, Origin: ORIGIN });

export const call = (method: string, path: string, headers: Record<string, string> = {}, body?: unknown) =>
  SELF.fetch(API + path, {
    method,
    headers: body === undefined ? headers : { ...headers, "Content-Type": "application/json" },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

export type Entry = [string, number];

/* A keystroke log a person could have typed: gaps of 80 to 260 ms, a
   slip now and then that is backspaced and fixed. A time board stops at
   the bell; a words board types to the end. */
export function typeRun(target: string, board: string, opts: { seed?: number; errRate?: number; gap?: (r: () => number) => number } = {}): Entry[] {
  const rng = mulberry32(opts.seed ?? 7);
  const gap = opts.gap ?? ((r) => 80 + Math.floor(r() * 180));
  const errRate = opts.errRate ?? 0.01;
  const spec = boardSpec(board)!;
  const limit = spec.mode === "time" ? spec.duration * 1000 : Infinity;
  const out: Entry[] = [];
  let t = 0;
  const push = (op: string) => {
    const d = out.length ? gap(rng) : 0;
    if (t + d > limit) return false;
    t += d;
    out.push([op, d]);
    return true;
  };
  for (const ch of Array.from(target)) {
    if (rng() < errRate) {
      if (!push(ch === "x" ? "z" : "x")) break;
      if (!push(MARK_BACKSPACE)) break;
    }
    if (!push(ch)) break;
  }
  return out;
}

export const pack = (log: Entry[]) => toBase64Url(encodeLog(log, { quantum: 1 }));

/* What an honest browser claims for a log: the engine's numbers, which
   verifyRun reproduces (scripts/check-verify.mjs). A time run's card time
   is the bell plus a frame. */
export function claimFor(log: Entry[], board: string, seed: number) {
  const v = verifyRun({ target: rankedText(board, seed), log, board });
  const spec = boardSpec(board)!;
  return { wpm: v.wpm, raw: v.raw, acc: v.acc, ms: spec.mode === "time" ? spec.duration * 1000 + 12 : v.ms };
}

/* A ticket issued `agoMs` ago (a run takes time, and the Worker refuses
   a run longer than its ticket's age). */
export async function ticketFor(userId: string, board: string, agoMs = 120_000) {
  const t = await issueTicket(env, userId, board, Date.now() - agoMs);
  return { ticket: t.ticket, seed: t.payload.s, period: t.response.period, nonce: t.payload.n };
}

/* Ticket, honest log, honest claim: one submission ready to send. The
   Worker refuses a run longer than its ticket's age (too_quick), so unless
   a test fixes the age, the ticket is aged to fit the log: the weekly
   challenge's text changes every week and some weeks it is long enough
   that a person at this pace needs more than the default two minutes. */
export async function honestSubmission(userId: string, board: string, opts: { seed?: number; agoMs?: number } = {}) {
  let agoMs = opts.agoMs ?? 120_000;
  for (let attempt = 0; ; attempt++) {
    const t = await ticketFor(userId, board, agoMs);
    const log = typeRun(rankedText(board, t.seed), board, { seed: opts.seed });
    const ms = log.reduce((sum, e) => sum + e[1], 0);
    if (opts.agoMs !== undefined || ms + 5_000 <= agoMs || attempt >= 4) {
      return { t, log, body: { ticket: t.ticket, log: pack(log), claimed: claimFor(log, board, t.seed) } };
    }
    agoMs = Math.ceil(ms * 1.25) + 10_000;
  }
}

/* An entry straight into the table, for board tests that are about
   ordering rather than verification. */
export async function putEntry(userId: string, board: string, period: string, wpm: number, at: string, proofKey: string | null = null) {
  await env.DB.prepare(
    `INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, proof_key, seed)
     VALUES (?, ?, ?, ?, ?, 97, 80, 15000, ?, ?, 1)`,
  ).bind(board, period, userId, wpm, wpm + 3, at, proofKey).run();
}
