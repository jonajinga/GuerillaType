/* Notifications on people's devices (release 78; plans/boards.md,
   "Release 78", P.1 A to P.6 A; src/push/).

   - The encryption against RFC 8291's own test vector (Appendix A), and
     a message this service encrypts, opened as a browser would.
   - The VAPID signature (RFC 8292): an ES256 JWT for the push service's
     origin, with the site as its subject, that the public key verifies.
   - Without the three secrets: GET and PUT answer push_not_ready, DELETE
     works, and a notice sends nothing.
   - PUT keeps one device for the session, refuses an address that is
     not a browser's push service and keys that are not keys; GET shows
     it with the groups' defaults; the owner's account is told so.
   - A notice reaches the device as who and what (P.3), never a run's
     words; a group that is off sends nothing; P.4's 15 minutes, the
     gathering, quiet hours and nothing later for them; the sweep sends
     what was held; a push service's 404 or 410 drops the device.
   - Signing out of the device, Sign out everywhere, the session's end
     and the account's deletion each delete the device. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { b64url, b64urlToBytes } from "../src/crypto.js";
import { encrypt, keysMatch, vapidHeader } from "../src/push/webpush.js";
import { pushTogether, pushNet, sweepPush } from "../src/push/send.js";
import { putNotice } from "../src/social/inbox.js";
import { runSweep } from "../src/sweep.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

/* ---------------------------------------------------------- helpers */

const enc = new TextEncoder();
async function hmac(key: Uint8Array, data: Uint8Array) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, data));
}
const cat = (...p: Uint8Array[]) => { const o = new Uint8Array(p.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of p) { o.set(x, i); i += x.length; } return o; };
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) {
  return (await hmac(await hmac(salt, ikm), cat(info, new Uint8Array([1])))).slice(0, len);
}

/* A browser: its key pair and secret, and how it opens a message. */
async function browserKeys() {
  const pair = (await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"])) as CryptoKeyPair;
  const pub = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  const auth = crypto.getRandomValues(new Uint8Array(16));
  async function open(body: Uint8Array): Promise<any> {
    const salt = body.slice(0, 16);
    const rs = new DataView(body.buffer, body.byteOffset).getUint32(16);
    const idlen = body[20]!;
    const keyid = body.slice(21, 21 + idlen);
    const sealed = body.slice(21 + idlen);
    expect(rs).toBe(4096);
    const asPub = await crypto.subtle.importKey("raw", keyid, { name: "ECDH", namedCurve: "P-256" }, false, []);
    const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: asPub } as any, pair.privateKey, 256));
    const ikm = await hkdf(auth, secret, cat(enc.encode("WebPush: info\0"), pub, keyid), 32);
    const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16);
    const nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
    const key = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["decrypt"]);
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce }, key, sealed));
    let end = plain.length - 1;
    while (end >= 0 && plain[end] === 0) end--;
    expect(plain[end]).toBe(2);
    return JSON.parse(new TextDecoder().decode(plain.slice(0, end)));
  }
  return { p256dh: b64url(pub), auth: b64url(auth), open };
}

