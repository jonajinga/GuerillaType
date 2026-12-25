import { HttpError, json } from "../http.js";
import { authenticate } from "../auth/session.js";
import { boardHeaders, servedPicture, limitClient, limitUser } from "../social/common.js";
import { DAY_MS } from "../crypto.js";
import { boardLang, isRankedLayout, periodEnd, periodOf, windowOf } from "../../../../src/assets/js/engine/ranked.js";
import {
  OVERLAP_SLACK_MS, SKILL_KEEP_RUNS, TIME_BOARD, TIME_OPENS_ON, TIME_WINDOWS,
  countedMs, effectiveWpm, isSkillLang, isSkillRun, skillBoardFor, skillOf, typedMs,
} from "../../../../src/assets/js/engine/time-skill.js";
import { levelFor } from "../../../../src/assets/js/engine/skill.js";
import { ensureDefaults, notOptedOut } from "../social/defaults.js";
import { postingOff } from "./posting.js";
import { keepRankStep } from "../social/ranks.js";
import type { Env } from "../env.js";

/* Time typed and Skill (release 88; plans/boards.md, "Release 88, Time
   typed and skill boards"). The rules are engine/time-skill.js's, shared
   with the page; this file keeps the records and answers the boards.

   Who is on them: the same people as on every other board. A row is
   written only while the account holds an entry on a board, which it
   has once a run of theirs has posted (since 23 November 2026 a run
   posts itself, and no time limit stands before a board); Remove my
   entries deletes every row here with the entries, and the account's
   deletion cascades. A row shows a generated
   handle and a number, never words of anyone's; the people you blocked
   are hidden for you, and places stay the board's, as on the boards.

   Post my runs to the boards (lb/posting.ts) keeps a person off these
   two boards as off every other (release 246): off, recordTime counts
   nothing, whichever route calls it, and both boards leave out the rows
   of everyone who has it off.

   Time typed (recordTime): POST /lb/submit (a run with a ticket, the
   weekly hour's included), a duel's run and a group race's run call it
   with the replay's own length and accuracy. One run adds to the day,
   week, month and year it is accepted in, by its active time (release
   276: a gap between keys counts one second at most). The record of when the last
   counted run ended (lb_time_clock) refuses a run that overlaps it, in
   the same statement that moves it, so two runs sent at once cannot
   both count.

   Skill (recordSkill): POST /lb/submit calls it for every accepted run
   of a timed or word test of 30 seconds or more, with the layout the run
   was sent with; a run sent with no layout has no track and feeds
   nothing. The track keeps its last 20 runs; its standing is worked out
   again at once.

   GET /lb/time-typed?period= and GET /lb/skill?lang=&layout= answer the
   boards, and timeSkillHub the hub's two rows. Each is public and cached
   for a minute signed out, private signed in, and limited as a board is.
   Every function that writes never throws: a failure here must not cost
   a run its place on the boards. */

const CREATE = [
  `CREATE TABLE IF NOT EXISTS lb_time (
    period TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ms INTEGER NOT NULL, runs INTEGER NOT NULL, at TEXT NOT NULL, PRIMARY KEY (period, user_id)
  ) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS idx_lb_time_user ON lb_time(user_id)`,
  `CREATE TABLE IF NOT EXISTS lb_time_clock (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, until INTEGER NOT NULL
  ) WITHOUT ROWID`,
  `CREATE TABLE IF NOT EXISTS lb_skill_runs (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, lang TEXT NOT NULL, layout TEXT NOT NULL,
    wpm REAL NOT NULL, cons REAL NOT NULL, keys INTEGER NOT NULL, at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_lb_skill_runs_track ON lb_skill_runs(user_id, lang, layout, at)`,
  `CREATE TABLE IF NOT EXISTS lb_skill (
    lang TEXT NOT NULL, layout TEXT NOT NULL, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    xp INTEGER NOT NULL, wpm REAL NOT NULL, runs INTEGER NOT NULL, at TEXT NOT NULL, level INTEGER,
    PRIMARY KEY (lang, layout, user_id)
  ) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS idx_lb_skill_user ON lb_skill(user_id)`,
];
let made = false;
/* Made on first use as well as by migration 0052, so a Worker deployed
   before the migration neither fails a run nor answers a board with an
   error. */
