import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { nowIso } from "../crypto.js";
import type { Env } from "../env.js";
import { isDay, readJsonObject } from "../social/common.js";
import { requireOwner } from "../messages/routes.js";
import drafts from "./drafts.json";

/* The desk's Planner (release 126): a draft post for each day of a
   year, for the owner's community of typists, written from the site's own data by
   scripts/build-planner.mjs into drafts.json, which is bundled here. The
   static desk page holds none of it: the drafts come only from these
   routes, which answer the account in OWNER_ACCOUNT alone and 404 to
   anyone else (requireOwner), as every desk route does.

   GET  /desk/planner?from=YYYY-MM-DD&days=N   the drafts of N days from
        `from` (today, UTC, by default; 7 days by default, at most 31),
        each with the owner's saved edit and whether it was posted;
   PUT  /desk/planner/:day        { title, body }: saves an edit. The
        draft's own words, sent back, clear the edit;
   POST /desk/planner/:day/posted marks the day posted, DELETE unmarks.

   planner_days (migration 0059, and made here on first use) holds only
   the owner's edits and posted days; nothing about any visitor. */

export type Draft = {
  day: string;
  theme: string;
  title: string;
  body: string;
  link: string;
  accounts?: boolean;
};

export const DRAFTS = drafts as Draft[];
const BY_DAY = new Map(DRAFTS.map((d) => [d.day, d]));

/* The forum the posts go to holds a title to 300 characters; a body
   may be far longer, but a post here is short. */
export const TITLE_MAX = 300;
export const BODY_MAX = 10_000;
const DAYS_MAX = 31;
const DAY_MS = 86_400_000;

const CREATE = `CREATE TABLE IF NOT EXISTS planner_days (
  day         TEXT PRIMARY KEY,
  title       TEXT,
  body        TEXT,
  posted_at   TEXT,
  updated_at  TEXT NOT NULL
) WITHOUT ROWID`;

let made = false;
async function ensurePlanner(env: Env): Promise<void> {
  if (made) return;
  await env.DB.prepare(CREATE).run();
  made = true;
}

type Row = { day: string; title: string | null; body: string | null; posted_at: string | null };

const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

function shape(d: Draft, r: Row | undefined) {
  const title = r?.title ?? d.title;
  const body = r?.body ?? d.body;
  return {
    day: d.day,
    theme: d.theme,
    title,
    body,
    link: d.link,
    accounts: !!d.accounts,
    edited: title !== d.title || body !== d.body,
    draft: { title: d.title, body: d.body },
    posted: r?.posted_at ?? null,
  };
}

function draftFor(day: string): Draft {
  const d = isDay(day) ? BY_DAY.get(day) : undefined;
  if (!d) throw new HttpError(404, "no_draft", "There is no draft for that day.");
  return d;
}

/* Text as the owner typed it, with Windows line ends made plain and the
   ends trimmed; null when it is empty or too long. */
function clean(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const s = v.replace(/\r\n?/g, "\n").trim();
  return s && s.length <= max ? s : null;
}

export async function deskPlanner(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  await ensurePlanner(env);
  const q = new URL(request.url).searchParams;
  const today = new Date().toISOString().slice(0, 10);
  const from = q.get("from") || today;
  if (!isDay(from)) throw new HttpError(400, "bad_day", "Choose a day as YYYY-MM-DD.");
  const n = q.get("days") ? Number(q.get("days")) : 7;
  if (!Number.isInteger(n) || n < 1 || n > DAYS_MAX) throw new HttpError(400, "bad_days", `Choose 1 to ${DAYS_MAX} days.`);
  const to = addDays(from, n - 1);
  const list = DRAFTS.filter((d) => d.day >= from && d.day <= to);
  const rows = await env.DB.prepare(`SELECT day, title, body, posted_at FROM planner_days WHERE day >= ? AND day <= ?`)
    .bind(from, to).all<Row>();
  const byDay = new Map((rows.results ?? []).map((r) => [r.day, r]));
  return json({
    today,
    from,
    days: n,
    first: DRAFTS[0]?.day ?? null,
    last: DRAFTS[DRAFTS.length - 1]?.day ?? null,
    drafts: list.map((d) => shape(d, byDay.get(d.day))),
  }, request, env);
}

async function rowOf(env: Env, day: string): Promise<Row | undefined> {
  return (await env.DB.prepare(`SELECT day, title, body, posted_at FROM planner_days WHERE day = ?`).bind(day).first<Row>()) ?? undefined;
}

export async function deskPlannerSave(request: Request, env: Env, ctx: ExecutionContext, day: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  await ensurePlanner(env);
  const d = draftFor(day);
  const body = await readJsonObject(request, 48 * 1024, "That post is too long.");
  const title = clean(body.title, TITLE_MAX);
  if (!title) throw new HttpError(400, "bad_title", `A title needs 1 to ${TITLE_MAX} characters.`);
  const text = clean(body.body, BODY_MAX);
  if (!text) throw new HttpError(400, "bad_body", `A post needs 1 to ${BODY_MAX.toLocaleString("en-US")} characters.`);
  /* The draft's own words keep no copy: the row says only what changed. */
  const t = title === d.title ? null : title;
  const b = text === d.body ? null : text;
  await env.DB.prepare(
    `INSERT INTO planner_days (day, title, body, posted_at, updated_at) VALUES (?, ?, ?, NULL, ?)
     ON CONFLICT(day) DO UPDATE SET title = excluded.title, body = excluded.body, updated_at = excluded.updated_at`,
  ).bind(d.day, t, b, nowIso()).run();
  await env.DB.prepare(`DELETE FROM planner_days WHERE day = ? AND title IS NULL AND body IS NULL AND posted_at IS NULL`).bind(d.day).run();
  return json({ draft: shape(d, await rowOf(env, d.day)) }, request, env);
}

export async function deskPlannerPosted(request: Request, env: Env, ctx: ExecutionContext, day: string, on: boolean): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  await ensurePlanner(env);
  const d = draftFor(day);
  const at = nowIso();
  if (on) {
    await env.DB.prepare(
      `INSERT INTO planner_days (day, title, body, posted_at, updated_at) VALUES (?, NULL, NULL, ?, ?)
       ON CONFLICT(day) DO UPDATE SET posted_at = COALESCE(planner_days.posted_at, excluded.posted_at), updated_at = excluded.updated_at`,
    ).bind(d.day, at, at).run();
  } else {
    await env.DB.prepare(`UPDATE planner_days SET posted_at = NULL, updated_at = ? WHERE day = ?`).bind(at, d.day).run();
    await env.DB.prepare(`DELETE FROM planner_days WHERE day = ? AND title IS NULL AND body IS NULL AND posted_at IS NULL`).bind(d.day).run();
  }
  return json({ draft: shape(d, await rowOf(env, d.day)) }, request, env);
}
