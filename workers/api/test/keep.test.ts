import { SELF, env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { resolveUser } from "../src/db.js";
import { mintSession } from "../src/auth/session.js";
import { ACCOUNT_TEXT_CHARS, TEXT_MAX_CHARS, MAX_TEXT_BYTES, MAX_TEXT_INFLATED, textChars } from "../src/sync/keep.js";

/* What an account keeps beside its profiles (release 41c; src/sync/keep.ts):
   the account's own things per device, the words of a person's own texts
   under the owner's caps, and the replays of personal bests. */

const PROFILE = "11111111-2222-4333-8444-555555555555";
const DEV_A = "aaaaaaaa-1111-4222-8333-444444444444";
const DEV_B = "bbbbbbbb-1111-4222-8333-444444444444";
const API = "https://api.test";

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM account_blobs"),
    env.DB.prepare("DELETE FROM account_texts"),
    env.DB.prepare("DELETE FROM best_replays"),
    env.DB.prepare("DELETE FROM profile_tombstones"),
    env.DB.prepare("DELETE FROM profile_blobs"),
    env.DB.prepare("DELETE FROM sessions"),
    env.DB.prepare("DELETE FROM identities"),
    env.DB.prepare("DELETE FROM users"),
  ]);
});

let n = 0;
async function signIn() {
  n++;
  const u = await resolveUser(env, "google", { providerUserId: `keep-${n}`, email: `keep${n}@example.com`, name: null, avatarUrl: null });
  const { token } = await mintSession(env, u.id, "test");
  return { u, h: { Authorization: `Bearer ${token}`, Origin: "https://guerillatype.com" } as Record<string, string> };
}
const manifest = async (h: Record<string, string>) => (await SELF.fetch(`${API}/sync`, { headers: h })).json<any>();
const gzip = async (text: string) => new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
const textBody = (segments: string[], chapters?: unknown) => JSON.stringify({ v: 1, segments, ...(chapters ? { chapters } : {}) });
const putText = (id: string, body: BodyInit, h: Record<string, string>) =>
  SELF.fetch(`${API}/sync/texts/${id}`, { method: "PUT", headers: h, body });
const words = (count: number) => "a".repeat(count);

describe("the account's own things, one copy per device", () => {
  it("round-trips each device's copy and lists them in the manifest", async () => {
    const { h } = await signIn();
    expect((await SELF.fetch(`${API}/sync/account?device=${DEV_A}`, { method: "PUT", headers: h, body: "laptop-lists" })).status).toBe(200);
    expect((await SELF.fetch(`${API}/sync/account?device=${DEV_B}`, { method: "PUT", headers: h, body: "phone-lists" })).status).toBe(200);
    const m = await manifest(h);
    expect(m.keep.devices.map((d: any) => d.deviceId).sort()).toEqual([DEV_A, DEV_B]);
    expect(await (await SELF.fetch(`${API}/sync/account/${DEV_A}`, { headers: h })).text()).toBe("laptop-lists");
    expect(await (await SELF.fetch(`${API}/sync/account/${DEV_B}`, { headers: h })).text()).toBe("phone-lists");
    // Replacing keeps one row per device.
    await SELF.fetch(`${API}/sync/account?device=${DEV_A}`, { method: "PUT", headers: h, body: "laptop-2" });
    expect((await manifest(h)).keep.devices).toHaveLength(2);
    expect(await (await SELF.fetch(`${API}/sync/account/${DEV_A}`, { headers: h })).text()).toBe("laptop-2");
  });

  it("needs a session and a well-formed device id, and refuses an untrusted origin", async () => {
    expect((await SELF.fetch(`${API}/sync/account?device=${DEV_A}`, { method: "PUT", headers: { Origin: "https://guerillatype.com" }, body: "x" })).status).toBe(401);
    const { h } = await signIn();
    expect((await SELF.fetch(`${API}/sync/account?device=../x`, { method: "PUT", headers: h, body: "x" })).status).toBe(400);
    expect((await SELF.fetch(`${API}/sync/account/..%2Fx`, { headers: h })).status).toBe(400);
    expect((await SELF.fetch(`${API}/sync/account/${DEV_B}`, { headers: h })).status).toBe(404);
  });

  it("an old manifest's fields are unchanged; `keep` says this Worker holds the rest", async () => {
    const { h } = await signIn();
    const m = await manifest(h);
    expect(m.profiles).toEqual([]);
    expect(m.deleted).toEqual([]);
    /* The caps it holds are stated, so a page can use the smaller of its own
       and these; a Worker from before them states none. */
    expect(m.keep).toEqual({ caps: { text: 2_000_000, account: 20_000_000 }, devices: [], texts: [], replays: [] });
    expect(m.keep.caps).toEqual({ text: TEXT_MAX_CHARS, account: ACCOUNT_TEXT_CHARS });
  });
});

