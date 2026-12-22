import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { judgeTimes } from "../../../../src/assets/js/engine/places.js";
import { requireUser } from "../auth/session.js";
import { nowIso, randomToken } from "../crypto.js";
import { limitUser, readJsonObject, userIdByHandle } from "./common.js";
import { areFriends, blockedEitherWay, WAITING_REMATCH, prefsOf, putNotice, putRematch, spendSend } from "./inbox.js";
import { optedOut } from "./defaults.js";
import { pictureFor } from "./pictures.js";
import { duelFinished, tell } from "./shared.js";
import { MAX_LOG_CHARS, checkedRun } from "./replay.js";
import { recordRatedRace } from "../lb/rating.js";
import { recordTeamRun } from "./teams.js";
import { recordTime } from "../lb/time-skill.js";
import { activeMsOfLog } from "../../../../src/assets/js/engine/active-time.js";
import { claimLog, fingerprint } from "../lb/fairness.js";
import { recordBossDamage } from "./shared-boss.js";
import { addRound, afterRound, seriesOf, seriesView, startSeries } from "./duel-series.js";
import { BEST_OF, roundWinner } from "../../../../src/assets/js/social/best-of.js";
import { winnerOf } from "../../../../src/assets/js/social/handicap.js";
import { ensureRecord, pairReplay, recordResult, type Winner } from "./duel-record.js";
import { isQuoteBoard } from "../../../../src/assets/js/engine/ranked.js";
import { DUEL_LIST, boardOfNumbers, textOfNumbers } from "../../../../src/assets/js/engine/word-numbers.js";
import { AVG_RUNS, MIN_REPLAYED, shareOf } from "../../../../src/assets/js/social/handicap.js";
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

   The friend must have Duels turned on. Since December 16, 2026 (the
   owner) any number may be open between the same two, and a duel stays open DUEL_HOURS; the rows go 30 days after
   the duel began (src/sweep.ts), with the notices.

   Release 58 (plans/boards.md, "Releases 57 and 58"): a handicap duel,
   the switch on the new-duel sheet. Each player is scored against their
   own average (social/handicap.js): the larger share over it wins, and
   shares within half a point are a draw. The averages are recorded when
   the duel is made, each the player's last 30 runs the server replayed
   (leaderboard entries, duel runs and group race runs) when it holds at
   least 5, else the figure the player's browser sends, marked as not
   replayed; the result says which. The one asked must accept the
   handicap before typing (their average is recorded then if it was not
   before), and only then does the other see it, with the result
   (58.2); declining ends the duel, and the one who asked hears only
   that (58.3). A plain duel is unchanged. */

export const DUEL_BOARD = "words-25";
/* The lengths a duel may be (D1): 10, 25, 50 or 100 words. */
export const DUEL_BOARDS = ["words-10", "words-25", "words-50", "words-100"] as const;
export const isDuelBoard = (b: unknown): boolean => typeof b === "string" && (DUEL_BOARDS as readonly string[]).includes(b);
export const DUEL_HOURS = 24;
const MAX_WPM = 400;

function randomSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0]!;
}

interface DuelRow {
  id: string; a_id: string; b_id: string; board: string; seed: number; created_at: string; ends_at: string;
  a_wpm: number | null; a_acc: number | null; a_at: string | null; a_ms?: number | null;
  b_wpm: number | null; b_acc: number | null; b_at: string | null; b_ms?: number | null; outcome?: string | null;
  handicap: number; a_avg: number | null; a_avg_replayed: number | null;
  b_avg: number | null; b_avg_replayed: number | null; b_ok: number | null;
  words: string | null;
  removed_at?: string | null;
}

/* The text of a duel made from a run just typed (D5, migration 0090), or
   null for a duel whose text is its board's own for its seed. It is the
   text the service built itself, from numbers it validated against its
   own list (engine/word-numbers.js), and stored: a string of the site's
   own lowercase words, so a duel never depends on the list after it is
   made. No text a person wrote is ever stored. Checked again on the way
   out. */
export const TEXT_RE = /^[a-z]+( [a-z]+){9,99}$/;
export function duelText(d: { words: string | null }): string | null {
  return d.words && TEXT_RE.test(d.words) ? d.words : null;
}
/* A request that carries a run's words names the list it numbered them
   against; a service built from another list answers 409 "list". */
export function checkList(list: unknown): void {
  if (list !== DUEL_LIST) throw new HttpError(409, "list", "The word list has changed. Reload the page.");
}

