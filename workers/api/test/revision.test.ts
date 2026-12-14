/* The per-account sync revision (migration 0009).

   GET /sync?rev=<what the client holds> answers "unchanged" from the
   session lookup alone when nothing the manifest reports has changed.
   That is only safe if EVERY change moves the revision, and if no
   interleaving of a write with a manifest read can leave a client holding
   a revision that hides a change. Both are tested here, and the cost of
   the unchanged answer is counted, query by query. */
import { SELF, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { resolveUser } from "../src/db.js";
import { mintSession, TOUCH_EVERY_MS } from "../src/auth/session.js";
import { runSweep } from "../src/sweep.js";
import worker from "../src/index.js";

const APP = "https://guerillatype.com";
const PROFILE = "11111111-2222-4333-8444-555555555555";
const OTHER = "99999999-8888-4777-8666-555555555555";
const DEV_A = "aaaaaaaa-1111-4222-8333-444444444444";
const DEV_B = "bbbbbbbb-1111-4222-8333-444444444444";

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM deleted_users"),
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
  const u = await resolveUser(env, "google", { providerUserId: `rev-${n}`, email: `rev${n}@example.com`, name: null, avatarUrl: null });
  const { token } = await mintSession(env, u.id, "test");
  return { u, token, h: { Authorization: `Bearer ${token}`, Origin: APP } as Record<string, string> };
}

const put = (h: Record<string, string>, profileId: string, device: string, body: string, extra = "") =>
  SELF.fetch(`https://api.test/sync/${profileId}?device=${device}&name=Default${extra}`, { method: "PUT", headers: h, body });
const forget = (h: Record<string, string>, profileId: string) =>
  SELF.fetch(`https://api.test/sync/${profileId}`, { method: "DELETE", headers: h });
const manifest = async (h: Record<string, string>, rev?: string) =>
  (await SELF.fetch(`https://api.test/sync${rev !== undefined ? `?rev=${encodeURIComponent(rev)}` : ""}`, { headers: h })).json<any>();
const dbRev = async (userId: string) =>
  (await env.DB.prepare("SELECT sync_rev FROM users WHERE id = ?").bind(userId).first<any>())?.sync_rev;

/* A D1 binding that writes down every statement prepared through it.
   Every query the Worker runs is prepared first, so the list is the
   queries a request cost. `around` lets a test run its own write just
   before or just after the Worker's batch, which is how a write from
   another device lands in the middle of a manifest request. */
function countingEnv(around?: { beforeBatch?: () => Promise<void>; afterBatch?: () => Promise<void> }) {
  const prepared: string[] = [];
  const db = env.DB;
  const DB = {
    prepare(sql: string) { prepared.push(sql.replace(/\s+/g, " ").trim()); return db.prepare(sql); },
    async batch(stmts: D1PreparedStatement[]) {
      if (around?.beforeBatch) await around.beforeBatch();
      const out = await db.batch(stmts);
      if (around?.afterBatch) await around.afterBatch();
      return out;
    },
    exec: (sql: string) => db.exec(sql),
    dump: () => (db as any).dump(),
    withSession: (...a: any[]) => (db as any).withSession(...a),
  } as unknown as D1Database;
  return { env: { ...env, DB }, prepared };
}

async function fetchWith(e: any, path: string, h: Record<string, string>) {
  const ctx = createExecutionContext();
  const r = await worker.fetch(new Request(`https://api.test${path}`, { headers: h }), e, ctx);
  await waitOnExecutionContext(ctx);
  return r;
}

