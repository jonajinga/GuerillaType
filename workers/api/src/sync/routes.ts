import { HttpError, assertTrustedOrigin, corsHeaders, json, readBodyCapped } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso, sha256Hex } from "../crypto.js";
import { deletePrefix } from "../sweep.js";
import { TEXT_MAX_CHARS, ACCOUNT_TEXT_CHARS } from "./keep.js";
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
   the profile back. See `forget` and the tombstone check in `push`.

   What one account may hold is bounded. The cost model in migration 0002
   ("row count is bounded by how many devices someone owns") used to be
   assumed and never enforced, so one free account with a script could
   fill the R2 bucket, or write enough tombstones that every manifest read
   tens of thousands of rows and the database's daily read allowance ran
   out for everyone. The numbers below are far above what a person or a
   family uses, and an upload past one of them is refused with 413 and a
   message the site shows as it is. Requests are also rate limited per
   account (SYNC_LIMIT in wrangler.jsonc). */

const MAX_BLOB_BYTES = 8 * 1024 * 1024;
/* Real profile blobs are gzipped JSON in the tens of kilobytes. Counts
   everything the account holds: its profiles' copies, and the things it
   keeps beside them (sync/keep.ts). */
export const MAX_ACCOUNT_BYTES = 32 * 1024 * 1024;
const MAX_PROFILES = 50;
const MAX_DEVICES_PER_PROFILE = 20;
const MAX_BLOBS_PER_ACCOUNT = 200;
/* Each tombstone is read by every manifest request. The oldest beyond
   this are dropped when a new one is written; the hourly sweep also drops
   any older than a year (src/sweep.ts). */
const MAX_TOMBSTONES = 200;

/* Profile ids are minted by the client. Current ones are UUIDs. Browsers
   that were using the site before accounts existed hold profiles with the
   older short form, "p_" and a few base36 characters, and those profiles
   are exactly the ones a returning visitor wants in their account. Both
   are accepted; nothing else is. */
export const PROFILE_RE = /^(?:[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}|p_[a-z0-9]{4,32})$/i;
const DEVICE_RE = /^[a-zA-Z0-9_-]{8,64}$/;

function assertProfileId(profileId: string): void {
  if (!PROFILE_RE.test(profileId)) throw new HttpError(400, "bad_profile_id", "Malformed profile id.");
}

/* Anything that becomes an R2 key segment is validated first. This is
   path-traversal defense, not tidiness. */
export function keyFor(userId: string, profileId: string, deviceId: string): string {
  assertProfileId(profileId);
  if (!DEVICE_RE.test(deviceId)) throw new HttpError(400, "bad_device_id", "Malformed device id.");
  return `u/${userId}/p/${profileId}/d/${deviceId}.json.gz`;
}

/* Per-account limiter. Keyed by the account rather than the address,
   because every /sync request is authenticated and an account is what
   costs storage and reads; an address would also lump a household behind
   one router together. The client treats 429 like a server that is busy:
   it stops the cycle and tries again later. */
export async function limitSync(env: Env, userId: string): Promise<void> {
  if (!env.SYNC_LIMIT) return;
  const { success } = await env.SYNC_LIMIT.limit({ key: userId });
  if (!success) throw new HttpError(429, "rate_limited", "Too many sync requests. Sync will try again shortly.");
}

/* The bytes the account holds outside its profiles' copies: the things
   it keeps beside them (sync/keep.ts, migration 0021). */
const KEPT_BYTES = `(SELECT COALESCE(SUM(bytes), 0) FROM account_blobs WHERE user_id = ?1)
  + (SELECT COALESCE(SUM(bytes), 0) FROM account_texts WHERE user_id = ?1)
  + (SELECT COALESCE(SUM(bytes), 0) FROM best_replays WHERE user_id = ?1)`;

/* Everything the account holds, in bytes. */
export async function usedBytes(env: Env, userId: string): Promise<number> {
  const r = await env.DB.prepare(
    `SELECT (SELECT COALESCE(SUM(bytes), 0) FROM profile_blobs WHERE user_id = ?1) + ${KEPT_BYTES} AS bytes`,
  ).bind(userId).first<{ bytes: number }>();
  return Number(r?.bytes ?? 0);
}

