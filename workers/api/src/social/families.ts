import { HttpError, assertTrustedOrigin, corsHeaders, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { DAY_MS, nowIso, randomToken, sha256Hex } from "../crypto.js";
import { generateGroupName } from "../auth/handle.js";
import { limitBy, limitClient, limitUser, readJsonObject } from "./common.js";
import { weekOf } from "./groups.js";
import { addNamed, keyMatches, randomCode, readKeyed, summaryOf, workFor, workFrom, workOf } from "./classes.js";
import type { WorkRow } from "./classes.js";
import type { Env } from "../env.js";
import {
  CODE_DAYS, DEFAULT_GOAL, FAMILY_FIELDS, KEEP_DAYS, MAX_FAMILIES, MAX_MEMBERS, checkSummary, isGoal, normalizeCode,
} from "../../../../src/assets/js/social/families.js";

/* Family groups (release 70; plans/boards.md, "School features", 70.6 A
   and 70.7 A, with the tier 10 board's 70.2 A to 70.5 A). A family is
   made on a class's rules (release 75, social/classes.ts), and takes its
   code, its work, its keys, its names and its summary from there.

   An account makes a family after ticking "I am an adult in this
   household" (70.6 A); the site names it, sets the goal to DEFAULT_GOAL
   minutes a week each (70.5 A), and gives it a code that works once and
   ends in CODE_DAYS days (70.4 A); New code makes another. A member 13
   or older joins signed in, with their account; a younger child joins
   with the code and no account, as a pupil joins a class, and their
   browser keeps a key. Each member's browser sends their summary
   (minutes this week, speed and accuracy, and whether the work is done;
   70.2 A), which only the maker sees, and not when it came; the maker can set the same kinds
   of work as a teacher. Anyone can leave at any time, and their summary
   goes at once. A family is kept until its maker closes it or deletes
   their account, or for KEEP_DAYS days after anyone last visited it.

   Maker (signed in):
     GET    /families                   { made: [...], joined: [...], max }
     POST   /families { adult: true }   { id, name, code, until, goal }
     GET    /families/:id               { id, name, code, until, goal, work, members, max }
     POST   /families/:id/code          { code, until }: a new code
     PUT    /families/:id/goal { goal } { goal }
     PUT    /families/:id/work { work } { work }
     DELETE /families/:id/work          { work: null }
     DELETE /families/:id/members/:mid  { ok }
     DELETE /families/:id               { ok }: close it, deleting it
   Member:
     POST   /families/find { code }     { name, goal }
     POST   /families/join { code }     signed in: { family, name, me, goal, work };
                                        without an account: the same with { member, key }
     PUT    /families/:id/me { summary? }  signed in: { name, me, goal, work }
     DELETE /families/:id/me               signed in: { ok }
     PUT    /family-members/me { member, key, summary? }  { family, name, me, goal, work }
     DELETE /family-members/me { member, key }            204 */

const CREATE = [
  `CREATE TABLE IF NOT EXISTS families (
    id TEXT PRIMARY KEY, name TEXT NOT NULL,
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code TEXT UNIQUE, code_until TEXT, goal INTEGER NOT NULL,
    work TEXT, work_id TEXT, work_at TEXT, created_at TEXT NOT NULL, visited_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS families_owner ON families (owner_id)`,
  `CREATE INDEX IF NOT EXISTS families_visited ON families (visited_at)`,
  `CREATE TABLE IF NOT EXISTS family_members (
    id TEXT PRIMARY KEY,
    family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    key_hash TEXT, name TEXT NOT NULL, summary TEXT, week TEXT, at TEXT, joined_at TEXT NOT NULL,
    UNIQUE (family_id, name), UNIQUE (family_id, user_id))`,
  `CREATE INDEX IF NOT EXISTS family_members_family ON family_members (family_id)`,
  `CREATE INDEX IF NOT EXISTS family_members_user ON family_members (user_id)`,
];
let made = false;
export async function ensureFamilies(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

type FamilyRow = WorkRow & { id: string; name: string; owner_id: string; code: string | null; code_until: string | null; goal: number; created_at: string; visited_at: string };
type MemberRow = { id: string; family_id: string; user_id: string | null; key_hash: string | null; name: string };

/* A visit is kept by its day, as a class's is: the sweep counts in days,
   so a second visit in one day writes nothing. */
const visit = (env: Env, id: string, at = nowIso()) =>
  env.DB.prepare(`UPDATE families SET visited_at = ? WHERE id = ? AND visited_at < ?`).bind(at, id, at.slice(0, 10));

const notFound = () => new HttpError(404, "not_found", "That family is gone.");
const gone = () => new HttpError(404, "gone", "This family was closed, or you were taken out of it.");
const noFamily = () => new HttpError(404, "no_family", "That code does not work. A code works once and ends in seven days. Ask for a new one.");
const codeUntil = () => new Date(Date.now() + CODE_DAYS * DAY_MS).toISOString();

async function familyOf(env: Env, id: string): Promise<FamilyRow | null> {
  return env.DB.prepare(`SELECT * FROM families WHERE id = ?`).bind(id).first<FamilyRow>();
}
async function ownFamily(env: Env, id: string, userId: string): Promise<FamilyRow> {
  const f = await familyOf(env, id);
  if (!f || f.owner_id !== userId) throw notFound();
  return f;
}
/* The code shown to the maker: none once it was used or has ended. */
const liveCode = (f: FamilyRow) => (f.code && f.code_until && f.code_until > nowIso() ? { code: f.code, until: f.code_until } : { code: null, until: null });

/* A code to a family, with the limiter: as a class's (classes.ts), a
   code that matches nothing counts against the address that tried it,
   and one that matches against its family. A used or ended code matches
   nothing. */
async function familyByCode(env: Env, request: Request, body: Record<string, unknown>): Promise<FamilyRow> {
  const code = normalizeCode(body.code);
  const f = code ? await env.DB.prepare(`SELECT * FROM families WHERE code = ? AND code_until > ?`).bind(code, nowIso()).first<FamilyRow>() : null;
  if (!f) {
    await limitClient(env, request);
    throw noFamily();
  }
  await limitBy(env, "f:" + f.id);
  return f;
}

/* A new code, for CODE_DAYS days, drawn again if another family has it. */
async function newCode(env: Env, id: string): Promise<{ code: string; until: string }> {
  for (let i = 0; i < 5; i++) {
    const code = randomCode();
    const until = codeUntil();
    try {
      await env.DB.prepare(`UPDATE families SET code = ?, code_until = ? WHERE id = ?`).bind(code, until, id).run();
      return { code, until };
    } catch { /* that code is another family's: draw again */ }
  }
  throw new HttpError(503, "busy", "A code could not be made. Try again.");
}

const answer = (f: FamilyRow, m: MemberRow, request: Request) => ({ family: f.id, name: f.name, me: m.name, goal: f.goal, work: workFor(f, request) });

/* ------------------------------------------------------------ maker */

export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  const mine = await env.DB.prepare(
    `SELECT f.*, (SELECT COUNT(*) FROM family_members m WHERE m.family_id = f.id) AS members
       FROM families f WHERE f.owner_id = ? ORDER BY f.created_at`,
  ).bind(user.id).all<FamilyRow & { members: number }>();
  const joined = await env.DB.prepare(
    `SELECT f.*, m.name AS me FROM family_members m JOIN families f ON f.id = m.family_id WHERE m.user_id = ? ORDER BY m.joined_at`,
  ).bind(user.id).all<FamilyRow & { me: string }>();
  return json({
    made: (mine.results ?? []).map((f) => ({ id: f.id, name: f.name, members: f.members, goal: f.goal, work: workOf(f) })),
    joined: (joined.results ?? []).map((f) => ({ id: f.id, name: f.name, me: f.me, goal: f.goal, work: workFor(f, request) })),
    max: MAX_FAMILIES,
  }, request, env);
}

export async function create(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  const body = await readJsonObject(request, 256, "Too much to send.");
  /* 70.6 A: the box is ticked, or there is no family. */
  if (body.adult !== true) throw new HttpError(400, "not_adult", "Tick the box to say you are an adult in this household.");
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM families WHERE owner_id = ?`).bind(user.id).first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX_FAMILIES) throw new HttpError(409, "too_many", `You can have up to ${MAX_FAMILIES} families. Close one to make another.`);
  const id = randomToken(12);
  const name = generateGroupName();
  const at = nowIso();
  await env.DB.prepare(`INSERT INTO families (id, name, owner_id, goal, created_at, visited_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(id, name, user.id, DEFAULT_GOAL, at, at).run();
  const c = await newCode(env, id);
  return json({ id, name, code: c.code, until: c.until, goal: DEFAULT_GOAL }, request, env, { status: 201 });
}

export async function get(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  const f = await ownFamily(env, id, user.id);
  await visit(env, id).run();
  const rows = await env.DB.prepare(`SELECT id, name, summary, week FROM family_members WHERE family_id = ? ORDER BY name`)
    .bind(id).all<{ id: string; name: string; summary: string | null; week: string | null }>();
  const members = (rows.results ?? []).map((m) => ({ id: m.id, name: m.name, summary: summaryOf(m.summary, m.week, FAMILY_FIELDS) }));
  return json({ id: f.id, name: f.name, ...liveCode(f), goal: f.goal, work: workOf(f), members, max: MAX_MEMBERS }, request, env, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function code(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  await ownFamily(env, id, user.id);
  return json(await newCode(env, id), request, env);
}

export async function setGoal(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  await ownFamily(env, id, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  if (!isGoal(body.goal)) throw new HttpError(422, "bad_goal", "Choose a goal from the list.");
  await env.DB.prepare(`UPDATE families SET goal = ? WHERE id = ?`).bind(body.goal, id).run();
  return json({ goal: body.goal }, request, env);
}

export async function setWork(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  await ownFamily(env, id, user.id);
  const work = workFrom(await readJsonObject(request, 512, "Too much to send."));
  await env.DB.prepare(`UPDATE families SET work = ?, work_id = ?, work_at = ? WHERE id = ?`)
    .bind(JSON.stringify(work.work), work.id, work.at, id).run();
  return json({ work }, request, env);
}

export async function clearWork(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  await ownFamily(env, id, user.id);
  await env.DB.prepare(`UPDATE families SET work = NULL, work_id = NULL, work_at = NULL WHERE id = ?`).bind(id).run();
  return json({ work: null }, request, env);
}

export async function removeMember(request: Request, env: Env, ctx: ExecutionContext, id: string, member: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  await ownFamily(env, id, user.id);
  await env.DB.prepare(`DELETE FROM family_members WHERE id = ? AND family_id = ?`).bind(member, id).run();
  return json({ ok: true }, request, env);
}

export async function close(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  const f = await familyOf(env, id);
  if (f && f.owner_id === user.id) {
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM family_members WHERE family_id = ?`).bind(id),
      env.DB.prepare(`DELETE FROM families WHERE id = ?`).bind(id),
    ]);
  }
  return json({ ok: true }, request, env);
}

/* ----------------------------------------------------------- member */

export async function find(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await ensureFamilies(env);
  const f = await familyByCode(env, request, await readJsonObject(request, 256, "Too much to send."));
  return json({ name: f.name, goal: f.goal }, request, env);
}

/* Signed in, the member joins with their account (13 or older, since
   an account is: S.1 A); without one, as a pupil joins a class, with a
   key their browser keeps. Either way the code is used up (70.4 A). */
export async function join(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await ensureFamilies(env);
  const session = await authenticate(request, env, ctx);
  const f = await familyByCode(env, request, await readJsonObject(request, 256, "Too much to send."));
  if (session && session.user.id === f.owner_id) throw new HttpError(409, "own", "You made this family. Give the code to someone else.");
  if (session) {
    const there = await env.DB.prepare(`SELECT * FROM family_members WHERE family_id = ? AND user_id = ?`).bind(f.id, session.user.id).first<MemberRow>();
    if (there) return json(answer(f, there, request), request, env);
  }
  const full = () => new HttpError(409, "full", `A family holds up to ${MAX_MEMBERS} people besides the person who made it.`);
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM family_members WHERE family_id = ?`).bind(f.id).first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX_MEMBERS) throw full();
  const id = randomToken(12);
  const key = session ? null : randomToken(32);
  const at = nowIso();
  /* The code works once: it is used up as the member joins, and only if
     it is still this one, so two joining at once cannot both use it. */
  const used = await env.DB.prepare(`UPDATE families SET code = NULL, code_until = NULL, visited_at = ? WHERE id = ? AND code = ?`)
    .bind(at, f.id, f.code).run();
  if ((used.meta.changes ?? 0) !== 1) throw noFamily();
  /* The count above can be passed by two codes used at once, and a name
     can be drawn twice; the write holds to both. */
  const me = await addNamed(env, "family_members", "family_id", f.id, MAX_MEMBERS, {
    id, user_id: session ? session.user.id : null, key_hash: key ? await sha256Hex(key) : null, joined_at: at,
  });
  if (!me) throw full();
  const m: MemberRow = { id, family_id: f.id, user_id: session ? session.user.id : null, key_hash: null, name: me };
  return json({ ...answer(f, m, request), ...(key ? { member: id, key } : {}) }, request, env, { status: 201 });
}

async function putSummary(env: Env, f: FamilyRow, m: MemberRow, body: Record<string, unknown>): Promise<void> {
  const at = nowIso();
  const writes = [visit(env, f.id, at)];
  if (body.summary !== undefined) {
    const s = checkSummary(body.summary, FAMILY_FIELDS);
    if (!s) throw new HttpError(422, "bad_summary", "A family keeps only minutes this week, speed and accuracy.");
    /* The same summary again writes nothing, as in a class. */
    const text = JSON.stringify(s), week = weekOf();
    writes.push(env.DB.prepare(`UPDATE family_members SET summary = ?, week = ?, at = ? WHERE id = ? AND (summary IS NOT ? OR week IS NOT ?)`)
      .bind(text, week, at, m.id, text, week));
  }
  await env.DB.batch(writes);
}

/* A member with an account: their own place in a family, by the session. */
async function accountPlace(env: Env, userId: string, id: string): Promise<{ f: FamilyRow; m: MemberRow }> {
  const m = await env.DB.prepare(`SELECT * FROM family_members WHERE family_id = ? AND user_id = ?`).bind(id, userId).first<MemberRow>();
  const f = m && await familyOf(env, id);
  if (!m || !f) throw gone();
  return { f, m };
}

export async function putMine(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  const { f, m } = await accountPlace(env, user.id, id);
  await putSummary(env, f, m, await readJsonObject(request, 4096, "That is more than a summary holds."));
  return json(answer(f, m, request), request, env, { headers: { "Cache-Control": "no-store" } });
}

export async function leaveMine(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureFamilies(env);
  await env.DB.prepare(`DELETE FROM family_members WHERE family_id = ? AND user_id = ?`).bind(id, user.id).run();
  return json({ ok: true }, request, env);
}

async function keyedPlace(env: Env, id: string, key: string): Promise<{ f: FamilyRow; m: MemberRow }> {
  const m = await env.DB.prepare(`SELECT * FROM family_members WHERE id = ?`).bind(id).first<MemberRow>();
  if (!m || !m.key_hash || !(await keyMatches(key, m.key_hash))) throw gone();
  const f = await familyOf(env, m.family_id);
  if (!f) throw gone();
  return { f, m };
}

export async function putKeyed(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await ensureFamilies(env);
  const { id, key, body } = await readKeyed(request, "member");
  await limitBy(env, "m:" + id);
  const { f, m } = await keyedPlace(env, id, key);
  await putSummary(env, f, m, body);
  return json(answer(f, m, request), request, env, { headers: { "Cache-Control": "no-store" } });
}

export async function leaveKeyed(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await ensureFamilies(env);
  const { id, key } = await readKeyed(request, "member");
  await limitBy(env, "m:" + id);
  await keyedPlace(env, id, key);
  await env.DB.prepare(`DELETE FROM family_members WHERE id = ?`).bind(id).run();
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", ...corsHeaders(request, env) } });
}

/* The hourly sweep (sweep.ts): a family nobody has visited for
   KEEP_DAYS days, with its members, a few at a time, as a class. */
export async function sweepFamilies(env: Env, limit: number): Promise<number> {
  await ensureFamilies(env);
  const cutoff = new Date(Date.now() - KEEP_DAYS * DAY_MS).toISOString();
  const old = await env.DB.prepare(`SELECT id FROM families WHERE visited_at < ? LIMIT ?`).bind(cutoff, limit).all<{ id: string }>();
  const ids = (old.results ?? []).map((r) => r.id);
  if (!ids.length) return 0;
  const q = ids.map(() => "?").join(", ");
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM family_members WHERE family_id IN (${q})`).bind(...ids),
    env.DB.prepare(`DELETE FROM families WHERE id IN (${q})`).bind(...ids),
  ]);
  return ids.length;
}