/* A VAPID key pair, as scripts/push-keys.mjs makes one. */
async function vapidKeys() {
  const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const jwk = (await crypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;
  const pub = cat(new Uint8Array([4]), b64urlToBytes(jwk.x!), b64urlToBytes(jwk.y!));
  return { publicKey: b64url(pub), privateKey: jwk.d! };
}

let VAPID: { publicKey: string; privateKey: string };
let owner = "";
const READY = () => ({ VAPID_PUBLIC_KEY: VAPID.publicKey, VAPID_PRIVATE_KEY: VAPID.privateKey, VAPID_SUBJECT: "https://guerillatype.com/", OWNER_ACCOUNT: owner });
let ready = true;
const envNow = () => ({ ...env, ...(ready ? READY() : { OWNER_ACCOUNT: owner }) }) as any;

async function call(method: string, path: string, h: Record<string, string>, body?: unknown) {
  const headers: Record<string, string> = { ...h };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), envNow(), ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

/* What reached the push services. */
type Sent = { url: string; headers: Record<string, string>; body: Uint8Array };
let sent: Sent[] = [];
let answer = 201;
const NOON = Date.UTC(2026, 10, 16, 12, 0, 0);
let clock = NOON;

let n = 0;
const endpoint = () => `https://fcm.googleapis.com/fcm/send/device-${++n}-${Math.random().toString(36).slice(2, 8)}`;
async function subscribe(h: Record<string, string>, extra: Record<string, unknown> = {}) {
  const b = await browserKeys();
  const ep = endpoint();
  const r = await call("PUT", "/push/subscription", h, { endpoint: ep, keys: { p256dh: b.p256dh, auth: b.auth }, quiet: { on: false }, tz: "UTC", offset: 0, ...extra });
  expect(r.status).toBe(200);
  return { ...b, endpoint: ep, device: r.body.device };
}
async function friends(a: string, b: string) {
  await env.DB.batch([
    env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(a, b, "2026-01-01T00:00:00Z"),
    env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(b, a, "2026-01-01T00:00:00Z"),
  ]);
}
const devices = async (userId: string) =>
  (await env.DB.prepare("SELECT * FROM push_devices WHERE user_id = ?").bind(userId).all<any>()).results ?? [];

beforeEach(async () => {
  await clearAll();
  VAPID = await vapidKeys();
  const o = await signIn();
  owner = o.u.id;
  ready = true;
  sent = [];
  answer = 201;
  clock = NOON;
  pushNet.now = () => clock;
  pushNet.fetch = async (url: string, init: RequestInit) => {
    sent.push({ url, headers: Object.fromEntries(new Headers(init.headers).entries()), body: new Uint8Array(init.body as Uint8Array) });
    return new Response(null, { status: answer });
  };
});
afterEach(() => {
  pushNet.now = () => Date.now();
  pushNet.fetch = (url: string, init: RequestInit) => fetch(url, init);
});

/* ---------------------------------------------------------- the crypto */

describe("the encryption (RFC 8291 and RFC 8188)", () => {
  it("matches RFC 8291's test vector, byte for byte", async () => {
    const out = await encrypt(
      enc.encode("When I grow up, I want to be a watermelon"),
      b64urlToBytes("BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4"),
      b64urlToBytes("BTBZMqHH6r4Tts7J_aSIgg"),
      {
        salt: b64urlToBytes("DGv6ra1nlYgDCS1FRnbzlw"),
        publicKey: b64urlToBytes("BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8"),
        privateKey: b64urlToBytes("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw"),
      },
    );
    expect(b64url(out.body)).toBe(
      "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN",
    );
  });

  it("encrypts afresh each time, and the browser opens it", async () => {
    const b = await browserKeys();
    const msg = enc.encode(JSON.stringify({ hello: "device" }));
    const one = await encrypt(msg, b64urlToBytes(b.p256dh), b64urlToBytes(b.auth));
    const two = await encrypt(msg, b64urlToBytes(b.p256dh), b64urlToBytes(b.auth));
    expect(b64url(one.body)).not.toBe(b64url(two.body));
    expect(await b.open(one.body)).toEqual({ hello: "device" });
    await expect(encrypt(msg, new Uint8Array(65), b64urlToBytes(b.auth))).rejects.toThrow();
  });
});

describe("the signature (RFC 8292)", () => {
  it("is an ES256 JWT for the push service's origin, signed by the key pair", async () => {
    const h = await vapidHeader("https://fcm.googleapis.com", "https://guerillatype.com/", VAPID.publicKey, VAPID.privateKey, NOON);
    const m = /^vapid t=([^,]+), k=(.+)$/.exec(h)!;
    expect(m[2]).toBe(VAPID.publicKey);
    const [head, claims, sig] = m[1]!.split(".");
    expect(JSON.parse(new TextDecoder().decode(b64urlToBytes(head!)))).toEqual({ typ: "JWT", alg: "ES256" });
    const c = JSON.parse(new TextDecoder().decode(b64urlToBytes(claims!)));
    expect(c.aud).toBe("https://fcm.googleapis.com");
    expect(c.sub).toBe("https://guerillatype.com/");
    expect(c.exp - NOON / 1000).toBeGreaterThan(0);
    expect(c.exp - NOON / 1000).toBeLessThanOrEqual(24 * 3600);
    const pub = b64urlToBytes(VAPID.publicKey);
    const key = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: b64url(pub.slice(1, 33)), y: b64url(pub.slice(33)) }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    expect(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, b64urlToBytes(sig!), enc.encode(`${head}.${claims}`))).toBe(true);
    expect(await keysMatch(VAPID.publicKey, VAPID.privateKey)).toBe(true);
    expect(await keysMatch(VAPID.publicKey, (await vapidKeys()).privateKey)).toBe(false);
  });
});