export async function ensureTables(env: Env): Promise<void> {
  if (made) return;
  await ensureDefaults(env);
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  /* The level with its grace (ranks, migration 0061), added here too for
     a database made before that migration. */
  try {
    await env.DB.prepare(`SELECT level FROM lb_skill LIMIT 0`).all();
  } catch {
    await env.DB.prepare(`ALTER TABLE lb_skill ADD COLUMN level INTEGER`).run().catch(() => {});
  }
  made = true;
}

const BOARD_SIZE = 100;
const iso = (ms: number) => new Date(ms).toISOString();

/* ── Recording ───────────────────────────────────────────────────── */

/* Add one replayed run to its typist's time typed. -> the ms counted. */
export async function recordTime(env: Env, userId: string, run: { board: string; ms: number; acc: number; active?: number }, nowMs = Date.now()): Promise<number> {
  /* The run's length rules the clock below; what it adds is its active
     time (release 311, engine/time-skill.js typedMs), the site's one
     measure of time typing. */
  const span = countedMs(run);
  if (!span) return 0;
  const ms = typedMs(run);
  try {
    await ensureTables(env);
    /* Post my runs to the boards off: nothing reaches Time typed. */
    if (await postingOff(env, userId)) return 0;
    /* The clock moves only for someone on the boards, and only when the
       run began after the last one counted ended. */
    const moved = await env.DB.prepare(
      `INSERT INTO lb_time_clock (user_id, until)
         SELECT ?1, ?2 WHERE EXISTS (SELECT 1 FROM lb_entries WHERE user_id = ?1)
       ON CONFLICT (user_id) DO UPDATE SET until = excluded.until WHERE lb_time_clock.until <= ?3`,
    ).bind(userId, nowMs, nowMs - span + OVERLAP_SLACK_MS).run();
    if (!moved.meta.changes) return 0;
    const at = iso(nowMs);
    await env.DB.batch(TIME_WINDOWS.map((w) => env.DB.prepare(
      `INSERT INTO lb_time (period, user_id, ms, runs, at) VALUES (?, ?, ?, 1, ?)
       ON CONFLICT (period, user_id) DO UPDATE SET ms = ms + excluded.ms, runs = runs + 1, at = excluded.at`,
    ).bind(periodOf(w, nowMs), userId, ms, at)));
    return ms;
  } catch (e) {
    console.error("[guerillatype-api] counting a run's time typed failed", e);
    return 0;
  }
}