describe("a person's own texts, under the owner's caps", () => {
  it("counts the characters it was sent, the larger of segments and chapters", () => {
    expect(textChars({ v: 1, segments: ["abc", "de"] })).toBe(5);
    expect(textChars({ v: 1, segments: ["abc"], chapters: [{ title: "One", paragraphs: [{ id: "p0", text: "abcdef" }] }] })).toBe(6);
    expect(() => textChars({ v: 1, segments: ["a"], extra: "hidden words" })).toThrow();
    expect(() => textChars({ v: 1, segments: ["a"], chapters: [{ title: "T", paragraphs: [{ id: "p0", text: "x", more: "y" }] }] })).toThrow();
    expect(() => textChars({ v: 1, segments: [1] })).toThrow();
  });

  it("round-trips a compressed text, lists it with its count and nothing that names it", async () => {
    const { h } = await signIn();
    const body = await gzip(textBody(["Call me Ishmael.", " Some years ago."]));
    const r = await putText("c_abc123", body, h);
    expect(r.status).toBe(200);
    expect((await r.json<any>()).chars).toBe(32);
    const m = await manifest(h);
    expect(m.keep.texts).toEqual([{ id: "c_abc123", chars: 32, updatedAt: expect.any(String) }]);
    const back = new Uint8Array(await (await SELF.fetch(`${API}/sync/texts/c_abc123`, { headers: h })).arrayBuffer());
    expect([...back]).toEqual([...body]);
    const { results } = await env.DB.prepare("SELECT * FROM account_texts").all<any>();
    expect(Object.keys(results[0]).sort()).toEqual(["bytes", "chars", "text_id", "updated_at", "user_id"]);
  });

  it("holds the caps of release 490: 2,000,000 characters a text, 20,000,000 in all, and the bytes to fit them", () => {
    expect(TEXT_MAX_CHARS).toBe(2_000_000);
    expect(ACCOUNT_TEXT_CHARS).toBe(20_000_000);
    expect(MAX_TEXT_BYTES).toBe(4 * 1024 * 1024);
    expect(MAX_TEXT_INFLATED).toBe(12 * 1024 * 1024);
    // A whole text held twice (segments and chapters) at three bytes a character fits what is read.
    expect(TEXT_MAX_CHARS * 2 * 3 + 64 * 1024).toBeLessThanOrEqual(MAX_TEXT_INFLATED);
  });

  it("refuses a text over 2,000,000 characters, and takes one at exactly 2,000,000, with its chapters too", async () => {
    const { h } = await signIn();
    const over = await putText("c_over01", await gzip(textBody([words(TEXT_MAX_CHARS + 1)])), h);
    expect(over.status).toBe(413);
    expect((await over.json<any>()).error).toBe("text_too_long");
    const chap = await putText("c_over02", await gzip(textBody(["short"], [{ title: "T", paragraphs: [{ id: "p0", text: words(TEXT_MAX_CHARS + 1) }] }])), h);
    expect(chap.status).toBe(413);
    expect((await putText("c_exact1", await gzip(textBody([words(TEXT_MAX_CHARS)])), h)).status).toBe(200);
    expect((await manifest(h)).keep.texts.map((t: any) => t.id)).toEqual(["c_exact1"]);
    // The words twice over, as a page sends a text with chapters, still read whole.
    const both = await putText("c_exact2", await gzip(textBody([words(TEXT_MAX_CHARS)], [{ title: "T", paragraphs: [{ id: "p0", text: words(TEXT_MAX_CHARS) }] }])), h);
    expect(both.status).toBe(200);
    expect((await both.json<any>()).chars).toBe(TEXT_MAX_CHARS);
  });

  it("holds the byte bounds: more than 4 MB sent, or 12 MB read, is refused as too long, before it is parsed", async () => {
    const { h } = await signIn();
    // Sent: a body over MAX_TEXT_BYTES is refused whatever it holds.
    const big = new Uint8Array(MAX_TEXT_BYTES + 1);
    for (let i = 0; i < big.length; i++) big[i] = (i * 2654435761) >>> 24;
    const sent = await putText("c_bytes1", big, h);
    expect(sent.status).toBe(413);
    // Read: a small body that inflates past MAX_TEXT_INFLATED is stopped on the way.
    const inflated = await putText("c_bytes2", await gzip(textBody([words(MAX_TEXT_INFLATED + 10)])), h);
    expect(inflated.status).toBe(413);
    expect((await inflated.json<any>()).error).toBe("text_too_long");
    expect((await manifest(h)).keep.texts).toEqual([]);
  });

  it("holds an account to 20,000,000 characters; replacing a text counts it once", async () => {
    const { h } = await signIn();
    const each = await gzip(textBody([words(TEXT_MAX_CHARS)]));
    for (let i = 0; i < ACCOUNT_TEXT_CHARS / TEXT_MAX_CHARS; i++) {
      expect((await putText(`c_full${i}x`, each, h)).status).toBe(200);
    }
    const full = await putText("c_onemore", await gzip(textBody(["x"])), h);
    expect(full.status).toBe(413);
    expect((await full.json<any>()).error).toBe("texts_full");
    // The same text sent again is a replacement, not more characters.
    expect((await putText("c_full0x", each, h)).status).toBe(200);
    // A smaller one in its place makes room.
    expect((await putText("c_full0x", await gzip(textBody([words(10)])), h)).status).toBe(200);
    expect((await putText("c_onemore", await gzip(textBody(["x"])), h)).status).toBe(200);
  });

  it("refuses what is not a text, and ids that would escape the prefix", async () => {
    const { h } = await signIn();
    expect((await putText("c_bad001", JSON.stringify({ v: 1, segments: ["a"], title: "My diary" }), h)).status).toBe(400);
    expect((await putText("c_bad002", "not json", h)).status).toBe(400);
    expect((await putText("..%2Fp", textBody(["a"]), h)).status).toBe(400);
    expect((await putText("c_ok0001", textBody(["plain json is fine too"]), h)).status).toBe(200);
  });

  it("delete takes the words and the row; deleting what is not there is not an error", async () => {
    const { h, u } = await signIn();
    await putText("c_gone01", textBody(["words"]), h);
    expect((await SELF.fetch(`${API}/sync/texts/c_gone01`, { method: "DELETE", headers: h })).status).toBe(200);
    expect((await manifest(h)).keep.texts).toEqual([]);
    expect((await env.SYNC.list({ prefix: `u/${u.id}/t/` })).objects).toHaveLength(0);
    expect((await SELF.fetch(`${API}/sync/texts/c_gone01`, { method: "DELETE", headers: h })).status).toBe(200);
    expect((await SELF.fetch(`${API}/sync/texts/c_gone01`, { headers: h })).status).toBe(404);
  });

  it("one account's texts are never another's", async () => {
    const a = await signIn();
    const b = await signIn();
    await putText("c_same01", textBody(["mine"]), a.h);
    expect((await SELF.fetch(`${API}/sync/texts/c_same01`, { headers: b.h })).status).toBe(404);
    expect((await manifest(b.h)).keep.texts).toEqual([]);
  });

  it("a text moves the account's revision, so another device sees it", async () => {
    const { h, u } = await signIn();
    const rev0 = (await manifest(h)).rev;
    await putText("c_rev001", textBody(["x"]), h);
    const rev1 = (await env.DB.prepare("SELECT sync_rev FROM users WHERE id = ?").bind(u.id).first<any>()).sync_rev;
    expect(rev1).not.toBe(rev0);
    const unchanged = await (await SELF.fetch(`${API}/sync?rev=${rev0}`, { headers: h })).json<any>();
    expect(unchanged.unchanged).toBeUndefined();
    expect(unchanged.keep.texts).toHaveLength(1);
  });
});