type Average = { avg: number; replayed: boolean };
const round2 = (x: number) => Math.round(x * 100) / 100;

/* The average of a player's last AVG_RUNS runs the server replayed, and
   how many there were: their leaderboard entries (one run kept on
   several boards' windows counts once), their duel runs and their group
   race runs. */
export async function replayedAverage(env: Env, userId: string): Promise<{ avg: number | null; runs: number }> {
  const r = await env.DB.prepare(
    `SELECT COUNT(*) AS n, AVG(wpm) AS avg FROM (
       SELECT wpm, at FROM (
         SELECT DISTINCT wpm, at FROM lb_entries WHERE user_id = ?1
         UNION ALL SELECT a_wpm AS wpm, a_at AS at FROM duels WHERE a_id = ?1 AND a_at IS NOT NULL
         UNION ALL SELECT b_wpm AS wpm, b_at AS at FROM duels WHERE b_id = ?1 AND b_at IS NOT NULL
         UNION ALL SELECT wpm, at FROM group_race_runs WHERE user_id = ?1
       ) WHERE wpm > 0 ORDER BY at DESC LIMIT ?2)`,
  ).bind(userId, AVG_RUNS).first<{ n: number; avg: number | null }>();
  const runs = r?.n ?? 0;
  return { avg: runs && r?.avg ? round2(r.avg) : null, runs };
}

/* The average recorded for a player: the replayed one when there are at
   least MIN_REPLAYED runs to it, else the browser's own figure, or null
   when there is neither. */
export async function averageFor(env: Env, userId: string, given: unknown): Promise<Average | null> {
  const r = await replayedAverage(env, userId);
  if (r.avg != null && r.runs >= MIN_REPLAYED) return { avg: r.avg, replayed: true };
  if (typeof given === "number" && Number.isFinite(given) && given > 0 && given <= MAX_WPM) return { avg: round2(given), replayed: false };
  return null;
}
const noAverage = () => new HttpError(409, "no_average", "A handicap duel needs your average. Type a few tests first.");

/* GET /duels/average -> { avg, runs }: the average the server would
   record for you now from replayed runs, null under MIN_REPLAYED runs.
   The new-duel sheet asks before it offers the handicap. */
export async function average(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const r = await replayedAverage(env, user.id);
  return json({ avg: r.runs >= MIN_REPLAYED ? r.avg : null, runs: r.runs, min: MIN_REPLAYED }, request, env);
}

/* POST /duels { to, list, words, log } (D5): the run just typed is the duel.
   `words` is the run's text as numbers, each a place in the site's own
   list (engine/word-numbers.js), `list` that list's version (else 409), and `log` its keystroke log. The text is
   built from the numbers, the log replayed against it, and the duel made
   with the sender's run already recorded as any first run is; the friend
   types the same text. Not with a handicap or a best of three.

   POST /duels { to, board?, handicap?, avg?, best? } -> { id, board, seed, endsAt, handicap, series? }.
   `board`, when given, is a quote's own board or one of DUEL_BOARDS;
   without it, DUEL_BOARD. `{ to, board: <a quote's board>, log }` (release
   476, D9) is the run just typed on that quote: the log is replayed
   against the frozen quote, the duel is made with the sender's run
   recorded, and nothing is stored but the board, which names the quote.
   Not with a handicap or a best of three.
   `handicap: true` makes it a handicap duel; `avg` is the browser's own
   average of its last 30 runs, used only when the server has too few
   replayed runs of yours. `best: 3` makes it a best of three
   (duel-series.ts): plain duels on fresh texts, so not with a handicap
   or a quote's board. */
