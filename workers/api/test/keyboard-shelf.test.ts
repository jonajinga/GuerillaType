/* The shelf of keyboards made by people here (migration 0124;
   src/social/keyboard-shelf.ts), and a reported board (profile/routes.ts).
   - The desk alone fills it: 404 to anyone else.
   - A keyboard is on it only while its owner's page, Show my keyboard and the
     shelf's switch are all on, and it goes with the account.
   - Nobody is shown a person either has blocked.
   - A board set out key by key is held back after two people's reports, not
     one's, until the desk clears the page. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { ORIGIN, API, clearAll, signIn } from "./social-helpers.js";
import { writePlaces } from "../../../src/assets/js/viz/free-board.js";
import { placesOf } from "../../../src/assets/js/viz/board-forms.js";

type Who = Awaited<ReturnType<typeof signIn>>;
let owner: Who;
const LINE = writePlaces(placesOf("60"));
async function call(method: string, path: string, h: Record<string, string> = {}, body?: unknown) {
  const headers: Record<string, string> = { Origin: ORIGIN, ...h };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }), { ...env, OWNER_ACCOUNT: owner.u.id } as any, ctx);
  await waitOnExecutionContext(ctx);
  return res;
}
const json = async (r: Response) => (await r.json()) as any;
const publish = (w: Who, show: object = {}, build: object = {}) => call("PUT", "/me/public", w.h, { profileId: "p_shelf01", summary: { streakDays: 1, bests: {}, activity: {}, show: { keyboard: true, shelf: true, ...show }, build: { name: "Everyday", settings: {}, parts: [], free: LINE, ...build } } });
const put = (w: Who, by: Who = owner) => call("POST", "/desk/keyboard-shelf", by.h, { handle: w.u.handle });
const shelf = async (h: Record<string, string> = {}) => (await json(await call("GET", "/keyboards/shelf", h))).keyboards as any[];
const names = async (h: Record<string, string> = {}) => (await shelf(h)).map((k) => k.handle);

beforeEach(async () => { await clearAll(); owner = await signIn(); });

describe("the shelf", () => {
  it("is filled by the desk alone", async () => {
    const a = await signIn();
    for (const [m, p, b] of [["GET", "/desk/keyboard-shelf", undefined], ["POST", "/desk/keyboard-shelf", { handle: a.u.handle }], ["POST", "/desk/keyboard-shelf/remove", { handle: a.u.handle }]] as const) {
      expect((await call(m, p, a.h, b)).status).toBe(404);
      expect((await call(m, p, {}, b)).status).toBe(404);
    }
    expect((await call("POST", "/desk/keyboard-shelf", owner.h, { handle: "nobody-here-1" })).status).toBe(404);
    expect(await shelf()).toEqual([]);
  });

  it("shows a keyboard as its owner's page shows it, and nothing else of theirs", async () => {
    const a = await signIn(); await publish(a);
    expect((await json(await put(a))).shelf).toMatchObject([{ handle: a.u.handle, shown: true }]);
    const [k] = await shelf();
    expect(Object.keys(k).sort()).toEqual(["build", "handle", "layout", "pic"]);
    expect(k.build).toEqual({ name: "Everyday", settings: {}, parts: [], free: LINE });
    await publish(a, {}, { name: "Sprint", free: undefined });
    expect((await shelf())[0].build.name).toBe("Sprint");
  });

  it("leaves it out with any of the three switches off, and says so to the desk", async () => {
    const a = await signIn(); await publish(a); await put(a);
    for (const off of [{ shelf: false }, { keyboard: false }]) {
      await publish(a, off); expect(await names()).toEqual([]);
      expect((await json(await call("GET", "/desk/keyboard-shelf", owner.h))).shelf).toMatchObject([{ handle: a.u.handle, shown: false }]);
    }
    await publish(a); expect(await names()).toEqual([a.u.handle]);
    await call("DELETE", "/me/public", a.h); expect(await names()).toEqual([]);
  });

  it("is newest first, and a keyboard taken off is off", async () => {
    const [a, b] = [await signIn(), await signIn()]; await publish(a); await publish(b);
    await put(a); await new Promise((r) => setTimeout(r, 5)); await put(b);
    expect(await names()).toEqual([b.u.handle, a.u.handle]);
    await call("POST", "/desk/keyboard-shelf/remove", owner.h, { handle: b.u.handle });
    expect(await names()).toEqual([a.u.handle]);
  });

  it("keeps blocks, either way, and goes with the account", async () => {
    const [a, b] = [await signIn(), await signIn()]; await publish(a); await put(a);
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(a.u.id, b.u.id, new Date().toISOString()).run();
    expect(await names(b.h)).toEqual([]); expect(await names()).toEqual([a.u.handle]);
    await env.DB.prepare("DELETE FROM blocks").run();
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(b.u.id, a.u.id, new Date().toISOString()).run();
    expect(await names(b.h)).toEqual([]);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(a.u.id).run();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM keyboard_shelf").first<{ n: number }>())!.n).toBe(0);
  });
});

describe("a reported board", () => {
  it("is held back after two people's reports, until the desk clears the page", async () => {
    const [a, b, c] = [await signIn(), await signIn(), await signIn()]; await publish(a); await put(a);
    const report = (w: Who) => call("POST", "/lb/report", w.h, { kind: "page", handle: a.u.handle, reason: "other" });
    const page = async () => (await json(await call("GET", `/u/${a.u.handle}`))).summary.build;
    expect((await report(b)).status).toBe(200); await report(b);
    expect((await page()).free).toBe(LINE);
    await report(c);
    expect((await page())).toEqual({ name: "Everyday", settings: {}, parts: [] });
    expect(await names()).toEqual([]);
    await call("POST", "/desk/reports", owner.h, { kind: "page", handle: a.u.handle, action: "clear" });
    expect((await page()).free).toBe(LINE); expect(await names()).toEqual([a.u.handle]);
  });
});