/* ---------------------------------------------------------- the routes */

describe("without the secrets", () => {
  it("says notifications are not ready, deletes, and sends nothing", async () => {
    ready = false;
    const a = await signIn();
    const g = await call("GET", "/push/subscription", a.h);
    expect(g.status).toBe(503);
    expect(g.body.error).toBe("push_not_ready");
    const b = await browserKeys();
    const p = await call("PUT", "/push/subscription", a.h, { endpoint: endpoint(), keys: { p256dh: b.p256dh, auth: b.auth } });
    expect(p.status).toBe(503);
    expect((await call("DELETE", "/push/subscription", a.h)).status).toBe(200);
    await putNotice(envNow(), a.u.id, owner, "message", { ref: "M-4821", topic: "idea" }, "x");
    expect(sent).toEqual([]);
  });
});

describe("this device", () => {
  it("keeps one device for the session, with the groups' defaults", async () => {
    const a = await signIn();
    const g0 = await call("GET", "/push/subscription", a.h);
    expect(g0.status).toBe(200);
    expect(g0.body.key).toBe(VAPID.publicKey);
    expect(g0.body.device).toBeNull();
    expect(g0.body.owner).toBe(false);
    // Every group starts on (the owner, 23 November 2026).
    /* Race reminders joined in release 542. */
    expect(g0.body.defaults.groups).toEqual({ duels: true, replies: true, asks: true, social: true, board: true, boards: true, reminders: true, owner: true });
    expect(g0.body.defaults.quiet).toEqual({ on: true, from: 1320, to: 480 });

    const b = await browserKeys();
    const ep = endpoint();
    const p = await call("PUT", "/push/subscription", a.h, { endpoint: ep, keys: { p256dh: b.p256dh, auth: b.auth }, tz: "Europe/London", offset: 0, groups: { social: false, nonsense: true } });
    expect(p.status).toBe(200);
    expect(p.body.device.groups).toEqual({ duels: true, replies: true, asks: true, social: false, board: true, boards: true, reminders: true, owner: true });
    expect(p.body.device.quiet).toEqual({ on: true, from: 1320, to: 480 });
    expect(p.body.device.tz).toBe("Europe/London");
    const g1 = await call("GET", "/push/subscription", a.h);
    expect(g1.body.device.endpoint).toBe(ep);

    /* A new address for the same session replaces the old one. */
    const ep2 = endpoint();
    await call("PUT", "/push/subscription", a.h, { endpoint: ep2, keys: { p256dh: b.p256dh, auth: b.auth } });
    expect((await devices(a.u.id)).map((d: any) => d.endpoint)).toEqual([ep2]);

    /* Another session of the account is another device, and sees none. */
    const { mintSession } = await import("../src/auth/session.js");
    const t2 = (await mintSession(env, a.u.id, "test")).token;
    const h2 = { Authorization: `Bearer ${t2}`, Origin: ORIGIN };
    expect((await call("GET", "/push/subscription", h2)).body.device).toBeNull();

    expect((await call("DELETE", "/push/subscription", a.h)).status).toBe(200);
    expect(await devices(a.u.id)).toEqual([]);
  });

  it("refuses an address that is not a push service, and keys that are not keys", async () => {
    const a = await signIn();
    const b = await browserKeys();
    for (const ep of ["http://fcm.googleapis.com/fcm/send/x", "https://example.com/push", "https://fcm.googleapis.com.example.com/x", "https://user:pw@fcm.googleapis.com/x", 42]) {
      const r = await call("PUT", "/push/subscription", a.h, { endpoint: ep, keys: { p256dh: b.p256dh, auth: b.auth } });
      expect(r.status).toBe(400);
      expect(r.body.error).toBe("bad_endpoint");
    }
    for (const keys of [{ p256dh: b.auth, auth: b.auth }, { p256dh: b.p256dh, auth: b.p256dh }, {}]) {
      const r = await call("PUT", "/push/subscription", a.h, { endpoint: endpoint(), keys });
      expect(r.status).toBe(400);
      expect(r.body.error).toBe("bad_keys");
    }
    for (const ep of ["https://updates.push.services.mozilla.com/wpush/v2/x", "https://web.push.apple.com/x", "https://wns2-par02p.notify.windows.com/w/?token=x"]) {
      expect((await call("PUT", "/push/subscription", a.h, { endpoint: ep, keys: { p256dh: b.p256dh, auth: b.auth } })).status).toBe(200);
    }
  });

  it("tells the owner's account it is the owner's (P.6)", async () => {
    expect((await call("GET", "/push/subscription", {})).status).toBe(401);
    const { mintSession } = await import("../src/auth/session.js");
    const t = (await mintSession(env, owner, "test")).token;
    expect((await call("GET", "/push/subscription", { Authorization: `Bearer ${t}`, Origin: ORIGIN })).body.owner).toBe(true);
  });
});

