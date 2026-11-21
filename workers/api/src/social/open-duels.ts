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
   which the page says before the run. Each account types it once. When
   the duel closes, its maker hears once, in the inbox, how many took it
   and the best run. No words travel, only numbers. Live duels, both
   typing at once, are not this (Q13).

     POST /duels/open                    { code, board, seed, endsAt }: a new one
     GET  /duels/open/:code              the duel as the viewer may see it (public)
     POST /duels/open/:code/run { log, count }   your run, replayed

   Part two (migration 0058): the maker's keystroke log is kept beside
   the duel, so anyone taking it races the maker's run as a second
   cursor, slowing and quickening where the maker did. A duel made
   before then has no log, and its cursor keeps the maker's speed. And
   a link preview may ask for the two facts anyone with the link sees
   already, the maker's handle and speed, and nothing else.

     GET  /duels/open/:code/ghost        { log, wpm }: the maker's run (public)
     GET  /duels/open/:code/preview      { handle, wpm, words } (public, cached briefly) */
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { DAY_MS, isoIn, nowIso } from "../crypto.js";
import { NO_STORE, limitClient, limitUser, readJsonObject } from "./common.js";
import { picturesFor } from "./pictures.js";
import { putNotice } from "./inbox.js";
import { MAX_LOG_CHARS, checkedRun } from "./replay.js";
import { DUEL_BOARD } from "./duels.js";
import { normalizeInvite, randomInvite } from "../../../../src/assets/js/social/invites.js";
import { OPEN_DAYS, MAX_OPEN } from "../../../../src/assets/js/social/open-duels.js";
import type { Env } from "../env.js";