export async function start(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 1024, "Too much to send.");
  let board = DUEL_BOARD;
  const typed = body.words !== undefined;
  /* A quote's own board with a log (release 476, D9): the run just typed
     is the duel, replayed against the frozen quote. */
  const quoteRun = !typed && body.log !== undefined;
  if (typed) checkList(body.list);
  const text = typed ? textOfNumbers(body.words) : null;
  if (typed) {
    if (!text || body.board !== undefined) throw new HttpError(400, "bad_words", "That run cannot be a duel.");
    if (body.handicap !== undefined || body.best !== undefined) throw new HttpError(400, "bad_words", "A run you just typed is a plain duel, with no handicap and no best of three.");
    board = boardOfNumbers(body.words)!;
  } else if (body.board !== undefined) {
    if (typeof body.board !== "string" || !(isQuoteBoard(body.board) || isDuelBoard(body.board))) throw new HttpError(400, "bad_board", "A duel cannot be typed on that text.");
    board = body.board;
  }
  if (quoteRun) {
    if (!isQuoteBoard(board) || body.board === undefined) throw new HttpError(400, "bad_words", "That run cannot be a duel.");
    if (body.handicap !== undefined || body.best !== undefined) throw new HttpError(400, "bad_words", "A run you just typed is a plain duel, with no handicap and no best of three.");
  }
  if (body.handicap !== undefined && typeof body.handicap !== "boolean") throw new HttpError(400, "bad_handicap", "The handicap is on or off.");
  const handicap = body.handicap === true;
  const best = bestOf(body.best, handicap, board);
  const target = typeof body.to === "string" ? await userIdByHandle(env, body.to) : null;
  if (target === user.id) throw new HttpError(400, "self", "That is your own codename.");
  /* Replayed before anything is spent or made: a refused run is a 422. */
  const badRun = () => new HttpError(400, "bad_words", "That run cannot be a duel.");
  const kept = typed ? { text: text!, run: checkedRun(board, 0, body.log, badRun, text!, env) }
    : quoteRun ? { text: null, run: checkedRun(board, 0, body.log, badRun, undefined, env) } : undefined;
  const out = await askDuel(env, user.id, target, { board, handicap, avg: body.avg, best, kept });
  return json(out, request, env);
}

/* A best of three, or a lone duel: `best` is 3, 1 or left out. */
function bestOf(raw: unknown, handicap: boolean, board: string): 1 | 3 {
  if (raw === undefined || raw === 1) return 1;
  if (raw !== BEST_OF) throw new HttpError(400, "bad_best", "A duel is one round or the best of three.");
  if (handicap || isQuoteBoard(board)) throw new HttpError(400, "bad_best", "A best of three is plain duels on fresh texts, with no handicap.");
  return BEST_OF;
}

/* Ask a friend to a duel, as POST /duels and a rematch both do: the
   checks, the averages for a handicap, one of the day's sends, the duel
   and, for a best of three, its series; and the friend's notice. */