/* GET /sync[?rev=] -- the manifest. Lists every blob the account has so a
   client can fetch only what changed, and every profile that was deleted
   so a client that still holds one knows.

   Every answer carries `rev`, the account's revision (migration 0009),
   which changes whenever anything listed here changes. A client that
   sends back the revision of the manifest it already holds, and is still
   current, is answered { unchanged: true, rev } from the session lookup
   alone: one database read, however much the account holds.

   A query parameter rather than ETag / If-None-Match on purpose. The API
   is on another origin, and If-None-Match is not a CORS-safelisted
   header: every manifest request would need a preflight, the ETag would
   have to be exposed, and a 304 is not `ok` to fetch. A query parameter
   keeps this a simple GET, and Cache-Control: no-store (json()) keeps any
   cache out of it.

   When something has changed, the revision sent back is read in the SAME
   batch as the rows, which D1 runs as one transaction: the revision and
   the list always describe the same moment. Returning the revision the
   session lookup saw would pair it with rows that may already be newer
   (harmless, a wasted full read next time); reading it after the rows
   could pair rows from before a write with the revision after it, and the
   client would then be told "unchanged" about a change it never saw. */
export async function manifest(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user, syncRev } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const known = new URL(request.url).searchParams.get("rev");
  if (known && syncRev && known === syncRev) {
    return json({ unchanged: true, rev: syncRev }, request, env);
  }
  const [blobs, gone, kept, texts, replays, revR] = await env.DB.batch<any>([
    env.DB.prepare(
      `SELECT profile_id, device_id, name, updated_at, bytes, checksum
         FROM profile_blobs WHERE user_id = ? ORDER BY updated_at DESC`,
    ).bind(user.id),
    env.DB.prepare(
      `SELECT profile_id, deleted_at, kept FROM profile_tombstones WHERE user_id = ? ORDER BY deleted_at DESC`,
    ).bind(user.id),
    /* What the account keeps beside its profiles (sync/keep.ts). */
    env.DB.prepare(`SELECT device_id, updated_at FROM account_blobs WHERE user_id = ? ORDER BY device_id`).bind(user.id),
    env.DB.prepare(`SELECT text_id, chars, updated_at FROM account_texts WHERE user_id = ? ORDER BY text_id`).bind(user.id),
    env.DB.prepare(`SELECT profile_id, run_id FROM best_replays WHERE user_id = ? ORDER BY profile_id, run_id`).bind(user.id),
    env.DB.prepare(`SELECT sync_rev FROM users WHERE id = ?`).bind(user.id),
  ]);
  const rev = revR?.results?.[0]?.sync_rev;

  const profiles = new Map<string, any>();
  for (const r of blobs?.results ?? []) {
    if (!profiles.has(r.profile_id)) {
      profiles.set(r.profile_id, { id: r.profile_id, name: r.name, devices: [] });
    }
    profiles.get(r.profile_id).devices.push({
      deviceId: r.device_id, updatedAt: r.updated_at, bytes: r.bytes, checksum: r.checksum,
    });
  }
  /* `kept`: taken out of the account with Keep on this device only, so a
     device that holds a copy keeps it there instead of deleting it. */
  const deleted = (gone?.results ?? []).map((r: any) => ({ id: r.profile_id, deletedAt: r.deleted_at, ...(r.kept ? { kept: true } : {}) }));
  /* `keep` says this Worker holds the account's own things; a browser
     that does not see it leaves them on the device, as before. */
  const keep = {
    /* The caps this Worker holds for the texts (sync/keep.ts). A page uses
       the smaller of its own and these, and takes the old ones when this
       is missing: a Worker from before it. */
    caps: { text: TEXT_MAX_CHARS, account: ACCOUNT_TEXT_CHARS },
    devices: (kept?.results ?? []).map((r: any) => ({ deviceId: r.device_id, updatedAt: r.updated_at })),
    texts: (texts?.results ?? []).map((r: any) => ({ id: r.text_id, chars: r.chars, updatedAt: r.updated_at })),
    replays: (replays?.results ?? []).map((r: any) => ({ profileId: r.profile_id, id: r.run_id })),
  };
  return json({ profiles: [...profiles.values()], deleted, keep, rev: typeof rev === "string" ? rev : "" }, request, env);
}

