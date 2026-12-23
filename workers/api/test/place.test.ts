import { SELF, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { resolveUser } from "../src/db.js";
import { mintSession } from "../src/auth/session.js";
import { MAX_TRIES, sweepPlaces } from "../src/auth/place.js";
import { ensurePushTable } from "../src/push/store.js";
import { b64url, randomToken, sha256Hex } from "../src/crypto.js";

/* An adult's place put away on a shared computer (src/auth/place.ts;
   migration 0126). A browser is a jar of cookies here, as in life. */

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


let callNo = 0;
const ip = () => `198.51.${100 + Math.floor(callNo / 250)}.${(callNo++ % 250) + 1}`;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";

class Browser {
  jar = new Map<string, string>();
  async send(method: string, path: string, body?: unknown, form = false) {
    const r = await SELF.fetch("https://api.test" + path, {
      method, redirect: "manual",
      headers: {
        Origin: form ? "https://api.test" : ORIGIN, "User-Agent": UA, "CF-Connecting-IP": ip(),
        ...(this.jar.size ? { Cookie: [...this.jar].map(([k, v]) => `${k}=${v}`).join("; ") } : {}),
        ...(body === undefined ? {} : { "Content-Type": form ? "application/x-www-form-urlencoded" : "application/json" }),
      },
      ...(body === undefined ? {} : { body: form ? String(body) : JSON.stringify(body) }),
    });
    for (const c of r.headers.getSetCookie()) {
      const [k, v] = c.split(";")[0]!.split(/=(.*)/s) as [string, string];
      expect(c).toMatch(/HttpOnly/); expect(c).toMatch(/Secure/);
      if (/Max-Age=0/.test(c)) this.jar.delete(k); else this.jar.set(k, v);
    }
    return r;
  }
  json = async (method: string, path: string, body?: unknown) => { const r = await this.send(method, path, body); return { status: r.status, body: await r.json<any>() }; };
  signedIn = async () => (await this.send("GET", "/auth/me")).status === 200;
  place = async () => (await this.json("GET", "/auth/place")).body;
}

let n = 0;
/* An adult signed in, whose mail has had a link from here. */
async function adult({ email = true } = {}) {
  const at = `adult${++n}@example.com`;
  const u = await resolveUser(env, "google", { providerUserId: `g${n}`, email: at, name: "A", avatarUrl: null });
  if (email) await resolveUser(env, "email", { providerUserId: at, email: at, name: null, avatarUrl: null });
  const signIn = async (b = new Browser()) => { b.jar.set("__Host-gt_session", (await mintSession(env, u.id, UA)).token); return b; };
  return { u, at, signIn, b: await signIn() };
}
const mailed = async (b: Browser, email: string, redirect = "/who/") => {
  const token = randomToken(32);
  await env.DB.prepare("INSERT INTO magic_links (id, email, redirect, created_at, expires_at) VALUES (?, ?, ?, ?, ?)")
    .bind(await sha256Hex(token), email, redirect, new Date().toISOString(), new Date(Date.now() + 6e5).toISOString()).run();
  return b.send("POST", "/auth/email/verify", new URLSearchParams({ token }), true);
};
const withNumbers = async () => {
  const a = await adult(), secret = randomToken(32);
  expect((await a.b.json("PUT", "/auth/place/numbers", { secret })).status).toBe(200);
  const { ref } = (await a.b.json("POST", "/auth/place/away")).body;
  return { ...a, secret, ref };
};

describe("putting a place away", () => {
  it("needs a way back first: a passkey, or an address a link has reached", async () => {
    const a = await adult({ email: false });
    expect((await a.b.json("POST", "/auth/place/away")).body.error).toBe("no_way_back");
    expect((await a.b.json("PUT", "/auth/place/numbers", { secret: randomToken(32) })).body.error).toBe("no_way_back");
    expect(await a.b.signedIn()).toBe(true);
    expect((await a.b.place()).here).toMatchObject({ ways: { passkey: false, email: false }, numbers: false, open: false });
  });

  it("ends the sign-in: every account address refuses, and signing out changes nothing", async () => {
    const { b, u, ref } = await withNumbers();
    for (const [m, p] of [["GET", "/auth/me"], ["GET", "/sync"], ["GET", "/inbox"], ["GET", "/friends"], ["GET", "/groups"], ["GET", "/families"], ["GET", "/auth/passkeys"], ["GET", "/auth/places"], ["DELETE", "/auth/account"], ["POST", "/auth/logout-all"]] as const) {
      expect((await b.send(m, p)).status, `${m} ${p}`).toBe(401);
    }
    /* The token itself opens nothing either, sent the other way. */
    const token = b.jar.get("__Host-gt_away")!;
    expect((await SELF.fetch("https://api.test/auth/me", { headers: { Authorization: `Bearer ${token}` } })).status).toBe(401);
    await b.send("POST", "/auth/logout");
    const s = await b.place();
    expect(s.away).toMatchObject([{ ref, user: u.id, left: MAX_TRIES, letIn: false, ways: { email: true } }]);
    expect(s.here).toBe(null);
  });

  it("takes this device's notifications with it, and leaves another device's", async () => {
    const a = await adult(), phone = await a.signIn();
    await ensurePushTable(env);
    const add = async (b: Browser, endpoint: string) => {
      const cols = ((await env.DB.prepare("PRAGMA table_info(push_devices)").all<any>()).results ?? []).filter((c: any) => c.notnull && c.dflt_value === null || c.pk);
      const sid = await sha256Hex(b.jar.get("__Host-gt_session")!);
      const val = (c: any) => c.name === "endpoint" ? endpoint : c.name === "user_id" ? a.u.id : c.name === "session_id" ? sid : /INT/i.test(c.type) ? 0 : "x";
      const names = [...new Set([...cols.map((c: any) => c.name), "session_id", "user_id", "endpoint"])];
      const by = new Map(cols.map((c: any) => [c.name, c]));
      await env.DB.prepare(`INSERT INTO push_devices (${names.join(", ")}) VALUES (${names.map(() => "?").join(", ")})`).bind(...names.map((n) => val(by.get(n) ?? { name: n, type: "TEXT" }))).run();
    };
    await add(a.b, "https://push.test/shared"); await add(phone, "https://push.test/phone");
    expect((await a.b.json("POST", "/auth/place/away")).status).toBe(200);
    const left = (await env.DB.prepare("SELECT endpoint FROM push_devices WHERE user_id = ?").bind(a.u.id).all<any>()).results;
    expect(left).toEqual([{ endpoint: "https://push.test/phone" }]);
  });

  it("keeps nothing but when, the tries, the hash, and the browser's name", async () => {
    const { ref, secret } = await withNumbers();
    const row = await env.DB.prepare("SELECT * FROM places WHERE substr(id, 1, 16) = ?").bind(ref).first<any>();
    expect(Object.keys(row).sort()).toEqual(["browser", "id", "let_in_at", "lock_hash", "put_away_at", "tries", "user_id"]);
    expect(row).toMatchObject({ browser: "Chrome on Windows", tries: 0, let_in_at: null, lock_hash: await sha256Hex(secret) });
    expect(JSON.stringify(row)).not.toContain(secret);
  });
});

describe("the six numbers", () => {
  it("open it, once right", async () => {
    const { b, secret, ref } = await withNumbers();
    expect(await b.json("POST", "/auth/place/open", { ref, secret: randomToken(32) })).toEqual({ status: 403, body: { left: 4 } });
    expect((await b.json("POST", "/auth/place/open", { ref, secret })).status).toBe(200);
    expect(await b.signedIn()).toBe(true);
    expect(b.jar.has("__Host-gt_away")).toBe(false);
    expect((await b.place()).here).toMatchObject({ numbers: true, open: true });
  });

  it("stop working after five wrong, in however many tabs, and the right ones too", async () => {
    const { b, at, secret, ref } = await withNumbers();
    const lefts = await Promise.all(Array.from({ length: 6 }, () => b.json("POST", "/auth/place/open", { ref, secret: randomToken(32) })));
    expect(lefts.map((r) => r.body.left).sort()).toEqual([0, 0, 1, 2, 3, 4]);
    expect((await b.json("POST", "/auth/place/open", { ref, secret })).body).toEqual({ left: 0 });
    expect(await b.signedIn()).toBe(false);
    /* The mail opens it, and new numbers are to be chosen. */
    expect((await mailed(b, at)).status).toBe(303);
    expect((await b.place()).here).toMatchObject({ numbers: false, open: true });
  });

  it("take as long right as wrong", async () => {
    const { b, secret, ref } = await withNumbers();
    const time = async (s: string) => { const t = Date.now(); await b.send("POST", "/auth/place/open", { ref, secret: s }); return Date.now() - t; };
    expect(await time(randomToken(32))).toBeGreaterThanOrEqual(590);
    expect(await time(secret)).toBeGreaterThanOrEqual(590);
  });
});

describe("the other ways back", () => {
  it("a passkey opens it only when it checked the person", async () => {
    const a = await adult({ email: false }), dev = await authenticator();
    const add = (await a.b.json("POST", "/auth/passkeys/options", {})).body;
    expect((await a.b.json("POST", "/auth/passkeys", { token: add.token, ...(await dev.create(add.publicKey.challenge)) })).status).toBe(200);
    await a.b.json("POST", "/auth/place/away");
    const use = async (flags: number) => {
      const o = (await a.b.json("POST", "/auth/passkey/options?verify=1", {})).body;
      expect(o.publicKey.userVerification).toBe("required");
      return a.b.json("POST", "/auth/passkey", { token: o.token, place: true, ...(await dev.get(o.publicKey.challenge, { flags })) });
    };
    expect((await use(0x01)).body.error).toBe("not_verified");
    expect(await a.b.signedIn()).toBe(false);
    expect((await use(0x05)).status).toBe(200);
    expect(await a.b.signedIn()).toBe(true);
  });

  it("a link by email goes to the account's own address, which the page is not told", async () => {
    const { b, at, ref } = await withNumbers(), was = globalThis.fetch;
    const sent: any[] = [];
    globalThis.fetch = (async (_u: any, init: any) => { sent.push(JSON.parse(init.body)); return new Response("{}", { status: 200 }); }) as any;
    try {
      const r = await b.json("POST", "/auth/place/mail", { ref });
      expect(r).toEqual({ status: 200, body: { ok: true } });
      expect(sent.map((m) => m.to)).toEqual([[at]]);
      expect((await new Browser().json("POST", "/auth/place/mail", { ref })).status).toBe(404);
      const token = decodeURIComponent(/token=([^\s]+)/.exec(sent[0].text)![1]!);
      const done = await b.send("POST", "/auth/email/verify", new URLSearchParams({ token }), true);
      expect(done.headers.get("Location")).toBe("https://guerillatype.com/who/?auth=ok");
      expect(await b.signedIn()).toBe(true);
    } finally { globalThis.fetch = was; }
  });

  it("the person's own press on another device lets that computer in, for a quarter of an hour", async () => {
    const { b, signIn, ref } = await withNumbers();
    const phone = await signIn(), stranger = (await adult()).b;
    expect((await phone.json("GET", "/auth/places")).body.places).toMatchObject([{ ref, browser: "Chrome on Windows", letIn: false }]);
    expect((await stranger.json("POST", "/auth/places/let-in", { ref })).status).toBe(404);
    expect((await b.json("POST", "/auth/place/open", { ref })).status).toBe(400);
    expect((await phone.json("POST", "/auth/places/let-in", { ref })).status).toBe(200);
    await env.DB.prepare("UPDATE places SET let_in_at = ?").bind(new Date(Date.now() - 16 * 60e3).toISOString()).run();
    expect((await b.place()).away[0].letIn).toBe(false);
    await phone.json("POST", "/auth/places/let-in", { ref });
    expect((await b.json("POST", "/auth/place/open", { ref })).status).toBe(200);
    expect(await b.signedIn()).toBe(true);
    expect((await phone.json("GET", "/auth/places")).body.places).toEqual([]);
  });
});

describe("it stays put away", () => {
  it("past thirty days, and when the account signs out everywhere", async () => {
    const { b, signIn, secret, ref } = await withNumbers();
    const phone = await signIn();
    await env.DB.prepare("UPDATE places SET put_away_at = ?").bind(new Date(Date.now() - 90 * 864e5).toISOString()).run();
    expect((await phone.send("POST", "/auth/logout-all")).status).toBe(200);
    await sweepPlaces(env);
    expect(await b.signedIn()).toBe(false);
    expect((await b.place()).away[0]).toMatchObject({ ref, left: 5 });
    expect((await b.json("POST", "/auth/place/open", { ref, secret })).status).toBe(200);
  });

  it("a sign-in that is no proof makes no session here, and does elsewhere", async () => {
    const { b, u } = await withNumbers();
    const { signInHere } = await import("../src/auth/place.js");
    const req = (jar: Map<string, string>) => new Request("https://api.test/", { headers: { Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } });
    expect(await signInHere(env, req(b.jar), u.id, false)).toEqual({ away: true, cookies: [] });
    expect((await signInHere(env, req(new Map()), u.id, false)).cookies.length).toBe(1);
  });

  it("tells a proof from a mere sign-in where the sign-in had ended first", async () => {
    const a = await adult();
    expect((await a.b.place()).here.open).toBe(false);
    const c = new Browser();
    await mailed(c, a.at);
    expect((await c.place()).here.open).toBe(true);
    const d = new Browser();
    await mailed(d, a.at, "/");
    expect((await d.place()).here.open).toBe(false);
  });

  it("goes with the account, after a year, or when the person ends it, and opens nothing by going", async () => {
    const gone = async (b: Browser) => {
      expect(await b.place()).toEqual({ away: [], here: null });
      expect(await b.signedIn()).toBe(false);
    };
    const x = await withNumbers();
    expect((await (await x.signIn()).send("DELETE", "/auth/account")).status).toBe(200);
    await gone(x.b);

    const y = await withNumbers();
    await env.DB.prepare("UPDATE places SET put_away_at = ?").bind(new Date(Date.now() - 364 * 864e5).toISOString()).run();
    await sweepPlaces(env);
    expect((await y.b.place()).away.length).toBe(1);
    await env.DB.prepare("UPDATE places SET put_away_at = ?").bind(new Date(Date.now() - 366 * 864e5).toISOString()).run();
    await sweepPlaces(env);
    await gone(y.b);

    const z = await withNumbers(), stranger = (await adult()).b;
    await stranger.json("POST", "/auth/places/end", { ref: z.ref });
    expect((await z.b.place()).away.length).toBe(1);
    expect((await (await z.signIn()).json("POST", "/auth/places/end", { ref: z.ref })).status).toBe(200);
    await gone(z.b);
    /* The right numbers open nothing now; a link by email, which proves
       who it is, does, and the old mark goes. */
    expect((await z.b.json("POST", "/auth/place/open", { ref: z.ref, secret: z.secret })).status).toBe(404);
    await mailed(z.b, z.at);
    expect((await z.b.place()).here).toMatchObject({ user: z.u.id, open: true });
    expect(z.b.jar.has("__Host-gt_away")).toBe(false);
  });

  it("two people's places in one browser are apart", async () => {
    const x = await withNumbers(), y = await adult();
    await y.signIn(x.b);
    const s2 = randomToken(32);
    await x.b.json("PUT", "/auth/place/numbers", { secret: s2 });
    const { ref } = (await x.b.json("POST", "/auth/place/away")).body;
    expect((await x.b.place()).away.length).toBe(2);
    expect((await x.b.json("POST", "/auth/place/open", { ref: x.ref, secret: s2 })).body.left).toBe(4);
    expect((await x.b.json("POST", "/auth/place/open", { ref, secret: s2 })).status).toBe(200);
    expect((await x.b.json("GET", "/auth/me")).body.user.id).toBe(y.u.id);
    expect((await x.b.place()).away.map((p: any) => p.user)).toEqual([x.u.id]);
  });
});
