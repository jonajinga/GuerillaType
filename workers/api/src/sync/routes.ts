import { HttpError, assertTrustedOrigin, corsHeaders, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso, sha256Hex } from "../crypto.js";
import type { Env } from "../env.js";

/* Sync.

   The server is a conflict-free blob store and nothing more. It does not
   understand the data, does not merge it, and holds no opinion about its
   schema beyond "these are bytes belonging to this device".

   Each device keeps the whole profile in its own browser and uploads ONE
   object: what that device knows. A device only ever writes its own
   object, so there is nothing for two devices to collide on -- no
   version guard, no compare-and-swap, no retry loop. A device that wants
   to catch up downloads the others' objects and folds them in itself
   (src/assets/js/sync/merge.js in the site).

   The alternative -- one shared object the server merges into -- needs a
   read-modify-write, which races when two devices push at once and loses
   an update. It would also put the merge rule in two places, here and in
   the client, to drift slowly out of agreement.

   The one thing the server does know is that a profile was DELETED. A
   deletion cannot be expressed as an object some device wrote, and
   without a record of it the next device to upload would simply bring
   the profile back. See `forget` and the tombstone check in `push`. */

const MAX_BLOB_BYTES = 8 * 1024 * 1024;

/* Profile ids are minted by the client. Current ones are UUIDs. Browsers
   that were using the site before accounts existed hold profiles with the
   older short form, "p_" and a few base36 characters, and those profiles
   are exactly the ones a returning visitor wants in their account. Both
   are accepted; nothing else is. */
const PROFILE_RE = /^(?:[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}|p_[a-z0-9]{4,32})$/i;
const DEVICE_RE = /^[a-zA-Z0-9_-]{8,64}$/;

function assertProfileId(profileId: string): void {
  if (!PROFILE_RE.test(profileId)) throw new HttpError(400, "bad_profile_id", "Malformed profile id.");
}

/* Anything that becomes an R2 key segment is validated first. This is
   path-traversal defense, not tidiness. */
function keyFor(userId: string, profileId: string, deviceId: string): string {
  assertProfileId(profileId);
  if (!DEVICE_RE.test(deviceId)) throw new HttpError(400, "bad_device_id", "Malformed device id.");
  return `u/${userId}/p/${profileId}/d/${deviceId}.json.gz`;
}

/* GET /sync -- the manifest. Lists every blob the account has so a client
   can fetch only what changed, and every profile that was deleted so a
   client that still holds one knows. */
export async function manifest(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  const [blobs, gone] = await env.DB.batch<any>([
    env.DB.prepare(
      `SELECT profile_id, device_id, name, updated_at, bytes, checksum
         FROM profile_blobs WHERE user_id = ? ORDER BY updated_at DESC`,
    ).bind(user.id),
    env.DB.prepare(
      `SELECT profile_id, deleted_at FROM profile_tombstones WHERE user_id = ? ORDER BY deleted_at DESC`,
    ).bind(user.id),
  ]);

  const profiles = new Map<string, any>();
  for (const r of blobs?.results ?? []) {
    if (!profiles.has(r.profile_id)) {
      profiles.set(r.profile_id, { id: r.profile_id, name: r.name, devices: [] });
    }
    profiles.get(r.profile_id).devices.push({
      deviceId: r.device_id, updatedAt: r.updated_at, bytes: r.bytes, checksum: r.checksum,
    });
  }
  const deleted = (gone?.results ?? []).map((r: any) => ({ id: r.profile_id, deletedAt: r.deleted_at }));
  return json({ profiles: [...profiles.values()], deleted }, request, env);
}

/* GET /sync/:profileId/:deviceId -- one device's bytes. */
export async function pull(
  request: Request, env: Env, ctx: ExecutionContext, profileId: string, deviceId: string,
): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  const obj = await env.SYNC.get(keyFor(user.id, profileId, deviceId));
  if (!obj) throw new HttpError(404, "not_found", "No such sync blob.");
  // Served as opaque bytes the client inflates itself -- no
  // Content-Encoding, so behaviour never depends on which fetch stack
  // transparently inflates and which does not.
  return new Response(obj.body, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Cache-Control": "private, no-store",
      ...corsHeaders(request, env),
    },
  });
}

