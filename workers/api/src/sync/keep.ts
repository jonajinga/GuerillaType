import { HttpError, assertTrustedOrigin, corsHeaders, json, readBodyCapped } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso } from "../crypto.js";
import { PROFILE_RE, limitSync, usedBytes, MAX_ACCOUNT_BYTES } from "./routes.js";
import type { Env } from "../env.js";

/* What an account keeps beside its profiles (release 41c, "Accounts keep
   more"; plans/boards.md).

   Three kinds of object, each under the account's prefix u/<user>/, so
   deleting the account deletes them (auth/routes.ts, deleteAccount, and
   the hourly backstop in src/sweep.ts), and each indexed by a row that
   goes with the account (migration 0021).

   - The account's own things, one copy per device, as a profile's are:
     the person's word lists, the keys that delete their short links, and
     the list of their own texts with each one's title. They belong to
     the account as a whole, not to one profile, as they belong to the
     browser and not to a profile today. Opaque here, as profile blobs
     are: each device writes its own object and the browsers fold them
     (src/assets/js/sync/keep.js). u/<user>/a/<device>.json.gz

   - The words of each of the person's own texts, one object per text,
     shared by the account's devices: a text is the same on every device,
     and holding it once rather than once per device is what keeps an
     account small. This is the one object the server reads, because it
     holds the caps the owner set: 2,000,000 characters a text and
     20,000,000 an account (12 December 2026; 100,000 and 1,000,000 from
     15 November). The manifest states them (routes.ts, `keep.caps`), so
     a page uses the smaller of its own and these, and the old numbers
     where the manifest states none. A text past either stays on its
     device; the browser marks it so (Your texts, "On this device
     only"). A removed text stays here for its 30 days like any other:
     the browsers mark it removed in their own copies of the account's
     things, and the words are one object either way.
     u/<user>/t/<text>.json.gz

   - The keystroke replay of each personal best, per profile, under the
     profile's own prefix, so deleting the profile deletes them. The
     browser deletes one when its best is beaten.
     u/<user>/p/<profile>/r/<run>.json.gz

   Writes are fenced against a deletion that lands mid-upload the way
   profile blobs are (routes.ts, push): the bytes first, then an index
   row that is written only if the account (and, for a replay, the
   profile) is still there; if it was not written, the bytes go. */

export const TEXT_MAX_CHARS = 2_000_000;
export const ACCOUNT_TEXT_CHARS = 20_000_000;
/* Bounds no person reaches, so a script cannot fill the bucket or make
   the manifest long. */
export const MAX_TEXTS = 500;
/* A text of TEXT_MAX_CHARS characters, held twice in the body (its
   segments and its chapters) and at most 3 bytes a character, is some
   12 MB read; compressed it is a good deal under 4 MB. */
export const MAX_TEXT_BYTES = 4 * 1024 * 1024;        // as sent, compressed
export const MAX_TEXT_INFLATED = 12 * 1024 * 1024;    // as read
const MAX_ACCOUNT_BLOB_BYTES = 4 * 1024 * 1024;
const MAX_ACCOUNT_BLOBS = 20;
export const MAX_REPLAY_BYTES = 256 * 1024;
export const MAX_REPLAYS = 500;

const DEVICE_RE = /^[a-zA-Z0-9_-]{8,64}$/;
/* engine/custom-text.js mints "c_" and six letters or digits. */
export const TEXT_RE = /^c_[a-z0-9]{4,24}$/;
/* engine/session-recorder.js mints "s_" and base36; older imports may
   carry other path-safe ids. */
const RUN_RE = /^[A-Za-z0-9_-]{3,64}$/;

const deviceOf = (raw: string | null): string => {
  const d = raw ?? "";
  if (!DEVICE_RE.test(d)) throw new HttpError(400, "bad_device_id", "Malformed device id.");
  return d;
};
const textIdOf = (raw: string): string => {
  if (!TEXT_RE.test(raw)) throw new HttpError(400, "bad_text_id", "Malformed text id.");
  return raw;
};
const replayKey = (userId: string, profileId: string, runId: string): string => {
  if (!PROFILE_RE.test(profileId)) throw new HttpError(400, "bad_profile_id", "Malformed profile id.");
  if (!RUN_RE.test(runId)) throw new HttpError(400, "bad_run_id", "Malformed run id.");
  return `u/${userId}/p/${profileId}/r/${runId}.json.gz`;
};

const isGzip = (b: Uint8Array) => b.byteLength > 2 && b[0] === 0x1f && b[1] === 0x8b;

