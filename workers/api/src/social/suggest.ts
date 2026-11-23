import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso } from "../crypto.js";
import { limitUser, readJsonObject, userIdByHandle } from "./common.js";
import { areFriends, blockedEitherWay, prefsOf, putNotice, spendSend } from "./inbox.js";
import { ensureDefaults, switchOnSql } from "./defaults.js";
import { picturesFor } from "./pictures.js";
import { WORD_LISTS } from "./word-lists.js";
import { SUGGEST_CAP, cleanItem } from "../../../../src/assets/js/social/suggest-item.js";
import type { Env } from "../env.js";

/* Suggest to a friend (release 57; plans/social.md, section 6, and
   plans/boards.md, "Releases 57 and 58").

   A friend sends a friend one thing from the site: a book, a quote, a
   poem, a shelf, a theme or a test (social/suggest-item.js). It arrives
   as a notice of the kind 'suggest' that holds the item and nothing
   else, with Open on the Inbox page, and goes after 30 days like every
   notice (57.3, A).

   The rules:
   - Mutual friends only, and never across a block, either way. A
     handle that is not a friend's looks like an unknown one.
   - Only while the friend has "Suggestions from friends" turned on, on
     the Inbox page; it starts off. A friend is told the switch is off
     (409), as for duels and runs, since the two already follow each
     other; the sheet shows them greyed, "Not taking suggestions" (57.2,
     A).
   - At most SUGGEST_CAP (5) a UTC day from one account, in all (57.1,
     A), counted here; each is also one of the day's 20 sends
     (inbox.ts). Only a suggestion that was kept is counted.
   - The item is rebuilt by cleanItem, so a notice holds only the kind
     and an id of the site's shape, or a test's mode, length and one of
     the lists this service has (word-lists.ts). The site names the item
     by its own title and shows nothing it cannot find.
   - The same item suggested again to the same friend replaces the
     notice still in their inbox, so it shows once. */

const notFriend = () => new HttpError(404, "not_friend", "You can suggest something only to a friend.");
const isList = (lang: string) => Object.prototype.hasOwnProperty.call(WORD_LISTS, lang);
const today = () => nowIso().slice(0, 10);

async function usedToday(env: Env, userId: string): Promise<number> {
  const r = await env.DB.prepare(`SELECT n FROM suggest_budget WHERE user_id = ? AND day = ?`)
    .bind(userId, today()).first<{ n: number }>();
  return r?.n ?? 0;
}

/* GET /suggest -> { cap, left, friends: [{ handle, pic, open }] }

   The sheet's list: every mutual friend, oldest follow first, with
   whether they take suggestions now, and how many of today's are left. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureDefaults(env);
  const [rows, used] = await Promise.all([
    env.DB.prepare(
      `SELECT u.handle, ${switchOnSql("p", "suggestions", "inbox")} AS open
         FROM follows f
         JOIN follows b ON b.user_id = f.follows_id AND b.follows_id = f.user_id
         JOIN users u ON u.id = f.follows_id
         LEFT JOIN inbox_prefs p ON p.user_id = f.follows_id
        WHERE f.user_id = ?
          AND NOT EXISTS (SELECT 1 FROM blocks k WHERE (k.user_id = f.user_id AND k.blocked_id = f.follows_id)
                                                    OR (k.user_id = f.follows_id AND k.blocked_id = f.user_id))
        ORDER BY f.at`,
    ).bind(user.id).all<{ handle: string; open: number }>(),
    usedToday(env, user.id),
  ]);
  const found = rows.results ?? [];
  const pics = await picturesFor(env, user.id, found.map((r) => r.handle));
  return json({
    cap: SUGGEST_CAP,
    left: Math.max(0, SUGGEST_CAP - used),
    friends: found.map((r) => ({ handle: r.handle, pic: pics.get(r.handle) ?? null, open: !!r.open })),
  }, request, env);
}

/* POST /suggest { to, item } -> { ok, left } */
export async function send(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 512, "Too much to send.");
  const item = cleanItem(body.item, { isList });
  if (!item) throw new HttpError(400, "bad_item", "Only a book, a quote, a poem, a shelf, a theme or a test from the site can be suggested.");
  const target = typeof body.to === "string" ? await userIdByHandle(env, body.to) : null;
  if (target === user.id) throw new HttpError(400, "self", "That is your own codename.");
  if (!target || !(await areFriends(env, user.id, target)) || (await blockedEitherWay(env, user.id, target))) throw notFriend();
  if (!(await prefsOf(env, target)).suggestions) throw new HttpError(409, "off", "They are not taking suggestions.");

  /* Today's count first, then one of the day's 20 sends; when the 20 are
     spent, the suggestion is given back. */
  const day = today();
  const spent = await env.DB.prepare(
    `INSERT INTO suggest_budget (user_id, day, n) VALUES (?, ?, 1)
     ON CONFLICT (user_id, day) DO UPDATE SET n = n + 1 WHERE n < ?
     RETURNING n`,
  ).bind(user.id, day, SUGGEST_CAP).first<{ n: number }>();
  if (!spent) throw new HttpError(429, "suggest_limit", `You can send ${SUGGEST_CAP} suggestions a day. You can send more tomorrow.`);
  try {
    await spendSend(env, user.id);
  } catch (e) {
    await env.DB.prepare(`UPDATE suggest_budget SET n = n - 1 WHERE user_id = ? AND day = ? AND n > 0`).bind(user.id, day).run();
    throw e;
  }
  const data = JSON.stringify(item);
  await env.DB.prepare(`DELETE FROM notices WHERE user_id = ? AND from_id = ? AND kind = 'suggest' AND data = ?`)
    .bind(target, user.id, data).run();
  await putNotice(env, target, user.id, "suggest", item);
  return json({ ok: true, left: Math.max(0, SUGGEST_CAP - spent.n) }, request, env);
}
