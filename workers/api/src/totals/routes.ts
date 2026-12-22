import { HttpError, assertTrustedOrigin, json, readBodyCapped } from "../http.js";
import { clientKey } from "../auth/routes.js";
import type { Env } from "../env.js";
import { recordRows, summarize, summarizeSpan, askedSpan, textSpeed, typicalOf, isTextKey, pbCount } from "../../../../src/assets/js/engine/site-totals.js";
import { missedWordOf, everyoneOf, drillDays, shiftDay, isLang } from "../../../../src/assets/js/engine/missed-words.js";
import { siteLists, blocked } from "./lists.js";
import { SITE_BOOK, seasonKey, countsOf, bookCount, progressOf } from "../../../../src/assets/js/engine/site-book.js";
import { kept, keptAnswer, limitRead } from "../kept.js";
import { isKnownBook, isKnownText, knownNames } from "./names.js";
import { eventRow, tickerAnswer, minuteOf, LATE_MIN, SHOWN_MIN, KEEP_MIN } from "../../../../src/assets/js/engine/ticker.js";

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
   GET /totals       the public page's numbers, each the true count
                     however small, cached for five minutes. With
                     ?period= (day, week, month, year or all) or ?from=
                     and ?to=, every chart for that span of days (read,
                     below).
   GET /totals/text/:key
                     the typical typist of one site text (release 51):
                     { text, runs, wpm }, the middle speed of its runs,
                     both null with no run. Cached for five minutes.
   GET /totals/pb    the day's count of personal bests (release 52):
                     { day, pb }, the true count. Not cached, so the
                     run just sent is in it.
   GET /totals/words/:lang
                     words everyone misses (release 53): { lang, week,
                     words, hardest, when }, the 20 words of the site's
                     list missed most last week, and the hardest word of
                     today or, until a word is missed today, of
                     yesterday (when says which), or null.
                     Cached for five minutes.

   POST /totals/event
                     a quiet ticker (release 72): one anonymous event,
                     a library book read to its end or a lesson stage
                     passed, sent like the record above. A finished run
                     whose record says it set a personal best is the
                     third kind, and needs no event of its own.
   GET /totals/ticker
                     the events 5 to 15 minutes old, newest first,
                     { events: [{ kind, book? }] }, no time and nothing
                     else, however few runs the day has had. Cached for
                     a minute.
   GET /totals/book  the site's book (release 64): { season, slug, open,
                     typed, total, pct, chapterPct }, from the counts of
                     the season's book alone (engine/site-book.js,
                     progressOf), the figures true from the first run.
                     Cached for a minute.

   A run of the site's book may name its chapter (`b`); the service adds
   the run's correct characters to that chapter's count only when it is
   the season's book and the open chapter (engine/site-book.js,
   bookCount), and answers the record with { ok, book: { added, ch,
   open, pct } }, so the results card can say what counted.

   A finished timed or word test may also name the one word of the
   site's list it mistyped most (release 53); the word is counted per
   UTC day and language (word_misses) only when it is in that language's
   list and the word filter lets it through (./lists.ts). The days are
   kept for 15 days (sweep.ts), long enough for last week's drill.

   The tables are made on first use as well as by migrations 0011, 0024,
   0025, 0036 and 0044, so the counters start without a manual step. */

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
const CREATE_MISSES = `CREATE TABLE IF NOT EXISTS word_misses (
  day  TEXT NOT NULL,
  lang TEXT NOT NULL,
  word TEXT NOT NULL,
  n    INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (lang, day, word)
) WITHOUT ROWID`;
const CREATE_BOOK = `CREATE TABLE IF NOT EXISTS site_book (
  season TEXT NOT NULL,
  ch     INTEGER NOT NULL,
  n      INTEGER NOT NULL DEFAULT 0,
  runs   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (season, ch)
) WITHOUT ROWID`;
/* A quiet ticker (release 72; engine/ticker.js): one row a minute and
   kind, a book's slug for a book, and nothing else. A row older than
   KEEP_MIN minutes is deleted with the next write and by the sweep. */
const CREATE_TICKER = `CREATE TABLE IF NOT EXISTS ticker (
  m    INTEGER NOT NULL,
  kind TEXT NOT NULL,
  book TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (m, kind)
) WITHOUT ROWID`;
let made = false;
async function ensureTable(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([env.DB.prepare(CREATE), env.DB.prepare(CREATE_SPEEDS), env.DB.prepare(CREATE_MISSES), env.DB.prepare(CREATE_BOOK), env.DB.prepare(CREATE_TICKER)]);
  made = true;
}

