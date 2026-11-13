import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { DAY_MS, nowIso } from "../crypto.js";
import { deletePrefix } from "../sweep.js";
import { HANDLE_RE, cacheHeaders, isDay, limitClient, limitUser, readJsonObject, round2, userIdByHandle } from "../social/common.js";
import { TICKET_TTL_MS, issueTicket, readTicket } from "./ticket.js";
import { boardSpec, periodFor, rankedText, utcDay, useRankedWords } from "../../../../src/assets/js/engine/ranked.js";
import ALL_WORDS from "../../../../src/assets/js/engine/ranked-words/all.js";

/* Every language's frozen words, for its daily board (release 22). */
for (const [lang, list] of Object.entries(ALL_WORDS)) useRankedWords(lang, list as string[]);
import { verifyRun, VERIFY_LIMITS } from "../../../../src/assets/js/engine/verify.js";
import { decodeLog, fromBase64Url, toBase64Url } from "../../../../src/assets/js/share/codec.js";
import type { Env } from "../env.js";

/* Leaderboards (M5).

   Every number on a board is one this Worker measured. A run starts with
   a ticket (ticket.ts) that fixes its text; it is submitted as its
   keystroke log; the Worker rebuilds the text from the ticket's seed and
   replays the log with the same verifier the browser has
   (engine/verify.js, built on the walk the results card uses), and puts
   ITS numbers on the board. What the browser claimed is only compared
   with them: a run whose claim differs by more than a word a minute is
   refused, because an honest browser and this replay agree
   (scripts/check-verify.mjs holds them to it).

   Submitting is always an explicit act in the browser, never automatic.
   An accepted run replaces the person's entry only if it is faster, and
   its log is kept in R2 as the proof anyone can replay on /r/. The person
   can remove every entry and proof at any time (DELETE /lb/me), and
   deleting the account removes them too (the rows cascade; the proofs
   live under the account's R2 prefix, which deleteAccount sweeps). */

const MAX_SUBMIT_BYTES = 64 * 1024;
const MIN_ACCOUNT_AGE_MS = DAY_MS;
const CLAIM_TOLERANCE = 1;        // wpm, raw wpm, accuracy points
const TIME_SHORT_MS = 250;        // a time run may end this early and count
const WORDS_MS_TOLERANCE = 1000;  // claimed vs replayed time on a words run
const BOARD_SIZE = 100;
const REPORTS_PER_DAY = 10;
const REPORT_REASONS = ["bot", "impossible", "other"];
/* The first daily board. Nothing before it can exist. */
const FIRST_DAY = "2026-01-01";

export const proofPath = (board: string, period: string, handle: string) =>
  `/lb/${encodeURIComponent(board)}/proof/${encodeURIComponent(handle)}?period=${encodeURIComponent(period)}`;

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

async function accountAgeOk(env: Env, userId: string, nowMs: number): Promise<boolean> {
  const u = await env.DB.prepare(`SELECT created_at FROM users WHERE id = ?`).bind(userId).first<{ created_at: string }>();
  return !!u && nowMs - Date.parse(u.created_at) >= MIN_ACCOUNT_AGE_MS;
}

const tooNew = () => new HttpError(403, "account_too_new", "Ranked runs open 24 hours after an account is created.");

/* POST /lb/ticket { board } -> { ticket, seed, board, period, issuedAt, expiresAt } */
export async function ticket(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Request too large.");
  const board = typeof body.board === "string" ? body.board : "";
  if (!boardSpec(board)) throw new HttpError(400, "bad_board", "No such board.");
  const now = Date.now();
  // Refused here as well as at submit, so nobody types a whole run first.
  if (!(await accountAgeOk(env, user.id, now))) throw tooNew();
  const { response } = await issueTicket(env, user.id, board, now);
  return json(response, request, env);
}

/* The reason a refused run is given: the bot checks share one name, so
   the answer does not say which threshold a script crossed. The full
   list of flags rides along for the person's own results card. */
function reasonFor(flags: string[]): string {
  if (flags.some((f) => f.startsWith("bot_"))) return "bot";
  return flags[0] ?? "rejected";
}

