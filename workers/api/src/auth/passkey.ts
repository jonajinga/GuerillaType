import { b64url, b64urlToBytes, hmacSha256, nowIso, randomToken, sha256Hex, timingSafeEqual } from "../crypto.js";
import { HttpError, assertTrustedOrigin, credentialedOrigins, json, readBodyCapped } from "../http.js";
import { requireUser } from "./session.js";
import { signInHere } from "./place.js";
import { secretOf } from "./state.js";
import { limit } from "./routes.js";
import type { Env } from "../env.js";

/* Passkeys (WebAuthn) as a sign-in method (release 28).

   The owner's decisions of 13 November 2026:
   - A passkey is ADDED by someone already signed in; it never makes an
     account. Every account keeps its email address, so the emailed link
     (or Google, or GitHub) is the way back when a device is lost. No
     recovery codes.
   - Any browser that supports passkeys may use one. Sign-in asks for no
     name (handles are generated, never typed): the browser offers the
     passkeys it holds for this site (a "discoverable" credential).
   - Up to ten per account, each named from the browser ("Chrome on
     Windows"), never typed.
   - The device is asked to confirm the person where it can (user
     verification "preferred"), and a key that cannot is not refused.

   WHAT IS VERIFIED. Written from the WebAuthn specification (W3C, Web
   Authentication Level 2, sections 7.1 and 7.2), on Web Crypto alone:
   no library and no nodejs_compat.
   - clientDataJSON: its type, that its challenge is one this Worker
     issued and has not expired or been used, and that its origin is the
     site's own.
   - authenticator data: the hash of the relying party id (the site's
     hostname), and the "user present" flag.
   - at sign-in, the signature over authenticator data and the hash of
     clientDataJSON, with the public key stored when the passkey was
     added; and the signature counter, which must rise when the
     authenticator keeps one.

   NO ATTESTATION. The site does not care what make of authenticator a
   person uses, so it asks for none ("attestation: none") and checks
   none. That also means the public key can be taken as the browser
   hands it over (getPublicKey(), SubjectPublicKeyInfo) rather than dug
   out of the CBOR in the attestation object: the person adding the key
   is signed in and is choosing the key for their own account, so there
   is nobody for them to deceive.

   CHALLENGES carry themselves, as the OAuth state does (state.ts): a
   random value, an expiry and an HMAC. Nothing is written when one is
   issued. When one is answered its hash is kept until it would have
   expired, so an answer cannot be replayed. */

export const MAX_PASSKEYS = 10;
const CHALLENGE_TTL_SECONDS = 300;
const BODY_MAX = 16 * 1024;
const ALGS = [-7, -257];

let ready: Promise<unknown> | null = null;
/* Migrations are applied by hand, so the tables are also made on first
   use (as src/totals does). */
function ensureTables(env: Env): Promise<unknown> {
  if (!ready) {
    ready = env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS passkeys (
        id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        public_key TEXT NOT NULL, alg INTEGER NOT NULL, counter INTEGER NOT NULL DEFAULT 0,
        name TEXT NOT NULL, created_at TEXT NOT NULL, last_used_at TEXT)`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_passkeys_user ON passkeys(user_id)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS passkey_used (id TEXT PRIMARY KEY, expires_at TEXT NOT NULL)`),
    ]).catch((e) => { ready = null; throw e; });
  }
  return ready;
}

/* The relying party id: the site's hostname. A passkey made for
   guerillatype.com works on the site and nowhere else. */
export const rpId = (env: Env) => new URL(env.APP_ORIGIN).hostname;

/* "Chrome on Windows", from the User-Agent header. Never typed, so there
   is nothing to moderate; "A passkey" when the header says nothing. */
export function passkeyName(ua: string | null): string {
  const s = ua ?? "";
  const os = /iPhone|iPod/.test(s) ? "iPhone" : /iPad/.test(s) ? "iPad" : /Android/.test(s) ? "Android"
    : /Windows/.test(s) ? "Windows" : /Mac OS X|Macintosh/.test(s) ? "Mac" : /CrOS/.test(s) ? "ChromeOS" : /Linux/.test(s) ? "Linux" : "";
  const browser = /Edg(e|A|iOS)?\//.test(s) ? "Edge" : /OPR\/|Opera/.test(s) ? "Opera" : /Firefox\/|FxiOS\//.test(s) ? "Firefox"
    : /Chrome\/|CriOS\//.test(s) ? "Chrome" : /Safari\//.test(s) ? "Safari" : "";
  if (browser && os) return `${browser} on ${os}`;
  return browser || os || "A passkey";
}

/* ── Challenges ───────────────────────────────────────────────────── */

type Purpose = "add" | "signin";

/* token = challenge.expiry.signature; the signature covers the purpose
   and, when adding, the account, so a challenge issued for one cannot
   be answered for another. */
