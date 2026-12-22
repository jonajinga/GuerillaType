/* Badges the owner gives by hand (plans/open-source.md, question 7;
   migration 0108; src/profile/badges.ts).
   - Owner only: 404 to anyone else, signed in or not.
   - Only "contributor" is given by hand; Early adopter stays computed.
   - A given badge shows on the public profile and in /me/badges.
   - The row goes with its account. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { ORIGIN, API, anonHeaders, clearAll, signIn } from "./social-helpers.js";

type Who = Awaited<ReturnType<typeof signIn>>;
let owner: Who;
const PROFILE = "11111111-2222-4333-8444-555555555555";

async function call(method: string, path: string, h: Record<string, string> = {}, body?: unknown, over: Record<string, unknown> = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, ...h };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }),
    { ...env, OWNER_ACCOUNT: owner.u.id, ...over } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return res;
}
const json = async (r: Response) => (await r.json()) as any;
const give = (handle: string, badge = "contributor", who: Who = owner) => call("POST", "/desk/badges", who.h, { handle, badge });
const take = (handle: string, badge = "contributor", who: Who = owner) => call("DELETE", "/desk/badges", who.h, { handle, badge });
const list = (who: Who = owner) => call("GET", "/desk/badges", who.h);

beforeEach(async () => {
  await clearAll();
  owner = await signIn();
});

describe("the desk's badges", () => {
  it("answer 404 to anyone but the owner, signed in or not", async () => {
    const other = await signIn();
    for (const [m, b] of [["GET", undefined], ["POST", { handle: other.u.handle, badge: "contributor" }], ["DELETE", { handle: other.u.handle, badge: "contributor" }]] as const) {
      expect((await call(m, "/desk/badges", other.h, b)).status).toBe(404);
      expect((await call(m, "/desk/badges", { Origin: ORIGIN }, b)).status).toBe(404);
    }
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM given_badges").first<{ n: number }>())!.n).toBe(0);
  });

  it("give, list and take back", async () => {
    const a = await signIn();
    expect(await json(await list())).toMatchObject({ badges: [], known: ["contributor"] });
    const r = await give(a.u.handle);
    expect(r.status).toBe(200);
    const held = (await json(r)).badges;
    expect(held).toHaveLength(1);
    expect(held[0]).toMatchObject({ handle: a.u.handle, badge: "contributor" });
    // Giving it again keeps the first date and adds no second row.
    await give(a.u.handle);
    expect((await json(await list())).badges).toHaveLength(1);
    expect((await json(await take(a.u.handle))).badges).toEqual([]);
    // Taking back a badge that is not held is not an error.
    expect((await take(a.u.handle)).status).toBe(200);
  });

  it("refuse a badge that is not given by hand, and a handle nobody has", async () => {
    const a = await signIn();
    for (const badge of ["early-adopter", "nope", ""]) {
      const r = await give(a.u.handle, badge);
      expect(r.status).toBe(400);
      expect((await json(r)).error).toBe("bad_badge");
    }
    expect((await call("POST", "/desk/badges", owner.h, { handle: a.u.handle })).status).toBe(400);
    expect((await give("NoSuchHandle000")).status).toBe(404);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM given_badges").first<{ n: number }>())!.n).toBe(0);
  });

  it("show on the public profile and in /me/badges, with the date", async () => {
    const a = await signIn();
    await call("PUT", "/me/public", a.h, { profileId: PROFILE, summary: {} });
    await give(a.u.handle);
    const p = await json(await call("GET", `/u/${a.u.handle}`, anonHeaders()));
    expect(p.badges.map((b: any) => b.id)).toEqual(["early-adopter", "contributor"]);
    expect(p.badges[1].grantedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const mine = await json(await call("GET", "/me/badges", a.h));
    expect(mine.badges.map((b: any) => b.id)).toEqual(["early-adopter", "contributor"]);
    // Early adopter stays computed: with the cutoff past, only the given badge is left.
    const late = await json(await call("GET", "/me/badges", a.h, undefined, { EARLY_ADOPTER_BEFORE: "2020-01-01T00:00:00Z" }));
    expect(late.badges.map((b: any) => b.id)).toEqual(["contributor"]);
    await take(a.u.handle);
    const after = await json(await call("GET", `/u/${a.u.handle}`, anonHeaders()));
    expect(after.badges.map((b: any) => b.id)).toEqual(["early-adopter"]);
  });

  it("go with the account when it is deleted", async () => {
    const a = await signIn();
    await give(a.u.handle);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM given_badges WHERE user_id = ?").bind(a.u.id).first<{ n: number }>())!.n).toBe(1);
    expect((await call("DELETE", "/auth/account", a.h)).status).toBe(200);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM given_badges").first<{ n: number }>())!.n).toBe(0);
  });
});