/* Keep one accepted ranked run for Skill, and work out its track again. */
export async function recordSkill(
  env: Env, userId: string, board: string, layout: string,
  v: { raw: number; acc: number; consistency: number; ms: number; keys: number }, nowMs = Date.now(),
): Promise<boolean> {
  if (!layout || !isRankedLayout(layout) || !isSkillRun(board, v.ms)) return false;
  const wpm = effectiveWpm(v.raw, v.acc);
  const keys = Math.round(Number(v.keys));
  if (!(wpm > 0) || !(keys > 0)) return false;
  const lang = boardLang(board);
  try {
    await ensureTables(env);
    const at = iso(nowMs);
    const track = `user_id = ?1 AND lang = ?2 AND layout = ?3`;
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO lb_skill_runs (user_id, lang, layout, wpm, cons, keys, at)
         SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1)`,
      ).bind(userId, lang, layout, Math.round(wpm * 100) / 100, Number(v.consistency) || 0, keys, at),
      env.DB.prepare(
        `DELETE FROM lb_skill_runs WHERE ${track} AND rowid NOT IN (
           SELECT rowid FROM lb_skill_runs WHERE ${track} ORDER BY at DESC, rowid DESC LIMIT ?4)`,
      ).bind(userId, lang, layout, SKILL_KEEP_RUNS),
    ]);
    const { results } = await env.DB.prepare(
      `SELECT wpm, cons, keys FROM lb_skill_runs WHERE ${track} ORDER BY at DESC, rowid DESC`,
    ).bind(userId, lang, layout).all<{ wpm: number; cons: number; keys: number }>();
    const s = skillOf(results ?? []);
    if (!s) return true;
    /* The track's level keeps the level's own grace (engine/skill.js,
       levelFor): it holds while the speed is within 2 wpm or 3% of its
       floor, so a rank does not flicker between two runs. */
    const prev = await env.DB.prepare(`SELECT level, wpm FROM lb_skill WHERE ${track}`)
      .bind(userId, lang, layout).first<{ level: number | null; wpm: number }>();
    const before = prev ? (prev.level ?? 1 + Math.floor(Math.max(0, prev.wpm) / 5)) : 0;
    const level = levelFor(s.wpm, before);
    /* The kept rank counts this run at this level (social/ranks.ts), before
       the track's row moves. */
    await keepRankStep(env, userId, level);
    await env.DB.prepare(
      `INSERT INTO lb_skill (lang, layout, user_id, xp, wpm, runs, at, level)
         SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?3)
       ON CONFLICT (lang, layout, user_id) DO UPDATE SET xp = excluded.xp, wpm = excluded.wpm, runs = excluded.runs, at = excluded.at, level = excluded.level`,
    ).bind(lang, layout, userId, s.xp, s.wpm, s.runs, at, level).run();
    return true;
  } catch (e) {
    console.error("[guerillatype-api] keeping a run for Skill failed", e);
    return false;
  }
}

/* Remove my entries (DELETE /lb/me): these went on the boards with them. */
export async function deleteTimeSkill(env: Env, userId: string): Promise<void> {
  try {
    await ensureTables(env);
    await env.DB.batch(["lb_time", "lb_time_clock", "lb_skill_runs", "lb_skill"].map((t) =>
      env.DB.prepare(`DELETE FROM ${t} WHERE user_id = ?`).bind(userId)));
  } catch (e) {
    console.error("[guerillatype-api] removing time typed and skill failed", e);
  }
}

/* The hourly sweep: the rows of windows that have ended, and the record
   of a last run a day old (any run after it cannot overlap it). */
export async function sweepTimeSkill(env: Env, nowMs = Date.now()): Promise<void> {
  await ensureTables(env);
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM lb_time WHERE period NOT IN (?, ?, ?, ?)`).bind(...TIME_WINDOWS.map((w) => periodOf(w, nowMs))),
    env.DB.prepare(`DELETE FROM lb_time_clock WHERE until < ?`).bind(nowMs - DAY_MS),
  ]);
}

/* ── Reading ─────────────────────────────────────────────────────── */

interface Placed { user_id: string; handle: string; place: number; n: number; pub: number; pic: string | null }
interface TimeRow extends Placed { ms: number; runs: number }
interface SkillRow extends Placed { xp: number; wpm: number; layout: string; runs: number; level: number | null }

/* Each board's rows, numbered as a place is counted, with how many are
   on it. `from` names the rows; `order` how they are placed. */
const placedSql = (from: string, cols: string, order: string) => `
  WITH placed AS (
    SELECT ${cols}, x.user_id, u.handle, (p.user_id IS NOT NULL) AS pub, COALESCE(u.pic, p.pic) AS pic,
           ROW_NUMBER() OVER (ORDER BY ${order}) AS place, COUNT(*) OVER () AS n
      FROM (${from}) x JOIN users u ON u.id = x.user_id
      LEFT JOIN public_profiles p ON p.user_id = x.user_id
  )`;

