/* Open duels (release 97; plans/sharing-friends-duels.md, release 97,
   with the owner's answers Q11, Q12 and Q13 of 21 November 2026).

   A duel anyone can take from a link. Its maker asks for one, and the
   Worker picks a fresh text, a seed on DUEL_BOARD, as for a duel between
   friends (social/duels.ts). The maker types it first; then for
   OPEN_DAYS days anyone who opens /d/<code> can type the same text and
   see how they did against the maker's run.

   Signed out, a run stays on its own device, and nothing is sent.
   Signed in, a run is sent as its keystroke log and replayed, as every
   duel's is, and counted, unless the challenger chose not to be
   counted; a counted run shows the maker the challenger's handle (Q11),
   which the page says before the run. Each account types it once. The
   maker hears in the inbox (D2): at once of the first counted take, then
   of the later ones in at most one notice a day, and when the duel
   closes, once, how many took it and the best run. No words travel,
   only numbers. Live duels, both
   typing at once, are not this (Q13).

     POST /duels/open                    { code, board, seed, endsAt }: a new one
                                         (release 476, D9: `board` may be a quote's own
                                         board, with `log`, the run just typed, or alone)
     GET  /duels/open/:code              the duel as the viewer may see it (public)
     POST /duels/open/:code/run { log, count }   your run, replayed
     POST /duels/open/:code/pass         your counted run, as your own duel (D4)

   Part two (migration 0058): the maker's keystroke log is kept beside
   the duel, so anyone taking it races the maker's run as a second
   cursor, slowing and quickening where the maker did. A duel made
   before then has no log, and its cursor keeps the maker's speed. And
   a link preview may ask for the two facts anyone with the link sees
   already, the maker's handle and speed, and nothing else.

     GET  /duels/open/:code/ghost        { log, wpm }: the maker's run (public)
     GET  /duels/open/:code/preview      { handle, wpm, words } (public, cached briefly)

   The list (release 203; the owner's answers of 28 November 2026): the
   open duels anyone can take, newest first, on /d/.

     GET  /duels/open?show=all|near|friends&wpm=N   { duels: [...] }, at most MAX_LISTED
     GET  /duels/open/by/:handle                    one person's, for their page (release 420): at most 3
     PUT  /duels/open/:code/listed { listed }       the maker takes one off the list, or back on
     GET  /duels/listing                            { on }: List my open duels
     PUT  /duels/listing { on }                     { on }

   A duel is listed once its maker has typed it and while it is open,
   unless its maker turned off List my open duels (an opt_outs row,
   `open_duels_listed`, which starts on: no row means listed) or took
   that one duel off the list (open_duel_unlisted); its link works either
   way. Never your own, and never one from or to someone either of you
   blocked. The list shows the maker's codename, picture, speed and how
   long ago they typed it, and nothing else. A signed-out visitor sees
   it too, since taking a duel needs no account; Near my speed and
   Friends then show all. */
import { judgeTimes } from "../../../../src/assets/js/engine/places.js";
import { HttpError, assertTrustedOrigin, json, readBodyCapped } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { DAY_MS, isoIn, nowIso } from "../crypto.js";
import { NO_STORE, limitClient, limitUser, readJsonObject, userIdByHandle } from "./common.js";
import { ensureDefaults, notOptedOut, optedOut, setOptOut } from "./defaults.js";
import { picturesFor } from "./pictures.js";
import { putNotice } from "./inbox.js";
import { pairReplay, recordResult } from "./duel-record.js";
import { MAX_LOG_CHARS, checkedRun } from "./replay.js";
import { recordRatedRace } from "../lb/rating.js";
import { DUEL_BOARD, askOpenRematch, checkList, duelText, isDuelBoard, sharedOpenDuel } from "./duels.js";
import { boardSpec, isQuoteBoard, rankedText } from "../../../../src/assets/js/engine/ranked.js";
import { boardOfNumbers, textOfNumbers } from "../../../../src/assets/js/engine/word-numbers.js";
import { normalizeInvite, randomInvite } from "../../../../src/assets/js/social/invites.js";
import { OPEN_DAYS } from "../../../../src/assets/js/social/open-duels.js";
/* Your duels on Duels: the newest this many. There is no limit on how many
   are open (owner, December 16, 2026). */
const MAX_MINE = 50;
import type { Env } from "../env.js";