type BookRow = { ch: number; n: number; runs: number };
type BookAnswer = { added: number; ch: number | null; open: number | null; pct: number | null };
/* The season's rows of the site's book (release 64). */
async function bookRows(env: Env, key: string): Promise<BookRow[]> {
  const r = await env.DB.prepare(`SELECT ch, n, runs FROM site_book WHERE season = ?`).bind(key).all<BookRow>();
  return r.results || [];
}
/* What a record adds to the site's book, and the answer about it: only
   through bookCount, so only the season's book and its open chapter. */
async function addToBook(env: Env, rec: Record<string, unknown>): Promise<BookAnswer> {
  const key = seasonKey() as string | null;
  const asked = typeof rec.b === "string" ? Number(rec.b.split(":")[1]) : null;
  if (!SITE_BOOK || !key) return { added: 0, ch: asked, open: null, pct: null };
  const rows = await bookRows(env, key);
  const counts = countsOf(rows) as number[];
  const add = bookCount(rec, counts) as { ch: number; add: number } | null;
  if (add) {
    await env.DB.prepare(`INSERT INTO site_book (season, ch, n, runs) VALUES (?, ?, ?, 1) ON CONFLICT (season, ch) DO UPDATE SET n = n + excluded.n, runs = runs + 1`).bind(key, add.ch, add.add).run();
    const row = rows.find((r) => Number(r.ch) === add.ch);
    if (row) { row.n = Number(row.n) + add.add; row.runs = Number(row.runs) + 1; } else rows.push({ ch: add.ch, n: add.add, runs: 1 });
  }
  const p = progressOf(rows) as { open: number | null; pct: number | null };
  return { added: add ? add.add : 0, ch: asked, open: p.open, pct: p.pct };
}
/* How long the misses of a day are kept (sweep.ts). */
export const MISSES_KEEP_DAYS = 15;

const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const noTable = (e: unknown) => /no such table/i.test(String(e));

export async function record(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  if (env.TOTALS_LIMIT) {
    const { success } = await env.TOTALS_LIMIT.limit({ key: "ip:" + clientKey(request.headers.get("CF-Connecting-IP")) });
    if (!success) throw new HttpError(429, "rate_limited", "Too many requests. Try again shortly.");
  }
  const body = await readBodyCapped(request, 1024, "The record is too large.");
  let sent: unknown = null;
  try { sent = JSON.parse(new TextDecoder().decode(body)); } catch { sent = null; }
  if (!recordRows(sent)) throw new HttpError(400, "bad_record", "That is not a record this site sends.");
  /* Counted under the names the site has (./names.ts). */
  const rec = knownNames(sent as Record<string, unknown>);
  const rows = recordRows(rec) as Array<[string, number]>;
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
  const miss = missedWordOf(rec, siteLists(), blocked) as [string, string] | null;
  if (miss) {
    writes.push(env.DB.prepare(`INSERT INTO word_misses (day, lang, word, n) VALUES (?, ?, ?, 1) ON CONFLICT (lang, day, word) DO UPDATE SET n = n + 1`).bind(day, miss[0], miss[1]));
  }
  /* A personal best is also the ticker's (release 72): the flag alone,
     at this minute. */
  if (rows.some(([k]) => k === "pb")) writes.push(...tickerWrites(env, "pb", ""));
  await env.DB.batch(writes);
  /* The site's book (release 64): after the counters, so a record the
     book does not take still counts on the site totals. */
  if (typeof rec.b === "string") return json({ ok: true, book: await addToBook(env, rec) }, request, env);
  return json({ ok: true }, request, env);
}

/* The site's book (release 64): the season's progress, computed from
   its rows. Public and the same for everyone; nothing of the request is
   kept. */
export async function book(request: Request, env: Env): Promise<Response> {
  const key = seasonKey() as string | null;
  if (!key) throw new HttpError(404, "no_book", "There is no book this season.");
  return keptAnswer(request, env, "book:" + key, 60, async () => {
    let rows: BookRow[] = [];
    try {
      rows = await bookRows(env, key);
    } catch (e) {
      /* No table yet: nothing has been counted. */
      if (!noTable(e)) throw e;
    }
    return progressOf(rows);
  });
}

/* The ticker's row for an event at this minute, and the deletion of rows
   too old to show. */
function tickerWrites(env: Env, kind: string, book: string): D1PreparedStatement[] {
  const now = minuteOf(Date.now());
  return [
    env.DB.prepare(`INSERT INTO ticker (m, kind, book) VALUES (?, ?, ?) ON CONFLICT (m, kind) DO UPDATE SET book = excluded.book`).bind(now, kind, book),
    env.DB.prepare(`DELETE FROM ticker WHERE m < ?`).bind(now - KEEP_MIN),
  ];
}

/* A quiet ticker (release 72): one event, checked as the record is, by
   origin and the same rate limit, and read without a cookie. */