const CREATE = [
  `CREATE TABLE IF NOT EXISTS open_duels (
    code TEXT PRIMARY KEY,
    maker_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    board TEXT NOT NULL, seed INTEGER NOT NULL,
    maker_wpm REAL, maker_acc REAL, maker_at TEXT,
    created_at TEXT NOT NULL, ends_at TEXT NOT NULL,
    told INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS idx_open_duels_maker ON open_duels(maker_id)`,
  `CREATE INDEX IF NOT EXISTS idx_open_duels_ends ON open_duels(ends_at)`,
  `CREATE TABLE IF NOT EXISTS open_duel_runs (
    code TEXT NOT NULL REFERENCES open_duels(code) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    wpm REAL NOT NULL, acc REAL NOT NULL, at TEXT NOT NULL,
    PRIMARY KEY (code, user_id)) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS open_duel_logs (
    code TEXT PRIMARY KEY REFERENCES open_duels(code) ON DELETE CASCADE,
    log TEXT NOT NULL) WITHOUT ROWID`,
];
let made = false;
export async function ensureOpenDuels(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

type Row = { code: string; maker_id: string; board: string; seed: number; maker_wpm: number | null; maker_acc: number | null; maker_at: string | null; created_at: string; ends_at: string; handle: string };
const gone = () => new HttpError(404, "no_duel", "That duel is not open. It may have ended.");

async function rowOf(env: Env, code: string): Promise<Row | null> {
  const c = normalizeInvite(code);
  if (!c) return null;
  return env.DB.prepare(
    `SELECT d.*, u.handle FROM open_duels d JOIN users u ON u.id = d.maker_id WHERE d.code = ?`,
  ).bind(c).first<Row>();
}
const blockedEither = async (env: Env, a: string, b: string) => !!(await env.DB.prepare(
  `SELECT 1 FROM blocks WHERE (user_id = ? AND blocked_id = ?) OR (user_id = ? AND blocked_id = ?)`,
).bind(a, b, b, a).first());

export async function make(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureOpenDuels(env);
  const live = await env.DB.prepare(`SELECT COUNT(*) AS n FROM open_duels WHERE maker_id = ? AND ends_at > ?`).bind(user.id, nowIso()).first<{ n: number }>();
  if ((live?.n ?? 0) >= MAX_OPEN) throw new HttpError(409, "too_many", `You can have ${MAX_OPEN} open duels at a time.`);
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
  const at = nowIso();
  const ends = isoIn(OPEN_DAYS * DAY_MS);
  for (let i = 0; i < 5; i++) {
    const code = randomInvite();
    try {
      await env.DB.prepare(`INSERT INTO open_duels (code, maker_id, board, seed, created_at, ends_at) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(code, user.id, DUEL_BOARD, seed, at, ends).run();
      return json({ code, board: DUEL_BOARD, seed, endsAt: ends }, request, env, { headers: NO_STORE });
    } catch (e) {
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
    }
  }
  throw new HttpError(503, "busy", "A duel could not be made just now. Try again.");
}

/* The duel as `viewer` may see it. Its maker sees everyone counted, by
   handle; anyone else sees the maker and their own run. */
async function view(env: Env, d: Row, viewer: string) {
  const now = nowIso();
  const mine = viewer === d.maker_id;
  const ended = d.ends_at <= now;
  const own = viewer && !mine
    ? await env.DB.prepare(`SELECT wpm, acc FROM open_duel_runs WHERE code = ? AND user_id = ?`).bind(d.code, viewer).first<{ wpm: number; acc: number }>()
    : null;
  const pics = await picturesFor(env, viewer || d.maker_id, [d.handle]);
  const out: Record<string, unknown> = {
    id: d.code, code: d.code, board: d.board, seed: d.seed, endsAt: d.ends_at, ended,
    mine, made: !!d.maker_at,
    maker: { handle: d.handle, pic: pics.get(d.handle) ?? null, wpm: d.maker_wpm, acc: d.maker_acc },
    me: own ? { wpm: own.wpm, acc: own.acc } : null,
    /* Open to type: the maker before their run; anyone else once the
       maker has typed it and before they have. */
    open: !ended && (mine ? !d.maker_at : !!d.maker_at && !own),
  };
  if (mine) {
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

export async function run(request: Request, env: Env, ctx: ExecutionContext, code: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureOpenDuels(env);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 256, "That run is too long.");
  const d = await rowOf(env, code);
  if (!d || (user.id !== d.maker_id && (!d.maker_at || (await blockedEither(env, user.id, d.maker_id))))) throw gone();
  if (d.ends_at <= nowIso()) throw new HttpError(410, "ended", "This duel has ended.");
  const { wpm, acc } = checkedRun(d.board, d.seed, body.log, gone);
  const at = nowIso();
  if (user.id === d.maker_id) {
    const done = await env.DB.prepare(`UPDATE open_duels SET maker_wpm = ?, maker_acc = ?, maker_at = ? WHERE code = ? AND maker_at IS NULL`)
      .bind(wpm, acc, at, d.code).run();
    if (!done.meta.changes) throw new HttpError(409, "typed", "You have already typed this duel.");
    /* The log the replay accepted, for the ghost (part two). */
    await env.DB.prepare(`INSERT INTO open_duel_logs (code, log) VALUES (?, ?) ON CONFLICT DO NOTHING`).bind(d.code, body.log).run();
  } else if (body.count !== false) {
    const done = await env.DB.prepare(`INSERT INTO open_duel_runs (code, user_id, wpm, acc, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING`)
      .bind(d.code, user.id, wpm, acc, at).run();
    if (!done.meta.changes) throw new HttpError(409, "typed", "You have already typed this duel.");
  }
  const after = (await rowOf(env, d.code))!;
  const out = await view(env, after, user.id);
  /* A run not counted is not kept: its numbers come back to its typist
     only. */
  if (user.id !== d.maker_id && body.count === false) out.me = { wpm, acc, counted: false };
  return json(out, request, env, { headers: NO_STORE });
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
  return json({ log: r ? r.log : null, wpm: d.maker_wpm, board: d.board, seed: d.seed }, request, env, { headers: NO_STORE });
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
  return json({ handle: d.handle, wpm: d.maker_wpm, words: 25 }, request, env, { headers: { "Cache-Control": PREVIEW_CACHE } });
}

/* The hourly sweep: a closed duel's one notice to its maker, then, 30
   days after it closed, the duel and its runs. */
export async function sweepOpenDuels(env: Env): Promise<void> {
  await ensureOpenDuels(env);
  const now = nowIso();
  const r = await env.DB.prepare(
    `SELECT code, maker_id FROM open_duels WHERE ends_at <= ? AND told = 0 AND maker_at IS NOT NULL LIMIT 50`,
  ).bind(now).all<{ code: string; maker_id: string }>();
  for (const d of r.results ?? []) {
    const best = await env.DB.prepare(
      `SELECT u.handle, r.wpm FROM open_duel_runs r JOIN users u ON u.id = r.user_id WHERE r.code = ? ORDER BY r.wpm DESC LIMIT 1`,
    ).bind(d.code).first<{ handle: string; wpm: number }>();
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM open_duel_runs WHERE code = ?`).bind(d.code).first<{ n: number }>();
    await env.DB.prepare(`UPDATE open_duels SET told = 1 WHERE code = ?`).bind(d.code).run();
    await putNotice(env, d.maker_id, d.maker_id, "open_duel", { takers: n?.n ?? 0, best: best ? { handle: best.handle, wpm: best.wpm } : null }, d.code);
  }
  await env.DB.prepare(`DELETE FROM open_duels WHERE ends_at < ?`).bind(isoIn(-30 * DAY_MS)).run();
}