export async function mintChallenge(env: Env, purpose: Purpose, userId = ""): Promise<{ challenge: string; token: string }> {
  const challenge = randomToken(32);
  const exp = Math.floor(Date.now() / 1000) + CHALLENGE_TTL_SECONDS;
  const sig = await hmacSha256(secretOf(env), `passkey|${purpose}|${userId}|${challenge}|${exp}`);
  return { challenge, token: `${challenge}.${exp}.${sig}` };
}

async function checkChallenge(env: Env, purpose: Purpose, userId: string, token: unknown): Promise<{ challenge: string; exp: number }> {
  const bad = () => new HttpError(400, "bad_challenge", "That took too long. Try again.");
  if (typeof token !== "string") throw bad();
  const [challenge, expRaw, sig] = token.split(".");
  const exp = Number(expRaw);
  if (!challenge || !sig || !Number.isInteger(exp)) throw bad();
  const want = await hmacSha256(secretOf(env), `passkey|${purpose}|${userId}|${challenge}|${exp}`);
  if (!timingSafeEqual(sig, want) || exp * 1000 <= Date.now()) throw bad();
  return { challenge, exp };
}

/* Claim a challenge: true the first time, false if it was used before. */
async function useChallenge(env: Env, challenge: string, exp: number): Promise<boolean> {
  const id = await sha256Hex(challenge);
  const res = await env.DB.batch([
    env.DB.prepare(`DELETE FROM passkey_used WHERE expires_at <= ?`).bind(nowIso()),
    env.DB.prepare(`INSERT INTO passkey_used (id, expires_at) VALUES (?, ?) ON CONFLICT (id) DO NOTHING`)
      .bind(id, new Date(exp * 1000).toISOString()),
  ]);
  return (res[1]?.meta?.changes ?? 0) === 1;
}

/* ── The pieces of an answer ──────────────────────────────────────── */

const bytesOf = (v: unknown, what: string): Uint8Array => {
  if (typeof v !== "string" || !v || v.length > 8192 || !/^[A-Za-z0-9_-]+$/.test(v)) throw new HttpError(400, "bad_request", `Missing ${what}.`);
  try { return b64urlToBytes(v); } catch { throw new HttpError(400, "bad_request", `Missing ${what}.`); }
};
const sha256 = async (b: Uint8Array) => new Uint8Array(await crypto.subtle.digest("SHA-256", b));
const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);

/* clientDataJSON, as the browser wrote it. */
function checkClientData(env: Env, raw: Uint8Array, type: "webauthn.create" | "webauthn.get", challenge: string): void {
  let c: any;
  try { c = JSON.parse(new TextDecoder().decode(raw)); } catch { throw new HttpError(400, "bad_request", "The passkey's answer could not be read."); }
  if (!c || c.type !== type) throw new HttpError(400, "bad_request", "The passkey's answer was of the wrong kind.");
  if (typeof c.challenge !== "string" || !timingSafeEqual(c.challenge, challenge)) throw new HttpError(400, "bad_challenge", "That took too long. Try again.");
  if (typeof c.origin !== "string" || !credentialedOrigins(env).includes(c.origin)) throw new HttpError(403, "forbidden_origin", "The passkey was used on another site.");
  if (c.crossOrigin === true) throw new HttpError(403, "forbidden_origin", "The passkey was used inside another site's page.");
}

export interface AuthData { flags: number; counter: number; credentialId: Uint8Array | null }

/* Authenticator data (WebAuthn, section 6.1): 32 bytes of relying party
   id hash, one of flags, four of counter; then, when a credential was
   made, 16 of AAGUID, two of length and the credential id. */
export async function parseAuthData(env: Env, a: Uint8Array): Promise<AuthData> {
  if (a.length < 37) throw new HttpError(400, "bad_request", "The passkey's answer was too short.");
  const want = await sha256(new TextEncoder().encode(rpId(env)));
  if (!same(a.subarray(0, 32), want)) throw new HttpError(403, "forbidden_origin", "The passkey belongs to another site.");
  const flags = a[32]!;
  if (!(flags & 0x01)) throw new HttpError(400, "bad_request", "The passkey did not confirm that you were there.");
  const counter = ((a[33]! << 24) | (a[34]! << 16) | (a[35]! << 8) | a[36]!) >>> 0;
  let credentialId: Uint8Array | null = null;
  if (flags & 0x40) {
    if (a.length < 55) throw new HttpError(400, "bad_request", "The passkey's answer was too short.");
    const len = (a[53]! << 8) | a[54]!;
    if (len < 1 || len > 1023 || a.length < 55 + len) throw new HttpError(400, "bad_request", "The passkey's answer was too short.");
    credentialId = a.subarray(55, 55 + len);
  }
  return { flags, counter, credentialId };
}

