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

  /* A color on a part (lib/og/dye.js): one entry for each part, kept
     while the part is there, and shown while the color is free or the
     account holds what gives it. */
  it("keeps a color on a part that is there, and shows it only while the color is free or held", async () => {
    expect(cleanWornIds(["head-cap", "dye-head-cobalt", "dye-head-nothing", "dye-tail-cobalt", "dye-neck-wine"])).toEqual(["head-cap", "dye-head-cobalt", "dye-neck-wine"]);
    /* A color is no thing worn: it takes no place among the pieces counted. */
    const gear = ["head-cap", "face-aviators", "neck-scarf", "back-rucksack", "frame-rope"];
    expect(cleanWornIds([...gear, "dye-head-cobalt", "dye-neck-wine", "dye-band-red"]).filter((id) => !id.startsWith("dye-"))).toEqual(cleanWornIds(gear));
    expect(cleanWornIds([...Array(40).fill("dye-head-red"), "head-cap"])).toEqual(["dye-head-red"]);
    expect(cleanWornIds(["dye-band-brick", "dye-band-cherry"])).toEqual(["dye-band-cherry"]);
    expect(cleanWornIds(["band-rust", "dye-band-cherry", "head-straw", "dye-head-red"])).toEqual(["head-straw", "band-rust", "dye-band-cherry", "dye-head-red"]);
    expect(wornShown(["head-straw", "band-rust", "dye-band-cherry", "dye-head-red"], new Set(["head-straw", "band-rust", "color-cherry"]))).toEqual(["head-straw", "band-rust"]);
    expect(wornShown(["head-cap", "dye-head-cobalt"], new Set(["head-cap"]))).toEqual(["head-cap"]);
    expect(wornShown(["head-cap", "dye-head-cobalt"], new Set(["color-cobalt"]))).toEqual([]);
    expect(wornShown(["head-cap", "dye-head-red", "dye-band-plum"], new Set(["head-cap", "band-plum"]))).toEqual(["head-cap", "dye-band-plum", "dye-head-red"]);

    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await setPic(a, "m:head:grin:teal");
    const r = await setWorn(a, ["head-cap", "neck-scarf", "dye-head-cobalt", "dye-neck-plum", "dye-band-red"]);
    expect((await r.json<any>()).worn).toEqual(["head-cap", "neck-scarf", "dye-band-red", "dye-head-cobalt", "dye-neck-plum"]);
    /* Nothing held: the bandana's free color alone is shown. */
    expect((await following(b))[0].worn).toEqual(["dye-band-red"]);
    await hold(a, "head-cap", "neck-scarf");
    expect((await following(b))[0].worn).toEqual(["head-cap", "neck-scarf", "dye-band-red"]);
    /* The color's own item gives it; so does the solid bandana of a color. */
    await hold(a, "color-cobalt", "band-plum");
    expect((await following(b))[0].worn).toEqual(["head-cap", "neck-scarf", "dye-band-red", "dye-head-cobalt", "dye-neck-plum"]);
    /* A color given away leaves the part in its own color, with no error. */
    await env.DB.prepare("DELETE FROM trade_holdings WHERE user_id = ? AND item = 'color-cobalt'").bind(a.u.id).run();
    expect((await following(b))[0].worn).toEqual(["head-cap", "neck-scarf", "dye-band-red", "dye-neck-plum"]);
    /* The hat taken off: its color is kept, and named to nobody; put back on, it has its color. */
    await hold(a, "color-cobalt");
    expect((await (await setWorn(a, ["neck-scarf", "dye-head-cobalt", "dye-neck-plum"])).json<any>()).worn).toEqual(["neck-scarf", "dye-head-cobalt", "dye-neck-plum"]);
    expect((await following(b))[0].worn).toEqual(["neck-scarf", "dye-neck-plum"]);
    await setWorn(a, ["head-cap", "neck-scarf", "dye-head-cobalt", "dye-neck-plum"]);
    expect((await following(b))[0].worn).toEqual(["head-cap", "neck-scarf", "dye-head-cobalt", "dye-neck-plum"]);
  });

  /* The order a new account goes through (release 657): the picture's list
     is sent at sign-in, and the browser's count reaches the account some
     seconds later (social/hand-over.js). The whole list is kept, so the
     hat shows once the count has come, and nothing is sent again. */
  it("shows a hat put on before the account's count came, once it has come, with nothing sent again", async () => {
    const a = await signIn(60 * 86_400_000), b = await signIn();
    await friends(a, b);
    await setPic(a, "m:head:grin:teal");
    expect((await (await setWorn(a, ["head-cap", "neck-tags"])).json<any>()).worn.sort()).toEqual(["head-cap", "neck-tags"]);
    expect((await following(b))[0].worn).toBeUndefined();
    const day = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
    const r = await call("POST", "/trade/start", a.h, {
      bought: { "head-cap": { at: day(2) } },
      earned: Array.from({ length: 12 }, (_, k) => `daily:${day(k + 1).slice(0, 10)}`),
    });
    expect(r.status).toBe(200);
    expect((await following(b))[0].worn).toEqual(["head-cap"]);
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
