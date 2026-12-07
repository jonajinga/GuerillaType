import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { readJsonObject, userIdByHandle } from "./common.js";
import { requireOwner } from "../messages/routes.js";
import type { Env } from "../env.js";

/* Coins for testing (plans/test-coins.md; migration 0082): the owner's
   desk tool. It grants GuerillaCoin to an account of the owner's own, so
   the Supply Depot, the quarters, the keyboards and the Trading Post can
   be tried end to end with two accounts. It is never sold, offered or
   shown to anyone else, and GuerillaCoin is never money.

   - GET /desk/test-coins: the accounts that hold a grant, each with the
     total it holds.
   - POST /desk/test-coins { handle, coins }: grants coins (1,000,000 if
     none are named, at most 10,000,000 a time). A second grant adds to
     the first.
   - POST /desk/test-coins/remove { handle }: takes the grant away.
   Each answers the owner alone: 404 to anyone else, as the rest of the
   desk does.

   Where the coins land. The Trading Post's purse (trade_purses.coins) is
   the service's count once an account has opened it; before that, the
   browser shows its own ledger plus testCoinsOf, which /auth/me sends
   and the browser keeps in its session cache, never in the synced
   profile (engine/depot.js ledgerOf). test_grants.coins is the total
   granted and test_grants.applied is how much of it the purse holds, so
   a grant reaches the purse once, and taking it away takes back what was
   put in. The grant is never a credit, a trade arrival or part of the
   import, so the import allowance does not cut it and nothing counts it
   twice. No board, rank, honor, achievement, mission or public profile
   reads this table. */

export const GRANT_DEFAULT = 1_000_000;
export const GRANT_MAX = 10_000_000;

const isMissingTable = (e: unknown) => /no such table/i.test(String((e as Error)?.message ?? e));
const NOT_READY = () => new HttpError(503, "not_ready", "Coins for testing are not ready yet. Try again later.");

/* What an account holds, for its own /auth/me answer: 0 when none, or
   when the table is not made yet. */
export async function testCoinsOf(env: Env, userId: string): Promise<number> {
  try {
    const r = await env.DB.prepare(`SELECT coins FROM test_grants WHERE user_id = ?`).bind(userId).first<{ coins: number }>();
    return r && r.coins > 0 ? r.coins : 0;
  } catch (e) {
    if (isMissingTable(e)) return 0;
    throw e;
  }
}

/* What the grant still owes the purse moves into it, in one batch, so two
   requests at once move each coin once. An account with no purse yet
   keeps it waiting (the Trading Post's start takes it). A grant taken
   away takes back what was put in, never below zero, and its row goes
   once there is nothing left to say. */
export async function applyGrant(env: Env, userId: string, nowIso = new Date().toISOString()): Promise<void> {
  try {
    await env.DB.batch([
      env.DB.prepare(`UPDATE trade_purses SET coins = MAX(0, coins + (SELECT coins - applied FROM test_grants WHERE user_id = ?1)), updated_at = ?2
          WHERE user_id = ?1 AND EXISTS (SELECT 1 FROM test_grants WHERE user_id = ?1 AND coins <> applied)`).bind(userId, nowIso),
      env.DB.prepare(`UPDATE test_grants SET applied = coins
          WHERE user_id = ?1 AND coins <> applied AND EXISTS (SELECT 1 FROM trade_purses WHERE user_id = ?1)`).bind(userId),
      env.DB.prepare(`DELETE FROM test_grants WHERE user_id = ?1 AND coins = 0 AND applied = 0`).bind(userId),
    ]);
  } catch (e) {
    if (!isMissingTable(e)) throw e;
  }
}

async function account(env: Env, handle: unknown): Promise<string> {
  const id = typeof handle === "string" ? await userIdByHandle(env, handle.trim()) : null;
  if (!id) throw new HttpError(404, "no_such_handle", "No account has that handle. Check it and try again.");
  return id;
}

/* GET /desk/test-coins -> { grants: [{ handle, coins, grantedAt }] } */
export async function deskList(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  let grants: unknown[] = [];
  try {
    const { results } = await env.DB.prepare(`SELECT u.handle AS handle, g.coins AS coins, g.granted_at AS grantedAt
        FROM test_grants g JOIN users u ON u.id = g.user_id WHERE g.coins > 0 ORDER BY g.granted_at DESC LIMIT 200`).all();
    grants = results ?? [];
  } catch (e) {
    if (!isMissingTable(e)) throw e;
  }
  return json({ grants, default: GRANT_DEFAULT, max: GRANT_MAX }, request, env);
}

/* POST /desk/test-coins { handle, coins? } -> { grants } */
export async function deskGrant(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const owner = await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 1024, "That is too long.");
  const coins = body.coins === undefined ? GRANT_DEFAULT : body.coins;
  if (typeof coins !== "number" || !Number.isInteger(coins) || coins < 1 || coins > GRANT_MAX) {
    throw new HttpError(400, "bad_coins", `Give a whole number of coins from 1 to ${GRANT_MAX.toLocaleString("en-US")}.`);
  }
  const id = await account(env, body.handle);
  const now = new Date().toISOString();
  try {
    await env.DB.prepare(`INSERT INTO test_grants (user_id, coins, applied, granted_at, granted_by) VALUES (?1, ?2, 0, ?3, ?4)
        ON CONFLICT(user_id) DO UPDATE SET coins = coins + excluded.coins, granted_at = excluded.granted_at, granted_by = excluded.granted_by`)
      .bind(id, coins, now, owner).run();
  } catch (e) {
    if (isMissingTable(e)) throw NOT_READY();
    throw e;
  }
  await applyGrant(env, id, now);
  return deskList(request, env, ctx);
}

/* POST /desk/test-coins/remove { handle } -> { grants } */
export async function deskRemove(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 1024, "That is too long.");
  const id = await account(env, body.handle);
  try {
    await env.DB.prepare(`UPDATE test_grants SET coins = 0 WHERE user_id = ?`).bind(id).run();
  } catch (e) {
    if (isMissingTable(e)) throw NOT_READY();
    throw e;
  }
  await applyGrant(env, id);
  return deskList(request, env, ctx);
}
