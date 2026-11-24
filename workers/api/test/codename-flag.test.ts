import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { flagsByHandle } from "../src/social/codename-flag.js";
import { COUNTRIES } from "../../../src/assets/js/engine/countries.js";
import { forSale, itemById, priceOf } from "../../../src/assets/js/engine/depot.js";
import { tradable } from "../../../src/assets/js/engine/trading-post.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* Country flags (release flags; migration 0067; src/social/codename-
   flag.ts; plans/guerrilla-theme.md, "Country flags"): every ISO 3166-1
   flag is Standard gear that trades like any other, and a person may
   show the one they wear beside their codename, wherever this service
   names them, while they hold it. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const DAY = 86_400_000;
const longAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const day = (ago: number) => new Date(Date.now() - ago * DAY).toISOString().slice(0, 10);
const dailies = (n: number) => Array.from({ length: n }, (_, k) => `daily:${day(k + 1)}`);
const setFlag = (w: Who, flag: unknown) => call("PUT", "/me/flag", w.h, { flag });
const stored = async (w: Who) => (await env.DB.prepare("SELECT flag FROM users WHERE id = ?").bind(w.u.id).first<{ flag: string | null }>())?.flag;
const friends = (a: Who, b: Who) => env.DB.batch([
  env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(a.u.id, b.u.id, longAgo(1)),
  env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(b.u.id, a.u.id, longAgo(1)),
]);
const following = async (w: Who) => (await (await call("GET", "/friends", w.h)).json<any>()).following;
const start = (w: Who, body: Record<string, unknown>) => call("POST", "/trade/start", w.h, body);

describe("the catalog's country flags", () => {
  it("are every ISO 3166-1 code, Standard at 50, on sale every day and tradable", () => {
    expect(COUNTRIES.length).toBe(249);
    for (const [cc] of COUNTRIES) {
      const it = itemById(`flag-cc-${cc}`);
      expect(it).toMatchObject({ slot: "flag", grade: "standard", season: null, country: cc });
      expect(priceOf(it)).toBe(50);
      expect(forSale(it, new Date(2027, 1, 14))).toBe(true);
      expect(tradable(`flag-cc-${cc}`)).toBe(true);
    }
  });
});

describe("a flag beside a codename", () => {
  it("keeps one code, none for empty, and refuses anything else", async () => {
    const a = await signIn();
    const r = await setFlag(a, "fr");
    expect(r.status).toBe(200);
    expect(await r.json<any>()).toEqual({ flag: "fr" });
    expect(await stored(a)).toBe("fr");
    for (const bad of ["FR", "xk", "flag-cc-fr", "fra", 7, { cc: "fr" }, ["fr"]]) expect((await setFlag(a, bad)).status).toBe(400);
    expect(await stored(a)).toBe("fr");
    expect(await (await setFlag(a, "")).json<any>()).toEqual({ flag: null });
    expect(await stored(a)).toBe("");
    expect((await setFlag(a, null)).status).toBe(200);
  });

  it("needs a session", async () => {
    const a = await signIn();
    expect((await call("PUT", "/me/flag", { Origin: a.h.Origin! }, { flag: "fr" })).status).toBe(401);
  });

  it("goes beside the codename wherever the service names the person, and leaves when turned off", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await setFlag(a, "jp");
    expect((await following(b))[0]).toMatchObject({ handle: a.u.handle, flagCc: "jp" });
    await setFlag(a, "");
    expect((await following(b))[0].flagCc).toBeUndefined();
  });

  it("once the Trading Post keeps the gear, shows only a flag the account holds", async () => {
    const a = await signIn(), b = await signIn();
    expect((await start(a, { bought: { "flag-cc-br": { at: longAgo(5) } }, earned: dailies(6) })).status).toBe(200);
    const refused = await setFlag(a, "ar");
    expect(refused.status).toBe(409);
    expect((await refused.json<any>()).error).toBe("not_owned");
    expect((await setFlag(a, "br")).status).toBe(200);
    expect((await flagsByHandle(env, [a.u.handle])).get(a.u.handle)).toBe("br");
    /* Traded away: the codename shows no flag, though the choice stays. */
    expect((await start(b, { earned: dailies(6) })).status).toBe(200);
    const listed = await (await call("POST", "/trade/listings", a.h, { item: "flag-cc-br", want: { coins: 20 } })).json<any>();
    const took = await call("POST", `/trade/listings/${listed.mine[0].id}/offer`, b.h, { give: { coins: 20 } });
    expect(took.status).toBe(200);
    expect((await flagsByHandle(env, [a.u.handle])).has(a.u.handle)).toBe(false);
    expect(await stored(a)).toBe("br");
  });

  it("is bought and traded like any Standard item", async () => {
    const a = await signIn();
    expect((await start(a, { earned: dailies(6) })).status).toBe(200);
    const v = await (await call("POST", "/trade/buy", a.h, { item: "flag-cc-ke" })).json<any>();
    expect(v.coins).toBe(10);
    expect(v.items.map((i: any) => i.id)).toEqual(["flag-cc-ke"]);
    expect((await call("POST", "/trade/buy", a.h, { item: "flag-cc-zz" })).status).toBe(409);
  });
});
