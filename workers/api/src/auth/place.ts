import { DAY_MS, isoIn, nowIso, sha256Hex } from "../crypto.js";
import { HttpError, assertTrustedOrigin, json, readBodyCapped } from "../http.js";
import { isDev, type Env } from "../env.js";
import { listIdentities } from "../db.js";
import { clearCookie, mintSession, readCookie, readSessionToken, requireUser, sessionCookie } from "./session.js";
import { passkeyName } from "./passkey.js";
import { limit } from "./routes.js";
import { dropSessionDevice, ensurePushTable } from "../push/store.js";

/* An adult's place on a shared computer, put away while somebody else
   types there (plans/families.md, "The lock"; migration 0126).

   PUTTING IT AWAY takes the sign-in's row out of sessions and marks its
   row in `places`. So no account address knows anything new and none can
   forget to ask: a place that is put away has no session, and every one
   of them answers 401. The token moves from the session's cookie to a
   second one the page cannot read either, which only the addresses below
   and a sign-in look at.

   WHAT OPENS IT, each proving the person and not the computer:
   - a passkey that says it verified the person (its "user verified" flag);
   - the six numbers. They never come here. The browser makes a secret
     from them and a salt it keeps, and this service holds that secret's
     hash. The browser keeps no hash, so nothing on the computer can say
     whether a guess is right: only this service can, five times.
   - a link by email;
   - the person's own press on another device where they are signed in,
     good for a quarter of an hour.
   Google or GitHub may sign in without asking anyone anything, so on this
   computer they prove nothing, and the place stays put away.

   IT STAYS PUT AWAY however long that is. The row does not expire with
   the sign-in, and signing out elsewhere does not touch it. The person may
   end it from another device, and the sweep deletes it a year after it was
   put away. Neither opens anything: the browser keeps the place closed,
   and with no row left to open, takes only a sign-in that is a proof. */

export const MAX_TRIES = 5;
const KEEP_MS = 365 * DAY_MS;        // how long a place put away is remembered
const LET_IN_MS = 15 * 60 * 1000;
const KEEP_DAYS = 400;               // the longest a browser keeps a cookie
const MAX_HERE = 4;                  // places put away in one browser
const TRY_MS = 600;                  // what a try costs, right or wrong
const SECRET = /^[A-Za-z0-9_-]{43}$/;

let ready: Promise<unknown> | null = null;
export function ensurePlaces(env: Env): Promise<unknown> {
  if (!ready) {
    ready = env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS places (
        id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        browser TEXT NOT NULL, put_away_at TEXT, tries INTEGER NOT NULL DEFAULT 0,
        lock_hash TEXT, let_in_at TEXT) WITHOUT ROWID`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_places_user ON places(user_id)`),
    ]).catch((e) => { ready = null; throw e; });
  }
  return ready;
}

interface Row { id: string; user_id: string; browser: string; put_away_at: string | null; tries: number; lock_hash: string | null; let_in_at: string | null }

const nameOf = (request: Request) => { const n = passkeyName(request.headers.get("User-Agent")); return n === "A passkey" ? "A browser" : n; };

/* What a page calls a place: the start of its id, which opens nothing. */
export const refOf = (id: string) => id.slice(0, 16);

/* ── The second cookie: the tokens of the places put away here ────── */

const awayName = (env: Env) => (isDev(env) ? "gt_away" : "__Host-gt_away");

export function awayTokens(request: Request, env: Env): string[] {
  return (readCookie(request, awayName(env)) ?? "").split(".").filter((t) => SECRET.test(t)).slice(0, MAX_HERE);
}

