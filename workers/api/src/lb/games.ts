import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { b64urlText, hmacSha256, randomToken, textFromB64url, timingSafeEqual } from "../crypto.js";
import { secretOf } from "../auth/state.js";
import { boardHeaders, servedPicture, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { postingOff } from "./posting.js";
import { ensureCamps } from "../social/groups.js";
import { campColor } from "../../../../src/assets/js/social/camps.js";
import { dailyOver } from "../../../../src/assets/js/games/golf-rules.js";
import { periodEnd, periodOf, utcDay } from "../../../../src/assets/js/engine/ranked.js";
import { GAME_BOARDS, OPEN_BOARD_IDS, GAME_TICKET_MS, gameBoard, openWindow } from "../../../../src/assets/js/games/game-boards.js";
import { judgeOf } from "../judge.js";
import { checkRound } from "../../../../src/assets/js/games/game-check.js";
import { cipherPool, golfShortPool } from "../../../../src/assets/js/games/pools.js";
import PROVERBS from "../../../../src/data/proverbs.json";
import CHAIN_WORDS from "../../../../src/data/quiz/chain-words.json";
import LADDERS from "../../../../src/data/quiz/ladders.json";
import { raceWords } from "./race-words.js";
import { STORIES } from "../../../../src/assets/js/games/constellations-lines.js";
import { wordSet } from "../../../../src/assets/js/puzzles/chain.js";
import { laddersOf } from "../../../../src/assets/js/puzzles/ladder.js";
import type { Env } from "../env.js";

/* The game boards (plans/boards.md, "Game boards"): one leaderboard for
   each game and mode (games/game-boards.js), with this week and all
   time (the daily ones: today and all time).

   A round starts with a ticket, as a ranked run does: POST
   /lb/games/ticket gives a seed and fixes when the round could first
   have begun, and is spent once. Ciphers and Typing Golf draw their
   round from the seed, so this Worker draws it again from the same
   pools (games/pools.js, built from the same proverbs) and replays the
   round's keys on the game's own rules: the board shows this Worker's
   score. Typing Race's text is drawn again from the seed and the
   language's list (race-words.ts), and its keys typed again on it.
   Star by Star's day is the constellation of the ticket's day
   (games/constellations-day.js): its story is told again from the keys,
   by the game's own rules, and the board shows the stars clear and the
   time to the last of them.
   Word chain, a mode on /modes/ with a board of its own, draws its
   first letter from the seed, and its keys are typed again into words
   and judged against the dictionary's words the page uses (src/data/
   quiz/chain-words.json): the board shows this Worker's count.
   Word ladder's daily ladder (release 263) is drawn from the ticket's
   day out of the same ladders the page reads (src/data/quiz/
   ladders.json), and its keys typed again into steps against the same
   words: the board shows this Worker's steps over the shortest.
   The action games' rounds turn on where things fall and when, which a
   replay of keys cannot rebuild; for them the score must be one their
   right keys could earn, typed at a person's speed and timing, in the
   time the mode allows (games/game-check.js says each check). A round
   outside the bounds is refused with its flags, as a test's is, and
   nothing of it is kept.

   Runs post themselves when a round ends, under Post my runs to the
   boards (lb/posting.ts): off, no ticket is issued and no round taken.

   Kept: a person's best in each board's periods (game_entries:
   score, the round's time, accuracy, when), and while a round is open
   its ticket's nonce (game_tickets), and the day an account was given
   the Daily dispatch (game_daily). No keys and no texts are kept.
   Remove my entries (DELETE /lb/me) removes the entries, and the
   account's deletion everything (the cascade). */

const DOMAIN = "lb-game-ticket.v1.";
const MAX_SUBMIT_BYTES = 384 * 1024;
const BOARD_SIZE = 100;
const DAILY_KEEP_MS = 3 * 24 * 60 * 60 * 1000;

/* Word chain: its words (134,000 since release 210), the same file the
   page fetches, made into a Set the first time a chain is checked, so a
   start of the Worker that checks none does not pay for it. */
let chainWords: Set<string> | null = null;
const POOLS = {
  ciphers: cipherPool(PROVERBS),
  golfShort: golfShortPool(PROVERBS),
  stories: STORIES,
  raceWords,
  get chainWords() { return (chainWords ??= wordSet(CHAIN_WORDS)); },
  ladders: laddersOf(LADDERS),
};

const CREATE = [
  `CREATE TABLE IF NOT EXISTS game_tickets (
    nonce TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    board TEXT NOT NULL, issued_at TEXT NOT NULL) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS idx_game_tickets_issued ON game_tickets(issued_at)`,
  `CREATE INDEX IF NOT EXISTS idx_game_tickets_user ON game_tickets(user_id)`,
  `CREATE TABLE IF NOT EXISTS game_entries (
    board TEXT NOT NULL, period TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score INTEGER NOT NULL, ms INTEGER NOT NULL, acc REAL NOT NULL, at TEXT NOT NULL,
    PRIMARY KEY (board, period, user_id)) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS idx_game_entries_rank ON game_entries(board, period, score DESC, ms, at)`,
  `CREATE INDEX IF NOT EXISTS idx_game_entries_user ON game_entries(user_id)`,
  `CREATE TABLE IF NOT EXISTS game_daily (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (user_id, day)) WITHOUT ROWID`,
];
let made = false;
/* Made on first use as well as by migration 0064, so a Worker deployed
   before the migration is applied answers as it should. */
export async function ensureGameTables(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

interface GameTicket { v: 1; n: string; u: string; b: string; s: number; i: number; d: string }

const sign = (env: Env, body: string) => hmacSha256(secretOf(env), DOMAIN + body);

async function readGameTicket(env: Env, ticket: unknown): Promise<GameTicket> {
  const bad = () => new HttpError(400, "bad_ticket", "That game ticket is not valid.");
  if (typeof ticket !== "string" || ticket.length > 1024) throw bad();
  const dot = ticket.lastIndexOf(".");
  if (dot <= 0) throw bad();
  const body = ticket.slice(0, dot);
  if (!timingSafeEqual(ticket.slice(dot + 1), await sign(env, body))) throw bad();
  let p: GameTicket;
  try { p = JSON.parse(textFromB64url(body)) as GameTicket; } catch { throw bad(); }
  if (!p || p.v !== 1 || typeof p.n !== "string" || typeof p.u !== "string" || !gameBoard(p.b)
    || !Number.isInteger(p.s) || typeof p.i !== "number" || typeof p.d !== "string") throw bad();
  return p;
}

/* The periods a round started at `ms` counts toward, by the board's windows. */
const periodsOf = (board: string, ms: number): string[] =>
  (GAME_BOARDS[board as keyof typeof GAME_BOARDS].windows as readonly string[]).map((w) => periodOf(w, ms)!);

/* POST /lb/games/ticket { board } -> { ticket, seed, board, day, issuedAt, expiresAt, posting }
   or, with Post my runs to the boards off, { board, posting: false }. */
export async function ticket(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Request too large.");
  const board = typeof body.board === "string" ? body.board : "";
  const spec = gameBoard(board);
  if (!spec) throw new HttpError(400, "bad_board", "No such game board.");
  if (await postingOff(env, user.id)) return json({ board, posting: false }, request, env);
  return json({ ...(await issueGameTicket(env, user.id, board, Date.now())), posting: true }, request, env);
}

/* Issue a ticket and record its nonce. `nowMs` is a parameter so the
   tests can issue one some time ago. */
export async function issueGameTicket(env: Env, userId: string, board: string, nowMs: number) {
  const spec = gameBoard(board);
  if (!spec) throw new HttpError(400, "bad_board", "No such game board.");
  /* A round begun before its board closed may still post, on its ticket. */
  if ("closed" in spec && spec.closed) throw new HttpError(410, "board_closed", "This mode is no longer played. The scores on its board stay.");
  await ensureGameTables(env);
  const day = utcDay(nowMs);
  /* Ciphers' Daily, Typing Golf's daily course and Word ladder's: one round a day for each account,
     since the puzzle is everyone's and its answer is the same all day.
     Ciphers' day is kept as the day; another board's as the day and the
     board ("2026-12-01/ladder"), so one daily never spends another's, and
     the table needs no new column. */
  if (spec.daily) {
    const key = board === "ciphers-daily" ? day : `${day}/${board}`;
    const r = await env.DB.prepare(
      `INSERT INTO game_daily (user_id, day, at) SELECT ?1, ?2, ?3 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1)
       ON CONFLICT (user_id, day) DO NOTHING`,
    ).bind(userId, key, new Date(nowMs).toISOString()).run();
    const what = board === "ciphers-daily" ? "dispatch" : board === "golf-daily" ? "course" : board === "starbystar-daily" ? "constellation" : board === "fire-tonight" ? "night" : "ladder";
    if (!r.meta.changes) throw new HttpError(409, "played_today", `You have had today's ${what} on this account. It counts once a day.`);
  }
  const payload: GameTicket = { v: 1, n: randomToken(16), u: userId, b: board, s: crypto.getRandomValues(new Uint32Array(1))[0]!, i: nowMs, d: day };
  const enc = b64urlText(JSON.stringify(payload));
  const signed = `${enc}.${await sign(env, enc)}`;
  await env.DB.prepare(`INSERT INTO game_tickets (nonce, user_id, board, issued_at) VALUES (?, ?, ?, ?)`)
    .bind(payload.n, userId, board, new Date(nowMs).toISOString()).run();
  return {
    ticket: signed, seed: payload.s, board, day,
    issuedAt: new Date(nowMs).toISOString(), expiresAt: new Date(nowMs + GAME_TICKET_MS).toISOString(),
  };
}

/* Whether a board's equal rounds, by score and by time, share a place
   (games/game-boards.js, `ties`). */
const tiesOn = (board: string) => { const spec = gameBoard(board); return !!spec && "ties" in spec && !!spec.ties; };
/* The places of rows in a board's order, the first of them at `from`. Where
   ties share, a row equal to the one before it has the same place; the
   first row's own place is worked out by rankOf when it is not the board's
   first. */
function placesOf(board: string, rows: { score: number; ms: number }[], from: number, first = from): number[] {
  const out: number[] = [];
  rows.forEach((r, i) => { const b = rows[i - 1]; out.push(i === 0 ? first : tiesOn(board) && b && b.score === r.score && b.ms === r.ms ? out[i - 1]! : from + i); });
  return out;
}
/* 1 + how many are ahead: a higher score, or as high in less time, or
   as high as fast and earlier, but for a board whose ties share. */
async function rankOf(env: Env, board: string, period: string, score: number, ms: number, at: string): Promise<number> {
  const r = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM game_entries WHERE board = ?1 AND period = ?2
       AND (score > ?3 OR (score = ?3 AND (ms < ?4 OR (?6 = 0 AND ms = ?4 AND at < ?5))))`,
  ).bind(board, period, score, ms, at, tiesOn(board) ? 1 : 0).first<{ n: number }>();
  return (r?.n ?? 0) + 1;
}

/* POST /lb/games/submit { ticket, board, log, claimed: { score, ms, won?, count?, quit? }, texts? }
   -> { accepted, board, period, rank, windows, computed, reason?, flags? }

   `log` is the shell's record of the round (games/game-check.js).
   `texts` is Typing Golf's long course, its nine holes. Problems with
   the ticket or the account are HTTP errors; a round that was read and
   refused is a 200 with accepted: false, since its ticket was spent.
   kept: true beside it is an honest round the board does not take. */
export async function submit(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_SUBMIT_BYTES, "A game round is at most 384 KB.");
  if (typeof body.ticket !== "string" || !body.log || typeof body.log !== "object" || !body.claimed || typeof body.claimed !== "object") {
    throw new HttpError(400, "bad_request", "A ticket, a log and the claimed score are required.");
  }
  /* Post my runs to the boards: off, no round is taken, from any device,
     and the ticket is left unspent. */
  if (await postingOff(env, user.id)) {
    return json({ accepted: false, reason: "posting_off", flags: [], computed: null, board: typeof body.board === "string" ? body.board : null }, request, env);
  }
  await ensureGameTables(env);
  const now = Date.now();
  const t = await readGameTicket(env, body.ticket);
  if (t.u !== user.id) throw new HttpError(403, "wrong_ticket", "That ticket was issued to someone else.");
  if (body.board !== undefined && body.board !== t.b) throw new HttpError(400, "wrong_board", "That ticket is for another board.");
  if (now > t.i + GAME_TICKET_MS) throw new HttpError(410, "ticket_expired", "That ticket has expired. Play a new round.");
  // Spend it. From here on the ticket is gone whatever the verdict.
  const spent = await env.DB.prepare(`DELETE FROM game_tickets WHERE nonce = ? AND user_id = ? AND board = ?`).bind(t.n, user.id, t.b).run();
  if (!spent.meta.changes) throw new HttpError(409, "ticket_used", "That round is already posted.");

  const board = t.b;
  const periods = periodsOf(board, t.i);
  const v = checkRound({
    board, seed: t.s, day: t.d, log: body.log, claimed: body.claimed, pools: POOLS,
    texts: (Array.isArray(body.texts) ? body.texts : null), wallMs: now - t.i, issuedAt: t.i, limits: judgeOf(env).game,
  });
  const computed = { score: v.score, ms: v.ms, acc: v.acc };
  /* An honest Ciphers Sprint from a page opened before its clock changed
     (games/game-check.js, offBoard): the person keeps it, as their best
     is kept in their profile, and it stays off the board of 60-second
     rounds. The reason is one the old page has words for.
     REMOVE AFTER JANUARY 5, 2027. */
  if (v.ok && v.offBoard) return json({ accepted: false, kept: true, reason: "overtime", flags: [], computed, board, period: periods[0] }, request, env);
  if (!v.ok) return json({ accepted: false, reason: v.reason, flags: v.flags, computed, board, period: periods[0] }, request, env);

  const at = new Date(now).toISOString();
  const writes = await env.DB.batch(periods.map((p) => env.DB.prepare(
    `INSERT INTO game_entries (board, period, user_id, score, ms, acc, at)
     SELECT ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
     ON CONFLICT (board, period, user_id) DO UPDATE SET
       score = excluded.score, ms = excluded.ms, acc = excluded.acc, at = excluded.at
     WHERE excluded.score > game_entries.score OR (excluded.score = game_entries.score AND excluded.ms < game_entries.ms)`,
  ).bind(board, p, user.id, v.score, v.ms, v.acc, at, user.id)));
  const windows = [];
  for (let i = 0; i < periods.length; i++) {
    const p = periods[i]!;
    const best = await env.DB.prepare(`SELECT score, ms, acc, at FROM game_entries WHERE board = ? AND period = ? AND user_id = ?`)
      .bind(board, p, user.id).first<{ score: number; ms: number; acc: number; at: string }>();
    const total = await env.DB.prepare(`SELECT COUNT(*) AS n FROM game_entries WHERE board = ? AND period = ?`).bind(board, p).first<{ n: number }>();
    windows.push({
      window: p === "all" ? "all" : openWindow(board), period: p, improved: (writes[i]?.meta.changes ?? 0) > 0,
      rank: best ? await rankOf(env, board, p, best.score, best.ms, best.at) : null, total: total?.n ?? 0,
      best: best ? { score: best.score, ms: best.ms, acc: best.acc } : null,
    });
  }
  return json({ accepted: true, board, period: windows[0]!.period, rank: windows[0]!.rank, windows, computed }, request, env);
}

interface Row { user_id: string; handle: string; score: number; ms: number; acc: number; at: string; pub: number; pic: string | null }
const SELECT_ROWS = `SELECT e.user_id, u.handle, e.score, e.ms, e.acc, e.at, (p.user_id IS NOT NULL) AS pub, COALESCE(u.pic, p.pic) AS pic
    FROM game_entries e JOIN users u ON u.id = e.user_id
    LEFT JOIN public_profiles p ON p.user_id = e.user_id`;
const ORDER = `ORDER BY e.score DESC, e.ms ASC, e.at ASC`;
const entryOf = (r: Row, rank: number) => ({
  rank, handle: r.handle, score: r.score, ms: r.ms, acc: r.acc, at: r.at, public: !!r.pub,
  pic: r.pub ? servedPicture(r.pic, r.handle) : null,
});

/* The rows around one person on a game board, for GET /lb/find
   (lb/find.ts): the two places above, theirs and the two below, as the
   board draws them, with its ranks; the people the viewer blocked are left
   out and the ranks stay. Null when the person has no entry. Game boards
   have no switch to leave one off, as their own board has none. */
export async function aroundUser(env: Env, boardId: string, period: string, userId: string, hide: Set<string>) {
  await ensureGameTables(env);
  const own = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? AND e.user_id = ?`).bind(boardId, period, userId).first<Row>();
  if (!own) return null;
  const rank = await rankOf(env, boardId, period, own.score, own.ms, own.at);
  const offset = Math.max(0, rank - 3);
  const { results } = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? ${ORDER} LIMIT ? OFFSET ?`)
    .bind(boardId, period, rank - offset + 2, offset).all<Row>();
  const count = await env.DB.prepare(`SELECT COUNT(*) AS n FROM game_entries WHERE board = ? AND period = ?`).bind(boardId, period).first<{ n: number }>();
  const rows = results ?? [], top = rows[0], places = placesOf(boardId, rows, offset + 1, top ? await rankOf(env, boardId, period, top.score, top.ms, top.at) : 1);
  const entries = rows.map((r, i) => ({ r, rank: places[i]! })).filter(({ r }) => !hide.has(r.user_id)).map(({ r, rank: place }) => entryOf(r, place));
  return { rank, entries, total: count?.n ?? entries.length };
}

/* The period a request names, by window: "week" (this week), "day"
   (today, Daily) or "all". The board's first window when none is named. */
export function periodParam(url: URL, board: string, nowMs: number): string {
  const windows = GAME_BOARDS[board as keyof typeof GAME_BOARDS].windows as readonly string[];
  const w = url.searchParams.get("window") ?? windows[0]!;
  if (!windows.includes(w)) throw new HttpError(400, "bad_window", `This board's windows are ${windows.join(" and ")}.`);
  return periodOf(w, nowMs)!;
}

/* GET /lb/games/:board?window= -> { board, window, period, entries, total, now, resetsAt, version, me? }

   Public, like a test's board: signed out it is the same for everyone
   and kept a minute by the browser that asked; signed in it hides the
   people you blocked (ranks stay the board's) and adds `me`, your entry
   and place even outside the top 100. A row is a generated handle and
   numbers. */
export async function board(request: Request, env: Env, ctx: ExecutionContext, boardId: string): Promise<Response> {
  if (!gameBoard(boardId)) throw new HttpError(404, "no_board", "No such game board.");
  const url = new URL(request.url);
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  await ensureGameTables(env);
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
  const { results } = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? ${ORDER} LIMIT ?`)
    .bind(boardId, period, BOARD_SIZE).all<Row>();
  const rows = results ?? [], places = placesOf(boardId, rows, 1);
  const entries = rows.map((r, i) => ({ r, rank: places[i]! })).filter(({ r }) => !hide.has(r.user_id)).map(({ r, rank }) => entryOf(r, rank));
  const count = await env.DB.prepare(`SELECT COUNT(*) AS n FROM game_entries WHERE board = ? AND period = ?`).bind(boardId, period).first<{ n: number }>();
  const out: Record<string, unknown> = {
    board: boardId, window: period === "all" ? "all" : openWindow(boardId), period, entries, total: count?.n ?? entries.length,
    now: new Date(nowMs).toISOString(), resetsAt: period === "all" ? null : new Date(periodEnd(period)!).toISOString(), version: 1,
  };
  if (session) out.me = mine;
  return json(out, request, env, { headers: boardHeaders(!!session) });
}

/* GET /lb/games/golf-daily/camps -> { day, version, camps: [{ name, color,
     members: [{ handle, me, over }] }] }

   The camp's card (plans/games.md, section 4): today's daily course of
   Typing Golf in each camp the viewer is in. A member's total is their
   entry on the day's board, which anyone may read, so nothing more of
   anyone is kept or shown: with Post my runs to the boards off, or with
   their entries removed, a member has no card (`over` null), and the
   answer does not say why. Anyone blocked, either way, is left out, as
   on Camps, and so is a camp with nobody else to show. The fewest
   strokes come first, and equal cards by codename, never by time. */
export async function golfCamps(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureGameTables(env);
  await ensureCamps(env);
  const day = utcDay(Date.now());
  /* The day's period on a board is the day itself (engine/ranked.js). */
  const { results } = await env.DB.prepare(
    `SELECT g.id, g.name, cc.color, u.id AS user_id, u.handle, e.score
       FROM group_members mine
       JOIN friend_groups g ON g.id = mine.group_id
       JOIN group_members m ON m.group_id = g.id AND m.joined = 1
       JOIN users u ON u.id = m.user_id
       LEFT JOIN camp_colors cc ON cc.group_id = g.id
       LEFT JOIN game_entries e ON e.board = 'golf-daily' AND e.period = ?2 AND e.user_id = m.user_id
      WHERE mine.user_id = ?1 AND mine.joined = 1
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = m.user_id)
                                                  OR (b.user_id = m.user_id AND b.blocked_id = ?1))
      ORDER BY g.created_at, g.id, e.score IS NULL, e.score DESC, u.handle`,
  ).bind(user.id, day).all<{ id: string; name: string; color: string | null; user_id: string; handle: string; score: number | null }>();
  const camps = new Map<string, { name: string; color: string; members: { handle: string; me: boolean; over: number | null }[] }>();
  for (const r of results ?? []) {
    if (!camps.has(r.id)) camps.set(r.id, { name: r.name, color: campColor(r.id, r.color), members: [] });
    camps.get(r.id)!.members.push({ handle: r.handle, me: r.user_id === user.id, over: r.score == null ? null : dailyOver(r.score) });
  }
  return json({ day, version: 1, camps: [...camps.values()].filter((c) => c.members.length > 1) }, request, env);
}

interface HubRow { board: string; period: string; handle: string; score: number; place: number; n: number; mine: number }

/* GET /lb/games/hub -> { now, version, boards: [{ board, period, total, leader: { rank, handle, score } | null, me? }] }

   Every game board still played, in the period it opens on (this week; Daily today),
   in one request, for the leaderboards hub and the games page: how many
   are on it, its leader and, signed in, your place. As the test boards'
   hub (lb/hub.ts): the people you blocked are passed over for the
   leader, who keeps the board's rank. */
export async function hub(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  await ensureGameTables(env);
  const me = session?.user.id ?? "";
  const nowMs = Date.now();
  const week = periodOf("week", nowMs)!, day = periodOf("day", nowMs)!;
  const { results } = await env.DB.prepare(
    `WITH placed AS (
       SELECT e.board, e.period, e.user_id, u.handle, e.score,
              ROW_NUMBER() OVER (PARTITION BY e.board, e.period ORDER BY e.score DESC, e.ms ASC, e.at ASC) AS place,
              COUNT(*) OVER (PARTITION BY e.board, e.period) AS n,
              (e.user_id IN (SELECT blocked_id FROM blocks WHERE user_id = ?1)) AS hid
         FROM game_entries e JOIN users u ON u.id = e.user_id
        WHERE e.period IN (?2, ?3)
     )
     SELECT board, period, handle, score, place, n, 0 AS mine FROM (
       SELECT board, period, handle, score, place, n, ROW_NUMBER() OVER (PARTITION BY board, period ORDER BY place) AS seen
         FROM placed WHERE hid = 0
     ) WHERE seen = 1
     UNION ALL
     SELECT board, period, handle, score, place, n, 1 AS mine FROM placed WHERE user_id = ?1`,
  ).bind(me, week, day).all<HubRow>();
  const open = new Map(OPEN_BOARD_IDS.map((b) => [b, openWindow(b) === "day" ? day : week]));
  const leaders = new Map<string, HubRow>(), mine = new Map<string, HubRow>(), totals = new Map<string, number>();
  for (const r of results ?? []) {
    if (open.get(r.board) !== r.period) continue;
    totals.set(r.board, r.n);
    (r.mine ? mine : leaders).set(r.board, r);
  }
  const boards = OPEN_BOARD_IDS.map((b) => {
    const l = leaders.get(b), m = mine.get(b);
    return {
      board: b, period: open.get(b)!, total: totals.get(b) ?? 0,
      leader: l ? { rank: l.place, handle: l.handle, score: l.score } : null,
      ...(session ? { me: m ? { rank: m.place, score: m.score } : null } : {}),
    };
  });
  return json({ now: new Date(nowMs).toISOString(), version: 1, boards }, request, env, { headers: boardHeaders(!!session) });
}

/* Remove my entries (DELETE /lb/me): every game entry of the account,
   and its open tickets. Returns how many rounds that was. */
export async function deleteGameEntries(env: Env, userId: string): Promise<number> {
  await ensureGameTables(env);
  const n = await env.DB.prepare(`SELECT COUNT(DISTINCT board || '|' || at) AS n FROM game_entries WHERE user_id = ?`).bind(userId).first<{ n: number }>();
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM game_entries WHERE user_id = ?`).bind(userId),
    env.DB.prepare(`DELETE FROM game_tickets WHERE user_id = ?`).bind(userId),
  ]);
  return n?.n ?? 0;
}

/* The hourly sweep: tickets past their three hours, and Daily's days
   once three days old. */
export async function sweepGameBoards(env: Env, nowMs: number, limit: number): Promise<number> {
  await ensureGameTables(env);
  const a = await env.DB.prepare(`DELETE FROM game_tickets WHERE nonce IN (SELECT nonce FROM game_tickets WHERE issued_at < ? LIMIT ?)`)
    .bind(new Date(nowMs - GAME_TICKET_MS).toISOString(), limit).run();
  /* A few rows a day for each player of the Daily: one statement. */
  const b = await env.DB.prepare(`DELETE FROM game_daily WHERE day < ?`).bind(utcDay(nowMs - DAILY_KEEP_MS)).run();
  return (a.meta.changes ?? 0) + (b.meta.changes ?? 0);
}