describe("replays of personal bests", () => {
  const putReplay = (run: string, body: BodyInit, h: Record<string, string>, profile = PROFILE) =>
    SELF.fetch(`${API}/sync/${profile}/replays/${run}`, { method: "PUT", headers: h, body });

  it("round-trips one, lists it, and deletes it when its best is beaten", async () => {
    const { h } = await signIn();
    expect((await putReplay("s_old123", "old-keys", h)).status).toBe(200);
    expect((await putReplay("s_new456", "new-keys", h)).status).toBe(200);
    expect((await manifest(h)).keep.replays).toEqual([{ profileId: PROFILE, id: "s_new456" }, { profileId: PROFILE, id: "s_old123" }]);
    expect(await (await SELF.fetch(`${API}/sync/${PROFILE}/replays/s_old123`, { headers: h })).text()).toBe("old-keys");
    expect((await SELF.fetch(`${API}/sync/${PROFILE}/replays/s_old123`, { method: "DELETE", headers: h })).status).toBe(200);
    expect((await manifest(h)).keep.replays).toEqual([{ profileId: PROFILE, id: "s_new456" }]);
    expect((await SELF.fetch(`${API}/sync/${PROFILE}/replays/s_old123`, { headers: h })).status).toBe(404);
  });

  it("refuses one for a deleted profile, and deleting a profile deletes its replays", async () => {
    const { h, u } = await signIn();
    await SELF.fetch(`${API}/sync/${PROFILE}?device=${DEV_A}&name=Default`, { method: "PUT", headers: h, body: "profile" });
    await putReplay("s_best01", "keys", h);
    await SELF.fetch(`${API}/sync/${PROFILE}`, { method: "DELETE", headers: h });
    expect((await manifest(h)).keep.replays).toEqual([]);
    expect((await env.SYNC.list({ prefix: `u/${u.id}/p/${PROFILE}/` })).objects).toHaveLength(0);
    expect((await putReplay("s_best02", "keys", h)).status).toBe(409);
  });

  it("refuses one past its size, and a malformed id", async () => {
    const { h } = await signIn();
    expect((await putReplay("s_big001", new Uint8Array(256 * 1024 + 1), h)).status).toBe(413);
    expect((await putReplay("s_x%2F..", "keys", h)).status).toBe(400);
    expect((await putReplay("s_ok0001", "keys", h, "not-a-profile")).status).toBe(400);
  });
});

