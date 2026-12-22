import type { Env } from "../env.js";
import { b64urlToBytes } from "../crypto.js";
import { ensurePushTable } from "./store.js";
import { encrypt, vapidHeader } from "./webpush.js";
import {
  OWNER_GROUP, cleanGroups, decide, decideNow, flush, groupOf, payloadFor, ttlFor, WINDOW_MS,
} from "../../../../src/assets/js/social/push-rules.js";

/* Sending (release 78; plans/boards.md, P.1 A to P.6 A).

   Every notice the inbox keeps passes through pushNotice: putNotice
   calls it (social/inbox.ts), and so do the two places that write
   notices in bulk, the board's news (board/votes.ts) and a bracket's
   or relay's notice come back for your turn (social/group-games.ts).
   So every kind of today, and any kind added later, can reach a device
   once social/push-rules.js puts it in a group.

   For each device of the account that turned notifications on: the
   group's switch on that device; then P.4 (push-rules.js, decide): at
   most one notification every 15 minutes, more gathered into the next,
   nothing in quiet hours and nothing later for them; then the payload
   (push-rules.js, payloadFor: who and what, never what was typed),
   encrypted for the device (webpush.ts) and handed to its push service.
   A push service that answers 404 or 410 has dropped the device, and so
   does this service.

   Never an error to the person who caused the notice: sending is best
   effort, and a failure is logged and forgotten. Without the three
   secrets nothing is sent and nothing is read. */

export function pushReady(env: Env): boolean {
  return !!(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY && env.VAPID_SUBJECT && /^https:\/\/[^\s]+$/.test(env.VAPID_SUBJECT));
}

/* The clock and the network, a seam for the tests (test/push.test.ts). */
export const pushNet = {
  now: (): number => Date.now(),
  fetch: (url: string, init: RequestInit): Promise<Response> => fetch(url, init),
};

/* `now`: a live chat's, sent at once, outside the fifteen minutes
   (push-rules.js, decideNow); quiet hours still hold. */
export type PushNotice = { id: string; user_id: string; from_id: string; kind: string; data: unknown; ref: string | null; turn?: boolean; now?: boolean };
export type DeviceRow = {
  endpoint: string; user_id: string; session_id: string; p256dh: string; auth: string; kinds: string;
  quiet_on: number; quiet_from: number; quiet_to: number; tz: string | null; tz_offset: number;
  last_at: number; held: number; created_at: string;
};

const quietOf = (d: DeviceRow) => ({ on: !!d.quiet_on, from: d.quiet_from, to: d.quiet_to });
function kindsOf(d: DeviceRow): Record<string, boolean> {
  try { return cleanGroups(JSON.parse(d.kinds)); } catch { return cleanGroups(null); }
}

/* The kinds whose notice names its sender whether or not you are
   friends, as the inbox does: the people in a group see each other, and
   a friend request (release 83) names who asks, and a trade's dispatch
   (the Trading Post) the other trader, whose codename its listing shows. */
const GROUP_KINDS = new Set(["group_race", "bracket", "relay", "friend_ask", "trade"]);

/* The sender's handle where the inbox would name them, else null. */
async function whoFor(env: Env, n: PushNotice): Promise<string | null> {
  /* A thing on a wishlist was listed, never by whom; and a gift may be a
     secret one, so no gift's notification names its giver. */
  if (n.from_id === n.user_id || n.kind === "wish" || n.kind === "gift") return null;
  const r = await env.DB.prepare(
    `SELECT u.handle,
            (SELECT COUNT(*) FROM follows f WHERE (f.user_id = ? AND f.follows_id = ?) OR (f.user_id = ? AND f.follows_id = ?)) AS ties
       FROM users u WHERE u.id = ?`,
  ).bind(n.user_id, n.from_id, n.from_id, n.user_id, n.from_id).first<{ handle: string; ties: number }>();
  if (!r) return null;
  return GROUP_KINDS.has(n.kind) || r.ties === 2 ? r.handle : null;
}

