/* Votes, following and merging (release 48; plans/board.md, release 48,
   and plans/boards.md, "Release 48"). Each rule of src/board/votes.ts has
   a test here: one vote per account, from an account a day old, taken
   back at will; votes and follows from 1 (release 92), asks from 1 (the owner, 22 November 2026), and never a voter; a vote follows the
   post, and Follow turns that off; notices go only to followers whose
   switch is on, and always to the senders; asks are counted apart;
   votes close on Live and Not planned; a merge counts each account once
   and the old number leads to the new post. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

let ipSeq = 0;
const ip = () => `203.0.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
let owner = "";
const BASE = () => ({ TURNSTILE_SECRET: "test-turnstile-secret", OWNER_ACCOUNT: owner });

async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }),
    { ...env, ...BASE() } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any, text: "" };
}

let browserSeq = 0;
const send = (topic: string, fields: Record<string, unknown>, h?: Record<string, string>) =>
  call("POST", "/messages", { h, body: { topic, fields, browser: `vote-browser-${String(++browserSeq).padStart(4, "0")}-abc`, challenge: "pass" } });

const IDEA = { idea: "A word list for Welsh.", why_it_helps: "I write Welsh at work." };
const POST = { board: "ideas", title: "Word lists for Welsh", summary: "A word list for Welsh.", status: "review", labels: ["languages"] };

let h: Record<string, string> = {};
beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM board_merges"),
    env.DB.prepare("DELETE FROM board_asks"),
    env.DB.prepare("DELETE FROM board_votes"),
    env.DB.prepare("DELETE FROM board_follows"),
    env.DB.prepare("DELETE FROM board_updates"),
    env.DB.prepare("DELETE FROM board_posts"),
    env.DB.prepare("DELETE FROM published_notes"),
    env.DB.prepare("DELETE FROM message_posts"),
    env.DB.prepare("DELETE FROM messages"),
    env.DB.prepare("DELETE FROM message_budget"),
    env.DB.prepare("DELETE FROM alert_budget"),
  ]);
  await clearAll();
  const o = await signIn();
  owner = o.u.id;
  h = o.h;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const u = String(input instanceof Request ? input.url : input);
    if (u === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json({ success: JSON.parse(String(init!.body)).response === "pass" });
    if (u === "https://api.resend.com/emails") return Response.json({ id: "mail_1" });
    throw new Error("unexpected outbound fetch: " + u);
  });
});
afterEach(() => vi.unstubAllGlobals());

const make = async (extra: Record<string, unknown> = {}) => (await call("POST", "/desk/board", { h, body: { ...POST, ...extra } })).body.post.n as number;
const voters = async (n: number, k: number) => {
  const out = [];
  for (let i = 0; i < k; i++) {
    const v = await signIn();
    expect((await call("POST", `/board/${n}/vote`, { h: v.h })).status).toBe(200);
    out.push(v);
  }
  return out;
};
const boardNotices = async (hh: Record<string, string>) =>
  ((await call("GET", "/inbox", { h: hh })).body.notices as any[]).filter((x) => x.kind === "board");

describe("votes", () => {
  it("one vote per account, taken back at will", async () => {
    const n = await make();
    const a = await signIn();
    for (let i = 0; i < 3; i++) expect((await call("POST", `/board/${n}/vote`, { h: a.h })).body.voted).toBe(true);
    expect((await call("GET", `/desk/board/${n}`, { h })).body.post.votes).toBe(1);
    const back = await call("DELETE", `/board/${n}/vote`, { h: a.h });
    expect(back.body.voted).toBe(false);
    expect((await call("GET", `/desk/board/${n}`, { h })).body.post.votes).toBe(0);
  });

  it("only from an account at least a day old, and only signed in", async () => {
    const n = await make();
    const fresh = await signIn(60_000);
    const r = await call("POST", `/board/${n}/vote`, { h: fresh.h });
    expect(r.status).toBe(403);
    expect(r.body.error).toBe("account_too_new");
    expect((await call("GET", `/board/${n}/me`, { h: fresh.h })).body.canVote).toBe(false);
    expect((await call("POST", `/board/${n}/vote`)).status).toBe(401);
  });

  it("votes and follows from 1, and never a voter, in anything public (release 92)", async () => {
    const n = await make();
    const none = await call("GET", `/board/${n}`);
    expect(none.body.post.votes).toBe(null);
    expect(none.body.post.followers).toBe(null);
    const vs = await voters(n, 9);
    const pub = await call("GET", `/board/${n}`);
    expect(pub.body.post.votes).toBe(9);
    expect(pub.body.post.followers).toBe(9);
    expect((await call("GET", "/board")).body.posts[0].votes).toBe(9);
    const me = (await call("GET", `/board/${n}/me`, { h: vs[0]!.h })).body;
    expect([me.votes, me.followers]).toEqual([9, 9]);
    /* Follow off keeps the vote: following is counted apart. */
    await call("PUT", `/board/${n}/follow`, { h: vs[0]!.h, body: { on: false } });
    expect((await call("GET", `/board/${n}`)).body.post.followers).toBe(8);
    const tenth = await signIn();
    await call("POST", `/board/${n}/vote`, { h: tenth.h });
    const after = await call("GET", `/board/${n}`);
    expect(after.body.post.votes).toBe(10);
    const text = JSON.stringify(after.body) + JSON.stringify((await call("GET", "/board")).body);
    for (const v of [...vs, tenth]) {
      expect(text).not.toContain(v.u.id);
      expect(text).not.toContain(v.u.handle);
    }
  });

  it("closes on Live and Not planned, and the count stays", async () => {
    const n = await make();
    const vs = await voters(n, 10);
    await call("PUT", `/desk/board/${n}`, { h, body: { ...POST, status: "not_planned", response: "Not this year." } });
    const late = await signIn();
    expect((await call("POST", `/board/${n}/vote`, { h: late.h })).body.error).toBe("votes_closed");
    expect((await call("DELETE", `/board/${n}/vote`, { h: vs[0]!.h })).body.error).toBe("votes_closed");
    expect((await call("GET", `/board/${n}`)).body.post.votes).toBe(10);
    expect((await call("GET", `/board/${n}/me`, { h: late.h })).body.open).toBe(false);
  });
});