const CREATE = [
  `CREATE TABLE IF NOT EXISTS open_duels (
    code TEXT PRIMARY KEY,
    maker_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    board TEXT NOT NULL, seed INTEGER NOT NULL,
    maker_wpm REAL, maker_acc REAL, maker_ms INTEGER, maker_at TEXT,
    created_at TEXT NOT NULL, ends_at TEXT NOT NULL,
    told INTEGER NOT NULL DEFAULT 0,
    told_takers INTEGER NOT NULL DEFAULT 0, told_at TEXT)`,
  `CREATE INDEX IF NOT EXISTS idx_open_duels_maker ON open_duels(maker_id)`,
  `CREATE INDEX IF NOT EXISTS idx_open_duels_ends ON open_duels(ends_at)`,
  `CREATE TABLE IF NOT EXISTS open_duel_runs (
    code TEXT NOT NULL REFERENCES open_duels(code) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    wpm REAL NOT NULL, acc REAL NOT NULL, ms INTEGER, at TEXT NOT NULL, outcome TEXT,
    PRIMARY KEY (code, user_id)) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS open_duel_logs (
    code TEXT PRIMARY KEY REFERENCES open_duels(code) ON DELETE CASCADE,
    log TEXT NOT NULL) WITHOUT ROWID`,
  /* A counted challenger's log (migration 0087), so a run can be passed
     on. The duel's `parent` column is the migration's alone. */
  `CREATE TABLE IF NOT EXISTS open_duel_run_logs (
    code TEXT NOT NULL REFERENCES open_duels(code) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    log TEXT NOT NULL,
    PRIMARY KEY (code, user_id)) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS open_duel_unlisted (
    code TEXT PRIMARY KEY REFERENCES open_duels(code) ON DELETE CASCADE,
    at TEXT NOT NULL) WITHOUT ROWID`,
];
let made = false;
export async function ensureOpenDuels(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

export type Row = { code: string; maker_id: string; board: string; seed: number; maker_wpm: number | null; maker_acc: number | null; maker_ms?: number | null; maker_at: string | null; created_at: string; ends_at: string; handle: string; told_takers: number; told_at: string | null; parent: string | null; words: string | null; standing?: number };
/* The length of a duel's text, from its board: a quote's own board has
   the quote's own count (release 476, D9). */
export const wordsOf = (board: string): number => {
  if (isQuoteBoard(board)) return rankedText(board, 0).split(" ").length;
  return (boardSpec(board) as { words?: number } | null)?.words || 25;
};
/* `quote: true` beside a duel's `words` when its board is a quote, so a
   page names it a quote and not only a count. */
const quoteOf = (board: string): { quote?: true } => (isQuoteBoard(board) ? { quote: true } : {});
export const gone = () => new HttpError(404, "no_duel", "That duel is not open. It may have ended.");
export const badWords = () => new HttpError(400, "bad_words", "That run cannot be a duel.");

/* The text a replay of this duel's run is checked against, or undefined
   for the board's own text for its seed. Wherever a duel's text is built
   from (board, seed), a duel with a kept text uses it instead. The text
   is the one the service built from numbers it validated (duelText). */
const targetOf = (d: { words: string | null }): string | undefined => duelText(d) ?? undefined;

export async function rowOf(env: Env, code: string): Promise<Row | null> {
  const c = normalizeInvite(code);
  if (!c) return null;
  return env.DB.prepare(
    `SELECT d.*, u.handle FROM open_duels d JOIN users u ON u.id = d.maker_id WHERE d.code = ?`,
  ).bind(c).first<Row>();
}
export const blockedEither = async (env: Env, a: string, b: string) => !!(await env.DB.prepare(
  `SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)`,
).bind(a, b, b, a).first());

/* A request's JSON body as an object, or {} when it has none. */
export async function readRawBody(request: Request): Promise<Record<string, unknown>> {
  const bytes = await readBodyCapped(request, MAX_LOG_CHARS + 1024, "Too much to send.");
  let raw: Record<string, unknown> = {};
  if (bytes.byteLength) {
    try { raw = JSON.parse(new TextDecoder().decode(bytes)); } catch { raw = {}; }
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) raw = {};
  }
  return raw;
}
/* The text of a body { list, words }: its list is checked first (409), then
   its words must be a plain words run of the site's own list (400). */
export function typedText(raw: Record<string, unknown>): string {
  checkList(raw.list);
  const text = textOfNumbers(raw.words);
  if (!text) throw badWords();
  return text;
}

