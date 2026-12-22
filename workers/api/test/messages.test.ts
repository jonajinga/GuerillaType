/* Messages kept on the site (release 46; plans/board.md, release 46, and
   plans/boards.md, "Release 46"). Each rule of src/messages/routes.ts has
   a test here: a message round-trips with every field; only its sender
   (by account, or signed out by its key) and the owner read it; the desk
   answers nobody but OWNER_ACCOUNT; the thread's cap; the five a day;
   the spam challenge; the owner's alert, through the sign-in mail path to
   OWNER_ALERT_TO, without the words; deleting; joining an account;
   publishing a review or a note; and the 180 days. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { runSweep } from "../src/sweep.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

const DAY = 86_400_000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
const ALERT_TO = "alerts@example.com";

interface Mail { to: string; subject: string; text: string; html: string }
let outbox: Mail[] = [];
let verified: { secret: string; response: string; remoteip?: string }[] = [];

/* Every request from its own address, as real visitors are: MESSAGE_LIMIT
   is live here. */
let ipSeq = 0;
const ip = () => `203.0.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;

let owner = "";
const BASE = () => ({ TURNSTILE_SECRET: "test-turnstile-secret", OWNER_ACCOUNT: owner, OWNER_ALERT_TO: ALERT_TO });

async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown; envOver?: Record<string, unknown> } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }),
    { ...env, ...BASE(), ...(opts.envOver || {}) } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

let browserSeq = 0;
const newBrowser = () => `browser-${String(++browserSeq).padStart(4, "0")}-abcdefghij`;

const IDEA = { idea: "A word list for Welsh. Its double letters would make a good drill.", why_it_helps: "I write Welsh at work." };
const sendIdea = (opts: { h?: Record<string, string>; browser?: string; fields?: Record<string, unknown>; topic?: string; challenge?: string; envOver?: Record<string, unknown>; hp?: string; release?: unknown } = {}) =>
  call("POST", "/messages", {
    h: opts.h,
    envOver: opts.envOver,
    body: { topic: opts.topic ?? "idea", fields: opts.fields ?? IDEA, browser: opts.browser ?? newBrowser(), challenge: opts.challenge ?? "pass", ...(opts.hp ? { hp: opts.hp } : {}), ...(opts.release !== undefined ? { release: opts.release } : {}) },
  });

beforeEach(async () => {
  outbox = [];
  verified = [];
  await env.DB.batch([
    env.DB.prepare("DELETE FROM published_notes"),
    env.DB.prepare("DELETE FROM message_posts"),
    env.DB.prepare("DELETE FROM messages"),
    env.DB.prepare("DELETE FROM message_budget"),
    env.DB.prepare("DELETE FROM alert_budget"),
  ]);
  await clearAll();
  owner = (await signIn()).u.id;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const u = String(input instanceof Request ? input.url : input);
    const body = JSON.parse(String(init!.body));
    if (u === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
      verified.push(body);
      return Response.json({ success: body.response === "pass" && body.secret === "test-turnstile-secret" });
    }
    if (u === "https://api.resend.com/emails") {
      outbox.push({ to: body.to[0], subject: body.subject, text: body.text, html: body.html });
      return Response.json({ id: "mail_1" });
    }
    throw new Error("unexpected outbound fetch: " + u);
  });
});
afterEach(() => vi.unstubAllGlobals());

const ownerHeaders = async () => {
  const o = await signIn();
  owner = o.u.id;
  return o.h;
};

describe("sending and reading, signed out", () => {
  it("a message round-trips with every field, and its key is the only way in", async () => {
    const sent = await sendIdea();
    expect(sent.status).toBe(200);
    expect(sent.body.ref).toMatch(/^M-[1-9]\d{3}$/);
    expect(sent.body.key).toMatch(/^[A-Za-z0-9_-]{32}$/);
    const { id, key } = sent.body;

    const row = await env.DB.prepare("SELECT * FROM messages WHERE id = ?").bind(id).first<any>();
    expect(row.key_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(row.key_hash).not.toBe(key);
    expect(row.user_id).toBeNull();
    // No address and nothing about the browser is kept.
    // `security` is the owner's mark on the desk (release 47, migration 0027);
    // `archived_at` and `owner_read_at` are the desk's archive and when the
    // owner last opened it (release 77, migration 0048); `site_release` is
    // the release of the page it was sent from (release 617, migration 0110).
    expect(Object.keys(row).sort()).toEqual(["archived_at", "closed_at", "created_at", "fields", "id", "key_hash", "owner_read_at", "ref", "security", "site_release", "status", "topic", "updated_at", "user_id", "visited_at"]);
    expect(JSON.stringify(row)).not.toMatch(/203\.0\.|browser-/);

    const opened = await call("POST", `/messages/${id}/open`, { body: { key } });
    expect(opened.status).toBe(200);
    expect(opened.body.message).toMatchObject({ id, ref: sent.body.ref, topic: "idea", status: "open", fields: IDEA, posts: [], left: 5 });
    expect(opened.body.message.title).toBe(IDEA.idea);

    expect((await call("POST", `/messages/${id}/open`, { body: { key: "x".repeat(32) } })).status).toBe(404);
    expect((await call("POST", `/messages/${id}/open`, { body: {} })).status).toBe(404);
    const someone = await signIn();
    expect((await call("POST", `/messages/${id}/open`, { h: someone.h, body: {} })).status).toBe(404);
  });

  it("the page's release number is kept with the message, and shown on the desk only", async () => {
    const sent = await sendIdea({ release: 610 });
    expect(sent.status).toBe(200);
    const { id, key } = sent.body;
    expect((await env.DB.prepare("SELECT site_release FROM messages WHERE id = ?").bind(id).first<any>()).site_release).toBe(610);
    const h = await ownerHeaders();
    expect((await call("GET", `/desk/messages/${id}`, { h })).body.message.release).toBe(610);
    expect((await call("POST", `/messages/${id}/open`, { body: { key } })).body.message).not.toHaveProperty("release");
  });

  it("a message from an old page with no number, or with a bad one, still goes through, without it", async () => {
    for (const release of [undefined, null, "", "610", "610; DROP TABLE messages", 0, -5, 6.5, 100000, 1e21, true, [610], { n: 610 }]) {
      const sent = await sendIdea({ release });
      expect(sent.status).toBe(200);
      expect((await env.DB.prepare("SELECT site_release FROM messages WHERE id = ?").bind(sent.body.id).first<any>()).site_release).toBeNull();
    }
  });

  it("read lists the messages this browser holds keys for, and names the ones that are gone", async () => {
    const a = (await sendIdea()).body, b = (await sendIdea({ topic: "question", fields: { question: "How do I reset a lesson?" } })).body;
    const r = await call("POST", "/messages/read", { body: { items: [{ id: a.id, key: a.key }, { id: b.id, key: b.key }, { id: "nosuchmessage1", key: a.key }, { id: a.id, key: b.key }] } });
    expect(r.status).toBe(200);
    expect(r.body.messages.map((m: any) => m.ref).sort()).toEqual([a.ref, b.ref].sort());
    expect(r.body.messages.find((m: any) => m.id === b.id)).toMatchObject({ topic: "question", title: "How do I reset a lesson?", status: "open", account: false });
    expect(r.body.gone).toEqual(["nosuchmessage1", a.id]);
  });

  it("keeps only the topic's own fields, cut to their lengths, and refuses an empty or unknown topic", async () => {
    const r = await sendIdea({ fields: { idea: "x".repeat(5000), why_it_helps: "  ", email: "me@example.com", name: "Pat" } });
    expect(r.status).toBe(200);
    const row = await env.DB.prepare("SELECT fields FROM messages WHERE id = ?").bind(r.body.id).first<any>();
    expect(JSON.parse(row.fields)).toEqual({ idea: "x".repeat(4000) });
    expect((await sendIdea({ topic: "nonsense" })).status).toBe(400);
    expect((await sendIdea({ fields: { idea: "   " } })).status).toBe(400);
    expect((await sendIdea({ topic: "review", fields: { display_name: "Pat", permission_publish: "yes" } })).status).toBe(400);
  });

  it("the hidden field that people never fill refuses the message, and keeps nothing", async () => {
    expect((await sendIdea({ hp: "on" })).status).toBe(400);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM messages").first<any>()).n).toBe(0);
  });

  it("a message from another site's page is refused", async () => {
    const r = await call("POST", "/messages", { h: { Origin: "https://elsewhere.example" }, body: { topic: "idea", fields: IDEA, browser: newBrowser(), challenge: "pass" } });
    expect(r.status).toBe(403);
  });
});

describe("signed in", () => {
  it("a message joins the account, with no key, and only its sender sees it", async () => {
    const me = await signIn();
    const sent = await sendIdea({ h: me.h });
    expect(sent.status).toBe(200);
    expect(sent.body.key).toBeUndefined();
    const list = await call("GET", "/messages", { h: me.h });
    expect(list.body.messages.map((m: any) => m.id)).toEqual([sent.body.id]);
    expect((await call("POST", `/messages/${sent.body.id}/open`, { h: me.h, body: {} })).body.message.fields).toEqual(IDEA);

    const other = await signIn();
    expect((await call("GET", "/messages", { h: other.h })).body.messages).toEqual([]);
    expect((await call("POST", `/messages/${sent.body.id}/open`, { h: other.h, body: {} })).status).toBe(404);
    expect((await call("GET", "/messages")).status).toBe(401);
  });

  it("signing in adds this browser's messages to the account", async () => {
    const a = (await sendIdea()).body;
    const me = await signIn();
    const r = await call("POST", "/messages/claim", { h: me.h, body: { items: [{ id: a.id, key: a.key }, { id: a.id, key: "y".repeat(32) }] } });
    expect(r.body.claimed).toBe(1);
    expect((await call("GET", "/messages", { h: me.h })).body.messages.map((m: any) => m.id)).toEqual([a.id]);
    // Someone else's key claims nothing that is already in an account.
    const other = await signIn();
    expect((await call("POST", "/messages/claim", { h: other.h, body: { items: [{ id: a.id, key: a.key }] } })).body.claimed).toBe(0);
  });

  it("Delete account deletes every thread of the account", async () => {
    const me = await signIn();
    const sent = (await sendIdea({ h: me.h })).body;
    expect((await call("DELETE", "/auth/account", { h: me.h })).status).toBe(200);
    expect(await env.DB.prepare("SELECT 1 FROM messages WHERE id = ?").bind(sent.id).first()).toBeNull();
  });
});

describe("the desk", () => {
  it("refuses everyone but the account in OWNER_ACCOUNT, signed in or not", async () => {
    await sendIdea();
    const someone = await signIn();
    expect((await call("GET", "/desk/messages")).status).toBe(404);
    expect((await call("GET", "/desk/messages", { h: someone.h })).status).toBe(404);
    const h = await ownerHeaders();
    expect((await call("GET", "/desk/messages", { h, envOver: { OWNER_ACCOUNT: "" } })).status).toBe(404);
    expect((await call("GET", "/desk/messages", { h, envOver: { OWNER_ACCOUNT: undefined } })).status).toBe(404);
    const ok = await call("GET", "/desk/messages", { h });
    expect(ok.status).toBe(200);
    expect(ok.body.messages).toHaveLength(1);
  });

  it("lists newest first, filters by topic and status, and names a signed-in sender's handle", async () => {
    const me = await signIn();
    const a = (await sendIdea()).body;
    const b = (await sendIdea({ h: me.h, topic: "problem", fields: { what_happened: "The cursor jumps a line early." } })).body;
    const h = await ownerHeaders();
    const all = await call("GET", "/desk/messages", { h });
    expect(all.body.messages.map((m: any) => m.id)).toEqual([b.id, a.id]);
    expect(all.body.messages[0].handle).toBe(me.u.handle);
    expect(all.body.messages[1].handle).toBeNull();
    expect((await call("GET", "/desk/messages?topic=problem", { h })).body.messages.map((m: any) => m.id)).toEqual([b.id]);
    await call("POST", `/desk/messages/${a.id}/close`, { h });
    expect((await call("GET", "/desk/messages", { h })).body.messages.map((m: any) => m.id)).toEqual([b.id]);
    expect((await call("GET", "/desk/messages?status=closed", { h })).body.messages.map((m: any) => m.id)).toEqual([a.id]);
    // Every desk route answers 404 to anyone else.
    const someone = await signIn();
    for (const [m, p] of [["GET", `/desk/messages/${a.id}`], ["POST", `/desk/messages/${a.id}/reply`], ["POST", `/desk/messages/${a.id}/close`], ["DELETE", `/desk/messages/${a.id}`], ["POST", `/desk/messages/${a.id}/publish`]] as const) {
      expect((await call(m, p, { h: someone.h, body: m === "GET" ? undefined : { text: "x" } })).status).toBe(404);
    }
  });

  it("a reply appears beside the message, marks it answered, and puts one notice in a signed-in sender's inbox", async () => {
    const me = await signIn();
    const mine = (await sendIdea({ h: me.h })).body;
    const anon = (await sendIdea()).body;
    const h = await ownerHeaders();
    for (const id of [mine.id, anon.id]) {
      const r = await call("POST", `/desk/messages/${id}/reply`, { h, body: { text: "Thank you. Welsh fits the site well." } });
      expect(r.status).toBe(200);
      expect(r.body.message.status).toBe("answered");
    }
    const t = await call("POST", `/messages/${mine.id}/open`, { h: me.h, body: {} });
    expect(t.body.message.posts).toEqual([{ by: "owner", body: "Thank you. Welsh fits the site well.", at: expect.any(String) }]);
    expect(t.body.message.left).toBe(4);
    expect((await call("POST", `/messages/${anon.id}/open`, { body: { key: anon.key } })).body.message.status).toBe("answered");

    const inbox = await call("GET", "/inbox", { h: me.h });
    const notes = inbox.body.notices.filter((n: any) => n.kind === "message");
    expect(notes).toHaveLength(1);
    expect(notes[0]).toMatchObject({ message: mine.id, from: null, data: { ref: mine.ref } });
    // A second reply replaces the notice rather than adding one.
    await call("POST", `/desk/messages/${mine.id}/reply`, { h, body: { text: "It is ready." } });
    expect((await call("GET", "/inbox", { h: me.h })).body.notices.filter((n: any) => n.kind === "message")).toHaveLength(1);
    // Deleting the thread takes its notice with it.
    await call("DELETE", `/messages/${mine.id}`, { h: me.h, body: {} });
    expect((await call("GET", "/inbox", { h: me.h })).body.notices.filter((n: any) => n.kind === "message")).toHaveLength(0);
  });

  it("a thread holds six entries, and then asks for a new message", async () => {
    const sent = (await sendIdea()).body;
    const h = await ownerHeaders();
    const browser = newBrowser();
    for (let i = 0; i < 5; i++) {
      const r = i % 2 === 0
        ? await call("POST", `/desk/messages/${sent.id}/reply`, { h, body: { text: `Reply ${i}` } })
        : await call("POST", `/messages/${sent.id}/reply`, { body: { key: sent.key, text: `Answer ${i}`, browser } });
      expect(r.status).toBe(200);
      expect(r.body.message.left).toBe(4 - i);
    }
    const full = await call("POST", `/messages/${sent.id}/reply`, { body: { key: sent.key, text: "One more", browser: newBrowser() } });
    expect(full.status).toBe(409);
    expect(full.body.error).toBe("full");
    expect((await call("POST", `/desk/messages/${sent.id}/reply`, { h, body: { text: "And mine" } })).body.error).toBe("full");
  });

  it("a closed thread takes no answer", async () => {
    const sent = (await sendIdea()).body;
    const h = await ownerHeaders();
    const c = await call("POST", `/desk/messages/${sent.id}/close`, { h });
    expect(c.body.message.status).toBe("closed");
    const r = await call("POST", `/messages/${sent.id}/reply`, { body: { key: sent.key, text: "Wait", browser: newBrowser() } });
    expect(r.status).toBe(409);
    expect(r.body.error).toBe("closed");
  });

  it("the owner deletes a thread at once", async () => {
    const sent = (await sendIdea()).body;
    const h = await ownerHeaders();
    expect((await call("DELETE", `/desk/messages/${sent.id}`, { h, body: {} })).status).toBe(200);
    expect((await call("POST", `/messages/${sent.id}/open`, { body: { key: sent.key } })).status).toBe(404);
  });
});

describe("reviews and thanks, published from the desk", () => {
  const REVIEW = { what_you_love: "The book pages.", what_to_improve: "More short stories.", display_name: "Robin", permission_publish: "yes" };

  it("publishes only the words and the name, only when the sender allowed it, and takes it down", async () => {
    const yes = (await sendIdea({ topic: "review", fields: REVIEW })).body;
    const no = (await sendIdea({ topic: "review", fields: { ...REVIEW, permission_publish: undefined } })).body;
    const h = await ownerHeaders();
    expect((await call("GET", `/desk/messages/${yes.id}`, { h })).body.message).toMatchObject({ canPublish: true, published: false });
    expect((await call("GET", `/desk/messages/${no.id}`, { h })).body.message.canPublish).toBe(false);
    expect((await call("POST", `/desk/messages/${no.id}/publish`, { h, body: {} })).status).toBe(409);
    expect((await call("POST", `/desk/messages/${yes.id}/publish`, { h, body: {} })).body.message.published).toBe(true);

    const pub = await call("GET", "/published?topic=review");
    expect(pub.body.notes).toEqual([{ name: "Robin", body: "The book pages.", at: expect.any(String) }]);
    expect(JSON.stringify(pub.body)).not.toMatch(/short stories/);
    expect((await call("GET", "/published?topic=thanks")).body.notes).toEqual([]);
    expect((await call("GET", "/published?topic=idea")).status).toBe(400);

    await call("DELETE", `/desk/messages/${yes.id}/publish`, { h, body: {} });
    expect((await call("GET", "/published?topic=review")).body.notes).toEqual([]);
  });

  it("the sender deleting the thread takes down what was published from it", async () => {
    const sent = (await sendIdea({ topic: "thanks", fields: { message: "Thank you for the poems.", permission_publish: "yes" } })).body;
    const h = await ownerHeaders();
    await call("POST", `/desk/messages/${sent.id}/publish`, { h, body: {} });
    expect((await call("GET", "/published?topic=thanks")).body.notes).toEqual([{ name: null, body: "Thank you for the poems.", at: expect.any(String) }]);
    expect((await call("DELETE", `/messages/${sent.id}`, { body: { key: sent.key } })).status).toBe(200);
    expect((await call("GET", "/published?topic=thanks")).body.notes).toEqual([]);
    expect(await env.DB.prepare("SELECT 1 FROM messages WHERE id = ?").bind(sent.id).first()).toBeNull();
  });
});

describe("limits", () => {
  it("five messages a day for each browser, and for each account across browsers", async () => {
    const browser = newBrowser();
    for (let i = 0; i < 5; i++) expect((await sendIdea({ browser })).status).toBe(200);
    const sixth = await sendIdea({ browser });
    expect(sixth.status).toBe(429);
    expect(sixth.body.error).toBe("daily_limit");
    // An answer in a thread is one of the five.
    const other = (await sendIdea()).body;
    expect((await call("POST", `/messages/${other.id}/reply`, { body: { key: other.key, text: "More", browser } })).status).toBe(429);

    const me = await signIn();
    for (let i = 0; i < 5; i++) expect((await sendIdea({ h: me.h })).status).toBe(200);
    expect((await sendIdea({ h: me.h })).status).toBe(429);
    // A browser's count is kept under a hash of its number, not the number.
    const keys = (await env.DB.prepare("SELECT key FROM message_budget").all<any>()).results.map((r: any) => r.key);
    expect(keys.some((k: string) => k.includes(browser))).toBe(false);
  });

  it("a message without a browser's number is refused", async () => {
    expect((await call("POST", "/messages", { body: { topic: "idea", fields: IDEA, challenge: "pass" } })).status).toBe(400);
  });
});

describe("the spam challenge", () => {
  it("checks the token with the secret, and refuses a missing or failed one before counting it", async () => {
    const browser = newBrowser();
    expect((await sendIdea({ browser, challenge: "" })).body.error).toBe("challenge");
    expect((await sendIdea({ browser, challenge: "fail" })).body.error).toBe("challenge");
    expect(verified.map((v) => v.response)).toEqual(["fail"]);
    expect(verified[0]!.remoteip).toBeUndefined();
    for (let i = 0; i < 5; i++) expect((await sendIdea({ browser })).status).toBe(200);
  });

  it("a deployed Worker without the secret refuses every new message with 503, so the form falls back", async () => {
    const r = await sendIdea({ envOver: { TURNSTILE_SECRET: undefined } });
    expect(r.status).toBe(503);
    expect(r.body.error).toBe("messages_unavailable");
  });
});

describe("the owner's alert", () => {
  it("one mail at once to OWNER_ALERT_TO through the sign-in mail path, with the topic, the reference and the desk, never the words", async () => {
    const sent = (await sendIdea()).body;
    expect(outbox).toHaveLength(1);
    const mail = outbox[0]!;
    expect(mail.to).toBe(ALERT_TO);
    expect(mail.subject).toBe(`GuerillaType: new message ${sent.ref}`);
    expect(mail.text).toContain(`Idea, ${sent.ref}.`);
    expect(mail.text).toContain(`https://guerillatype.com/desk/#${sent.id}`);
    expect(mail.text + mail.html + mail.subject).not.toMatch(/Welsh|double letters/);

    await call("POST", `/messages/${sent.id}/reply`, { body: { key: sent.key, text: "Also Cornish, please.", browser: newBrowser() } });
    expect(outbox).toHaveLength(2);
    expect(outbox[1]!.subject).toBe(`GuerillaType: an answer in ${sent.ref}`);
    expect(JSON.stringify(outbox[1])).not.toMatch(/Cornish/);
  });

  it("no alert without OWNER_ALERT_TO, and at most ALERT_DAILY_LIMIT a day, while the messages are kept", async () => {
    await sendIdea({ envOver: { OWNER_ALERT_TO: undefined } });
    expect(outbox).toHaveLength(0);
    for (let i = 0; i < 3; i++) expect((await sendIdea({ envOver: { ALERT_DAILY_LIMIT: "2" } })).status).toBe(200);
    expect(outbox).toHaveLength(2);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM messages").first<any>()).n).toBe(4);
  });

  it("a mail provider that refuses does not fail the message", async () => {
    vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
      const u = String(input instanceof Request ? input.url : input);
      if (u.includes("siteverify")) return Response.json({ success: true });
      return new Response("no", { status: 500 });
    });
    expect((await sendIdea()).status).toBe(200);
  });
});

