/* The owner's priorities (release 50; plans/board.md, release 50, and
   plans/boards.md, "Release 50"). Each rule of deskPlan in
   src/board/routes.ts has a test here: only the owner sets a size, notes
   or an estimate; the size and the notes never reach a public answer;
   an estimate shows only when set, only while its month is to come, and
   never on a post that is Live or Not planned; the desk's list carries
   the counts, the size and a passed estimate's mark, never the notes. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";
import { monthKey } from "../../../src/assets/js/board/fields.js";

let ipSeq = 0;
const ip = () => `203.1.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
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
  return { status: res.status, body: (await res.json().catch(() => null)) as any, raw: "" };
}

const POST = { board: "ideas", title: "Word lists for Welsh", summary: "A word list for Welsh.", status: "planned", labels: ["languages"] };
const NOTE = "Start from the most common words. PRIVATE-NOTE-MARK";
const thisMonth = () => monthKey(new Date(), true);
const lastYear = () => `${new Date().getUTCFullYear() - 1}-06`;

let h: Record<string, string> = {};
beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM board_private"),
    env.DB.prepare("DELETE FROM board_merges"),
    env.DB.prepare("DELETE FROM board_asks"),
    env.DB.prepare("DELETE FROM board_votes"),
    env.DB.prepare("DELETE FROM board_follows"),
    env.DB.prepare("DELETE FROM board_updates"),
    env.DB.prepare("DELETE FROM board_posts"),
  ]);
  await clearAll();
  const o = await signIn();
  owner = o.u.id;
  h = o.h;
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
    throw new Error("unexpected outbound fetch: " + String(input instanceof Request ? input.url : input));
  });
});
afterEach(() => vi.unstubAllGlobals());

const make = async (extra: Record<string, unknown> = {}) => (await call("POST", "/desk/board", { h, body: { ...POST, ...extra } })).body.post.n as number;
const plan = (n: number, body: unknown, hh = h) => call("PUT", `/desk/board/${n}/plan`, { h: hh, body });

describe("the owner's priorities", () => {
  it("only the owner sets them", async () => {
    const n = await make();
    const other = await signIn();
    expect((await plan(n, { size: "small" }, other.h)).status).toBe(404);
    expect((await call("PUT", `/desk/board/${n}/plan`, { body: { size: "small" } })).status).toBe(404);
  });

  it("checks the size and the estimate against their lists", async () => {
    const n = await make();
    expect((await plan(n, { size: "huge" })).status).toBe(400);
    expect((await plan(n, { estimate: "next spring" })).status).toBe(400);
    expect((await plan(n, { estimate: "2026-13" })).status).toBe(400);
    expect((await plan(n, { notes: "x".repeat(4001) })).status).toBe(400);
  });

  it("keeps the size and notes for the desk, and never in anything public", async () => {
    const n = await make();
    const r = await plan(n, { size: "medium", notes: NOTE, estimate: thisMonth() });
    expect(r.status).toBe(200);
    expect(r.body.post.plan).toEqual({ size: "medium", notes: NOTE, estimate: thisMonth(), estimatePassed: false });
    const desk = (await call("GET", "/desk/board", { h })).body.posts[0];
    expect(desk.size).toBe("medium");
    expect(JSON.stringify(desk)).not.toContain("PRIVATE-NOTE-MARK");
    for (const path of ["/board", `/board/${n}`]) {
      const text = JSON.stringify((await call("GET", path)).body);
      expect(text).not.toContain("PRIVATE-NOTE-MARK");
      expect(text).not.toContain("medium");
    }
    const other = await signIn();
    const mine = JSON.stringify((await call("GET", `/board/${n}/me`, { h: other.h })).body);
    expect(mine).not.toContain("PRIVATE-NOTE-MARK");
  });

  it("shows an estimate only when set and to come", async () => {
    const n = await make();
    expect((await call("GET", `/board/${n}`)).body.post.estimate).toBe(null);
    await plan(n, { estimate: thisMonth() });
    expect((await call("GET", `/board/${n}`)).body.post.estimate).toBe(thisMonth());
    expect((await call("GET", "/board")).body.posts[0].estimate).toBe(thisMonth());
    await plan(n, { estimate: null });
    expect((await call("GET", `/board/${n}`)).body.post.estimate).toBe(null);
  });

  it("stops showing a passed estimate, and marks the post on the desk", async () => {
    const n = await make();
    await env.DB.prepare("UPDATE board_posts SET estimate = ? WHERE id = ?").bind(lastYear(), n).run();
    expect((await call("GET", `/board/${n}`)).body.post.estimate).toBe(null);
    const desk = (await call("GET", "/desk/board", { h })).body.posts[0];
    expect(desk.estimate).toBe(lastYear());
    expect(desk.estimatePassed).toBe(true);
    expect((await call("GET", `/desk/board/${n}`, { h })).body.post.plan.estimatePassed).toBe(true);
  });

  it("never shows an estimate on a post that is Live or Not planned", async () => {
    const n = await make();
    await plan(n, { estimate: thisMonth() });
    await call("PUT", `/desk/board/${n}`, { h, body: { ...POST, status: "not_planned", response: "Not for now." } });
    expect((await call("GET", `/board/${n}`)).body.post.estimate).toBe(null);
    expect((await call("GET", "/desk/board", { h })).body.posts[0].estimatePassed).toBe(false);
  });

  it("gives the desk the exact counts to sort by", async () => {
    const n = await make();
    const desk = (await call("GET", "/desk/board", { h })).body.posts[0];
    expect(desk.n).toBe(n);
    expect(desk.votes).toBe(0);
    expect(desk.asks).toBe(0);
    expect(desk.size).toBe(null);
  });

  it("clearing both size and notes leaves no private row, and taking the post down removes it", async () => {
    const n = await make();
    await plan(n, { size: "large", notes: NOTE });
    expect((await env.DB.prepare("SELECT COUNT(*) AS c FROM board_private").first<{ c: number }>())!.c).toBe(1);
    await plan(n, { size: null, notes: "" });
    expect((await env.DB.prepare("SELECT COUNT(*) AS c FROM board_private").first<{ c: number }>())!.c).toBe(0);
    await plan(n, { size: "large" });
    await call("DELETE", `/desk/board/${n}`, { h, body: {} });
    expect((await env.DB.prepare("SELECT COUNT(*) AS c FROM board_private").first<{ c: number }>())!.c).toBe(0);
  });
});
