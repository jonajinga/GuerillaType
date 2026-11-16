import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";
import { buildProfileTotals } from "../src/totals/people.js";
import { runSweep } from "../src/sweep.js";

/* Totals worked out from synced profiles (release 19's unfinished part)
   and People like you (release 61; plans/boards.md, "Release 61, people
   like you"): a profile's facts are kept only for a profile the account
   syncs, the answer is worked out once a UTC day, no group, week or
   count from fewer than 10 people is in it, and nothing in it names an
   account, a profile or a handle. */

beforeEach(async () => {
  await clearAll();
  await env.DB.prepare("DELETE FROM profile_totals").run();
});

type Who = Awaited<ReturnType<typeof signIn>>;
const pid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
/* The account syncs this profile, as an upload would leave it. */
async function synced(who: Who, profileId: string) {
  await env.DB.prepare(
    `INSERT INTO profile_blobs (user_id, profile_id, device_id, name, updated_at, bytes, checksum) VALUES (?, ?, 'device-0001', 'Default', ?, 10, 'x')`,
  ).bind(who.u.id, profileId, new Date().toISOString()).run();
}
const facts = (weeks: Array<number | null>, more: Record<string, unknown> = {}) => ({ weeks, ach: ["first-session"], books: [], pairs: [], ...more });
const put = (who: Who, profileId: string, f: unknown) => call("PUT", `/totals/profile/${profileId}`, who.h, { facts: f });
const read = async () => (await call("GET", "/totals/profiles", anonHeaders())).json<any>();

/* `n` people, each with one synced profile and these facts. */
async function people(n: number, f: (i: number) => unknown) {
  const out: Who[] = [];
  for (let i = 0; i < n; i++) {
    const w = await signIn();
    await synced(w, pid(1));
    expect((await put(w, pid(1), f(i))).status).toBe(200);
    out.push(w);
  }
  return out;
}

describe("a profile's facts", () => {
  it("are kept for a profile the account syncs, replaced when sent again, and refused for any other", async () => {
    const a = await signIn();
    expect((await put(a, pid(1), facts([31, 35, null, null, null]))).status).toBe(404);
    await synced(a, pid(1));
    expect((await put(a, pid(1), facts([31, 35, null, null, null]))).status).toBe(200);
    expect((await put(a, pid(1), facts([32, 36, 40, null, null]))).status).toBe(200);
    const rows = (await env.DB.prepare("SELECT profile_id, facts FROM profile_facts WHERE user_id = ?").bind(a.u.id).all<any>()).results;
    expect(rows.length).toBe(1);
    expect(JSON.parse(rows[0].facts).weeks).toEqual([32, 36, 40, null, null]);
    /* Another account cannot write to it. */
    const b = await signIn();
    expect((await put(b, pid(1), facts([90, null, null, null, null]))).status).toBe(404);
  });

  it("refuse anything that is not facts the site sends", async () => {
    const a = await signIn();
    await synced(a, pid(1));
    for (const bad of [
      null, "x", [], { weeks: [1, 2, 3] },
      facts([31, 35, null, null, 999]),
      facts([31.5, null, null, null, null]),
      facts([31, null, null, null, null], { ach: ["<script>"] }),
      facts([31, null, null, null, null], { books: ["../etc"] }),
      facts([31, null, null, null, null], { pairs: ["th", "he", "in", "er", "an", "re"] }),
      facts([31, null, null, null, null], { pairs: ["t "] }),
      facts([31, null, null, null, null], { pairs: ["TH"] }),
    ]) {
      expect((await put(a, pid(1), bad)).status).toBe(400);
    }
    expect((await call("PUT", "/totals/profile/not-a-profile", a.h, { facts: facts([31, null, null, null, null]) })).status).toBe(400);
    expect((await call("PUT", `/totals/profile/${pid(1)}`, anonHeaders(), { facts: facts([31, null, null, null, null]) })).status).toBe(401);
  });

  it("go with DELETE, when the profile leaves the account, and with the account", async () => {
    const a = await signIn();
    await synced(a, pid(1));
    await synced(a, pid(2));
    await put(a, pid(1), facts([31, null, null, null, null]));
    await put(a, pid(2), facts([41, null, null, null, null]));
    const count = async () => (await env.DB.prepare("SELECT COUNT(*) AS n FROM profile_facts WHERE user_id = ?").bind(a.u.id).first<any>()).n;
    expect(await count()).toBe(2);
    expect((await call("DELETE", `/totals/profile/${pid(1)}`, a.h)).status).toBe(200);
    expect(await count()).toBe(1);
    expect((await call("DELETE", `/sync/${pid(2)}`, a.h)).status).toBe(200);
    expect(await count()).toBe(0);
    await synced(a, pid(3));
    await put(a, pid(3), facts([31, null, null, null, null]));
    expect(await count()).toBe(1);
    expect((await call("DELETE", "/auth/account", a.h)).status).toBe(200);
    expect(await count()).toBe(0);
  });
});