describe("keeping", () => {
  it("a closed thread goes 180 days after it closed, a signed-out one 180 days after its last visit, and a visit by key keeps it", async () => {
    const me = await signIn();
    const closedOld = (await sendIdea()).body.id;
    const closedNew = (await sendIdea()).body.id;
    const anonOld = (await sendIdea()).body;
    const anonVisited = (await sendIdea()).body;
    const mineOld = (await sendIdea({ h: me.h })).body.id;
    await env.DB.batch([
      env.DB.prepare("UPDATE messages SET status = 'closed', closed_at = ? WHERE id = ?").bind(ago(181 * DAY), closedOld),
      env.DB.prepare("UPDATE messages SET status = 'closed', closed_at = ? WHERE id = ?").bind(ago(179 * DAY), closedNew),
      env.DB.prepare("UPDATE messages SET visited_at = ?, created_at = ? WHERE id IN (?, ?, ?)").bind(ago(181 * DAY), ago(181 * DAY), anonOld.id, anonVisited.id, mineOld),
      env.DB.prepare("UPDATE messages SET visited_at = ? WHERE id IN (?, ?)").bind(ago(10 * DAY), closedOld, closedNew),
    ]);
    // A visit by its key today.
    expect((await call("POST", "/messages/read", { body: { items: [{ id: anonVisited.id, key: anonVisited.key }] } })).status).toBe(200);
    await runSweep(env);
    const left = (await env.DB.prepare("SELECT id FROM messages").all<any>()).results.map((r: any) => r.id).sort();
    expect(left).toEqual([closedNew, anonVisited.id, mineOld].sort());
  });

  it("what was published from a swept thread stays published, and day counts go after two days", async () => {
    const sent = (await sendIdea({ topic: "thanks", fields: { message: "Thanks.", permission_publish: "yes" } })).body;
    const h = await ownerHeaders();
    await call("POST", `/desk/messages/${sent.id}/publish`, { h, body: {} });
    await call("POST", `/desk/messages/${sent.id}/close`, { h });
    await env.DB.batch([
      env.DB.prepare("UPDATE messages SET closed_at = ? WHERE id = ?").bind(ago(200 * DAY), sent.id),
      env.DB.prepare("INSERT INTO message_budget (key, day, n) VALUES ('b:old', ?, 1)").bind(ago(3 * DAY).slice(0, 10)),
    ]);
    await runSweep(env);
    expect(await env.DB.prepare("SELECT 1 FROM messages WHERE id = ?").bind(sent.id).first()).toBeNull();
    expect((await call("GET", "/published?topic=thanks")).body.notes).toHaveLength(1);
    expect(await env.DB.prepare("SELECT 1 FROM message_budget WHERE key = 'b:old'").first()).toBeNull();
  });
});
