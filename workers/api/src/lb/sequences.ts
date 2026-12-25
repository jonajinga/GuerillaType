import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { b64urlText, hmacSha256, randomToken, textFromB64url, timingSafeEqual } from "../crypto.js";
import { secretOf } from "../auth/state.js";
import { boardHeaders, servedPicture, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { postingOff } from "./posting.js";
import { periodEnd, periodOf, utcDay } from "../../../../src/assets/js/engine/ranked.js";
import { SEQ_BOARDS, SEQ_BOARD_IDS, SEQ_TICKET_MS, SEQUENCES, isPiDay, seqBoard } from "../../../../src/assets/js/sequences/sequences.js";
import { judgeOf } from "../judge.js";
import { checkSeqRun } from "../../../../src/assets/js/sequences/seq-check.js";
import { LAYOUTS } from "../../../../src/assets/js/engine/layouts.js";
import { SEQUENCE_DIGITS } from "./sequence-digits.js";
import type { Env } from "../env.js";

/* The endless runs' boards (plans/boards.md, "Endless runs"): one
   leaderboard for each sequence and its sudden death
   (sequences/sequences.js SEQ_BOARDS), with this week and all time, and
   Pi Day, March 14 by UTC, a board for that day alone, kept afterward.

   A run starts with a ticket, as a game round does: POST
   /lb/sequences/ticket fixes when the run could first have begun, and is
   spent once. When the run ends, its keys come with it, and this Worker
   plays them again on the same rules against the same text (the digits
   of src/data/digits/, imported in sequence-digits.ts; the numbers and
   names drawn by the same module): the board shows this Worker's count,
   never the page's. A run outside the rules or a person's speed is
   refused with its flags (sequences/seq-check.js) and nothing of it is
   kept. Ranked by the most items, then the faster time, so a sprint
   finished ranks by its time.

   A Pi run (stop on error) whose ticket was issued on March 14, UTC,
   counts toward that day's Pi Day board too.

   When a run comes within a tenth of the digits shipped, the farthest
   is kept in seq_near_end, with no account, so the owner knows to ship
   more (plans/boards.md says how).

   Runs post themselves under Post my runs to the boards (lb/posting.ts):
   off, no ticket is issued. Kept: a person's best in each board's
   periods (seq_entries), and while a run is open its ticket's nonce.
   No keys are kept. Remove my entries (DELETE /lb/me) removes the
   entries, and the account's deletion everything (the cascade). */

const DOMAIN = "lb-seq-ticket.v1.";
const MAX_SUBMIT_BYTES = 4 * 1024 * 1024;
const BOARD_SIZE = 100;
const QWERTY_ROWS = (LAYOUTS as unknown as Record<string, string[]>).qwerty!;

const CREATE = [
  `CREATE TABLE IF NOT EXISTS seq_tickets (
    nonce TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    board TEXT NOT NULL, issued_at TEXT NOT NULL) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS idx_seq_tickets_issued ON seq_tickets(issued_at)`,
  `CREATE INDEX IF NOT EXISTS idx_seq_tickets_user ON seq_tickets(user_id)`,
  `CREATE TABLE IF NOT EXISTS seq_entries (
    board TEXT NOT NULL, period TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score INTEGER NOT NULL, ms INTEGER NOT NULL, chars INTEGER NOT NULL, errors INTEGER NOT NULL, at TEXT NOT NULL,
    PRIMARY KEY (board, period, user_id)) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS idx_seq_entries_rank ON seq_entries(board, period, score DESC, ms, at)`,
  `CREATE INDEX IF NOT EXISTS idx_seq_entries_user ON seq_entries(user_id)`,
  `CREATE TABLE IF NOT EXISTS seq_near_end (
    constant TEXT PRIMARY KEY, reached INTEGER NOT NULL, shipped INTEGER NOT NULL, at TEXT NOT NULL) WITHOUT ROWID`,
];
let made = false;
/* Made on first use as well as by migration 0068, so a Worker deployed
   before the migration is applied answers as it should. */
export async function ensureSeqTables(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

interface SeqTicket { v: 1; n: string; u: string; b: string; i: number; d: string }
const sign = (env: Env, body: string) => hmacSha256(secretOf(env), DOMAIN + body);

async function readSeqTicket(env: Env, ticket: unknown): Promise<SeqTicket> {
  const bad = () => new HttpError(400, "bad_ticket", "That run's ticket is not valid.");
  if (typeof ticket !== "string" || ticket.length > 1024) throw bad();
  const dot = ticket.lastIndexOf(".");
  if (dot <= 0) throw bad();
  const body = ticket.slice(0, dot);
  if (!timingSafeEqual(ticket.slice(dot + 1), await sign(env, body))) throw bad();
  let p: SeqTicket;
  try { p = JSON.parse(textFromB64url(body)) as SeqTicket; } catch { throw bad(); }
  if (!p || p.v !== 1 || typeof p.n !== "string" || typeof p.u !== "string" || !seqBoard(p.b) || seqBoard(p.b)!.piDay
    || typeof p.i !== "number" || typeof p.d !== "string") throw bad();
  return p;
}

/* The boards and periods a run counts toward: its board this week and
   all time, and a Pi run begun on Pi Day that day's Pi Day board. */
function placesOf(board: string, ms: number, day: string): [string, string][] {
  const out: [string, string][] = (SEQ_BOARDS[board as keyof typeof SEQ_BOARDS].windows as readonly string[]).map((w) => [board, periodOf(w, ms)!]);
  if (board === "pi" && isPiDay(day)) out.push(["pi-day", day]);
  return out;
}

/* POST /lb/sequences/ticket { board } -> { ticket, board, day, issuedAt, expiresAt, posting }
   or, with Post my runs to the boards off, { board, posting: false }. */
export async function ticket(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Request too large.");
  const board = typeof body.board === "string" ? body.board : "";
  const spec = seqBoard(board);
  if (!spec || spec.piDay) throw new HttpError(400, "bad_board", "No such board.");
  if (await postingOff(env, user.id)) return json({ board, posting: false }, request, env);
  return json({ ...(await issueSeqTicket(env, user.id, board, Date.now())), posting: true }, request, env);
}

/* Issue a ticket and record its nonce. `nowMs` is a parameter so the
   tests can issue one some time ago. */
export async function issueSeqTicket(env: Env, userId: string, board: string, nowMs: number) {
  const spec = seqBoard(board);
  if (!spec || spec.piDay) throw new HttpError(400, "bad_board", "No such board.");
  await ensureSeqTables(env);
  const day = utcDay(nowMs);
  const payload: SeqTicket = { v: 1, n: randomToken(16), u: userId, b: board, i: nowMs, d: day };
  const enc = b64urlText(JSON.stringify(payload));
  const signed = `${enc}.${await sign(env, enc)}`;
  await env.DB.prepare(`INSERT INTO seq_tickets (nonce, user_id, board, issued_at) VALUES (?, ?, ?, ?)`)
    .bind(payload.n, userId, board, new Date(nowMs).toISOString()).run();
  return {
    ticket: signed, board, day, piDay: board === "pi" && isPiDay(day),
    issuedAt: new Date(nowMs).toISOString(), expiresAt: new Date(nowMs + SEQ_TICKET_MS).toISOString(),
  };
}

async function rankOf(env: Env, board: string, period: string, score: number, ms: number, at: string): Promise<number> {
  const r = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM seq_entries WHERE board = ?1 AND period = ?2
       AND (score > ?3 OR (score = ?3 AND (ms < ?4 OR (ms = ?4 AND at < ?5))))`,
  ).bind(board, period, score, ms, at).first<{ n: number }>();
  return (r?.n ?? 0) + 1;
}

/* POST /lb/sequences/submit { ticket, board, log, claimed: { items, ms } }
   -> { accepted, board, period, rank, windows, computed, reason?, flags? }

   Problems with the ticket or the account are HTTP errors; a run that
   was read and refused is a 200 with accepted: false, since its ticket
   was spent. */
export async function submit(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_SUBMIT_BYTES, "A run is at most 4 MB.");
  if (typeof body.ticket !== "string" || !body.log || typeof body.log !== "object" || !body.claimed || typeof body.claimed !== "object") {
    throw new HttpError(400, "bad_request", "A ticket, a log and the claimed count are required.");
  }
  if (await postingOff(env, user.id)) {
    return json({ accepted: false, reason: "posting_off", flags: [], computed: null, board: typeof body.board === "string" ? body.board : null }, request, env);
  }
  await ensureSeqTables(env);
  const now = Date.now();
  const t = await readSeqTicket(env, body.ticket);
  if (t.u !== user.id) throw new HttpError(403, "wrong_ticket", "That ticket was issued to someone else.");
  if (body.board !== undefined && body.board !== t.b) throw new HttpError(400, "wrong_board", "That ticket is for another board.");
  if (now > t.i + SEQ_TICKET_MS) throw new HttpError(410, "ticket_expired", "That ticket has expired. Start a new run.");
  const spent = await env.DB.prepare(`DELETE FROM seq_tickets WHERE nonce = ? AND user_id = ? AND board = ?`).bind(t.n, user.id, t.b).run();
  if (!spent.meta.changes) throw new HttpError(409, "ticket_used", "That run is already posted.");

  const board = t.b;
  const spec = SEQ_BOARDS[board as keyof typeof SEQ_BOARDS];
  const seq = SEQUENCES[spec.seq as keyof typeof SEQUENCES] as { digits?: string };
  const digits = seq.digits ? SEQUENCE_DIGITS[seq.digits] ?? "" : "";
  const v = checkSeqRun({ board, log: body.log, claimed: body.claimed, digits, rows: QWERTY_ROWS, wallMs: now - t.i, limits: judgeOf(env).seq });
  const computed = { items: v.items, ms: v.ms, chars: v.chars, errors: v.errors, finished: v.finished };
  const places = placesOf(board, t.i, t.d);
  if (!v.ok) return json({ accepted: false, reason: v.reason, flags: v.flags, computed, board, period: places[0]![1] }, request, env);

  const at = new Date(now).toISOString();
  /* Near the end of the digits shipped: the farthest, for the owner. */
  if (seq.digits && v.items >= digits.length * 0.9) {
    await env.DB.prepare(
      `INSERT INTO seq_near_end (constant, reached, shipped, at) VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT (constant) DO UPDATE SET reached = excluded.reached, shipped = excluded.shipped, at = excluded.at
       WHERE excluded.reached > seq_near_end.reached OR excluded.shipped <> seq_near_end.shipped`,
    ).bind(seq.digits, v.items, digits.length, at).run();
    console.warn(`[sequences] a run reached ${v.items} of the ${digits.length} digits of ${seq.digits} shipped: ship more (scripts/build-digits.mjs).`);
  }
  const writes = await env.DB.batch(places.map(([b, p]) => env.DB.prepare(
    `INSERT INTO seq_entries (board, period, user_id, score, ms, chars, errors, at)
     SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
     ON CONFLICT (board, period, user_id) DO UPDATE SET
       score = excluded.score, ms = excluded.ms, chars = excluded.chars, errors = excluded.errors, at = excluded.at
     WHERE excluded.score > seq_entries.score OR (excluded.score = seq_entries.score AND excluded.ms < seq_entries.ms)`,
  ).bind(b, p, user.id, v.items, v.ms, v.chars, v.errors, at, user.id)));
  const windows = [];
  for (let i = 0; i < places.length; i++) {
    const [b, p] = places[i]!;
    const best = await env.DB.prepare(`SELECT score, ms, at FROM seq_entries WHERE board = ? AND period = ? AND user_id = ?`)
      .bind(b, p, user.id).first<{ score: number; ms: number; at: string }>();
    const total = await env.DB.prepare(`SELECT COUNT(*) AS n FROM seq_entries WHERE board = ? AND period = ?`).bind(b, p).first<{ n: number }>();
    windows.push({
      board: b, window: p === "all" ? "all" : b === "pi-day" ? "day" : "week", period: p, improved: (writes[i]?.meta.changes ?? 0) > 0,
      rank: best ? await rankOf(env, b, p, best.score, best.ms, best.at) : null, total: total?.n ?? 0,
      best: best ? { score: best.score, ms: best.ms } : null,
    });
  }
  return json({ accepted: true, board, period: windows[0]!.period, rank: windows[0]!.rank, windows, computed }, request, env);
}

interface Row { user_id: string; handle: string; score: number; ms: number; errors: number; at: string; pub: number; pic: string | null }
const SELECT_ROWS = `SELECT e.user_id, u.handle, e.score, e.ms, e.errors, e.at, (p.user_id IS NOT NULL) AS pub, COALESCE(u.pic, p.pic) AS pic
    FROM seq_entries e JOIN users u ON u.id = e.user_id
    LEFT JOIN public_profiles p ON p.user_id = e.user_id`;
const entryOf = (r: Row, rank: number) => ({
  rank, handle: r.handle, score: r.score, ms: r.ms, errors: r.errors, at: r.at, public: !!r.pub,
  pic: r.pub ? servedPicture(r.pic, r.handle) : null,
});

/* The Pi Day a request names: ?year=, or the latest that has begun. */
function piDayOf(url: URL, nowMs: number): string {
  const y = url.searchParams.get("year");
  const now = new Date(nowMs).getUTCFullYear();
  if (y !== null) {
    if (!/^\d{4}$/.test(y) || Number(y) < 2026 || Number(y) > now) throw new HttpError(400, "bad_year", "No Pi Day board for that year.");
    return `${y}-03-14`;
  }
  const thisYear = `${now}-03-14`;
  return utcDay(nowMs) >= thisYear ? thisYear : `${now - 1}-03-14`;
}

/* The rows around one person on an endless run's board, for GET /lb/find
   (lb/find.ts): the two places above, theirs and the two below, as the
   board draws them, with its ranks; the people the viewer blocked are left
   out and the ranks stay. Null when the person has no entry. These boards
   have no switch to leave one off, as their own board has none. */
export async function aroundUser(env: Env, boardId: string, period: string, userId: string, hide: Set<string>) {
  await ensureSeqTables(env);
  const own = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? AND e.user_id = ?`).bind(boardId, period, userId).first<Row>();
  if (!own) return null;
  const rank = await rankOf(env, boardId, period, own.score, own.ms, own.at);
  const offset = Math.max(0, rank - 3);
  const { results } = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? ORDER BY e.score DESC, e.ms ASC, e.at ASC LIMIT ? OFFSET ?`)
    .bind(boardId, period, rank - offset + 2, offset).all<Row>();
  const count = await env.DB.prepare(`SELECT COUNT(*) AS n FROM seq_entries WHERE board = ? AND period = ?`).bind(boardId, period).first<{ n: number }>();
  const entries = (results ?? []).map((r, i) => ({ r, rank: offset + i + 1 })).filter(({ r }) => !hide.has(r.user_id)).map(({ r, rank: place }) => entryOf(r, place));
  return { rank, entries, total: count?.n ?? entries.length };
}

export function periodParam(url: URL, board: string, nowMs: number): string {
  if (board === "pi-day") return piDayOf(url, nowMs);
  const w = url.searchParams.get("window") ?? "week";
  if (w !== "week" && w !== "all") throw new HttpError(400, "bad_window", "This board's windows are week and all.");
  return periodOf(w, nowMs)!;
}

/* GET /lb/sequences/:board?window=week|all (Pi Day: ?year=)
   -> { board, window, period, entries, total, now, resetsAt, version, me? }

   Public, like a game's board: signed out the same for everyone and
   kept a minute; signed in it hides the people you blocked (ranks stay
   the board's) and adds `me`. A row is a generated handle and numbers. */
export async function board(request: Request, env: Env, ctx: ExecutionContext, boardId: string): Promise<Response> {
  if (!seqBoard(boardId)) throw new HttpError(404, "no_board", "No such board.");
  const url = new URL(request.url);
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  await ensureSeqTables(env);
  const nowMs = Date.now();
  const period = periodParam(url, boardId, nowMs);
  const me = session?.user.id;
  let hide = new Set<string>();
  let mine: ReturnType<typeof entryOf> | null = null;
  if (me) {
    const blocked = await env.DB.prepare(`SELECT blocked_id FROM blocks WHERE user_id = ?`).bind(me).all<{ blocked_id: string }>();
    hide = new Set((blocked.results ?? []).map((b) => b.blocked_id));
    const own = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? AND e.user_id = ?`).bind(boardId, period, me).first<Row>();
    if (own) mine = entryOf(own, await rankOf(env, boardId, period, own.score, own.ms, own.at));
  }
  const { results } = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? ORDER BY e.score DESC, e.ms ASC, e.at ASC LIMIT ?`)
    .bind(boardId, period, BOARD_SIZE).all<Row>();
  const entries = (results ?? []).map((r, i) => ({ r, rank: i + 1 })).filter(({ r }) => !hide.has(r.user_id)).map(({ r, rank }) => entryOf(r, rank));
  const count = await env.DB.prepare(`SELECT COUNT(*) AS n FROM seq_entries WHERE board = ? AND period = ?`).bind(boardId, period).first<{ n: number }>();
  const live = boardId !== "pi-day" || period === utcDay(nowMs);
  const out: Record<string, unknown> = {
    board: boardId, window: period === "all" ? "all" : boardId === "pi-day" ? "day" : "week", period, entries, total: count?.n ?? entries.length,
    now: new Date(nowMs).toISOString(), resetsAt: period === "all" || !live ? null : new Date(periodEnd(period)!).toISOString(), version: 1,
  };
  if (session) out.me = mine;
  return json(out, request, env, { headers: boardHeaders(!!session) });
}

interface HubRow { board: string; period: string; handle: string; score: number; ms: number; place: number; n: number; mine: number }

/* GET /lb/sequences/hub -> { now, version, piDay, boards: [{ board, period, total, leader, me? }] }

   Every board in the period it opens on, this week, in one request; on
   Pi Day, by UTC, the Pi Day board too, today's, as the daily boards
   are listed. The people you blocked are passed over for the leader. */
export async function hub(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  await ensureSeqTables(env);
  const me = session?.user.id ?? "";
  const nowMs = Date.now();
  const week = periodOf("week", nowMs)!, day = utcDay(nowMs);
  const piDay = isPiDay(day);
  const { results } = await env.DB.prepare(
    `WITH placed AS (
       SELECT e.board, e.period, e.user_id, u.handle, e.score, e.ms,
              ROW_NUMBER() OVER (PARTITION BY e.board, e.period ORDER BY e.score DESC, e.ms ASC, e.at ASC) AS place,
              COUNT(*) OVER (PARTITION BY e.board, e.period) AS n,
              (e.user_id IN (SELECT blocked_id FROM blocks WHERE user_id = ?1)) AS hid
         FROM seq_entries e JOIN users u ON u.id = e.user_id
        WHERE e.period IN (?2, ?3)
     )
     SELECT board, period, handle, score, ms, place, n, 0 AS mine FROM (
       SELECT board, period, handle, score, ms, place, n, ROW_NUMBER() OVER (PARTITION BY board, period ORDER BY place) AS seen
         FROM placed WHERE hid = 0
     ) WHERE seen = 1
     UNION ALL
     SELECT board, period, handle, score, ms, place, n, 1 AS mine FROM placed WHERE user_id = ?1`,
  ).bind(me, week, day).all<HubRow>();
  const ids = SEQ_BOARD_IDS.filter((b) => b !== "pi-day" || piDay);
  const open = new Map(ids.map((b) => [b, b === "pi-day" ? day : week]));
  const leaders = new Map<string, HubRow>(), mine = new Map<string, HubRow>(), totals = new Map<string, number>();
  for (const r of results ?? []) {
    if (open.get(r.board) !== r.period) continue;
    totals.set(r.board, r.n);
    (r.mine ? mine : leaders).set(r.board, r);
  }
  const boards = ids.map((b) => {
    const l = leaders.get(b), m = mine.get(b);
    return {
      board: b, period: open.get(b)!, total: totals.get(b) ?? 0,
      leader: l ? { rank: l.place, handle: l.handle, score: l.score, ms: l.ms } : null,
      ...(session ? { me: m ? { rank: m.place, score: m.score, ms: m.ms } : null } : {}),
    };
  });
  return json({ now: new Date(nowMs).toISOString(), version: 1, piDay, boards }, request, env, { headers: boardHeaders(!!session) });
}

/* Remove my entries (DELETE /lb/me): every entry of the account, and
   its open tickets. Returns how many runs that was. */
export async function deleteSeqEntries(env: Env, userId: string): Promise<number> {
  await ensureSeqTables(env);
  const n = await env.DB.prepare(`SELECT COUNT(DISTINCT board || '|' || at) AS n FROM seq_entries WHERE user_id = ?`).bind(userId).first<{ n: number }>();
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM seq_entries WHERE user_id = ?`).bind(userId),
    env.DB.prepare(`DELETE FROM seq_tickets WHERE user_id = ?`).bind(userId),
  ]);
  return n?.n ?? 0;
}

/* The hourly sweep: tickets past their day. */
export async function sweepSeqBoards(env: Env, nowMs: number, limit: number): Promise<number> {
  await ensureSeqTables(env);
  const a = await env.DB.prepare(`DELETE FROM seq_tickets WHERE nonce IN (SELECT nonce FROM seq_tickets WHERE issued_at < ? LIMIT ?)`)
    .bind(new Date(nowMs - SEQ_TICKET_MS).toISOString(), limit).run();
  return a.meta.changes ?? 0;
}