function opaque(body: ReadableStream | null, request: Request, env: Env): Response {
  return new Response(body, {
    headers: { "Content-Type": "application/octet-stream", "Cache-Control": "private, no-store", ...corsHeaders(request, env) },
  });
}

/* Refuse what would take the account past its bytes, counting every kind
   of object it holds; replacing an object with a smaller one is allowed. */
async function assertRoom(env: Env, userId: string, mine: number, size: number): Promise<void> {
  const used = await usedBytes(env, userId);
  if (used - mine + size > MAX_ACCOUNT_BYTES) {
    throw new HttpError(413, "account_full",
      `This account has reached its ${MAX_ACCOUNT_BYTES / (1024 * 1024)} MB of synced data. Delete a profile to make room.`);
  }
}

/* ---------------- the account's own things, per device ---------------- */

/* PUT /sync/account?device= -- THIS device's copy. */
export async function putAccount(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const deviceId = deviceOf(new URL(request.url).searchParams.get("device"));
  const key = `u/${user.id}/a/${deviceId}.json.gz`;
  const usage = await env.DB.prepare(
    `SELECT COUNT(*) AS n, COALESCE(SUM(CASE WHEN device_id = ? THEN bytes ELSE 0 END), 0) AS mine,
            COALESCE(SUM(device_id = ?), 0) AS listed
       FROM account_blobs WHERE user_id = ?`,
  ).bind(deviceId, deviceId, user.id).first<{ n: number; mine: number; listed: number }>();
  if (usage && !usage.listed && usage.n >= MAX_ACCOUNT_BLOBS) {
    throw new HttpError(413, "too_many_devices", `This account is already synced from ${MAX_ACCOUNT_BLOBS} browsers, the most it can be.`);
  }
  const body = await readBodyCapped(request, MAX_ACCOUNT_BLOB_BYTES, "Your word lists and texts' titles are too large to sync.");
  if (body.byteLength === 0) throw new HttpError(400, "empty_body", "Nothing to sync.");
  await assertRoom(env, user.id, usage?.mine ?? 0, body.byteLength);

  await env.SYNC.put(key, body);
  const ts = nowIso();
  const written = await env.DB.prepare(
    `INSERT INTO account_blobs (user_id, device_id, updated_at, bytes)
     SELECT ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
     ON CONFLICT (user_id, device_id) DO UPDATE SET updated_at = excluded.updated_at, bytes = excluded.bytes`,
  ).bind(user.id, deviceId, ts, body.byteLength, user.id).run();
  if (!(written.meta.changes ?? 0)) {
    await env.SYNC.delete(key);
    throw new HttpError(401, "unauthenticated", "Sign in to continue.");
  }
  return json({ ok: true, bytes: body.byteLength, updatedAt: ts }, request, env);
}

/* GET /sync/account/:deviceId -- one device's copy. */
export async function getAccount(request: Request, env: Env, ctx: ExecutionContext, deviceId: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const obj = await env.SYNC.get(`u/${user.id}/a/${deviceOf(deviceId)}.json.gz`);
  if (!obj) throw new HttpError(404, "not_found", "No such copy.");
  return opaque(obj.body, request, env);
}

/* ---------------- a person's own texts ---------------- */

/* The characters of a text as the caps count them: the larger of its
   segments and its chapters' paragraphs (custom-store.js keeps both, and
   both are the whole text), every other string being a short name. The
   browser counts the same way (src/assets/js/sync/keep.js, textChars),
   so it knows before it sends whether a text will fit.

   Strict about the shape: anything else in the body would be words the
   caps do not count. */
const str = (v: unknown, max: number) => typeof v === "string" && v.length <= max;
export function textChars(doc: unknown): number {
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) throw new HttpError(400, "bad_text", "That is not a text.");
  const d = doc as Record<string, unknown>;
  for (const k of Object.keys(d)) if (!["v", "segments", "chapters"].includes(k)) throw new HttpError(400, "bad_text", "That is not a text.");
  if (!Array.isArray(d.segments) || d.segments.length > 50_000) throw new HttpError(400, "bad_text", "That is not a text.");
  let seg = 0;
  for (const s of d.segments) {
    if (typeof s !== "string") throw new HttpError(400, "bad_text", "That is not a text.");
    seg += s.length;
  }
  let chap = 0;
  if (d.chapters !== undefined) {
    if (!Array.isArray(d.chapters) || d.chapters.length > 5_000) throw new HttpError(400, "bad_text", "That is not a text.");
    for (const c of d.chapters) {
      if (!c || typeof c !== "object" || Array.isArray(c)) throw new HttpError(400, "bad_text", "That is not a text.");
      const ch = c as Record<string, unknown>;
      if (Object.keys(ch).some((k) => k !== "title" && k !== "paragraphs") || !str(ch.title, 200) || !Array.isArray(ch.paragraphs)) {
        throw new HttpError(400, "bad_text", "That is not a text.");
      }
      for (const p of ch.paragraphs as unknown[]) {
        const pp = p as Record<string, unknown>;
        if (!pp || typeof pp !== "object" || Object.keys(pp).some((k) => k !== "id" && k !== "text") || !str(pp.id, 40) || typeof pp.text !== "string") {
          throw new HttpError(400, "bad_text", "That is not a text.");
        }
        chap += pp.text.length;
      }
    }
  }
  return Math.max(seg, chap);
}

