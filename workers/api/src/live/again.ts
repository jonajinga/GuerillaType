import { noteRaceCode } from "./codes.js";
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitUser, readJsonObject } from "../social/common.js";
import { ensureDefaults, optedOut } from "../social/defaults.js";
import { areFriends, blockedEitherWay, prefsOf, putLiveAsk } from "../social/inbox.js";
import { ensureOpenDuels } from "../social/open-duels.js";
import { isDuelBoard } from "../social/duels.js";
import { raceKindOf } from "../../../../src/assets/js/engine/rating.js";
import { normalizeInvite, randomInvite } from "../../../../src/assets/js/social/invites.js";
import { KEEP_DAYS, liveCaps, seatsFor, spendDaily } from "./limits.js";
import type { Env } from "../env.js";

/* Race again with these people (release 547; plans/races-more.md, change
   11, its second half).

     POST /live/again/<code> { round? } -> { code, asked }
       After a race's room has closed, one press makes a new room and asks
       every other signed-in racer of that round at once, with the
       live_duel notice a friend's ask uses ("CedarHeron219 asks you to
       race now."), delivered live where they listen. Only a person who
       raced that round may press it, within 30 days of the race.
       Asked: each racer between whom and you no block stands, who has
       Duels on, and who is your friend or has Let anyone challenge me on;
       a recording and a signed-out racer are never asked. Two people make
       a duel, more a group race of as many seats, at most eight. The text
       is new, of the same test when a duel may be typed on it, otherwise
       25 words. It has no daily limit, and spends no daily send: the
       people asked raced you lately. */

const DAY_MS = 86_400_000;

type RoundRow = { id: string; round: number; board: string; ended_at: string };

export async function raceAgain(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = normalizeInvite(String(rawCode || ""));
  const gone = new HttpError(404, "no_replay", "There is no record of this race.");
  if (!code) throw gone;
  const body = await readJsonObject(request, 256, "That is too much to send.");
  if (Object.keys(body).some((k) => k !== "round")) throw new HttpError(400, "bad_request", "That is not a race.");
  const want = body.round === undefined ? null : Number(body.round);
  if (want !== null && !(Number.isInteger(want) && want >= 0 && want < 10_000)) throw new HttpError(400, "bad_request", "That is not a race.");
  await Promise.all([ensureDefaults(env), ensureOpenDuels(env)]);

  const rounds = (await env.DB.prepare(
    `SELECT l.id, l.round, l.board, l.ended_at FROM live_races l
      WHERE l.code = ? AND l.ended_at IS NOT NULL AND l.started_at >= ?
        AND EXISTS (SELECT 1 FROM live_race_runs r WHERE r.race_id = l.id AND r.user_id = ?)
      ORDER BY l.round`,
  ).bind(code, new Date(Date.now() - KEEP_DAYS * DAY_MS).toISOString(), user.id).all<RoundRow>()).results ?? [];
  const pick = want === null ? rounds[rounds.length - 1] : rounds.find((r) => r.round === want);
  if (!pick) throw gone;

  const others = (await env.DB.prepare(
    `SELECT DISTINCT user_id FROM live_race_runs WHERE race_id = ? AND user_id IS NOT NULL AND user_id != ? AND removed_at IS NULL`,
  ).bind(pick.id, user.id).all<{ user_id: string }>()).results ?? [];
  const ask: string[] = [];
  for (const o of others) {
    if (ask.length >= seatsFor("group").max - 1) break;
    if (await blockedEitherWay(env, user.id, o.user_id)) continue;
    if (!(await prefsOf(env, o.user_id)).duels) continue;
    if (!(await areFriends(env, user.id, o.user_id)) && (await optedOut(env, o.user_id, "challenge_any"))) continue;
    ask.push(o.user_id);
  }
  if (!ask.length) throw new HttpError(409, "nobody", "Nobody from that race can be asked.");

  const kind: "duel" | "group" = ask.length === 1 ? "duel" : "group";
  const cap = Math.max(seatsFor(kind).min, ask.length + 1);
  /* A rated text stays rated, a quote's too, and a fresh seed draws another quote from its length (P5). */
  const board = isDuelBoard(pick.board) || raceKindOf(pick.board) !== null ? pick.board : "words-25";
  const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
  const watch = !(await optedOut(env, user.id, "live_watch"));
  const now = Date.now();
  let made = "";
  for (let i = 0; i < 5 && !made; i++) {
    const c = randomInvite();
    try {
      await env.DB.prepare(`INSERT INTO open_duels (code, maker_id, board, seed, created_at, ends_at) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(c, user.id, board, seed, new Date(now).toISOString(), new Date(now + DAY_MS).toISOString()).run();
      made = c;
    } catch (e) {
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
    }
  }
  if (!made) throw new HttpError(503, "busy", "A race could not be made just now. Try again.");
  const room = env.RACE_ROOM!.get(env.RACE_ROOM!.idFromName(made));
  const opened = await room.open({ code: made, kind, cap, board, maker: "u:" + user.id, watch });
  if (!opened.ok) throw new HttpError(503, "busy", "A race could not be made just now. Try again.");
  await noteRaceCode(env, made, user.id, new Date(now + DAY_MS).toISOString());
  for (const to of ask) await putLiveAsk(env, to, user.id, made);
  return json({ code: made, asked: ask.length }, request, env, { headers: NO_STORE });
}