/* Every board leaves out the people who turned Post my runs to the
   boards off (release 246). */
const posting = (col: string) => notOptedOut(col, "boards");
const timeFrom = `SELECT user_id, ms, runs, at FROM lb_time WHERE period = ?1 AND ${posting("lb_time.user_id")}`;
const timePlaced = placedSql(timeFrom, "x.ms, x.runs, x.at", "x.ms DESC, x.at ASC");

/* One language's skill rows: a layout's, or, for every layout, each
   person's best track. */
const skillFrom = (layout: boolean) => layout
  ? `SELECT user_id, layout, xp, wpm, runs, at, level FROM lb_skill WHERE lang = ?1 AND layout = ?2 AND ${posting("lb_skill.user_id")}`
  : `SELECT user_id, layout, xp, wpm, runs, at, level FROM (
       SELECT s.*, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY wpm DESC, at ASC) AS k FROM lb_skill s WHERE lang = ?1 AND ${posting("s.user_id")}
     ) WHERE k = 1`;
const skillPlaced = (layout: boolean) => placedSql(skillFrom(layout), "x.layout, x.xp, x.wpm, x.runs, x.at, x.level", "x.wpm DESC, x.at ASC");

async function blockedBy(env: Env, me: string | undefined): Promise<Set<string>> {
  if (!me) return new Set();
  const { results } = await env.DB.prepare(`SELECT blocked_id FROM blocks WHERE user_id = ?`).bind(me).all<{ blocked_id: string }>();
  return new Set((results ?? []).map((b) => b.blocked_id));
}

/* The level kept with its grace (recordSkill), or, for a row written
   before it was kept, the level its speed stands for. */
const level = (r: { wpm: number; level?: number | null }) => r.level ?? 1 + Math.floor(Math.max(0, r.wpm) / 5);

const who = (r: Placed) => ({ rank: r.place, handle: r.handle, public: !!r.pub, pic: r.pub ? servedPicture(r.pic, r.handle) : null });

const timeEntry = (r: TimeRow) => ({ ...who(r), ms: r.ms, runs: r.runs });
const skillEntry = (r: SkillRow) => ({ ...who(r), xp: r.xp, wpm: r.wpm, level: level(r), layout: r.layout });

/* The rows around one person on a placed board, for GET /lb/find
   (lb/find.ts): the two places above, theirs and the two below, as the
   board draws them, with its places. The person is on it only if the
   board's own rules let them in (the CTE leaves out whoever turned Post my
   runs to the boards off), so a row for them is also the answer to "are
   they on it". The viewer's blocked people are left out and the places
   stay. */
async function around(env: Env, sql: string, binds: unknown[], userId: string, hide: Set<string>) {
  const at = `(SELECT place FROM placed WHERE user_id = ?${binds.length + 1})`;
  const { results } = await env.DB.prepare(`${sql} SELECT * FROM placed WHERE place BETWEEN ${at} - 2 AND ${at} + 2 ORDER BY place`)
    .bind(...binds, userId).all<TimeRow & SkillRow>();
  const rows = results ?? [];
  const own = rows.find((r) => r.user_id === userId);
  return own ? { own, rows: rows.filter((r) => !hide.has(r.user_id)) } : null;
}

export async function timeAround(env: Env, period: string, userId: string, hide: Set<string>) {
  await ensureTables(env);
  const found = await around(env, timePlaced, [period], userId, hide);
  return found && { rank: found.own.place, entries: found.rows.map(timeEntry), total: found.own.n };
}

export async function skillAround(env: Env, lang: string, layout: string, userId: string, hide: Set<string>) {
  await ensureTables(env);
  const found = await around(env, skillPlaced(!!layout), [lang, layout], userId, hide);
  return found && { rank: found.own.place, entries: found.rows.map(skillEntry), total: found.own.n };
}

