/* A standing duel on a personal best (release 477; plans/duels-and-live-races.md,
   D10; migration 0093).

   One duel for each person and test length (10, 25, 50 or 100 words)
   that does not close: "Beat BrassKestrel482's best: 112 wpm on 25 words."
   Its recording is the run that set the personal best. It is an
   open_duels row with `standing = 1` and an ends_at that never comes, so
   its link, taking it, its place list and sharing all work through the
   code open duels have. It is not an open duel in four ways: it does not
   count toward MAX_OPEN, it is never in the public list, the sweep never
   closes or deletes it (it goes with its maker's account, or when its
   maker turns Standing duels off), and no notice is sent for it but the
   first taker's, which says nothing about a closing day.

     POST /duels/standing { list, words, log }   the run just typed, a personal best
     GET  /duels/standing/switch                  { on }: Standing duels
     PUT  /duels/standing/switch { on }           { on }

   The browser sends a run when it sets a personal best on a plain words
   test, and the service decides. Its answer is { code, board, wpm,
   replaced, kept }, or { off: true } when the person turned Standing
   duels off, and then nothing is stored. The run is checked as D5 checks
   it (open-duels.ts make): the list, the text built from the numbers, the
   keystroke log replayed. The service's own stored speed is the only judge
   of a best: a run replaces the duel's only when its replayed speed is
   higher than the one kept, and the browser's claim is never read. A
   replaced duel keeps its code and loses its takers' runs, since they
   typed another text. Turning the switch off deletes the person's standing
   duels, with their takers' runs and logs, and starts no new one. */
import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso } from "../crypto.js";
import { NO_STORE, limitUser, readJsonObject } from "./common.js";
import { ensureDefaults, optedOut, setOptOut } from "./defaults.js";
import { checkedRun } from "./replay.js";
import { badWords, ensureOpenDuels, readRawBody, typedText } from "./open-duels.js";
import { boardOfNumbers } from "../../../../src/assets/js/engine/word-numbers.js";
import { randomInvite } from "../../../../src/assets/js/social/invites.js";
import type { Env } from "../env.js";

/* A standing duel's ends_at: a day that never comes. */
export const STANDING_ENDS = "9999-12-31T00:00:00.000Z";

type Had = { code: string; maker_wpm: number | null };

/* POST /duels/standing */
export async function make(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await Promise.all([ensureOpenDuels(env), ensureDefaults(env)]);
  const raw = await readRawBody(request);
  if (raw.words === undefined) throw badWords();
  const text = typedText(raw);
  const board = boardOfNumbers(raw.words)!;
  const out = (b: Record<string, unknown>) => json(b, request, env, { headers: NO_STORE });
  /* Standing duels turned off: nothing is stored, and nothing is replayed. */
  if (await optedOut(env, user.id, "standing_duel")) return out({ off: true });
  const run = checkedRun(board, 0, raw.log, badWords, text, env);
  const find = () => env.DB.prepare(`SELECT code, maker_wpm FROM open_duels WHERE maker_id = ? AND board = ? AND standing = 1`).bind(user.id, board).first<Had>();
  for (let i = 0; i < 5; i++) {
    const had = await find();
    if (had) {
      /* Only a faster replayed run replaces it; a tie keeps the old one. */
      if (!(run.wpm > (had.maker_wpm ?? 0))) return out({ code: had.code, board, wpm: had.maker_wpm, replaced: false, kept: true });
      const at = nowIso();
      /* One batch: the run is put in place, and only if it was, the takers'
         runs and their logs go and the first-taker notice is allowed again. */
      const mine = `EXISTS (SELECT 1 FROM open_duels WHERE code = ?1 AND maker_at = ?2 AND maker_wpm = ?3 AND standing = 1)`;
      const r = await env.DB.batch([
        env.DB.prepare(
          `UPDATE open_duels SET words = ?4, maker_wpm = ?3, maker_acc = ?5, maker_ms = ?6, maker_at = ?2, told_takers = 0, told_at = NULL
            WHERE code = ?1 AND standing = 1 AND (maker_wpm IS NULL OR maker_wpm < ?3)`,
        ).bind(had.code, at, run.wpm, text, run.acc, run.ms),
        env.DB.prepare(`DELETE FROM open_duel_runs WHERE code = ?1 AND ${mine}`).bind(had.code, at, run.wpm),
        env.DB.prepare(`DELETE FROM open_duel_run_logs WHERE code = ?1 AND ${mine}`).bind(had.code, at, run.wpm),
        env.DB.prepare(`INSERT INTO open_duel_logs (code, log) SELECT ?1, ?4 WHERE ${mine} ON CONFLICT (code) DO UPDATE SET log = excluded.log`)
          .bind(had.code, at, run.wpm, raw.log),
      ]);
      if (!r[0]!.meta.changes) continue;
      return out({ code: had.code, board, wpm: run.wpm, replaced: true, kept: false });
    }
    const code = randomInvite();
    const at = nowIso();
    try {
      await env.DB.batch([
        env.DB.prepare(`INSERT INTO open_duels (code, maker_id, board, seed, maker_wpm, maker_acc, maker_ms, maker_at, created_at, ends_at, words, standing) VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, 1)`)
          .bind(code, user.id, board, run.wpm, run.acc, run.ms, at, at, STANDING_ENDS, text),
        env.DB.prepare(`INSERT INTO open_duel_logs (code, log) VALUES (?, ?)`).bind(code, raw.log),
      ]);
      return out({ code, board, wpm: run.wpm, replaced: false, kept: false });
    } catch (e) {
      /* A clashing code, or two sends at once: look again. */
      if (!/UNIQUE/i.test(String((e as Error)?.message || e))) throw e;
    }
  }
  throw new HttpError(503, "busy", "A duel could not be made just now. Try again.");
}

/* A person's standing duels, with their takers' runs and logs, deleted. */
export async function forgetStanding(env: Env, userId: string): Promise<void> {
  await ensureOpenDuels(env);
  await env.DB.prepare(`DELETE FROM open_duels WHERE maker_id = ? AND standing = 1`).bind(userId).run();
}

/* GET and PUT /duels/standing/switch: Standing duels, on from the start.
   Off, the person's standing duels are deleted at once and no more is made. */
export async function getSwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "standing_duel")) }, request, env, { headers: NO_STORE });
}
export async function setSwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_standing", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "standing_duel", !body.on).run();
  if (!body.on) await forgetStanding(env, user.id);
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}
