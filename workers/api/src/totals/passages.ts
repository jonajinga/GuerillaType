import { HttpError, assertTrustedOrigin, json, readBodyCapped } from "../http.js";
import { clientKey } from "../auth/routes.js";
import type { Env } from "../env.js";
import { keptAnswer } from "../kept.js";
import { isKnownBook, isKnownPassage } from "./names.js";
import { countRow, topAnswer, isSiteBook, TOP } from "../../../../src/assets/js/engine/popular-passages.js";

/* Popular passages (release 74; src/assets/js/engine/popular-passages.js
   says what is counted and why). The routes:

   POST /totals/passages
                     one anonymous count, { b, c, p: [paragraphs] }: a
                     site book's slug, a chapter's index and the indexes
                     of up to 40 of its paragraphs, each highlighted or
                     typed to the end on one device. Sent as the site
                     totals' record is: no cookie read, the same origin
                     check and rate limit, the address only the limiter's
                     key. Adds one to each passage's count.
   GET /totals/passages/:book
                     { passages: [{ c, p, n }] }: the book's three highest
                     counts, each the true one. Cached for five minutes.

   What is kept: one row per passage, its book, chapter, paragraph and
   count. No person, run, device, time or address, so nothing joins
   anyone to a passage. Nothing ages out, so the hourly sweep has
   nothing to do here.

   The table is made on first use as well as by migration 0046. */

const CREATE = `CREATE TABLE IF NOT EXISTS popular_passages (
  book TEXT NOT NULL,
  ch   INTEGER NOT NULL,
  para INTEGER NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (book, ch, para)
) WITHOUT ROWID`;
let made = false;
async function ensureTable(env: Env): Promise<void> {
  if (made) return;
  await env.DB.prepare(CREATE).run();
  made = true;
}
const noTable = (e: unknown) => /no such table/i.test(String(e));

export async function count(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  if (env.TOTALS_LIMIT) {
    const { success } = await env.TOTALS_LIMIT.limit({ key: "ip:" + clientKey(request.headers.get("CF-Connecting-IP")) });
    if (!success) throw new HttpError(429, "rate_limited", "Too many requests. Try again shortly.");
  }
  const body = await readBodyCapped(request, 512, "The count is too large.");
  let rec: unknown = null;
  try { rec = JSON.parse(new TextDecoder().decode(body)); } catch { rec = null; }
  const row = countRow(rec) as { book: string; ch: number; paras: number[] } | null;
  if (!row) throw new HttpError(400, "bad_count", "That is not a count this site sends.");
  /* Only passages the book has (./names.ts). */
  const paras = row.paras.filter((p) => isKnownPassage(row.book, row.ch, p));
  if (!paras.length) return json({ ok: true }, request, env);
  await ensureTable(env);
  const writes = () => env.DB.batch(paras.map((p) => env.DB.prepare(
    `INSERT INTO popular_passages (book, ch, para, n) VALUES (?, ?, ?, 1) ON CONFLICT (book, ch, para) DO UPDATE SET n = n + 1`,
  ).bind(row.book, row.ch, p)));
  try {
    await writes();
  } catch (e) {
    /* The table went after this Worker made it: make it again, once. */
    if (!noTable(e)) throw e;
    made = false;
    await ensureTable(env);
    await writes();
  }
  return json({ ok: true }, request, env);
}

/* A book's popular passages, the same for everyone; nothing of the
   request is kept. */
export async function top(request: Request, env: Env, book: string): Promise<Response> {
  if (!isSiteBook(book)) throw new HttpError(404, "not_found", "No such book.");
  if (!isKnownBook(book)) return json({ passages: [] }, request, env, { headers: { "Cache-Control": "public, max-age=300" } });
  return keptAnswer(request, env, "passages:" + book, 300, () => topOf(env, book));
}

async function topOf(env: Env, book: string) {
  type Row = { ch: number; para: number; n: number };
  let rows: Row[] = [];
  try {
    const r = await env.DB.prepare(`SELECT ch, para, n FROM popular_passages WHERE book = ? AND n >= 1 ORDER BY n DESC, ch, para LIMIT ?`).bind(book, TOP).all<Row>();
    rows = r.results || [];
  } catch (e) {
    /* No table yet: nothing to show. */
    if (!noTable(e)) throw e;
  }
  const answer = topAnswer as unknown as (rows: Row[]) => { passages: Array<{ c: number; p: number; n: number }> };
  return answer(rows);
}
