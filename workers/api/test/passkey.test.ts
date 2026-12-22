import { SELF, env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { resolveUser } from "../src/db.js";
import { mintSession } from "../src/auth/session.js";
import { b64url, b64urlToBytes } from "../src/crypto.js";
import { derToRaw, passkeyName, MAX_PASSKEYS } from "../src/auth/passkey.js";

/* Passkeys (src/auth/passkey.ts; release 28). A stand-in authenticator
   made with Web Crypto: a P-256 key, authenticator data and clientDataJSON
   as a browser writes them, and a DER signature. */

const ORIGIN = "https://guerillatype.com";
const RP = "guerillatype.com";
const enc = new TextEncoder();
const sha = async (b: Uint8Array) => new Uint8Array(await crypto.subtle.digest("SHA-256", b));
const cat = (...parts: Uint8Array[]) => { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; } return out; };

function rawToDer(raw: Uint8Array): Uint8Array {
  const int = (b: Uint8Array) => { let i = 0; while (i < b.length - 1 && b[i] === 0) i++; let v = b.subarray(i); if (v[0]! & 0x80) v = cat(new Uint8Array([0]), v); return cat(new Uint8Array([0x02, v.length]), v); };
  const r = int(raw.subarray(0, 32)), s = int(raw.subarray(32));
  return cat(new Uint8Array([0x30, r.length + s.length]), r, s);
}

async function authenticator(rp = RP) {
  const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
  const spki = new Uint8Array(await crypto.subtle.exportKey("spki", keys.publicKey) as ArrayBuffer);
  const id = crypto.getRandomValues(new Uint8Array(32));
  let counter = 0;
  const authData = async (attested: boolean, flags = 0x05) => {
    const head = cat(await sha(enc.encode(rp)), new Uint8Array([flags | (attested ? 0x40 : 0)]), new Uint8Array([0, 0, (counter >> 8) & 255, counter & 255]));
    return attested ? cat(head, new Uint8Array(16), new Uint8Array([0, id.length]), id, new Uint8Array([0xa5, 1, 2, 3])) : head;
  };
  const clientData = (type: string, challenge: string, origin = ORIGIN) => enc.encode(JSON.stringify({ type, challenge, origin, crossOrigin: false }));
  return {
    id, spki,
    async create(challenge: string, origin = ORIGIN) {
      return { id: b64url(id), clientDataJSON: b64url(clientData("webauthn.create", challenge, origin)), authenticatorData: b64url(await authData(true)), publicKey: b64url(spki), alg: -7 };
    },
    async get(challenge: string, o: { origin?: string; bump?: number; flags?: number } = {}) {
      counter += o.bump ?? 1;
      const cd = clientData("webauthn.get", challenge, o.origin);
      const ad = await authData(false, o.flags);
      const raw = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, keys.privateKey, cat(ad, await sha(cd))) as ArrayBuffer);
      return { id: b64url(id), clientDataJSON: b64url(cd), authenticatorData: b64url(ad), signature: b64url(rawToDer(raw)) };
    },
  };
}

/* /auth/* is rate limited per client address, and the limiter is live
   here: each request comes from its own address, as in email.test.ts. */
let callNo = 0;
const ip = () => `203.0.113.${(callNo++ % 250) + 1}`;
const post = (path: string, body: unknown, token?: string, ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36") =>
  SELF.fetch("https://api.test" + path, { method: "POST", headers: { "Content-Type": "application/json", Origin: ORIGIN, "User-Agent": ua, "CF-Connecting-IP": ip(), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body ?? {}) });

const signedIn = async (n = "1") => {
  const u = await resolveUser(env, "google", { providerUserId: n, email: `p${n}@example.com`, name: "P", avatarUrl: null });
  const { token } = await mintSession(env, u.id, "test");
  return { u, token };
};

async function addOne(token: string, a: Awaited<ReturnType<typeof authenticator>>) {
  const o = await (await post("/auth/passkeys/options", {}, token)).json<any>();
  if (!o.publicKey) return new Response(JSON.stringify(o), { status: 599 });
  return post("/auth/passkeys", { token: o.token, ...(await a.create(o.publicKey.challenge)) }, token);
}

beforeEach(async () => {
  await SELF.fetch("https://api.test/auth/passkeys");            // makes the tables
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sessions"), env.DB.prepare("DELETE FROM identities"), env.DB.prepare("DELETE FROM users"),
  ]);
});

