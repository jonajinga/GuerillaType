import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { FIRST_MS, waitFor } from "../../../src/assets/js/social/send-soon.js";
import { API, anonHeaders, call, clearAll, signIn } from "./social-helpers.js";

/* What a lesson costs the account service (the `group-cost` gate,
   scripts/check-group-cost.mjs; plans/groups.md, "Cost"). Thirty pupils
   type twenty-five runs each in forty minutes. Their browsers send on
   send-soon's own times, and the rows are counted as the database counts
   them. Before this a run wrote three rows, so one
   such lesson wrote 2,250. */

const PUPILS = 30, RUNS = 25, LESSON_MS = 40 * 60_000;
/* The ceilings, a pupil: a request and a row each time. They only go down. */
const SENDS = 12;

beforeEach(clearAll);

/* The database, counting the rows each statement writes. */
function counting(db: D1Database) {
  const c = { rows: 0 };
  const add = (r: any) => { c.rows += r.meta?.rows_written ?? 0; return r; };
  const raw = new Map<object, D1PreparedStatement>();
  const wrap = (s: D1PreparedStatement): any => {
    const w = {
      bind: (...a: unknown[]) => wrap(s.bind(...a)),
      run: async () => add(await s.run()),
      all: async () => add(await s.all()),
      first: async (col?: string) => {
        const row = add(await s.all()).results?.[0] ?? null;
        return row && col ? (row as any)[col] : row;
      },
    };
    raw.set(w, s);
    return w;
  };
  return {
    c,
    db: {
      prepare: (q: string) => wrap(db.prepare(q)),
      batch: async (list: object[]) => { const r = await db.batch(list.map((w) => raw.get(w)!)); r.forEach(add); return r; },
      exec: (q: string) => db.exec(q),
    } as unknown as D1Database,
  };
}

/* When one pupil's browser sends, from the runs' times: as soon() and go()
   keep them, once more at once when the work set is done, and once as the
   page is closed. */
function sends(offset: number): number[] {
  const out: number[] = [];
  let sent = 0, due = 0;
  for (let i = 0; i < RUNS; i++) {
    const at = offset + Math.round(((i + 1) * LESSON_MS) / (RUNS + 1));
    if (due && due <= at) { out.push(due); sent = due; due = 0; }
    due = i === 11 ? at : at + waitFor(sent, at);
  }
  if (due) out.push(Math.min(due, offset + LESSON_MS));
  out.push(offset + LESSON_MS + FIRST_MS);
  return out;
}

const summary = (n: number) => ({ v: 1, lessons: n, wpm: 20 + n / 10, acc: 94, mins: n, keys: [{ k: "q", acc: 80, wpm: 20 }], done: null });

describe("what a lesson costs", () => {
  it("is a dozen requests and a dozen rows a pupil at most, and nothing for a page only looked at", async () => {
    const t = await signIn();
    const made = await (await call("POST", "/classes", t.h, { adult: true })).json<any>();
    const { db, c } = counting(env.DB);
    const send = async (method: string, path: string, body?: unknown, headers: Record<string, string> = anonHeaders()) => {
      const ctx = createExecutionContext();
      const res = await worker.fetch(
        new Request(API + path, { method, headers: headers as any, ...(body ? { body: JSON.stringify(body) } : {}) }),
        { ...env, DB: db, SOCIAL_LIMIT: { limit: async () => ({ success: true }) } } as any, ctx,
      );
      await waitOnExecutionContext(ctx);
      return res;
    };
    const pupils = [];
    for (let i = 0; i < PUPILS; i++) pupils.push(await (await send("POST", "/classes/join", { code: made.code })).json<any>());

    c.rows = 0;
    let requests = 0;
    for (let i = 0; i < PUPILS; i++) {
      const times = sends(i * 1000);
      for (let n = 0; n < times.length; n++) {
        const r = await send("PUT", "/pupils/me", { pupil: pupils[i].pupil, key: pupils[i].key, summary: summary(n) });
        expect(r.status).toBe(200);
        requests++;
      }
    }
    expect(requests).toBeGreaterThan(PUPILS * 5);
    expect(requests).toBeLessThanOrEqual(PUPILS * SENDS);
    expect(c.rows).toBeGreaterThan(0);
    expect(c.rows).toBeLessThanOrEqual(requests + 2);
    console.log(`a lesson: ${requests} requests, ${c.rows} rows written`);

    /* Practice opened with nothing typed since, and the teacher's page
       read again and again through the lesson. */
    c.rows = 0;
    const last = sends(0).length - 1;
    expect((await send("PUT", "/pupils/me", { pupil: pupils[0].pupil, key: pupils[0].key, summary: summary(last) })).status).toBe(200);
    for (let i = 0; i < 3; i++) {
      const page = await send("GET", `/classes/${made.id}`, undefined, t.h);
      expect(page.status).toBe(200);
      expect(Object.keys((await page.json<any>()).pupils[0]).sort()).toEqual(["id", "name", "summary"]);
    }
    expect(c.rows).toBe(0);
  });
});

describe("a week sent again", () => {
  it("writes only when it is more than was kept", async () => {
    const u = await signIn();
    await call("POST", "/groups", u.h);
    const week = async (body: object) => { expect((await call("PUT", "/groups/time", u.h, body)).status).toBe(200); };
    const kept = () => env.DB.prepare("SELECT secs, w.at AS a, runs, best_wpm, c.at AS b FROM week_time w JOIN camp_week c USING (user_id, week) WHERE user_id = ?").bind(u.u.id).first<any>();
    await week({ secs: 600, runs: 5, best: 40 });
    const one = await kept();
    expect(one).toMatchObject({ secs: 600, runs: 5, best_wpm: 40 });
    await week({ secs: 600, runs: 5, best: 40 });
    await week({ secs: 100, runs: 2, best: null });
    expect(await kept()).toEqual(one);
    await week({ secs: 600, runs: 5, best: 45 });
    expect(await kept()).toMatchObject({ secs: 600, runs: 5, best_wpm: 45 });
    await week({ secs: 700, runs: 6, best: 30 });
    expect(await kept()).toMatchObject({ secs: 700, runs: 6, best_wpm: 45 });
  });
});