/* ---------------------------------------------------------- sending */

describe("a notice on the device", () => {
  it("says who and what (P.3), encrypted for the device, and opens the notice", async () => {
    const a = await signIn(), f = await signIn();
    await friends(a.u.id, f.u.id);
    const dev = await subscribe(a.h);
    const id = await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "duel-1");
    expect(sent.length).toBe(1);
    const s = sent[0]!;
    expect(s.url).toBe(dev.endpoint);
    expect(s.headers["content-encoding"]).toBe("aes128gcm");
    expect(s.headers["urgency"]).toBe("normal");
    expect(Number(s.headers["ttl"])).toBeGreaterThan(0);
    expect(s.headers["authorization"]).toMatch(new RegExp(`^vapid t=[\\w-]+\\.[\\w-]+\\.[\\w-]+, k=${VAPID.publicKey}$`));
    expect(await dev.open(s.body)).toEqual({ title: "GuerillaType", body: `${f.u.handle} sent you a duel.`, url: `/you/inbox/#notice-${id}`, tag: `gt-${id}` });
  });

  it("never carries what was typed: a run's words, a phrase, a post's title", async () => {
    const a = await signIn(), f = await signIn();
    await friends(a.u.id, f.u.id);
    const dev = await subscribe(a.h, { groups: { social: true, board: true } });
    const said: any[] = [];
    const at = (k: number) => { clock = NOON + k * 20 * 60_000; };
    at(0); await putNotice(envNow(), a.u.id, f.u.id, "run", { q: "m=words&t=zebra+quokka", f: "t=zebra%20quokka%20marmalade", wpm: 61 });
    at(1); await putNotice(envNow(), a.u.id, f.u.id, "phrase", { phrase: 3 });
    at(2); await putNotice(envNow(), a.u.id, f.u.id, "reaction", { phrase: 1, about: "duel" });
    at(3); await putNotice(envNow(), a.u.id, owner, "board", { n: 4, title: "Zebra quokka marmalade", status: "planned" }, "4");
    at(4); await putNotice(envNow(), a.u.id, owner, "message", { ref: "M-4821", topic: "idea" }, "msg-thread-1");
    for (const s of sent) said.push(await dev.open(s.body));
    expect(said.map((x) => x.body)).toEqual([
      `${f.u.handle} sent you a run to beat.`,
      `${f.u.handle} sent you a phrase.`,
      `${f.u.handle} reacted to your duel.`,
      "A post you follow is now Planned.",
      "I replied to your message M-4821.",
    ]);
    /* What is read (the title and the words) never holds the speed, "61". A link and a tag end in a notice's random id, which can
       hold any two digits or three letters, so they are checked for the typed words and a field named wpm alone; and the sender's generated handle ends in digits of its
       own (SwiftCompass616), so it is taken out before the look for "61". */
    expect(JSON.stringify(said.map((x) => [x.title, x.body])).replaceAll(f.u.handle, "")).not.toMatch(/zebra|quokka|marmalade|61|wpm/i);
    expect(JSON.stringify(said)).not.toMatch(/zebra|quokka|marmalade|"wpm"/i);
  });

  it("names a sender only as the inbox would: Someone, unless friends", async () => {
    const a = await signIn(), s = await signIn();
    const dev = await subscribe(a.h);
    await putNotice(envNow(), a.u.id, s.u.id, "race", { wpm: 50, acc: 97, theirs: 48 });
    expect((await dev.open(sent[0]!.body)).body).toBe("Someone raced your run.");
  });

  it("sends nothing for a group that is off, or a kind in no group", async () => {
    const a = await signIn(), f = await signIn();
    await friends(a.u.id, f.u.id);
    await subscribe(a.h, { groups: { duels: false, social: false } });
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d");
    await putNotice(envNow(), a.u.id, f.u.id, "reaction", { phrase: 1 });
    await putNotice(envNow(), a.u.id, f.u.id, "nonsense" as any, {});
    expect(sent).toEqual([]);
  });

  it("tells each device of the account, by its own switches", async () => {
    const a = await signIn(), f = await signIn();
    await friends(a.u.id, f.u.id);
    await subscribe(a.h);
    const { mintSession } = await import("../src/auth/session.js");
    const h2 = { Authorization: `Bearer ${(await mintSession(env, a.u.id, "test")).token}`, Origin: ORIGIN };
    await subscribe(h2, { groups: { asks: false } });
    await putNotice(envNow(), a.u.id, f.u.id, "partner_ask", {});
    expect(sent.length).toBe(1);
    clock += 20 * 60_000;
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d");
    expect(sent.length).toBe(3);
  });
});