describe("the day's answer", () => {
  it("is empty before the first sweep, and the same all day once worked out", async () => {
    const t = await read();
    expect(t).toEqual({ day: null, people: null, groups: [], achievements: [], books: [], pairs: [] });
    await people(10, () => facts([33, 38, 41, 45, 47]));
    expect(await buildProfileTotals(env)).toBe(true);
    expect(await buildProfileTotals(env)).toBe(false);
    /* A sweep later the same day changes nothing. */
    await people(1, () => facts([90, 90, 90, 90, 90]));
    await runSweep(env);
    const res = await call("GET", "/totals/profiles", anonHeaders());
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=300");
    const a = await res.json<any>();
    expect(a.day).toBe(new Date().toISOString().slice(0, 10));
    expect(a.people).toBe(10);
    expect(a.groups).toEqual([{ from: 30, to: 39, people: 10, weeks: [33, 38, 41, 45, 47] }]);
  });

  it("leaves out a group, a week and a count from fewer than 10 people", async () => {
    /* 10 at 30 to 39 wpm, of whom 9 reached week 3; 9 at 50 to 59. */
    await people(10, (i) => facts([30 + i, 40 + i, i < 9 ? 50 : null, null, null], { pairs: ["th"], books: i < 9 ? ["walden"] : [] }));
    await people(9, (i) => facts([50 + i, 60, 70, 80, 90], { ach: ["first-session", "ten-k-chars"], pairs: i < 1 ? ["th"] : ["qu"] }));
    await buildProfileTotals(env);
    const a = await read();
    expect(a.people).toBe(19);
    expect(a.groups.length).toBe(1);
    const g = a.groups[0];
    expect(g.from).toBe(30);
    expect(g.people).toBe(10);
    /* The middle of 30..39 is 34.5, of 40..49 is 44.5; week 3 has 9. */
    expect(g.weeks).toEqual([35, 45, null, null, null]);
    expect(a.achievements).toEqual([{ id: "first-session", people: 19 }]);
    expect(a.books).toEqual([]);
    expect(a.pairs).toEqual([{ pair: "th", people: 11 }]);
  });

  it("counts two profiles of one account as one person toward the 10", async () => {
    const many = await people(9, () => facts([35, 40, null, null, null]));
    await synced(many[0]!, pid(2));
    expect((await put(many[0]!, pid(2), facts([36, 41, null, null, null]))).status).toBe(200);
    await buildProfileTotals(env);
    const a = await read();
    expect(a.groups).toEqual([]);
    expect(a.people).toBe(null);
  });

  it("names no account, profile or handle", async () => {
    const who = await people(12, (i) => facts([60 + (i % 10), 65, 70, 72, 75], { books: ["walden"], pairs: ["er"] }));
    await buildProfileTotals(env);
    const text = JSON.stringify(await read());
    for (const w of who) {
      expect(text.includes(w.u.id)).toBe(false);
      expect(text.includes(w.u.handle)).toBe(false);
      expect(text.includes(w.u.email)).toBe(false);
    }
    expect(text.includes(pid(1))).toBe(false);
    const a = JSON.parse(text);
    expect(Object.keys(a).sort()).toEqual(["achievements", "books", "day", "groups", "pairs", "people"]);
    for (const g of a.groups) expect(Object.keys(g).sort()).toEqual(["from", "people", "to", "weeks"]);
  });

  it("keeps only the newest day", async () => {
    await people(10, () => facts([33, null, null, null, null]));
    await buildProfileTotals(env, Date.now() - 86_400_000);
    await buildProfileTotals(env);
    const days = (await env.DB.prepare("SELECT day FROM profile_totals").all<any>()).results;
    expect(days.length).toBe(1);
  });
});