/* The period a request names: the one running now in its window. Past
   windows are not kept (the sweep deletes them), as Most improved shows
   only this week. */
export function timePeriod(url: URL, nowMs: number): string {
  const asked = url.searchParams.get("period");
  if (asked === null || asked === "") return periodOf(TIME_OPENS_ON, nowMs)!;
  const win = windowOf(asked);
  if (!win || !(TIME_WINDOWS as readonly string[]).includes(win) || periodOf(win, nowMs) !== asked) {
    throw new HttpError(400, "bad_period", "Time typed shows today, this week, this month or this year, as they run now.");
  }
  return asked;
}

/* Why a signed-in person has no row: "no_entry" with no entry on any
   board, else null (nothing counted in this window yet). */
async function whyNot(env: Env, me: string): Promise<"no_entry" | null> {
  const entry = await env.DB.prepare(`SELECT 1 AS x FROM lb_entries WHERE user_id = ? LIMIT 1`).bind(me).first();
  return entry ? null : "no_entry";
}

/* GET /lb/time-typed?period=
   -> { board: "time-typed", period, window, entries: [{ rank, handle, ms, runs, public, pic }],
        total, now, resetsAt, version, me?: { rank, ms, runs } | null, why?: "no_entry" | null } */
export async function timeBoard(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  const nowMs = Date.now();
  const period = timePeriod(url, nowMs);
  await ensureTables(env);
  const me = session?.user.id;
  const hide = await blockedBy(env, me);
  const [top, own] = await env.DB.batch<TimeRow>([
    env.DB.prepare(`${timePlaced} SELECT * FROM placed ORDER BY place LIMIT ?2`).bind(period, BOARD_SIZE + hide.size),
    env.DB.prepare(`${timePlaced} SELECT * FROM placed WHERE user_id = ?2`).bind(period, me ?? ""),
  ]);
  const rows = (top?.results ?? []).filter((r) => !hide.has(r.user_id)).slice(0, BOARD_SIZE);
  const mine = own?.results?.[0] ?? null;
  const out: Record<string, unknown> = {
    board: TIME_BOARD, period, window: windowOf(period),
    entries: rows.map(timeEntry),
    total: top?.results?.[0]?.n ?? mine?.n ?? 0,
    now: iso(nowMs), resetsAt: iso(periodEnd(period)!), version: 1,
  };
  if (session) {
    out.me = mine ? { rank: mine.place, ms: mine.ms, runs: mine.runs } : null;
    out.why = mine ? null : await whyNot(env, me!);
  }
  return json(out, request, env, { headers: boardHeaders(!!session) });
}

export function skillParams(url: URL): { lang: string; layout: string } {
  const lang = url.searchParams.get("lang") ?? "en";
  if (!isSkillLang(lang)) throw new HttpError(400, "bad_lang", "No boards in that language.");
  const l = url.searchParams.get("layout");
  if (l !== null && l !== "" && !isRankedLayout(l)) throw new HttpError(400, "bad_layout", "No such keyboard layout.");
  return { lang, layout: l || "" };
}

/* GET /lb/skill?lang=&layout=
   -> { board: "skill" | "skill-<lang>", lang, layout, entries: [{ rank, handle, xp, wpm, level, layout, public, pic }],
        total, now, version, me?: { rank, xp, wpm, layout } | null, mine?: { runs, keys } } */
