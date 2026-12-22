import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate } from "../auth/session.js";
import { NO_STORE, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { ensureDefaults, notOptedOut } from "../social/defaults.js";
import { textKey } from "../../../../src/assets/js/engine/rating.js";
import { rankedText } from "../../../../src/assets/js/engine/ranked.js";
import RANKED_QUOTES from "../../../../src/assets/js/engine/ranked-quotes.js";
import { spendGuest, type GuestRule } from "../guests/rules.js";
import { playable, type Cand } from "./now.js";
import type { Env } from "../env.js";

/* The record, a ghost of Typing Race (plans/games.md, G15): a ranked text
   and the fastest counted run posted on it, with the keystroke log the page
   plays it back from.

     POST /live/record { not? } ->
       { key, text, rec: { handle, wpm, ms, log, mine } | null }
       What the page needs to play the ghost and name it, and no more: no
       picture and no rank. `handle` is null for a person who turned Show my
       codename on others' result cards off.
       `not` is the keys of the texts just raced, so that the next is another
       while there is one. `rec` is null, and so are `key` and `text`, when no
       text has a run this person may race.

   Open to someone signed out, as Race now is. The record is the fastest run
   whose owner lets it be raced: the switches are Race now's (now.ts,
   playable, and visitor_races for a visitor), a person who has blocked the
   racer or is blocked by them is passed over, and the next fastest stands in
   their place. Only lb_entries is read, so a run that waits for review
   (lb_pending), one that was refused, and those of a closed account are not
   there to be chosen. The racer's own run may be the record.

   Texts are the short and medium quotes, which take well under a minute at a
   middling speed; the day's Daily and 50 words stand in while no quote has a
   run. The texts of the newest runs are read once in five minutes and held;
   the runs on the chosen text are read each time, all of them, whatever
   their age. Nothing is written but a visitor's count for the day. */

export const RECORD_NETWORK_RACES = 60;
export const HOLD_MS = 5 * 60_000;
const DAY_MS = 86_400_000;
const TEXTS_TRIED = 5;
const RUNS_TRIED = 40;
const QUOTE_BOARDS = { "quote-short": "short", "quote-medium": "medium" } as const;
type QuoteBoard = keyof typeof QUOTE_BOARDS;
type Quote = { id: string; text: string };
const quotesOf = (board: QuoteBoard) => (RANKED_QUOTES as unknown as Record<string, readonly Quote[]>)[QUOTE_BOARDS[board]]!;

const rule: GuestRule = {
  kind: "record_race", perNetwork: RECORD_NETWORK_RACES, perDay: Number.POSITIVE_INFINITY,
  refusal: `This network has had its ${RECORD_NETWORK_RACES} races against the record without an account for today. Sign in to race on.`,
};

/* A text a record may stand on, and where its runs are kept. */
type Text = { key: string; text: string; quote?: { id: string; board: QuoteBoard; n: number; of: number }; board: string; seed: number };

const byId = new Map<string, { board: QuoteBoard; n: number }>();
for (const b of Object.keys(QUOTE_BOARDS) as QuoteBoard[]) quotesOf(b).forEach((q, n) => byId.set(q.id, { board: b, n }));

function textOf(board: string, seed: number): Text | null {
  const at = board in QUOTE_BOARDS ? { board: board as QuoteBoard, n: seed % quotesOf(board as QuoteBoard).length } : byId.get(board);
  if (at) {
    const list = quotesOf(at.board), q = list[at.n]!;
    return { key: textKey(q.text), text: q.text, quote: { id: q.id, board: at.board, n: at.n, of: list.length }, board, seed };
  }
  if (board !== "daily" && board !== "words-50") return null;
  const text = rankedText(board, seed);
  return { key: textKey(text), text, board, seed };
}

let held: { at: number; day: string; texts: Text[] } | null = null;
/* For the tests, which change the rows under it. */
export const dropHeld = () => { held = null; };
async function texts(env: Env, now: number): Promise<Text[]> {
  const day = new Date(now).toISOString().slice(0, 10);
  if (held && held.day === day && now - held.at < HOLD_MS && now >= held.at) return held.texts;
  const { results } = await env.DB.prepare(
    `SELECT e.board, e.seed FROM lb_entries e
      WHERE e.proof_key IS NOT NULL AND e.at >= ?1
        AND (e.board IN ('quote-short', 'quote-medium', 'words-50') OR (e.board = 'daily' AND e.period = ?2) OR (e.board LIKE 'q-%' AND instr(e.board, '~') = 0))
      ORDER BY e.at DESC LIMIT 400`,
  ).bind(new Date(now - 365 * DAY_MS).toISOString(), day).all<{ board: string; seed: number }>();
  const seen = new Map<string, Text>();
  for (const r of results ?? []) {
    const t = textOf(r.board, r.seed);
    if (t && !seen.has(t.key)) seen.set(t.key, t);
  }
  held = { at: now, day, texts: [...seen.values()] };
  return held.texts;
}

/* The texts in the order they are tried: the quotes before the words, one
   not just raced before one that was, and otherwise by chance. */
export function inOrder<T extends { key: string; quote?: unknown }>(list: readonly T[], not: readonly string[], rand: () => number = Math.random): T[] {
  const skip = new Set(not);
  return list.map((t) => ({ t, r: rand() }))
    .sort((a, b) => Number(skip.has(a.t.key)) - Number(skip.has(b.t.key)) || Number(!!b.t.quote) - Number(!!a.t.quote) || a.r - b.r)
    .map((x) => x.t);
}

/* The fastest run on a text that this person may race. */
async function recordOf(env: Env, t: Text, viewerId: string, day: string) {
  const where = t.quote ? `(e.board = ?2 OR (e.board = ?3 AND e.seed % ?4 = ?5))` : `(e.board = ?2 AND e.seed = ?3 AND (e.board != 'daily' OR (e.period = ?4 AND ${notOptedOut("e.user_id", "daily_duel")})))`;
  const { results } = await env.DB.prepare(
    `SELECT e.user_id, u.handle, e.board, e.seed, e.wpm, e.acc, e.ms, e.proof_key
       FROM lb_entries e JOIN users u ON u.id = e.user_id
      WHERE e.proof_key IS NOT NULL AND ${where}
        AND ${notOptedOut("e.user_id", "boards")}${viewerId ? "" : ` AND ${notOptedOut("e.user_id", "visitor_races")}`}
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = e.user_id) OR (b.user_id = e.user_id AND b.blocked_id = ?1))
      GROUP BY e.proof_key ORDER BY e.wpm DESC, e.at ASC LIMIT ${RUNS_TRIED}`,
  ).bind(viewerId, ...(t.quote ? [t.quote.id, t.quote.board, t.quote.of, t.quote.n] : [t.board, t.seed, day])).all<Cand>();
  /* A log that is gone leaves its run out, and the next is the record. */
  for (const c of results ?? []) {
    const [rec] = await playable(env, viewerId, c.board, [c], !viewerId);
    if (rec) return { handle: rec.handle, wpm: rec.wpm, ms: rec.ms, log: rec.log, mine: c.user_id === viewerId };
  }
  return null;
}

/* POST /live/record */
export async function record(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const who = await authenticate(request, env, ctx);
  if (who) await limitUser(env, who.user.id); else await limitClient(env, request);
  const body = await readJsonObject(request, 1024, "That is too much to send.");
  if (Object.keys(body).some((k) => k !== "not")) throw new HttpError(400, "bad_request", "That is not a race.");
  const not = Array.isArray(body.not) ? body.not.filter((k): k is string => typeof k === "string" && /^t[0-9a-f]{8}$/.test(k)).slice(0, 20) : [];
  if (!who) await spendGuest(env, request, rule);
  await ensureDefaults(env);
  const now = Date.now(), day = new Date(now).toISOString().slice(0, 10);
  const viewerId = who ? who.user.id : "";
  for (const t of inOrder(await texts(env, now), not).slice(0, TEXTS_TRIED)) {
    const rec = await recordOf(env, t, viewerId, day);
    if (rec) return json({ key: t.key, text: t.text, rec }, request, env, { headers: NO_STORE });
  }
  return json({ key: null, text: null, rec: null }, request, env, { headers: NO_STORE });
}
