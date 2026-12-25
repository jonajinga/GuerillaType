import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { cleanBody } from "../src/social/body.js";
import { looksByHandle } from "../src/social/worn.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* A person's body, beside the picture (migration 0127; src/social/body.ts):
   kept only as the site's own reader writes it, sent with the picture and
   what it wears in one query, and kept from whoever the picture is kept
   from. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const now = () => new Date().toISOString();
const MOSS = "b1:oak:kkkkk:moss:-:-:ready";
const setBody = (w: Who, body: unknown) => call("PUT", "/me/body", w.h, { body });
const setPic = (w: Who, pic: string) => call("PUT", "/me/picture", w.h, { pic });
const friends = (a: Who, b: Who) => env.DB.batch([[a, b], [b, a]].map(([x, y]) =>
  env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(x!.u.id, y!.u.id, now())));
const following = async (w: Who) => (await (await call("GET", "/friends", w.h)).json<any>()).following;
const kept = async (w: Who) => (await env.DB.prepare("SELECT body FROM users WHERE id = ?").bind(w.u.id).first<{ body: string | null }>())!.body;

describe("a person's body", () => {
  it("keeps only what the site's own reader writes, and refuses the rest", async () => {
    expect(cleanBody(MOSS)).toBe(MOSS);
    expect(cleanBody("b2:reed:kkakk:plum:sand:shaggy:saddle:proud")).toBe("b2:reed:kkakk:plum:sand:shaggy:saddle:proud");
    /* A part on no list falls back to the plain choice: no free text, no free color. */
    expect(cleanBody("b1:birch:kkkkk:teal:rust:wings:flying")).toBe("");
    expect(cleanBody("b1:oak:kkkkk:moss:rust:wings:flying")).toBe(MOSS);
    for (const none of ["", null, undefined, "b1:oak:kkkkk:ink:-:-:ready"]) expect(cleanBody(none)).toBe("");
    for (const bad of ["moss", "b1:oak", "<b>", "b1:OAK:kkkkk:ink:-:-:ready", "b1:oak:kkkkz:ink:-:-:ready", 7, { a: 1 }, ["b1"], `b1:oak:kkkkk:${"a".repeat(80)}:-:-:ready`]) expect(cleanBody(bad)).toBeNull();
    const a = await signIn();
    const r = await setBody(a, MOSS);
    expect(r.status).toBe(200);
    expect(await r.json<any>()).toEqual({ body: MOSS });
    for (const bad of ["moss", 7, { a: 1 }, "b1:oak:kkkkk:#ff0000:-:-:ready"]) expect((await setBody(a, bad)).status).toBe(400);
    /* A refusal leaves what was kept. */
    expect(await kept(a)).toBe(MOSS);
    expect((await call("PUT", "/me/body", { Origin: a.h.Origin! }, { body: MOSS })).status).toBe(401);
  });

  it("is none until chosen, and none again for the plain body", async () => {
    const a = await signIn();
    expect(await kept(a)).toBeNull();
    await setBody(a, MOSS);
    expect(await kept(a)).toBe(MOSS);
    expect(await (await setBody(a, "b1:oak:kkkkk:ink:-:-:ready")).json<any>()).toEqual({ body: null });
    expect(await kept(a)).toBeNull();
    await setBody(a, MOSS);
    await setBody(a, "");
    expect(await kept(a)).toBeNull();
  });

  it("goes with the picture, and leaves at once for everybody when it is cleared, as the switch does", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await setPic(a, "m:head:grin:teal");
    expect((await following(b))[0].body).toBeUndefined();
    await setBody(a, MOSS);
    expect((await following(b))[0]).toMatchObject({ handle: a.u.handle, pic: "m:head:grin:teal", body: MOSS });
    /* The person sees their own too. */
    await call("PUT", "/me/body", b.h, { body: "b1:reed:kkkkk:plum:-:-:proud" });
    await setPic(b, "m:head:grin:teal");
    expect((await following(a))[0].body).toBe("b1:reed:kkkkk:plum:-:-:proud");
    /* Show what I wear, turned off, sends none. */
    await setBody(a, "");
    expect((await following(b))[0].body).toBeUndefined();
  });

  it("is not sent beside no picture, a picture that is no character, or to a blocked person", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await setBody(a, MOSS);
    for (const pic of ["", "bg:twilight"]) {
      await setPic(a, pic);
      expect((await following(b))[0].body).toBeUndefined();
    }
    await setPic(a, "m:head:grin:teal");
    expect((await following(b))[0].body).toBe(MOSS);
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(a.u.id, b.u.id, now()).run();
    const seen = JSON.stringify(await (await call("GET", "/friends", b.h)).json<any>());
    expect(seen).not.toContain(MOSS);
  });

  it("is read with what the picture wears in one query, and what is worn is as it was", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await call("PUT", "/me/worn", a.h, { worn: ["head-cap"] });
    await env.DB.prepare("INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, 'head-cap', NULL, ?, 'buy')").bind(a.u.id, now()).run();
    await setBody(a, MOSS);
    await setBody(b, "b1:ridge:kkkkk:slate:-:-:ready");
    const looks = await looksByHandle(env as any, [a.u.handle, b.u.handle, c.u.handle]);
    expect(looks.worn.get(a.u.handle)).toEqual(["head-cap"]);
    expect(looks.body.get(a.u.handle)).toBe(MOSS);
    expect(looks.worn.has(b.u.handle)).toBe(false);
    expect(looks.body.get(b.u.handle)).toBe("b1:ridge:kkkkk:slate:-:-:ready");
    expect(looks.worn.has(c.u.handle) || looks.body.has(c.u.handle)).toBe(false);
    /* A value that somehow reached the column unread never leaves. */
    await env.DB.prepare("UPDATE users SET body = '<script>' WHERE id = ?").bind(c.u.id).run();
    expect((await looksByHandle(env as any, [c.u.handle])).body.has(c.u.handle)).toBe(false);
  });

  it("goes with the account when the account is deleted", async () => {
    const a = await signIn();
    await setBody(a, MOSS);
    expect(await kept(a)).toBe(MOSS);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(a.u.id).run();
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE body IS NOT NULL").first<{ n: number }>()).toEqual({ n: 0 });
  });
});