describe("passkeys", () => {
  it("names a passkey from the browser, never from the person", () => {
    expect(passkeyName("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36")).toBe("Chrome on Windows");
    expect(passkeyName("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1")).toBe("Safari on iPhone");
    expect(passkeyName("Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:131.0) Gecko/20100101 Firefox/131.0")).toBe("Firefox on Mac");
    expect(passkeyName("Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/130.0 Safari/537.36 Edg/130.0")).toBe("Edge on Windows");
    expect(passkeyName(null)).toBe("A passkey");
  });

  it("reads a DER signature as r and s", () => {
    const raw = new Uint8Array(64).fill(0x7f); raw[0] = 0x80; raw[32] = 0;
    expect([...derToRaw(rawToDer(raw))]).toEqual([...raw]);
  });

  it("adding one needs a session", async () => {
    expect((await post("/auth/passkeys/options", {})).status).toBe(401);
    expect((await post("/auth/passkeys", {})).status).toBe(401);
    expect((await SELF.fetch("https://api.test/auth/passkeys")).status).toBe(401);
  });

  it("the options ask for a passkey that needs no name, for this site, with no attestation", async () => {
    const { u, token } = await signedIn();
    const o = await (await post("/auth/passkeys/options", {}, token)).json<any>();
    expect(o.publicKey.rp.id).toBe(RP);
    expect(o.publicKey.user.name).toBe(u.handle);
    expect(new TextDecoder().decode(b64urlToBytes(o.publicKey.user.id))).toBe(u.id);
    expect(o.publicKey.authenticatorSelection).toEqual({ residentKey: "required", requireResidentKey: true, userVerification: "preferred" });
    expect(o.publicKey.attestation).toBe("none");
    expect(o.publicKey.pubKeyCredParams.map((p: any) => p.alg)).toEqual([-7, -257]);
  });

  it("add a passkey, sign in with it, and it is listed with its name and dates", async () => {
    const { u, token } = await signedIn();
    const a = await authenticator();
    const added = await addOne(token, a);
    expect(added.status).toBe(200);
    const list = (await added.json<any>()).passkeys;
    expect(list).toHaveLength(1);
    expect(list[0].name).toBe("Chrome on Windows");
    expect(list[0].lastUsedAt).toBeNull();

    const o = await (await post("/auth/passkey/options", {})).json<any>();
    expect(o.publicKey.rpId).toBe(RP);
    expect(o.publicKey.allowCredentials).toBeUndefined();
    const r = await post("/auth/passkey", { token: o.token, ...(await a.get(o.publicKey.challenge)) });
    expect(r.status).toBe(200);
    const cookie = r.headers.get("Set-Cookie") ?? "";
    expect(cookie).toMatch(/^__Host-gt_session=[^;]+; Path=\/; HttpOnly; SameSite=Lax; Max-Age=\d+; Secure$/);
    const me = await SELF.fetch("https://api.test/auth/me", { headers: { Cookie: cookie.split(";")[0]! } });
    expect((await me.json<any>()).user.id).toBe(u.id);
    const after = await (await SELF.fetch("https://api.test/auth/passkeys", { headers: { Authorization: `Bearer ${token}` } })).json<any>();
    expect(typeof after.passkeys[0].lastUsedAt).toBe("string");
    expect(after.max).toBe(MAX_PASSKEYS);
  });

  it("an answer cannot be sent twice", async () => {
    const { token } = await signedIn();
    const a = await authenticator();
    await addOne(token, a);
    const o = await (await post("/auth/passkey/options", {})).json<any>();
    const answer = { token: o.token, ...(await a.get(o.publicKey.challenge)) };
    expect((await post("/auth/passkey", answer)).status).toBe(200);
    const again = await post("/auth/passkey", answer);
    expect(again.status).toBe(401);          // the counter did not rise
    expect(again.headers.get("Set-Cookie")).toBeNull();
  });

  it("refuses a wrong signature, another site's origin, another site's passkey, a made-up challenge and a counter that goes back", async () => {
    const { token } = await signedIn();
    const a = await authenticator();
    await addOne(token, a);
    const fresh = async () => (await post("/auth/passkey/options", {})).json<any>();

    /* One good sign-in first, so the stored counter is 1. */
    let o = await fresh();
    expect((await post("/auth/passkey", { token: o.token, ...(await a.get(o.publicKey.challenge)) })).status).toBe(200);

    o = await fresh();
    const good = await a.get(o.publicKey.challenge);
    const sig = b64urlToBytes(good.signature); sig[sig.length - 1] = sig[sig.length - 1]! ^ 1;
    expect((await post("/auth/passkey", { token: o.token, ...good, signature: b64url(sig) })).status).toBe(401);

    o = await fresh();
    expect((await post("/auth/passkey", { token: o.token, ...(await a.get(o.publicKey.challenge, { origin: "https://evil.example" })) })).status).toBe(403);

    const other = await authenticator("evil.example");
    o = await fresh();
    expect((await post("/auth/passkey", { token: o.token, ...(await other.get(o.publicKey.challenge)) })).status).toBe(403);

    o = await fresh();
    const forged = `${o.publicKey.challenge}.${Math.floor(Date.now() / 1000) + 9999}.${o.token.split(".")[2]}`;
    expect((await post("/auth/passkey", { token: forged, ...(await a.get(o.publicKey.challenge)) })).status).toBe(400);

    o = await fresh();
    expect((await post("/auth/passkey", { token: o.token, ...(await a.get(o.publicKey.challenge, { bump: -3 })) })).status).toBe(401);

    o = await fresh();
    expect((await post("/auth/passkey", { token: o.token, ...(await a.get(o.publicKey.challenge, { flags: 0x04, bump: 9 })) })).status).toBe(400);

    const stranger = await authenticator();
    o = await fresh();
    const unknown = await post("/auth/passkey", { token: o.token, ...(await stranger.get(o.publicKey.challenge)) });
    expect(unknown.status).toBe(401);
    expect((await unknown.json<any>()).error).toBe("passkey_refused");
  });

  it("a challenge issued to one account cannot add a passkey to another", async () => {
    const one = await signedIn("1"), two = await signedIn("2");
    const a = await authenticator();
    const o = await (await post("/auth/passkeys/options", {}, one.token)).json<any>();
    const r = await post("/auth/passkeys", { token: o.token, ...(await a.create(o.publicKey.challenge)) }, two.token);
    expect(r.status).toBe(400);
  });

  it("a passkey must be made on this site", async () => {
    const { token } = await signedIn();
    const a = await authenticator();
    const o = await (await post("/auth/passkeys/options", {}, token)).json<any>();
    expect((await post("/auth/passkeys", { token: o.token, ...(await a.create(o.publicKey.challenge, "https://evil.example")) }, token)).status).toBe(403);
  });

  it("an account holds ten at most, and the same passkey cannot be added twice", async () => {
    const { token } = await signedIn();
    const first = await authenticator();
    expect((await addOne(token, first)).status).toBe(200);
    expect((await addOne(token, first)).status).toBe(409);
    for (let i = 1; i < MAX_PASSKEYS; i++) expect((await addOne(token, await authenticator())).status).toBe(200);
    const full = await post("/auth/passkeys/options", {}, token);
    expect(full.status).toBe(409);
    expect((await full.json<any>()).error).toBe("too_many");
  });

  it("removing one is for good, and only the owner can", async () => {
    const one = await signedIn("1"), two = await signedIn("2");
    const a = await authenticator();
    await addOne(one.token, a);
    const del = (token: string) => SELF.fetch(`https://api.test/auth/passkeys/${b64url(a.id)}`, { method: "DELETE", headers: { Origin: ORIGIN, Authorization: `Bearer ${token}` } });
    await del(two.token);
    let o = await (await post("/auth/passkey/options", {})).json<any>();
    expect((await post("/auth/passkey", { token: o.token, ...(await a.get(o.publicKey.challenge)) })).status).toBe(200);
    expect((await (await del(one.token)).json<any>()).passkeys).toHaveLength(0);
    o = await (await post("/auth/passkey/options", {})).json<any>();
    expect((await post("/auth/passkey", { token: o.token, ...(await a.get(o.publicKey.challenge)) })).status).toBe(401);
  });

  it("deleting the account deletes its passkeys", async () => {
    const { token } = await signedIn();
    await addOne(token, await authenticator());
    await SELF.fetch("https://api.test/auth/account", { method: "DELETE", headers: { Origin: ORIGIN, Authorization: `Bearer ${token}` } });
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM passkeys").first<{ n: number }>();
    expect(n!.n).toBe(0);
  });

  it("signing in refuses a request from another origin", async () => {
    const r = await SELF.fetch("https://api.test/auth/passkey/options", { method: "POST", headers: { Origin: "https://evil.example" }, body: "{}" });
    expect(r.status).toBe(403);
  });
});
