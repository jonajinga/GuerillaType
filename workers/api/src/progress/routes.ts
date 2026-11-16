import { HttpError, assertTrustedOrigin, corsHeaders, json, readBodyCapped } from "../http.js";
import { DAY_MS, randomToken, sha256Hex, timingSafeEqual } from "../crypto.js";
import { limitClient } from "../social/common.js";
import type { Env } from "../env.js";
import {
  CODE_ALPHABET, CODE_LENGTH, CODE_RE, LIFETIME_DAYS, TOKEN_RE, checkSnapshot,
} from "../../../../src/assets/js/social/progress-link.js";

/* A private progress link (release 73; plans/boards.md, "Release 73, a
   private progress link"). No account: a browser makes a link, keeps
   the key it is given, and only that key can update or withdraw it, as
   with a short link (73.2 A). The routes:

   GET /progress          { days }: how long a link lasts. Asked by the
                          page before it offers Make a link, so a service
                          from before release 73 (404) is told apart.
   POST /progress         { snapshot } -> { code, token, taken, expires }.
                          A new link under a random code, for LIFETIME_DAYS.
   GET /progress/:code    { snapshot, taken, expires }, or 404 "gone" when
                          the code is unknown, withdrawn or past its end.
                          Never cached, so Withdraw is felt at once.
   PUT /progress/:code    { token, snapshot } -> { code, taken, expires }:
                          Update with my latest stats; the days start
                          again (73.1).
   DELETE /progress/:code { token } -> 204: Withdraw, at once.

   What is kept, in full: the code, the SHA-256 of the key, the snapshot
   (social/progress-link.js, checkSnapshot: speed, accuracy, days
   practiced and the five weakest keys, and nothing else), the UTC day it
   was taken and the moment it ends. No account, no address, no handle,
   no name, no time of day. Nothing lists the links: the only way to one
   is its code. The hourly sweep deletes a link past its end
   (sweepProgressLinks); until then GET already treats it as gone.

   Every route is anonymous: no cookie or session is read, and the
   client address is used only as the rate limiter's key (SOCIAL_LIMIT),
   which forgets it within a minute. The writes need the site's origin,
   as every write here does. */

const MAX_BODY = 2048;

function randomCode(): string {
  /* Rejection sampling keeps every character equally likely: 248 is the
     largest multiple of 31 under 256. */
  const out: string[] = [];
  while (out.length < CODE_LENGTH) {
    for (const b of crypto.getRandomValues(new Uint8Array(CODE_LENGTH * 2))) {
      if (b < 248 && out.length < CODE_LENGTH) out.push(CODE_ALPHABET[b % 31]!);
    }
  }
  return out.join("");
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  const bytes = await readBodyCapped(request, MAX_BODY, "That is more than a progress link holds.");
  let body: unknown = null;
  try { body = JSON.parse(new TextDecoder().decode(bytes)); } catch { body = null; }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "bad_body", "That is not a progress link.");
  return body as Record<string, unknown>;
}

function snapshotOf(body: Record<string, unknown>) {
  const s = checkSnapshot(body.snapshot);
  if (!s) throw new HttpError(422, "bad_snapshot", "A progress link holds only speed, accuracy, days practiced and the weakest keys.");
  return s;
}

const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const endOf = (ms: number) => new Date(ms + LIFETIME_DAYS * DAY_MS).toISOString();

type Row = { token_hash: string; snapshot: string; taken: string; expires_at: string };

/* The link, or null when it is unknown or past its end. */
async function linkOf(env: Env, code: string): Promise<Row | null> {
  if (!CODE_RE.test(code)) return null;
  const row = await env.DB.prepare(
    `SELECT token_hash, snapshot, taken, expires_at FROM progress_links WHERE code = ?`,
  ).bind(code).first<Row>();
  if (!row || row.expires_at <= new Date().toISOString()) return null;
  return row;
}

const gone = () => new HttpError(404, "gone", "This link has ended.");

async function ownLink(env: Env, code: string, body: Record<string, unknown>): Promise<Row> {
  const token = typeof body.token === "string" ? body.token : "";
  if (!TOKEN_RE.test(token)) throw new HttpError(400, "bad_token", "That is not the key of a progress link.");
  const row = await linkOf(env, code);
  if (!row) throw gone();
  if (!timingSafeEqual(await sha256Hex(token), row.token_hash)) {
    throw new HttpError(403, "wrong_token", "This browser does not hold the key to that link.");
  }
  return row;
}

export async function about(request: Request, env: Env): Promise<Response> {
  return json({ days: LIFETIME_DAYS }, request, env);
}

export async function make(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const snapshot = snapshotOf(await readJson(request));
  const token = randomToken(32);
  const now = Date.now();
  const taken = utcDay(now);
  const expires = endOf(now);
  /* A code already in use is drawn again; with 31^12 codes this is a
     guard, not a path anyone takes. */
  for (let i = 0; i < 3; i++) {
    const code = randomCode();
    const r = await env.DB.prepare(
      `INSERT INTO progress_links (code, token_hash, snapshot, taken, expires_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (code) DO NOTHING`,
    ).bind(code, await sha256Hex(token), JSON.stringify(snapshot), taken, expires).run();
    if ((r.meta.changes ?? 0) === 1) {
      return json({ code, token, taken, expires: expires.slice(0, 10) }, request, env, { status: 201 });
    }
  }
  throw new HttpError(503, "busy", "The link could not be made. Try again.");
}

export async function read(request: Request, env: Env, code: string): Promise<Response> {
  await limitClient(env, request);
  const row = await linkOf(env, code);
  if (!row) throw gone();
  let snapshot: unknown = null;
  try { snapshot = JSON.parse(row.snapshot); } catch { snapshot = null; }
  const s = checkSnapshot(snapshot);
  if (!s) throw gone();
  return json({ snapshot: s, taken: row.taken, expires: row.expires_at.slice(0, 10) }, request, env, {
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

export async function update(request: Request, env: Env, code: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const body = await readJson(request);
  await ownLink(env, code, body);
  const snapshot = snapshotOf(body);
  const now = Date.now();
  const taken = utcDay(now);
  const expires = endOf(now);
  await env.DB.prepare(`UPDATE progress_links SET snapshot = ?, taken = ?, expires_at = ? WHERE code = ?`)
    .bind(JSON.stringify(snapshot), taken, expires, code).run();
  return json({ code, taken, expires: expires.slice(0, 10) }, request, env);
}

export async function withdraw(request: Request, env: Env, code: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  await ownLink(env, code, await readJson(request));
  await env.DB.prepare(`DELETE FROM progress_links WHERE code = ?`).bind(code).run();
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", ...corsHeaders(request, env) } });
}

/* The hourly sweep (sweep.ts): links past their end, a batch at a time. */
export async function sweepProgressLinks(env: Env, limit: number): Promise<number> {
  const r = await env.DB.prepare(
    `DELETE FROM progress_links WHERE code IN (SELECT code FROM progress_links WHERE expires_at <= ? LIMIT ?)`,
  ).bind(new Date().toISOString(), limit).run();
  return r.meta.changes ?? 0;
}
