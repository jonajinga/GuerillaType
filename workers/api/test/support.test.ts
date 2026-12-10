/* The yearly campaign's account service (src/support/routes.ts, migration
   0085): the state the desk sets, and the Field Post's letter. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { DISPATCH } from "../../../src/assets/support/words.js";
import { ORIGIN, API, clearAll, signIn } from "./social-helpers.js";

type Who = Awaited<ReturnType<typeof signIn>>;
let owner: Who;
let other: Who;

async function call(method: string, path: string, h: Record<string, string> = {}, body?: unknown) {
  const headers: Record<string, string> = { Origin: ORIGIN, ...h };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }),
    { ...env, OWNER_ACCOUNT: owner.u.id } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return res;
}
/* A session made now would be out of date in a faked year; beforeEach
   gives them all a far expiry. */
const setDay = (iso: string) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${iso}T12:00:00Z`)); };
const letters = async (w: Who) => ((await env.DB.prepare("SELECT id, from_id, kind, data FROM notices WHERE user_id = ? AND kind = 'letter'").bind(w.u.id).all<any>()).results ?? []);
const setState = (state: string) => env.DB.prepare("INSERT INTO support_state (id, state, at) VALUES (1, ?, 'x') ON CONFLICT (id) DO UPDATE SET state = excluded.state").bind(state).run();

beforeEach(async () => {
  vi.useRealTimers();
  await clearAll();
  await env.DB.prepare("DELETE FROM support_state").run();
  await env.DB.prepare("DELETE FROM notices WHERE kind = 'letter'").run();
  owner = await signIn();
  other = await signIn();
  await env.DB.prepare("UPDATE sessions SET expires_at = '2100-01-01T00:00:00.000Z'").run();
});
afterEach(() => vi.useRealTimers());

describe("the state", () => {
  it("reads as auto to anyone, signed in or not, and is cached", async () => {
    const r = await call("GET", "/support/state");
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ state: "auto" });
    expect(r.headers.get("Cache-Control")).toBe("public, max-age=300");
  });
  it("is set by the owner alone", async () => {
    expect((await call("PUT", "/desk/support", other.h, { state: "open" })).status).toBe(404);
    expect((await call("GET", "/desk/support", other.h)).status).toBe(404);
    expect((await call("PUT", "/desk/support", {}, { state: "open" })).status).toBe(404);
    expect((await call("PUT", "/desk/support", owner.h, { state: "open" })).status).toBe(200);
    expect(await (await call("GET", "/desk/support", owner.h)).json()).toEqual({ state: "open" });
    expect(await (await call("GET", "/support/state")).json()).toEqual({ state: "open" });
    expect((await call("PUT", "/desk/support", owner.h, { state: "auto" })).status).toBe(200);
    expect(await (await call("GET", "/support/state")).json()).toEqual({ state: "auto" });
  });
  it("refuses a value that is not one of the three", async () => {
    for (const bad of ["yes", "", 1, null, undefined]) {
      expect((await call("PUT", "/desk/support", owner.h, { state: bad })).status).toBe(400);
    }
    expect(await (await call("GET", "/support/state")).json()).toEqual({ state: "auto" });
  });
});

describe("the letter", () => {
  it("needs a sign-in", async () => {
    setDay("2027-12-05");
    expect((await call("POST", "/support/letter", {})).status).toBe(401);
  });
  it("puts nothing outside the dates", async () => {
    setDay("2027-11-29");
    expect((await call("POST", "/support/letter", other.h)).status).toBe(204);
    setDay("2028-03-01");
    expect((await call("POST", "/support/letter", other.h)).status).toBe(204);
    expect(await letters(other)).toHaveLength(0);
  });
  it("puts one letter in the caller's own Field Post inside them, and repeats change nothing", async () => {
    setDay("2027-11-30");
    expect((await call("POST", "/support/letter", other.h)).status).toBe(204);
    const read = await (await call("GET", "/inbox", other.h)).json<any>();
    const n = read.notices.find((x: any) => x.kind === "letter");
    expect(n.from).toBeNull();
    expect(n.data.title).toBe(DISPATCH.title);
    setDay("2027-12-31");
    expect((await call("POST", "/support/letter", other.h)).status).toBe(204);
    const rows = await letters(other);
    expect(rows).toHaveLength(1);
    expect(rows[0].id).toBe(`g-2027-${other.u.id}`);
    expect(rows[0].from_id).toBe(other.u.id);
    expect(JSON.parse(rows[0].data)).toEqual({ year: 2027, title: DISPATCH.title, body: DISPATCH.body, href: "/support/", label: DISPATCH.label });
    expect(await letters(owner)).toHaveLength(0);
  });
  it("comes again the next year", async () => {
    setDay("2027-12-05");
    await call("POST", "/support/letter", other.h);
    setDay("2028-12-05");
    await call("POST", "/support/letter", other.h);
    expect((await letters(other)).map((r: any) => r.id).sort()).toEqual([`g-2027-${other.u.id}`, `g-2028-${other.u.id}`]);
  });
  it("follows the desk: closed holds it back, open brings it early but never before the first campaign", async () => {
    setDay("2027-12-05");
    await setState("closed");
    await call("POST", "/support/letter", other.h);
    expect(await letters(other)).toHaveLength(0);
    setDay("2028-06-01");
    await setState("open");
    await call("POST", "/support/letter", other.h);
    expect(await letters(other)).toHaveLength(1);
    setDay("2026-12-10");
    await call("POST", "/support/letter", owner.h);
    expect(await letters(owner)).toHaveLength(0);
  });
  it("sends no push", async () => {
    setDay("2027-12-05");
    await call("POST", "/support/letter", other.h);
    expect((await letters(other))).toHaveLength(1);
  });
});