async function askDuel(env: Env, me: string, target: string | null, o: { board: string; handicap: boolean; avg: unknown; best: 1 | 3; rematch?: boolean; unfriended?: boolean; kept?: { text: string | null; run: Checked } }) {
  const { board, handicap, best } = o;
  /* `unfriended` (D2) is set only by a rematch between two who shared a
     counted open duel: it waives the friend check, and nothing else. */
  if (!target || !(o.unfriended || (await areFriends(env, me, target))) || (await blockedEitherWay(env, me, target))) {
    throw new HttpError(404, "not_friend", "You can duel only a friend.");
  }
  if (!(await prefsOf(env, target)).duels) throw new HttpError(409, "off", "They have duels turned off.");
  if (o.unfriended && (await optedOut(env, target, "duel_rematch_any"))) {
    throw new HttpError(409, "rematch_off", "They have turned off rematches from people they dueled.");
  }
  /* A rematch already asked for on the same terms, and not yet answered or
     typed, is that rematch: the duel stands, and its notice comes back
     unread without being sent again (inbox.ts, putRematch). */
  if (o.rematch && !o.kept) {
    const had = await env.DB.prepare(
      `SELECT d.id, d.board, d.seed, d.ends_at, d.handicap, n.data FROM notices n JOIN duels d ON d.id = n.ref
        WHERE n.user_id = ? AND n.from_id = ? AND n.kind = 'duel' AND ${WAITING_REMATCH} ORDER BY n.at DESC LIMIT 1`,
    ).bind(target, me, nowIso()).first<{ id: string; board: string; seed: number; ends_at: string; handicap: number; data: string }>();
    if (had && had.board === board && !!had.handicap === handicap) {
      const s = await seriesOf(env, had.id);
      if (!!s === (best === BEST_OF)) {
        await putRematch(env, target, me, JSON.parse(had.data), had.id);
        return { id: had.id, board, seed: had.seed, endsAt: had.ends_at, handicap, ...(s ? { series: s.id } : {}) };
      }
    }
  }
  const now = nowIso();
  /* No limit on duels (owner, December 16, 2026): two people may have
     any number open with each other, and a duel spends none of the day's
     sends. */
  /* A handicap duel: the asker's average now, the other's when the
     server holds enough of their replayed runs, else when they accept. */
  let mineAvg: Average | null = null, theirsAvg: Average | null = null;
  if (handicap) {
    mineAvg = await averageFor(env, me, o.avg);
    if (!mineAvg) throw noAverage();
    theirsAvg = await averageFor(env, target, undefined);
  }
  const id = randomToken(12);
  const kept = o.kept;
  const seed = kept ? 0 : randomSeed();
  const endsAt = new Date(Date.now() + DUEL_HOURS * 3600_000).toISOString();
  if (kept) {
    await env.DB.prepare(
      `INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at, words) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(id, me, target, board, seed, now, endsAt, kept.text).run();
    /* The sender's run, recorded as a first run is (recordRun). */
    await recordRun(env, id, me, "a", board, kept.run, { seed, text: kept.text });
  } else if (handicap) {
    await env.DB.prepare(
      `INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at, handicap, a_avg, a_avg_replayed, b_avg, b_avg_replayed)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)`,
    ).bind(id, me, target, board, seed, now, endsAt, mineAvg!.avg, +mineAvg!.replayed,
      theirsAvg ? theirsAvg.avg : null, theirsAvg ? +theirsAvg.replayed : null).run();
  } else {
    await env.DB.prepare(
      `INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).bind(id, me, target, board, seed, now, endsAt).run();
  }
  let series: string | null = null;
  if (best === BEST_OF) {
    series = randomToken(12);
    await startSeries(env, series, me, target, id);
  }
  const data: Record<string, unknown> = {};
  if (handicap) data.handicap = true;
  if (series) Object.assign(data, { best: BEST_OF, round: 1 });
  if (o.rematch) data.rematch = true;
  if (o.unfriended) data.openRematch = true;
  if (o.rematch) {
    /* On other terms, the new ask takes the old one's place, and the old
       duel, which nobody has typed, goes. */
    const old = await putRematch(env, target, me, data, id);
    if (old && old !== id) {
      const s = await seriesOf(env, old);
      const gone = await env.DB.prepare(`DELETE FROM duels WHERE id = ? AND a_id = ? AND b_id = ? AND a_at IS NULL AND b_at IS NULL`).bind(old, me, target).run();
      if (s && gone.meta.changes) await env.DB.prepare(`DELETE FROM duel_series WHERE id = ?`).bind(s.id).run();
    }
  } else await putNotice(env, target, me, "duel", data, id);
  return { id, board, seed, endsAt, handicap, ...(series ? { series } : {}), ...(kept ? { made: true, ...(kept.text ? { text: kept.text } : {}) } : {}) };
}

/* Two who shared a counted open duel in the last 30 days: one made it,
   the other has a counted run on it (D2). */
export const OPEN_REMATCH_DAYS = 30;
export async function sharedOpenDuel(env: Env, a: string, b: string): Promise<boolean> {
  const since = new Date(Date.now() - OPEN_REMATCH_DAYS * 86400_000).toISOString();
  return !!(await env.DB.prepare(
    `SELECT 1 FROM open_duel_runs r JOIN open_duels d ON d.code = r.code
      WHERE r.at >= ?1 AND ((d.maker_id = ?2 AND r.user_id = ?3) OR (d.maker_id = ?3 AND r.user_id = ?2)) LIMIT 1`,
  ).bind(since, a, b).first().catch(() => null));
}

/* A plain duel between two who shared a counted open duel, as the open
   duel's rematch asks for it (open-duels.ts rematchOpen): friends or not. */
export async function askOpenRematch(env: Env, me: string, target: string, board: string) {
  const friends = await areFriends(env, me, target);
  return askDuel(env, me, target, { board, handicap: false, avg: undefined, best: 1, rematch: true, unfriended: !friends });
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
  /* A duel the owner removed after a report shows only your own run. */
  const both = !!(mineAt && theirsAt) && !d.removed_at;
  return {
    id: d.id, board: d.board, seed: d.seed, endsAt: d.ends_at,
    /* A duel made from a run just typed (D5): the numbers its text is
       built from, so the browser builds the same text. */
    ...(duelText(d) ? { text: duelText(d), byMe: d.a_id === me } : {}),
    open: d.ends_at > nowIso() && !mineAt,
    with: other,
    /* The friend's picture, always (release 41b, social/pictures.ts). */
    pic: other ? pic : null,
    mine: mineAt ? { wpm: a ? d.a_wpm : d.b_wpm, acc: a ? d.a_acc : d.b_acc, ms: (a ? d.a_ms : d.b_ms) ?? null } : null,
    theirs: both ? { wpm: a ? d.b_wpm : d.a_wpm, acc: a ? d.b_acc : d.a_acc, ms: (a ? d.b_ms : d.a_ms) ?? null } : null,
    theyTyped: !!theirsAt,
    /* Who won, from your side, as it was judged; null for a duel judged
       before that was kept, a round or a handicap, which have their own. */
    outcome: both && d.outcome ? (d.outcome === "tie" ? "tie" : (d.outcome === "a") === a ? "mine" : "theirs") : null,
    handicap: handicapView(d, me),
  };
}