/* Hand one payload to one device's push service. */
export async function sendTo(env: Env, d: DeviceRow, payload: unknown, now: number): Promise<number> {
  const plain = new TextEncoder().encode(JSON.stringify(payload));
  const { body } = await encrypt(plain, b64urlToBytes(d.p256dh), b64urlToBytes(d.auth));
  const authorization = await vapidHeader(new URL(d.endpoint).origin, env.VAPID_SUBJECT!, env.VAPID_PUBLIC_KEY!, env.VAPID_PRIVATE_KEY!, now);
  const ttl = ttlFor({ now, quiet: quietOf(d), tz: d.tz, offset: d.tz_offset });
  const res = await pushNet.fetch(d.endpoint, {
    method: "POST",
    headers: {
      Authorization: authorization,
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: String(ttl),
      Urgency: "normal",
    },
    body,
    /* A slow push service must not hold up the request that made the
       notice for long. */
    signal: AbortSignal.timeout(5000),
  });
  if (res.status === 404 || res.status === 410) {
    await env.DB.prepare(`DELETE FROM push_devices WHERE endpoint = ?`).bind(d.endpoint).run();
  } else if (!res.ok) {
    console.error("[guerillatype-api] a push service refused a notification", res.status);
  }
  return res.status;
}

/* One step of P.4 for one device, written only if nothing else wrote
   the device's state meanwhile (two notices at once must not both find
   it untold), tried again from the new state if something did. */
async function step(env: Env, d: DeviceRow, rule: typeof decide): Promise<{ send: boolean; count: number }> {
  let cur = d;
  for (let i = 0; i < 3; i++) {
    const now = pushNet.now();
    const r = rule({ now, state: { last: cur.last_at, held: cur.held }, quiet: quietOf(cur), tz: cur.tz, offset: cur.tz_offset });
    if (r.state.last === cur.last_at && r.state.held === cur.held) return { send: r.send, count: r.count };
    const done = await env.DB.prepare(`UPDATE push_devices SET last_at = ?, held = ? WHERE endpoint = ? AND last_at = ? AND held = ?`)
      .bind(r.state.last, r.state.held, cur.endpoint, cur.last_at, cur.held).run();
    if (done.meta.changes) return { send: r.send, count: r.count };
    const again = await env.DB.prepare(`SELECT * FROM push_devices WHERE endpoint = ?`).bind(cur.endpoint).first<DeviceRow>();
    if (!again) return { send: false, count: 0 };
    cur = again;
  }
  return { send: false, count: 0 };
}

/* A notice was put in `n.user_id`'s inbox: tell their devices, by the
   rules above. Never throws. */
export async function pushNotice(env: Env, n: PushNotice): Promise<void> {
  if (!pushReady(env)) return;
  const group = groupOf(n.kind);
  if (!group) return;
  /* The owner's own group reaches the owner's account alone (P.6 A). */
  if (group === OWNER_GROUP.id && n.user_id !== env.OWNER_ACCOUNT) return;
  try {
    await ensurePushTable(env);
    const rows = (await env.DB.prepare(`SELECT * FROM push_devices WHERE user_id = ?`).bind(n.user_id).all<DeviceRow>()).results ?? [];
    const mine = rows.filter((d) => kindsOf(d)[group]);
    if (!mine.length) return;
    const who = await whoFor(env, n);
    for (const d of mine) {
      try {
        const s = await step(env, d, n.now ? decideNow : decide);
        if (s.send) await sendTo(env, d, payloadFor(n, { who, count: s.count }), pushNet.now());
      } catch (e) {
        console.error("[guerillatype-api] a notification was not sent", e);
      }
    }
  } catch (e) {
    console.error("[guerillatype-api] notifications failed for a notice", e);
  }
}

/* Notices already written in bulk: those of `kind` and `ref`, written
   at or after `since`, or for `userIds`. `turn` marks a bracket's or a
   relay's notice come back for your turn. Never throws. */
export async function pushStored(env: Env, q: { kind: string; ref: string; since?: string; userIds?: string[]; turn?: boolean }): Promise<void> {
  if (!pushReady(env) || !groupOf(q.kind)) return;
  try {
    let sql = `SELECT id, user_id, from_id, kind, data, ref FROM notices WHERE kind = ? AND ref = ?`;
    const binds: unknown[] = [q.kind, q.ref];
    if (q.since) { sql += ` AND at >= ?`; binds.push(q.since); }
    if (q.userIds) {
      if (!q.userIds.length) return;
      sql += ` AND user_id IN (${q.userIds.map(() => "?").join(",")})`;
      binds.push(...q.userIds);
    }
    const rows = (await env.DB.prepare(sql + ` LIMIT 500`).bind(...binds).all<{ id: string; user_id: string; from_id: string; kind: string; data: string; ref: string | null }>()).results ?? [];
    for (const r of rows) {
      let data: unknown = {};
      try { data = JSON.parse(r.data); } catch {}
      await pushNotice(env, { ...r, data, turn: !!q.turn });
    }
  } catch (e) {
    console.error("[guerillatype-api] notifications failed for notices written together", e);
  }
}

