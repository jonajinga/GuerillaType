import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { DAY_MS, nowIso } from "../crypto.js";
import { deletePrefix } from "../sweep.js";
import { HANDLE_RE, NO_STORE, boardHeaders, cacheHeaders, servedPicture, isDay, limitClient, limitUser, readJsonObject, round2, userIdByHandle } from "../social/common.js";
import { issueTicket, readTicket, ticketTtlMs } from "./ticket.js";
import { deleteRatingRows, recordRated } from "./rating.js";
import { enter as enterCompetition, score as scoreCompetition } from "../comp/competitions.js";
import { deletePlaceDays, openPeriod } from "./history.js";
import { recordRivalRun } from "../social/rival.js";
import { recordTeamRun } from "../social/teams.js";
import { recordGroupLeagueRun } from "../social/group-league.js";
import { recordBossDamage } from "../social/shared-boss.js";
import { deleteRuns, recordRun } from "./improved.js";
import { assertCounts, deleteHourRuns, hourClock, recordHourRun, startHour } from "./hour.js";
import { deleteTimeSkill, recordSkill, recordTime } from "./time-skill.js";
import { deleteService, passService } from "./service.js";
import { uncounted } from "../../../../src/assets/js/engine/paid.js";
import { activeMsOfLog } from "../../../../src/assets/js/engine/active-time.js";
import { markReportsGone, writeReport, writeRunReport } from "./reports.js";
import { closesAt, isHourBoard } from "../../../../src/assets/js/engine/hour.js";
import {
  boardSpec, periodFor, periodsFor, periodOf, periodStart, periodEnd, windowOf, isRankedLayout,
  rankedText, utcDay, useRankedWords, useRankedQuotes, useRankedPassages, useRankedDialogue, useRankedSongs, useRankedFacts,
} from "../../../../src/assets/js/engine/ranked.js";
import ALL_WORDS from "../../../../src/assets/js/engine/ranked-words/all.js";
import CODE_WORDS from "../../../../src/assets/js/engine/ranked-words/code-all.js";
import RANKED_QUOTES from "../../../../src/assets/js/engine/ranked-quotes.js";
import RANKED_PASSAGES from "../../../../src/assets/js/engine/ranked-passages.js";
import RANKED_DIALOGUE from "../../../../src/assets/js/engine/ranked-dialogue.js";
import RANKED_SONGS from "../../../../src/assets/js/engine/ranked-songs.js";
import RANKED_FACTS from "../../../../src/assets/js/engine/ranked-facts/all.js";

/* Every language's frozen words, for its boards (release 22 and 31),
   each code board's words, the quote boards' quotes, the dialogue
   boards' passages, the song board's stanzas, each long facts batch's facts and the weekly challenge's passages. */