/* A handicap duel as one of its two sees it, or null for a plain duel.
   Your own average always; the other's, and both shares, only once both
   have typed it, which needs the handicap accepted (58.2). */
function handicapView(d: DuelRow, me: string) {
  if (!d.handicap) return null;
  const a = d.a_id === me;
  const avg = (v: number | null, r: number | null) => (v == null ? null : { avg: v, replayed: r === 1 });
  const mine = a ? avg(d.a_avg, d.a_avg_replayed) : avg(d.b_avg, d.b_avg_replayed);
  const theirs = a ? avg(d.b_avg, d.b_avg_replayed) : avg(d.a_avg, d.a_avg_replayed);
  const both = !!(d.a_at && d.b_at && d.b_ok === 1);
  const myWpm = a ? d.a_wpm : d.b_wpm, theirWpm = a ? d.b_wpm : d.a_wpm;
  return {
    asked: !a,
    accepted: d.b_ok === 1,
    declined: d.b_ok === 0,
    mine,
    theirs: both ? theirs : null,
    shares: both && mine && theirs ? { mine: shareOf(myWpm, mine.avg), theirs: shareOf(theirWpm, theirs.avg) } : null,
  };
}

async function otherHandle(env: Env, d: DuelRow, me: string): Promise<string | null> {
  const other = d.a_id === me ? d.b_id : d.a_id;
  /* Two who shared a counted open duel know each other's codename from
     it, so their rematch names them too (release 403). */
  if (!(await areFriends(env, me, other)) && !(await sharedOpenDuel(env, me, other))) return null;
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
  return json({ ...view(d, user.id, other, await pictureFor(env, user.id, other)), ...(await seriesPart(env, id, user.id)) }, request, env);
}

/* A round of a best of three carries its series, as `series`. */
async function seriesPart(env: Env, duelId: string, me: string): Promise<{ series?: unknown }> {
  const s = await seriesOf(env, duelId);
  if (!s) return {};
  const v = await seriesView(env, s.id, me);
  return v ? { series: { ...v, round: s.round } } : {};
}

/* The next round of a best of three, on a fresh text, once a round is
   done and the series is not: a duel like any other, open to both, and
   a notice to each. It spends neither one's sends: they asked once. */
