import { HttpError, assertTrustedOrigin, json, readBodyCapped } from "../http.js";
import { clientKey } from "../auth/routes.js";
import type { Env } from "../env.js";
import { recordRows, summarize } from "../../../../src/assets/js/engine/site-totals.js";

/* Site totals (release 19; src/assets/js/engine/site-totals.js says what
   is counted and why). Two routes:

   POST /totals/run  one anonymous record from the end of a run, added to
                     the day's counters at once. Nothing of the record is
                     kept on its own, and no cookie or session is read:
                     the page sends it without credentials. The client
                     address is used only as the key of the rate limiter
                     (TOTALS_LIMIT), which forgets it within a minute.
   GET /totals       the public page's numbers, a figure from fewer than
                     ten runs left out, cached for five minutes.

   The table is made on first use as well as by migration 0011, so the
   counters start without a manual step. */

const CREATE = `CREATE TABLE IF NOT EXISTS site_totals (
  day TEXT NOT NULL,
  k   TEXT NOT NULL,
  n   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, k)
) WITHOUT ROWID`;
let made = false;
async function ensureTable(env: Env): Promise<void> {
  if (made) return;
  await env.DB.prepare(CREATE).run();
  made = true;
}

const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export async function record(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  if (env.TOTALS_LIMIT) {
    const { success } = await env.TOTALS_LIMIT.limit({ key: "ip:" + clientKey(request.headers.get("CF-Connecting-IP")) });
    if (!success) throw new HttpError(429, "rate_limited", "Too many requests. Try again shortly.");
  }
  const body = await readBodyCapped(request, 1024, "The record is too large.");
  let rec: unknown = null;
  try { rec = JSON.parse(new TextDecoder().decode(body)); } catch { rec = null; }
  const rows = recordRows(rec) as Array<[string, number]> | null;
  if (!rows) throw new HttpError(400, "bad_record", "That is not a record this site sends.");
  await ensureTable(env);
  const day = utcDay(Date.now());
  const values = rows.map(() => "(?, ?, ?)").join(", ");
  const args: Array<string | number> = [];
  for (const [k, n] of rows) args.push(day, k, n);
  await env.DB.prepare(`INSERT INTO site_totals (day, k, n) VALUES ${values} ON CONFLICT (day, k) DO UPDATE SET n = n + excluded.n`).bind(...args).run();
  return json({ ok: true }, request, env);
}

export async function read(request: Request, env: Env): Promise<Response> {
  let rows: Array<{ day: string; k: string; n: number }> = [];
  try {
    const r = await env.DB.prepare(`SELECT day, k, n FROM site_totals`).all<{ day: string; k: string; n: number }>();
    rows = r.results || [];
  } catch (e) {
    /* No table yet: nothing has been counted. */
    if (!/no such table/i.test(String(e))) throw e;
  }
  return json(summarize(rows, utcDay(Date.now())), request, env, { headers: { "Cache-Control": "public, max-age=300" } });
}