describe("the unchanged manifest", () => {
  it("costs one query: the session lookup, which carries the revision", async () => {
    const { h } = await signIn();
    await put(h, PROFILE, DEV_A, "a");
    await put(h, OTHER, DEV_B, "b");
    await forget(h, OTHER);
    const full = await manifest(h);
    expect(typeof full.rev).toBe("string");
    expect(full.rev).not.toBe("");

    const counted = countingEnv();
    const r = await fetchWith(counted.env, `/sync?rev=${full.rev}`, h);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ unchanged: true, rev: full.rev });
    expect(counted.prepared).toHaveLength(1);
    expect(counted.prepared[0]).toMatch(/FROM sessions s JOIN users u/);
  });

  it("a full manifest is the session lookup and one batch, and its revision is read inside that batch", async () => {
    const { h } = await signIn();
    await put(h, PROFILE, DEV_A, "a");
    const counted = countingEnv();
    const r = await (await fetchWith(counted.env, "/sync", h)).json<any>();
    expect(r.profiles).toHaveLength(1);
    /* The session, then one batch: the profiles' copies, the tombstones,
       the three kinds of thing the account keeps beside them (release
       41c), and the revision, last. */
    expect(counted.prepared).toHaveLength(7);
    expect(counted.prepared[6]).toMatch(/SELECT sync_rev FROM users/);
  });

  it("a revision that is not current, or none, gets the whole manifest", async () => {
    const { h } = await signIn();
    await put(h, PROFILE, DEV_A, "a");
    for (const rev of [undefined, "", "0000000000000000", "not-a-rev"]) {
      const m = await manifest(h, rev);
      expect(m.unchanged, String(rev)).toBeUndefined();
      expect(m.profiles.map((p: any) => p.id)).toEqual([PROFILE]);
    }
  });

  it("a new account with no revision yet is never answered unchanged", async () => {
    const { h, u } = await signIn();
    expect(await dbRev(u.id)).toBe("");
    const m = await manifest(h, "");
    expect(m).toEqual({ profiles: [], deleted: [], keep: { caps: { text: 2_000_000, account: 20_000_000 }, devices: [], texts: [], replays: [] }, rev: "" });
  });

  it("is a simple cross-origin GET: no custom header, and the answer carries CORS", async () => {
    const { h } = await signIn();
    await put(h, PROFILE, DEV_A, "a");
    const { rev } = await manifest(h);
    const r = await SELF.fetch(`https://api.test/sync?rev=${rev}`, { headers: h });
    expect(r.headers.get("Access-Control-Allow-Origin")).toBe(APP);
    expect(r.headers.get("Cache-Control")).toBe("no-store");
  });

  it("an authenticated request writes the session's last-used time at most every five minutes", async () => {
    const { h, token } = await signIn();
    const sid = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))
      .then((b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""));
    const counted = countingEnv();
    await fetchWith(counted.env, "/sync?rev=x", h);
    expect(counted.prepared.some((q) => q.startsWith("UPDATE sessions"))).toBe(false);

    const old = new Date(Date.now() - TOUCH_EVERY_MS - 1000).toISOString();
    await env.DB.prepare("UPDATE sessions SET last_seen_at = ? WHERE id = ?").bind(old, sid).run();
    const again = countingEnv();
    await fetchWith(again.env, "/sync?rev=x", h);
    expect(again.prepared.some((q) => q.startsWith("UPDATE sessions"))).toBe(true);
    const seen = (await env.DB.prepare("SELECT last_seen_at FROM sessions WHERE id = ?").bind(sid).first<any>()).last_seen_at;
    expect(Date.parse(seen)).toBeGreaterThan(Date.parse(old));
  });
});

describe("every change moves the revision", () => {
  /* Holds the revision a client last saw, and checks after each step
     that the client is (or is not) told something changed. */
  async function watcher(h: Record<string, string>) {
    let rev = (await manifest(h)).rev as string;
    return {
      async changed(label: string) {
        const m = await manifest(h, rev);
        expect(m.unchanged, `${label}: should be a change`).toBeUndefined();
        expect(m.rev, label).not.toBe(rev);
        rev = m.rev;
        // ...and the new revision is current at once.
        expect((await manifest(h, rev)).unchanged, `${label}: then unchanged`).toBe(true);
        return m;
      },
      async same(label: string) {
        expect((await manifest(h, rev)).unchanged, `${label}: should not be a change`).toBe(true);
      },
    };
  }

  it("uploads: a new profile, a new device, the same device again, a renamed one", async () => {
    const { h } = await signIn();
    const w = await watcher(h);
    await put(h, PROFILE, DEV_A, "one");
    await w.changed("first upload");
    await put(h, PROFILE, DEV_B, "two");
    await w.changed("second device");
    await put(h, PROFILE, DEV_A, "one-again");
    await w.changed("same device, new bytes");
    await put(h, PROFILE, DEV_A, "one-again");
    await w.changed("same bytes again: updatedAt moved");
    await SELF.fetch(`https://api.test/sync/${PROFILE}?device=${DEV_A}&name=Renamed`, { method: "PUT", headers: h, body: "x" });
    const m = await w.changed("renamed");
    expect(m.profiles[0].name).toBe("Renamed");
  });

  it("deletions: a profile deleted, deleted again, deleted though never synced, and brought back", async () => {
    const { h } = await signIn();
    await put(h, PROFILE, DEV_A, "one");
    const w = await watcher(h);
    await forget(h, PROFILE);
    let m = await w.changed("deleted");
    expect(m.deleted.map((d: any) => d.id)).toEqual([PROFILE]);
    await SELF.fetch(`https://api.test/sync/${PROFILE}?madeAt=2026-01-01T00:00:00.000Z`, { method: "DELETE", headers: h });
    m = await w.changed("deleted again, with another time");
    expect(m.deleted[0].deletedAt).toBe("2026-01-01T00:00:00.000Z");
    await forget(h, OTHER);
    await w.changed("a profile that was never synced");
    expect((await put(h, PROFILE, DEV_B, "after", "&resurrect=1")).status).toBe(200);
    m = await w.changed("brought back");
    expect(m.deleted.map((d: any) => d.id)).toEqual([OTHER]);
  });

  it("the tombstone bound dropping the oldest, and the hourly sweep of year-old tombstones", async () => {
    const { h, u } = await signIn();
    const uuid = (i: number) => `${i.toString(16).padStart(8, "0")}-0000-4000-8000-000000000000`;
    await env.DB.batch(Array.from({ length: 200 }, (_, i) => env.DB.prepare(
      "INSERT INTO profile_tombstones (user_id, profile_id, deleted_at) VALUES (?, ?, ?)",
    ).bind(u.id, uuid(i + 1), new Date(Date.UTC(2026, 0, 1, 0, 0, i)).toISOString())));
    const w = await watcher(h);
    await forget(h, PROFILE);
    await w.changed("bound");

    const old = new Date(Date.now() - 400 * 86_400_000).toISOString();
    await env.DB.prepare("UPDATE profile_tombstones SET deleted_at = ? WHERE user_id = ?").bind(old, u.id).run();
    await w.changed("direct edit of tombstones");
    await runSweep(env);
    const m = await w.changed("swept");
    expect(m.deleted).toEqual([]);
  });

  it("nothing else moves it: refused uploads, reads, and another account's changes", async () => {
    const a = await signIn();
    const b = await signIn();
    await put(a.h, PROFILE, DEV_A, "one");
    await forget(a.h, OTHER);
    const w = await watcher(a.h);
    expect((await put(a.h, OTHER, DEV_A, "stale")).status).toBe(409);
    await w.same("an upload refused as deleted");
    expect((await put(a.h, PROFILE, DEV_A, "")).status).toBe(400);
    await w.same("an empty upload");
    await SELF.fetch(`https://api.test/sync/${PROFILE}/${DEV_A}`, { headers: a.h });
    await manifest(a.h);
    await w.same("reads");
    await put(b.h, PROFILE, DEV_A, "someone else");
    await forget(b.h, OTHER);
    await w.same("another account");
  });

  it("deleting the account ends it: the next look is signed out, never 'unchanged'", async () => {
    const { h, u } = await signIn();
    await put(h, PROFILE, DEV_A, "one");
    const { rev } = await manifest(h);
    await SELF.fetch("https://api.test/auth/account", { method: "DELETE", headers: h });
    expect((await SELF.fetch(`https://api.test/sync?rev=${rev}`, { headers: h })).status).toBe(401);
    expect(await dbRev(u.id)).toBeUndefined();
  });
});