for (const [lang, list] of Object.entries(ALL_WORDS)) useRankedWords(lang, list as string[]);
for (const [list, words] of Object.entries(CODE_WORDS)) useRankedWords(list, words as unknown as string[]);
useRankedQuotes(RANKED_QUOTES);
useRankedPassages(RANKED_PASSAGES as unknown as unknown[]);
useRankedDialogue(RANKED_DIALOGUE);
useRankedSongs(RANKED_SONGS as unknown as unknown[]);
for (const [batch, list] of Object.entries(RANKED_FACTS)) useRankedFacts(batch, list as unknown as unknown[]);
import { verifyRun } from "../../../../src/assets/js/engine/verify.js";
import { judgeOf } from "../judge.js";
import { decodeLog, fromBase64Url, toBase64Url, linesUp } from "../../../../src/assets/js/share/codec.js";
import { postingOff } from "./posting.js";
import { claimLog, ensureFairness, fingerprint, forgetLogs, limitSubmit, seenBefore } from "./fairness.js";
import { deleteGameEntries } from "./games.js";
import { deleteSeqEntries } from "./sequences.js";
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

   The browser sends a run as soon as it ends, if its own copy of the
   verifier finds it one this Worker would take (the owner, 23 November
   2026: "Any qualifying run should be automatically posted"). No time
   limit stands before a board: an account's first run can be placed.
   What keeps a board fair is the ticket, the replay, the claim checks,
   too_quick, the rate limits and the flags, and since release 246 the
   log's fingerprint (a log counts once, and on a fixed text a copy of
   someone's run is refused), proofs of a fixed text held until its
   period closes, and the owner's review of a very fast run
   (lb/fairness.ts). An accepted run replaces the person's entry only if it is faster, and
   its log is kept in R2 as the proof anyone can replay on /r/. The person
   can remove every entry and proof at any time (DELETE /lb/me), and
   deleting the account removes them too (the rows cascade; the proofs
   live under the account's R2 prefix, which deleteAccount sweeps). */

/* A 10-minute run's log is far longer than a 15-second one's. */
const MAX_SUBMIT_BYTES = 256 * 1024;
const BOARD_SIZE = 100;
const REPORTS_PER_DAY = 10;
const REPORT_REASONS = ["bot", "impossible", "other"];
/* The first daily board. Nothing before it can exist. */
const FIRST_DAY = "2026-01-01";

export const proofPath = (board: string, period: string, handle: string, layout = "") =>
  `/lb/${encodeURIComponent(board)}/proof/${encodeURIComponent(handle)}?period=${encodeURIComponent(period)}${layout ? `&layout=${encodeURIComponent(layout)}` : ""}`;

/* The rows of a layout's board are kept under "<board>~<layout>"
   (migration 0013). A board id never holds "~", so the two cannot meet. */
const rowBoard = (board: string, layout: string) => (layout ? `${board}~${layout}` : board);

/* The layout a request names: "" for every layout, else an id from the
   site's own list. */
export function layoutParam(url: URL): string {
  const l = url.searchParams.get("layout");
  if (l === null || l === "") return "";
  if (!isRankedLayout(l)) throw new HttpError(400, "bad_layout", "No such keyboard layout.");
  return l;
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

/* POST /lb/ticket { board } -> { ticket, seed, board, period, issuedAt, expiresAt } */
export async function ticket(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Request too large.");
  const board = typeof body.board === "string" ? body.board : "";
  if (!boardSpec(board)) throw new HttpError(400, "bad_board", "No such board.");
  const now = isHourBoard(board) ? hourClock.now() : Date.now();
  /* Post my runs to the boards (lb/posting.ts). Off, a ranked run still
     gets its ticket, which carries its text, and the answer says the
     run will not be posted. The weekly hour's is refused instead, before
     its one start a week is spent. */
  const off = await postingOff(env, user.id);
  if (off && isHourBoard(board)) {
    throw new HttpError(403, "posting_off", "Posting to the boards is off, so the weekly hour cannot take a run.");
  }
  /* The weekly hour (release 63; lb/hour.ts): only inside the hour, and
     one start a week, written before the ticket so a second is refused. */
  if (isHourBoard(board)) await startHour(env, user.id, now);
  /* A run in a competition (comp/competitions.ts): the ticket is asked
     for with its code, which puts the person in, and carries the code so
     that the run is scored there when it stands. */
  const comp = body.comp === undefined ? null : await enterCompetition(env, user.id, body.comp, board, now);
  const { response } = await issueTicket(env, user.id, board, now, comp ? comp.code : undefined);
  return json({ ...response, posting: !off, ...(comp ? { comp } : {}) }, request, env);
}

/* The reason a refused run is given: the bot checks share one name, so
   the answer does not say which threshold a script crossed. The full
   list of flags rides along for the person's own results card. */
function reasonFor(flags: string[]): string {
  if (flags.some((f) => f.startsWith("bot_"))) return "bot";
  return flags[0] ?? "rejected";
}

/* POST /lb/submit { ticket, log, claimed: { wpm, raw, acc, ms, lastWord? }, board?, prefs? }
   -> { accepted, rank, best, improved, computed, board, period, reason?, flags?, pending? }

   `log` is the keystroke log as share/codec.js encodeLog writes it at
   quantum 1, base64url, NOT deflated. `board`, when sent, must be the
   ticket's. `prefs`, when sent, is the share mask the run was typed with
   and must be 0. Problems with the ticket or the account are HTTP errors;
   a run that was read and refused is a 200 with accepted: false, because
   the ticket was spent on it either way. A run faster than REVIEW_WPM
   (lb/fairness.ts) is accepted with `pending: true`: it waits for the
   owner's review and shows on no board until it is cleared. */
export async function submit(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_SUBMIT_BYTES, "A leaderboard submission is at most 256 KB.");
  /* A quote's own board (release 37, plans/boards.md, Q2) takes a ticket
     like every board since release 246: the page asks for one when the
     quote is shown, so a run's length is bounded by its ticket's age and
     a log cannot be sent again and again without one. */
  if (typeof body.ticket !== "string" || typeof body.log !== "string" || !isPlainObject(body.claimed)) {
    throw new HttpError(400, "bad_request", "A ticket, a log and the claimed numbers are required.");
  }

  /* Post my runs to the boards (lb/posting.ts): off, no run from this
     account is taken, whichever device sends it, and the ticket is left
     unspent. Every post is automatic, so there is no press to except. */
  if (await postingOff(env, user.id)) {
    return json({
      accepted: false, reason: "posting_off", flags: [], computed: null,
      board: typeof body.board === "string" ? body.board : null,
    }, request, env);
  }

  const now = isHourBoard(body.board) ? hourClock.now() : Date.now();
  const t = await readTicket(env, body.ticket as string);
  if (t.u !== user.id) throw new HttpError(403, "wrong_ticket", "That ticket was issued to someone else.");
  if (body.board !== undefined && body.board !== t.b) throw new HttpError(400, "wrong_board", "That ticket is for another board.");
  if (now > t.i + ticketTtlMs(t.b)) throw new HttpError(410, "ticket_expired", "That ticket has expired. Start a new ranked run.");
  /* The weekly hour (release 63): a run counts only inside the hour,
     so one sent after the close is refused before its ticket is spent.
     (`now` is the hour's clock, which is Date.now outside the tests.) */
  if (isHourBoard(t.b)) assertCounts(periodFor(t.b, t.i)!, now);
  /* So many runs a minute on one board, before the ticket is spent. */
  await limitSubmit(env, user.id, t.b);

  // Spend it. From here on the ticket is gone whatever the verdict.
  const spent = await env.DB.prepare(`DELETE FROM lb_tickets WHERE nonce = ? AND user_id = ? AND board = ?`)
    .bind(t.n, user.id, t.b).run();
  if (!spent.meta.changes) throw new HttpError(409, "ticket_used", "That ticket has already been used.");

  const board = t.b;
  const spec = boardSpec(board)!;
  const period = periodFor(board, t.i)!;
  const refuse = async (reason: string, flags: string[] = [], computed: unknown = null) => {
    /* A run that earns nothing (engine/paid.js) brings no service points. */
    if (uncounted(reason)) await passService(env, user.id, now);
    return json({ accepted: false, reason, flags, computed, board, period }, request, env);
  };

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

  const target = rankedText(board, t.s);
  const judge = judgeOf(env);
  /* The ticket named the rule the run was to be typed by, and the log says
     which it was (share/codec.js, MARK_RULE). A run that lined up counts
     only where the ticket offered that. One that did not is read one place
     at a time, as it was typed: a page open since before the change, taken
     for 30 days after it. */
  if (t.r === 1 && judge.linesOnly(t.i) && !linesUp(entries)) return refuse("rule", ["rule"]);
  /* The last word counts in consistency from December 22, 2026
     (plans/consistency-last-word.md). A page opened before that does not say
     so in its claim, and keeps the figure it showed. */
  const lastWord = (body.claimed as Record<string, unknown>).lastWord === true;
  const v = verifyRun({ target, log: entries, board, lines: t.r === 1, lastWord, limits: judge.verify });
  const computed = {
    wpm: round2(v.wpm), raw: round2(v.raw), acc: round2(v.acc),
    /* verify gives null for fewer than two finished words, which no
       ranked board's text allows; the column is NOT NULL, so 0. */
    consistency: round2(v.consistency ?? 0), ms: Math.round(v.ms),
  };
  /* A long fact typed in other words than this Worker's (December 22,
     2026, when five facts of space-1 were corrected on their live board).
     The page checks a run against its own text before it sends it, so a
     run it found whole and this replay does not was typed on a page from
     before the change. It is an error with its own sentence, which a page
     of any age prints; a reason code would be news to an old one. */
  const otherText = () => {
    if (spec.list === "fact") throw new HttpError(409, "old_text", "It was typed on a page from another version of the site. Reload the page and type it again.");
  };
  if (v.flags.some((f) => f === "short" || f === "overrun" || f === "accuracy")) otherText();
  if (v.flags.length) return refuse(reasonFor(v.flags), v.flags, computed);

  const c = body.claimed as Record<string, unknown>;
  const claimed = [c.wpm, c.raw, c.acc, c.ms];
  if (!claimed.every((x) => typeof x === "number" && Number.isFinite(x))) return refuse("mismatch", [], computed);
  const [cw, cr, ca, cms] = claimed as number[];
  // A time run that ended before the bell is short, whatever its speed.
  if (spec.mode === "time") {
    const d = spec.duration * 1000;
    if (cms! < d - judge.timeShortMs) return refuse("short", [], computed);
    if (cms! > d + judge.verify.overtimeMs) return refuse("mismatch", [], computed);
  } else if (Math.abs(cms! - v.ms) > judge.wordsMsTolerance) {
    otherText();
    return refuse("mismatch", [], computed);
  }
  /* Speed counts whole words from release 561; a page loaded before that
     claims every right character on its own. Either claim is accepted,
     and the board always shows this replay's whole-word speed. */
  const wpmOff = Math.min(Math.abs(cw! - v.wpm), Math.abs(cw! - (("charsWpm" in v ? v.charsWpm : undefined) ?? v.wpm)));
  if (wpmOff > judge.claimTolerance || Math.abs(cr! - v.raw) > judge.claimTolerance || Math.abs(ca! - v.acc) > judge.claimTolerance) {
    otherText();
    return refuse("mismatch", [], computed);
  }
  // A run cannot have taken longer than the ticket has existed.
  if (now - t.i < v.ms) return refuse("too_quick", [], computed);

  /* A run its holder typed, counted once (lb/fairness.ts): a log this
     Worker accepted before, or on a fixed text a copy of one with its
     gaps changed, is refused; and the fingerprint is recorded in the
     same step that lets the run count, so two copies sent at once do
     not both count. */
  const print = await fingerprint(entries);
  if (await seenBefore(env, board, period, print, judge.nearCorr)) return refuse("copied", [], computed);
  if (!(await claimLog(env, print, board, period, user.id, now))) return refuse("copied", [], computed);

  /* The weekly hour (release 63; lb/hour.ts): the run is kept on the
     person's row of the week, not on a leaderboard, and no place is
     given: the board is published when the hour closes. */
  if (spec.hour) {
    await recordHourRun(env, user.id, period, computed, now);
    /* Time typed (release 88; lb/time-skill.ts): the hour's run is a
       replayed run too. */
    await recordTime(env, user.id, { board, ms: computed.ms, acc: computed.acc, active: activeMsOfLog(entries) }, now);
    /* The rating (release 579; plans/rating-and-competition.md, decision
       12): the hour's run is rated as a test, from this replay. */
    const rating = await recordRated(env, user.id, {
      board, layout: isRankedLayout(body.layout) ? (body.layout as string) : "", text: rankedText(board, t.s),
      wpm: computed.wpm, acc: computed.acc, chars: v.correctChars, cursor: v.cursor, nonce: t.n, startMs: t.i,
    }, now);
    return json({
      accepted: true, board, period, computed, hour: { closesAt: new Date(closesAt(period)!).toISOString() },
      ...(rating ? { rating } : {}),
    }, request, env);
  }

  const layout = isRankedLayout(body.layout) ? (body.layout as string) : "";
  const run: AcceptedRun = {
    board, layout, seed: t.s, startMs: t.i, nonce: t.n, computed, chars: v.chars, correct: v.correctChars,
    cursor: v.cursor, active: activeMsOfLog(entries),
  };

  /* A run faster than REVIEW_WPM waits for the owner (lb/fairness.ts):
     its keystroke log is kept as a proof would be, and nothing else is
     written until it is cleared on the desk. */
  if (computed.wpm > judge.reviewWpm) {
    await holdForReview(env, user.id, run, bytes, now);
    return json({ accepted: true, pending: true, computed, board, period, layout }, request, env);
  }

  const out = await applyRun(env, user.id, run, { bytes }, now);
  /* In a competition, the run's points count there too. Never throws: a
     run's result does not wait on it. */
  const comp = t.c && out.rating ? await scoreCompetition(env, user.id, t.c, board, out.rating.runPoints, now).catch(() => null) : null;
  return json({ accepted: true, ...out, ...(comp ? { comp } : {}), computed, board, layout }, request, env);
}

/* An accepted run, as applyRun and the review queue keep it. */
export interface AcceptedRun {
  board: string; layout: string; seed: number; startMs: number; nonce: string;
  computed: { wpm: number; raw: number; acc: number; consistency: number; ms: number };
  chars: number; correct: number;
  /* How far into the text the run reached (release 578), for the
     rating's prior of a fresh board; a run held for review keeps none,
     and its characters that stood stand in. */
  cursor?: number;
  /* The replay's active time (release 311, engine/active-time.js), for
     Time typed; a run held for review keeps none, and counts its length. */
  active?: number;
}

/* Keep a run for the owner's review: its log under the account's prefix
   (so deleting the account sweeps it), and its numbers in lb_pending. */
async function holdForReview(env: Env, userId: string, r: AcceptedRun, bytes: Uint8Array, nowMs: number): Promise<void> {
  await ensureFairness(env);
  const key = `u/${userId}/lb/${r.board}/${r.nonce}.bin`;
  await env.SYNC.put(key, bytes, { httpMetadata: { contentType: "application/octet-stream" } });
  await env.DB.prepare(
    `INSERT INTO lb_pending (id, user_id, board, layout, seed, start_ms, wpm, raw, acc, consistency, ms, chars, correct, proof_key, at)
     SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?2)`,
  ).bind(r.nonce, userId, r.board, r.layout, r.seed, r.startMs, r.computed.wpm, r.computed.raw, r.computed.acc,
    r.computed.consistency, r.computed.ms, r.chars, r.correct, key, new Date(nowMs).toISOString()).run();
}

/* Put an accepted run on its boards and count it everywhere it counts:
   POST /lb/submit for a run that needs no review, and the desk's Clear
   for one that waited. `proof` is the log's bytes, or the key of the
   log already kept for the review. */
export async function applyRun(env: Env, userId: string, r: AcceptedRun, proof: { bytes: Uint8Array } | { key: string }, now: number) {
  const { board, layout, computed } = r;
  /* Best only, in every period the run counts toward (a test's week,
     month, season and all time; the daily board's day; the year's
     board's year), on the board and on its layout's board. The proof is
     written once, under a key of its own (the ticket's nonce), BEFORE
     the rows that point at it, and a row only moves to a faster run, so
     a row never points at a missing or a different log. A proof no row
     points at any more (the ones the faster run replaced, or this one if
     no row moved) is deleted afterwards. A row is only written while the
     account exists, so a submission racing an account deletion leaves
     none, and its object is removed here or by the hourly sweep. */
  const at = new Date(now).toISOString();
  const periods = periodsFor(board, r.startMs) as string[];
  const targets = periods.flatMap((p) => [{ b: board, p }, ...(layout ? [{ b: rowBoard(board, layout), p }] : [])]);
  const before = await env.DB.batch<{ wpm: number; proof_key: string | null }>(targets.map(({ b, p }) =>
    env.DB.prepare(`SELECT wpm, proof_key FROM lb_entries WHERE board = ? AND period = ? AND user_id = ?`).bind(b, p, userId)));
  const was = before.map((x) => x.results?.[0] ?? null);

  const moved: boolean[] = targets.map(() => false);
  const key = "key" in proof ? proof.key : `u/${userId}/lb/${board}/${r.nonce}.bin`;
  const doomed = new Set<string>();
  if (was.some((w) => !w || computed.wpm > w.wpm)) {
    if ("bytes" in proof) await env.SYNC.put(key, proof.bytes, { httpMetadata: { contentType: "application/octet-stream" } });
    const writes = await env.DB.batch(targets.map(({ b, p }) => env.DB.prepare(
      `INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, proof_key, seed, layout)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
       ON CONFLICT (board, period, user_id) DO UPDATE SET
         wpm = excluded.wpm, raw = excluded.raw, acc = excluded.acc, consistency = excluded.consistency,
         ms = excluded.ms, at = excluded.at, proof_key = excluded.proof_key, seed = excluded.seed, layout = excluded.layout
       WHERE excluded.wpm > lb_entries.wpm`,
    ).bind(b, p, userId, computed.wpm, computed.raw, computed.acc, computed.consistency,
      computed.ms, at, key, r.seed, layout, userId)));
    writes.forEach((w, i) => { moved[i] = (w.meta.changes ?? 0) > 0; });
    doomed.add(key);
    was.forEach((w, i) => { if (moved[i] && w?.proof_key) doomed.add(w.proof_key); });
  } else if ("key" in proof) {
    doomed.add(key);
  }
  for (const k of doomed) {
    const used = await env.DB.prepare(`SELECT 1 FROM lb_entries WHERE user_id = ? AND proof_key = ? LIMIT 1`).bind(userId, k).first();
    if (used) continue;
    try { await env.SYNC.delete(k); } catch (e) {
      console.error("[guerillatype-api] could not delete a superseded proof", e);
    }
  }

  /* The answer, for each period on the board itself: whether this run
     moved it, the best that stands, and its place. `period`, `rank`,
     `best` and `improved` are the first period's (all time for a test),
     as before release 31. */
  const windows = [];
  for (let i = 0; i < targets.length; i++) {
    const { b, p } = targets[i]!;
    if (b !== board) continue;
    const best = await env.DB.prepare(
      `SELECT wpm, raw, acc, consistency, ms, at FROM lb_entries WHERE board = ? AND period = ? AND user_id = ?`,
    ).bind(b, p, userId).first<{ wpm: number; raw: number; acc: number; consistency: number; ms: number; at: string }>();
    const rank = best ? await rankOf(env, b, p, best.wpm, best.at) : null;
    windows.push({ window: windowOf(p), period: p, improved: moved[i]!, rank, best });
  }
  const primary = windows.find((w) => w.period === periodFor(board, r.startMs)) ?? windows[0]!;
  /* The run just above (plans/competing.md, release 2), on the one window
     the card shows: this week's for a test, else the board's first. Its
     codename and speed, as the board itself shows them to this person, so
     never someone they blocked; nothing for first place. One query. */
  const shown: (typeof windows)[number] & { above?: { handle: string; wpm: number } } = windows.find((w) => w.window === "week") ?? windows[0]!;
  if (shown.best && shown.rank && shown.rank > 1) {
    const above = await env.DB.prepare(
      `SELECT u.handle AS handle, e.wpm AS wpm FROM lb_entries e JOIN users u ON u.id = e.user_id
       WHERE e.board = ? AND e.period = ? AND (e.wpm > ? OR (e.wpm = ? AND e.at < ?))
         AND e.user_id NOT IN (SELECT blocked_id FROM blocks WHERE user_id = ?)
       ORDER BY e.wpm ASC, e.at DESC LIMIT 1`,
    ).bind(board, shown.period, shown.best.wpm, shown.best.wpm, shown.best.at, userId).first<{ handle: string; wpm: number }>();
    if (above) shown.above = { handle: above.handle, wpm: above.wpm };
  }
  /* Everything below counts a run once: the caller has recorded its
     log's fingerprint first (lb/fairness.ts, claimLog), and a log seen
     before never reaches here. */
  /* A run of a rated board also counts toward the season's rating
     (release 37, rebuilt in release 578), from this Worker's own
     replayed numbers. */
  const rating = await recordRated(env, userId, {
    board, layout, text: rankedText(board, r.seed), wpm: computed.wpm, acc: computed.acc,
    chars: r.correct, cursor: r.cursor ?? r.correct, nonce: r.nonce, startMs: r.startMs,
  }, now);
  /* A rival (release 60): the run counts toward this week's speed, only
     while Find me a rival is on (social/rival.ts). */
  await recordRivalRun(env, userId, computed.wpm, now);
  /* A team (release 65): the run's characters typed correctly count
     toward the week, only while the typist is on a team
     (social/teams.ts). */
  await recordTeamRun(env, userId, r.correct, now);
  /* Group against group (release 67): the replay's own characters typed
     correctly count toward this week, only for someone in a group in
     the group league (social/group-league.ts). */
  await recordGroupLeagueRun(env, userId, r.correct, now);
  /* Every accepted run of a windowed test is also kept for Most
     improved (release 54), with the Worker's own speed, best or not, and
     the points its rated board gave it, which the weekly leagues score by. */
  await recordRun(env, userId, board, computed.wpm, r.startMs, now, rating ? rating.runPoints : null);
  /* A shared boss (release 69): a run does damage, its correct
     characters by this replay, to the boss of each group the person is
     in. Since release 246 a quote's own board takes a ticket too, and a
     log counts once, so a quote's run does damage as any run does. */
  await recordBossDamage(env, userId, r.correct, now);
  /* Time typed and Skill (release 88; lb/time-skill.ts), from this
     replay's own numbers. Skill keeps the run on its layout's track. */
  await recordTime(env, userId, { board, ms: computed.ms, acc: computed.acc, active: r.active }, now);
  await recordSkill(env, userId, board, layout, { raw: computed.raw, acc: computed.acc, consistency: computed.consistency, ms: computed.ms, keys: r.chars }, now);
  return {
    improved: primary.improved, rank: primary.rank, best: primary.best,
    period: primary.period, windows, ...(rating ? { rating } : {}),
  };
}

/* 1 + how many entries are ahead: faster, or as fast and earlier. */
async function rankOf(env: Env, board: string, period: string, wpm: number, at: string): Promise<number> {
  const r = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM lb_entries WHERE board = ? AND period = ? AND (wpm > ? OR (wpm = ? AND at < ?))`,
  ).bind(board, period, wpm, wpm, at).first<{ n: number }>();
  return (r?.n ?? 0) + 1;
}

/* The period a request names. A test's board takes "all" (when none is
   named, as before release 31) or a week, month or season that has
   begun; the daily boards a day; the year's board a year. */
export function periodParam(url: URL, board: string): string {
  const spec = boardSpec(board)!;
  const asked = url.searchParams.get("period");
  const nowMs = Date.now();
  if (spec.yearly) {
    const year = utcDay(nowMs).slice(0, 4);
    const p = asked ?? year;
    if (!/^\d{4}$/.test(p) || p < "2026" || p > year) throw new HttpError(400, "bad_period", "The year's board's period is a year, YYYY.");
    return p;
  }
  if (spec.weekly) {
    const p = asked ?? periodOf("week", nowMs)!;
    const start = periodStart(p);
    if (windowOf(p) !== "week" || start === null || start > nowMs || (periodEnd(p) ?? 0) <= Date.parse(FIRST_DAY + "T00:00:00Z")) {
      throw new HttpError(400, "bad_period", "The weekly challenge's period is a week, YYYY-Www.");
    }
    return p;
  }
  if (!spec.daily) {
    if (asked === null || asked === "all") return "all";
    const win = windowOf(asked);
    const start = periodStart(asked);
    if (!(win === "week" || win === "month" || win === "season") || start === null || start > nowMs || (periodEnd(asked) ?? 0) <= Date.parse(FIRST_DAY + "T00:00:00Z")) {
      throw new HttpError(400, "bad_period", "A test's board's period is all, a week (YYYY-Www), a month (YYYY-MM) or a season (YYYY-Qn).");
    }
    return asked;
  }
  const today = utcDay(nowMs);
  const p = asked ?? today;
  const tomorrow = utcDay(nowMs + DAY_MS);
  if (!isDay(p) || p < FIRST_DAY || p > tomorrow) throw new HttpError(400, "bad_period", "The daily board's period is a date, YYYY-MM-DD.");
  return p;
}

interface Row {
  user_id: string; handle: string; wpm: number; raw: number; acc: number; consistency: number;
  ms: number; at: string; proof_key: string | null; pub: number; layout: string; pic: string | null;
}

const SELECT_ROWS = `SELECT e.user_id, u.handle, e.wpm, e.raw, e.acc, e.consistency, e.ms, e.at, e.proof_key, e.layout,
         (p.user_id IS NOT NULL) AS pub, COALESCE(u.pic, p.pic) AS pic
    FROM lb_entries e JOIN users u ON u.id = e.user_id
    LEFT JOIN public_profiles p ON p.user_id = e.user_id`;

/* `view` is the layout the board is read for ("" for every layout): the
   proof link names it, so Watch plays the run that row shows. */
const entryOf = (env: Env, r: Row, rank: number, board: string, period: string, view: string, _me?: string) => ({
  rank, handle: r.handle, wpm: r.wpm, raw: r.raw, acc: r.acc, consistency: r.consistency, ms: r.ms, at: r.at,
  layout: r.layout || null, public: !!r.pub,
  /* Release 38: the picture, only while the profile is public (A10),
     the owner's as anyone's (release 205). */
  pic: r.pub ? servedPicture(r.pic, r.handle) : null, proof: r.proof_key ? proofPath(board, period, r.handle, view) : null,
});

/* One person's place on a board and the rows around it, for GET /lb/find
   (lb/find.ts): the two places above, theirs and the two below, each as
   the board's own rows are drawn, with the board's own ranks. `hide` holds
   the people the viewer blocked: their rows are left out and the ranks
   stay. Null when the person has no entry on this board and period. */
export async function aroundUser(env: Env, boardId: string, period: string, layout: string, userId: string, hide: Set<string>) {
  const key = rowBoard(boardId, layout);
  const own = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? AND e.user_id = ?`).bind(key, period, userId).first<Row>();
  if (!own) return null;
  const rank = await rankOf(env, key, period, own.wpm, own.at);
  const offset = Math.max(0, rank - 3);
  const { results } = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? ORDER BY e.wpm DESC, e.at ASC LIMIT ? OFFSET ?`)
    .bind(key, period, rank - offset + 2, offset).all<Row>();
  const count = await env.DB.prepare(`SELECT COUNT(*) AS n FROM lb_entries WHERE board = ? AND period = ?`).bind(key, period).first<{ n: number }>();
  const entries = (results ?? []).map((r, i) => ({ r, rank: offset + i + 1 })).filter(({ r }) => !hide.has(r.user_id))
    .map(({ r, rank: place }) => entryOf(env, r, place, boardId, period, layout));
  return { rank, entries, total: count?.n ?? entries.length };
}

/* The GLOB that matches every period of one window, for "first". */
const WINDOW_GLOB: Record<string, string> = {
  week: "[0-9][0-9][0-9][0-9]-W[0-9][0-9]",
  month: "[0-9][0-9][0-9][0-9]-[0-9][0-9]",
  season: "[0-9][0-9][0-9][0-9]-Q[1-4]",
  day: "[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]",
  year: "[0-9][0-9][0-9][0-9]",
};

/* A board id without its layout (rowBoard's "~<layout>"). */
const rowBoardBase = (b: string) => b.split("~")[0]!;

/* A person's runs on a board that wait for review: [{ wpm, at, layout }],
   fastest first. */
export async function pendingOf(env: Env, userId: string, board: string): Promise<{ wpm: number; at: string; layout: string | null }[]> {
  try {
    await ensureFairness(env);
    const { results } = await env.DB.prepare(
      `SELECT wpm, at, layout FROM lb_pending WHERE user_id = ? AND board = ? ORDER BY wpm DESC LIMIT 5`,
    ).bind(userId, board).all<{ wpm: number; at: string; layout: string }>();
    return (results ?? []).map((r) => ({ wpm: r.wpm, at: r.at, layout: r.layout || null }));
  } catch (e) {
    console.error("[guerillatype-api] could not read runs waiting for review", e);
    return [];
  }
}

/* GET /lb/:board?period=&layout=&friends=1&near=1
   -> { board, period, layout, entries: [{ rank, handle, wpm, raw, acc, consistency, ms, at, layout, public, proof }],
        total, now, resetsAt, first, near, version, me? }

   Public. Signed out it is the same for everyone and kept for a
   minute by the browser that asked, and by no cache between
   (boardHeaders). Signed in it hides the entries of people you blocked (ranks
   stay the board's ranks), adds `me` (your entry and rank, even outside
   the top 100), and is private. friends=1 needs a session and lists you
   and your mutual follows, ranked among themselves. near=1, signed in
   and on the board, lists the five places above yours and the five
   below instead of the top 100 ("near me"; plans/boards.md, L6).
   layout=<id> is that layout's board. `first` is the earliest period of
   this window that has an entry, so the page knows how far back its
   arrows go (L7). */
export async function board(request: Request, env: Env, ctx: ExecutionContext, boardId: string): Promise<Response> {
  if (!boardSpec(boardId) || isHourBoard(boardId)) throw new HttpError(404, "no_board", "No such board.");
  const url = new URL(request.url);
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  const period = periodParam(url, boardId);
  const layout = layoutParam(url);
  const key = rowBoard(boardId, layout);
  const friends = url.searchParams.get("friends") === "1";
  if (friends && !session) throw new HttpError(401, "unauthenticated", "Sign in to see your friends' board.");
  const me = session?.user.id;
  const entry = (r: Row, rank: number) => entryOf(env, r, rank, boardId, period, layout, me);

  let entries: ReturnType<typeof entryOf>[];
  let mine: ReturnType<typeof entryOf> | null = null;
  let near = false;
  if (friends) {
    const { results } = await env.DB.prepare(
      `${SELECT_ROWS}
        WHERE e.board = ? AND e.period = ? AND (e.user_id = ? OR e.user_id IN (
          SELECT f.follows_id FROM follows f
            JOIN follows g ON g.user_id = f.follows_id AND g.follows_id = f.user_id
           WHERE f.user_id = ?))
        ORDER BY e.wpm DESC, e.at ASC LIMIT ?`,
    ).bind(key, period, me, me, BOARD_SIZE + 1).all<Row>();
    const rows = results ?? [];
    entries = rows.map((r, i) => entry(r, i + 1));
    const at = rows.findIndex((r) => r.user_id === me);
    if (at >= 0) mine = entries[at]!;
  } else {
    let hide = new Set<string>();
    let own: Row | null = null;
    let ownRank = 0;
    if (me) {
      const blocked = await env.DB.prepare(`SELECT blocked_id FROM blocks WHERE user_id = ?`).bind(me).all<{ blocked_id: string }>();
      hide = new Set((blocked.results ?? []).map((b) => b.blocked_id));
      own = await env.DB.prepare(`${SELECT_ROWS} WHERE e.board = ? AND e.period = ? AND e.user_id = ?`)
        .bind(key, period, me).first<Row>();
      if (own) ownRank = await rankOf(env, key, period, own.wpm, own.at);
    }
    near = url.searchParams.get("near") === "1" && !!own;
    const offset = near ? Math.max(0, ownRank - 6) : 0;
    const { results } = await env.DB.prepare(
      `${SELECT_ROWS} WHERE e.board = ? AND e.period = ? ORDER BY e.wpm DESC, e.at ASC LIMIT ? OFFSET ?`,
    ).bind(key, period, near ? 11 : BOARD_SIZE, offset).all<Row>();
    const rows = (results ?? []).map((r, i) => ({ r, rank: offset + i + 1 })).filter(({ r }) => !hide.has(r.user_id));
    if (own) mine = entry(own, ownRank);
    entries = rows.map(({ r, rank }) => entry(r, rank));
  }

  /* How many are on this board and period (for "of 230" and the
     percentile), the service's own time, and when the board resets, so
     the page counts down by this clock and not the visitor's
     (plans/leaderboards.md, section 10). */
  const win = windowOf(period) ?? "all";
  const [count, firstRow] = await env.DB.batch<{ n: number; p: string | null }>([
    env.DB.prepare(`SELECT COUNT(*) AS n FROM lb_entries WHERE board = ? AND period = ?`).bind(key, period),
    env.DB.prepare(`SELECT MIN(period) AS p FROM lb_entries WHERE board = ? AND period GLOB ?`).bind(key, WINDOW_GLOB[win] ?? "all"),
  ]);
  const nowMs = Date.now();
  const current = win === "all" ? null : periodOf(win, nowMs);
  const resetsAt = current && period === current ? new Date(periodEnd(period)!).toISOString() : null;
  const out: Record<string, unknown> = {
    board: boardId, period, layout: layout || null, entries,
    total: count?.results?.[0]?.n ?? entries.length, now: new Date(nowMs).toISOString(), resetsAt,
    first: firstRow?.results?.[0]?.p ?? null, near, version: 2,
  };
  if (session) {
    out.me = mine;
    /* Your own runs on this board that wait for the owner's review
       (lb/fairness.ts): seen by you alone, until they are cleared. */
    out.pending = await pendingOf(env, me!, rowBoardBase(boardId));
  }
  return json(out, request, env, { headers: boardHeaders(!!session) });
}

/* GET /lb/:board/spread?period=&layout= -> { board, period, layout, total, bands: [[wpm, count], ...] }

   How the board's entries are spread across speeds, in bands one wpm
   wide (a band is its lower edge), and nothing else: no handle, no
   time, no account. The results card works out "faster than N%" from
   it in the browser, so the speed of the run never leaves the device
   (plans/boards.md, L8 and L9). The bands are given at any number of
   entries (the owner, 22 November 2026, ended the floor of ten); a band
   names nobody. Public and the same for everyone: no session is read. */
export async function spread(request: Request, env: Env, boardId: string): Promise<Response> {
  if (!boardSpec(boardId) || isHourBoard(boardId)) throw new HttpError(404, "no_board", "No such board.");
  await limitClient(env, request);
  const url = new URL(request.url);
  const period = periodParam(url, boardId);
  const layout = layoutParam(url);
  const key = rowBoard(boardId, layout);
  const { results } = await env.DB.prepare(
    `SELECT CAST(wpm AS INTEGER) AS band, COUNT(*) AS n FROM lb_entries WHERE board = ? AND period = ? GROUP BY band ORDER BY band`,
  ).bind(key, period).all<{ band: number; n: number }>();
  const rows = results ?? [];
  const total = rows.reduce((a, r) => a + r.n, 0);
  return json({
    board: boardId, period, layout: layout || null, total,
    bands: rows.map((r) => [r.band, r.n]),
  }, request, env, { headers: cacheHeaders(false) });
}

/* GET /lb/:board/proof/:handle?period=&layout= -> the stored proof of an entry:
   { board, period, handle, seed, text, prefs, log, wpm, raw, acc, consistency, ms, at, layout }

   `log` is the encodeLog bytes, base64url, not deflated: the "ru" form
   of a /r/ fragment. `text` is the full ranked text the run was typed
   against (a time board's is far longer than what was typed). Public,
   and kept by no cache, the browser's or any between (release 89): once
   Remove my entries or the account's deletion takes the entry, the next
   request for it, from anyone, is a 404. */
export async function proof(request: Request, env: Env, ctx: ExecutionContext, boardId: string, handle: string): Promise<Response> {
  await limitClient(env, request);
  if (!boardSpec(boardId) || isHourBoard(boardId) || !HANDLE_RE.test(handle)) throw new HttpError(404, "not_found", "No such proof.");
  const url = new URL(request.url);
  const period = periodParam(url, boardId);
  const layout = layoutParam(url);
  const r = await env.DB.prepare(
    `SELECT e.user_id, e.wpm, e.raw, e.acc, e.consistency, e.ms, e.at, e.proof_key, e.seed, e.layout
       FROM lb_entries e JOIN users u ON u.id = e.user_id
      WHERE e.board = ? AND e.period = ? AND u.handle = ?`,
  ).bind(rowBoard(boardId, layout), period, handle).first<{ user_id: string; wpm: number; raw: number; acc: number; consistency: number; ms: number; at: string; proof_key: string | null; seed: number; layout: string }>();
  if (!r || !r.proof_key) throw new HttpError(404, "not_found", "No such proof.");
  const obj = await env.SYNC.get(r.proof_key);
  if (!obj) throw new HttpError(404, "not_found", "No such proof.");
  const bytes = new Uint8Array(await obj.arrayBuffer());
  return json({
    board: boardId, period, handle, seed: r.seed, text: rankedText(boardId, r.seed), prefs: 0,
    log: toBase64Url(bytes), wpm: r.wpm, raw: r.raw, acc: r.acc, consistency: r.consistency, ms: r.ms, at: r.at,
    layout: r.layout || null,
  }, request, env, { headers: NO_STORE });
}

/* GET /lb/mine -> { now, entries: [{ board, period, wpm, rank, total }] }

   Your entries on every board in the period a board opens on: this
   week for a test, today for a daily board, this week for the weekly
   challenge, this year for the text of the year. One request for the
   Ranked runs page's twenty rows. Private. */
export async function mine(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const nowMs = Date.now();
  const entries = await placesFor(env, user.id, nowMs);
  return json({ now: new Date(nowMs).toISOString(), entries }, request, env, { headers: cacheHeaders(true) });
}

/* A person's place on every board they entered, in the period each
   board opens on (above). The Ranked runs page reads it through
   GET /lb/mine, and a public profile whose owner chose "Show my
   leaderboard places" through GET /u/:handle (release 36). */
export async function placesFor(env: Env, userId: string, nowMs: number): Promise<{ board: string; period: string; wpm: number; rank: number; total: number }[]> {
  const periods = [...new Set(["day", "week", "year"].map((w) => periodOf(w, nowMs)!))];
  const { results } = await env.DB.prepare(
    `SELECT board, period, wpm, at FROM lb_entries
      WHERE user_id = ? AND board NOT LIKE '%~%' AND period IN (${periods.map(() => "?").join(", ")})`,
  ).bind(userId, ...periods).all<{ board: string; period: string; wpm: number; at: string }>();
  const rows = (results ?? []).filter((r) => r.period === openPeriod(r.board, nowMs));
  const counts = rows.length ? await env.DB.batch<{ ahead: number; n: number }>(rows.map((r) => env.DB.prepare(
    `SELECT SUM(CASE WHEN wpm > ?1 OR (wpm = ?1 AND at < ?2) THEN 1 ELSE 0 END) AS ahead, COUNT(*) AS n
       FROM lb_entries WHERE board = ?3 AND period = ?4`,
  ).bind(r.wpm, r.at, r.board, r.period))) : [];
  return rows.map((r, i) => ({
    board: r.board, period: r.period, wpm: r.wpm,
    rank: (counts[i]?.results?.[0]?.ahead ?? 0) + 1, total: counts[i]?.results?.[0]?.n ?? 1,
  }));
}

/* DELETE /lb/me -> { ok, removed } -- remove every entry and proof of
   mine, on every board; `removed` is how many runs that was.
   Reports made about my entries are kept 30 days more (lb/reports.ts):
   they are not public, and they would otherwise be wiped by deleting
   and resubmitting.

   Nothing else holds a copy to clear (release 89): Cloudflare keeps no
   copy of this Worker's answers at its edge, since none is put in its
   cache; a proof is never kept anywhere (proof, above), and an answer
   that listed these entries may be kept only by the browser that asked,
   for its minute (social/common.ts, boardHeaders). */
export async function deleteMine(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  /* `removed` counts runs, not rows: since release 31 one run is kept
     in several windows and on its layout's board, all on one proof. */
  const runs = await env.DB.prepare(
    `SELECT COUNT(DISTINCT COALESCE(proof_key, board || '|' || period)) AS n FROM lb_entries WHERE user_id = ?`,
  ).bind(user.id).first<{ n: number }>();
  await env.DB.prepare(`DELETE FROM lb_entries WHERE user_id = ?`).bind(user.id).run();
  await deleteRatingRows(env, user.id);
  /* The record of places (lb/history.ts) was counted from these
     entries, so it goes with them. */
  await deletePlaceDays(env, user.id);
  /* Most improved's runs (release 54) were kept from these submissions. */
  await deleteRuns(env, user.id);
  /* The weekly hour's runs (release 63), kept from these submissions too. */
  await deleteHourRuns(env, user.id);
  /* Time typed and Skill (release 88), kept for people on the boards. */
  await deleteTimeSkill(env, user.id);
  /* Service (release 311), the effort board's rows. */
  await deleteService(env, user.id);
  /* Release 246 (lb/fairness.ts): runs waiting for review, and the gaps
     kept with each accepted log; the fingerprints, which name nobody,
     stay, so the same log is still refused. */
  await ensureFairness(env);
  await env.DB.prepare(`DELETE FROM lb_pending WHERE user_id = ?`).bind(user.id).run();
  await forgetLogs(env, user.id);
  await markReportsGone(env, user.id);
  await deletePrefix(env, `u/${user.id}/lb/`);
  /* The game boards (lb/games.ts): every round's entry, counted as runs are. */
  const rounds = await deleteGameEntries(env, user.id);
  /* The endless runs' boards (lb/sequences.ts), likewise. */
  const seqRuns = await deleteSeqEntries(env, user.id);
  return json({ ok: true, removed: (runs?.n ?? 0) + rounds + seqRuns }, request, env);
}

/* POST /lb/report { board, period, handle, reason: "bot"|"impossible"|"other" }
   Writes lb_flags for the owner to look at. One report per reporter per
   entry (repeating it updates it), and at most ten a day per reporter, on
   top of the request limiter.

   Also { kind: "race" | "duel", id, handle, reason } (P3 of the rating
   plan): a race run is reported by the race's id (or its room's code, for
   the racer's latest round there) and its racer's codename, and a duel run by the duel's id and the other person's
   codename; the run must exist, be the codename's, be counted, and not
   be the reporter's own. A duel is a friends' duel, and only the other
   of its two may report it. The same ten a day count across all kinds. */
export async function report(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Request too large.");
  const { board: b, period, handle, reason, kind, id } = body;
  if (typeof reason !== "string" || !REPORT_REASONS.includes(reason)) throw new HttpError(400, "bad_reason", "Reason must be bot, impossible or other.");
  if (typeof handle !== "string") throw new HttpError(400, "bad_handle", "A codename is required.");
  const capped = async () => {
    const recent = await env.DB.prepare(`SELECT COUNT(*) AS n FROM lb_flags WHERE reporter_id = ? AND at > ?`)
      .bind(user.id, new Date(Date.now() - DAY_MS).toISOString()).first<{ n: number }>();
    if ((recent?.n ?? 0) >= REPORTS_PER_DAY) throw new HttpError(429, "rate_limited", "That is enough reports for today. Thank you.");
  };
  if (kind !== undefined && kind !== "board") {
    /* A public page (/u/<codename>): it stands while it is on, and one
       that is off or never was reads the same as no such page. */
    if (kind === "page") {
      const target = await userIdByHandle(env, handle);
      const page = target && await env.DB.prepare(`SELECT 1 FROM public_profiles WHERE user_id = ?`).bind(target).first();
      if (!target || !page) throw new HttpError(404, "not_found", "No such page.");
      if (target === user.id) throw new HttpError(400, "self", "You cannot report your own page.");
      await capped();
      await writeRunReport(env, "page", "page", target, user.id, reason);
      return json({ ok: true }, request, env);
    }
    if (kind !== "race" && kind !== "duel" && kind !== "open") throw new HttpError(400, "bad_kind", "Kind must be race, duel, open or page.");
    if (typeof id !== "string" || !/^[A-Za-z0-9._-]{1,64}$/.test(id)) throw new HttpError(404, "not_found", "No such run.");
    const target = await userIdByHandle(env, handle);
    if (!target) throw new HttpError(404, "not_found", "No such run.");
    if (target === user.id) throw new HttpError(400, "self", "You cannot report your own run.");
    let runId = id;
    if (kind === "race") {
      /* The race's id, or its room's code, which the finish of a race
         has: then the latest round of that room this racer ran. */
      const run = await env.DB.prepare(
        `SELECT r.race_id FROM live_race_runs r JOIN live_races l ON l.id = r.race_id
          WHERE (r.race_id = ?1 OR l.code = ?1) AND r.user_id = ?2 AND r.place IS NOT NULL AND r.removed_at IS NULL
          ORDER BY (r.race_id = ?1) DESC, l.round DESC LIMIT 1`,
      ).bind(id, target).first<{ race_id: string }>();
      if (!run) throw new HttpError(404, "not_found", "No such run.");
      runId = run.race_id;
    } else if (kind === "open") {
      /* An open duel's code, and the codename of its maker or of one of
         its counted takers; the reporter is the maker or a counted taker
         too, so only people who saw the results report them. */
      const stands = (who: string) => env.DB.prepare(
        `SELECT 1 FROM open_duels d WHERE d.code = ?1 AND ((d.maker_id = ?2 AND d.maker_at IS NOT NULL)
            OR EXISTS (SELECT 1 FROM open_duel_runs r WHERE r.code = d.code AND r.user_id = ?2))`,
      ).bind(id, who).first();
      if (!(await stands(target)) || !(await stands(user.id))) throw new HttpError(404, "not_found", "No such run.");
    } else {
      const d = await env.DB.prepare(
        `SELECT 1 FROM duels WHERE id = ?1 AND removed_at IS NULL AND a_at IS NOT NULL AND b_at IS NOT NULL
            AND ((a_id = ?2 AND b_id = ?3) OR (a_id = ?3 AND b_id = ?2))`,
      ).bind(id, user.id, target).first();
      if (!d) throw new HttpError(404, "not_found", "No such run.");
    }
    await capped();
    await writeRunReport(env, kind, runId, target, user.id, reason);
    return json({ ok: true }, request, env);
  }
  if (typeof b !== "string" || !boardSpec(b) || isHourBoard(b)) throw new HttpError(400, "bad_board", "No such board.");
  if (typeof period !== "string" || !windowOf(period)) throw new HttpError(400, "bad_period", "Bad period.");
  const target = await userIdByHandle(env, handle);
  if (!target) throw new HttpError(404, "not_found", "No such entry.");
  if (target === user.id) throw new HttpError(400, "self", "You cannot report your own entry.");
  const entry = await env.DB.prepare(`SELECT 1 FROM lb_entries WHERE board = ? AND period = ? AND user_id = ?`)
    .bind(b, period, target).first();
  if (!entry) throw new HttpError(404, "not_found", "No such entry.");
  await capped();
  await writeReport(env, b, period, target, user.id, reason);
  return json({ ok: true }, request, env);
}
