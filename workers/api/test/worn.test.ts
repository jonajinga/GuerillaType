import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { cleanWornIds, wornByHandle, wornShown } from "../src/social/worn.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* What a person's picture wears, beside the picture (migration 0119;
   src/social/worn.ts): kept as ids of the Shop's own list, and shown
   only for what the account holds. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const now = () => new Date().toISOString();
const setWorn = (w: Who, worn: unknown) => call("PUT", "/me/worn", w.h, { worn });
const setPic = (w: Who, pic: string) => call("PUT", "/me/picture", w.h, { pic });
const hold = (w: Who, ...items: string[]) => env.DB.batch(items.map((i) =>
  env.DB.prepare("INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, ?, NULL, ?, 'buy')").bind(w.u.id, i, now())));
const friends = (a: Who, b: Who) => env.DB.batch([[a, b], [b, a]].map(([x, y]) =>
  env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(x!.u.id, y!.u.id, now())));
const following = async (w: Who) => (await (await call("GET", "/friends", w.h)).json<any>()).following;

describe("what a picture wears", () => {
  it("keeps only ids of the Shop a picture can wear, by the wearing rules", async () => {
    expect(cleanWornIds(["head-cap", "head-boonie", "nothing", 7, "cursor-pencil", "flag-cc-fr", "frame-rope"]).sort()).toEqual(["frame-rope", "head-boonie"]);
    const a = await signIn();
    const r = await setWorn(a, ["head-cap", "<b>", "frame-rope"]);
    expect(r.status).toBe(200);
    expect((await r.json<any>()).worn.sort()).toEqual(["frame-rope", "head-cap"]);
    for (const bad of ["head-cap", null, { a: 1 }]) expect((await setWorn(a, bad)).status).toBe(400);
    expect((await call("PUT", "/me/worn", { Origin: a.h.Origin! }, { worn: [] })).status).toBe(401);
  });

  it("goes with the picture, only for what the account holds, and leaves when cleared", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await setPic(a, "m:head:grin:teal");
    await setWorn(a, ["head-cap", "frame-rope"]);
    expect((await following(b))[0].worn).toBeUndefined();
    await hold(a, "head-cap");
    expect((await following(b))[0]).toMatchObject({ handle: a.u.handle, pic: "m:head:grin:teal", worn: ["head-cap"] });
    await env.DB.prepare("DELETE FROM trade_holdings WHERE user_id = ?").bind(a.u.id).run();
    expect((await following(b))[0].worn).toBeUndefined();
    await hold(a, "head-cap", "frame-rope");
    expect([...(await wornByHandle(env as any, [a.u.handle])).get(a.u.handle)!].sort()).toEqual(["frame-rope", "head-cap"]);
    await setWorn(a, []);
    expect((await following(b))[0].worn).toBeUndefined();
  });

  it("never shows an earned frame, which only the browser can count", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await setPic(a, "m:head:grin:teal");
    await setWorn(a, ["frame-flare", "head-cap"]);
    await hold(a, "head-cap");
    expect((await following(b))[0].worn).toEqual(["head-cap"]);
    expect(wornShown(["frame-flare"], new Set())).toEqual([]);
  });

  it("is not sent beside no picture, or a picture that wears nothing", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await setWorn(a, ["head-cap"]);
    await hold(a, "head-cap");
    for (const pic of ["", "bg:twilight"]) {
      await setPic(a, pic);
      expect((await following(b))[0].worn).toBeUndefined();
    }
  });
});
