import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { picturesFor } from "../src/social/pictures.js";
import { cleanPicture } from "../src/social/common.js";
import { cleanSummary } from "../src/profile/routes.js";
import { clearAll, signIn, anonHeaders, putEntry, ORIGIN, API } from "./social-helpers.js";
import { parsePicture, parseServedPicture, ownerSvg, OWNER_PICTURE } from "../../../lib/og/picture.js";

/* The owner's picture, the beret (the owner, 22 November 2026;
   social/owner-picture.ts). Only the account in OWNER_ACCOUNT has it,
   decided by the account service; nobody can choose it or send it. */

beforeEach(clearAll);

let owner = "";
async function call(method: string, path: string, h: Record<string, string>, body?: unknown, o: string | undefined = owner) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, {
    method, headers: { Origin: ORIGIN, ...h, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  }), { ...env, OWNER_ACCOUNT: o } as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: await res.json<any>().catch(() => null) };
}
const now = () => new Date().toISOString();

describe("the owner's picture", () => {
  it("is no picture anyone can store or put in a link", async () => {
    expect(OWNER_PICTURE).toBe("owner");
    expect(parsePicture("owner")).toBeNull();
    expect(parseServedPicture("owner")).toEqual({ kind: "owner" });
    expect(parseServedPicture("owner:m:head:grin:teal:chimpanzee")).toEqual({ kind: "owner", base: { kind: "mark", cut: "head", face: "grin", band: "teal", who: "chimpanzee" } });
    expect(parseServedPicture("owner:m:whole:grin:teal")).toEqual({ kind: "owner" });
    expect(parsePicture("owner:m:head:grin:teal")).toBeNull();
    expect(cleanPicture("owner:m:head:grin:teal")).toBeNull();
    expect(cleanPicture("owner")).toBeNull();
    expect(cleanSummary({ pic: "owner" }).pic).toBeUndefined();
    const svg = ownerSvg({ size: 32 });
    expect(svg).toContain("#B8282E");
    expect(svg).toContain("#E2B227");
    expect(svg).toContain('width="32"');
  });

  it("cannot be claimed: a member who sends it is refused, and so is the owner", async () => {
    const boss = await signIn(), a = await signIn();
    owner = boss.u.id;
    for (const who of [a, boss]) {
      const r = await call("PUT", "/me/picture", who.h, { pic: "owner" });
      expect(r.status).toBe(400);
    }
    const stored = await env.DB.prepare("SELECT pic FROM users WHERE id = ?").bind(a.u.id).first<{ pic: string | null }>();
    expect(stored?.pic ?? null).toBeNull();
    /* A member's public page with it in its summary shows no picture. */
    await call("PUT", "/me/public", a.h, { profileId: "p_abcd", summary: { pic: "owner" } });
    expect((await call("GET", `/u/${a.u.handle}`, anonHeaders())).body.pic).toBeNull();
  });

  it("is what the account service sends for the owner's account, whatever it chose, and only for it", async () => {
    const boss = await signIn(), a = await signIn(), b = await signIn();
    owner = boss.u.id;
    await call("PUT", "/me/picture", boss.h, { pic: "m:head:grin:teal" });
    await call("PUT", "/me/picture", a.h, { pic: "m:head:wink:red" });
    const e = { ...env, OWNER_ACCOUNT: owner } as any;
    /* b is friends with nobody, and neither has a public page: the
       owner's picture shows all the same; a's does not. */
    const seen = await picturesFor(e, b.u.id, [boss.u.handle, a.u.handle]);
    expect(seen.get(boss.u.handle)).toBe("owner");
    expect(seen.get(a.u.handle)).toBeNull();
    /* The owner sees their own as the beret too, over the head they chose. */
    expect((await picturesFor(e, boss.u.id, [boss.u.handle])).get(boss.u.handle)).toBe("owner:m:head:grin:teal");
    /* With no OWNER_ACCOUNT the account is an ordinary one. */
    const plain = await picturesFor({ ...env, OWNER_ACCOUNT: undefined } as any, boss.u.id, [boss.u.handle]);
    expect(plain.get(boss.u.handle)).toBe("m:head:grin:teal");
    /* A block hides it, as it hides any picture. */
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(b.u.id, boss.u.id, now()).run();
    expect((await picturesFor(e, b.u.id, [boss.u.handle])).get(boss.u.handle)).toBeNull();
  });

  it("shows on the owner's public page, the owner's leaderboard rows, and People", async () => {
    const boss = await signIn(), a = await signIn();
    owner = boss.u.id;
    await call("PUT", "/me/public", boss.h, { profileId: "p_abcd", summary: { pic: "m:whole:proud:gold" } });
    const page = await call("GET", `/u/${boss.u.handle}`, anonHeaders());
    expect(page.body.pic).toBe("owner");
    await call("DELETE", "/me/public", boss.h);
    await putEntry(boss.u.id, "time-60", "all", 90, "2026-02-01T00:00:00.000Z");
    await putEntry(a.u.id, "time-60", "all", 80, "2026-02-01T00:00:00.000Z");
    const board = await call("GET", "/lb/time-60", anonHeaders());
    expect(board.body.entries.map((x: any) => [x.handle, x.pic])).toEqual([[boss.u.handle, "owner"], [a.u.handle, null]]);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(a.u.id, boss.u.id, now()),
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(boss.u.id, a.u.id, now()),
    ]);
    const fr = await call("GET", "/friends", a.h);
    expect(fr.body.following).toEqual([expect.objectContaining({ handle: boss.u.handle, pic: "owner" })]);
  });

  it("GET /auth/me says owner for the owner's account alone", async () => {
    const boss = await signIn(), a = await signIn();
    owner = boss.u.id;
    expect((await call("GET", "/auth/me", boss.h)).body.user.owner).toBe(true);
    expect((await call("GET", "/auth/me", a.h)).body.user.owner).toBeUndefined();
    expect((await call("GET", "/auth/me", boss.h, undefined, "")).body.user.owner).toBeUndefined();
  });

  it("sits beside the welcome's P.S.", async () => {
    const boss = await signIn();
    owner = boss.u.id;
    const a = await signIn(undefined, { welcome: true });
    const [w] = ((await call("GET", "/inbox", a.h)).body.notices || []).filter((n: any) => n.kind === "welcome");
    expect(w.welcome.psPic).toBe("owner");
    const [none] = ((await call("GET", "/inbox", a.h, undefined, "")).body.notices || []).filter((n: any) => n.kind === "welcome");
    expect(none.welcome.psPic).toBeNull();
  });
});