/* Several people's notices at once, already in their inboxes: the same
   rules as pushNotice, with one read of the devices and one batch of
   their states, however many people there are (a Worker may make only so
   many queries). `who` is the name each may see, or null. A device
   whose state something else has just changed is left to that. Never
   throws. */
const SENDS_AT_ONCE = 40;
export async function pushTogether(env: Env, notices: PushNotice[], who: string | null = null): Promise<void> {
  if (!pushReady(env) || !notices.length) return;
  try {
    await ensurePushTable(env);
    const rows = (await env.DB.prepare(`SELECT * FROM push_devices WHERE user_id IN (SELECT value FROM json_each(?))`).bind(JSON.stringify([...new Set(notices.map((n) => n.user_id))])).all<DeviceRow>()).results ?? [];
    const now = pushNet.now(), todo = notices.flatMap((n) => {
      const group = groupOf(n.kind);
      if (!group || (group === OWNER_GROUP.id && n.user_id !== env.OWNER_ACCOUNT)) return [];
      return rows.filter((d) => d.user_id === n.user_id && kindsOf(d)[group]).map((d) => ({ n, d, r: (n.now ? decideNow : decide)({ now, state: { last: d.last_at, held: d.held }, quiet: quietOf(d), tz: d.tz, offset: d.tz_offset }) }));
    });
    if (!todo.length) return;
    const done = await env.DB.batch(todo.map(({ d, r }) => env.DB.prepare(`UPDATE push_devices SET last_at = ?, held = ? WHERE endpoint = ? AND last_at = ? AND held = ?`).bind(r.state.last, r.state.held, d.endpoint, d.last_at, d.held)));
    const out = todo.filter((t, i) => t.r.send && done[i]!.meta.changes).slice(0, SENDS_AT_ONCE);
    await Promise.all(out.map(({ n, d, r }) => sendTo(env, d, payloadFor(n, { who, count: r.count }), now).catch((e) => console.error("[guerillatype-api] a notification was not sent", e))));
  } catch (e) {
    console.error("[guerillatype-api] notifications failed for notices written together", e);
  }
}

/* Opening the inbox (POST /inbox/seen): what was held is seen, so no
   gathered notification follows it. Never throws. */
export async function clearHeld(env: Env, userId: string): Promise<void> {
  try {
    await ensurePushTable(env);
    await env.DB.prepare(`UPDATE push_devices SET held = 0 WHERE user_id = ? AND held > 0`).bind(userId).run();
  } catch {}
}

/* The hourly sweep (src/sweep.ts): a device whose session has gone is
   deleted (a backstop for the foreign key), and notices held for 15
   minutes or more go as one notification, or are dropped in quiet
   hours (push-rules.js, flush). Without the secrets, nothing is held. */
export async function sweepPush(env: Env, limit: number): Promise<number> {
  await ensurePushTable(env);
  await env.DB.prepare(`DELETE FROM push_devices WHERE session_id NOT IN (SELECT id FROM sessions)`).run();
  if (!pushReady(env)) {
    await env.DB.prepare(`UPDATE push_devices SET held = 0 WHERE held > 0`).run();
    return 0;
  }
  const rows = (await env.DB.prepare(`SELECT * FROM push_devices WHERE held > 0 AND last_at <= ? LIMIT ?`)
    .bind(pushNet.now() - WINDOW_MS, limit).all<DeviceRow>()).results ?? [];
  let sent = 0;
  for (const d of rows) {
    try {
      const s = await step(env, d, flush);
      if (s.send) { await sendTo(env, d, payloadFor(null, { count: s.count }), pushNet.now()); sent++; }
    } catch (e) {
      console.error("[guerillatype-api] a gathered notification was not sent", e);
    }
  }
  return sent;
}
