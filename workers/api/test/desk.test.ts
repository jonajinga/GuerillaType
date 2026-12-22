/* The desk designed again (release 77; plans/boards.md, "Release 77, the
   desk designed again", the owner's notes). The archive for messages and
   for posts, the count of threads new to the owner, and the owner's
   account told of each new message in its inbox. Each rule of the
   release's Worker changes has a test here:
   - Archive takes a thread out of Open, Answered and Closed into
     Archived, and Unarchive puts it back; the sender sees nothing change;
     nothing is deleted; the 180 days are unchanged; a sender's answer
     brings an archived thread back.
   - A thread is new to the owner until the owner opens it, and again
     after the sender answers; GET /desk/count and /inbox/count's `desk`
     count them, and only the owner hears either.
   - Each new message and each answer puts one notice, kind "desk", in
     the owner's inbox, with the reference and no words.
   - A post archived on the desk leaves the desk's board list for its
     Archived filter, and the public board and the roadmap are unchanged.
   - Every new route answers 404 to anyone but OWNER_ACCOUNT. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { runSweep } from "../src/sweep.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

const DAY = 86_400_000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
let ipSeq = 0;
const ip = () => `192.0.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
let owner = "";
let ownerH: Record<string, string> = {};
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
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

let browserSeq = 0;
const newBrowser = () => `desk-browser-${String(++browserSeq).padStart(4, "0")}-abcdef`;
const IDEA = { idea: "A word list for Welsh. Its double letters would make a good drill.", why_it_helps: "I write Welsh at work." };
const send = (h?: Record<string, string>) =>
  call("POST", "/messages", { h, body: { topic: "idea", fields: IDEA, browser: newBrowser(), challenge: "pass" } });
const ids = (r: any) => r.body.messages.map((m: any) => m.id);

beforeEach(async () => {
  await env.DB.batch([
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
  ownerH = o.h;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const u = String(input instanceof Request ? input.url : input);
    const body = JSON.parse(String(init!.body));
    if (u === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json({ success: body.response === "pass" });
    throw new Error("unexpected outbound fetch: " + u);
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("the archive for messages", () => {
  it("takes a thread out of Open, Answered and Closed into Archived, and Unarchive puts it back", async () => {
    const a = (await send()).body;
    const b = (await send()).body;
    expect(ids(await call("GET", "/desk/messages?status=open", { h: ownerH }))).toEqual([b.id, a.id]);
    const r = await call("POST", `/desk/messages/${a.id}/archive`, { h: ownerH, body: {} });
    expect(r.status).toBe(200);
    expect(r.body.message.archived).toBe(true);
    expect(r.body.message.status).toBe("open");
    for (const s of ["open", "active", "all", "answered", "closed"]) {
      expect(ids(await call("GET", `/desk/messages?status=${s}`, { h: ownerH }))).not.toContain(a.id);
    }
    const arch = await call("GET", "/desk/messages?status=archived", { h: ownerH });
    expect(ids(arch)).toEqual([a.id]);
    expect(arch.body.messages[0].archived).toBe(true);
    expect(arch.body.counts).toEqual({ open: 1, answered: 0, closed: 0, archived: 1 });
    // A closed thread archives too, and leaves Closed.
    await call("POST", `/desk/messages/${b.id}/close`, { h: ownerH, body: {} });
    await call("POST", `/desk/messages/${b.id}/archive`, { h: ownerH, body: {} });
    expect(ids(await call("GET", "/desk/messages?status=closed", { h: ownerH }))).toEqual([]);
    expect(ids(await call("GET", "/desk/messages?status=archived", { h: ownerH })).sort()).toEqual([a.id, b.id].sort());
    // Unarchive puts it back in its own list.
    const u = await call("DELETE", `/desk/messages/${a.id}/archive`, { h: ownerH, body: {} });
    expect(u.body.message.archived).toBe(false);
    expect(ids(await call("GET", "/desk/messages?status=open", { h: ownerH }))).toEqual([a.id]);
    expect(ids(await call("GET", "/desk/messages?status=closed", { h: ownerH }))).toEqual([]);
  });

  it("changes nothing for the sender and deletes nothing", async () => {
    const a = (await send()).body;
    const before = await call("POST", `/messages/${a.id}/open`, { body: { key: a.key } });
    await call("POST", `/desk/messages/${a.id}/archive`, { h: ownerH, body: {} });
    const after = await call("POST", `/messages/${a.id}/open`, { body: { key: a.key } });
    expect(after.status).toBe(200);
    expect(after.body.message).toEqual(before.body.message);
    expect(JSON.stringify(after.body)).not.toMatch(/archiv/i);
  });

  it("keeps the 180 days: an archived closed thread goes when any closed thread would, and an open one stays", async () => {
    const a = (await send()).body;
    const b = (await send()).body;
    await call("POST", `/desk/messages/${a.id}/close`, { h: ownerH, body: {} });
    for (const id of [a.id, b.id]) await call("POST", `/desk/messages/${id}/archive`, { h: ownerH, body: {} });
    await env.DB.prepare("UPDATE messages SET closed_at = ? WHERE id = ?").bind(ago(181 * DAY), a.id).run();
    await env.DB.prepare("UPDATE messages SET visited_at = ? WHERE id = ?").bind(ago(10 * DAY), b.id).run();
    await runSweep(env as any);
    expect(ids(await call("GET", "/desk/messages?status=archived", { h: ownerH }))).toEqual([b.id]);
  });

  it("a sender's answer brings an archived thread back to the lists", async () => {
    const a = (await send()).body;
    await call("POST", `/desk/messages/${a.id}/reply`, { h: ownerH, body: { text: "Thank you." } });
    await call("POST", `/desk/messages/${a.id}/archive`, { h: ownerH, body: {} });
    const r = await call("POST", `/messages/${a.id}/reply`, { body: { key: a.key, text: "One more thing.", browser: newBrowser() } });
    expect(r.status).toBe(200);
    expect(ids(await call("GET", "/desk/messages?status=open", { h: ownerH }))).toEqual([a.id]);
    expect(ids(await call("GET", "/desk/messages?status=archived", { h: ownerH }))).toEqual([]);
  });
});

describe("new to the owner", () => {
  it("a thread is new until the owner opens it, and again after the sender answers", async () => {
    const a = (await send()).body;
    const b = (await send()).body;
    const list = await call("GET", "/desk/messages", { h: ownerH });
    expect(list.body.messages.every((m: any) => m.unread === true)).toBe(true);
    expect((await call("GET", "/desk/count", { h: ownerH })).body).toEqual({ unread: 2, open: 2, review: 0, reports: 0 });
    await call("GET", `/desk/messages/${a.id}`, { h: ownerH });
    expect((await call("GET", "/desk/count", { h: ownerH })).body.unread).toBe(1);
    expect((await call("GET", "/desk/messages", { h: ownerH })).body.messages.find((m: any) => m.id === a.id).unread).toBe(false);
    // The owner's own reply leaves it read; the sender's answer makes it new.
    await call("POST", `/desk/messages/${a.id}/reply`, { h: ownerH, body: { text: "Thank you." } });
    expect((await call("GET", "/desk/count", { h: ownerH })).body.unread).toBe(1);
    await call("POST", `/messages/${a.id}/reply`, { body: { key: a.key, text: "And Cornish?", browser: newBrowser() } });
    expect((await call("GET", "/desk/count", { h: ownerH })).body.unread).toBe(2);
    // An archived thread is not counted.
    await call("POST", `/desk/messages/${b.id}/archive`, { h: ownerH, body: {} });
    expect((await call("GET", "/desk/count", { h: ownerH })).body.unread).toBe(1);
  });

  it("the inbox's count carries `desk` for the owner alone", async () => {
    await send();
    const mine = await call("GET", "/inbox/count", { h: ownerH });
    expect(mine.body.desk).toBe(1);
    const someone = await signIn();
    const theirs = await call("GET", "/inbox/count", { h: someone.h });
    expect(theirs.status).toBe(200);
    expect("desk" in theirs.body).toBe(false);
  });
});

describe("the owner's account told of a new message", () => {
  it("puts one notice a thread in the owner's inbox, with the reference and no words, seen once opened", async () => {
    const a = (await send()).body;
    let inbox = await call("GET", "/inbox", { h: ownerH });
    let notes = inbox.body.notices.filter((n: any) => n.kind === "desk");
    expect(notes).toHaveLength(1);
    expect(notes[0]).toMatchObject({ desk: a.id, from: null, seen: false, data: { ref: a.ref, topic: "idea", answer: false } });
    expect(JSON.stringify(notes[0])).not.toContain("Welsh");
    // The sender's answer replaces it.
    await call("POST", `/messages/${a.id}/reply`, { body: { key: a.key, text: "Also Cornish.", browser: newBrowser() } });
    inbox = await call("GET", "/inbox", { h: ownerH });
    notes = inbox.body.notices.filter((n: any) => n.kind === "desk");
    expect(notes).toHaveLength(1);
    expect(notes[0].data.answer).toBe(true);
    // Opening the thread on the desk marks it seen.
    await call("GET", `/desk/messages/${a.id}`, { h: ownerH });
    inbox = await call("GET", "/inbox", { h: ownerH });
    expect(inbox.body.notices.find((n: any) => n.kind === "desk").seen).toBe(true);
    // Nobody else gets one, and deleting the thread takes the notice.
    const someone = await signIn();
    expect((await call("GET", "/inbox", { h: someone.h })).body.notices.filter((n: any) => n.kind === "desk")).toHaveLength(0);
    await call("DELETE", `/desk/messages/${a.id}`, { h: ownerH, body: {} });
    expect((await call("GET", "/inbox", { h: ownerH })).body.notices.filter((n: any) => n.kind === "desk")).toHaveLength(0);
  });

  it("an OWNER_ACCOUNT with no account behind it costs the message nothing", async () => {
    owner = "no-such-account";
    const r = await send();
    expect(r.status).toBe(200);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM notices WHERE kind = 'desk'").first<{ n: number }>())!.n).toBe(0);
  });
});

describe("the archive for posts", () => {
  const POST = { board: "ideas", title: "Word lists for Welsh", summary: "A word list first, then lessons.", status: "planned", labels: [] };
  it("leaves the desk's board list for Archived, and changes nothing on the public board or the roadmap", async () => {
    const made = await call("POST", "/desk/board", { h: ownerH, body: POST });
    expect(made.status).toBe(200);
    const n = made.body.post.n;
    expect(made.body.post.archived).toBe(false);
    const pubBefore = await call("GET", `/board/${n}`);
    const r = await call("POST", `/desk/board/${n}/archive`, { h: ownerH, body: {} });
    expect(r.status).toBe(200);
    expect(r.body.post.archived).toBe(true);
    expect((await call("GET", "/desk/board", { h: ownerH })).body.posts.find((p: any) => p.n === n).archived).toBe(true);
    // The public board, a post's page and anything public: as before, with no word of it.
    const pubAfter = await call("GET", `/board/${n}`);
    expect(pubAfter.body).toEqual(pubBefore.body);
    const all = await call("GET", "/board");
    expect(all.body.posts.map((p: any) => p.n)).toContain(n);
    expect(JSON.stringify(all.body)).not.toMatch(/archiv/i);
    // Unarchive puts it back; a post taken down takes its mark with it.
    const u = await call("DELETE", `/desk/board/${n}/archive`, { h: ownerH, body: {} });
    expect(u.body.post.archived).toBe(false);
    await call("POST", `/desk/board/${n}/archive`, { h: ownerH, body: {} });
    await call("DELETE", `/desk/board/${n}`, { h: ownerH, body: {} });
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM board_archive").first<{ n: number }>())!.n).toBe(0);
  });
});

describe("only the owner", () => {
  it("every new route answers 404 to anyone else, signed in or not", async () => {
    const a = (await send()).body;
    const n = (await call("POST", "/desk/board", { h: ownerH, body: { board: "ideas", title: "x", summary: "y", status: "review", labels: [] } })).body.post.n;
    const someone = await signIn();
    for (const h of [undefined, someone.h]) {
      for (const [m, p] of [["GET", "/desk/count"], ["POST", `/desk/messages/${a.id}/archive`], ["DELETE", `/desk/messages/${a.id}/archive`],
        ["POST", `/desk/board/${n}/archive`], ["DELETE", `/desk/board/${n}/archive`]] as const) {
        expect((await call(m, p, { h, body: m === "GET" ? undefined : {} })).status).toBe(404);
      }
      expect((await call("GET", "/desk/messages?status=archived", { h })).status).toBe(404);
    }
  });
});
