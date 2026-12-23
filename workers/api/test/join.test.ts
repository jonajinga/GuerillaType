import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";

/* The one code box (src/social/join.ts). */
beforeEach(clearAll);
const find = async (code: unknown) => { const r = await call("POST", "/join/find", anonHeaders(), { code }); return { status: r.status, body: await r.json<any>() }; };

describe("one box for any code", () => {
  it("says whether a code is a class's or a family's, with no account, and nothing else", async () => {
    const t = await signIn();
    const c = await (await call("POST", "/classes", t.h, { adult: true })).json<any>();
    const f = await (await call("POST", "/families", t.h, { adult: true })).json<any>();
    expect(await find(c.code.toLowerCase().replace("-", " "))).toEqual({ status: 200, body: { kind: "class", name: c.name } });
    expect(await find(f.code)).toEqual({ status: 200, body: { kind: "family", name: f.name } });
    /* Finding a family's code does not use it up. */
    expect((await find(f.code)).status).toBe(200);
    for (const bad of ["AAA-2222", "", null, "nonsense"]) expect(await find(bad)).toMatchObject({ status: 404, body: { error: "no_code" } });
    await env.DB.prepare("UPDATE families SET code_until = '2026-01-01T00:00:00.000Z'").run();
    expect((await find(f.code)).status).toBe(404);
  });
});