describe("following and notices", () => {
  it("a vote follows; Follow turns it off; notices only to followers whose switch is on", async () => {
    const n = await make();
    const [a, b, c] = await voters(n, 3);
    expect((await call("GET", `/board/${n}/me`, { h: a!.h })).body.following).toBe(true);
    expect((await call("PUT", `/board/${n}/follow`, { h: b!.h, body: { on: false } })).body.following).toBe(false);
    expect((await call("PUT", "/inbox/prefs", { h: c!.h, body: { posts: false } })).body.prefs.posts).toBe(false);
    const d = await signIn();
    expect((await call("PUT", `/board/${n}/follow`, { h: d.h, body: { on: true } })).body.following).toBe(true);

    await call("PUT", `/desk/board/${n}`, { h, body: { ...POST, status: "planned" } });
    const na = await boardNotices(a!.h);
    expect(na.length).toBe(1);
    expect(na[0].post).toBe(n);
    expect(na[0].data).toMatchObject({ n, title: POST.title, status: "planned" });
    expect(await boardNotices(b!.h)).toEqual([]);
    expect(await boardNotices(c!.h)).toEqual([]);
    expect((await boardNotices(d.h)).length).toBe(1);
    expect(await boardNotices(h)).toEqual([]);

    /* An update replaces the notice: one a post. */
    await call("POST", `/desk/board/${n}/updates`, { h, body: { text: "The word list is drafted." } });
    const again = await boardNotices(a!.h);
    expect(again.length).toBe(1);
    expect(again[0].data.update).toBe(true);
    /* An edit that keeps the status sends nothing new. */
    await call("DELETE", `/inbox/${again[0].id}`, { h: a!.h });
    await call("PUT", `/desk/board/${n}`, { h, body: { ...POST, status: "planned", title: "Welsh word lists" } });
    expect(await boardNotices(a!.h)).toEqual([]);
  });

  it("the sender always hears, with the switch off and without following", async () => {
    const sender = await signIn();
    await call("PUT", "/inbox/prefs", { h: sender.h, body: { posts: false } });
    const sent = (await send("idea", IDEA, sender.h)).body;
    const n = await make({ message: sent.id });
    await call("PUT", `/desk/board/${n}`, { h, body: { ...POST, status: "building" } });
    expect((await boardNotices(sender.h)).length).toBe(1);
  });

  it("the inbox's switch, Posts you follow, starts on", async () => {
    const a = await signIn();
    expect((await call("GET", "/inbox", { h: a.h })).body.prefs.posts).toBe(true);
  });

  it("a taken-down post's notices no longer show", async () => {
    const n = await make();
    const [a] = await voters(n, 1);
    await call("PUT", `/desk/board/${n}`, { h, body: { ...POST, status: "planned" } });
    expect((await boardNotices(a!.h)).length).toBe(1);
    await call("DELETE", `/desk/board/${n}`, { h });
    expect(await boardNotices(a!.h)).toEqual([]);
  });
});