describe("how often (P.4)", () => {
  it("one every 15 minutes, the rest gathered into the next", async () => {
    const a = await signIn(), f = await signIn();
    await friends(a.u.id, f.u.id);
    const dev = await subscribe(a.h);
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d1");
    clock += 60_000;
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d2");
    clock += 60_000;
    await putNotice(envNow(), a.u.id, f.u.id, "partner_ask", {});
    expect(sent.length).toBe(1);
    expect((await devices(a.u.id))[0].held).toBe(2);
    clock = NOON + 15 * 60_000;
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d3");
    expect(sent.length).toBe(2);
    expect(await dev.open(sent[1]!.body)).toEqual({ title: "GuerillaType", body: "3 new in your inbox.", url: "/you/inbox/", tag: "gt-inbox" });
    expect((await devices(a.u.id))[0].held).toBe(0);
  });

  it("the hourly sweep sends what was held, once 15 minutes have passed", async () => {
    const a = await signIn(), f = await signIn();
    await friends(a.u.id, f.u.id);
    const dev = await subscribe(a.h);
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d1");
    clock += 60_000;
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d2");
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d3");
    clock += 5 * 60_000;
    await sweepPush(envNow(), 500);
    expect(sent.length).toBe(1);
    clock = NOON + 16 * 60_000;
    await sweepPush(envNow(), 500);
    expect(sent.length).toBe(2);
    expect((await dev.open(sent[1]!.body)).body).toBe("2 new in your inbox.");
    await sweepPush(envNow(), 500);
    expect(sent.length).toBe(2);
  });

  it("opening the inbox clears what was held", async () => {
    const a = await signIn(), f = await signIn();
    await friends(a.u.id, f.u.id);
    await subscribe(a.h);
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d1");
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d2");
    expect((await call("POST", "/inbox/seen", a.h)).status).toBe(200);
    expect((await devices(a.u.id))[0].held).toBe(0);
    clock += 20 * 60_000;
    await sweepPush(envNow(), 500);
    expect(sent.length).toBe(1);
  });

  it("a live chat's notification goes at once, outside the 15 minutes, and waits out quiet hours", async () => {
    const a = await signIn(), f = await signIn();
    const dev = await subscribe(a.h);
    await putNotice(envNow(), a.u.id, f.u.id, "chat", {}, "conv-0001abcd", { now: true });
    clock += 60_000;
    await putNotice(envNow(), a.u.id, f.u.id, "chat", {}, "conv-0001abcd", { now: true });
    expect(sent.length).toBe(2);
    expect(await dev.open(sent[1]!.body)).toMatchObject({ body: "I replied in our chat.", url: "/?chat=conv-0001abcd" });
    const b = await signIn();
    await subscribe(b.h, { quiet: { on: true, from: 1320, to: 480 }, tz: "America/New_York", offset: -300 });
    await putNotice(envNow(), b.u.id, f.u.id, "chat", {}, "conv-0002abcd", { now: true });
    expect(sent.length).toBe(2);
  });

  it("quiet hours: nothing sent, and nothing later for them", async () => {
    const a = await signIn(), f = await signIn();
    await friends(a.u.id, f.u.id);
    /* 10 PM to 8 AM in New York; noon UTC is 7 AM there in November. */
    await subscribe(a.h, { quiet: { on: true, from: 1320, to: 480 }, tz: "America/New_York", offset: -300 });
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d1");
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d2");
    expect(sent).toEqual([]);
    expect((await devices(a.u.id))[0].held).toBe(0);
    clock = NOON + 90 * 60_000; // 8:30 AM there
    await sweepPush(envNow(), 500);
    expect(sent).toEqual([]);
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d3");
    expect(sent.length).toBe(1);
    /* A push service may hold it at most until quiet hours begin. */
    expect(Number(sent[0]!.headers["ttl"])).toBeLessThanOrEqual(4 * 3600);
  });

  it("a held notice is dropped, not sent, once quiet hours begin", async () => {
    const a = await signIn(), f = await signIn();
    await friends(a.u.id, f.u.id);
    await subscribe(a.h, { quiet: { on: true, from: 12 * 60 + 10, to: 13 * 60 }, tz: "UTC" });
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d1");
    clock += 60_000;
    await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d2");
    expect(sent.length).toBe(1);
    expect(Number(sent[0]!.headers["ttl"])).toBe(600);
    clock = NOON + 20 * 60_000;
    await sweepPush(envNow(), 500);
    expect(sent.length).toBe(1);
    expect((await devices(a.u.id))[0].held).toBe(0);
  });
});