/* GET /sync/:profileId/:deviceId -- one device's bytes. */
export async function pull(
  request: Request, env: Env, ctx: ExecutionContext, profileId: string, deviceId: string,
): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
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

/* A deletion's time: the device's own time when it is a real time in the
   past, otherwise the server's. A future time (a fast clock) is refused. */
function madeAtOr(serverNow: string, raw: string | null): string {
  if (!raw) return serverNow;
  const t = Date.parse(raw);
  if (!Number.isFinite(t)) return serverNow;
  return new Date(Math.min(t, Date.parse(serverNow))).toISOString();
}

const deletedResponse = (request: Request, env: Env, deletedAt: string) => json(
  { error: "profile_deleted", message: "That profile was deleted on another device.", deletedAt },
  request, env, { status: 409 },
);

interface Usage { blobs: number; profiles: number; bytes: number; devices: number; mine: number; listed: number }

/* Refuse an upload that would take the account past one of its bounds.
   Counts only stop a NEW (profile, device) pair: a device that already
   has its object can always replace it, or a person at the limit could
   never sync again. Bytes are counted as they would be after the write,
   so replacing an object with a smaller one is always allowed. */
function assertWithinBounds(usage: Usage, size: number): void {
  if (!usage.listed) {
    if (!usage.devices && usage.profiles >= MAX_PROFILES) {
      throw new HttpError(413, "too_many_profiles",
        `This account already syncs ${MAX_PROFILES} profiles, the most it can hold. Delete one to sync this one.`);
    }
    if (usage.devices >= MAX_DEVICES_PER_PROFILE) {
      throw new HttpError(413, "too_many_devices",
        `This profile is already synced from ${MAX_DEVICES_PER_PROFILE} browsers, the most it can be.`);
    }
    if (usage.blobs >= MAX_BLOBS_PER_ACCOUNT) {
      throw new HttpError(413, "too_many_devices",
        `This account already holds ${MAX_BLOBS_PER_ACCOUNT} synced copies, the most it can hold.`);
    }
  }
  if (usage.bytes - usage.mine + size > MAX_ACCOUNT_BYTES) {
    throw new HttpError(413, "account_full",
      `This account has reached its ${MAX_ACCOUNT_BYTES / (1024 * 1024)} MB of synced data. Delete a profile to make room.`);
  }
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
   resurrect=1, which clears the tombstone.

   A deletion can also happen WHILE an upload is in flight: the request
   has authenticated and checked for a tombstone, and is still receiving
   its body, when another device deletes the profile or the whole
   account. Checking first and writing later cannot see that. So the
   write is fenced: the bytes go to R2 (they must exist before the index
   row that advertises them, or another device would fetch a 404 and fold
   without them), and then the index row is written by one statement that
   only inserts if the account still exists and the profile has no
   tombstone. If that statement wrote nothing, a deletion won the race,
   and this request deletes the object it just wrote. Every interleaving
   is covered: a deletion that finished before the index write is seen by
   it; one that starts after it lists the row and removes the object
   itself (forget, and deleteAccount in auth/routes.ts). */
export async function push(
  request: Request, env: Env, ctx: ExecutionContext, profileId: string,
): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const url = new URL(request.url);
  const deviceId = url.searchParams.get("device") ?? "";
  const name = (url.searchParams.get("name") ?? "").slice(0, 120);
  const resurrect = url.searchParams.get("resurrect") === "1";

  const key = keyFor(user.id, profileId, deviceId);

  // An oversized declared length is refused here without reading
  // anything; a body with no declared length is counted as it arrives
  // (http.ts, readBodyCapped).
  const declared = request.headers.get("Content-Length");
  if (declared !== null && Number(declared) > MAX_BLOB_BYTES) {
    throw new HttpError(413, "too_large", "That profile is too large to sync.");
  }

  // The tombstone and what the account already holds, in one round trip,
  // before the body is read: a device that has not heard about a deletion
  // is answered without uploading anything.
  const [tombR, usageR] = await env.DB.batch<any>([
    env.DB.prepare(
      `SELECT deleted_at FROM profile_tombstones WHERE user_id = ? AND profile_id = ?`,
    ).bind(user.id, profileId),
    env.DB.prepare(
      `SELECT COUNT(*) AS blobs,
              COUNT(DISTINCT profile_id) AS profiles,
              COALESCE(SUM(bytes), 0) AS bytes,
              COALESCE(SUM(profile_id = ?2), 0) AS devices,
              COALESCE(SUM(CASE WHEN profile_id = ?2 AND device_id = ?3 THEN bytes ELSE 0 END), 0) AS mine,
              COALESCE(SUM(profile_id = ?2 AND device_id = ?3), 0) AS listed,
              ${KEPT_BYTES} AS kept
         FROM profile_blobs WHERE user_id = ?1`,
    ).bind(user.id, profileId, deviceId),
  ]);
  const tomb = tombR?.results?.[0] as { deleted_at: string } | undefined;
  if (tomb && !resurrect) return deletedResponse(request, env, tomb.deleted_at);

  const body = await readBodyCapped(request, MAX_BLOB_BYTES, "That profile is too large to sync.");
  if (body.byteLength === 0) throw new HttpError(400, "empty_body", "Nothing to sync.");
  const usage = usageR?.results?.[0] as Usage & { kept?: number };
  assertWithinBounds({ ...usage, bytes: Number(usage.bytes || 0) + Number(usage.kept || 0) }, body.byteLength);

  await env.SYNC.put(key, body);

  const ts = nowIso();
  const checksum = await sha256Hex(`${body.byteLength}:${key}:${ts}`);
  let recorded: boolean;
  try {
    const statements = [
      env.DB.prepare(
        `INSERT INTO profile_blobs (user_id, profile_id, device_id, name, updated_at, bytes, checksum)
         SELECT ?, ?, ?, ?, ?, ?, ?
          WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
            AND (? = 1 OR NOT EXISTS (SELECT 1 FROM profile_tombstones WHERE user_id = ? AND profile_id = ?))
         ON CONFLICT (user_id, profile_id, device_id)
         DO UPDATE SET name = excluded.name, updated_at = excluded.updated_at,
                       bytes = excluded.bytes, checksum = excluded.checksum`,
      ).bind(user.id, profileId, deviceId, name, ts, body.byteLength, checksum,
        user.id, resurrect ? 1 : 0, user.id, profileId),
    ];
    if (resurrect) {
      statements.push(
        env.DB.prepare(`DELETE FROM profile_tombstones WHERE user_id = ? AND profile_id = ?`).bind(user.id, profileId),
      );
    }
    const [written] = await env.DB.batch(statements);
    recorded = (written?.meta.changes ?? 0) > 0;
  } catch (e) {
    // The index could not be written. If that is because the account or
    // the profile has just been deleted, the object is an orphan nothing
    // will ever list, so remove it. Otherwise keep it: it may be replacing
    // an object an existing row still points at, and the device will
    // upload again because this one failed.
    await discardIfDeleted(env, user.id, profileId, key);
    throw e;
  }

  if (!recorded) {
    // Fenced out: a deletion finished between the checks above and now.
    await env.SYNC.delete(key);
    const now = await env.DB.prepare(
      `SELECT deleted_at FROM profile_tombstones WHERE user_id = ? AND profile_id = ?`,
    ).bind(user.id, profileId).first<{ deleted_at: string }>();
    if (now) return deletedResponse(request, env, now.deleted_at);
    // No tombstone, so it was the account itself that went.
    throw new HttpError(401, "unauthenticated", "Sign in to continue.");
  }

  return json({ ok: true, bytes: body.byteLength, updatedAt: ts }, request, env);
}