/* POST /lb/submit { ticket, log, claimed: { wpm, raw, acc, ms }, board?, prefs? }
   -> { accepted, rank, best, improved, computed, board, period, reason?, flags? }

   `log` is the keystroke log as share/codec.js encodeLog writes it at
   quantum 1, base64url, NOT deflated. `board`, when sent, must be the
   ticket's. `prefs`, when sent, is the share mask the run was typed with
   and must be 0. Problems with the ticket or the account are HTTP errors;
   a run that was read and refused is a 200 with accepted: false, because
   the ticket was spent on it either way. */
export async function submit(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_SUBMIT_BYTES, "A leaderboard submission is at most 64 KB.");
  if (typeof body.ticket !== "string" || typeof body.log !== "string" || !isPlainObject(body.claimed)) {
    throw new HttpError(400, "bad_request", "A ticket, a log and the claimed numbers are required.");
  }

  const t = await readTicket(env, body.ticket);
  if (t.u !== user.id) throw new HttpError(403, "wrong_ticket", "That ticket was issued to someone else.");
  if (body.board !== undefined && body.board !== t.b) throw new HttpError(400, "wrong_board", "That ticket is for another board.");
  const now = Date.now();
  if (now > t.i + TICKET_TTL_MS) throw new HttpError(410, "ticket_expired", "That ticket has expired. Start a new ranked run.");
  if (!(await accountAgeOk(env, user.id, now))) throw tooNew();

  // Spend it. From here on the ticket is gone whatever the verdict.
  const spent = await env.DB.prepare(`DELETE FROM lb_tickets WHERE nonce = ? AND user_id = ? AND board = ?`)
    .bind(t.n, user.id, t.b).run();
  if (!spent.meta.changes) throw new HttpError(409, "ticket_used", "That ticket has already been used.");

  const board = t.b;
  const spec = boardSpec(board)!;
  const period = periodFor(board, t.i)!;
  const refuse = (reason: string, flags: string[] = [], computed: unknown = null) =>
    json({ accepted: false, reason, flags, computed, board, period }, request, env);

  if (body.prefs !== undefined && body.prefs !== 0) return refuse("settings");

  let bytes: Uint8Array;
  let entries: [string, number][];
  try {
    bytes = fromBase64Url(body.log);
    const decoded = decodeLog(bytes);
    if (decoded.quantum !== 1) return refuse("bad_log");
    entries = decoded.entries as [string, number][];
  } catch {
    return refuse("bad_log");
  }

  const v = verifyRun({ target: rankedText(board, t.s), log: entries, board });
  const computed = {
    wpm: round2(v.wpm), raw: round2(v.raw), acc: round2(v.acc),
    consistency: round2(v.consistency), ms: Math.round(v.ms),
  };
  if (v.flags.length) return refuse(reasonFor(v.flags), v.flags, computed);

  const c = body.claimed as Record<string, unknown>;
  const claimed = [c.wpm, c.raw, c.acc, c.ms];
  if (!claimed.every((x) => typeof x === "number" && Number.isFinite(x))) return refuse("mismatch", [], computed);
  const [cw, cr, ca, cms] = claimed as number[];
  // A time run that ended before the bell is short, whatever its speed.
  if (spec.mode === "time") {
    const d = spec.duration * 1000;
    if (cms! < d - TIME_SHORT_MS) return refuse("short", [], computed);
    if (cms! > d + VERIFY_LIMITS.overtimeMs) return refuse("mismatch", [], computed);
  } else if (Math.abs(cms! - v.ms) > WORDS_MS_TOLERANCE) {
    return refuse("mismatch", [], computed);
  }
  if (Math.abs(cw! - v.wpm) > CLAIM_TOLERANCE || Math.abs(cr! - v.raw) > CLAIM_TOLERANCE || Math.abs(ca! - v.acc) > CLAIM_TOLERANCE) {
    return refuse("mismatch", [], computed);
  }
  // A run cannot have taken longer than the ticket has existed.
  if (now - t.i < v.ms) return refuse("too_quick", [], computed);

  /* Best only. The proof is written under a key of its own (the ticket's
     nonce) BEFORE the row that points at it, and the row only moves to a
     faster run, so a row never points at a missing or a different log.
     Whichever object loses (the old proof, or this one if the row did not
     move) is deleted afterwards. The insert only happens while the
     account exists, so a submission racing an account deletion leaves no
     row, and its object is removed here or by the hourly sweep. */
  const at = new Date(now).toISOString();
  const current = await env.DB.prepare(
    `SELECT wpm, proof_key FROM lb_entries WHERE board = ? AND period = ? AND user_id = ?`,
  ).bind(board, period, user.id).first<{ wpm: number; proof_key: string | null }>();

  let improved = false;
  if (!current || computed.wpm > current.wpm) {
    const key = `u/${user.id}/lb/${board}/${period}/${t.n}.bin`;
    await env.SYNC.put(key, bytes, { httpMetadata: { contentType: "application/octet-stream" } });
    const r = await env.DB.prepare(
      `INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, proof_key, seed)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
       ON CONFLICT (board, period, user_id) DO UPDATE SET
         wpm = excluded.wpm, raw = excluded.raw, acc = excluded.acc, consistency = excluded.consistency,
         ms = excluded.ms, at = excluded.at, proof_key = excluded.proof_key, seed = excluded.seed
       WHERE excluded.wpm > lb_entries.wpm`,
    ).bind(board, period, user.id, computed.wpm, computed.raw, computed.acc, computed.consistency,
      computed.ms, at, key, t.s, user.id).run();
    improved = (r.meta.changes ?? 0) > 0;
    const doomed = improved ? (current?.proof_key ?? null) : key;
    if (doomed) {
      try { await env.SYNC.delete(doomed); } catch (e) {
        console.error("[guerillatype-api] could not delete a superseded proof", e);
      }
    }
  }

  const best = await env.DB.prepare(
    `SELECT wpm, raw, acc, consistency, ms, at FROM lb_entries WHERE board = ? AND period = ? AND user_id = ?`,
  ).bind(board, period, user.id).first<{ wpm: number; raw: number; acc: number; consistency: number; ms: number; at: string }>();
  const rank = best ? await rankOf(env, board, period, best.wpm, best.at) : null;
  return json({ accepted: true, improved, rank, best, computed, board, period }, request, env);
}