export async function tickerEvent(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  if (env.TOTALS_LIMIT) {
    const { success } = await env.TOTALS_LIMIT.limit({ key: "ip:" + clientKey(request.headers.get("CF-Connecting-IP")) });
    if (!success) throw new HttpError(429, "rate_limited", "Too many requests. Try again shortly.");
  }
  const body = await readBodyCapped(request, 256, "The event is too large.");
  let rec: unknown = null;
  try { rec = JSON.parse(new TextDecoder().decode(body)); } catch { rec = null; }
  const ev = eventRow(rec) as { kind: string; book: string } | null;
  if (!ev) throw new HttpError(400, "bad_event", "That is not an event this site sends.");
  /* A book the service does not know yet is not told of. */
  if (ev.kind === "book" && !isKnownBook(ev.book)) return json({ ok: true }, request, env);
  await ensureTable(env);
  await env.DB.batch(tickerWrites(env, ev.kind, ev.book));
  return json({ ok: true }, request, env);
}

/* The ticker's events, the same for everyone; nothing of the request is
   kept. */
export async function ticker(request: Request, env: Env): Promise<Response> {
  return keptAnswer(request, env, "ticker", 60, async () => {
    const now = minuteOf(Date.now());
    type Row = { m: number; kind: string; book: string };
    let rows: Row[] = [];
    try {
      const t = await env.DB.prepare(`SELECT m, kind, book FROM ticker WHERE m <= ? AND m >= ? ORDER BY m DESC LIMIT 20`).bind(now - LATE_MIN, now - SHOWN_MIN).all<Row>();
      rows = t.results || [];
    } catch (e) {
      /* No table yet: nothing to say. */
      if (!noTable(e)) throw e;
    }
    const answer = tickerAnswer as unknown as (rows: Row[], nowMin: number) => { events: Array<{ kind: string; book?: string }> };
    return answer(rows, now);
  });
}

/* The ticker's rows too old to show (sweep.ts). */
export async function sweepTicker(env: Env): Promise<void> {
  try {
    await env.DB.prepare(`DELETE FROM ticker WHERE m < ?`).bind(minuteOf(Date.now()) - KEEP_MIN).run();
  } catch (e) {
    if (!noTable(e)) throw e;
  }
}

type Row = { day: string; k: string; n: number };

/* The first day counted, or null. */
const firstDay = (request: Request, env: Env) => kept<string | null>(request, env, "totals:since", 300, async () => {
  try {
    const r = await env.DB.prepare(`SELECT MIN(day) AS day FROM site_totals`).first<{ day: string | null }>();
    return r?.day ?? null;
  } catch (e) {
    /* No table yet: nothing has been counted. */
    if (!noTable(e)) throw e;
    return null;
  }
});

/* The counters of the days from `from` to `to`, read a calendar month at
   a time and kept by the month, so every span is made from the same few
   answers and none loads more from D1 than a month of the site's own
   names. Only today's counters change, so a month that is over is kept
   for a day, and this one for five minutes. */
async function daysOf(request: Request, env: Env, from: string, to: string, today: string): Promise<Row[]> {
  const out: Row[] = [];
  const now = today.slice(0, 7), last = to.slice(0, 7);
  for (let month = from.slice(0, 7); month <= last; month = nextMonth(month)) {
    const rows = await kept<Row[]>(request, env, "totals:month:" + month, month < now ? 86_400 : 300, async () => {
      const r = await env.DB.prepare(`SELECT day, k, n FROM site_totals WHERE day >= ? AND day <= ?`).bind(month + "-01", month + "-31").all<Row>();
      return r.results || [];
    });
    for (const r of rows) if (r.day >= from && r.day <= to) out.push(r);
  }
  return out;
}
const nextMonth = (month: string) => {
  const y = Number(month.slice(0, 4)), m = Number(month.slice(5, 7));
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
};

/* GET /totals?period=day|week|month|year|all, or ?from=YYYY-MM-DD&to=
   YYYY-MM-DD (Site totals by period): every chart of the page for that
   span of UTC days, by engine/site-totals.js (summarizeSpan), with the
   same rules as the rest: every figure the true count, the shares a day
   behind. With no question at all, the answer of before, for a page from
   before periods. */
export async function read(request: Request, env: Env): Promise<Response> {
  const q = new URL(request.url).searchParams;
  if (q.has("period") || q.has("from") || q.has("to")) return readSpan(request, env, q);
  const today = utcDay(Date.now());
  const since = await firstDay(request, env);
  const rows = since ? await daysOf(request, env, since, today, today) : [];
  return json(summarize(rows, today), request, env, { headers: { "Cache-Control": "public, max-age=300" } });
}

