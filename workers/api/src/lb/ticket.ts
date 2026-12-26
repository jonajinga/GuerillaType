import { b64urlText, hmacSha256, randomToken, textFromB64url, timingSafeEqual } from "../crypto.js";
import { HttpError } from "../http.js";
import { secretOf } from "../auth/state.js";
import { MAX_TTL_MIN, boardSpec, dailySeed, periodFor, ticketTtlMs, weeklySeed, yearSeed } from "../../../../src/assets/js/engine/ranked.js";
import { hourSeed } from "./hour.js";
import { judgeOf } from "../judge.js";
import type { Env } from "../env.js";

/* Leaderboard tickets.

   A ranked run is started by the server: POST /lb/ticket hands out a
   seed, and the text is built from that seed (engine/ranked.js), so the
   text of a submitted run is one the server chose, not one the browser
   picked because it was easy. The ticket also proves when the run could
   first have started, which bounds how long it can have taken.

   Like the OAuth state (auth/state.ts) it carries itself and is signed
   with STATE_SECRET. The signature covers a fixed prefix as well as the
   payload, so a ticket can never pass as a state or a state as a ticket.
   Unlike the state it must be single use, so issuing one writes its nonce
   to lb_tickets and spending one deletes that row: a second submission
   of the same ticket finds nothing to delete. Unspent rows are swept
   hourly once they have expired (src/sweep.ts). */

/* A ticket lasts ten minutes, or longer for a board whose run takes
   longer (engine/ranked.js ttlMin: a 10-minute run gets 21). The sweep
   waits for the longest. */
export const TICKET_TTL_MS = MAX_TTL_MIN * 60 * 1000;
export { ticketTtlMs };
const DOMAIN = "lb-ticket.v1.";

export interface TicketPayload {
  v: 1;
  n: string;   // nonce, the lb_tickets primary key
  u: string;   // user id
  b: string;   // board
  s: number;   // text seed
  i: number;   // issued at, epoch ms
  r?: 1;       // the run lines up at each space (engine/word-line.js)
  c?: string;  // the competition the run is typed in (comp/competitions.ts)
}

async function sign(env: Env, body: string): Promise<string> {
  return hmacSha256(secretOf(env), DOMAIN + body);
}

function randomSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0]!;
}

/* Issue a ticket and record its nonce. `nowMs` is a parameter so tests
   can issue one that was taken some time ago. */
export async function issueTicket(env: Env, userId: string, board: string, nowMs: number = Date.now(), comp?: string) {
  const spec = boardSpec(board);
  if (!spec) throw new HttpError(400, "bad_board", "No such board.");
  const period = periodFor(board, nowMs)!;
  const payload: TicketPayload = {
    v: 1,
    n: randomToken(16),
    u: userId,
    b: board,
    /* The year's board types the year's passage: its seed is the year. */
    /* The weekly hour's seed (release 63) is the week's, kept secret. */
    s: spec.yearly ? yearSeed(period) : spec.daily ? dailySeed(period) : spec.weekly ? weeklySeed(period) : spec.hour ? await hourSeed(env, period) : randomSeed(),
    i: nowMs,
    ...(judgeOf(env).linesUp(nowMs) ? { r: 1 as const } : {}),
    ...(comp ? { c: comp } : {}),
  };
  const body = b64urlText(JSON.stringify(payload));
  const ticket = `${body}.${await sign(env, body)}`;
  await env.DB.prepare(`INSERT INTO lb_tickets (nonce, user_id, board, issued_at) VALUES (?, ?, ?, ?)`)
    .bind(payload.n, userId, board, new Date(nowMs).toISOString()).run();
  return {
    ticket,
    payload,
    response: {
      ticket,
      seed: payload.s,
      board,
      period,
      issuedAt: new Date(nowMs).toISOString(),
      expiresAt: new Date(nowMs + ticketTtlMs(board)).toISOString(),
      /* The rule the page is to type by. A page from before this reads
         nothing here, types one place at a time, and its log says so. */
      ...(payload.r ? { lines: true } : {}),
    },
  };
}

/* Check a ticket's signature and shape. Does NOT check expiry, owner or
   whether it was spent: the caller does, in that order. */
export async function readTicket(env: Env, ticket: string): Promise<TicketPayload> {
  const bad = () => new HttpError(400, "bad_ticket", "That leaderboard ticket is not valid.");
  if (typeof ticket !== "string" || ticket.length > 1024) throw bad();
  const dot = ticket.lastIndexOf(".");
  if (dot <= 0) throw bad();
  const body = ticket.slice(0, dot);
  const sig = ticket.slice(dot + 1);
  // Signature first: nothing in the payload is parsed until it passes.
  if (!timingSafeEqual(sig, await sign(env, body))) throw bad();
  let p: TicketPayload;
  try { p = JSON.parse(textFromB64url(body)) as TicketPayload; } catch { throw bad(); }
  if (!p || p.v !== 1 || typeof p.n !== "string" || typeof p.u !== "string" || typeof p.b !== "string"
    || !Number.isInteger(p.s) || typeof p.i !== "number" || !boardSpec(p.b)) throw bad();
  return p;
}
