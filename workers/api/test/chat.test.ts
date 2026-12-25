/* Talk with the founder (plans/live-help.md, L2; src/chat/). Each rule
   has a test here: presence and its three minutes; the founder's handle;
   every desk route answers 404 to anyone but OWNER_ACCOUNT; a
   conversation both ways over sockets, with the founder's words from the
   desk; a signed-out visitor's browser number travels only as the
   socket's first message, never in the address; end, block (signed in
   and signed out) and unblock; the caps and the check on a message; the
   visitor's delete; the 30 days; the founder's alert, which never holds
   the words; and the hand-over to the inbox, whose reply reaches a
   signed-in sender's notices. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { seededPicture } from "../../../src/assets/js/util/default-picture.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { runSweep } from "../src/sweep.js";
import { alertChat } from "../src/chat/alert.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

const DAY = 86_400_000;
let ipSeq = 0;
const ip = () => `192.0.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
let owner = "";
let ownerH: Record<string, string> = {};
let outbox: { to: string; subject: string; text: string }[] = [];

async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown; envOver?: Record<string, unknown> } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }),
    { ...env, OWNER_ACCOUNT: owner, TURNSTILE_SECRET: "test-turnstile-secret", ...(opts.envOver || {}) } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

/* A socket, as a browser opens one: an Origin, and no custom header. */
async function socket(path: string, h: Record<string, string> = {}) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { headers: { Upgrade: "websocket", Origin: ORIGIN, "CF-Connecting-IP": ip(), ...h } }),
    { ...env, OWNER_ACCOUNT: owner } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  if (res.status !== 101) return { status: res.status, ws: null as any, next: null as any, body: await res.json().catch(() => null) as any };
  const ws = res.webSocket!;
  ws.accept();
  const queue: any[] = [];
  const waiters: ((v: any) => void)[] = [];
  ws.addEventListener("message", (e) => {
    const v = JSON.parse(String(e.data));
    const w = waiters.shift();
    if (w) w(v); else queue.push(v);
  });
  /* The next message, or one of type `t`. */
  const next = async (t?: string): Promise<any> => {
    for (;;) {
      const v = queue.length ? queue.shift() : await new Promise((r) => waiters.push(r));
      if (!t || v.t === t) return v;
    }
  };
  return { status: 101, ws, next, body: null };
}

const send = (ws: WebSocket, v: unknown) => ws.send(JSON.stringify(v));
let browserSeq = 0;
const newBrowser = () => `chat-browser-${String(++browserSeq).padStart(4, "0")}-abcdef`;

async function founderHere() {
  expect((await call("PUT", "/desk/chat/handle", { h: ownerH, body: { handle: "Trail Boss" } })).status).toBe(200);
  expect((await call("POST", "/desk/chat/seen", { h: ownerH, body: { online: true } })).body).toEqual({ online: true });
}

const startChat = (body: Record<string, unknown>, h: Record<string, string> = {}, envOver?: Record<string, unknown>) =>
  call("POST", "/help/chat/start", { h, envOver, body: { body: "How do I change my cursor?", page: "/settings/", ...body } });