/* 1 + how many entries are ahead: faster, or as fast and earlier. */
async function rankOf(env: Env, board: string, period: string, wpm: number, at: string): Promise<number> {
  const r = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM lb_entries WHERE board = ? AND period = ? AND (wpm > ? OR (wpm = ? AND at < ?))`,
  ).bind(board, period, wpm, wpm, at).first<{ n: number }>();
  return (r?.n ?? 0) + 1;
}

function periodParam(url: URL, board: string): string {
  const spec = boardSpec(board)!;
  const asked = url.searchParams.get("period");
  if (spec.yearly) {
    const year = utcDay(Date.now()).slice(0, 4);
    const p = asked ?? year;
    if (!/^\d{4}$/.test(p) || p < "2026" || p > year) throw new HttpError(400, "bad_period", "The year's board's period is a year, YYYY.");
    return p;
  }
  if (!spec.daily) {
    if (asked !== null && asked !== "all") throw new HttpError(400, "bad_period", "This board has one period: all.");
    return "all";
  }
  const today = utcDay(Date.now());
  const p = asked ?? today;
  const tomorrow = utcDay(Date.now() + DAY_MS);
  if (!isDay(p) || p < FIRST_DAY || p > tomorrow) throw new HttpError(400, "bad_period", "The daily board's period is a date, YYYY-MM-DD.");
  return p;
}

interface Row {
  user_id: string; handle: string; wpm: number; raw: number; acc: number; consistency: number;
  ms: number; at: string; proof_key: string | null; pub: number;
}

const SELECT_ROWS = `SELECT e.user_id, u.handle, e.wpm, e.raw, e.acc, e.consistency, e.ms, e.at, e.proof_key,
         (p.user_id IS NOT NULL) AS pub
    FROM lb_entries e JOIN users u ON u.id = e.user_id
    LEFT JOIN public_profiles p ON p.user_id = e.user_id`;

const entryOf = (r: Row, rank: number, board: string, period: string) => ({
  rank, handle: r.handle, wpm: r.wpm, raw: r.raw, acc: r.acc, consistency: r.consistency, ms: r.ms, at: r.at,
  public: !!r.pub, proof: r.proof_key ? proofPath(board, period, r.handle) : null,
});

/* GET /lb/:board?period=all|YYYY-MM-DD&friends=1
   -> { board, period, entries: [{ rank, handle, wpm, raw, acc, consistency, ms, at, public, proof }], me? }

   Public. Signed out it is the same for everyone and cached for a
   minute. Signed in it hides the entries of people you blocked (ranks
   stay the board's ranks), adds `me` (your entry and rank, even outside
   the top 100), and is private. friends=1 needs a session and lists you
   and your mutual follows, ranked among themselves. */
export async function board(request: Request, env: Env, ctx: ExecutionContext, boardId: string): Promise<Response> {
  if (!boardSpec(boardId)) throw new HttpError(404, "no_board", "No such board.");
  const url = new URL(request.url);
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  const period = periodParam(url, boardId);
  const friends = url.searchParams.get("friends") === "1";
  if (friends && !session) throw new HttpError(401, "unauthenticated", "Sign in to see your friends' board.");
  const me = session?.user.id;

  let entries: ReturnType<typeof entryOf>[];
  let mine: ReturnType<typeof entryOf> | null = null;
  if (friends) {
    const { results } = await env.DB.prepare(
      `${SELECT_ROWS}
        WHERE e.board = ? AND e.period = ? AND (e.user_id = ? OR e.user_id IN (
          SELECT f.follows_id FROM follows f
            JOIN follows g ON g.user_id = f.follows_id AND g.follows_id = f.user_id
           WHERE f.user_id = ?))
        ORDER BY e.wpm DESC, e.at ASC LIMIT ?`,
    ).bind(boardId, period, me, me, BOARD_SIZE + 1).all<Row>();
    const rows = results ?? [];
    entries = rows.map((r, i) => entryOf(r, i + 1, boardId, period));
    const at = rows.findIndex((r) => r.user_id === me);
    if (at >= 0) mine = entries[at]!;
  } else {
    const { results } = await env.DB.prepare(
      `${SELECT_ROWS} WHERE e.board = ? AND e.period = ? ORDER BY e.wpm DESC, e.at ASC LIMIT ?`,
    ).bind(boardId, period, BOARD_SIZE).all<Row>();
    let rows = (results ?? []).map((r, i) => ({ r, rank: i + 1 }));
    if (me) {
      const blocked = await env.DB.prepare(`SELECT blocked_id FROM blocks WHERE user_id = ?`).bind(me).all<{ blocked_id: string }>();
      const hide = new Set((blocked.results ?? []).map((b) => b.blocked_id));
      if (hide.size) rows = rows.filter(({ r }) => !hide.has(r.user_id));
      const own = rows.find(({ r }) => r.user_id === me);
      if (own) mine = entryOf(own.r, own.rank, boardId, period);
      else {
        const r = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? AND e.user_id = ?`)
          .bind(boardId, period, me).first<Row>();
        if (r) mine = entryOf(r, await rankOf(env, boardId, period, r.wpm, r.at), boardId, period);
      }
    }
    entries = rows.map(({ r, rank }) => entryOf(r, rank, boardId, period));
  }

  /* How many are on this board and period (for "of 230" and the
     percentile), the service's own time, and when the board resets, so
     the page counts down by this clock and not the visitor's
     (plans/leaderboards.md, section 10). */
  const count = await env.DB.prepare(`SELECT COUNT(*) AS n FROM lb_entries WHERE board = ? AND period = ?`).bind(boardId, period).first<{ n: number }>();
  const spec = boardSpec(boardId)!;
  const nowMs = Date.now();
  const today = utcDay(nowMs);
  let resetsAt: string | null = null;
  if (spec.daily && period === today) resetsAt = new Date(Date.parse(today + "T00:00:00Z") + DAY_MS).toISOString();
  if (spec.yearly && period === today.slice(0, 4)) resetsAt = `${Number(period) + 1}-01-01T00:00:00.000Z`;
  const out: Record<string, unknown> = { board: boardId, period, entries, total: count?.n ?? entries.length, now: new Date(nowMs).toISOString(), resetsAt };
  if (session) out.me = mine;
  return json(out, request, env, { headers: cacheHeaders(!!session) });
}

