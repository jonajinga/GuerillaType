import { FEATS, itemById } from "../../../../src/assets/js/engine/depot.js";
import type { Env } from "../env.js";

/* What an account may show as its own: a keyboard, a part of a build, a
   country flag (release 612a).

   The service knows what an account holds from the day its browser hands
   its items over (social/trading-post.ts, start; trade_purses marks it),
   and from then on an item shows only while it is held, so one sold or
   traded away leaves with it.

   Two kinds of item the service keeps no record of, so they show as the
   page has them:
   - items earned by a feat and never sold (engine/depot.js, FEATS): gold
     keycaps, the 100-day keyboard and the afterglow light. They are
     counted from the profile, which the service does not read, and the
     hand-over leaves them out.
   - every item of an account that has not handed its items over, which a
     browser does soon after its first clean sync, or when the person
     opens Trades.

   THE SECOND STEP. With RECORD_NEEDED true, an account with no record
   shows only what is free. It stays false until browsers have handed
   their items over by themselves for four weeks
   (src/assets/js/social/hand-over-switch.js, HANDS_OVER_SINCE): before then it would take a keyboard or a flag
   from people who bought it and never opened Trades. */
export const RECORD_NEEDED: boolean = false;

/* SQL for "this account may show this item". `user` and `item` are SQL
   expressions, never a value from a request. */
export const mayShowSql = (user: string, item: string, needed: boolean = RECORD_NEEDED): string => {
  const held = `EXISTS (SELECT 1 FROM trade_holdings h WHERE h.user_id = ${user} AND h.item = ${item})`;
  return needed ? held : `(NOT EXISTS (SELECT 1 FROM trade_purses p WHERE p.user_id = ${user}) OR ${held})`;
};

/* Of these ids, the ones the account may show. An id that is not an item
   of the Supply Depot, or that has no price because everyone has it, is
   the site's own and always passes. */
export async function shownOf(env: Env, userId: string, ids: string[], needed: boolean = RECORD_NEEDED): Promise<Set<string>> {
  const asked = [...new Set(ids)];
  const free = (id: string) => !itemById(id) || Object.prototype.hasOwnProperty.call(FEATS, id);
  const sold = asked.filter((id) => !free(id)).slice(0, 60);
  const out = new Set(asked.filter(free));
  if (!sold.length) return out;
  const [purse, held] = await env.DB.batch<any>([
    env.DB.prepare(`SELECT 1 AS x FROM trade_purses WHERE user_id = ?`).bind(userId),
    env.DB.prepare(`SELECT item FROM trade_holdings WHERE user_id = ? AND item IN (${sold.map(() => "?").join(", ")})`).bind(userId, ...sold),
  ]);
  if (!purse?.results?.length && !needed) { for (const id of sold) out.add(id); return out; }
  for (const r of held?.results ?? []) out.add(r.item as string);
  return out;
}