async function inflate(bytes: Uint8Array): Promise<string> {
  if (!isGzip(bytes)) return new TextDecoder().decode(bytes);
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
  const parts: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_TEXT_INFLATED) {
        await reader.cancel().catch(() => {});
        throw new HttpError(413, "text_too_long", `That text is over ${TEXT_MAX_CHARS.toLocaleString("en-US")} characters, so it stays on this device.`);
      }
      parts.push(value);
    }
  } catch (e) {
    if (e instanceof HttpError) throw e;
    throw new HttpError(400, "bad_text", "That is not a text.");
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.byteLength; }
  return new TextDecoder().decode(out);
}

/* PUT /sync/texts/:textId -- the words of one text. */
export async function putText(request: Request, env: Env, ctx: ExecutionContext, rawId: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const textId = textIdOf(rawId);
  const body = await readBodyCapped(request, MAX_TEXT_BYTES,
    `That text is over ${TEXT_MAX_CHARS.toLocaleString("en-US")} characters, so it stays on this device.`);
  if (body.byteLength === 0) throw new HttpError(400, "empty_body", "Nothing to sync.");
  let doc: unknown;
  try { doc = JSON.parse(await inflate(body)); }
  catch (e) { if (e instanceof HttpError) throw e; throw new HttpError(400, "bad_text", "That is not a text."); }
  const chars = textChars(doc);
  if (chars > TEXT_MAX_CHARS) {
    throw new HttpError(413, "text_too_long", `That text is over ${TEXT_MAX_CHARS.toLocaleString("en-US")} characters, so it stays on this device.`);
  }

  const usage = await env.DB.prepare(
    `SELECT COUNT(*) AS n, COALESCE(SUM(chars), 0) AS chars,
            COALESCE(SUM(CASE WHEN text_id = ? THEN chars ELSE 0 END), 0) AS mineChars,
            COALESCE(SUM(CASE WHEN text_id = ? THEN bytes ELSE 0 END), 0) AS mineBytes,
            COALESCE(SUM(text_id = ?), 0) AS listed
       FROM account_texts WHERE user_id = ?`,
  ).bind(textId, textId, textId, user.id).first<{ n: number; chars: number; mineChars: number; mineBytes: number; listed: number }>();
  const u = usage ?? { n: 0, chars: 0, mineChars: 0, mineBytes: 0, listed: 0 };
  if (!u.listed && u.n >= MAX_TEXTS) {
    throw new HttpError(413, "too_many_texts", `This account already holds ${MAX_TEXTS} texts, the most it can hold.`);
  }
  if (u.chars - u.mineChars + chars > ACCOUNT_TEXT_CHARS) {
    throw new HttpError(413, "texts_full",
      `Your texts in this account have reached ${ACCOUNT_TEXT_CHARS.toLocaleString("en-US")} characters, so this one stays on this device.`);
  }
  await assertRoom(env, user.id, u.mineBytes, body.byteLength);

  const key = `u/${user.id}/t/${textId}.json.gz`;
  await env.SYNC.put(key, body);
  const ts = nowIso();
  const written = await env.DB.prepare(
    `INSERT INTO account_texts (user_id, text_id, chars, bytes, updated_at)
     SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
     ON CONFLICT (user_id, text_id) DO UPDATE SET chars = excluded.chars, bytes = excluded.bytes, updated_at = excluded.updated_at`,
  ).bind(user.id, textId, chars, body.byteLength, ts, user.id).run();
  if (!(written.meta.changes ?? 0)) {
    await env.SYNC.delete(key);
    throw new HttpError(401, "unauthenticated", "Sign in to continue.");
  }
  return json({ ok: true, chars, bytes: body.byteLength, updatedAt: ts }, request, env);
}

