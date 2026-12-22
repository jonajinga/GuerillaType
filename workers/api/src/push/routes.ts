import { HttpError, assertTrustedOrigin, json, readBodyCapped } from "../http.js";
import { readSessionToken, requireUser } from "../auth/session.js";
import { b64urlToBytes, nowIso, sha256Hex } from "../crypto.js";
import { ensurePushTable } from "./store.js";
import { pushReady, type DeviceRow } from "./send.js";
import { isPublicKey } from "./webpush.js";
import {
  QUIET_DEFAULT, cleanGroups, cleanOffset, cleanQuiet, cleanZone, defaultGroups,
} from "../../../../src/assets/js/social/push-rules.js";
import type { Env } from "../env.js";

/* This device's notifications (release 78; plans/boards.md, P.1 to P.6).

   GET    /push/subscription -> { key, owner, device, defaults }
   PUT    /push/subscription { endpoint, keys: { p256dh, auth }, groups,
                               quiet: { on, from, to }, tz, offset } -> { device }
   DELETE /push/subscription -> { ok }

   "This device" is the session the request is signed in with: a device
   is kept for the session that turned it on (push/store.ts), so GET and
   DELETE need nothing else to find it, and signing out of the device
   deletes it. `key` is the public half of the key pair the service
   signs with, which the browser needs to subscribe. `owner` says the
   account is the site owner's, whose Settings has the desk's switch
   (P.6). `device` is null until this device turns notifications on.

   Without the three VAPID secrets, GET and PUT answer 503
   push_not_ready, and the site offers nothing; DELETE always works. */

/* The push services of the browsers that have one (Chrome, Firefox,
   Safari, Edge), so this service never posts to any other address a
   browser could be made to send. */
const PUSH_HOSTS = ["fcm.googleapis.com", "android.googleapis.com", "push.services.mozilla.com", "push.apple.com", "notify.windows.com"];
export function pushHostAllowed(host: string): boolean {
  const h = host.toLowerCase();
  return PUSH_HOSTS.some((s) => h === s || h.endsWith("." + s));
}

/* An account may keep notifications on this many devices; the oldest
   goes first. */
export const MAX_DEVICES = 10;

const notReady = () => new HttpError(503, "push_not_ready", "Notifications are not ready yet. Try again later.");

async function limit(env: Env, userId: string): Promise<void> {
  if (!env.SOCIAL_LIMIT) return;
  const { success } = await env.SOCIAL_LIMIT.limit({ key: "u:" + userId });
  if (!success) throw new HttpError(429, "rate_limited", "Too many requests. Try again shortly.");
}

async function sessionId(request: Request, env: Env): Promise<string> {
  const token = readSessionToken(request, env);
  if (!token) throw new HttpError(401, "unauthenticated", "Sign in to continue.");
  return sha256Hex(token);
}

function deviceView(d: DeviceRow) {
  let groups: Record<string, boolean>;
  try { groups = cleanGroups(JSON.parse(d.kinds)); } catch { groups = cleanGroups(null); }
  return { endpoint: d.endpoint, groups, quiet: { on: !!d.quiet_on, from: d.quiet_from, to: d.quiet_to }, tz: d.tz };
}

const bytesOf = (s: unknown): Uint8Array | null => {
  if (typeof s !== "string" || !/^[A-Za-z0-9_-]{1,200}={0,2}$/.test(s)) return null;
  try { return b64urlToBytes(s.replace(/=+$/, "")); } catch { return null; }
};

export async function get(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limit(env, user.id);
  if (!pushReady(env)) throw notReady();
  await ensurePushTable(env);
  const sid = await sessionId(request, env);
  const d = await env.DB.prepare(`SELECT * FROM push_devices WHERE session_id = ?`).bind(sid).first<DeviceRow>();
  return json({
    key: env.VAPID_PUBLIC_KEY,
    owner: !!env.OWNER_ACCOUNT && env.OWNER_ACCOUNT === user.id,
    device: d ? deviceView(d) : null,
    defaults: { groups: defaultGroups(), quiet: { ...QUIET_DEFAULT } },
  }, request, env);
}

export async function put(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limit(env, user.id);
  if (!pushReady(env)) throw notReady();
  let body: Record<string, any>;
  try {
    body = JSON.parse(new TextDecoder().decode(await readBodyCapped(request, 4096, "Too much to save.")));
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, "bad_json", "The request body is not valid JSON.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "bad_json", "The request body must be a JSON object.");

  let url: URL | null = null;
  try { url = typeof body.endpoint === "string" && body.endpoint.length <= 1024 ? new URL(body.endpoint) : null; } catch {}
  if (!url || url.protocol !== "https:" || url.username || url.password || !pushHostAllowed(url.hostname)) {
    throw new HttpError(400, "bad_endpoint", "This browser's push service is not one this site can reach.");
  }
  const keys = body.keys && typeof body.keys === "object" ? body.keys : {};
  const p256dh = bytesOf(keys.p256dh), auth = bytesOf(keys.auth);
  if (!p256dh || !isPublicKey(p256dh) || !auth || auth.length !== 16) {
    throw new HttpError(400, "bad_keys", "This browser sent keys that do not work for notifications.");
  }
  const groups = cleanGroups(body.groups);
  const quiet = cleanQuiet(body.quiet);
  const tz = cleanZone(body.tz);
  const offset = cleanOffset(body.offset);
  const sid = await sessionId(request, env);
  const endpoint = url.href;

  await ensurePushTable(env);
  await env.DB.batch([
    /* A session keeps one device: a new address replaces its old one. */
    env.DB.prepare(`DELETE FROM push_devices WHERE session_id = ? AND endpoint != ?`).bind(sid, endpoint),
    env.DB.prepare(
      `INSERT INTO push_devices (endpoint, user_id, session_id, p256dh, auth, kinds, quiet_on, quiet_from, quiet_to, tz, tz_offset, last_at, held, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)
       ON CONFLICT (endpoint) DO UPDATE SET user_id = excluded.user_id, session_id = excluded.session_id,
         p256dh = excluded.p256dh, auth = excluded.auth, kinds = excluded.kinds, quiet_on = excluded.quiet_on,
         quiet_from = excluded.quiet_from, quiet_to = excluded.quiet_to, tz = excluded.tz, tz_offset = excluded.tz_offset,
         held = CASE WHEN push_devices.user_id = excluded.user_id THEN push_devices.held ELSE 0 END`,
    ).bind(endpoint, user.id, sid, String(keys.p256dh).replace(/=+$/, ""), String(keys.auth).replace(/=+$/, ""), JSON.stringify(groups),
      +quiet.on, quiet.from, quiet.to, tz, offset, nowIso()),
    env.DB.prepare(
      `DELETE FROM push_devices WHERE user_id = ? AND endpoint NOT IN
         (SELECT endpoint FROM push_devices WHERE user_id = ? ORDER BY created_at DESC, endpoint LIMIT ?)`,
    ).bind(user.id, user.id, MAX_DEVICES),
  ]);
  const d = await env.DB.prepare(`SELECT * FROM push_devices WHERE endpoint = ?`).bind(endpoint).first<DeviceRow>();
  return json({ device: d ? deviceView(d) : null }, request, env);
}

export async function remove(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limit(env, user.id);
  await ensurePushTable(env);
  const sid = await sessionId(request, env);
  await env.DB.prepare(`DELETE FROM push_devices WHERE session_id = ? AND user_id = ?`).bind(sid, user.id).run();
  return json({ ok: true }, request, env);
}
