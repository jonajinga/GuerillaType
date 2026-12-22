import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso } from "../crypto.js";
import { limitSync, PROFILE_RE } from "../sync/routes.js";
import { readJsonObject } from "../social/common.js";
import { keptAnswer } from "../kept.js";
import type { Env } from "../env.js";
import { cleanFacts, answerOf } from "../../../../src/assets/js/engine/profile-totals.js";

/* Totals worked out from synced profiles (release 19's unfinished part)
   and People like you (release 61). What a profile's facts are, and
   what is made of everyone's, is src/assets/js/engine/profile-totals.js,
   shared with the site.

   This service reads nothing of a synced profile for these (sync/routes.ts): the
   browser of a signed-in person works the facts out from the open
   profile and sends them, and only for a profile this account syncs.

   PUT /totals/profile/:profileId { facts }
       signed in. Keeps the facts beside that profile, replacing any
       before. Refused (404) for a profile the account does not sync.
   DELETE /totals/profile/:profileId
       signed in. Deletes them: the browser sends it when Count my
       visits is turned off, or Do Not Track or Global Privacy Control
       is on.
   GET /totals/profiles
       anybody, without a cookie. The answer worked out at the first
       sweep of the UTC day (buildProfileTotals, from sweep.ts), so it
       is a day behind and the same for everyone all day. Cached five
       minutes. Before the first sweep, every figure is empty.

   A profile's row also goes when the profile leaves the account
   (sync/routes.ts, forget) and when the account is deleted (the
   foreign key). */

const CREATE_FACTS = `CREATE TABLE IF NOT EXISTS profile_facts (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_id TEXT NOT NULL,
  facts      TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, profile_id)
) WITHOUT ROWID`;
const CREATE_TOTALS = `CREATE TABLE IF NOT EXISTS profile_totals (
  day  TEXT PRIMARY KEY,
  body TEXT NOT NULL
) WITHOUT ROWID`;
let made = false;
async function ensureTables(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([env.DB.prepare(CREATE_FACTS), env.DB.prepare(CREATE_TOTALS)]);
  made = true;
}
const noTable = (e: unknown) => /no such table/i.test(String(e));
const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/* What a body may hold: up to 600 achievement ids and 600 book slugs
   of up to 80 characters each, with room to spare. */
const MAX_BODY = 110 * 1024;

function profileOf(raw: string): string {
  if (!PROFILE_RE.test(raw)) throw new HttpError(400, "bad_profile_id", "Malformed profile id.");
  return raw;
}

export async function putFacts(request: Request, env: Env, ctx: ExecutionContext, rawProfile: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const profileId = profileOf(rawProfile);
  const body = await readJsonObject(request, MAX_BODY, "Those facts are too large.");
  const facts = cleanFacts(body.facts);
  if (!facts) throw new HttpError(400, "bad_facts", "Those are not facts this site sends.");
  await ensureTables(env);
  /* Only for a profile this account syncs: the totals come from synced
     profiles, and a profile kept on one device only stays out. */
  const r = await env.DB.prepare(
    `INSERT INTO profile_facts (user_id, profile_id, facts, updated_at)
     SELECT ?1, ?2, ?3, ?4
      WHERE EXISTS (SELECT 1 FROM profile_blobs WHERE user_id = ?1 AND profile_id = ?2)
     ON CONFLICT (user_id, profile_id) DO UPDATE SET facts = excluded.facts, updated_at = excluded.updated_at`,
  ).bind(user.id, profileId, JSON.stringify(facts), nowIso()).run();
  if (!(r.meta.changes ?? 0)) throw new HttpError(404, "not_synced", "That profile is not in this account.");
  return json({ ok: true }, request, env);
}

export async function deleteFacts(request: Request, env: Env, ctx: ExecutionContext, rawProfile: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitSync(env, user.id);
  const profileId = profileOf(rawProfile);
  try {
    await env.DB.prepare(`DELETE FROM profile_facts WHERE user_id = ? AND profile_id = ?`).bind(user.id, profileId).run();
  } catch (e) {
    if (!noTable(e)) throw e;
  }
  return json({ ok: true }, request, env);
}

/* The answer before the first sweep has worked one out. */
const EMPTY = { day: null, people: null, groups: [], achievements: [], books: [], pairs: [] };

export async function readTotals(request: Request, env: Env): Promise<Response> {
  return keptAnswer(request, env, "profiles", 300, async () => {
    try {
      const r = await env.DB.prepare(`SELECT day, body FROM profile_totals ORDER BY day DESC LIMIT 1`).first<{ day: string; body: string }>();
      if (r) return { day: r.day, ...JSON.parse(r.body) };
    } catch (e) {
      if (!noTable(e)) throw e;
    }
    return EMPTY;
  });
}

/* Once a UTC day, from the hourly sweep: everyone's facts into the one
   answer, kept as the day's row, and the days before it deleted. A day
   already worked out is left alone, so every later sweep of the day
   costs one read. Returns whether it worked one out. */
const PAGE = 1000;
export async function buildProfileTotals(env: Env, nowMs: number = Date.now()): Promise<boolean> {
  await ensureTables(env);
  const day = utcDay(nowMs);
  const had = await env.DB.prepare(`SELECT 1 AS x FROM profile_totals WHERE day = ?`).bind(day).first();
  if (had) return false;
  const rows: Array<{ user: string; facts: NonNullable<ReturnType<typeof cleanFacts>> }> = [];
  let after = ["", ""];
  for (;;) {
    const { results } = await env.DB.prepare(
      `SELECT user_id, profile_id, facts FROM profile_facts
        WHERE (user_id, profile_id) > (?, ?) ORDER BY user_id, profile_id LIMIT ?`,
    ).bind(after[0], after[1], PAGE).all<{ user_id: string; profile_id: string; facts: string }>();
    const page = results ?? [];
    for (const r of page) {
      let facts = null;
      try { facts = cleanFacts(JSON.parse(r.facts)); } catch { facts = null; }
      if (facts) rows.push({ user: r.user_id, facts });
    }
    if (page.length < PAGE) break;
    const last = page[page.length - 1]!;
    after = [last.user_id, last.profile_id];
  }
  const answer = answerOf(rows);
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO profile_totals (day, body) VALUES (?, ?) ON CONFLICT (day) DO UPDATE SET body = excluded.body`).bind(day, JSON.stringify(answer)),
    env.DB.prepare(`DELETE FROM profile_totals WHERE day < ?`).bind(day),
  ]);
  return true;
}