describe("keep on this device only, and deleting the account", () => {
  it("a profile taken out with Keep on this device only is listed as kept, not as deleted", async () => {
    const { h } = await signIn();
    await SELF.fetch(`${API}/sync/${PROFILE}?device=${DEV_A}&name=Kids`, { method: "PUT", headers: h, body: "kids" });
    const r = await SELF.fetch(`${API}/sync/${PROFILE}?kept=1`, { method: "DELETE", headers: h });
    expect((await r.json<any>()).kept).toBe(true);
    const m = await manifest(h);
    expect(m.profiles).toEqual([]);
    expect(m.deleted).toEqual([{ id: PROFILE, deletedAt: expect.any(String), kept: true }]);
    // Switched on again from a device: the upload brings it back, as a
    // deleted profile's does (resurrect), and the record goes.
    expect((await SELF.fetch(`${API}/sync/${PROFILE}?device=${DEV_A}&name=Kids&resurrect=1`, { method: "PUT", headers: h, body: "kids" })).status).toBe(200);
    expect((await manifest(h)).deleted).toEqual([]);
  });

  it("the account's things count toward its 32 MB, as its profiles do", async () => {
    const { h, u } = await signIn();
    // Pretend the account already holds almost all of it in texts.
    await env.DB.prepare("INSERT INTO account_texts (user_id, text_id, chars, bytes, updated_at) VALUES (?, 'c_huge01', 0, ?, '2026-11-15T00:00:00.000Z')")
      .bind(u.id, 32 * 1024 * 1024 - 10).run();
    const r = await SELF.fetch(`${API}/sync/${PROFILE}?device=${DEV_A}&name=Default`, { method: "PUT", headers: h, body: "more than ten bytes" });
    expect(r.status).toBe(413);
    expect((await r.json<any>()).error).toBe("account_full");
    const a = await SELF.fetch(`${API}/sync/account?device=${DEV_A}`, { method: "PUT", headers: h, body: "more than ten bytes" });
    expect(a.status).toBe(413);
  });

  it("deleting the account deletes every kept thing: rows and objects", async () => {
    const { h, u } = await signIn();
    await SELF.fetch(`${API}/sync/account?device=${DEV_A}`, { method: "PUT", headers: h, body: "lists" });
    await putText("c_mine01", textBody(["my words"]), h);
    await SELF.fetch(`${API}/sync/${PROFILE}/replays/s_best01`, { method: "PUT", headers: h, body: "keys" });
    expect((await env.SYNC.list({ prefix: `u/${u.id}/` })).objects.length).toBe(3);
    expect((await SELF.fetch(`${API}/auth/account`, { method: "DELETE", headers: h })).status).toBe(200);
    expect((await env.SYNC.list({ prefix: `u/${u.id}/` })).objects).toHaveLength(0);
    for (const t of ["account_blobs", "account_texts", "best_replays"]) {
      expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<any>()).n).toBe(0);
    }
  });
});