/* GET /lb/:board/proof/:handle?period= -> the stored proof of an entry:
   { board, period, handle, seed, text, prefs, log, wpm, raw, acc, consistency, ms, at }

   `log` is the encodeLog bytes, base64url, not deflated: the "ru" form
   of a /r/ fragment. `text` is the full ranked text the run was typed
   against (a time board's is far longer than what was typed). Public,
   cached for a minute. */
export async function proof(request: Request, env: Env, boardId: string, handle: string): Promise<Response> {
  await limitClient(env, request);
  if (!boardSpec(boardId) || !HANDLE_RE.test(handle)) throw new HttpError(404, "not_found", "No such proof.");
  const period = periodParam(new URL(request.url), boardId);
  const r = await env.DB.prepare(
    `SELECT e.wpm, e.raw, e.acc, e.consistency, e.ms, e.at, e.proof_key, e.seed
       FROM lb_entries e JOIN users u ON u.id = e.user_id
      WHERE e.board = ? AND e.period = ? AND u.handle = ?`,
  ).bind(boardId, period, handle).first<{ wpm: number; raw: number; acc: number; consistency: number; ms: number; at: string; proof_key: string | null; seed: number }>();
  if (!r || !r.proof_key) throw new HttpError(404, "not_found", "No such proof.");
  const obj = await env.SYNC.get(r.proof_key);
  if (!obj) throw new HttpError(404, "not_found", "No such proof.");
  const bytes = new Uint8Array(await obj.arrayBuffer());
  return json({
    board: boardId, period, handle, seed: r.seed, text: rankedText(boardId, r.seed), prefs: 0,
    log: toBase64Url(bytes), wpm: r.wpm, raw: r.raw, acc: r.acc, consistency: r.consistency, ms: r.ms, at: r.at,
  }, request, env, { headers: cacheHeaders(false) });
}