export async function make(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureOpenDuels(env);
  /* An optional body { board }: one of DUEL_BOARDS, else the default. The
     request used to carry none, so an empty body is fine. A body
     { list, words, log } (D5) is the run just typed: its words as numbers in
     the site's own list (engine/duel-words.js, whose version `list` names),
     with its keystroke log. */
  let board = DUEL_BOARD;
  const raw = await readRawBody(request);
  const typed = raw.words !== undefined;
  const text = typed ? typedText(raw) : null;
  if (typed) {
    board = boardOfNumbers(raw.words)!;
  } else if (raw.board !== undefined) {
    /* A quote's own board (release 476, D9) as well as a length. */
    if (!isDuelBoard(raw.board) && !isQuoteBoard(raw.board)) throw new HttpError(400, "bad_board", "A duel cannot be typed on that text.");
    board = raw.board as string;
  }
  /* A log with no words is a run on a quote's own board, the one a quote
     can be made from: the frozen quote, whatever the seed. */
  const quoteRun = !typed && raw.log !== undefined;
  if (quoteRun && !isQuoteBoard(raw.board)) throw badWords();
  /* No limit on how many open duels a person keeps (owner, December 16,
     2026); until then it was three at a time. */
  /* The run just typed (D5): replayed against the text the numbers
     build, and kept as the maker's run, so the duel is made already
     typed. A run the replay refuses answers its 422. */
  const kept = typed ? await checkedRun(board, 0, raw.log, badWords, text!, env)
    : quoteRun ? await checkedRun(board, 0, raw.log, badWords, undefined, env) : null;
  const seed = typed || quoteRun ? 0 : crypto.getRandomValues(new Uint32Array(1))[0]!;
  const at = nowIso();
  const ends = isoIn(OPEN_DAYS * DAY_MS);
  for (let i = 0; i < 5; i++) {
    const code = randomInvite();
    try {
      if (kept) {
        await env.DB.batch([
          env.DB.prepare(`INSERT INTO open_duels (code, maker_id, board, seed, maker_wpm, maker_acc, maker_ms, maker_at, created_at, ends_at, words) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
            .bind(code, user.id, board, seed, kept.wpm, kept.acc, kept.ms, at, at, ends, typed ? text! : null),
          env.DB.prepare(`INSERT INTO open_duel_logs (code, log) VALUES (?, ?)`).bind(code, raw.log),
        ]);
        /* A rated run (P5; lb/rating.ts): not for a duel made from a run's own words. */
        if (!typed) await recordRatedRace(env, user.id, { board, seed, wpm: kept.wpm, acc: kept.acc, chars: kept.correctChars, id: `open:${code}` });
        return json({ code, board, seed, endsAt: ends, made: true, ...(typed ? { text } : {}) }, request, env, { headers: NO_STORE });
      }
      await env.DB.prepare(`INSERT INTO open_duels (code, maker_id, board, seed, created_at, ends_at) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(code, user.id, board, seed, at, ends).run();
      return json({ code, board, seed, endsAt: ends }, request, env, { headers: NO_STORE });
    } catch (e) {
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
    }
  }
  throw new HttpError(503, "busy", "A duel could not be made just now. Try again.");
}

/* A taker's outcome from their own side, or null when none was kept. */
const takerSide = (o: string | null) => (o === "taker" ? "mine" : o === "maker" ? "theirs" : o === "tie" ? "tie" : null);

/* The duel as `viewer` may see it. Its maker sees everyone counted, by
   handle; anyone else sees the maker and their own run. */
async function view(env: Env, d: Row, viewer: string) {
  const now = nowIso();
  const mine = viewer === d.maker_id;
  const ended = !d.standing && d.ends_at <= now;
  const own = viewer && !mine
    ? await env.DB.prepare(`SELECT wpm, acc, ms, outcome FROM open_duel_runs WHERE code = ? AND user_id = ?`).bind(d.code, viewer).first<{ wpm: number; acc: number; ms: number | null; outcome: string | null }>()
    : null;
  const pics = await picturesFor(env, viewer || d.maker_id, [d.handle]);
  const out: Record<string, unknown> = {
    id: d.code, code: d.code, board: d.board, seed: d.seed, ...(d.standing ? { standing: true } : { endsAt: d.ends_at }), ended,
    mine, made: !!d.maker_at,
    maker: { handle: d.handle, pic: pics.get(d.handle) ?? null, wpm: d.maker_wpm, acc: d.maker_acc, ms: d.maker_ms ?? null },
    me: own ? { wpm: own.wpm, acc: own.acc, ms: own.ms, outcome: takerSide(own.outcome) } : null,
    /* Open to type: the maker before their run; anyone else once the
       maker has typed it and before they have. */
    open: !ended && (mine ? !d.maker_at : !!d.maker_at && !own),
  };
  /* A duel made from a run just typed (D5) carries its text, which the service built
     from the numbers it was sent, so the browser types the same text. */
  const kept = duelText(d);
  if (kept) out.text = kept;
  /* A duel passed on says whose it came from, unless a block stands
     between the viewer and that maker (D4). */
  if (d.parent) {
    const from = await env.DB.prepare(`SELECT p.maker_id, u.handle FROM open_duels p JOIN users u ON u.id = p.maker_id WHERE p.code = ?`).bind(d.parent).first<{ maker_id: string; handle: string }>();
    if (from && !(viewer && (await blockedEither(env, viewer, from.maker_id)))) out.from = { handle: from.handle };
  }
  if (mine) {
    /* How many duels were passed on from this one, not counting a block. */
    const n = await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM open_duels c WHERE c.parent = ?1
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = c.maker_id) OR (b.user_id = c.maker_id AND b.blocked_id = ?2))`,
    ).bind(d.code, viewer).first<{ n: number }>();
    out.passedOn = n?.n ?? 0;
    /* `listed` is this duel's own switch; `listing` is List my open
       duels, which takes every one of theirs off the list. */
    out.listed = !(await env.DB.prepare(`SELECT 1 FROM open_duel_unlisted WHERE code = ?`).bind(d.code).first());
    out.listing = !(await optedOut(env, viewer, "open_duels_listed"));
    const r = await env.DB.prepare(
      `SELECT u.handle, r.wpm, r.acc, r.at FROM open_duel_runs r JOIN users u ON u.id = r.user_id
        WHERE r.code = ?1 AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = r.user_id) OR (b.user_id = r.user_id AND b.blocked_id = ?2))
        ORDER BY r.wpm DESC, r.at LIMIT 100`,
    ).bind(d.code, viewer).all<{ handle: string; wpm: number; acc: number; at: string }>();
    const rows = r.results ?? [];
    const p = await picturesFor(env, viewer, rows.map((x) => x.handle));
    out.takers = rows.length;
    out.runs = rows.map((x) => ({ handle: x.handle, pic: p.get(x.handle) ?? null, wpm: x.wpm, acc: x.acc }));
  }
  return out;
}

export async function get(request: Request, env: Env, ctx: ExecutionContext, code: string): Promise<Response> {
  await limitClient(env, request);
  await ensureOpenDuels(env);
  const d = await rowOf(env, code);
  if (!d) throw gone();
  const session = await authenticate(request, env, ctx).catch(() => null);
  const viewer = session ? session.user.id : "";
  if (viewer && viewer !== d.maker_id && (await blockedEither(env, viewer, d.maker_id))) throw gone();
  /* Before its maker has typed it, a duel is the maker's alone. */
  if (!d.maker_at && viewer !== d.maker_id) throw gone();
  return json(await view(env, d, viewer), request, env, { headers: NO_STORE });
}

/* GET /duels/open */
export const MAX_LISTED = 50;
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const session = await authenticate(request, env, ctx).catch(() => null);
  const viewer = session ? session.user.id : "";
  if (viewer) await limitUser(env, viewer); else await limitClient(env, request);
  await Promise.all([ensureOpenDuels(env), ensureDefaults(env)]);
  const q = new URL(request.url).searchParams;
  const show = viewer ? q.get("show") : "all";
  const mine = Number(q.get("wpm"));
  const near = show === "near" && mine > 0;
  /* Near my speed with no speed to go by shows none: the page says why. */
  if (show === "near" && !near) return json({ duels: [] }, request, env, { headers: NO_STORE });
  const band = Math.max(10, mine * 0.2);
  const r = await env.DB.prepare(
    `SELECT d.code, d.board, d.maker_wpm AS wpm, d.maker_at AS at, d.ends_at AS endsAt, u.handle, u.pic
       FROM open_duels d JOIN users u ON u.id = d.maker_id
      WHERE d.maker_at IS NOT NULL AND d.ends_at > ?1 AND d.maker_id != ?2 AND d.standing = 0
        AND ${notOptedOut("d.maker_id", "open_duels_listed")}
        AND NOT EXISTS (SELECT 1 FROM open_duel_unlisted x WHERE x.code = d.code)
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = d.maker_id) OR (b.user_id = d.maker_id AND b.blocked_id = ?2))
        AND (?3 = 0 OR (d.maker_wpm BETWEEN ?4 AND ?5))
        AND (?6 = 0 OR (EXISTS (SELECT 1 FROM follows f WHERE f.user_id = ?2 AND f.follows_id = d.maker_id)
                    AND EXISTS (SELECT 1 FROM follows f WHERE f.user_id = d.maker_id AND f.follows_id = ?2)))
      ORDER BY d.maker_at DESC LIMIT ${MAX_LISTED}`,
  ).bind(nowIso(), viewer, near ? 1 : 0, mine - band, mine + band, show === "friends" ? 1 : 0)
    .all<{ code: string; board: string; wpm: number; at: string; endsAt: string; handle: string; pic: string | null }>();
  /* Your own, open: what the page's one line, Your open duel, says. */
  let mineRows: { code: string; words: number; quote?: true; wpm: number | null; made: boolean; endsAt: string; listed: boolean; takers: number; passedOn: number }[] = [];
  if (viewer) {
    const off = await optedOut(env, viewer, "open_duels_listed");
    const m = await env.DB.prepare(
      `SELECT d.code, d.board, d.maker_wpm AS wpm, d.maker_at AS at, d.ends_at AS endsAt,
              EXISTS (SELECT 1 FROM open_duel_unlisted x WHERE x.code = d.code) AS unlisted,
              (SELECT COUNT(*) FROM open_duel_runs r WHERE r.code = d.code
                  AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = r.user_id) OR (b.user_id = r.user_id AND b.blocked_id = ?1))) AS takers,
              (SELECT COUNT(*) FROM open_duels c WHERE c.parent = d.code
                  AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = c.maker_id) OR (b.user_id = c.maker_id AND b.blocked_id = ?1))) AS passed
         FROM open_duels d WHERE d.maker_id = ?1 AND d.ends_at > ?2 AND d.standing = 0 ORDER BY d.created_at DESC LIMIT ${MAX_MINE}`,
    ).bind(viewer, nowIso()).all<{ code: string; board: string; wpm: number | null; at: string | null; endsAt: string; unlisted: number; takers: number; passed: number }>();
    mineRows = (m.results ?? []).map((x) => ({ code: x.code, words: wordsOf(x.board), wpm: x.wpm, made: !!x.at, endsAt: x.endsAt, ...quoteOf(x.board), listed: !x.unlisted && !off, takers: x.takers ?? 0, passedOn: x.passed ?? 0 }));
  }
  return json({
    duels: (r.results ?? []).map((x) => ({ code: x.code, handle: x.handle, pic: x.pic || null, wpm: x.wpm, words: wordsOf(x.board), ...quoteOf(x.board), at: x.at, endsAt: x.endsAt })),
    mine: mineRows,
    /* Your standing duels (release 477), apart from the open ones. */
    standing: viewer ? await standingFor(env, viewer, viewer) : [],
  }, request, env, { headers: NO_STORE });
}

/* One person's standing duels (D10, release 477; standing-duels.ts), for
   `viewer` (or "" for no one): { code, words, wpm, takers, beaten }, the
   shortest test first. `takers` is the counted runs on it and `beaten`
   those faster than its maker's, both without anyone a block stands
   between the viewer and. Typed by its maker, since a standing duel is
   made already typed. */
export async function standingFor(env: Env, maker: string, viewer: string): Promise<{ code: string; words: number; wpm: number; takers: number; beaten: number }[]> {
  const r = await env.DB.prepare(
    `SELECT d.code, d.board, d.maker_wpm AS wpm,
            (SELECT COUNT(*) FROM open_duel_runs r WHERE r.code = d.code
                AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = r.user_id) OR (b.user_id = r.user_id AND b.blocked_id = ?2))) AS takers,
            (SELECT COUNT(*) FROM open_duel_runs r WHERE r.code = d.code AND r.wpm > d.maker_wpm
                AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = r.user_id) OR (b.user_id = r.user_id AND b.blocked_id = ?2))) AS beaten
       FROM open_duels d
      WHERE d.maker_id = ?1 AND d.standing = 1 AND d.maker_at IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = d.maker_id) OR (b.user_id = d.maker_id AND b.blocked_id = ?2))`,
  ).bind(maker, viewer).all<{ code: string; board: string; wpm: number; takers: number; beaten: number }>();
  return (r.results ?? [])
    .map((x) => ({ code: x.code, words: wordsOf(x.board), wpm: x.wpm, takers: x.takers ?? 0, beaten: x.beaten ?? 0 }))
    .sort((a, b) => a.words - b.words);
}

/* GET /duels/open/by/:handle (release 420, D8): one person's open duels as
   the list shows them, for their public page: at most three, newest
   first, { code, wpm, words, at, endsAt }. The list's own rules and
   nothing more: typed by its maker, still open, the maker has List my
   open duels on and has not taken that one off, no block either way, and
   never your own. The handle is the page's own address, so it is not
   repeated in the answer. */
export const MAX_BY_PERSON = 3;
export async function listBy(request: Request, env: Env, ctx: ExecutionContext, handle: string): Promise<Response> {
  const session = await authenticate(request, env, ctx).catch(() => null);
  const viewer = session ? session.user.id : "";
  if (viewer) await limitUser(env, viewer); else await limitClient(env, request);
  await Promise.all([ensureOpenDuels(env), ensureDefaults(env)]);
  const maker = await userIdByHandle(env, handle);
  if (!maker) return json({ duels: [], standing: [] }, request, env, { headers: NO_STORE });
  const r = await env.DB.prepare(
    `SELECT d.code, d.board, d.maker_wpm AS wpm, d.maker_at AS at, d.ends_at AS endsAt
       FROM open_duels d
      WHERE d.maker_id = ?1 AND d.maker_id != ?2 AND d.maker_at IS NOT NULL AND d.ends_at > ?3 AND d.standing = 0
        AND ${notOptedOut("d.maker_id", "open_duels_listed")}
        AND NOT EXISTS (SELECT 1 FROM open_duel_unlisted x WHERE x.code = d.code)
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = d.maker_id) OR (b.user_id = d.maker_id AND b.blocked_id = ?2))
      ORDER BY d.maker_at DESC LIMIT ${MAX_BY_PERSON}`,
  ).bind(maker, viewer, nowIso()).all<{ code: string; board: string; wpm: number; at: string; endsAt: string }>();
  return json({
    duels: (r.results ?? []).map((x) => ({ code: x.code, wpm: x.wpm, words: wordsOf(x.board), ...quoteOf(x.board), at: x.at, endsAt: x.endsAt })),
    /* Standing duels (release 477) are not counted in the limit of three. */
    standing: maker === viewer ? [] : await standingFor(env, maker, viewer),
  }, request, env, { headers: NO_STORE });
}

/* PUT /duels/open/:code/listed { listed }: its maker only. */
export async function setListed(request: Request, env: Env, ctx: ExecutionContext, code: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureOpenDuels(env);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.listed !== "boolean") throw new HttpError(400, "bad_listed", "It is listed or not.");
  const d = await rowOf(env, code);
  if (!d || d.maker_id !== user.id) throw gone();
  await (body.listed
    ? env.DB.prepare(`DELETE FROM open_duel_unlisted WHERE code = ?`).bind(d.code)
    : env.DB.prepare(`INSERT INTO open_duel_unlisted (code, at) VALUES (?, ?) ON CONFLICT DO NOTHING`).bind(d.code, nowIso())).run();
  return json({ code: d.code, listed: body.listed }, request, env, { headers: NO_STORE });
}

/* GET and PUT /duels/listing: List my open duels. */
export async function getListing(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "open_duels_listed")) }, request, env, { headers: NO_STORE });
}
export async function setListing(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_listing", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "open_duels_listed", !body.on).run();
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}

/* GET and PUT /duels/rematches: Rematches from people I dueled (D2), on
   from the start. Off, only friends can ask for a rematch. */
export async function getRematches(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "duel_rematch_any")) }, request, env, { headers: NO_STORE });
}
export async function setRematches(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_rematches", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "duel_rematch_any", !body.on).run();
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}

/* POST /duels/open/:code/rematch { with } (D2): the duel's maker, or one
   of its counted takers, asks the other for an ordinary duel on a fresh
   text of the same board. `with` is the other's codename: the maker for
   a taker, a counted taker for the maker. The rules of a new duel hold
   (not blocked, Duels on, one open at a time), and so does the switch
   Rematches from people I dueled, unless the two are friends. */
export async function rematchOpen(request: Request, env: Env, ctx: ExecutionContext, code: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureOpenDuels(env);
  const body = await readJsonObject(request, 256, "Too much to send.");
  const d = await rowOf(env, code);
  const other = typeof body.with === "string" ? await userIdByHandle(env, body.with) : null;
  if (!d || !d.maker_at || !other || other === user.id || (await blockedEither(env, user.id, other))) throw gone();
  const counted = async (id: string) => !!(await env.DB.prepare(`SELECT 1 FROM open_duel_runs WHERE code = ? AND user_id = ?`).bind(d.code, id).first());
  const shared = user.id === d.maker_id ? await counted(other) : other === d.maker_id && (await counted(user.id));
  if (!shared || !(await sharedOpenDuel(env, user.id, other))) throw new HttpError(404, "not_shared", "You did not take the same open duel.");
  const out = await askOpenRematch(env, user.id, other, d.board);
  return json(out, request, env);
}

export async function run(request: Request, env: Env, ctx: ExecutionContext, code: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureOpenDuels(env);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 256, "That run is too long.");
  const d = await rowOf(env, code);
  if (!d || (user.id !== d.maker_id && (!d.maker_at || (await blockedEither(env, user.id, d.maker_id))))) throw gone();
  if (d.ends_at <= nowIso()) throw new HttpError(410, "ended", "This duel has ended.");
  const { wpm, acc, ms, correctChars } = checkedRun(d.board, d.seed, body.log, gone, targetOf(d), env);
  const at = nowIso();
  /* A counted run on a text a board rates is rated (P5; lb/rating.ts), the maker's and a taker's alike, once. A duel made from a run's own words has no board's text. */
  const rate = () => (duelText(d) ? null : recordRatedRace(env, user.id, { board: d.board, seed: d.seed, wpm, acc, chars: correctChars, id: `open:${d.code}` }));
  /* A taker's run is judged once, here, against the maker's, by the two
     times (engine/places.js), and the outcome is kept with it. A maker's
     run from before times were kept leaves it to the old rule. */
  const j = user.id === d.maker_id ? null : judgeTimes({ ms: d.maker_ms }, { ms });
  const judged = j === null ? null : j === "tie" ? "tie" : j === "a" ? "maker" : "taker";
  if (user.id === d.maker_id) {
    const done = await env.DB.prepare(`UPDATE open_duels SET maker_wpm = ?, maker_acc = ?, maker_ms = ?, maker_at = ? WHERE code = ? AND maker_at IS NULL`)
      .bind(wpm, acc, ms, at, d.code).run();
    if (!done.meta.changes) throw new HttpError(409, "typed", "You have already typed this duel.");
    /* The log the replay accepted, for the ghost (part two). */
    await env.DB.prepare(`INSERT INTO open_duel_logs (code, log) VALUES (?, ?) ON CONFLICT DO NOTHING`).bind(d.code, body.log).run();
    await rate();
  } else if (body.count !== false) {
    const done = await env.DB.prepare(`INSERT INTO open_duel_runs (code, user_id, wpm, acc, ms, at, outcome) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`)
      .bind(d.code, user.id, wpm, acc, ms, at, judged).run();
    if (!done.meta.changes) throw new HttpError(409, "typed", "You have already typed this duel.");
    await rate();
    /* The run is kept whatever becomes of its notice. */
    try { await tellFirstTaker(env, d, user.id, user.handle, wpm, at); } catch (e) { console.error("[guerillatype-api] an open duel's first notice failed", e); }
    /* The pair's record (release 417, duel-record.ts): the maker and this
       counted challenger. A run not counted is never recorded. */
    try {
      if (d.maker_wpm != null) {
        const gap = wpm - d.maker_wpm;
        await recordResult(env, {
          a: d.maker_id, b: user.id, aWpm: d.maker_wpm, bWpm: wpm,
          winner: j ?? (Math.abs(gap) < 0.5 ? "tie" : gap > 0 ? "b" : "a"), kind: "open", at, src: "open", ref: d.code,
        });
      }
    } catch (e) { console.error("[guerillatype-api] an open duel's record failed", e); }
    /* The log the replay accepted, so the run can be passed on (D4). */
    await env.DB.prepare(`INSERT INTO open_duel_run_logs (code, user_id, log) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`).bind(d.code, user.id, body.log).run();
  }
  const after = (await rowOf(env, d.code))!;
  const out = await view(env, after, user.id);
  /* A run not counted is not kept: its numbers come back to its typist
     only. */
  if (user.id !== d.maker_id && body.count === false) out.me = { wpm, acc, ms, outcome: takerSide(judged), counted: false };
  return json(out, request, env, { headers: NO_STORE });
}

/* POST /duels/open/:code/pass (D4): a counted challenger's run becomes
   their own open duel on the same text, with the same numbers and log, so
   it needs no second run. Only while the duel is open, only for a run the
   service counted and kept the log of, never across a block. One person
   passes a duel on once: pressing again answers the duel already made.
   Any number may be open, as for any maker. */
export async function pass(request: Request, env: Env, ctx: ExecutionContext, code: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureOpenDuels(env);
  const d = await rowOf(env, code);
  if (!d || !d.maker_at || user.id === d.maker_id || (await blockedEither(env, user.id, d.maker_id))) throw gone();
  if (d.ends_at <= nowIso()) throw new HttpError(410, "ended", "This duel has ended.");
  const answer = (c: string, endsAt: string) => json({ code: c, board: d.board, seed: d.seed, endsAt, made: true, ...(duelText(d) ? { text: duelText(d) } : {}) }, request, env, { headers: NO_STORE });
  const had = await env.DB.prepare(`SELECT code, ends_at FROM open_duels WHERE maker_id = ? AND parent = ?`).bind(user.id, d.code).first<{ code: string; ends_at: string }>();
  if (had) return answer(had.code, had.ends_at);
  const mine = await env.DB.prepare(
    `SELECT r.wpm, r.acc, r.ms, r.at, l.log FROM open_duel_runs r JOIN open_duel_run_logs l ON l.code = r.code AND l.user_id = r.user_id WHERE r.code = ? AND r.user_id = ?`,
  ).bind(d.code, user.id).first<{ wpm: number; acc: number; ms: number | null; at: string; log: string }>();
  if (!mine) throw new HttpError(404, "not_passable", "Only a run that was counted can be passed on.");
  /* No limit on how many open duels a person keeps (owner, December 16,
     2026); until then it was three at a time. */
  const ends = isoIn(OPEN_DAYS * DAY_MS);
  for (let i = 0; i < 5; i++) {
    const c = randomInvite();
    try {
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO open_duels (code, maker_id, board, seed, maker_wpm, maker_acc, maker_ms, maker_at, created_at, ends_at, parent, words) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
          .bind(c, user.id, d.board, d.seed, mine.wpm, mine.acc, mine.ms, mine.at, nowIso(), ends, d.code, d.words),
        env.DB.prepare(`INSERT INTO open_duel_logs (code, log) VALUES (?, ?)`).bind(c, mine.log),
      ]);
      return answer(c, ends);
    } catch (e) {
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
      /* Two presses at once: the other made it first. */
      const won = await env.DB.prepare(`SELECT code, ends_at FROM open_duels WHERE maker_id = ? AND parent = ?`).bind(user.id, d.code).first<{ code: string; ends_at: string }>();
      if (won) return answer(won.code, won.ends_at);
    }
  }
  throw new HttpError(503, "busy", "A duel could not be made just now. Try again.");
}

/* The first counted take of a duel is told to its maker at once (D2):
   who, and the two speeds. The update says it was the first, so two runs
   at once tell only one; the rest are gathered by the sweep, at most one
   notice a day. A block stops the run before it gets here. */
async function tellFirstTaker(env: Env, d: Row, taker: string, handle: string, wpm: number, at: string): Promise<void> {
  if (d.maker_wpm == null || (await blockedEither(env, taker, d.maker_id))) return;
  const first = await env.DB.prepare(`UPDATE open_duels SET told_takers = 1, told_at = ? WHERE code = ? AND told_takers = 0`).bind(at, d.code).run();
  if (!first.meta.changes) return;
  await putNotice(env, d.maker_id, taker, "open_duel_taken", { handle, wpm, theirs: d.maker_wpm }, d.code);
}

/* The maker's run, for the second cursor: to anyone who may see the
   duel (the same rules as GET), while it is open. `log` is null for a
   duel made before logs were kept; the cursor then keeps `wpm`. */
export async function ghost(request: Request, env: Env, ctx: ExecutionContext, code: string): Promise<Response> {
  await limitClient(env, request);
  await ensureOpenDuels(env);
  const d = await rowOf(env, code);
  if (!d || !d.maker_at || d.ends_at <= nowIso()) throw gone();
  const session = await authenticate(request, env, ctx).catch(() => null);
  const viewer = session ? session.user.id : "";
  if (viewer && viewer !== d.maker_id && (await blockedEither(env, viewer, d.maker_id))) throw gone();
  const r = await env.DB.prepare(`SELECT log FROM open_duel_logs WHERE code = ?`).bind(d.code).first<{ log: string }>();
  const kept = duelText(d);
  return json({ log: r ? r.log : null, wpm: d.maker_wpm, board: d.board, seed: d.seed, ...(kept ? { text: kept } : {}) }, request, env, { headers: NO_STORE });
}

/* GET /duels/open/:code/replay?with=<handle> -> the maker's run and one
   counted challenger's, to play back together (release 583; duel-record.ts
   pairReplay), open or ended. Only to the two: the maker, who names the
   challenger with `with`, or that challenger, against the maker. 404 for
   anyone else, across a block, for a run whose log was not kept, and when
   either turned off Let others replay my races. */
export async function replay(request: Request, env: Env, ctx: ExecutionContext, code: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureOpenDuels(env);
  const none = () => new HttpError(404, "no_replay", "There is no replay of this duel.");
  const d = await rowOf(env, code);
  if (!d || !d.maker_at || d.maker_wpm == null) throw none();
  let takerId = user.id;
  if (user.id === d.maker_id) {
    const w = new URL(request.url).searchParams.get("with") || "";
    const id = w ? await userIdByHandle(env, w) : null;
    if (!id || id === d.maker_id) throw none();
    takerId = id;
  }
  if (await blockedEither(env, takerId, d.maker_id)) throw none();
  const taker = await env.DB.prepare(
    `SELECT r.wpm, r.acc, r.ms, r.at, r.outcome, u.handle, l.log FROM open_duel_runs r JOIN users u ON u.id = r.user_id
       LEFT JOIN open_duel_run_logs l ON l.code = r.code AND l.user_id = r.user_id WHERE r.code = ? AND r.user_id = ?`,
  ).bind(d.code, takerId).first<{ wpm: number; acc: number; ms: number | null; at: string; outcome: string | null; handle: string; log: string | null }>();
  if (!taker) throw none();
  const made = await env.DB.prepare(`SELECT log FROM open_duel_logs WHERE code = ?`).bind(d.code).first<{ log: string }>();
  const out = await pairReplay(env, user.id, {
    kind: "duel", board: d.board, seed: d.seed, text: duelText(d), endedAt: taker.at,
    outcome: taker.outcome === "maker" ? "a" : taker.outcome === "taker" ? "b" : taker.outcome === "tie" ? "tie" : null,
    runs: [
      { userId: d.maker_id, handle: d.handle, wpm: d.maker_wpm, acc: d.maker_acc, ms: d.maker_ms, log: made ? made.log : null },
      { userId: takerId, handle: taker.handle, wpm: taker.wpm, acc: taker.acc, ms: taker.ms, log: taker.log },
    ],
  });
  if (!out) throw none();
  return json({ code: d.code, ...out }, request, env, { headers: NO_STORE });
}

/* What a link preview of /d/<code> shows (functions/d/[[code]].js): the
   maker's handle and speed, which anyone with the link sees already,
   and the length of the text. Nothing else: no picture, no seed, no
   runs, no session read. Only a duel its maker has typed and that is
   still open; any other code answers 404, and the preview falls back
   to the site's own. Cached for five minutes. */
export const PREVIEW_CACHE = "public, max-age=300";
export async function preview(request: Request, env: Env, code: string): Promise<Response> {
  await limitClient(env, request);
  await ensureOpenDuels(env);
  const d = await rowOf(env, code);
  if (!d || !d.maker_at || d.ends_at <= nowIso()) throw gone();
  return json({ handle: d.handle, wpm: d.maker_wpm, words: wordsOf(d.board), ...quoteOf(d.board) }, request, env, { headers: { "Cache-Control": PREVIEW_CACHE } });
}

/* The hourly sweep: for a duel still open, once a day at most, one
   notice gathering the takers its maker has not been told of (D2); for a
   closed duel, its one notice to its maker, then, 30 days after it
   closed, the duel and its runs. */
export async function sweepOpenDuels(env: Env): Promise<void> {
  await ensureOpenDuels(env);
  const now = nowIso();
  const gather = await env.DB.prepare(
    `SELECT d.code, d.maker_id, d.told_takers FROM open_duels d
      WHERE d.ends_at > ?1 AND d.standing = 0 AND d.maker_at IS NOT NULL AND d.told_takers > 0
        AND (d.told_at IS NULL OR d.told_at <= ?2)
        AND (SELECT COUNT(*) FROM open_duel_runs r WHERE r.code = d.code) > d.told_takers LIMIT 50`,
  ).bind(now, isoIn(-DAY_MS)).all<{ code: string; maker_id: string; told_takers: number }>();
  for (const d of gather.results ?? []) {
    const runs = (await env.DB.prepare(
      `SELECT u.handle, r.wpm,
              EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?2 AND b.blocked_id = r.user_id) OR (b.user_id = r.user_id AND b.blocked_id = ?2)) AS blocked
         FROM open_duel_runs r JOIN users u ON u.id = r.user_id WHERE r.code = ?1 ORDER BY r.at, r.user_id LIMIT 500`,
    ).bind(d.code, d.maker_id).all<{ handle: string; wpm: number; blocked: number }>()).results ?? [];
    /* The first told_takers were told; the rest are new, unless blocked. */
    const fresh = runs.slice(d.told_takers).filter((x) => !x.blocked);
    const set = await env.DB.prepare(`UPDATE open_duels SET told_takers = ?, told_at = ? WHERE code = ? AND told_takers = ?`)
      .bind(runs.length, now, d.code, d.told_takers).run();
    if (!set.meta.changes || !fresh.length) continue;
    const best = fresh.reduce((a, x) => (x.wpm > a.wpm ? x : a));
    await putNotice(env, d.maker_id, d.maker_id, "open_duel_more", { more: fresh.length, best: { handle: best.handle, wpm: best.wpm } }, d.code);
  }
  const r = await env.DB.prepare(
    `SELECT code, maker_id FROM open_duels WHERE ends_at <= ? AND standing = 0 AND told = 0 AND maker_at IS NOT NULL LIMIT 50`,
  ).bind(now).all<{ code: string; maker_id: string }>();
  for (const d of r.results ?? []) {
    const best = await env.DB.prepare(
      `SELECT u.handle, r.wpm FROM open_duel_runs r JOIN users u ON u.id = r.user_id WHERE r.code = ? ORDER BY r.wpm DESC LIMIT 1`,
    ).bind(d.code).first<{ handle: string; wpm: number }>();
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM open_duel_runs WHERE code = ?`).bind(d.code).first<{ n: number }>();
    await env.DB.prepare(`UPDATE open_duels SET told = 1 WHERE code = ?`).bind(d.code).run();
    await putNotice(env, d.maker_id, d.maker_id, "open_duel", { takers: n?.n ?? 0, best: best ? { handle: best.handle, wpm: best.wpm } : null }, d.code);
  }
  /* A closed open duel, with its runs and logs, was deleted 30 days after it
     closed; since December 16, 2026 it is kept (the owner), and goes only
     with its maker's account. */
}
