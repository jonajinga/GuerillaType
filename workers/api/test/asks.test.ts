import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { call, clearAll, signIn } from "./social-helpers.js";

/* Asks reach the inbox (15 November 2026): an invitation to a group, an
   ask to be study partners and an ask to type a book together each put a
   notice in the inbox of the friend asked, shown only while the ask
   stands. Before this, an ask waited on its own page and nothing told
   the friend it was there. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const inbox = async (a: Who) => (await call("GET", "/inbox", a.h)).json<any>();
const unseen = async (a: Who) => (await (await call("GET", "/inbox/count", a.h)).json<any>()).unseen;
const asks = (box: any) => box.notices.filter((n: any) => ["group_invite", "partner_ask", "book_ask"].includes(n.kind));

describe("asks in the inbox", () => {
  it("tells a friend of a group invitation until they join or decline", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    const g = await (await call("POST", "/groups", a.h)).json<any>();
    expect((await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle })).status).toBe(200);

    const box = await inbox(b);
    expect(asks(box)).toHaveLength(1);
    expect(asks(box)[0]).toMatchObject({ kind: "group_invite", from: a.u.handle, data: { name: g.name }, canReply: false });
    expect(box.unseen).toBe(1);
    expect(await unseen(b)).toBe(1);

    expect((await call("POST", `/groups/${g.id}/join`, b.h)).status).toBe(200);
    expect(asks(await inbox(b))).toHaveLength(0);
    expect(await unseen(b)).toBe(0);
  });

  it("drops the notice when the invitation is declined, and shows one notice for an invitation sent again", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    const g = await (await call("POST", "/groups", a.h)).json<any>();
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle });
    expect((await call("DELETE", `/groups/${g.id}`, b.h)).status).toBe(200);
    expect(asks(await inbox(b))).toHaveLength(0);

    await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle });
    expect(asks(await inbox(b))).toHaveLength(1);
    const rows = await env.DB.prepare(`SELECT COUNT(*) AS n FROM notices WHERE kind = 'group_invite'`).first<{ n: number }>();
    expect(rows?.n).toBe(1);

    // Closing the group ends the invitation, and the notice with it.
    expect((await call("DELETE", `/groups/${g.id}`, a.h)).status).toBe(200);
    expect(asks(await inbox(b))).toHaveLength(0);
  });

  it("tells a friend of an ask to be study partners until they answer it", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await call("POST", "/partner", a.h, { to: b.u.handle });
    expect(asks(await inbox(b))).toMatchObject([{ kind: "partner_ask", from: a.u.handle }]);
    expect(asks(await inbox(a))).toHaveLength(0);

    // Asking back is the yes.
    await call("POST", "/partner", b.h, { to: a.u.handle });
    expect(asks(await inbox(b))).toHaveLength(0);
    expect(asks(await inbox(a))).toHaveLength(0);
  });

  it("tells a friend of an ask to type a book together until they join or leave", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    const { id } = await (await call("POST", "/together", a.h, { book: "moby-dick", to: b.u.handle })).json<any>();
    expect(asks(await inbox(b))).toMatchObject([{ kind: "book_ask", from: a.u.handle, data: { book: "moby-dick" } }]);
    expect((await call("POST", `/together/${id}/join`, b.h)).status).toBe(200);
    expect(asks(await inbox(b))).toHaveLength(0);

    const again = await (await call("POST", "/together", a.h, { book: "walden", to: b.u.handle })).json<any>();
    expect(asks(await inbox(b))).toHaveLength(1);
    expect((await call("DELETE", `/together/${again.id}`, b.h)).status).toBe(200);
    expect(asks(await inbox(b))).toHaveLength(0);
  });

  it("hides an ask from someone who is no longer a friend, and a block deletes it", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await call("POST", "/partner", a.h, { to: b.u.handle });
    await call("POST", "/together", a.h, { book: "moby-dick", to: b.u.handle });
    expect(asks(await inbox(b))).toHaveLength(2);
    await call("POST", `/blocks/${a.u.handle}`, b.h);
    expect(asks(await inbox(b))).toHaveLength(0);
    const left = await env.DB.prepare(`SELECT COUNT(*) AS n FROM notices WHERE user_id = ?`).bind(b.u.id).first<{ n: number }>();
    expect(left?.n).toBe(0);
  });
});
