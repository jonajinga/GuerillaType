/* The board (release 47; plans/board.md, release 47, and plans/boards.md,
   "Release 47"). Each rule of src/board/routes.ts has a test here: only
   the owner publishes, edits and takes down; a post never carries who
   sent the message behind it; a message about security or privacy, by
   the sender's box or the owner's mark, is never published; the board,
   the status and the labels come from fixed lists, Not planned needs a
   reason and Live its What's new entry; the sender's own words only when
   allowed, and they go with the message; the sender's thread shows the
   post; nothing is public until published. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { runSweep } from "../src/sweep.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";
import { LABEL_IDS } from "../../../src/assets/js/board/fields.js";
import changeLabels from "../../../src/_data/changeLabels.js";

const DAY = 86_400_000;
let ipSeq = 0;
const ip = () => `198.51.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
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
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

let browserSeq = 0;
const send = (topic: string, fields: Record<string, unknown>, h?: Record<string, string>) =>
  call("POST", "/messages", { h, body: { topic, fields, browser: `board-browser-${String(++browserSeq).padStart(4, "0")}-abc`, challenge: "pass" } });

const IDEA = { idea: "A word list for Welsh. Its double letters would make a good drill.", why_it_helps: "I write Welsh at work." };
const POST = { board: "ideas", title: "Word lists for Welsh", summary: "A word list for Welsh, with drills for its double letters.", status: "review", labels: ["languages"] };

let h: Record<string, string> = {};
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
  h = o.h;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const u = String(input instanceof Request ? input.url : input);
    if (u === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Response.json({ success: JSON.parse(String(init!.body)).response === "pass" });
    if (u === "https://api.resend.com/emails") return Response.json({ id: "mail_1" });
    throw new Error("unexpected outbound fetch: " + u);
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("the lists", () => {
  it("the board's labels are What's new's, id for id", () => {
    expect([...LABEL_IDS]).toEqual(changeLabels.labels.map((l: { id: string }) => l.id));
  });
});

describe("only the owner", () => {
  it("publishes, edits, adds an update and takes a post down; everyone else gets 404", async () => {
    const someone = await signIn();
    for (const hh of [undefined, someone.h]) {
      expect((await call("POST", "/desk/board", { h: hh, body: POST })).status).toBe(404);
      expect((await call("GET", "/desk/board", { h: hh })).status).toBe(404);
    }
    expect((await call("GET", "/board")).body.posts).toEqual([]);

    const made = await call("POST", "/desk/board", { h, body: POST });
    expect(made.status).toBe(200);
    const n = made.body.post.n;
    expect(n).toBeGreaterThan(0);
    for (const hh of [undefined, someone.h]) {
      expect((await call("PUT", `/desk/board/${n}`, { h: hh, body: { ...POST, status: "planned" } })).status).toBe(404);
      expect((await call("POST", `/desk/board/${n}/updates`, { h: hh, body: { text: "Hello." } })).status).toBe(404);
      expect((await call("DELETE", `/desk/board/${n}`, { h: hh })).status).toBe(404);
      expect((await call("GET", `/desk/board/${n}`, { h: hh })).status).toBe(404);
    }
    expect((await call("GET", `/board/${n}`)).body.post).toMatchObject({ n, title: POST.title, status: "review" });

    const edited = await call("PUT", `/desk/board/${n}`, { h, body: { ...POST, status: "planned", response: "Yes. A word list comes first." } });
    expect(edited.status).toBe(200);
    expect(edited.body.post).toMatchObject({ status: "planned", response: "Yes. A word list comes first.", responseAt: expect.any(String) });
    expect((await call("POST", `/desk/board/${n}/updates`, { h, body: { text: "The word list is drawn up." } })).status).toBe(200);

    const pub = (await call("GET", `/board/${n}`)).body.post;
    expect(pub.updates.map((u: any) => [u.status, u.body])).toEqual([[null, "The word list is drawn up."], ["planned", null], ["review", null]]);

    expect((await call("DELETE", `/desk/board/${n}`, { h })).status).toBe(200);
    const gone = await call("GET", `/board/${n}`);
    expect(gone.status).toBe(404);
    expect(gone.body.error).toBe("no_post");
    expect((await call("GET", "/board")).body.posts).toEqual([]);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM board_updates").first<{ n: number }>())!.n).toBe(0);
  });

  it("a post's number is never used again", async () => {
    const a = (await call("POST", "/desk/board", { h, body: POST })).body.post.n;
    await call("DELETE", `/desk/board/${a}`, { h });
    const b = (await call("POST", "/desk/board", { h, body: POST })).body.post.n;
    expect(b).toBeGreaterThan(a);
    expect((await call("GET", `/board/${a}`)).status).toBe(404);
  });
});

describe("a post never carries the sender", () => {
  it("from a signed-in sender's message: no account, handle, reference or message in anything public", async () => {
    const sender = await signIn();
    const handle = (await env.DB.prepare("SELECT handle FROM users WHERE id = ?").bind(sender.u.id).first<{ handle: string }>())!.handle;
    const sent = (await send("idea", { ...IDEA, permission_board: "yes" }, sender.h)).body;
    const made = await call("POST", "/desk/board", { h, body: { ...POST, message: sent.id, fromSender: true, summary: IDEA.idea } });
    expect(made.status).toBe(200);
    expect(made.body.post.message).toEqual({ id: sent.id, ref: sent.ref });

    const all = await call("GET", "/board");
    const one = await call("GET", `/board/${made.body.post.n}`);
    for (const r of [all.body, one.body]) {
      const text = JSON.stringify(r);
      expect(text).not.toContain(sender.u.id);
      expect(text).not.toContain(handle);
      expect(text).not.toContain(sent.ref);
      expect(text).not.toContain(sent.id);
      expect(text).not.toContain("I write Welsh at work");
    }
    expect(Object.keys(one.body.post).sort()).toEqual(["asks", "at", "board", "changelog", "estimate", "followers", "labels", "n", "response", "responseAt", "status", "summary", "title", "updated", "updates", "votes"]);
    expect(Object.keys(all.body.posts[0]).sort()).toEqual(Object.keys(one.body.post).sort());
  });

  it("the sender's words only when they ticked the box, and one post for each message", async () => {
    const no = (await send("idea", IDEA)).body;
    expect((await call("GET", `/desk/messages/${no.id}`, { h })).body.message).toMatchObject({ boardWords: false, security: false, post: null });
    const r = await call("POST", "/desk/board", { h, body: { ...POST, message: no.id, fromSender: true } });
    expect(r.status).toBe(409);
    expect(r.body.error).toBe("not_allowed");
    // In the owner's own words it may be published.
    expect((await call("POST", "/desk/board", { h, body: { ...POST, message: no.id } })).status).toBe(200);
    expect((await call("POST", "/desk/board", { h, body: { ...POST, message: no.id } })).body.error).toBe("already");
    // A post of the owner's own, with no message, is in his words.
    expect((await call("POST", "/desk/board", { h, body: { ...POST, fromSender: true } })).status).toBe(400);
  });
});

describe("security and privacy", () => {
  it("a problem the sender marked is never published", async () => {
    const sent = (await send("problem", { what_happened: "Another account's stats showed on mine.", security: "yes", permission_board: "yes" })).body;
    const d = (await call("GET", `/desk/messages/${sent.id}`, { h })).body.message;
    expect(d).toMatchObject({ security: true, boardWords: false });
    for (const body of [{ ...POST, board: "problems", message: sent.id }, { ...POST, board: "problems", message: sent.id, fromSender: true }]) {
      const r = await call("POST", "/desk/board", { h, body });
      expect(r.status).toBe(409);
      expect(r.body.error).toBe("security");
    }
    expect((await call("GET", "/board")).body.posts).toEqual([]);
  });

  it("the owner's mark takes down what was published, and nothing can be published after it", async () => {
    const sent = (await send("problem", { what_happened: "The cursor jumps a line early.", permission_board: "yes" })).body;
    const n = (await call("POST", "/desk/board", { h, body: { ...POST, board: "problems", message: sent.id, fromSender: true } })).body.post.n;
    expect((await call("GET", `/board/${n}`)).status).toBe(200);
    const someone = await signIn();
    expect((await call("POST", `/desk/messages/${sent.id}/security`, { h: someone.h, body: {} })).status).toBe(404);
    const marked = await call("POST", `/desk/messages/${sent.id}/security`, { h, body: {} });
    expect(marked.body.message).toMatchObject({ security: true, post: null });
    expect((await call("GET", `/board/${n}`)).status).toBe(404);
    expect((await call("POST", "/desk/board", { h, body: { ...POST, message: sent.id } })).body.error).toBe("security");
  });

  it("a review marked on the desk cannot be published on the reviews page either", async () => {
    const sent = (await send("review", { what_you_love: "The book pages.", permission_publish: "yes" })).body;
    await call("POST", `/desk/messages/${sent.id}/security`, { h, body: {} });
    expect((await call("POST", `/desk/messages/${sent.id}/publish`, { h, body: {} })).status).toBe(409);
  });
});

describe("fixed lists", () => {
  it("refuses a board, a status or a label not on its list, and too many labels", async () => {
    for (const bad of [
      { ...POST, board: "bugs" }, { ...POST, status: "done" }, { ...POST, status: "" }, { ...POST, labels: ["languages", "roadmap"] },
      { ...POST, labels: ["lessons", "library", "stats", "games", "settings"] }, { ...POST, labels: "languages" },
      { ...POST, title: "" }, { ...POST, title: "x".repeat(121) }, { ...POST, summary: "   " },
    ]) {
      const r = await call("POST", "/desk/board", { h, body: bad });
      expect(r.status, JSON.stringify(bad)).toBe(400);
    }
    expect((await call("GET", "/board")).body.posts).toEqual([]);
  });

  it("Not planned needs a reason, and Live its What's new entry, shown only while Live", async () => {
    expect((await call("POST", "/desk/board", { h, body: { ...POST, status: "not_planned" } })).status).toBe(400);
    expect((await call("POST", "/desk/board", { h, body: { ...POST, status: "not_planned", response: "Runs that long tire the hands more than they train them." } })).status).toBe(200);
    expect((await call("POST", "/desk/board", { h, body: { ...POST, status: "live" } })).status).toBe(400);
    expect((await call("POST", "/desk/board", { h, body: { ...POST, status: "live", changelog: "../etc" } })).status).toBe(400);
    const live = (await call("POST", "/desk/board", { h, body: { ...POST, status: "live", changelog: "release-47" } })).body.post;
    expect((await call("GET", `/board/${live.n}`)).body.post.changelog).toBe("release-47");
    const back = await call("PUT", `/desk/board/${live.n}`, { h, body: { ...POST, status: "building", changelog: "release-47" } });
    expect(back.body.post.changelog).toBeNull();
    expect((await call("GET", `/board/${live.n}`)).body.post.changelog).toBeNull();
  });

  it("labels are kept once each, in What's new's order", async () => {
    const p = (await call("POST", "/desk/board", { h, body: { ...POST, labels: ["settings", "lessons", "settings"] } })).body.post;
    expect(p.labels).toEqual(["lessons", "settings"]);
  });
});

describe("the sender's thread", () => {
  it("shows Published as, the status and every later change", async () => {
    const sent = (await send("idea", IDEA)).body;
    const n = (await call("POST", "/desk/board", { h, body: { ...POST, message: sent.id } })).body.post.n;
    await call("PUT", `/desk/board/${n}`, { h, body: { ...POST, status: "planned" } });
    await call("POST", `/desk/board/${n}/updates`, { h, body: { text: "The word list is drawn up." } });
    const t = (await call("POST", `/messages/${sent.id}/open`, { body: { key: sent.key } })).body.message;
    expect(t.post).toMatchObject({ n, title: POST.title, status: "planned" });
    expect(t.post.updates.map((u: any) => u.status || u.body)).toEqual(["The word list is drawn up.", "planned", "review"]);
    // Someone else's message shows no post.
    const other = (await send("idea", { idea: "Another idea." })).body;
    expect((await call("POST", `/messages/${other.id}/open`, { body: { key: other.key } })).body.message.post).toBeNull();
  });
});

describe("deleting and keeping", () => {
  it("the sender deleting the message takes down a post in their words, and leaves one in the owner's", async () => {
    const a = (await send("idea", { ...IDEA, permission_board: "yes" })).body;
    const b = (await send("idea", { idea: "Cornish too." })).body;
    const na = (await call("POST", "/desk/board", { h, body: { ...POST, message: a.id, fromSender: true } })).body.post.n;
    const nb = (await call("POST", "/desk/board", { h, body: { ...POST, title: "Cornish", message: b.id } })).body.post.n;
    await call("DELETE", `/messages/${a.id}`, { body: { key: a.key } });
    await call("DELETE", `/messages/${b.id}`, { body: { key: b.key } });
    expect((await call("GET", `/board/${na}`)).status).toBe(404);
    expect((await call("GET", `/board/${nb}`)).status).toBe(200);
    expect((await call("GET", `/desk/board/${nb}`, { h })).body.post.message).toBeNull();
  });

  it("Delete account takes down a post in the sender's words", async () => {
    const sender = await signIn();
    const sent = (await send("idea", { ...IDEA, permission_board: "yes" }, sender.h)).body;
    const n = (await call("POST", "/desk/board", { h, body: { ...POST, message: sent.id, fromSender: true } })).body.post.n;
    expect((await call("DELETE", "/auth/account", { h: sender.h })).status).toBe(200);
    expect((await call("GET", `/board/${n}`)).status).toBe(404);
  });

  it("a thread the sweep deletes leaves its post in place", async () => {
    const sent = (await send("idea", IDEA)).body;
    const n = (await call("POST", "/desk/board", { h, body: { ...POST, message: sent.id } })).body.post.n;
    await env.DB.prepare("UPDATE messages SET visited_at = ? WHERE id = ?").bind(new Date(Date.now() - 200 * DAY).toISOString(), sent.id).run();
    await runSweep(env as any);
    expect(await env.DB.prepare("SELECT 1 FROM messages WHERE id = ?").bind(sent.id).first()).toBeNull();
    expect((await call("GET", `/board/${n}`)).status).toBe(200);
  });
});

describe("reading", () => {
  /* D1 takes at most 100 values in one query, and the board holds more
     posts than that (release 613). */
  it("lists every post of a board of 400, each with its updates and counts", async () => {
    const day = (i: number) => new Date(Date.UTC(2026, 0, 1) + i * 60_000).toISOString();
    const posts = Array.from({ length: 400 }, (_, i) => env.DB.prepare(
      `INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at) VALUES ('ideas', ?, 'A summary.', 'live', '["library"]', 'release-47', 0, ?, ?)`,
    ).bind(`Post ${i}`, day(i), day(i)));
    for (let i = 0; i < posts.length; i += 100) await env.DB.batch(posts.slice(i, i + 100));
    await env.DB.prepare(`INSERT INTO board_updates (id, post_id, status, body, at) SELECT 'u' || id, id, 'live', NULL, created_at FROM board_posts`).run();
    const oldest = (await env.DB.prepare(`SELECT id FROM board_posts WHERE title = 'Post 0'`).first<{ id: number }>())!.id;
    const u = await signIn();
    await env.DB.prepare(`INSERT INTO board_votes (post_id, user_id, at) VALUES (?, ?, ?)`).bind(oldest, u.u.id, day(0)).run();

    const r = await call("GET", "/board");
    expect(r.status).toBe(200);
    expect(r.body.posts.length).toBe(400);
    expect(r.body.posts[0].title).toBe("Post 399");
    expect(r.body.posts.every((p: any) => p.updates.length === 1 && p.updates[0].status === "live")).toBe(true);
    expect(r.body.posts[399]).toMatchObject({ n: oldest, title: "Post 0", votes: 1 });
    expect((await call("GET", "/desk/board", { h })).body.posts.length).toBe(400);
  });

  it("lists newest first, and a number that is not one is a 404", async () => {
    const a = (await call("POST", "/desk/board", { h, body: { ...POST, title: "First" } })).body.post.n;
    await new Promise((r) => setTimeout(r, 5));
    const b = (await call("POST", "/desk/board", { h, body: { ...POST, title: "Second", board: "type" } })).body.post.n;
    expect((await call("GET", "/board")).body.posts.map((p: any) => p.n)).toEqual([b, a]);
    for (const bad of ["0", "abc", "1.5", "-1", "9999999999"]) expect((await call("GET", `/board/${bad}`)).status).toBe(404);
  });
});
