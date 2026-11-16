import { b64url, b64urlToBytes } from "../crypto.js";

/* Web Push, written here with WebCrypto alone (release 78): no package,
   no outside service but the browser maker's own push service, which
   carries the message to the device and cannot read it.

   - The application server's identity, VAPID (RFC 8292): a JWT signed
     with ES256 by the key pair the owner sets as secrets
     (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY; scripts/push-keys.mjs makes
     one), sent as `Authorization: vapid t=<jwt>, k=<public key>`.
   - The message, encrypted for the one device that subscribed (RFC 8291,
     with the aes128gcm content coding of RFC 8188): an ephemeral ECDH
     key pair and a random salt per message, the device's own public key
     (p256dh) and authentication secret (auth), HKDF with SHA-256, and
     AES-128-GCM in a single record.

   Keys travel as base64url without padding: a public key is the 65-byte
   uncompressed point, a private key the 32-byte scalar. */

const enc = new TextEncoder();

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

async function hmac(key: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}

/* HKDF (RFC 5869) with SHA-256, for one block of output at most, which
   is all RFC 8291 needs. */
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, length: number): Promise<Uint8Array> {
  const prk = await hmac(salt, ikm);
  return (await hmac(prk, concat(info, new Uint8Array([1])))).slice(0, length);
}

/* A P-256 public key: 65 bytes, uncompressed. */
export function isPublicKey(bytes: Uint8Array): boolean {
  return bytes.length === 65 && bytes[0] === 4;
}

function jwkOf(publicKey: Uint8Array, privateKey?: Uint8Array): JsonWebKey {
  const jwk: JsonWebKey = { kty: "EC", crv: "P-256", x: b64url(publicKey.slice(1, 33)), y: b64url(publicKey.slice(33, 65)), ext: true };
  if (privateKey) jwk.d = b64url(privateKey);
  return jwk;
}

/* ---- RFC 8291 and RFC 8188: the message, encrypted for one device ---- */

export const RECORD_SIZE = 4096;

export type Encrypted = { body: Uint8Array; salt: Uint8Array; serverPublicKey: Uint8Array };

/* Encrypt `plaintext` for the device whose keys are `p256dh` and `auth`.
   `fixed` gives the salt and the server's key pair instead of fresh
   random ones: for the RFC's own test vector only. */
export async function encrypt(
  plaintext: Uint8Array, p256dh: Uint8Array, auth: Uint8Array,
  fixed?: { salt: Uint8Array; publicKey: Uint8Array; privateKey: Uint8Array },
): Promise<Encrypted> {
  if (!isPublicKey(p256dh)) throw new Error("webpush: the device's key is not a P-256 public key");
  if (auth.length !== 16) throw new Error("webpush: the device's secret is not 16 bytes");
  /* One record, so the plaintext, its delimiter and the tag fit in it. */
  if (plaintext.length > RECORD_SIZE - 86 - 17) throw new Error("webpush: the message is too long");

  let asPrivate: CryptoKey, asPublic: Uint8Array;
  if (fixed) {
    asPrivate = await crypto.subtle.importKey("jwk", jwkOf(fixed.publicKey, fixed.privateKey), { name: "ECDH", namedCurve: "P-256" }, false, ["deriveBits"]);
    asPublic = fixed.publicKey;
  } else {
    const pair = (await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"])) as CryptoKeyPair;
    asPrivate = pair.privateKey;
    asPublic = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  }
  const salt = fixed ? fixed.salt : crypto.getRandomValues(new Uint8Array(16));

  const uaPublic = await crypto.subtle.importKey("raw", p256dh, { name: "ECDH", namedCurve: "P-256" }, false, []);
  /* "public" is the name WebCrypto reads; the Workers types call it $public. */
  const ecdh = { name: "ECDH", public: uaPublic } as unknown as SubtleCryptoDeriveKeyAlgorithm;
  const ecdhSecret = new Uint8Array(await crypto.subtle.deriveBits(ecdh, asPrivate, 256));

  /* RFC 8291, section 3.4: the input keying material, from the shared
     secret and the device's authentication secret. */
  const keyInfo = concat(enc.encode("WebPush: info\0"), p256dh, asPublic);
  const ikm = await hkdf(auth, ecdhSecret, keyInfo, 32);
  /* RFC 8188, section 2.2 and 2.3: the content key and the nonce. */
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);

  /* The last (and only) record ends with the delimiter 2 and no padding. */
  const key = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["encrypt"]);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce, tagLength: 128 }, key, concat(plaintext, new Uint8Array([2]))));

  /* The header: salt, record size, the key id's length and the key id,
     which is the server's ephemeral public key. */
  const header = new Uint8Array(16 + 4 + 1 + asPublic.length);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, RECORD_SIZE);
  header[20] = asPublic.length;
  header.set(asPublic, 21);
  return { body: concat(header, sealed), salt, serverPublicKey: asPublic };
}

/* ---- RFC 8292: the application server's signature ---- */

/* `Authorization: vapid t=..., k=...` for a push service's origin.
   The token lasts 12 hours (the RFC allows 24 at most). */
export async function vapidHeader(
  audience: string, subject: string, publicKey: string, privateKey: string, now = Date.now(),
): Promise<string> {
  const pub = b64urlToBytes(publicKey);
  const priv = b64urlToBytes(privateKey);
  if (!isPublicKey(pub) || priv.length !== 32) throw new Error("webpush: the VAPID keys are not a P-256 key pair");
  const key = await crypto.subtle.importKey("jwk", jwkOf(pub, priv), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const head = b64url(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = b64url(enc.encode(JSON.stringify({ aud: audience, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject })));
  const input = `${head}.${claims}`;
  /* WebCrypto's ECDSA signature is r and s, 32 bytes each: the JWS form. */
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(input)));
  return `vapid t=${input}.${b64url(sig)}, k=${publicKey}`;
}

/* Whether a public and a private key are a pair: sign and verify once. */
export async function keysMatch(publicKey: string, privateKey: string): Promise<boolean> {
  try {
    const pub = b64urlToBytes(publicKey);
    const header = await vapidHeader("https://example.invalid", "https://example.invalid/", publicKey, privateKey);
    const token = /t=([^,]+)/.exec(header)![1]!;
    const [h, c, s] = token.split(".");
    const verify = await crypto.subtle.importKey("jwk", jwkOf(pub), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, verify, b64urlToBytes(s!), enc.encode(`${h}.${c}`));
  } catch {
    return false;
  }
}
