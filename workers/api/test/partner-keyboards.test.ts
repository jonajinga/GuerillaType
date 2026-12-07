/* Keyboards made with partners (release 307, WQ8; migration 0079;
   src/social/partner-keyboards.ts). Every maker here is the made-up
   Example Keyworks of art/keyboards/partners/; no real partner is in the
   repository.
   - The public list shows keyboards on sale, cached an hour, to anyone.
   - The desk's routes answer the owner alone (404 to anyone else).
   - A definition is checked against art/keyboards/schema.json; one that
     does not pass is refused with the reasons.
   - A partner keyboard is bought, sold back at half, listed and traded as
     any keyboard is, at the price of its grade (50, 150, 400).
   - Retiring ends the sale; those who hold it keep it, sell it back and
     trade it, and it comes with their Trading Post view. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { validatePartnerKeyboard } from "../src/social/partner-keyboards.js";
import { ORIGIN, API, anonHeaders, clearAll, signIn } from "./social-helpers.js";
import basecamp from "../../../art/keyboards/partners/example-keyworks-basecamp.json";

type Who = Awaited<ReturnType<typeof signIn>>;
let owner: Who;
const DAY = 86_400_000;
const longAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const day = (ago: number) => new Date(Date.now() - ago * DAY).toISOString().slice(0, 10);
const dailies = (n: number) => Array.from({ length: n }, (_, k) => `daily:${day(k + 1)}`);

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
const json = async (r: Response) => (await r.json()) as any;

/* The example's own definition, made on sale from the start. */
const def = (over: Record<string, unknown> = {}) => JSON.parse(JSON.stringify({ ...(basecamp as any), id: "example-keyworks-basecamp", sale: undefined, ...over }));
const add = (d: unknown, who: Who = owner) => call("POST", "/desk/partner-keyboards", who.h, { definition: d });
const trade = (w: Who, path: string, body: unknown) => call("POST", `/trade/${path}`, w.h, body);
const start = (w: Who, body: unknown) => trade(w, "start", body);

beforeEach(async () => {
  await clearAll();
  await env.DB.prepare("DELETE FROM partner_keyboards").run();
  owner = await signIn();
});

describe("the checker", () => {
  it("passes the made-up maker's definition", () => {
    expect(validatePartnerKeyboard(def())).toEqual([]);
  });
  it("refuses what the schema or a partner keyboard rules out", () => {
    const bad = (d: unknown) => validatePartnerKeyboard(d).join("|");
    expect(bad({})).toMatch(/id: required/);
    expect(bad(def({ id: "Bad Id" }))).toMatch(/id: not in the form/);
    expect(bad(def({ form: "chorded" }))).toMatch(/form: not one of/);
    expect(bad(def({ extra: 1 }))).toMatch(/extra: not part of a keyboard/);
    expect(bad(def({ case: { color: "red" } }))).toMatch(/case\.color/);
    expect(bad(def({ maker: undefined }))).toMatch(/names its maker/);
    expect(bad(def({ price: 151 }))).toMatch(/not one of|price: 150/);
    expect(bad(def({ price: 50 }))).toMatch(/price: 150 for a rare/);
    expect(bad(def({ grade: "earned", price: null, earn: { how: "A feat" } }))).toMatch(/standard, rare or unique/);
    expect(bad(def({ id: "keyboard-form-60" }))).toMatch(/already has an item/);
    expect(bad(def({ artisan: { svg: { asset: "x.svg", vetted: true } } }))).toMatch(/artisan\.svg/);
    expect(bad(def({ sale: { from: "2027-02-30" } }))).toMatch(/sale\.from/);
    expect(bad(def({ sale: { from: "2027-02-01", to: "2027-01-01" } }))).toMatch(/sale\.to/);
    expect(bad(def({ maker: { name: "Example Keyworks", plate: { text: "No <marks>" } } }))).toMatch(/plate\.text/);
  });
});