beforeEach(async () => {
  outbox = [];
  await env.DB.batch([
    env.DB.prepare("DELETE FROM chat_messages"),
    env.DB.prepare("DELETE FROM chat_conversations"),
    env.DB.prepare("DELETE FROM chat_blocks"),
    env.DB.prepare("DELETE FROM founder_state"),
    env.DB.prepare("DELETE FROM founder_profile"),
    env.DB.prepare("DELETE FROM help_counts"),
    env.DB.prepare("DELETE FROM alert_budget"),
    env.DB.prepare("DELETE FROM message_posts"),
    env.DB.prepare("DELETE FROM messages"),
    env.DB.prepare("DELETE FROM message_budget"),
  ]);
  await clearAll();
  const o = await signIn();
  owner = o.u.id;
  ownerH = o.h;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const u = String(input instanceof Request ? input.url : input);
    const body = JSON.parse(String(init!.body));
    if (u === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json({ success: body.response === "pass" });
    if (u === "https://api.resend.com/emails") { outbox.push({ to: body.to[0], subject: body.subject, text: body.text }); return Response.json({ id: "mail_1" }); }
    throw new Error("unexpected outbound fetch: " + u);
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("presence", () => {
  it("says nobody is here until the founder has a handle and opens the panel, and forgets after three minutes", async () => {
    expect((await call("GET", "/help/presence")).body.founder).toBeNull();
    expect((await call("POST", "/desk/chat/seen", { h: ownerH, body: { online: true } })).status).toBe(409);
    await founderHere();
    const p = await call("GET", "/help/presence");
    expect(p.body.founder).toEqual({ name: "Trail Boss", picture: seededPicture("Trail Boss") });
    /* Only the handle and the picture: nothing else about the founder. */
    expect(Object.keys(p.body).sort()).toEqual(["founder", "guide"]);
    await env.DB.prepare("UPDATE users SET pic = ? WHERE id = ?").bind("m:whole:calm:olive", owner).run();
    expect((await call("GET", "/help/presence")).body.founder.picture).toBe("m:whole:calm:olive");

    await env.DB.prepare("UPDATE founder_state SET seen = ?").bind(new Date(Date.now() - 4 * 60_000).toISOString()).run();
    expect((await call("GET", "/help/presence")).body.founder).toBeNull();
    await runSweep(env as any);
    expect((await env.DB.prepare("SELECT online FROM founder_state").first<any>()).online).toBe(0);

    await call("POST", "/desk/chat/seen", { h: ownerH, body: { online: true } });
    expect((await call("GET", "/help/presence")).body.founder).not.toBeNull();
    await call("POST", "/desk/chat/seen", { h: ownerH, body: { online: false } });
    expect((await call("GET", "/help/presence")).body.founder).toBeNull();
  });

  it("is cached briefly at the edge and needs no cookie", async () => {
    const ctx = createExecutionContext();
    const res = await worker.fetch(new Request(API + "/help/presence"), { ...env, OWNER_ACCOUNT: owner } as any, ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=20");
  });

  it("the desk's socket marks the founder here, its closing alone does not mark them gone, and its offline does; a watching visitor hears both at once", async () => {
    await call("PUT", "/desk/chat/handle", { h: ownerH, body: { handle: "Trail Boss" } });
    const watch = await socket("/help/chat");
    expect(watch.status).toBe(101);
    expect(await watch.next("presence")).toEqual({ t: "presence", founder: null });
    const desk = await socket("/desk/chat/socket", { Authorization: ownerH.Authorization! });
    expect(desk.status).toBe(101);
    expect((await watch.next("presence")).founder).toEqual({ name: "Trail Boss", picture: seededPicture("Trail Boss") });
    /* A phone pauses a tab it is not showing, and its socket closes: that
       is silence, not leaving (December 10, 2026). */
    desk.ws.close(1000, "bye");
    await new Promise((r) => setTimeout(r, 200));
    expect((await call("GET", "/help/presence")).body.founder).not.toBeNull();
    const desk2 = await socket("/desk/chat/socket", { Authorization: ownerH.Authorization! });
    expect((await watch.next("presence")).founder).not.toBeNull();
    send(desk2.ws, { t: "offline" });
    expect((await watch.next("presence")).founder).toBeNull();
    watch.ws.close(); desk2.ws.close();
  });

  it("a new handle reaches a watching visitor at once", async () => {
    await founderHere();
    const watch = await socket("/help/chat");
    expect((await watch.next("presence")).founder.name).toBe("Trail Boss");
    await call("PUT", "/desk/chat/handle", { h: ownerH, body: { handle: "Camp Cook" } });
    expect((await watch.next("presence")).founder.name).toBe("Camp Cook");
    watch.ws.close();
  });
});

describe("the founder's handle", () => {
  it("is 3 to 24 letters, digits and spaces, and never the account's codename", async () => {
    for (const bad of ["ab", "x".repeat(25), "Trail-Boss", "Trail  Boss!", ""]) {
      expect((await call("PUT", "/desk/chat/handle", { h: ownerH, body: { handle: bad } })).status).toBe(400);
    }
    const mine = await env.DB.prepare("SELECT handle FROM users WHERE id = ?").bind(owner).first<{ handle: string }>();
    const same = await call("PUT", "/desk/chat/handle", { h: ownerH, body: { handle: mine!.handle.toUpperCase() } });
    expect(same.status).toBe(400);
    expect(same.body.message).toMatch(/other than your account's codename/);
    expect((await call("PUT", "/desk/chat/handle", { h: ownerH, body: { handle: "  Trail   Boss " } })).body).toEqual({ handle: "Trail Boss" });
  });
});

describe("the desk", () => {
  it("answers 404 to anyone but the owner, signed in or not", async () => {
    const other = await signIn();
    const routes: [string, string, unknown?][] = [
      ["GET", "/desk/chat"], ["GET", "/desk/chat?c=abcdefgh1234"], ["POST", "/desk/chat/say", { c: "abcdefgh1234", body: "hi" }],
      ["POST", "/desk/chat/end", { c: "abcdefgh1234" }], ["POST", "/desk/chat/block", { c: "abcdefgh1234" }],
      ["POST", "/desk/chat/unblock", { id: "abcdefgh1234" }], ["POST", "/desk/chat/seen", { online: true }],
      ["PUT", "/desk/chat/handle", { handle: "Trail Boss" }],
    ];
    for (const [m, p, b] of routes) {
      expect((await call(m, p, { h: other.h, body: b })).status, `${m} ${p} signed in`).toBe(404);
      expect((await call(m, p, { body: b })).status, `${m} ${p} signed out`).toBe(404);
    }
    expect((await socket("/desk/chat/socket", { Authorization: other.h.Authorization! })).status).toBe(404);
    expect((await socket("/desk/chat/socket")).status).toBe(404);
  });
});

describe("a conversation", () => {
  it("cannot start while the founder is away", async () => {
    const r = await startChat({ browser: newBrowser() });
    expect(r.status).toBe(409);
    expect(r.body.error).toBe("founder_away");
  });

  it("goes both ways, signed out, with the browser's number only in the socket's first message", async () => {
    await founderHere();
    const browser = newBrowser();
    const started = await startChat({ browser, guide: [{ q: "How do I change my cursor?", a: "Settings, Look, Cursor." }] });
    expect(started.status).toBe(200);
    const id = started.body.id as string;
    const row = await env.DB.prepare("SELECT * FROM chat_conversations WHERE id = ?").bind(id).first<any>();
    expect(row.user_id).toBeNull();
    expect(row.key_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(row)).not.toMatch(/chat-browser|192\.0\./);
    expect(row.page).toBe("/settings/");

    const desk = await socket("/desk/chat/socket", { Authorization: ownerH.Authorization! });
    const v = await socket(`/help/chat?c=${id}`);
    expect(v.status).toBe(101);
    /* A wrong number is refused, and the socket closed. */
    const wrong = await socket(`/help/chat?c=${id}`);
    send(wrong.ws, { t: "key", browser: newBrowser() });
    expect((await wrong.next()).code).toBe("not_found");
    send(v.ws, { t: "key", browser });
    const hello = await v.next("hello");
    expect(hello.founder.name).toBe("Trail Boss");
    expect(hello.messages.map((m: any) => m.body)).toEqual([
      "Asked the guide: How do I change my cursor?\nThe guide answered: Settings, Look, Cursor.",
      "How do I change my cursor?",
    ]);

    send(v.ws, { t: "say", body: "Thank you, and can it blink?" });
    expect((await v.next("msg")).m).toMatchObject({ by: "visitor", body: "Thank you, and can it blink?" });
    expect((await desk.next("msg"))).toMatchObject({ c: id, m: { by: "visitor", body: "Thank you, and can it blink?" } });

    const said = await call("POST", "/desk/chat/say", { h: ownerH, body: { c: id, body: "Yes: Settings, Look, Cursor blink." } });
    expect(said.status).toBe(200);
    expect((await v.next("msg")).m).toMatchObject({ by: "founder", body: "Yes: Settings, Look, Cursor blink." });

    const list = await call("GET", "/desk/chat", { h: ownerH });
    expect(list.body.handle).toBe("Trail Boss");
    expect(list.body.online).toBe(true);
    expect(list.body.conversations[0]).toMatchObject({ id, first: "How do I change my cursor?", page: "/settings/", signedIn: false, count: 4, ended: null });
    const one = await call("GET", `/desk/chat?c=${id}`, { h: ownerH });
    expect(one.body.messages.map((m: any) => m.by)).toEqual(["visitor", "visitor", "visitor", "founder"]);
    v.ws.close(); desk.ws.close(); wrong.ws.close();
  });

  it("signed in, the account is the way in, and no number is needed", async () => {
    await founderHere();
    const me = await signIn();
    const started = await startChat({}, me.h);
    expect(started.status).toBe(200);
    const id = started.body.id;
    const row = await env.DB.prepare("SELECT user_id, key_hash FROM chat_conversations WHERE id = ?").bind(id).first<any>();
    expect(row).toEqual({ user_id: me.u.id, key_hash: null });
    const v = await socket(`/help/chat?c=${id}`, { Authorization: me.h.Authorization! });
    expect((await v.next("hello")).messages).toHaveLength(1);
    /* Someone else's account is not let in. */
    const other = await signIn();
    expect((await socket(`/help/chat?c=${id}`, { Authorization: other.h.Authorization! })).status).toBe(404);
    v.ws.close();
  });

  it("refuses a socket from another site", async () => {
    await founderHere();
    expect((await socket("/help/chat", { Origin: "https://elsewhere.example" })).status).toBe(403);
  });

  it("the founder leaving reaches an open conversation at once, and a message then is kept for the founder", async () => {
    await founderHere();
    const browser = newBrowser();
    const id = (await startChat({ browser })).body.id;
    const v = await socket(`/help/chat?c=${id}`);
    send(v.ws, { t: "key", browser });
    await v.next("hello");
    await call("POST", "/desk/chat/seen", { h: ownerH, body: { online: false } });
    expect(await v.next("presence")).toEqual({ t: "presence", founder: null });
    /* The owner, December 10, 2026: an open conversation keeps taking
       messages while the founder is away. */
    send(v.ws, { t: "say", body: "Are you there?", cid: "c1" });
    const kept = await v.next("msg");
    expect(kept.cid).toBe("c1");
    expect(kept.m).toMatchObject({ by: "visitor", body: "Are you there?" });
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM chat_messages WHERE conversation_id = ?").bind(id).first<any>()).n).toBe(2);
    /* A new conversation still needs the founder here. */
    expect((await startChat({ browser: newBrowser() })).status).toBe(409);
    v.ws.close();
  });

  it("a reply while a signed-in visitor's box is closed reaches their Field Post, one notice a conversation", async () => {
    await founderHere();
    const me = await signIn();
    const id = (await startChat({}, me.h)).body.id;
    await call("POST", "/desk/chat/say", { h: ownerH, body: { c: id, body: "Hello there." } });
    await call("POST", "/desk/chat/say", { h: ownerH, body: { c: id, body: "Still here." } });
    const inbox = await call("GET", "/inbox", { h: me.h });
    const notes = inbox.body.notices.filter((n: any) => n.kind === "chat");
    expect(notes).toHaveLength(1);
    expect(notes[0].chat).toBe(id);
    expect(JSON.stringify(notes[0])).not.toMatch(/Hello there|Still here/);
    /* With the box open, no notice. */
    await env.DB.prepare("DELETE FROM notices WHERE kind = 'chat'").run();
    const v = await socket(`/help/chat?c=${id}`, { Authorization: me.h.Authorization! });
    await v.next("hello");
    await call("POST", "/desk/chat/say", { h: ownerH, body: { c: id, body: "Seen live." } });
    await v.next("msg");
    expect((await call("GET", "/inbox", { h: me.h })).body.notices.filter((n: any) => n.kind === "chat")).toHaveLength(0);
    v.ws.close();
  });

  it("is checked: words, length and links", async () => {
    await founderHere();
    const b = newBrowser();
    expect((await startChat({ browser: b, body: "" })).status).toBe(400);
    expect((await startChat({ browser: b, body: "x".repeat(1001) })).status).toBe(400);
    expect((await startChat({ browser: b, body: "?!?!" })).status).toBe(400);
    expect((await startChat({ browser: b, body: "see http://a.example http://b.example http://c.example" })).status).toBe(400);
    expect((await startChat({ browser: "short" })).status).toBe(400);
  });

  it("keeps to the day's cap for each visitor", async () => {
    await founderHere();
    const b = newBrowser();
    const over = { CHAT_DAILY_SIGNED_OUT: "2" };
    expect((await startChat({ browser: b }, {}, over)).status).toBe(200);
    expect((await startChat({ browser: b }, {}, over)).status).toBe(200);
    const third = await startChat({ browser: b }, {}, over);
    expect(third.status).toBe(429);
    expect(third.body.message).toBe("You can send 2 chat messages a day. Try again tomorrow, or use the contact form.");
    expect((await startChat({ browser: newBrowser() }, {}, over)).status).toBe(200);
  });
});

describe("ending and blocking", () => {
  it("the founder ends a conversation, and the visitor is told", async () => {
    await founderHere();
    const browser = newBrowser();
    const id = (await startChat({ browser })).body.id;
    const v = await socket(`/help/chat?c=${id}`);
    send(v.ws, { t: "key", browser });
    await v.next("hello");
    expect((await call("POST", "/desk/chat/end", { h: ownerH, body: { c: id } })).status).toBe(200);
    expect(await v.next("ended")).toEqual({ t: "ended", by: "founder" });
    expect((await call("POST", "/desk/chat/say", { h: ownerH, body: { c: id, body: "One more thing" } })).status).toBe(409);
  });

  it("a block, signed out, refuses that browser's next start and socket, and lifts", async () => {
    await founderHere();
    const browser = newBrowser();
    const id = (await startChat({ browser })).body.id;
    const v = await socket(`/help/chat?c=${id}`);
    send(v.ws, { t: "key", browser });
    await v.next("hello");
    expect((await call("POST", "/desk/chat/block", { h: ownerH, body: { c: id } })).status).toBe(200);
    expect(await v.next("blocked")).toEqual({ t: "blocked" });
    const again = await startChat({ browser });
    expect(again.status).toBe(403);
    expect(again.body.message).toBe("Chat is not open to you. You can still ask the guide, or use the contact form.");
    const s = await socket(`/help/chat?c=${id}`);
    send(s.ws, { t: "key", browser });
    expect(await s.next("blocked")).toEqual({ t: "blocked" });
    /* Another browser is not blocked. */
    expect((await startChat({ browser: newBrowser() })).status).toBe(200);
    const blocks = (await call("GET", "/desk/chat", { h: ownerH })).body.blocks;
    expect(blocks).toHaveLength(1);
    expect(blocks[0].signedIn).toBe(false);
    /* A block holds no message and no number. */
    const row = await env.DB.prepare("SELECT * FROM chat_blocks").first<any>();
    expect(Object.keys(row).sort()).toEqual(["at", "id", "key_hash", "user_id"]);
    expect((await call("POST", "/desk/chat/unblock", { h: ownerH, body: { id: blocks[0].id } })).status).toBe(200);
    expect((await startChat({ browser })).status).toBe(200);
  });

  it("a block, signed in, refuses the account's start and socket", async () => {
    await founderHere();
    const me = await signIn();
    const id = (await startChat({}, me.h)).body.id;
    await call("POST", "/desk/chat/block", { h: ownerH, body: { c: id } });
    expect((await startChat({}, me.h)).status).toBe(403);
    expect((await socket(`/help/chat?c=${id}`, { Authorization: me.h.Authorization! })).status).toBe(403);
  });
});

describe("keeping", () => {
  it("the visitor deletes a conversation; only their own", async () => {
    await founderHere();
    const browser = newBrowser();
    const id = (await startChat({ browser })).body.id;
    expect((await call("POST", "/help/chat/delete", { body: { id, browser: newBrowser() } })).status).toBe(404);
    expect((await call("POST", "/help/chat/delete", { body: { id, browser } })).body).toEqual({ ok: true });
    expect(await env.DB.prepare("SELECT 1 FROM chat_conversations WHERE id = ?").bind(id).first()).toBeNull();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM chat_messages WHERE conversation_id = ?").bind(id).first<any>()).n).toBe(0);
  });

  it("deletes a conversation and its messages 30 days after its last message", async () => {
    await founderHere();
    const old = (await startChat({ browser: newBrowser() })).body.id;
    const young = (await startChat({ browser: newBrowser() })).body.id;
    await env.DB.prepare("UPDATE chat_conversations SET last_at = ? WHERE id = ?").bind(new Date(Date.now() - 31 * DAY).toISOString(), old).run();
    await env.DB.prepare("UPDATE chat_conversations SET last_at = ? WHERE id = ?").bind(new Date(Date.now() - 29 * DAY).toISOString(), young).run();
    await runSweep(env as any);
    expect(await env.DB.prepare("SELECT 1 FROM chat_conversations WHERE id = ?").bind(old).first()).toBeNull();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM chat_messages WHERE conversation_id = ?").bind(old).first<any>()).n).toBe(0);
    expect(await env.DB.prepare("SELECT 1 FROM chat_conversations WHERE id = ?").bind(young).first()).not.toBeNull();
  });

  it("Delete account takes the account's conversations", async () => {
    await founderHere();
    const me = await signIn();
    const id = (await startChat({}, me.h)).body.id;
    expect((await call("DELETE", "/auth/account", { h: me.h })).status).toBe(200);
    expect(await env.DB.prepare("SELECT 1 FROM chat_conversations WHERE id = ?").bind(id).first()).toBeNull();
  });
});

describe("the founder's alert", () => {
  it("is one mail for a new conversation when no device has notifications on, and never holds the words", async () => {
    await alertChat({ ...env, OWNER_ACCOUNT: owner, OWNER_ALERT_TO: "alerts@example.com" } as any, "abcdefgh1234", true);
    expect(outbox).toHaveLength(1);
    expect(outbox[0]).toMatchObject({ to: "alerts@example.com", subject: "GuerillaType: a new conversation" });
    expect(outbox[0]!.text).toContain("/desk/#chat");
    /* A message in a conversation sends no mail. */
    await alertChat({ ...env, OWNER_ACCOUNT: owner, OWNER_ALERT_TO: "alerts@example.com" } as any, "abcdefgh1234", false);
    expect(outbox).toHaveLength(1);
  });

  it("starting a conversation sends it, and the mail holds none of the visitor's words", async () => {
    await founderHere();
    const r = await startChat({ browser: newBrowser(), body: "zebra quokka marmalade" }, {}, { OWNER_ALERT_TO: "alerts@example.com" });
    expect(r.status).toBe(200);
    expect(outbox).toHaveLength(1);
    expect(JSON.stringify(outbox)).not.toMatch(/zebra|quokka|marmalade/);
  });
});

describe("the hand-over to the inbox", () => {
  it("a question sent from the panel, signed in, brings the founder's reply to the sender's notices", async () => {
    const me = await signIn();
    const sent = await call("POST", "/messages", { h: me.h, body: { topic: "question", fields: { question: "Can the cursor blink?\n\nThe guide answered: Settings, Look." }, browser: newBrowser(), challenge: "pass" } });
    expect(sent.status).toBe(200);
    expect(sent.body.key).toBeUndefined();
    expect((await call("POST", `/desk/messages/${sent.body.id}/reply`, { h: ownerH, body: { text: "It can: Settings, Look, Cursor blink." } })).status).toBe(200);
    const inbox = await call("GET", "/inbox", { h: me.h });
    expect(inbox.body.notices.filter((n: any) => n.kind === "message")).toHaveLength(1);
  });

  it("signed out, the reply is kept for the private link the browser holds", async () => {
    const sent = await call("POST", "/messages", { body: { topic: "question", fields: { question: "Can the cursor blink?" }, browser: newBrowser(), challenge: "pass" } });
    expect(sent.status).toBe(200);
    expect(sent.body.key).toMatch(/^[A-Za-z0-9_-]{32}$/);
  });
});