/* DELETE /lb/me -- remove every entry and proof of mine, on every board.
   Reports made about my entries are kept (they are not public, and they
   would otherwise be wiped by deleting and resubmitting). */
export async function deleteMine(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const gone = await env.DB.prepare(`DELETE FROM lb_entries WHERE user_id = ?`).bind(user.id).run();
  await deletePrefix(env, `u/${user.id}/lb/`);
  return json({ ok: true, removed: gone.meta.changes ?? 0 }, request, env);
}

/* POST /lb/report { board, period, handle, reason: "bot"|"impossible"|"other" }
   Writes lb_flags for the owner to look at. One report per reporter per
   entry (repeating it updates it), and at most ten a day per reporter, on
   top of the request limiter. */
export async function report(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Request too large.");
  const { board: b, period, handle, reason } = body;
  if (typeof b !== "string" || !boardSpec(b)) throw new HttpError(400, "bad_board", "No such board.");
  if (typeof period !== "string" || (period !== "all" && !isDay(period))) throw new HttpError(400, "bad_period", "Bad period.");
  if (typeof reason !== "string" || !REPORT_REASONS.includes(reason)) throw new HttpError(400, "bad_reason", "Reason must be bot, impossible or other.");
  if (typeof handle !== "string") throw new HttpError(400, "bad_handle", "A handle is required.");
  const target = await userIdByHandle(env, handle);
  if (!target) throw new HttpError(404, "not_found", "No such entry.");
  if (target === user.id) throw new HttpError(400, "self", "You cannot report your own entry.");
  const entry = await env.DB.prepare(`SELECT 1 FROM lb_entries WHERE board = ? AND period = ? AND user_id = ?`)
    .bind(b, period, target).first();
  if (!entry) throw new HttpError(404, "not_found", "No such entry.");
  const recent = await env.DB.prepare(`SELECT COUNT(*) AS n FROM lb_flags WHERE reporter_id = ? AND at > ?`)
    .bind(user.id, new Date(Date.now() - DAY_MS).toISOString()).first<{ n: number }>();
  if ((recent?.n ?? 0) >= REPORTS_PER_DAY) throw new HttpError(429, "rate_limited", "That is enough reports for today. Thank you.");
  await env.DB.prepare(
    `INSERT INTO lb_flags (board, period, user_id, reporter_id, reason, at) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (board, period, user_id, reporter_id) DO UPDATE SET reason = excluded.reason, at = excluded.at`,
  ).bind(b, period, target, user.id, reason, nowIso()).run();
  return json({ ok: true }, request, env);
}