describe("a device that is gone", () => {
  it("is dropped when its push service answers 404 or 410", async () => {
    for (const status of [404, 410]) {
      const a = await signIn(), f = await signIn();
      await friends(a.u.id, f.u.id);
      await subscribe(a.h);
      answer = status;
      await putNotice(envNow(), a.u.id, f.u.id, "duel", {}, "d");
      expect(await devices(a.u.id)).toEqual([]);
      answer = 201;
    }
  });

  it("goes with signing out, Sign out everywhere, the session's end and the account", async () => {
    const a = await signIn();
    await subscribe(a.h);
    expect((await call("POST", "/auth/logout", a.h)).status).toBe(200);
    expect(await devices(a.u.id)).toEqual([]);

    const b = await signIn();
    await subscribe(b.h);
    expect((await call("POST", "/auth/logout-all", b.h)).status).toBe(200);
    expect(await devices(b.u.id)).toEqual([]);

    const c = await signIn();
    await subscribe(c.h);
    await env.DB.prepare("UPDATE sessions SET expires_at = ? WHERE user_id = ?").bind("2020-01-01T00:00:00Z", c.u.id).run();
    await runSweep(envNow());
    expect(await devices(c.u.id)).toEqual([]);

    const d = await signIn();
    await subscribe(d.h);
    expect((await call("DELETE", "/auth/account", d.h)).status).toBe(200);
    expect(await devices(d.u.id)).toEqual([]);
  });
});

/* ------------------------------------------- a rematch, and an ask to race now */

