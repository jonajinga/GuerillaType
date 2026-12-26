import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { b64url } from "../crypto.js";
import { generateGroupName, generateHandle } from "../auth/handle.js";
import { NO_STORE, limitClient, readJsonObject } from "../social/common.js";
import { MAX_LOG_CHARS } from "../social/replay.js";
import { today } from "../help/limits.js";
import { networkKey, readNote, signNote } from "../guests/rules.js";
import { checkPerson } from "../person-check.js";
import { guestMark, readGuest, signGuest, type GuestToken } from "../live/guest-token.js";
import { judgeOf } from "../judge.js";
import { fingerprint, seenBefore } from "../lb/fairness.js";
import { pointsOfFixed } from "../lb/rating.js";
import { DAY_MS, TEXTS, bestOf, drawTexts, findCompetition, placeIn, tenth, textsOf } from "./competitions.js";
import { rankedText } from "../../../../src/assets/js/engine/ranked.js";
import { verifyRun } from "../../../../src/assets/js/engine/verify.js";
import { decodeLog, fromBase64Url, linesUp } from "../../../../src/assets/js/share/codec.js";
import { normalizeInvite, randomInvite } from "../../../../src/assets/js/social/invites.js";
import type { Env } from "../env.js";

/* A competition for someone with no account (plans/competing.md, section
   4, release 6; migration 0133).

     POST /comp/guest-make { check? } -> { code, name, texts, endsAt, token, handle }
       A competition with no maker's account: five medium quotes and a
       day, as Make a competition gives a person signed in. Its row in
       play_codes keeps a scrambled mark of the visit's token, nothing
       else of the visitor. The visitor is in it, under a codename made
       for the visit.
     POST /comp/<code>/guest-ticket { token?, board, check? } -> { token, handle, note, texts, best, lines? }
       The start of a guest's run of one text. With no token of this
       competition's, a guest is made: a codename for the visit, a row in
       competition_guests, and a token the visitor's browser keeps. `note`
       is signed, names the text and when it was given, and lasts 15
       minutes.
     POST /comp/<code>/guest-run { token, note, log } -> { accepted, reason?, computed?, comp? }
       The run, replayed against the quote as a posted run is: the same
       replay, the same judge of timing, no run longer than its note has
       existed, and no copy of a log a board already holds. It is scored
       by the rating's own points and kept nowhere but on the guest's row.
       A guest is never rated and never on a board, so no run of a guest's
       waits for review: its row shows only to whoever has the link, and
       says Guest.

   Limits, by network and never by address kept, as a race's are:
   GUEST_MAKE_FREE competitions a day are made with nothing asked, then
   the contact form's check for each (`check` is its answer), and none
   past GUEST_MAKE_MOST; GUEST_JOINS_FREE guests a day join with nothing
   asked, so that a class behind one address is not turned away, then the
   check for each, and none past GUEST_JOINS_MOST.

   The token lasts as long as the competition and a day more, so a guest
   who comes back tomorrow is the same guest. The hourly sweep takes a
   guest's row, and a visitor's competition whole, 30 days after it ends
   (sweepCompetitions). */

export const GUEST_MAKE_FREE = 10;
export const GUEST_MAKE_MOST = 60;
export const GUEST_JOINS_FREE = 40;
export const GUEST_JOINS_MOST = 200;
export const NOTE_MS = 15 * 60_000;
export const KEPT_DAYS = 30;
const MAKE_KIND = "comp_make";
const JOIN_KIND = "comp_guest";

/* A new guest, counted by network for the day: free to GUEST_JOINS_FREE,
   so a class behind one address is not turned away; then the contact
   form's check for each; none past GUEST_JOINS_MOST. */
async function spendJoin(env: Env, request: Request, check: unknown): Promise<void> {
  const day = today();
  const who = await networkKey(JOIN_KIND, request.headers.get("CF-Connecting-IP"));
  const n = (await env.DB.prepare(`SELECT n FROM help_counts WHERE day = ? AND who = ? AND kind = ?`).bind(day, who, JOIN_KIND).first<{ n: number }>())?.n ?? 0;
  const over = () => new HttpError(429, "guest_limit", "No more guests can join from this network today. Sign in to type in this competition.");
  if (n >= GUEST_JOINS_MOST) throw over();
  if (n >= GUEST_JOINS_FREE) {
    if (!env.TURNSTILE_SECRET) throw over();
    if (typeof check !== "string" || !check) throw new HttpError(403, "challenge", "There is one quick check first.");
    await checkPerson(env, check, "The check that you are a person did not finish. Wait a moment, then try again.",
      "The check that you are a person could not be reached. Try again shortly.");
  }
  await env.DB.prepare(`INSERT INTO help_counts (day, who, kind, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, who, kind) DO UPDATE SET n = n + 1`).bind(day, who, JOIN_KIND).run();
}

