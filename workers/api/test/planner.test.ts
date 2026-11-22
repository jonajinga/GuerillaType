/* The desk's Planner (release 126): GET /desk/planner, PUT
   /desk/planner/:day, and POST and DELETE /desk/planner/:day/posted.
   - The owner gets the drafts of the days asked for, a week by default,
     each with its theme, title, body and link.
   - Anyone else, signed in or not, gets the desk's 404 on every route,
     and the answer names no draft; with no OWNER_ACCOUNT, nobody gets in.
   - An edit and a posted mark persist, and the draft's own words, sent
     back, clear the edit; a day with no draft is a 404 for the owner.
   - drafts.json itself: 365 days in a row from December 1, 2026, a
     theme each, no emoji, no em or en dash, every body ending with a
     question, and every link a path on the site, carried in the body. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import drafts from "../src/planner/drafts.json";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

type D = { day: string; theme: string; title: string; body: string; link: string; accounts?: boolean };
const DRAFTS = drafts as D[];

let owner = "";
let ownerH: Record<string, string> = {};

async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }),
    { ...env, OWNER_ACCOUNT: owner } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  const text = await res.text();
  return { status: res.status, cache: res.headers.get("Cache-Control"), text, body: JSON.parse(text || "null") as any };
}

beforeEach(async () => {
  await env.DB.prepare("DELETE FROM planner_days").run();
  await clearAll();
  const o = await signIn();
  owner = o.u.id;
  ownerH = o.h;
});

describe("drafts.json", () => {
  it("holds 365 days in a row from December 1, 2026, each with a theme", () => {
    expect(DRAFTS.length).toBe(365);
    const start = Date.parse("2026-12-01T00:00:00Z");
    DRAFTS.forEach((d, i) => {
      expect(d.day).toBe(new Date(start + i * 86_400_000).toISOString().slice(0, 10));
      expect(["challenge", "tip", "text", "know", "new", "thread", "hour", "poll"]).toContain(d.theme);
      expect(d.title.trim().length).toBeGreaterThan(0);
      expect(d.title.length).toBeLessThanOrEqual(300);
    });
  });

  it("gives each weekday its theme", () => {
    const want: Record<number, string[]> = { 1: ["challenge"], 2: ["tip"], 3: ["text"], 4: ["know"], 5: ["new"], 6: ["thread"], 0: ["hour", "poll"] };
    for (const d of DRAFTS) expect(want[new Date(`${d.day}T12:00:00Z`).getUTCDay()]).toContain(d.theme);
    // The weekly hour needs accounts, and says so.
    for (const d of DRAFTS.filter((x) => x.theme === "hour")) expect(d.accounts).toBe(true);
  });

  it("has no emoji, no em or en dash, and no exclamation mark", () => {
    for (const d of DRAFTS) {
      for (const s of [d.title, d.body]) {
        expect(s, d.day).not.toMatch(/\p{Extended_Pictographic}/u);
        expect(s, d.day).not.toMatch(/[–—]/);
        expect(s, d.day).not.toMatch(/!/);
      }
    }
  });

  it("ends every body with a question, and carries its link before it", () => {
    for (const d of DRAFTS) {
      expect(d.body.trim(), d.day).toMatch(/\?$/);
      expect(d.link, d.day).toMatch(/^\/[^\s]*$/);
      const parts = d.body.split("\n\n");
      expect(parts[parts.length - 2], d.day).toBe(`https://guerillatype.com${d.link}`);
    }
  });
});

describe("GET /desk/planner", () => {
  it("answers 404 to anyone but the owner, signed in or not", async () => {
    const other = await signIn();
    for (const [m, p, b] of [
      ["GET", "/desk/planner"],
      ["GET", "/desk/planner?from=2026-12-01&days=7"],
      ["PUT", "/desk/planner/2026-12-01", { title: "x", body: "y?" }],
      ["POST", "/desk/planner/2026-12-01/posted"],
      ["DELETE", "/desk/planner/2026-12-01/posted"],
    ] as [string, string, unknown?][]) {
      const r = await call(m, p, { h: other.h, body: b });
      expect(r.status, `${m} ${p}`).toBe(404);
      expect(r.body.error).toBe("not_found");
      expect(r.text).not.toMatch(/guerillatype\.com\/|theme|draft/);
      expect((await call(m, p, { body: b })).status).toBe(404);
    }
    // With no OWNER_ACCOUNT set, not even the owner.
    const saved = owner;
    owner = "";
    expect((await call("GET", "/desk/planner", { h: ownerH })).status).toBe(404);
    owner = saved;
    // Nothing was written by any of them.
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM planner_days").first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it("gives the owner a week of drafts by default, never cached", async () => {
    const r = await call("GET", "/desk/planner?from=2026-12-01", { h: ownerH });
    expect(r.status).toBe(200);
    expect(r.cache).toBe("no-store");
    expect(r.body.first).toBe("2026-12-01");
    expect(r.body.last).toBe("2027-11-30");
    expect(r.body.drafts.map((d: any) => d.day)).toEqual(DRAFTS.slice(0, 7).map((d) => d.day));
    const d0 = r.body.drafts[0];
    expect(d0).toMatchObject({ day: "2026-12-01", theme: DRAFTS[0]!.theme, title: DRAFTS[0]!.title, body: DRAFTS[0]!.body, link: DRAFTS[0]!.link, edited: false, posted: null });
    const month = await call("GET", "/desk/planner?from=2027-01-01&days=31", { h: ownerH });
    expect(month.body.drafts.length).toBe(31);
    // Today's week, with no from.
    const now = await call("GET", "/desk/planner", { h: ownerH });
    expect(now.status).toBe(200);
    expect(now.body.today).toBe(new Date().toISOString().slice(0, 10));
    // Past the year, none.
    expect((await call("GET", "/desk/planner?from=2030-01-01", { h: ownerH })).body.drafts).toEqual([]);
  });

  it("refuses a bad day or count", async () => {
    expect((await call("GET", "/desk/planner?from=2026-13-01", { h: ownerH })).status).toBe(400);
    expect((await call("GET", "/desk/planner?from=2026-12-01&days=0", { h: ownerH })).status).toBe(400);
    expect((await call("GET", "/desk/planner?from=2026-12-01&days=32", { h: ownerH })).status).toBe(400);
  });
});

describe("PUT /desk/planner/:day and posted", () => {
  it("keeps an edit and a posted mark, and puts the draft back", async () => {
    const day = "2026-12-03";
    const draft = DRAFTS.find((d) => d.day === day)!;
    const saved = await call("PUT", `/desk/planner/${day}`, { h: ownerH, body: { title: "My own title", body: "My own words.\r\n\r\nWhat do you think?" } });
    expect(saved.status).toBe(200);
    expect(saved.body.draft).toMatchObject({ day, title: "My own title", body: "My own words.\n\nWhat do you think?", edited: true });
    expect(saved.body.draft.draft).toEqual({ title: draft.title, body: draft.body });

    const posted = await call("POST", `/desk/planner/${day}/posted`, { h: ownerH });
    expect(posted.status).toBe(200);
    expect(typeof posted.body.draft.posted).toBe("string");

    const week = await call("GET", "/desk/planner?from=2026-12-01", { h: ownerH });
    const got = week.body.drafts.find((d: any) => d.day === day);
    expect(got).toMatchObject({ title: "My own title", edited: true });
    expect(got.posted).toBe(posted.body.draft.posted);
    // The others are untouched.
    expect(week.body.drafts.filter((d: any) => d.edited || d.posted).length).toBe(1);

    // Marking again keeps the first time.
    const again = await call("POST", `/desk/planner/${day}/posted`, { h: ownerH });
    expect(again.body.draft.posted).toBe(posted.body.draft.posted);

    // The draft's own words clear the edit; the posted mark stays.
    const back = await call("PUT", `/desk/planner/${day}`, { h: ownerH, body: { title: draft.title, body: draft.body } });
    expect(back.body.draft).toMatchObject({ title: draft.title, body: draft.body, edited: false });
    expect(back.body.draft.posted).toBe(posted.body.draft.posted);

    // Unmarked, the row has nothing left, and is gone.
    const un = await call("DELETE", `/desk/planner/${day}/posted`, { h: ownerH });
    expect(un.body.draft.posted).toBe(null);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM planner_days").first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it("refuses an empty or long edit, and a day with no draft", async () => {
    const day = "2026-12-01";
    expect((await call("PUT", `/desk/planner/${day}`, { h: ownerH, body: { title: " ", body: "Words?" } })).status).toBe(400);
    expect((await call("PUT", `/desk/planner/${day}`, { h: ownerH, body: { title: "T", body: "" } })).status).toBe(400);
    expect((await call("PUT", `/desk/planner/${day}`, { h: ownerH, body: { title: "x".repeat(301), body: "Words?" } })).status).toBe(400);
    const none = await call("PUT", "/desk/planner/2030-01-01", { h: ownerH, body: { title: "T", body: "B?" } });
    expect(none.status).toBe(404);
    expect(none.body.error).toBe("no_draft");
    expect((await call("POST", "/desk/planner/not-a-day/posted", { h: ownerH })).status).toBe(404);
  });
});