/* PUT /sync/:profileId?device=&name=[&resurrect=1] -- write THIS device's blob.

   A device may only write its own object, so there is nothing to
   reconcile and no version to check. Re-sending the same body is a no-op
   by construction, which is what lets the client retry freely.

   The exception is a profile that was deleted. A device that has not
   heard about the deletion would otherwise bring the whole profile back
   just by finishing a typing test. So an upload to a deleted profile is
   refused with 409 and the time it was deleted. The client then decides,
   which only it can: if what it holds is older than the deletion it
   drops its copy; if it holds work typed AFTER the deletion, that work
   is newer than the decision to delete, and it uploads again with
   resurrect=1, which clears the tombstone. */
export async function push(
  request: Request, env: Env, ctx: ExecutionContext, profileId: string,
): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  const url = new URL(request.url);
  const deviceId = url.searchParams.get("device") ?? "";
  const name = (url.searchParams.get("name") ?? "").slice(0, 120);
  const resurrect = url.searchParams.get("resurrect") === "1";

  const key = keyFor(user.id, profileId, deviceId);

  // Check the declared length first so an oversized upload is rejected
  // without buffering it.
  const declared = Number(request.headers.get("Content-Length") ?? 0);
  if (declared > MAX_BLOB_BYTES) throw new HttpError(413, "too_large", "That profile is too large to sync.");

  const tomb = await env.DB.prepare(
    `SELECT deleted_at FROM profile_tombstones WHERE user_id = ? AND profile_id = ?`,
  ).bind(user.id, profileId).first<{ deleted_at: string }>();
  if (tomb && !resurrect) {
    return json(
      { error: "profile_deleted", message: "That profile was deleted on another device.", deletedAt: tomb.deleted_at },
      request, env, { status: 409 },
    );
  }

  const body = await request.arrayBuffer();
  if (body.byteLength > MAX_BLOB_BYTES) throw new HttpError(413, "too_large", "That profile is too large to sync.");
  if (body.byteLength === 0) throw new HttpError(400, "empty_body", "Nothing to sync.");

  await env.SYNC.put(key, body);

  const ts = nowIso();
  const checksum = await sha256Hex(`${body.byteLength}:${key}:${ts}`);
  const statements = [
    env.DB.prepare(
      `INSERT INTO profile_blobs (user_id, profile_id, device_id, name, updated_at, bytes, checksum)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id, profile_id, device_id)
       DO UPDATE SET name = excluded.name, updated_at = excluded.updated_at,
                     bytes = excluded.bytes, checksum = excluded.checksum`,
    ).bind(user.id, profileId, deviceId, name, ts, body.byteLength, checksum),
  ];
  if (tomb) {
    statements.push(
      env.DB.prepare(`DELETE FROM profile_tombstones WHERE user_id = ? AND profile_id = ?`).bind(user.id, profileId),
    );
  }
  await env.DB.batch(statements);

  return json({ ok: true, bytes: body.byteLength, updatedAt: ts }, request, env);
}

/* DELETE /sync/:profileId -- forget a profile across every device, and
   remember that it was forgotten.

   Bytes first, then the index, then the tombstone. If this fails partway
   the worst case is bytes nobody can reach, or a profile that is still
   listed and can be deleted again; never a tombstone for a profile whose
   bytes are still being served. */
export async function forget(
  request: Request, env: Env, ctx: ExecutionContext, profileId: string,
): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  assertProfileId(profileId);

  const { results } = await env.DB.prepare(
    `SELECT device_id FROM profile_blobs WHERE user_id = ? AND profile_id = ?`,
  ).bind(user.id, profileId).all<{ device_id: string }>();

  await Promise.all((results ?? []).map((r) => env.SYNC.delete(keyFor(user.id, profileId, r.device_id))));
  const deletedAt = nowIso();
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM profile_blobs WHERE user_id = ? AND profile_id = ?`).bind(user.id, profileId),
    env.DB.prepare(
      `INSERT INTO profile_tombstones (user_id, profile_id, deleted_at) VALUES (?, ?, ?)
       ON CONFLICT (user_id, profile_id) DO UPDATE SET deleted_at = excluded.deleted_at`,
    ).bind(user.id, profileId, deletedAt),
  ]);

  return json({ ok: true, removed: (results ?? []).length, deletedAt }, request, env);
}