async function nextRound(env: Env, seriesId: string, a: string, b: string, round: number): Promise<string> {
  const id = randomToken(12);
  const now = nowIso();
  const endsAt = new Date(Date.now() + DUEL_HOURS * 3600_000).toISOString();
  await env.DB.prepare(`INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, a, b, DUEL_BOARD, randomSeed(), now, endsAt).run();
  await addRound(env, seriesId, id, round);
  await putNotice(env, a, b, "duel", { best: BEST_OF, round }, id);
  await putNotice(env, b, a, "duel", { best: BEST_OF, round }, id);
  return id;
}

type Checked = ReturnType<typeof checkedRun>;

/* What recording a run does, for the one who typed it: the numbers the
   replay gave, once, then what a counted run adds. A run just typed and
   sent as a duel (D5) and a run typed on a duel's text both come here. */
async function recordRun(env: Env, id: string, userId: string, col: "a" | "b", board: string, c: Checked, rate: { seed: number; text: string | null }): Promise<void> {
  const { wpm, acc, ms, correctChars, entries } = c;
  const at = nowIso();
  const done = await env.DB.prepare(
    `UPDATE duels SET ${col}_wpm = ?, ${col}_acc = ?, ${col}_ms = ?, ${col}_at = ? WHERE id = ? AND ${col}_at IS NULL`,
  ).bind(wpm, acc, ms, at, id).run();
  if (!done.meta.changes) throw new HttpError(409, "typed", "You have already typed this duel.");
  /* A run counts once (release 246, lb/fairness.ts): a log accepted
     before, here or on a board, adds nothing more. */
  if (await claimLog(env, await fingerprint(entries), "duel", id, userId)) {
    /* A team (release 65): the run's characters count toward the week. */
    await recordTeamRun(env, userId, correctChars);
    /* Time typed (release 88, lb/time-skill.ts): the replay's own length. */
    await recordTime(env, userId, { board, ms, acc, active: activeMsOfLog(entries) });
    /* A counted run: damage to the boss of each group this person is in
       (release 69, social/shared-boss.ts). */
    await recordBossDamage(env, userId, correctChars);
    /* A rated run (P5; lb/rating.ts): this run was replayed above, on a
       quote's board or 50 words, the texts a board rates. A duel typed
       on a text made from the sender's own run has no board's text and
       counts for nothing. */
    if (!rate.text) await recordRatedRace(env, userId, { board, seed: rate.seed, wpm, acc, chars: correctChars, id: `duel:${id}` });
  }
}

/* GET /duels/:id/replay -> the two runs of a duel both have typed, to
   play back together (release 583; duel-record.ts pairReplay), to either
   of the two only. 404 while one has not typed it, for a duel typed
   before its logs were kept, across a block, and when either turned off
   Let others replay my races. */
export async function replay(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const none = () => new HttpError(404, "no_replay", "There is no replay of this duel.");
  const d = await mine(env, user.id, id);
  if (!d.a_at || !d.b_at || d.a_wpm == null || d.b_wpm == null || d.removed_at) throw none();
  const other = await otherHandle(env, d, user.id);
  if (!other) throw none();
  await ensureRecord(env);
  const logs = new Map(((await env.DB.prepare(`SELECT user_id, log FROM duel_run_logs WHERE duel_id = ?`).bind(id).all<{ user_id: string; log: string }>()).results ?? [])
    .map((r) => [r.user_id, r.log]));
  const meA = d.a_id === user.id;
  const run = (side: "a" | "b") => ({
    userId: side === "a" ? d.a_id : d.b_id,
    handle: (side === "a") === meA ? user.handle : other,
    wpm: (side === "a" ? d.a_wpm : d.b_wpm)!, acc: side === "a" ? d.a_acc : d.b_acc, ms: (side === "a" ? d.a_ms : d.b_ms) ?? null,
    log: logs.get(side === "a" ? d.a_id : d.b_id) ?? null,
  });
  const out = await pairReplay(env, user.id, {
    kind: "duel", board: d.board, seed: d.seed, outcome: (d.outcome as Winner | null | undefined) ?? null, text: duelText(d),
    endedAt: d.a_at > d.b_at ? d.a_at : d.b_at, runs: [run("a"), run("b")],
  });
  if (!out) throw none();
  return json({ id: d.id, ...out }, request, env, { headers: { "Cache-Control": "no-store" } });
}

/* POST /duels/:id/run { log } -> the duel, with your numbers, and
   `shared`: the ids of the shared achievements finishing it earned you
   and your friend (release 62), most often none.

   The log is share/codec.js's, base64url, as a ranked run sends it. The
   numbers kept are the Worker's replay of it (social/replay.ts, which a
   group race shares). Once only. */
export async function run(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 256, "That run is too long.");
  const d = await mine(env, user.id, id);
  const a = d.a_id === user.id;
  if (a ? d.a_at : d.b_at) throw new HttpError(409, "typed", "You have already typed this duel.");
  if (d.ends_at <= nowIso()) throw new HttpError(410, "ended", "This duel has ended.");
  if (d.handicap && !a && d.b_ok !== 1) throw new HttpError(409, "accept_first", "Accept the handicap first, in your inbox.");
  /* A duel made from a run just typed (D5) replays against its words. */
  const checked = checkedRun(d.board, d.seed, body.log, () => new HttpError(404, "not_found", "That duel is gone."), duelText(d) ?? undefined, env);
  await recordRun(env, id, user.id, a ? "a" : "b", d.board, checked, { seed: d.seed, text: duelText(d) });
  /* The log the replay accepted, so the two runs can be played back
     together (release 583, GET /duels/:id/replay). It never costs the run. */
  try {
    await ensureRecord(env);
    await env.DB.prepare(`INSERT INTO duel_run_logs (duel_id, user_id, log) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`).bind(id, user.id, body.log).run();
  } catch (e) { console.error("[guerillatype-api] a duel's log was not kept", e); }
  const after = (await env.DB.prepare(`SELECT * FROM duels WHERE id = ?`).bind(id).first<DuelRow>())!;
  let shared: string[] = [];
  if (after.a_at && after.b_at) {
    /* Both have typed it: the result to each, and the ask is done. */
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM notices WHERE kind = 'duel' AND ref = ?`).bind(id),
    ]);
    /* A plain duel is judged once, here, by the two times, and keeps its
       outcome (engine/places.js). A handicap and a round of a best of three
       keep their own rules. */
    const inSeries = await seriesOf(env, id);
    const judged = after.handicap || inSeries ? null : judgeTimes({ ms: after.a_ms }, { ms: after.b_ms });
    if (judged) {
      await env.DB.prepare(`UPDATE duels SET outcome = ? WHERE id = ?`).bind(judged, id).run();
      after.outcome = judged;
    }
    const outcomeFor = (side: "a" | "b") => (judged ? { outcome: judged === "tie" ? "tie" : judged === side ? "mine" : "theirs" } : {});
    /* A handicap duel's result carries each side's average and share. */
    const ha = handicapView(after, after.a_id), hb = handicapView(after, after.b_id);
    const extra = (h: ReturnType<typeof handicapView>) => (h && h.shares ? {
      handicap: { mine: { ...h.mine, share: h.shares.mine }, theirs: { ...h.theirs, share: h.shares.theirs } },
    } : {});
    /* A round of a best of three (duel-series.ts): the next round opens
       now if the series is not over, and each result says the score. */
    const series = inSeries;
    const told = async (who: string) => {
      if (!series) return {};
      const v = await seriesView(env, series.id, who);
      return v ? { series: { best: BEST_OF, round: series.round, score: v.score, done: v.done, winner: v.winner } } : {};
    };
    if (series) {
      const st = await afterRound(env, series.id);
      if (st.next) await nextRound(env, series.id, series.a_id, series.b_id, st.round);
    }
    /* The result of a rematch between two who are not friends names the
       other, as its ask did (inbox.ts, openRematch). */
    const open = !(await areFriends(env, after.a_id, after.b_id)) && (await sharedOpenDuel(env, after.a_id, after.b_id)) ? { openRematch: true } : {};
    await putNotice(env, after.a_id, after.b_id, "duel_result", { ...open, mine: { wpm: after.a_wpm, acc: after.a_acc, ms: after.a_ms ?? null }, theirs: { wpm: after.b_wpm, acc: after.b_acc, ms: after.b_ms ?? null }, ...outcomeFor("a"), ...extra(ha), ...(await told(after.a_id)) }, id);
    await putNotice(env, after.b_id, after.a_id, "duel_result", { ...open, mine: { wpm: after.b_wpm, acc: after.b_acc, ms: after.b_ms ?? null }, theirs: { wpm: after.a_wpm, acc: after.a_acc, ms: after.a_ms ?? null }, ...outcomeFor("b"), ...extra(hb), ...(await told(after.b_id)) }, id);
    /* Shared achievements (release 62): the duel counts once for the
       two, and what it earns is told to the one who is not here; the
       one who finished it reads it on the result (62.1 A). */
    /* The record of the two (release 417, duel-record.ts), once, as the
       second run is in. A handicap duel's winner is its own verdict; a
       round of a best of three is a result of its own. It never costs the
       run. */
    try {
      let winner: Winner;
      if (ha && ha.shares) {
        const v = winnerOf(ha.shares.mine, ha.shares.theirs);
        winner = v === "draw" ? "tie" : v === "mine" ? "a" : "b";
      } else winner = judged ?? (roundWinner(after.a_wpm, after.b_wpm) as Winner | null) ?? "tie";
      await recordResult(env, {
        a: after.a_id, b: after.b_id, aWpm: after.a_wpm ?? 0, bWpm: after.b_wpm ?? 0, winner,
        kind: series ? "round" : "duel", at: nowIso(), src: "friend", ref: id,
      });
    } catch (e) { console.error("[guerillatype-api] a duel's record failed", e); }
    shared = await duelFinished(env, after);
    await tell(env, a ? after.b_id : after.a_id, user.id, shared);
  } else {
    /* Your own ask is answered by typing it. */
    await env.DB.prepare(`UPDATE notices SET seen = 1 WHERE kind = 'duel' AND ref = ? AND user_id = ?`).bind(id, user.id).run();
  }
  const other = await otherHandle(env, after, user.id);
  return json({ ...view(after, user.id, other, await pictureFor(env, user.id, other)), shared, ...(await seriesPart(env, id, user.id)) }, request, env);
}