export function awayCookie(env: Env, tokens: string[]): string {
  const parts = [`${awayName(env)}=${tokens.join(".")}`, "Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${tokens.length ? KEEP_DAYS * 86400 : 0}`];
  if (!isDev(env)) parts.push("Secure");
  return parts.join("; ");
}

/* The places put away in this browser, each with its token. A token has no
   row once its place was ended, or forgotten, or its account deleted. */
async function here(request: Request, env: Env): Promise<{ token: string; id: string; row: (Row & { handle: string }) | null }[]> {
  const tokens = awayTokens(request, env);
  if (!tokens.length) return [];
  await ensurePlaces(env);
  const ids = await Promise.all(tokens.map(sha256Hex));
  const r = await env.DB.prepare(
    `SELECT p.*, u.handle FROM places p JOIN users u ON u.id = p.user_id WHERE p.id IN (${ids.map(() => "?").join(", ")})`,
  ).bind(...ids).all<Row & { handle: string }>();
  const byId = new Map((r.results ?? []).map((x) => [x.id, x]));
  return tokens.map((token, i) => ({ token, id: ids[i]!, row: byId.get(ids[i]!) ?? null }));
}

/* How an account comes back if its numbers are forgotten: a passkey, or
   an address that a link from this service has already reached, which is
   what an "email" identity is. */
async function waysBack(env: Env, userId: string): Promise<{ passkey: boolean; email: boolean }> {
  const p = await env.DB.prepare(`SELECT 1 FROM passkeys WHERE user_id = ? LIMIT 1`).bind(userId).first().catch(() => null);
  return { passkey: !!p, email: (await listIdentities(env, userId)).includes("email") };
}

/* ── Signing in, on a computer that may have a place put away ─────── */

/* Every way of signing in ends here. `proof`: this one proved who the
   person is, and not only that the computer knows them.

   With this account put away here, a proof opens its place and anything
   less leaves it so, with no session made. Otherwise it is a plain
   sign-in, and someone else's place stays as it is. `asked`: it came
   from the page that opens a place, so a proof is noted even where this
   service has no place put away (the sign-in had already ended when it
   was), and the page can tell a proof from a mere sign-in. */
export async function signInHere(env: Env, request: Request, userId: string, proof: boolean, asked = false): Promise<{ away: boolean; cookies: string[] }> {
  const places = await here(request, env);
  const mine = places.filter((p) => p.row && p.row.user_id === userId && p.row.put_away_at);
  if (mine.length && !proof) return { away: true, cookies: [] };
  const { token, expiresAt } = await mintSession(env, userId, request.headers.get("User-Agent"));
  const cookies = [sessionCookie(env, token, expiresAt)];
  const id = await sha256Hex(token);
  if (mine.length) {
    await moveTo(env, mine[0]!.id, id);
    cookies.push(awayCookie(env, places.filter((p) => !mine.includes(p)).map((p) => p.token)));
  } else {
    /* The six numbers set for this browser stay its numbers. */
    const old = readSessionToken(request, env);
    if (old) await env.DB.prepare(`UPDATE places SET id = ? WHERE id = ? AND user_id = ? AND put_away_at IS NULL`).bind(id, await sha256Hex(old), userId).run().catch(() => {});
    if (asked && proof) {
      if (places.some((p) => !p.row)) cookies.push(awayCookie(env, places.filter((p) => p.row).map((p) => p.token)));
      await ensurePlaces(env);
      await env.DB.prepare(`INSERT INTO places (id, user_id, browser) VALUES (?, ?, ?) ON CONFLICT (id) DO NOTHING`).bind(id, userId, nameOf(request)).run();
    }
  }
  return { away: false, cookies };
}

/* A place opened: its row follows the new sign-in. Numbers that were
   guessed at five times are finished with, and new ones are to be chosen. */
const moveTo = (env: Env, from: string, to: string) => env.DB.prepare(
  `UPDATE places SET id = ?2, put_away_at = NULL, let_in_at = NULL,
          lock_hash = CASE WHEN tries >= ${MAX_TRIES} THEN NULL ELSE lock_hash END, tries = 0
    WHERE id = ?1`).bind(from, to).run();

/* ── Routes ───────────────────────────────────────────────────────── */

async function bodyOf(request: Request): Promise<any> {
  const raw = await readBodyCapped(request, 512, "That request is too large.");
  try { const v = JSON.parse(new TextDecoder().decode(raw)); if (v && typeof v === "object") return v; } catch { /* below */ }
  throw new HttpError(400, "bad_request", "The request could not be read.");
}
const secretOfBody = (v: unknown): string => {
  if (typeof v !== "string" || !SECRET.test(v)) throw new HttpError(400, "bad_request", "The request could not be read.");
  return v;
};
const letIn = (row: Row) => !!row.let_in_at && Date.parse(row.let_in_at) + LET_IN_MS > Date.now();

/* GET /auth/place -> { away: [...], here: { user, ways, numbers, open } |
   null }: what this browser has put away, and, signed in, how the open
   account could come back. `open`: this sign-in came with a proof on the
   page that opens a place, or its numbers are set, which is what having a
   row says. */
export async function state(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await limit(env, request);
  await ensurePlaces(env);
  const places = await here(request, env);
  const away = [];
  for (const { row } of places) {
    if (!row) continue;
    away.push({
      ref: refOf(row.id), user: row.user_id, handle: row.handle, since: row.put_away_at,
      left: row.lock_hash ? Math.max(0, MAX_TRIES - row.tries) : null, letIn: letIn(row), ways: await waysBack(env, row.user_id),
    });
  }
  let now = null;
  const token = readSessionToken(request, env);
  if (token) {
    const s = await requireUser(request, env, ctx).catch(() => null);
    if (s) {
      const row = await env.DB.prepare(`SELECT lock_hash FROM places WHERE id = ?`).bind(await sha256Hex(token)).first<{ lock_hash: string | null }>();
      now = { user: s.user.id, ways: await waysBack(env, s.user.id), numbers: !!row?.lock_hash, open: !!row };
    }
  }
  return json({ away, here: now }, request, env);
}

/* PUT /auth/place/numbers { secret } -> { ok }: this browser's numbers. */
export async function setNumbers(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const { user } = await requireUser(request, env, ctx);
  const secret = secretOfBody((await bodyOf(request)).secret);
  await wayBackOr(env, user.id);
  await ensurePlaces(env);
  await env.DB.prepare(
    `INSERT INTO places (id, user_id, browser, lock_hash) VALUES (?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET lock_hash = excluded.lock_hash, tries = 0`,
  ).bind(await sha256Hex(readSessionToken(request, env)!), user.id, nameOf(request), await sha256Hex(secret)).run();
  return json({ ok: true }, request, env);
}

async function wayBackOr(env: Env, userId: string): Promise<void> {
  const w = await waysBack(env, userId);
  if (!w.passkey && !w.email) throw new HttpError(409, "no_way_back", "Add a passkey, or sign in once with a link by email, so that you can always come back.");
}

/* POST /auth/place/away -> { ref }: puts this sign-in's place away. */
export async function putAway(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const { user } = await requireUser(request, env, ctx);
  await wayBackOr(env, user.id);
  const others = await here(request, env);
  if (others.length >= MAX_HERE) throw new HttpError(409, "too_many", `A browser keeps up to ${MAX_HERE} places put away. Open one first.`);
  await ensurePlaces(env);
  await ensurePushTable(env);
  const token = readSessionToken(request, env)!, id = await sha256Hex(token);
  /* This device's notices would be shown to whoever is here now. */
  await dropSessionDevice(env, id);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO places (id, user_id, browser, put_away_at) VALUES (?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET put_away_at = excluded.put_away_at, let_in_at = NULL`,
    ).bind(id, user.id, nameOf(request), nowIso()),
    env.DB.prepare(`DELETE FROM sessions WHERE id = ?`).bind(id),
  ]);
  const res = json({ ref: refOf(id) }, request, env, { headers: { "Set-Cookie": clearCookie(env) } });
  res.headers.append("Set-Cookie", awayCookie(env, [token, ...others.filter((p) => p.row).map((p) => p.token)]));
  return res;
}

/* POST /auth/place/open { ref, secret? } -> { ok } with a new sign-in, or
   { left }: the six numbers, or nothing where the person has let it in
   from another device. Each try is counted by the one statement that
   judges it, so tries in two tabs are two tries, and takes as long
   whatever the answer. */
export async function open(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const b = await bodyOf(request);
  const places = await here(request, env);
  const one = places.find((p) => p.row && p.row.put_away_at && refOf(p.id) === b.ref);
  if (!one) throw new HttpError(404, "not_found", "That place is not put away in this browser.");
  const work = async (): Promise<Response> => {
    let ok = letIn(one.row!), left: number | null = null;
    if (!ok) {
      const hash = await sha256Hex(secretOfBody(b.secret));
      const r = await env.DB.prepare(
        `UPDATE places SET tries = CASE WHEN lock_hash = ?2 THEN 0 ELSE tries + 1 END
          WHERE id = ?1 AND put_away_at IS NOT NULL AND lock_hash IS NOT NULL AND tries < ${MAX_TRIES}
        RETURNING tries, lock_hash = ?2 AS ok`,
      ).bind(one.id, hash).first<{ tries: number; ok: number }>();
      ok = !!r?.ok;
      left = r ? MAX_TRIES - r.tries : 0;
    }
    if (!ok) return json({ left }, request, env, { status: 403 });
    const { cookies } = await signInHere(env, request, one.row!.user_id, true);
    const res = json({ ok: true }, request, env);
    for (const c of cookies) res.headers.append("Set-Cookie", c);
    return res;
  };
  const [res] = await Promise.all([work(), b.secret === undefined ? null : new Promise((r) => setTimeout(r, TRY_MS))]);
  return res;
}

/* The address of the account a request names, for the link by email
   (email.ts, mailPlace). */
export async function mailable(request: Request, env: Env): Promise<string> {
  const { ref } = await bodyOf(request);
  const one = (await here(request, env)).find((p) => p.row && p.row.put_away_at && refOf(p.id) === ref);
  const u = one && await env.DB.prepare(`SELECT email FROM users WHERE id = ?`).bind(one.row!.user_id).first<{ email: string }>();
  if (!u) throw new HttpError(404, "not_found", "That place is not put away in this browser.");
  return u.email;
}

/* GET /auth/places -> { places: [{ ref, browser, since }] }: where this
   account is put away, for You, Account, on a device where it is open. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await ensurePlaces(env);
  const r = await env.DB.prepare(`SELECT * FROM places WHERE user_id = ? AND put_away_at IS NOT NULL ORDER BY put_away_at DESC LIMIT 20`).bind(user.id).all<Row>();
  return json({ places: (r.results ?? []).map((p) => ({ ref: refOf(p.id), browser: p.browser, since: p.put_away_at, letIn: letIn(p) })) }, request, env);
}

/* POST /auth/places/let-in { ref } -> { ok, until }: that computer may
   open the place without the numbers, for a quarter of an hour. */
export async function letItIn(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const { user } = await requireUser(request, env, ctx);
  const { ref } = await bodyOf(request);
  if (typeof ref !== "string" || !/^[0-9a-f]{16}$/.test(ref)) throw new HttpError(400, "bad_request", "The request could not be read.");
  await ensurePlaces(env);
  const done = await env.DB.prepare(`UPDATE places SET let_in_at = ? WHERE user_id = ? AND substr(id, 1, 16) = ? AND put_away_at IS NOT NULL`)
    .bind(nowIso(), user.id, ref).run();
  if (!done.meta.changes) throw new HttpError(404, "not_found", "That place is open already.");
  return json({ ok: true, until: isoIn(LET_IN_MS) }, request, env);
}

/* POST /auth/places/end { ref } -> { ok }: this account is no longer put
   away there. That browser keeps the place closed all the same. */
export async function end(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const { user } = await requireUser(request, env, ctx);
  const { ref } = await bodyOf(request);
  if (typeof ref !== "string" || !/^[0-9a-f]{16}$/.test(ref)) throw new HttpError(400, "bad_request", "The request could not be read.");
  await ensurePlaces(env);
  await env.DB.prepare(`DELETE FROM places WHERE user_id = ? AND substr(id, 1, 16) = ? AND put_away_at IS NOT NULL`).bind(user.id, ref).run();
  return json({ ok: true }, request, env);
}

/* The hourly sweep: the numbers of a sign-in that has ended with its
   place open, and a place put away a year ago. */
export async function sweepPlaces(env: Env): Promise<void> {
  await ensurePlaces(env);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM places WHERE put_away_at IS NULL AND id NOT IN (SELECT id FROM sessions)`),
    env.DB.prepare(`DELETE FROM places WHERE put_away_at < ?`).bind(isoIn(-KEEP_MS)),
  ]);
}