export async function skillBoard(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  const { lang, layout } = skillParams(url);
  await ensureTables(env);
  const me = session?.user.id;
  const hide = await blockedBy(env, me);
  const sql = skillPlaced(!!layout);
  const [top, own] = await env.DB.batch<SkillRow>([
    env.DB.prepare(`${sql} SELECT * FROM placed ORDER BY place LIMIT ?3`).bind(lang, layout, BOARD_SIZE + hide.size),
    env.DB.prepare(`${sql} SELECT * FROM placed WHERE user_id = ?3`).bind(lang, layout, me ?? ""),
  ]);
  const rows = (top?.results ?? []).filter((r) => !hide.has(r.user_id)).slice(0, BOARD_SIZE);
  const mine = own?.results?.[0] ?? null;
  const out: Record<string, unknown> = {
    board: skillBoardFor(lang), lang, layout: layout || null,
    entries: rows.map(skillEntry),
    total: top?.results?.[0]?.n ?? mine?.n ?? 0, now: iso(Date.now()), version: 1,
  };
  if (session) {
    out.me = mine ? { rank: mine.place, xp: mine.xp, wpm: mine.wpm, level: level(mine), layout: mine.layout } : null;
    if (!mine) {
      /* How far the track with the most runs has come, for the line that
         says what is missing. */
      const best = await env.DB.prepare(
        `SELECT COUNT(*) AS runs, COALESCE(SUM(keys), 0) AS keys FROM lb_skill_runs WHERE user_id = ?1 AND lang = ?2
           ${layout ? "AND layout = ?3" : ""} GROUP BY layout ORDER BY runs DESC, keys DESC LIMIT 1`,
      ).bind(...(layout ? [me, lang, layout] : [me, lang])).first<{ runs: number; keys: number }>();
      out.mine = { runs: best?.runs ?? 0, keys: best?.keys ?? 0 };
    }
  }
  return json(out, request, env, { headers: boardHeaders(!!session) });
}

/* The hub's two rows (lb/hub.ts): Time typed this week and Skill in the
   language, every layout, each as the hub answers a board: its period,
   how many are on it, its leader (the first the caller has not blocked;
   the place stays the board's) and, signed in, the caller's own. */
export async function timeSkillHub(env: Env, me: string, lang: string, nowMs: number, signedIn: boolean) {
  const week = periodOf(TIME_OPENS_ON, nowMs)!;
  const empty = (board: string, period: string) => ({ board, period, total: 0, leader: null, ...(signedIn ? { me: null } : {}) });
  try {
    await ensureTables(env);
    const lead = (sql: string) => `${sql}
      SELECT *, 0 AS mine FROM (SELECT * FROM placed WHERE user_id NOT IN (SELECT blocked_id FROM blocks WHERE user_id = ?2) ORDER BY place LIMIT 1)
      UNION ALL SELECT *, 1 AS mine FROM placed WHERE user_id = ?2`;
    const [t, s] = await env.DB.batch<(TimeRow & SkillRow) & { mine: number }>([
      env.DB.prepare(lead(timePlaced)).bind(week, me),
      env.DB.prepare(lead(skillPlaced(false))).bind(lang, me),
    ]);
    const pick = (rows: ((TimeRow & SkillRow) & { mine: number })[] | undefined) => {
      const list = rows ?? [];
      return { n: list[0]?.n ?? 0, lead: list.find((r) => !r.mine) ?? null, own: list.find((r) => r.mine) ?? null };
    };
    const a = pick(t?.results), b = pick(s?.results);
    return [
      {
        board: TIME_BOARD, period: week, total: a.n,
        leader: a.lead ? { rank: a.lead.place, handle: a.lead.handle, ms: a.lead.ms } : null,
        ...(signedIn ? { me: a.own ? { rank: a.own.place, ms: a.own.ms } : null } : {}),
      },
      {
        board: skillBoardFor(lang), period: "now", total: b.n,
        leader: b.lead ? { rank: b.lead.place, handle: b.lead.handle, xp: b.lead.xp, wpm: b.lead.wpm } : null,
        ...(signedIn ? { me: b.own ? { rank: b.own.place, xp: b.own.xp, wpm: b.own.wpm } : null } : {}),
      },
    ];
  } catch (e) {
    console.error("[guerillatype-api] the hub's time typed and skill rows failed", e);
    return [empty(TIME_BOARD, week), empty(skillBoardFor(lang), "now")];
  }
}