/* GET /sync/texts/:textId */
export async function getText(request: Request, env: Env, ctx: ExecutionContext, rawId: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const obj = await env.SYNC.get(`u/${user.id}/t/${textIdOf(rawId)}.json.gz`);
  if (!obj) throw new HttpError(404, "not_found", "No such text.");
  return opaque(obj.body, request, env);
}

/* DELETE /sync/texts/:textId -- the text was deleted, or it grew past the
   cap and left the account (41c.3). Which of the two is the browsers'
   business, in their copies of the account's things; here the words go.
   Deleting what is not there is not an error. */
export async function deleteText(request: Request, env: Env, ctx: ExecutionContext, rawId: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const textId = textIdOf(rawId);
  await env.SYNC.delete(`u/${user.id}/t/${textId}.json.gz`);
  await env.DB.prepare(`DELETE FROM account_texts WHERE user_id = ? AND text_id = ?`).bind(user.id, textId).run();
  return json({ ok: true }, request, env);
}

/* ---------------- replays of personal bests ---------------- */

/* PUT /sync/:profileId/replays/:runId */
export async function putReplay(
  request: Request, env: Env, ctx: ExecutionContext, profileId: string, runId: string,
): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const key = replayKey(user.id, profileId, runId);
  const [tombR, usageR] = await env.DB.batch<any>([
    env.DB.prepare(`SELECT deleted_at FROM profile_tombstones WHERE user_id = ? AND profile_id = ?`).bind(user.id, profileId),
    env.DB.prepare(
      `SELECT COUNT(*) AS n,
              COALESCE(SUM(CASE WHEN profile_id = ? AND run_id = ? THEN bytes ELSE 0 END), 0) AS mine,
              COALESCE(SUM(profile_id = ? AND run_id = ?), 0) AS listed
         FROM best_replays WHERE user_id = ?`,
    ).bind(profileId, runId, profileId, runId, user.id),
  ]);
  if (tombR?.results?.[0]) {
    return json({ error: "profile_deleted", message: "That profile was deleted on another device." }, request, env, { status: 409 });
  }
  const u = (usageR?.results?.[0] ?? { n: 0, mine: 0, listed: 0 }) as { n: number; mine: number; listed: number };
  if (!u.listed && u.n >= MAX_REPLAYS) {
    throw new HttpError(413, "too_many_replays", `This account already holds ${MAX_REPLAYS} replays, the most it can hold.`);
  }
  const body = await readBodyCapped(request, MAX_REPLAY_BYTES, "That replay is too large to sync.");
  if (body.byteLength === 0) throw new HttpError(400, "empty_body", "Nothing to sync.");
  await assertRoom(env, user.id, u.mine, body.byteLength);

  await env.SYNC.put(key, body);
  const ts = nowIso();
  const written = await env.DB.prepare(
    `INSERT INTO best_replays (user_id, profile_id, run_id, bytes, updated_at)
     SELECT ?, ?, ?, ?, ?
      WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)
        AND NOT EXISTS (SELECT 1 FROM profile_tombstones WHERE user_id = ? AND profile_id = ?)
     ON CONFLICT (user_id, profile_id, run_id) DO UPDATE SET bytes = excluded.bytes, updated_at = excluded.updated_at`,
  ).bind(user.id, profileId, runId, body.byteLength, ts, user.id, user.id, profileId).run();
  if (!(written.meta.changes ?? 0)) {
    await env.SYNC.delete(key);
    const gone = await env.DB.prepare(`SELECT 1 FROM profile_tombstones WHERE user_id = ? AND profile_id = ?`).bind(user.id, profileId).first();
    if (gone) return json({ error: "profile_deleted", message: "That profile was deleted on another device." }, request, env, { status: 409 });
    throw new HttpError(401, "unauthenticated", "Sign in to continue.");
  }
  return json({ ok: true, bytes: body.byteLength, updatedAt: ts }, request, env);
}

/* GET /sync/:profileId/replays/:runId */
export async function getReplay(
  request: Request, env: Env, ctx: ExecutionContext, profileId: string, runId: string,
): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const obj = await env.SYNC.get(replayKey(user.id, profileId, runId));
  if (!obj) throw new HttpError(404, "not_found", "No such replay.");
  return opaque(obj.body, request, env);
}

/* DELETE /sync/:profileId/replays/:runId -- its best was beaten. */
export async function deleteReplay(
  request: Request, env: Env, ctx: ExecutionContext, profileId: string, runId: string,
): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  await env.SYNC.delete(replayKey(user.id, profileId, runId));
  await env.DB.prepare(`DELETE FROM best_replays WHERE user_id = ? AND profile_id = ? AND run_id = ?`)
    .bind(user.id, profileId, runId).run();
  return json({ ok: true }, request, env);
}