type Note = { c: string; b: string; g: string; i: number; r?: 1 };
type GuestRow = { points: number; typed: number; best: string; handle: string };

const gone = () => new HttpError(404, "no_competition", "That competition is not there. It may have ended, or the link is not one the site made.");
const freshGuest = async (code: string, endsAt: string): Promise<{ g: GuestToken; mark: string }> => {
  const id = b64url(crypto.getRandomValues(new Uint8Array(9)));
  return { g: { r: code, id, h: generateHandle(), exp: Date.parse(endsAt) + DAY_MS }, mark: await guestMark(id) };
};

/* POST /comp/guest-make */
export async function guestMake(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const body = await readJsonObject(request, 8192, "That is too much to send.");
  const day = today();
  const who = await networkKey(MAKE_KIND, request.headers.get("CF-Connecting-IP"));
  const n = (await env.DB.prepare(`SELECT n FROM help_counts WHERE day = ? AND who = ? AND kind = ?`).bind(day, who, MAKE_KIND).first<{ n: number }>())?.n ?? 0;
  const over = () => new HttpError(429, "guest_limit", "No more competitions can be made from this network today without an account. Sign in to make one.");
  if (n >= GUEST_MAKE_MOST) throw over();
  if (n >= GUEST_MAKE_FREE) {
    if (!env.TURNSTILE_SECRET) throw over();
    if (typeof body.check !== "string" || !body.check) throw new HttpError(403, "challenge", "There is one quick check first.");
    await checkPerson(env, body.check, "The check that you are a person did not finish. Wait a moment, then press Make a competition again.",
      "The check that you are a person could not be reached. Try again shortly.");
  }
  const texts = drawTexts();
  if (texts.length < TEXTS) throw new HttpError(503, "busy", "A competition could not be made just now. Try again.");
  const now = Date.now(), at = new Date(now).toISOString(), ends = new Date(now + DAY_MS).toISOString();
  const name = generateGroupName();
  for (let i = 0; i < 5; i++) {
    const code = randomInvite();
    const { g, mark } = await freshGuest(code, ends);
    try {
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO play_codes (code, kind, maker_id, guest, created_at, ends_at) VALUES (?, 'competition', NULL, ?, ?, ?)`).bind(code, mark, at, ends),
        env.DB.prepare(`INSERT INTO competitions (code, maker_id, name, texts, created_at, ends_at) VALUES (?, NULL, ?, ?, ?, ?)`).bind(code, name, JSON.stringify(texts), at, ends),
        env.DB.prepare(`INSERT INTO competition_guests (code, mark, handle, joined_at) VALUES (?, ?, ?, ?)`).bind(code, mark, g.h, at),
        env.DB.prepare(`INSERT INTO help_counts (day, who, kind, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, who, kind) DO UPDATE SET n = n + 1`).bind(day, who, MAKE_KIND),
      ]);
      return json({ code, name, texts, endsAt: ends, token: await signGuest(env, g), handle: g.h }, request, env, { headers: NO_STORE });
    } catch (e) {
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
    }
  }
  throw new HttpError(503, "busy", "A competition could not be made just now. Try again.");
}

/* POST /comp/<code>/guest-ticket */
export async function guestTicket(request: Request, env: Env, raw: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const body = await readJsonObject(request, 8192, "That is too much to send.");
  const code = normalizeInvite(raw);
  const c = code ? await findCompetition(env, code) : null;
  if (!c) throw gone();
  const now = Date.now();
  if (Date.parse(c.ends_at) <= now) throw new HttpError(410, "competition_over", "That competition has ended.");
  const texts = textsOf(c);
  const board = typeof body.board === "string" ? body.board : "";
  if (!texts.includes(board)) throw new HttpError(400, "wrong_text", "That text is not in this competition.");
  /* The guest this token names, if its row is still there; else a new one. */
  let g = await readGuest(env, body.token, c.code);
  let mark = g ? await guestMark(g.id) : "";
  let row = g ? await env.DB.prepare(`SELECT points, typed, best, handle FROM competition_guests WHERE code = ? AND mark = ?`).bind(c.code, mark).first<GuestRow>() : null;
  if (!g || !row) {
    await spendJoin(env, request, body.check);
    ({ g, mark } = await freshGuest(c.code, c.ends_at));
    await env.DB.prepare(`INSERT INTO competition_guests (code, mark, handle, joined_at) VALUES (?, ?, ?, ?)`).bind(c.code, mark, g.h, new Date(now).toISOString()).run();
    row = { points: 0, typed: 0, best: "{}", handle: g.h };
  }
  const lines = judgeOf(env).linesUp(now);
  const note = await signNote(env, "comp", { c: c.code, b: board, g: mark, i: now, ...(lines ? { r: 1 } : {}) }, NOTE_MS, now);
  return json({
    token: await signGuest(env, g), handle: g.h, note, name: c.name, texts, best: bestOf(row),
    issuedAt: new Date(now).toISOString(), expiresAt: new Date(now + NOTE_MS).toISOString(), ...(lines ? { lines: true } : {}),
  }, request, env, { headers: NO_STORE });
}

/* POST /comp/<code>/guest-run */
export async function guestRun(request: Request, env: Env, raw: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 4096, "That run is too long to send.");
  const code = normalizeInvite(raw);
  const g = code ? await readGuest(env, body.token, code) : null;
  const note = await readNote<Note>(env, "comp", body.note);
  if (!code || !g || !note || note.c !== code || note.g !== (await guestMark(g.id))) {
    throw new HttpError(400, "bad_ticket", "This run's ticket was not accepted. Start the text again.");
  }
  const out = (o: Record<string, unknown>) => json(o, request, env, { headers: NO_STORE });
  const refuse = (reason: string, computed?: unknown) => out({ accepted: false, reason, ...(computed ? { computed } : {}) });
  let entries: [string, number][];
  try {
    if (typeof body.log !== "string" || body.log.length > MAX_LOG_CHARS) return refuse("bad_log");
    const decoded = decodeLog(fromBase64Url(body.log));
    if (decoded.quantum !== 1) return refuse("bad_log");
    entries = decoded.entries as [string, number][];
  } catch { return refuse("bad_log"); }
  const judge = judgeOf(env), now = Date.now(), board = note.b;
  if (note.r === 1 && judge.linesOnly(note.i) && !linesUp(entries)) return refuse("rule");
  const text = rankedText(board, 0);
  const v = verifyRun({ target: text, log: entries, board, lines: note.r === 1, lastWord: true, limits: judge.verify });
  const computed = { wpm: Math.round(v.wpm * 100) / 100, raw: Math.round(v.raw * 100) / 100, acc: Math.round(v.acc * 100) / 100, ms: Math.round(v.ms) };
  if (v.flags.length) return refuse(v.flags.some((f: string) => f.startsWith("bot_")) ? "bot" : v.flags[0]!, computed);
  if (now - note.i < v.ms) return refuse("too_quick", computed);
  if (await seenBefore(env, board, "all", await fingerprint(entries), judge.nearCorr)) return refuse("copied", computed);

  const mark = note.g;
  const row = await env.DB.prepare(
    `SELECT s.points, s.typed, s.best, s.handle, c.texts FROM competition_guests s JOIN competitions c ON c.code = s.code WHERE s.code = ? AND s.mark = ?`,
  ).bind(code, mark).first<GuestRow & { texts: string }>();
  if (!row) throw gone();
  const texts = textsOf(row);
  const points = await pointsOfFixed(env, board, text, computed.wpm, v.correctChars, now);
  const best = bestOf(row);
  let total = row.points;
  const improved = texts.includes(board) && points > 0 && !(Number(best[board]) >= points);
  if (improved) {
    best[board] = tenth(points);
    total = tenth(texts.reduce((sum, id) => sum + (Number(best[id]) || 0), 0));
    await env.DB.prepare(`UPDATE competition_guests SET points = ?, typed = ?, best = ?, reached_at = ? WHERE code = ? AND mark = ?`)
      .bind(total, texts.filter((id) => Number(best[id]) > 0).length, JSON.stringify(best), new Date(now).toISOString(), code, mark).run();
  }
  const p = await placeIn(env, code, total);
  return out({ accepted: true, computed, board, comp: { code, points: total, runPoints: tenth(points), improved, place: p.place, of: p.of, best } });
}

/* The hourly sweep: 30 days after a competition ends, its guests' rows
   go, and a competition a visitor made goes whole, code and all. */
export async function sweepCompetitions(env: Env, nowMs = Date.now()): Promise<{ guests: number; made: number }> {
  const before = new Date(nowMs - KEPT_DAYS * DAY_MS).toISOString();
  try {
    const g = await env.DB.prepare(`DELETE FROM competition_guests WHERE code IN (SELECT code FROM competitions WHERE ends_at < ?)`).bind(before).run();
    const m = await env.DB.prepare(`DELETE FROM play_codes WHERE kind = 'competition' AND maker_id IS NULL AND ends_at < ?`).bind(before).run();
    return { guests: g.meta?.changes ?? 0, made: m.meta?.changes ?? 0 };
  } catch { return { guests: 0, made: 0 }; }
}