async function readSpan(request: Request, env: Env, q: URLSearchParams): Promise<Response> {
  const today = utcDay(Date.now());
  const since = await firstDay(request, env);
  const span = askedSpan(q, today, since) as { period: string | null; from: string; to: string } | null;
  if (!span) throw new HttpError(400, "bad_span", "Ask for a period, or for two dates written YYYY-MM-DD, the first no later than the second.");
  /* Nothing is counted before the first day, so no month before it is read. */
  const from = since && span.from < since ? since : span.from;
  const rows = since && from <= span.to ? await daysOf(request, env, from, span.to, today) : [];
  return json(summarizeSpan(rows, span, today, since), request, env, { headers: { "Cache-Control": "public, max-age=300" } });
}

/* The typical typist of a site text (release 51). Public and the same
   for everyone: no session is read, and nothing of the request is kept. */
export async function typical(request: Request, env: Env, key: string): Promise<Response> {
  if (!isTextKey(key)) throw new HttpError(404, "no_text", "No such text.");
  /* A text the service does not know has no runs to give. */
  if (!isKnownText(key)) return json({ text: key, runs: null, wpm: null }, request, env, { headers: { "Cache-Control": "public, max-age=300" } });
  return keptAnswer(request, env, "text:" + key, 300, async () => {
    let bands: Array<[number, number]> = [];
    try {
      const r = await env.DB.prepare(`SELECT band, n FROM text_speeds WHERE text = ?`).bind(key).all<{ band: number; n: number }>();
      bands = (r.results || []).map((x) => [x.band, x.n]);
    } catch (e) {
      if (!noTable(e)) throw e;
    }
    const t = typicalOf(bands) as { runs: number | null; wpm: number | null };
    return { text: key, runs: t.runs, wpm: t.wpm };
  });
}

/* The day's personal bests (release 52), by the service's UTC date.
   Public and the same for everyone; nothing of the request is kept. */
export async function pbToday(request: Request, env: Env): Promise<Response> {
  await limitRead(env, request);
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

/* Words everyone misses (release 53), for one language: the 20 words of
   the site's list missed most last week (Monday to Sunday, UTC), and
   the hardest word of today, or of yesterday until a word is missed
   today. Public and the same for everyone; nothing of the request is
   kept. A language with no list of the site's is not one. */
export async function everyone(request: Request, env: Env, lang: string): Promise<Response> {
  const lists = siteLists();
  if (!isLang(lang) || !lists.has(lang)) throw new HttpError(404, "no_language", "No such language.");
  return keptAnswer(request, env, "words:" + lang, 300, () => missesOf(env, lang));
}

async function missesOf(env: Env, lang: string) {
  const lists = siteLists();
  const today = utcDay(Date.now());
  const { week, from, to } = drillDays(today) as { week: string; from: string; to: string };
  const yesterday = shiftDay(today, -1) as string;
  type Row = { word: string; n: number };
  let weekRows: Row[] = [], todayRows: Row[] = [], yesterdayRows: Row[] = [];
  try {
    const [w, t, y] = await env.DB.batch<Row>([
      env.DB.prepare(`SELECT word, SUM(n) AS n FROM word_misses WHERE lang = ? AND day >= ? AND day <= ? GROUP BY word HAVING SUM(n) >= 1 ORDER BY SUM(n) DESC, word LIMIT 80`).bind(lang, from, to),
      env.DB.prepare(`SELECT word, n FROM word_misses WHERE lang = ? AND day = ? AND n >= 1 ORDER BY n DESC, word LIMIT 20`).bind(lang, today),
      env.DB.prepare(`SELECT word, n FROM word_misses WHERE lang = ? AND day = ? AND n >= 1 ORDER BY n DESC, word LIMIT 20`).bind(lang, yesterday),
    ]);
    weekRows = w?.results || [];
    todayRows = t?.results || [];
    yesterdayRows = y?.results || [];
  } catch (e) {
    /* No table yet: nothing has been counted. */
    if (!noTable(e)) throw e;
  }
  const list = lists.get(lang)!;
  const allowed = (word: string) => list.has(word.normalize("NFC").toLowerCase()) && !blocked(word, lang);
  const build = everyoneOf as unknown as (counts: { week: Row[]; today: Row[]; yesterday: Row[] }, allowed: (word: string) => boolean) => { words: string[] | null; hardest: string | null; when: string | null };
  const t = build({ week: weekRows, today: todayRows, yesterday: yesterdayRows }, allowed);
  return { lang, week, words: t.words, hardest: t.hardest, when: t.when };
}

/* The misses of days older than MISSES_KEEP_DAYS (sweep.ts). */
export async function sweepMisses(env: Env): Promise<void> {
  const before = shiftDay(utcDay(Date.now()), -MISSES_KEEP_DAYS) as string;
  try {
    await env.DB.prepare(`DELETE FROM word_misses WHERE day < ?`).bind(before).run();
  } catch (e) {
    if (!noTable(e)) throw e;
  }
}
