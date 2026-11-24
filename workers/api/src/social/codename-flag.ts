import { assertTrustedOrigin, HttpError, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { HANDLE_RE, limitUser, readJsonObject } from "./common.js";
import { COUNTRIES } from "../../../../src/assets/js/engine/countries.js";
import { FLAG_PREFIX } from "../../../../lib/og/flags.js";
import type { Env } from "../env.js";

/* A country flag beside a codename (release flags; plans/guerrilla-
   theme.md, "Country flags"; migration 0066).

   The Supply Depot sells the flag of every country and territory in ISO
   3166-1. A person who wears one may show a small flag beside their
   codename: the browser sends the flag worn (PUT /me/flag) while its
   switch, Show my flag beside my codename, is on, and "" when it is off
   or nothing is worn. The switch starts on (the owner's rule: every
   feature starts on, and each can be turned off).

   Wherever this service names a person, the flag goes beside the
   codename as the rank does (social/ranks.ts, withRanks): `flagCc`
   beside a `handle`, `fromFlagCc` beside a `from`, `withFlagCc` beside a
   `with`, each the ISO code ("fr"). Only the code travels. A flag says
   nothing about where a person lives: anyone may fly any flag.

   Owned. Once the Trading Post keeps an account's gear (trade_purses),
   a flag shows only while that account holds it, so a flag traded away
   leaves the codename with it. Before then the browser's own count is
   the only record, as it is for wearing any gear, and the flag is
   believed: every country flag is Standard and sold to everyone the year
   round, so nothing scarce can be claimed.

   It never fails an answer: if the lookup fails (the column missing
   before its migration, say), the answer goes out without flags. */

const CODES = new Set(COUNTRIES.map((c) => c[0] as string));
export const isCountry = (cc: unknown): cc is string => typeof cc === "string" && CODES.has(cc);

const notReady = (e: unknown) => /no such (column|table)/i.test(String((e as Error)?.message ?? e));

/* PUT /me/flag { flag } -> { flag }: the code of the country flag to show
   beside the codename, or none for "" or null. */
export async function putFlag(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 128, "That is not a country flag.");
  const raw = body.flag;
  if (raw !== null && raw !== "" && !isCountry(raw)) throw new HttpError(400, "bad_flag", "That is not a country flag.");
  const flag = raw ? raw : "";
  try {
    if (flag) {
      const r = await env.DB.prepare(
        `SELECT EXISTS (SELECT 1 FROM trade_purses WHERE user_id = ?1) AS purse,
                EXISTS (SELECT 1 FROM trade_holdings WHERE user_id = ?1 AND item = ?2) AS held`,
      ).bind(user.id, FLAG_PREFIX + flag).first<{ purse: number; held: number }>();
      if (r && r.purse && !r.held) throw new HttpError(409, "not_owned", "That flag is not yours yet. Buy it in the Supply Depot first.");
    }
    await env.DB.prepare(`UPDATE users SET flag = ? WHERE id = ?`).bind(flag, user.id).run();
  } catch (e) {
    if (e instanceof HttpError) throw e;
    if (notReady(e)) throw new HttpError(503, "not_ready", "Flags beside codenames are not ready yet. Try again later.");
    throw e;
  }
  return json({ flag: flag || null }, request, env);
}

const CHUNK = 90; // D1 binds at most 100 values a statement

/* Handles -> the country code shown beside each, for those with one. */
export async function flagsByHandle(env: Env, handles: Iterable<string>): Promise<Map<string, string>> {
  const list = [...new Set(handles)].filter((h) => HANDLE_RE.test(h)).slice(0, 600);
  const out = new Map<string, string>();
  if (!list.length) return out;
  const stmts = [];
  for (let i = 0; i < list.length; i += CHUNK) {
    const part = list.slice(i, i + CHUNK);
    stmts.push(env.DB.prepare(
      `SELECT u.handle AS handle, u.flag AS flag,
              EXISTS (SELECT 1 FROM trade_purses p WHERE p.user_id = u.id) AS purse,
              EXISTS (SELECT 1 FROM trade_holdings h WHERE h.user_id = u.id AND h.item = '${FLAG_PREFIX}' || u.flag) AS held
         FROM users u
        WHERE u.flag IS NOT NULL AND u.flag <> '' AND u.handle IN (${part.map(() => "?").join(", ")})`,
    ).bind(...part));
  }
  const res = await env.DB.batch<{ handle: string; flag: string; purse: number; held: number }>(stmts);
  for (const r of res) {
    for (const row of r.results ?? []) {
      if (isCountry(row.flag) && (!row.purse || row.held)) out.set(row.handle, row.flag);
    }
  }
  return out;
}