/* POST /duels/:id/rematch { avg? } -> { id, board, seed, endsAt, handicap, series? }.

   After a duel between friends is over, either of the two may ask for a
   rematch with one press: a new duel on a fresh text (a new seed; a
   duel on a quote's own board stays on that quote), of the same kind,
   plain, handicap or best of three, and the other gets the usual
   notice. Over means both have typed it, or its time is up; a round of
   a best of three is over when the series is. Every rule of a new duel
   holds: friends, not blocked, duels on, one open at a time, and one of
   the day's sends. `avg` is the browser's own average, for a handicap
   rematch, as for a new one.

   Release 403 (D2): two who are not friends may rematch too, while they
   share a counted open duel from the last 30 days, unless the other
   turned off Rematches from people I dueled. The friend check is waived
   by the `unfriended` option of askDuel and nowhere else. */
export async function rematch(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  const d = await mine(env, user.id, id);
  const over = (d.a_at && d.b_at) || d.ends_at <= nowIso();
  const series = await seriesOf(env, id);
  const seriesDone = series ? (await afterRound(env, series.id)).done : true;
  if (!over || !seriesDone) throw new HttpError(409, "not_over", "Finish this duel first.");
  const target = d.a_id === user.id ? d.b_id : d.a_id;
  /* Two who are not friends may rematch when they shared a counted open
     duel (D2), which their first duel came from. */
  const unfriended = !(await areFriends(env, user.id, target)) && (await sharedOpenDuel(env, user.id, target));
  const out = await askDuel(env, user.id, target, {
    board: d.board, handicap: !!d.handicap, avg: body.avg, best: series ? BEST_OF : 1, rematch: true, unfriended,
  });
  return json(out, request, env);
}

