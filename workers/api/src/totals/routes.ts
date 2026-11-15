import { HttpError, assertTrustedOrigin, json, readBodyCapped } from "../http.js";
import { clientKey } from "../auth/routes.js";
import type { Env } from "../env.js";
import { recordRows, summarize, textSpeed, typicalOf, isTextKey, pbCount } from "../../../../src/assets/js/engine/site-totals.js";

/* Site totals (release 19; src/assets/js/engine/site-totals.js says what
   is counted and why). The routes:

   POST /totals/run  one anonymous record from the end of a run, added to
                     the day's counters at once. Nothing of the record is
                     kept on its own, and no cookie or session is read:
                     the page sends it without credentials. The client
                     address is used only as the key of the rate limiter
                     (TOTALS_LIMIT), which forgets it within a minute.
                     A finished run of one of the site's own texts also
                     adds its speed band to that text's counts (release
                     51, text_speeds).
   GET /totals       the public page's numbers, a figure from fewer than
                     ten runs left out, cached for five minutes.
   GET /totals/text/:key
                     the typical typist of one site text (release 51):
                     { text, runs, wpm }, the middle speed of its runs,
                     both null under ten runs. Cached for five minutes.
   GET /totals/pb    the day's count of personal bests (release 52):
                     { day, pb }, pb null under ten. Not cached, so the
                     run just sent is in it.

   The tables are made on first use as well as by migrations 0011 and
   0024, so the counters start without a manual step. */

const CREATE = `CREATE TABLE IF NOT EXISTS site_totals (
  day TEXT NOT NULL,
  k   TEXT NOT NULL,
  n   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, k)
) WITHOUT ROWID`;
const CREATE_SPEEDS = `CREATE TABLE IF NOT EXISTS text_speeds (
  text TEXT NOT NULL,
  band INTEGER NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (text, band)
) WITHOUT ROWID`;
let made = false;
async function ensureTable(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([env.DB.prepare(CREATE), env.DB.prepare(CREATE_SPEEDS)]);
  made = true;
}

const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const noTable = (e: unknown) => /no such table/i.test(String(e));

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
  const writes = [env.DB.prepare(`INSERT INTO site_totals (day, k, n) VALUES ${values} ON CONFLICT (day, k) DO UPDATE SET n = n + excluded.n`).bind(...args)];
  const speed = textSpeed(rec) as [string, number] | null;
  if (speed) {
    writes.push(env.DB.prepare(`INSERT INTO text_speeds (text, band, n) VALUES (?, ?, 1) ON CONFLICT (text, band) DO UPDATE SET n = n + 1`).bind(speed[0], speed[1]));
  }
  await env.DB.batch(writes);
  return json({ ok: true }, request, env);
}

export async function read(request: Request, env: Env): Promise<Response> {
  let rows: Array<{ day: string; k: string; n: number }> = [];
  try {
    const r = await env.DB.prepare(`SELECT day, k, n FROM site_totals`).all<{ day: string; k: string; n: number }>();
    rows = r.results || [];
  } catch (e) {
    /* No table yet: nothing has been counted. */
    if (!noTable(e)) throw e;
  }
  return json(summarize(rows, utcDay(Date.now())), request, env, { headers: { "Cache-Control": "public, max-age=300" } });
}

/* The typical typist of a site text (release 51). Public and the same
   for everyone: no session is read, and nothing of the request is kept. */
export async function typical(request: Request, env: Env, key: string): Promise<Response> {
  if (!isTextKey(key)) throw new HttpError(404, "no_text", "No such text.");
  let bands: Array<[number, number]> = [];
  try {
    const r = await env.DB.prepare(`SELECT band, n FROM text_speeds WHERE text = ?`).bind(key).all<{ band: number; n: number }>();
    bands = (r.results || []).map((x) => [x.band, x.n]);
  } catch (e) {
    if (!noTable(e)) throw e;
  }
  const t = typicalOf(bands) as { runs: number | null; wpm: number | null };
  return json({ text: key, runs: t.runs, wpm: t.wpm }, request, env, { headers: { "Cache-Control": "public, max-age=300" } });
}

/* The day's personal bests (release 52), by the service's UTC date.
   Public and the same for everyone; nothing of the request is kept. */
export async function pbToday(request: Request, env: Env): Promise<Response> {
  const day = utcDay(Date.now());
  let n = 0;
  try {
    const r = await env.DB.prepare(`SELECT n FROM site_totals WHERE day = ? AND k = 'pb'`).bind(day).first<{ n: number }>();
    n = Number(r?.n) || 0;
  } catch (e) {
    if (!noTable(e)) throw e;
  }
  return json({ day, pb: pbCount(n) }, request, env);
}