describe("a partner keyboard's whole build (release K9)", () => {
  const bad = (d: unknown) => validatePartnerKeyboard(d).join("|");
  const build = { voice: "typewriter", profile: "round", legend: { font: "Inter 600", size: "large", position: "front", shifted: true }, case: { shape: "g", color: "#55602F", glow: "violet" }, lights: { mode: "wave", color: "blue", color2: "violet", brightness: "dim", speed: "slow" } };
  it("passes a voice, lights, an underglow and legends from the site's lists", () => {
    expect(bad(def(build))).toBe("");
    expect(bad(def({ lights: { mode: "cycle" } }))).toBe("");
  });
  it("refuses a voice the site does not have", () => {
    expect(bad(def({ voice: "thunder" }))).toMatch(/voice: not one of/);
    expect(bad(def({ profile: "tall" }))).toMatch(/profile: not one of/);
  });
  it("refuses a light, a color, a brightness, a speed or an underglow the site does not have", () => {
    expect(bad(def({ lights: { mode: "strobe" } }))).toMatch(/lights\.mode: not one of/);
    expect(bad(def({ lights: { mode: "ripple", color: "#FF0000" } }))).toMatch(/lights\.color: not one of/);
    expect(bad(def({ lights: { mode: "ripple", brightness: "blinding" } }))).toMatch(/lights\.brightness/);
    expect(bad(def({ lights: { mode: "ripple", speed: "frantic" } }))).toMatch(/lights\.speed/);
    expect(bad(def({ lights: { mode: "ripple", script: "alert(1)" } }))).toMatch(/lights\.script: not part of a keyboard/);
    expect(bad(def({ lights: { color: "blue" } }))).toMatch(/lights\.mode: required/);
    expect(bad(def({ case: { color: "#55602F", glow: "#00FF00" } }))).toMatch(/case\.glow: not one of/);
    expect(bad(def({ legend: { size: "huge" } }))).toMatch(/legend\.size: not one of/);
  });
  it("refuses Afterglow, which is earned", () => {
    expect(bad(def({ lights: { mode: "afterglow" } }))).toMatch(/afterglow is earned/);
  });
  it("refuses a definition that is too long, keeping its cap", () => {
    const keys: Record<string, string> = {};
    for (let i = 0; i < 400; i++) keys[`Key${String(i).padStart(3, "A")}`] = "#112233";
    expect(bad(def({ keycaps: { ...(basecamp as any).keycaps, keys } }))).toMatch(/longer than 4096/);
  });
  it("keeps a build through the desk and serves it to the public list", async () => {
    expect((await add(def(build))).status).toBe(201);
    const list = await json(await call("GET", "/keyboards/partners", {}));
    expect(list.keyboards[0]).toMatchObject({ voice: "typewriter", lights: { mode: "wave", color: "blue", color2: "violet", brightness: "dim", speed: "slow" }, case: { glow: "violet" } });
    expect((await add(def({ id: "example-keyworks-bad", voice: "thunder" }))).status).toBe(400);
    const big = await add(def({ id: "example-keyworks-big", keycaps: { ...(basecamp as any).keycaps, keys: Object.fromEntries(Array.from({ length: 300 }, (_, i) => [`Key${String(i).padStart(3, "A")}`, "#112233"])) } }));
    expect(big.status).toBe(400);
  });
});

describe("the desk's routes", () => {
  it("answer 404 to anyone but the owner, signed in or not", async () => {
    const other = await signIn();
    for (const who of [other.h, {}]) {
      expect((await call("GET", "/desk/partner-keyboards", who)).status).toBe(404);
      expect((await call("POST", "/desk/partner-keyboards", who, { definition: def() })).status).toBe(404);
      expect((await call("PUT", "/desk/partner-keyboards/example-keyworks-basecamp", who, { definition: def() })).status).toBe(404);
      expect((await call("POST", "/desk/partner-keyboards/example-keyworks-basecamp/retire", who, {})).status).toBe(404);
    }
    expect((await add(def(), other)).status).toBe(404);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM partner_keyboards").first<{ n: number }>()).toEqual({ n: 0 });
  });

  it("add, list, edit and retire one", async () => {
    const made = await add(def());
    expect(made.status).toBe(201);
    expect((await add(def())).status).toBe(409);
    const refused = await add(def({ price: 50 }));
    expect(refused.status).toBe(400);
    expect((await json(refused)).error).toBe("bad_definition");

    let list = await json(await call("GET", "/desk/partner-keyboards", owner.h));
    expect(list.keyboards).toHaveLength(1);
    expect(list.keyboards[0]).toMatchObject({ active: true, definition: { id: "example-keyworks-basecamp", name: "Basecamp tenkeyless" } });

    const edit = await call("PUT", "/desk/partner-keyboards/example-keyworks-basecamp", owner.h, { definition: def({ name: "Basecamp TKL" }) });
    expect(edit.status).toBe(200);
    expect((await json(edit)).keyboard.definition.name).toBe("Basecamp TKL");
    expect((await call("PUT", "/desk/partner-keyboards/example-keyworks-basecamp", owner.h, { definition: def({ id: "example-keyworks-other" }) })).status).toBe(400);
    expect((await call("PUT", "/desk/partner-keyboards/nothing-here", owner.h, { definition: def({ id: "nothing-here" }) })).status).toBe(404);

    expect((await call("POST", "/desk/partner-keyboards/example-keyworks-basecamp/retire", owner.h, {})).status).toBe(200);
    list = await json(await call("GET", "/desk/partner-keyboards", owner.h));
    expect(list.keyboards[0].active).toBe(false);
    expect((await call("POST", "/desk/partner-keyboards/example-keyworks-basecamp/restore", owner.h, {})).status).toBe(200);
    expect((await json(await call("GET", "/desk/partner-keyboards", owner.h))).keyboards[0].active).toBe(true);
  });

  it("will not change a grade that someone holds", async () => {
    await add(def());
    const a = await signIn();
    await start(a, { earned: dailies(30) });
    expect((await trade(a, "buy", { item: "example-keyworks-basecamp" })).status).toBe(200);
    const r = await call("PUT", "/desk/partner-keyboards/example-keyworks-basecamp", owner.h, { definition: def({ grade: "unique", price: 400 }) });
    expect(r.status).toBe(409);
    expect((await json(r)).error).toBe("grade_held");
  });
});