describe("an ask that waits for an answer", () => {
  const DUELS = { groups: { duels: true } };
  async function two() {
    const a = await signIn(), b = await signIn();
    await friends(a.u.id, b.u.id);
    return { a, b, dev: await subscribe(b.h, DUELS) };
  }
  /* A duel between the two whose time ran out, so either may ask again. */
  async function over(a: any, b: any, board = "words-25") {
    const id = `over-${++n}`, past = new Date(Date.now() - 1000).toISOString();
    await env.DB.prepare("INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES (?, ?, ?, ?, 1, ?, ?)").bind(id, a.u.id, b.u.id, board, past, past).run();
    return id;
  }
  const inbox = async (p: any, kind: string) => (await call("GET", "/inbox", p.h)).body.notices.filter((x: any) => x.kind === kind);
  const openDuels = async () => (await env.DB.prepare("SELECT id, a_id, board FROM duels WHERE ends_at > ?").bind(new Date().toISOString()).all<any>()).results;
  async function room(a: any) {
    const { code } = (await call("POST", "/duels/open", a.h, {})).body;
    expect((await call("POST", "/live/race", a.h, { code, kind: "duel", seats: 2 })).status).toBe(200);
    return code as string;
  }
  const raceNow = (a: any, b: any, code: string) => call("POST", `/live/race/${code}/ask`, a.h, { to: b.u.handle });

  it("ten presses of Rematch are one duel, one notice and one notification", async () => {
    const { a, b } = await two();
    const d = await over(a, b);
    const ids = new Set<string>();
    for (let i = 0; i < 10; i++) {
      const r = await call("POST", `/duels/${d}/rematch`, a.h, {});
      expect(r.status).toBe(200);
      ids.add(r.body.id);
      if (i === 4) await call("POST", "/inbox/seen", b.h, {});
    }
    expect(ids.size).toBe(1);
    expect(sent.length).toBe(1);
    const got = await inbox(b, "duel");
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ duel: [...ids][0], open: true, seen: false });
    /* Nothing is left to be gathered into a later notification. */
    expect((await devices(b.u.id))[0].held).toBe(0);
    /* The other way is an ask of its own. */
    expect((await call("POST", `/duels/${d}/rematch`, b.h, {})).status).toBe(200);
    expect(await openDuels()).toHaveLength(2);
  });
  it("at the same moment, too", async () => {
    const { a, b } = await two();
    const d = await over(a, b);
    const all = await Promise.all(Array.from({ length: 10 }, () => call("POST", `/duels/${d}/rematch`, a.h, {})));
    expect(all.every((r) => r.status === 200)).toBe(true);
    expect(sent.length).toBe(1);
    const got = await inbox(b, "duel");
    expect(got).toHaveLength(1);
    expect((await openDuels()).map((x: any) => x.id)).toEqual([got[0].duel]);
  });
  it("on another board, the new rematch takes the first one's place, and its notice", async () => {
    const { a, b } = await two();
    const first = (await call("POST", `/duels/${await over(a, b)}/rematch`, a.h, {})).body;
    const was = (await inbox(b, "duel"))[0].id;
    const next = (await call("POST", `/duels/${await over(a, b, "words-50")}/rematch`, a.h, {})).body;
    expect(next.id).not.toBe(first.id);
    const got = await inbox(b, "duel");
    expect(got.map((x: any) => [x.id, x.duel])).toEqual([[was, next.id]]);
    expect((await openDuels()).map((x: any) => x.id)).toEqual([next.id]);
    expect(sent.length).toBe(1);
  });
  it("once one of them has typed it, it stands, and the next rematch is another", async () => {
    const { a, b } = await two();
    const d = await over(a, b);
    const first = (await call("POST", `/duels/${d}/rematch`, a.h, {})).body;
    await env.DB.prepare("UPDATE duels SET a_at = ?, a_wpm = 60, a_acc = 99 WHERE id = ?").bind(new Date().toISOString(), first.id).run();
    const next = (await call("POST", `/duels/${d}/rematch`, a.h, {})).body;
    expect(next.id).not.toBe(first.id);
    expect(await inbox(b, "duel")).toHaveLength(2);
    expect(await openDuels()).toHaveLength(2);
    /* A new duel is never folded into a rematch. */
    expect((await call("POST", "/duels", a.h, { to: b.u.handle })).status).toBe(200);
    expect(await inbox(b, "duel")).toHaveLength(3);
  });
  it("ten asks to race now are one notice and one notification, which comes again after two minutes", async () => {
    const { a, b, dev } = await two();
    let code = "";
    for (let i = 0; i < 10; i++) { if (i % 3 === 0) code = await room(a); expect((await raceNow(a, b, code)).status).toBe(200); }
    expect(sent.length).toBe(1);
    let got = await inbox(b, "live_duel");
    expect(got).toHaveLength(1);
    expect(got[0].liveDuel).toBe(code);
    const first = await dev.open(sent[0]!.body);
    await env.DB.prepare("UPDATE notices SET at = ? WHERE kind = 'live_duel'").bind(new Date(Date.now() - 121_000).toISOString()).run();
    expect((await raceNow(a, b, code)).status).toBe(200);
    expect(sent.length).toBe(2);
    /* The same tag, so a phone shows it in the first one's place. */
    expect(await dev.open(sent[1]!.body)).toEqual(first);
    got = await inbox(b, "live_duel");
    expect(got.map((x: any) => `gt-${x.id}`)).toEqual([first.tag]);
    /* Raced: the next ask is a notice of its own, sent at once. */
    const at = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at) VALUES ('r1', ?, 1, 'duel', 'words-25', 1, ?, ?)").bind(code, a.u.id, at),
      env.DB.prepare("INSERT INTO live_race_runs (race_id, user_id, handle, wpm, acc, ms, log) VALUES ('r1', ?, ?, 60, 99, 1000, 'x')").bind(b.u.id, b.u.handle),
    ]);
    expect((await raceNow(a, b, await room(a))).status).toBe(200);
    expect(sent.length).toBe(3);
    expect(await inbox(b, "live_duel")).toHaveLength(2);
  });
  it("is refused by the service, with nothing kept or sent, while Duels is off", async () => {
    const { a, b } = await two();
    const d = await over(a, b), code = await room(a);
    await call("PUT", "/inbox/prefs", b.h, { duels: false });
    for (const r of [await call("POST", `/duels/${d}/rematch`, a.h, {}), await raceNow(a, b, code)]) expect([r.status, r.body.error]).toEqual([409, "off"]);
    expect(sent.length).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM notices WHERE user_id = ?").bind(b.u.id).first<any>()).n).toBe(0);
  });
  it("reaches the inbox and not the device while the device's Duels is off", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a.u.id, b.u.id);
    await subscribe(b.h, { groups: { duels: false } });
    expect((await call("POST", `/duels/${await over(a, b)}/rematch`, a.h, {})).status).toBe(200);
    expect((await raceNow(a, b, await room(a))).status).toBe(200);
    expect(sent.length).toBe(0);
    expect((await inbox(b, "duel")).length + (await inbox(b, "live_duel")).length).toBe(2);
  });
});