/* An ECDSA signature arrives in DER (two INTEGERs in a SEQUENCE); Web
   Crypto wants r and s side by side, 32 bytes each. */
export function derToRaw(der: Uint8Array): Uint8Array {
  const bad = () => new HttpError(400, "bad_signature", "The passkey's signature could not be read.");
  let at = 0;
  const byte = () => { if (at >= der.length) throw bad(); return der[at++]!; };
  const len = () => { const b = byte(); if (b < 0x80) return b; if (b === 0x81) return byte(); throw bad(); };
  if (byte() !== 0x30) throw bad();
  len();
  const out = new Uint8Array(64);
  for (let part = 0; part < 2; part++) {
    if (byte() !== 0x02) throw bad();
    let n = len();
    if (at + n > der.length) throw bad();
    while (n > 32 && der[at] === 0) { at++; n--; }
    if (n > 32) throw bad();
    out.set(der.subarray(at, at + n), part * 32 + (32 - n));
    at += n;
  }
  return out;
}

async function importKey(alg: number, spki: Uint8Array): Promise<CryptoKey> {
  try {
    if (alg === -7) return await crypto.subtle.importKey("spki", spki, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    if (alg === -257) return await crypto.subtle.importKey("spki", spki, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  } catch { /* falls through */ }
  throw new HttpError(400, "bad_key", "This kind of passkey is not supported.");
}

async function verifySignature(alg: number, spki: Uint8Array, signature: Uint8Array, signed: Uint8Array): Promise<boolean> {
  const key = await importKey(alg, spki);
  if (alg === -7) return crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, derToRaw(signature), signed);
  return crypto.subtle.verify({ name: "RSASSA-PKCS1-v1_5" }, key, signature, signed);
}

async function body(request: Request): Promise<any> {
  const raw = await readBodyCapped(request, BODY_MAX, "That request is too large.");
  try { const v = JSON.parse(new TextDecoder().decode(raw)); if (v && typeof v === "object") return v; } catch { /* below */ }
  throw new HttpError(400, "bad_request", "The request could not be read.");
}

const listFor = async (env: Env, userId: string) => {
  const r = await env.DB.prepare(`SELECT id, name, created_at, last_used_at FROM passkeys WHERE user_id = ? ORDER BY created_at`)
    .bind(userId).all<{ id: string; name: string; created_at: string; last_used_at: string | null }>();
  return (r.results ?? []).map((p) => ({ id: p.id, name: p.name, createdAt: p.created_at, lastUsedAt: p.last_used_at }));
};

/* ── Routes ───────────────────────────────────────────────────────── */

/* GET /auth/passkeys -- the account's passkeys, for the Account card. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await ensureTables(env);
  return json({ passkeys: await listFor(env, user.id), max: MAX_PASSKEYS }, request, env);
}

/* POST /auth/passkeys/options -- what the browser needs to make one. */
export async function addOptions(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const { user } = await requireUser(request, env, ctx);
  await ensureTables(env);
  const have = await listFor(env, user.id);
  if (have.length >= MAX_PASSKEYS) throw new HttpError(409, "too_many", `An account holds at most ${MAX_PASSKEYS} passkeys. Remove one to add another.`);
  const { challenge, token } = await mintChallenge(env, "add", user.id);
  return json({
    token,
    publicKey: {
      challenge,
      rp: { id: rpId(env), name: "GuerillaType" },
      /* The handle names the passkey in the browser's own list. The id
         is the account's, which the browser hands back at sign-in. */
      user: { id: b64url(new TextEncoder().encode(user.id)), name: user.handle, displayName: user.handle },
      pubKeyCredParams: ALGS.map((alg) => ({ type: "public-key", alg })),
      authenticatorSelection: { residentKey: "required", requireResidentKey: true, userVerification: "preferred" },
      excludeCredentials: have.map((p) => ({ type: "public-key", id: p.id })),
      attestation: "none",
      timeout: CHALLENGE_TTL_SECONDS * 1000,
    },
  }, request, env);
}

/* POST /auth/passkeys -- keep the passkey the browser just made.
   { token, id, clientDataJSON, authenticatorData, publicKey, alg } */
export async function add(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const { user } = await requireUser(request, env, ctx);
  await ensureTables(env);
  const b = await body(request);
  const { challenge, exp } = await checkChallenge(env, "add", user.id, b.token);
  checkClientData(env, bytesOf(b.clientDataJSON, "the passkey's answer"), "webauthn.create", challenge);
  const auth = await parseAuthData(env, bytesOf(b.authenticatorData, "the passkey's answer"));
  const id = bytesOf(b.id, "the passkey's id");
  if (!auth.credentialId || !same(auth.credentialId, id)) throw new HttpError(400, "bad_request", "The passkey's answer did not match its id.");
  const alg = Number(b.alg);
  if (!ALGS.includes(alg)) throw new HttpError(400, "bad_key", "This kind of passkey is not supported.");
  const spki = bytesOf(b.publicKey, "the passkey's key");
  await importKey(alg, spki);
  if (!(await useChallenge(env, challenge, exp))) throw new HttpError(400, "bad_challenge", "That took too long. Try again.");

  /* The limit is checked in the same statement that inserts, so two
     requests at once cannot both be the tenth. */
  const res = await env.DB.prepare(
    `INSERT INTO passkeys (id, user_id, public_key, alg, counter, name, created_at)
     SELECT ?, ?, ?, ?, ?, ?, ?
      WHERE (SELECT COUNT(*) FROM passkeys WHERE user_id = ?) < ?
     ON CONFLICT (id) DO NOTHING`,
  ).bind(b64url(id), user.id, b64url(spki), alg, auth.counter, passkeyName(request.headers.get("User-Agent")), nowIso(), user.id, MAX_PASSKEYS).run();
  if ((res.meta?.changes ?? 0) !== 1) {
    const have = await listFor(env, user.id);
    if (have.length >= MAX_PASSKEYS) throw new HttpError(409, "too_many", `An account holds at most ${MAX_PASSKEYS} passkeys. Remove one to add another.`);
    throw new HttpError(409, "exists", "That passkey is already on an account.");
  }
  return json({ passkeys: await listFor(env, user.id), max: MAX_PASSKEYS }, request, env);
}

/* DELETE /auth/passkeys/:id -- remove one, for good. */
export async function remove(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await ensureTables(env);
  await env.DB.prepare(`DELETE FROM passkeys WHERE id = ? AND user_id = ?`).bind(id, user.id).run();
  return json({ passkeys: await listFor(env, user.id), max: MAX_PASSKEYS }, request, env);
}

/* POST /auth/passkey/options -- what the browser needs to sign in. No
   session, no name: the browser offers the passkeys it holds. */
export async function signInOptions(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const { challenge, token } = await mintChallenge(env, "signin");
  /* To open a place put away (place.ts) the device must check the person,
     by finger, face, or its own number, and not only that one is there. */
  const verify = new URL(request.url).searchParams.get("verify") === "1";
  return json({ token, publicKey: { challenge, rpId: rpId(env), userVerification: verify ? "required" : "preferred", timeout: CHALLENGE_TTL_SECONDS * 1000 } }, request, env);
}

/* POST /auth/passkey -- sign in.
   { token, id, clientDataJSON, authenticatorData, signature } */
export async function signIn(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  await ensureTables(env);
  const b = await body(request);
  const { challenge, exp } = await checkChallenge(env, "signin", "", b.token);
  const clientData = bytesOf(b.clientDataJSON, "the passkey's answer");
  checkClientData(env, clientData, "webauthn.get", challenge);
  const authBytes = bytesOf(b.authenticatorData, "the passkey's answer");
  const auth = await parseAuthData(env, authBytes);
  const id = b64url(bytesOf(b.id, "the passkey's id"));
  const signature = bytesOf(b.signature, "the passkey's signature");

  /* One answer for every way this can fail from here on, so the reply
     never says whether a passkey is known. */
  const refuse = () => new HttpError(401, "passkey_refused", "That passkey is not on an account here. Sign in another way, then add it in Settings.");
  const row = await env.DB.prepare(`SELECT id, user_id, public_key, alg, counter FROM passkeys WHERE id = ?`)
    .bind(id).first<{ id: string; user_id: string; public_key: string; alg: number; counter: number }>();
  if (!row) throw refuse();
  const signed = new Uint8Array(authBytes.length + 32);
  signed.set(authBytes, 0);
  signed.set(await sha256(clientData), authBytes.length);
  let ok = false;
  try { ok = await verifySignature(row.alg, b64urlToBytes(row.public_key), signature, signed); } catch { ok = false; }
  if (!ok) throw refuse();
  /* A counter that does not rise means the key was copied. Many
     passkeys keep none (always 0), which is allowed. */
  if ((auth.counter !== 0 || row.counter !== 0) && auth.counter <= row.counter) throw refuse();
  if (!(await useChallenge(env, challenge, exp))) throw new HttpError(400, "bad_challenge", "That took too long. Try again.");

  await env.DB.prepare(`UPDATE passkeys SET counter = ?, last_used_at = ? WHERE id = ?`).bind(auth.counter, nowIso(), row.id).run();
  const { away, cookies } = await signInHere(env, request, row.user_id, !!(auth.flags & 0x04), b.place === true);
  if (away) throw new HttpError(403, "not_verified", "This passkey did not check who you are. Use another way.");
  const res = json({ ok: true }, request, env);
  for (const c of cookies) res.headers.append("Set-Cookie", c);
  return res;
}