/* The one asked to a handicap duel, before they have answered: the duel,
   or a refusal. */
async function askedHandicap(env: Env, userId: string, id: string): Promise<DuelRow> {
  const d = await mine(env, userId, id);
  if (!d.handicap || d.b_id !== userId) throw new HttpError(404, "not_found", "That duel is gone.");
  if (d.b_ok != null) throw new HttpError(409, "answered", "You have already answered this one.");
  if (d.ends_at <= nowIso()) throw new HttpError(410, "ended", "This duel has ended.");
  return d;
}

/* POST /duels/:id/accept { avg? } -> the duel. The one asked accepts the
   handicap (58.2); their average is recorded now if it was not when the
   duel was made, from replayed runs or, without enough of them, `avg`,
   their browser's own figure. */
export async function accept(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  const d = await askedHandicap(env, user.id, id);
  let avg: Average | null = d.b_avg != null ? { avg: d.b_avg, replayed: d.b_avg_replayed === 1 } : null;
  if (!avg) avg = await averageFor(env, user.id, body.avg);
  if (!avg) throw noAverage();
  const done = await env.DB.prepare(
    `UPDATE duels SET b_ok = 1, b_avg = ?, b_avg_replayed = ? WHERE id = ? AND b_ok IS NULL`,
  ).bind(avg.avg, +avg.replayed, id).run();
  if (!done.meta.changes) throw new HttpError(409, "answered", "You have already answered this one.");
  const after = (await env.DB.prepare(`SELECT * FROM duels WHERE id = ?`).bind(id).first<DuelRow>())!;
  const other = await otherHandle(env, after, user.id);
  return json(view(after, user.id, other, await pictureFor(env, user.id, other)), request, env);
}

/* POST /duels/:id/decline -> { ok }. The duel ends (58.3); its ask
   leaves the inbox, and the one who asked gets a notice that says only
   that it was declined. */
export async function decline(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const d = await askedHandicap(env, user.id, id);
  const done = await env.DB.prepare(`UPDATE duels SET b_ok = 0, ends_at = ? WHERE id = ? AND b_ok IS NULL`)
    .bind(nowIso(), id).run();
  if (!done.meta.changes) throw new HttpError(409, "answered", "You have already answered this one.");
  await env.DB.prepare(`DELETE FROM notices WHERE kind = 'duel' AND ref = ?`).bind(id).run();
  await putNotice(env, d.a_id, user.id, "duel_declined", {}, id);
  return json({ ok: true }, request, env);
}