async function discardIfDeleted(env: Env, userId: string, profileId: string, key: string): Promise<void> {
  try {
    const row = await env.DB.prepare(
      `SELECT EXISTS (SELECT 1 FROM users WHERE id = ?) AS live,
              EXISTS (SELECT 1 FROM profile_tombstones WHERE user_id = ? AND profile_id = ?) AS dead`,
    ).bind(userId, userId, profileId).first<{ live: number; dead: number }>();
    if (row && (!row.live || row.dead)) await env.SYNC.delete(key);
  } catch {
    // D1 is unreachable too. An account deletion is covered by the hourly
    // sweep of deleted_users (src/sweep.ts); a profile deletion by the
    // prefix sweep the next forget of it does.
  }
}

/* DELETE /sync/:profileId -- forget a profile across every device, and
   remember that it was forgotten.

   Bytes first, then the index, then the tombstone. If this fails partway
   the worst case is bytes nobody can reach, or a profile that is still
   listed and can be deleted again; never a tombstone for a profile whose
   bytes are still being served.

   Then the profile's whole R2 prefix is listed and cleared once more. An
   upload that was in flight may have written its object after the first
   step and its index row before the batch, in which case the batch has
   just removed the row but nothing has removed the object. (An upload
   whose index write comes after the batch sees the tombstone and removes
   its own object; see push.)

   Tombstones are bounded per account: the oldest beyond MAX_TOMBSTONES
   go in the same batch that writes the new one. */