describe("the public list", () => {
  it("shows the keyboards to anyone, cached for an hour, a retired one marked", async () => {
    expect((await json(await call("GET", "/keyboards/partners", anonHeaders()))).keyboards).toEqual([]);
    await add(def());
    await add(def({ id: "example-keyworks-canopy", name: "Canopy split", grade: "unique", price: 400, form: "split" }));
    const r = await call("GET", "/keyboards/partners", anonHeaders());
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("public, max-age=3600");
    const names = (await json(r)).keyboards.map((k: any) => k.name).sort();
    expect(names).toEqual(["Basecamp tenkeyless", "Canopy split"]);
    await call("POST", "/desk/partner-keyboards/example-keyworks-canopy/retire", owner.h, {});
    // Retired, it is still listed, marked, so pages can draw what people own.
    const after = (await json(await call("GET", "/keyboards/partners", anonHeaders()))).keyboards;
    expect(after.map((k: any) => [k.id, !!k.retired]).sort()).toEqual([["example-keyworks-basecamp", false], ["example-keyworks-canopy", true]]);
  });
});

describe("buying, selling back and trading a partner keyboard", () => {
  const ID = "example-keyworks-basecamp";

  it("is bought at the grade's price, sold back at half, once", async () => {
    await add(def());
    const a = await signIn();
    await start(a, { earned: dailies(30) });
    const bought = await json(await trade(a, "buy", { item: ID }));
    expect(bought.coins).toBe(300 - 150);
    expect(bought.items.map((i: any) => i.id)).toEqual([ID]);
    // Buying again changes nothing.
    expect((await json(await trade(a, "buy", { item: ID }))).coins).toBe(150);
    const sold = await json(await trade(a, "sell", { item: ID }));
    expect(sold.sold).toEqual({ item: ID, coins: 75 });
    expect(sold.coins).toBe(225);
    expect((await json(await trade(a, "sell", { item: ID }))).error).toBe("not_held");
  });

  it("is refused before it is added, when its sale has not begun, and by a stranger's id", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(30) });
    expect((await trade(a, "buy", { item: ID })).status).toBe(409);
    await add(def({ sale: { from: new Date(Date.now() + 30 * DAY).toISOString().slice(0, 10) } }));
    expect((await trade(a, "buy", { item: ID })).status).toBe(409);
    expect((await trade(a, "buy", { item: "example-keyworks-nothing" })).status).toBe(409);
  });

  it("is counted by the one import, listed, and traded for coins", async () => {
    await add(def());
    const a = await signIn(), b = await signIn();
    await start(a, { bought: { [ID]: { at: longAgo(5) } }, earned: dailies(30) });
    await start(b, { earned: dailies(30) });
    expect((await json(await call("GET", "/trade", a.h))).items.map((i: any) => i.id)).toEqual([ID]);
    const listed = await json(await trade(a, "listings", { item: ID, want: { coins: 40 } }));
    expect(listed.mine[0].item).toBe(ID);
    const lid = listed.mine[0].id;
    expect((await trade(b, "listings", { item: ID, want: { coins: 40 } })).status).toBe(409);
    expect((await json(await call("GET", "/trade", b.h))).listings.map((l: any) => l.item)).toEqual([ID]);
    const offered = await json(await trade(b, `listings/${lid}/offer`, { give: { coins: 40 } }));
    expect(offered.traded ?? offered.offered ?? offered).toBeTruthy();
    const holders = async (w: Who) => (await env.DB.prepare("SELECT item FROM trade_holdings WHERE user_id = ?").bind(w.u.id).all<{ item: string }>()).results.map((r) => r.item);
    expect(await holders(b)).toEqual([ID]);
    expect(await holders(a)).toEqual([]);
  });

  it("stays owned, sold back and traded after it is retired, and comes with the view", async () => {
    await add(def());
    const a = await signIn(), b = await signIn();
    await start(a, { bought: { [ID]: { at: longAgo(5) } }, earned: dailies(30) });
    await start(b, { earned: dailies(30) });
    await call("POST", `/desk/partner-keyboards/${ID}/retire`, owner.h, {});
    // Nobody can buy it now ...
    expect((await trade(b, "buy", { item: ID })).status).toBe(409);
    // ... but its holder still has it, with its definition, and can list it.
    const v = await json(await call("GET", "/trade", a.h));
    expect(v.items.map((i: any) => i.id)).toEqual([ID]);
    expect(v.retiredKeyboards.map((k: any) => k.id)).toEqual([ID]);
    expect(v.retiredKeyboards[0].maker.name).toBe("Example Keyworks");
    expect((await json(await call("GET", "/trade", b.h))).retiredKeyboards).toEqual([]);
    const listed = await json(await trade(a, "listings", { item: ID, want: { coins: 60 } }));
    expect(listed.error ?? "").toBe("");
    expect(listed.mine).toHaveLength(1);
    await trade(a, "listings/" + listed.mine[0].id + "/withdraw", {});
    const sold = await json(await trade(a, "sell", { item: ID }));
    expect(sold.sold).toEqual({ item: ID, coins: 75 });
  });
});