describe("asks through the contact form", () => {
  it("counted apart from votes, from 1, and their senders hear", async () => {
    const n = await make();
    const senders = [];
    for (let i = 0; i < 10; i++) {
      const s = await signIn();
      const sent = (await send("idea", IDEA, s.h)).body;
      expect((await call("POST", `/desk/board/${n}/asks`, { h, body: { ref: sent.ref } })).status).toBe(200);
      senders.push({ s, sent });
      expect((await call("GET", `/board/${n}`)).body.post.asks).toBe(i + 1);
    }
    const pub = (await call("GET", `/board/${n}`)).body.post;
    expect(pub.asks).toBe(10);
    expect(pub.votes).toBe(null);
    const desk = (await call("GET", `/desk/board/${n}`, { h })).body.post;
    expect(desk.asks).toBe(10);
    expect(desk.askMessages.length).toBe(10);
    await call("PUT", `/desk/board/${n}`, { h, body: { ...POST, status: "planned" } });
    expect((await boardNotices(senders[0]!.s.h)).length).toBe(1);
    /* A message asks for one post at most, and never becomes a post too. */
    const other = await make({ title: "Another" });
    expect((await call("POST", `/desk/board/${other}/asks`, { h, body: { ref: senders[0]!.sent.ref } })).body.error).toBe("already");
    expect((await call("POST", "/desk/board", { h, body: { ...POST, message: senders[0]!.sent.id } })).body.error).toBe("already");
    expect((await call("DELETE", `/desk/board/${n}/asks/${senders[0]!.sent.id}`, { h })).status).toBe(200);
    expect((await call("GET", `/board/${n}`)).body.post.asks).toBe(9);
  });
});

describe("merging", () => {
  it("votes and followers combine, each account once; the old number leads to the new post", async () => {
    const sender = await signIn();
    const sent = (await send("idea", IDEA, sender.h)).body;
    const from = await make({ message: sent.id, title: "Welsh language support" });
    const into = await make();
    const both = await voters(from, 6);
    for (const v of both) await call("POST", `/board/${into}/vote`, { h: v.h });
    await voters(from, 2);
    await voters(into, 3);
    const r = await call("POST", `/desk/board/${from}/merge`, { h, body: { into } });
    expect(r.body.into).toBe(into);
    const desk = (await call("GET", `/desk/board/${into}`, { h })).body.post;
    expect(desk.votes).toBe(11);
    expect(desk.followers).toBe(11);
    expect(desk.askMessages.map((m: any) => m.id)).toEqual([sent.id]);
    expect((await call("GET", `/board/${from}`)).body).toEqual({ merged: into });
    expect((await call("GET", "/board")).body.posts.map((p: any) => p.n)).toEqual([into]);
    /* The old post's sender and voters hear of the merge. */
    const heard = await boardNotices(sender.h);
    expect(heard.length).toBe(1);
    expect(heard[0].data).toMatchObject({ n: into, merged: "Welsh language support" });
    expect((await boardNotices(both[0]!.h)).length).toBe(1);
    /* A second merge carries the first one's number along. */
    const third = await make({ title: "Languages" });
    await call("POST", `/desk/board/${into}/merge`, { h, body: { into: third } });
    expect((await call("GET", `/board/${from}`)).body).toEqual({ merged: third });
    expect((await call("GET", `/desk/board/${third}`, { h })).body.post.votes).toBe(11);
  });

  it("only the owner merges and adds asks; a post cannot merge into itself", async () => {
    const n = await make();
    const m = await make({ title: "Two" });
    const someone = await signIn();
    expect((await call("POST", `/desk/board/${n}/merge`, { h: someone.h, body: { into: m } })).status).toBe(404);
    expect((await call("POST", `/desk/board/${n}/asks`, { h: someone.h, body: { ref: "M-1234" } })).status).toBe(404);
    expect((await call("POST", `/desk/board/${n}/merge`, { h, body: { into: n } })).body.error).toBe("same_post");
  });
});