export async function forget(
  request: Request, env: Env, ctx: ExecutionContext, profileId: string,
): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  assertProfileId(profileId);

  const { results } = await env.DB.prepare(
    `SELECT device_id FROM profile_blobs WHERE user_id = ? AND profile_id = ?`,
  ).bind(user.id, profileId).all<{ device_id: string }>();

  await Promise.all((results ?? []).map((r) => env.SYNC.delete(keyFor(user.id, profileId, r.device_id))));
  /* The time the deletion was made on the device is the one that counts
     for "work typed after the deletion brings it back". A deletion made
     offline is delivered later, so the server would otherwise date it
     after the work that came after it. The server keeps the earlier of
     the two, and never a time from the future. */
  const serverNow = nowIso();
  const params = new URL(request.url).searchParams;
  const deletedAt = madeAtOr(serverNow, params.get("madeAt"));
  /* Keep on this device only (release 41c, 41c.1): the profile leaves the
     account, and the other devices keep their copies there rather than
     deleting them. Recorded on the same tombstone, so everything a
     deletion does here (the bytes, the fence in push) it does too. */
  const kept = params.get("kept") === "1" ? 1 : 0;
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM profile_blobs WHERE user_id = ? AND profile_id = ?`).bind(user.id, profileId),
    env.DB.prepare(`DELETE FROM best_replays WHERE user_id = ? AND profile_id = ?`).bind(user.id, profileId),
    env.DB.prepare(
      `INSERT INTO profile_tombstones (user_id, profile_id, deleted_at, kept) VALUES (?, ?, ?, ?)
       ON CONFLICT (user_id, profile_id) DO UPDATE SET deleted_at = excluded.deleted_at, kept = excluded.kept`,
    ).bind(user.id, profileId, deletedAt, kept),
    env.DB.prepare(
      `DELETE FROM profile_tombstones
        WHERE user_id = ? AND profile_id NOT IN (
          SELECT profile_id FROM profile_tombstones WHERE user_id = ? ORDER BY deleted_at DESC LIMIT ?)`,
    ).bind(user.id, user.id, MAX_TOMBSTONES),
  ]);

  /* Its facts for the totals (release 61, totals/people.ts), which come
     from synced profiles only. Apart from the batch, so a service whose
     table is not made yet still deletes the profile. */
  try {
    await env.DB.prepare(`DELETE FROM profile_facts WHERE user_id = ? AND profile_id = ?`).bind(user.id, profileId).run();
  } catch (e) {
    if (!/no such table/i.test(String(e))) throw e;
  }

  // Anything still listed now was written after the batch by a device
  // that explicitly brought the profile back (resurrect=1), and is kept.
  const { results: relisted } = await env.DB.prepare(
    `SELECT device_id FROM profile_blobs WHERE user_id = ? AND profile_id = ?`,
  ).bind(user.id, profileId).all<{ device_id: string }>();
  const keep = new Set((relisted ?? []).map((r) => keyFor(user.id, profileId, r.device_id)));
  await deletePrefix(env, `u/${user.id}/p/${profileId}/`, (k) => keep.has(k));

  return json({ ok: true, removed: (results ?? []).length, deletedAt, ...(kept ? { kept: true } : {}) }, request, env);
}
