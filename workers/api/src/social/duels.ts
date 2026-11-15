import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso, randomToken } from "../crypto.js";
import { limitUser, readJsonObject, round2, userIdByHandle } from "./common.js";
import { areFriends, blockedEitherWay, prefsOf, putNotice, spendSend } from "./inbox.js";
import { pictureFor } from "./pictures.js";
import { boardSpec, isQuoteBoard, rankedText } from "../../../../src/assets/js/engine/ranked.js";
import { verifyRun } from "../../../../src/assets/js/engine/verify.js";
import { decodeLog, fromBase64Url } from "../../../../src/assets/js/share/codec.js";
import type { Env } from "../env.js";

/* Duels (release 35; plans/boards.md, R7 and R8).

   A duel starts from Duel in the sheet behind a friend's three dots on
   Friends. The Worker picks a fresh text, a seed for engine/ranked.js
   on DUEL_BOARD, the same machinery a ranked run's ticket uses, and each
   of the two types it once. A run is sent as its keystroke log, and the
   Worker replays it (engine/verify.js) and keeps only the numbers its
   replay gives, so neither side's numbers are taken on trust. When both
   have typed it, each gets the result in the inbox, and may send a
   phrase back (inbox.ts reply).

   Release 41b (plans/boards.md, 41b.3): a duel may also be on the text
   of a run a friend shared, "Duel on this text" in the run page's More.
   Only a text a duel can type again exactly: a quote with a board of
   its own (engine/ranked.js isQuoteBoard), whose text is the frozen
   copy whatever the seed. Any other board is refused.

   The friend must have Duels turned on. One duel at a time between the
   same two, and a duel stays open DUEL_HOURS; the rows go 30 days after
   the duel began (src/sweep.ts), with the notices. */

export const DUEL_BOARD = "words-25";
export const DUEL_HOURS = 24;
const MAX_LOG_CHARS = 64 * 1024;

/* What a duel run may not be: anything that is not a whole, honest run
   of the text. Low accuracy is allowed: it is a game between friends,
   and the result shows it. */
const REFUSED = new Set(["board", "empty", "too_long", "bad_log", "skip", "paused", "stopped", "short", "overrun", "speed"]);

function randomSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0]!;
}

interface DuelRow {
  id: string; a_id: string; b_id: string; board: string; seed: number; created_at: string; ends_at: string;
  a_wpm: number | null; a_acc: number | null; a_at: string | null;
  b_wpm: number | null; b_acc: number | null; b_at: string | null;
}

/* POST /duels { to, board? } -> { id, board, seed, endsAt }. `board`,
   when given, is a quote's own board; without it, DUEL_BOARD. */