describe("concurrent writers cannot leave a revision that hides a change", () => {
  it("two devices uploading at once: both are listed, and only the final revision is current", async () => {
    const { h } = await signIn();
    const before = (await manifest(h)).rev;
    const rs = await Promise.all([put(h, PROFILE, DEV_A, "laptop"), put(h, PROFILE, DEV_B, "phone"), forget(h, OTHER)]);
    expect(rs.map((r) => r.status)).toEqual([200, 200, 200]);
    const m = await manifest(h, before);
    expect(m.unchanged).toBeUndefined();
    expect(m.profiles[0].devices.map((d: any) => d.deviceId).sort()).toEqual([DEV_A, DEV_B]);
    expect(m.deleted.map((d: any) => d.id)).toEqual([OTHER]);
    expect((await manifest(h, m.rev)).unchanged).toBe(true);
  });

  it("a write landing between the session lookup and the manifest's batch is in the answer, with its revision", async () => {
    const { h, u } = await signIn();
    await put(h, PROFILE, DEV_A, "laptop");
    const seen = (await manifest(h)).rev;
    // The client holds `seen`; the session lookup reads it too; then
    // another device writes before the rows are read.
    const counted = countingEnv({
      beforeBatch: async () => { expect((await put(h, PROFILE, DEV_B, "phone")).status).toBe(200); },
    });
    const m = await (await fetchWith(counted.env, `/sync?rev=x${seen}`, h)).json<any>();
    expect(m.profiles[0].devices.map((d: any) => d.deviceId).sort()).toEqual([DEV_A, DEV_B]);
    expect(m.rev).toBe(await dbRev(u.id));
    expect((await manifest(h, m.rev)).unchanged).toBe(true);
  });

  it("a write landing just after the batch is not hidden: the revision sent is the one before it", async () => {
    const { h, u } = await signIn();
    await put(h, PROFILE, DEV_A, "laptop");
    const counted = countingEnv({
      afterBatch: async () => { expect((await put(h, PROFILE, DEV_B, "phone")).status).toBe(200); },
    });
    const m = await (await fetchWith(counted.env, "/sync", h)).json<any>();
    expect(m.profiles[0].devices.map((d: any) => d.deviceId)).toEqual([DEV_A]);
    expect(m.rev).not.toBe(await dbRev(u.id));
    // So the next look with that revision is told about the phone.
    const next = await manifest(h, m.rev);
    expect(next.unchanged).toBeUndefined();
    expect(next.profiles[0].devices.map((d: any) => d.deviceId).sort()).toEqual([DEV_A, DEV_B]);
  });

  it("a deletion racing an upload still moves the revision past both", async () => {
    const { h } = await signIn();
    await put(h, PROFILE, DEV_A, "laptop");
    const before = (await manifest(h)).rev;
    const [up, del] = await Promise.all([put(h, PROFILE, DEV_B, "phone"), forget(h, PROFILE)]);
    expect(del.status).toBe(200);
    expect([200, 409]).toContain(up.status);
    const m = await manifest(h, before);
    expect(m.unchanged).toBeUndefined();
    expect((await manifest(h, m.rev)).unchanged).toBe(true);
  });
});