describe("one notice for many people (pushTogether)", () => {
  it("tells each person's devices with a few queries however many there are, once in fifteen minutes, and not one whose kind is off", async () => {
    const join = async (i: number) => { const x = await signIn(); return { ...x, d: await subscribe(x.h, i === 5 ? { groups: { asks: false } } : {}) }; };
    const people = await Promise.all([0, 1, 2, 3, 4, 5].map(join));
    let queries = 0;
    const DB = new Proxy(env.DB, { get: (t: any, k) => { if (k === "prepare" || k === "batch") queries += k === "batch" ? 1 : 0; return typeof t[k] === "function" ? (...a: any[]) => { const r = t[k](...a); return k !== "prepare" ? r : new Proxy(r, { get: (s: any, m) => (m === "bind" ? (...b: any[]) => { const q = s.bind(...b), all = q.all.bind(q); q.all = () => { queries++; return all(); }; return q; } : typeof s[m] === "function" ? s[m].bind(s) : s[m]) }); } : t[k]; } });
    const notes = (what: string) => people.map((x, i) => ({ id: `n-${what}-${i}`, user_id: x.u.id, from_id: x.u.id, kind: "exchange", data: { what, name: "Secret Santa" }, ref: "e1" }));
    sent = [];
    await pushTogether({ ...envNow(), DB }, notes("open"));
    expect([sent.length, queries]).toEqual([5, 2]);
    for (const x of people.slice(0, 5)) expect(sent.map((r) => r.url)).toContain(x.d.endpoint);
    expect(JSON.stringify(await people[0]!.d.open(sent.find((r) => r.url === people[0]!.d.endpoint)!.body))).toContain("Secret Santa");
    await pushTogether(envNow(), notes("moved"));
    expect(sent).toHaveLength(5);
    expect((await devices(people[0]!.u.id))[0].held).toBe(1);
  });
});