export async function start(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 512, "Too much to send.");
  let board = DUEL_BOARD;
  if (body.board !== undefined) {
    if (typeof body.board !== "string" || !isQuoteBoard(body.board)) throw new HttpError(400, "bad_board", "A duel cannot be typed on that text.");
    board = body.board;
  }
  const target = typeof body.to === "string" ? await userIdByHandle(env, body.to) : null;
  if (target === user.id) throw new HttpError(400, "self", "That is your own handle.");
  if (!target || !(await areFriends(env, user.id, target)) || (await blockedEitherWay(env, user.id, target))) {
    throw new HttpError(404, "not_friend", "You can duel only a friend.");
  }
  if (!(await prefsOf(env, target)).duels) throw new HttpError(409, "off", "They have duels turned off.");
  const now = nowIso();
  const open = await env.DB.prepare(
    `SELECT 1 FROM duels WHERE ends_at > ? AND ((a_id = ? AND b_id = ?) OR (a_id = ? AND b_id = ?))
       AND (a_at IS NULL OR b_at IS NULL)`,
  ).bind(now, user.id, target, target, user.id).first();
  if (open) throw new HttpError(409, "open", "You already have a duel open with them.");
  await spendSend(env, user.id);
  const id = randomToken(12);
  const seed = randomSeed();
  const endsAt = new Date(Date.now() + DUEL_HOURS * 3600_000).toISOString();
  await env.DB.prepare(
    `INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).bind(id, user.id, target, board, seed, now, endsAt).run();
  await putNotice(env, target, user.id, "duel", {}, id);
  return json({ id, board, seed, endsAt }, request, env);
}

async function mine(env: Env, userId: string, id: string): Promise<DuelRow> {
  const d = await env.DB.prepare(`SELECT * FROM duels WHERE id = ? AND (a_id = ? OR b_id = ?)`)
    .bind(id, userId, userId).first<DuelRow>();
  if (!d) throw new HttpError(404, "not_found", "That duel is gone.");
  if (await blockedEitherWay(env, d.a_id, d.b_id)) throw new HttpError(404, "not_found", "That duel is gone.");
  return d;
}

function view(d: DuelRow, me: string, other: string | null, pic: string | null = null) {
  const a = d.a_id === me;
  const mineAt = a ? d.a_at : d.b_at, theirsAt = a ? d.b_at : d.a_at;
  const both = !!(mineAt && theirsAt);
  return {
    id: d.id, board: d.board, seed: d.seed, endsAt: d.ends_at,
    open: d.ends_at > nowIso() && !mineAt,
    with: other,
    /* The friend's picture, always (release 41b, social/pictures.ts). */
    pic: other ? pic : null,
    mine: mineAt ? { wpm: a ? d.a_wpm : d.b_wpm, acc: a ? d.a_acc : d.b_acc } : null,
    theirs: both ? { wpm: a ? d.b_wpm : d.a_wpm, acc: a ? d.b_acc : d.a_acc } : null,
    theyTyped: !!theirsAt,
  };
}

async function otherHandle(env: Env, d: DuelRow, me: string): Promise<string | null> {
  const other = d.a_id === me ? d.b_id : d.a_id;
  if (!(await areFriends(env, me, other))) return null;
  const r = await env.DB.prepare(`SELECT handle FROM users WHERE id = ?`).bind(other).first<{ handle: string }>();
  return r?.handle ?? null;
}

/* GET /duels/:id -> the duel, for one of its two. The other's numbers
   only once both have typed it. */
export async function get(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const d = await mine(env, user.id, id);
  const other = await otherHandle(env, d, user.id);
  return json(view(d, user.id, other, await pictureFor(env, user.id, other)), request, env);
}

/* POST /duels/:id/run { log } -> the duel, with your numbers.

   The log is share/codec.js's, base64url, as a ranked run sends it. The
   numbers kept are the Worker's replay of it. Once only. */
export async function run(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 256, "That run is too long.");
  const d = await mine(env, user.id, id);
  const a = d.a_id === user.id;
  if (a ? d.a_at : d.b_at) throw new HttpError(409, "typed", "You have already typed this duel.");
  if (d.ends_at <= nowIso()) throw new HttpError(410, "ended", "This duel has ended.");
  if (typeof body.log !== "string" || body.log.length > MAX_LOG_CHARS) throw new HttpError(400, "bad_log", "That run could not be read.");
  let entries: [string, number][];
  try {
    const decoded = decodeLog(fromBase64Url(body.log));
    if (decoded.quantum !== 1) throw new Error("quantum");
    entries = decoded.entries as [string, number][];
  } catch {
    throw new HttpError(400, "bad_log", "That run could not be read.");
  }
  if (!boardSpec(d.board)) throw new HttpError(404, "not_found", "That duel is gone.");
  const v = verifyRun({ target: rankedText(d.board, d.seed), log: entries, board: d.board });
  const bad = v.flags.find((f: string) => REFUSED.has(f) || f.startsWith("bot_"));
  if (bad) throw new HttpError(422, "refused", bad === "stopped" || bad === "paused" || bad === "short"
    ? "Only a run typed to the end counts. Type it again."
    : "This run could not be counted. Type it again.");
  const wpm = round2(v.wpm), acc = round2(v.acc), at = nowIso();
  const col = a ? "a" : "b";
  const done = await env.DB.prepare(
    `UPDATE duels SET ${col}_wpm = ?, ${col}_acc = ?, ${col}_at = ? WHERE id = ? AND ${col}_at IS NULL`,
  ).bind(wpm, acc, at, id).run();
  if (!done.meta.changes) throw new HttpError(409, "typed", "You have already typed this duel.");
  const after = (await env.DB.prepare(`SELECT * FROM duels WHERE id = ?`).bind(id).first<DuelRow>())!;
  if (after.a_at && after.b_at) {
    /* Both have typed it: the result to each, and the ask is done. */
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM notices WHERE kind = 'duel' AND ref = ?`).bind(id),
    ]);
    await putNotice(env, after.a_id, after.b_id, "duel_result", { mine: { wpm: after.a_wpm, acc: after.a_acc }, theirs: { wpm: after.b_wpm, acc: after.b_acc } }, id);
    await putNotice(env, after.b_id, after.a_id, "duel_result", { mine: { wpm: after.b_wpm, acc: after.b_acc }, theirs: { wpm: after.a_wpm, acc: after.a_acc } }, id);
  } else {
    /* Your own ask is answered by typing it. */
    await env.DB.prepare(`UPDATE notices SET seen = 1 WHERE kind = 'duel' AND ref = ? AND user_id = ?`).bind(id, user.id).run();
  }
  const other = await otherHandle(env, after, user.id);
  return json(view(after, user.id, other, await pictureFor(env, user.id, other)), request, env);
}