/* Release 249 (the owner, November 30, 2026): the keys of progress links
   travel in the account's own copy of its things, as short links' keys
   do, so a link made on one device can be withdrawn from another. The
   progress link service still holds no account. */
describe("progress links' keys, in the account's copy", () => {
  const SNAP = { v: 1, wpm: 52.3, acc: 96.4, days: 41, keys: [{ k: "q", acc: 88, wpm: 31.3 }] };
  const anon = (method: string, path: string, body?: unknown) => SELF.fetch(`${API}${path}`, {
    method, headers: { Origin: "https://guerillatype.com", "Content-Type": "application/json", "CF-Connecting-IP": `198.51.100.${Math.floor(Math.random() * 200) + 20}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  it("a link made on the laptop is withdrawn from the phone with the key the account kept", async () => {
    const { h, u } = await signIn();
    const made = await anon("POST", "/progress", { snapshot: SNAP });
    expect(made.status).toBe(201);
    const link = await made.json<any>();
    // The laptop's copy, as sync/keep.js sends it (social/progress-keys.js).
    const copy = JSON.stringify({ v: 1, lists: [], links: [], texts: [], progress: [{ p: PROFILE, c: link.code, k: link.token, x: link.expires, at: new Date().toISOString() }] });
    expect((await SELF.fetch(`${API}/sync/account?device=${DEV_A}`, { method: "PUT", headers: h, body: await gzip(copy) })).status).toBe(200);
    // The phone: the same account, a session of its own.
    const { token } = await mintSession(env, u.id, "phone");
    const hp = { Authorization: `Bearer ${token}`, Origin: "https://guerillatype.com" };
    expect((await manifest(hp)).keep.devices.map((d: any) => d.deviceId)).toEqual([DEV_A]);
    const got = await SELF.fetch(`${API}/sync/account/${DEV_A}`, { headers: hp });
    const bytes = new Uint8Array(await got.arrayBuffer());
    const text = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
    expect(text).toBe(copy);
    const key = JSON.parse(text).progress[0];
    expect((await anon("GET", `/progress/${key.c}`)).status).toBe(200);
    expect((await anon("DELETE", `/progress/${key.c}`, { token: key.k })).status).toBe(204);
    expect((await anon("GET", `/progress/${key.c}`)).status).toBe(404);
  });

  it("the progress link service never learns the account: its row holds no user", async () => {
    const made = await anon("POST", "/progress", { snapshot: SNAP });
    const link = await made.json<any>();
    const cols = (await env.DB.prepare("PRAGMA table_info(progress_links)").all<any>()).results.map((c: any) => c.name);
    expect(cols).not.toContain("user_id");
    expect(await env.DB.prepare("SELECT code FROM progress_links WHERE code = ?").bind(link.code).first<any>()).toBeTruthy();
  });

  it("another account cannot read the copy that holds the keys", async () => {
    const { h } = await signIn();
    await SELF.fetch(`${API}/sync/account?device=${DEV_A}`, { method: "PUT", headers: h, body: "keys" });
    const other = await signIn();
    expect((await SELF.fetch(`${API}/sync/account/${DEV_A}`, { headers: other.h })).status).toBe(404);
  });
});
