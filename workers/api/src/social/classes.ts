import { HttpError, assertTrustedOrigin, corsHeaders, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso, randomToken, sha256Hex, timingSafeEqual } from "../crypto.js";
import { generateGroupName } from "../auth/handle.js";
import { limitBy, limitClient, limitUser, readJsonObject } from "./common.js";
import { weekOf } from "./groups.js";
import type { Env } from "../env.js";
import {
  CLASS_FIELDS, CODE_DIGITS, CODE_LETTERS, KEEP_DAYS, KEY_RE, MAX_CLASSES, MAX_PUPILS, PUPIL_RE,
  checkSummary, checkWork, normalizeCode,
} from "../../../../src/assets/js/social/classes.js";

/* Classes (release 75; plans/boards.md, "School features", S.1 A to
   S.7 A). A teacher's account makes a class after ticking that they are
   a teacher or another adult in charge of the pupils (S.2 A); the site
   names it, as it names groups, and gives it a code. A pupil joins with
   the code and no account (S.3 A): the service picks a name for the
   pupil that only the teacher and the pupil's own browser see, and
   hands the browser a key, as a progress link's (release 73). With that
   key the browser sends the pupil's summary (social/classes.js,
   checkSummary: lessons passed, speed and accuracy, minutes this week,
   the five weakest keys and whether the work is done; S.4 A), and
   leaves. The teacher sets one piece of work at a time (S.5 A).

   A class is kept until its teacher closes it or deletes their account,
   or until KEEP_DAYS days after anyone last visited it (S.6 A): the
   teacher opening it, or a pupil's browser sending. Leaving deletes the
   pupil's row at once.

   Teacher (signed in):
     GET    /classes                  { classes: [{ id, name, code, pupils, work, done }], max }
     POST   /classes { adult: true }  { id, name, code }
     GET    /classes/:id              { id, name, code, work, pupils: [{ id, name, summary, at }] }
     POST   /classes/:id/name         { name }: another name the site picks
     PUT    /classes/:id/work { work } { work }: the work, with a new id
     DELETE /classes/:id/work         { work: null }
     DELETE /classes/:id/pupils/:pid  { ok }: take a pupil out
     DELETE /classes/:id              { ok }: close the class, deleting it
   Pupil (no account, no cookie read):
     POST   /classes/find { code }    { name }
     POST   /classes/join { code }    { pupil, key, name, me, work }
     PUT    /pupils/me { pupil, key, summary? }  { name, me, work }
     DELETE /pupils/me { pupil, key } 204: leave, at once

   `work` is { id, at, work } or null. The tables are made on first use
   as well as by migration 0047. */

const CREATE = [
  `CREATE TABLE IF NOT EXISTS classes (
    id TEXT PRIMARY KEY, name TEXT NOT NULL,
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code TEXT NOT NULL UNIQUE, work TEXT, work_id TEXT, work_at TEXT,
    created_at TEXT NOT NULL, visited_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS classes_owner ON classes (owner_id)`,
  `CREATE INDEX IF NOT EXISTS classes_visited ON classes (visited_at)`,
  `CREATE TABLE IF NOT EXISTS class_pupils (
    id TEXT PRIMARY KEY,
    class_id TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    key_hash TEXT NOT NULL, name TEXT NOT NULL, summary TEXT, week TEXT, at TEXT,
    joined_at TEXT NOT NULL, UNIQUE (class_id, name))`,
  `CREATE INDEX IF NOT EXISTS class_pupils_class ON class_pupils (class_id)`,
];
let made = false;
export async function ensureClasses(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

/* A code: three letters and four digits, each drawn evenly (rejection
   sampling, as a progress link's code). */
function pick(alphabet: string, n: number): string {
  const out: string[] = [];
  const top = 256 - (256 % alphabet.length);
  while (out.length < n) {
    for (const b of crypto.getRandomValues(new Uint8Array(n * 2))) {
      if (b < top && out.length < n) out.push(alphabet[b % alphabet.length]!);
    }
  }
  return out.join("");
}
export const randomCode = () => `${pick(CODE_LETTERS, 3)}-${pick(CODE_DIGITS, 4)}`;

export type WorkRow = { work: string | null; work_id: string | null; work_at: string | null };
/* The work as the pages read it: { id, at, work }, or null. */
export function workOf(row: WorkRow): { id: string; at: string; work: unknown } | null {
  if (!row.work || !row.work_id || !row.work_at) return null;
  let w: unknown = null;
  try { w = checkWork(JSON.parse(row.work)); } catch { w = null; }
  return w ? { id: row.work_id, at: row.work_at, work: w } : null;
}

/* The work a body names, or a refusal. */
export function workFrom(body: Record<string, unknown>) {
  const w = checkWork(body.work);
  if (!w) throw new HttpError(422, "bad_work", "Choose a lesson stage, a test, Training or adaptive practice.");
  return { id: randomToken(12), at: nowIso(), work: w };
}

/* A kept summary as the pages read it, or null. A week's minutes count
   only in their own week (UTC), so last week's show as none. */
export function summaryOf(raw: string | null, week: string | null, fields: string[] = CLASS_FIELDS) {
  if (!raw) return null;
  let s: any = null;
  try { s = checkSummary(JSON.parse(raw), fields); } catch { s = null; }
  if (!s) return null;
  if (week !== weekOf()) s.mins = 0;
  return s;
}

/* A keyed body: the place's id under `field` ("pupil" for a class,
   "member" for a family, release 70) and its key. */
export async function readKeyed(request: Request, field = "pupil"): Promise<{ id: string; key: string; body: Record<string, unknown> }> {
  const body = await readJsonObject(request, 4096, "That is more than a summary holds.");
  const id = typeof body[field] === "string" ? body[field] as string : "";
  const key = typeof body.key === "string" ? body.key : "";
  if (!PUPIL_RE.test(id) || !KEY_RE.test(key)) throw new HttpError(400, "bad_key", "That is not the key of a place.");
  return { id, key, body };
}

export const keyMatches = async (key: string, hash: string) => timingSafeEqual(await sha256Hex(key), hash);

/* A name for a new member that nobody else in the room has. */
export async function freeName(env: Env, table: string, column: string, roomId: string): Promise<string> {
  for (let i = 0; i < 40; i++) {
    const name = generateGroupName();
    const there = await env.DB.prepare(`SELECT 1 FROM ${table} WHERE ${column} = ? AND name = ?`).bind(roomId, name).first();
    if (!there) return name;
  }
  throw new HttpError(503, "busy", "A name could not be found. Try again.");
}

const gone = () => new HttpError(404, "gone", "This class was closed, or you were taken out of it.");
const noClass = () => new HttpError(404, "no_class", "No class has that code. Check it with your teacher.");
const notFound = () => new HttpError(404, "not_found", "That class is gone.");

type ClassRow = WorkRow & { id: string; name: string; owner_id: string; code: string; created_at: string; visited_at: string };

async function classOf(env: Env, id: string): Promise<ClassRow | null> {
  return env.DB.prepare(`SELECT * FROM classes WHERE id = ?`).bind(id).first<ClassRow>();
}
async function ownClass(env: Env, id: string, userId: string): Promise<ClassRow> {
  const c = await classOf(env, id);
  if (!c || c.owner_id !== userId) throw notFound();
  return c;
}

/* A code to a class, with the limiter: a code that matches nothing is
   counted against the address that tried it, so codes cannot be found by
   trying; a code that matches is counted against its class, since a
   class's pupils often share one address. */
async function classByCode(env: Env, request: Request, body: Record<string, unknown>): Promise<ClassRow> {
  const code = normalizeCode(body.code);
  const c = code ? await env.DB.prepare(`SELECT * FROM classes WHERE code = ?`).bind(code).first<ClassRow>() : null;
  if (!c) {
    await limitClient(env, request);
    throw noClass();
  }
  await limitBy(env, "c:" + c.id);
  return c;
}

/* ---------------------------------------------------------- teacher */

export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureClasses(env);
  const rows = await env.DB.prepare(
    `SELECT c.*, (SELECT COUNT(*) FROM class_pupils p WHERE p.class_id = c.id) AS pupils
       FROM classes c WHERE c.owner_id = ? ORDER BY c.created_at`,
  ).bind(user.id).all<ClassRow & { pupils: number }>();
  const classes = [];
  for (const c of rows.results ?? []) {
    const work = workOf(c);
    let done = 0;
    if (work) {
      const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM class_pupils WHERE class_id = ? AND json_extract(summary, '$.done') = ?`)
        .bind(c.id, work.id).first<{ n: number }>();
      done = r?.n ?? 0;
    }
    classes.push({ id: c.id, name: c.name, code: c.code, pupils: c.pupils, work, done });
  }
  return json({ classes, max: MAX_CLASSES }, request, env);
}

export async function create(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureClasses(env);
  const body = await readJsonObject(request, 256, "Too much to send.");
  /* S.2 A: the box is ticked, or there is no class. */
  if (body.adult !== true) throw new HttpError(400, "not_adult", "Tick the box to say you are a teacher, or another adult in charge of these pupils.");
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM classes WHERE owner_id = ?`).bind(user.id).first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX_CLASSES) throw new HttpError(409, "too_many", `You can have up to ${MAX_CLASSES} classes. Close one to make another.`);
  const id = randomToken(12);
  const name = generateGroupName();
  const at = nowIso();
  for (let i = 0; i < 5; i++) {
    const code = randomCode();
    const r = await env.DB.prepare(
      `INSERT INTO classes (id, name, owner_id, code, created_at, visited_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (code) DO NOTHING`,
    ).bind(id, name, user.id, code, at, at).run();
    if ((r.meta.changes ?? 0) === 1) return json({ id, name, code }, request, env, { status: 201 });
  }
  throw new HttpError(503, "busy", "The class could not be made. Try again.");
}

export async function get(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureClasses(env);
  const c = await ownClass(env, id, user.id);
  await env.DB.prepare(`UPDATE classes SET visited_at = ? WHERE id = ?`).bind(nowIso(), id).run();
  const rows = await env.DB.prepare(`SELECT id, name, summary, week, at FROM class_pupils WHERE class_id = ? ORDER BY name`)
    .bind(id).all<{ id: string; name: string; summary: string | null; week: string | null; at: string | null }>();
  const pupils = (rows.results ?? []).map((p) => ({ id: p.id, name: p.name, summary: summaryOf(p.summary, p.week), at: p.at }));
  return json({ id: c.id, name: c.name, code: c.code, work: workOf(c), pupils, max: MAX_PUPILS }, request, env, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function rename(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureClasses(env);
  await ownClass(env, id, user.id);
  const name = generateGroupName();
  await env.DB.prepare(`UPDATE classes SET name = ? WHERE id = ?`).bind(name, id).run();
  return json({ name }, request, env);
}

export async function setWork(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureClasses(env);
  await ownClass(env, id, user.id);
  const work = workFrom(await readJsonObject(request, 512, "Too much to send."));
  await env.DB.prepare(`UPDATE classes SET work = ?, work_id = ?, work_at = ? WHERE id = ?`)
    .bind(JSON.stringify(work.work), work.id, work.at, id).run();
  return json({ work }, request, env);
}

export async function clearWork(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureClasses(env);
  await ownClass(env, id, user.id);
  await env.DB.prepare(`UPDATE classes SET work = NULL, work_id = NULL, work_at = NULL WHERE id = ?`).bind(id).run();
  return json({ work: null }, request, env);
}

export async function removePupil(request: Request, env: Env, ctx: ExecutionContext, id: string, pupil: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureClasses(env);
  await ownClass(env, id, user.id);
  await env.DB.prepare(`DELETE FROM class_pupils WHERE id = ? AND class_id = ?`).bind(pupil, id).run();
  return json({ ok: true }, request, env);
}

export async function close(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureClasses(env);
  const c = await classOf(env, id);
  if (c && c.owner_id === user.id) {
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM class_pupils WHERE class_id = ?`).bind(id),
      env.DB.prepare(`DELETE FROM classes WHERE id = ?`).bind(id),
    ]);
  }
  return json({ ok: true }, request, env);
}

/* ------------------------------------------------------------ pupil */

export async function find(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await ensureClasses(env);
  const c = await classByCode(env, request, await readJsonObject(request, 256, "Too much to send."));
  return json({ name: c.name }, request, env);
}

export async function join(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await ensureClasses(env);
  const c = await classByCode(env, request, await readJsonObject(request, 256, "Too much to send."));
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM class_pupils WHERE class_id = ?`).bind(c.id).first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX_PUPILS) throw new HttpError(409, "full", `A class holds up to ${MAX_PUPILS} pupils. Ask your teacher.`);
  const pupil = randomToken(12);
  const key = randomToken(32);
  const me = await freeName(env, "class_pupils", "class_id", c.id);
  const at = nowIso();
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO class_pupils (id, class_id, key_hash, name, joined_at) VALUES (?, ?, ?, ?, ?)`)
      .bind(pupil, c.id, await sha256Hex(key), me, at),
    env.DB.prepare(`UPDATE classes SET visited_at = ? WHERE id = ?`).bind(at, c.id),
  ]);
  return json({ pupil, key, name: c.name, me, work: workOf(c) }, request, env, { status: 201 });
}

type PupilRow = { id: string; class_id: string; key_hash: string; name: string };
async function ownPlace(env: Env, id: string, key: string): Promise<PupilRow> {
  const p = await env.DB.prepare(`SELECT id, class_id, key_hash, name FROM class_pupils WHERE id = ?`).bind(id).first<PupilRow>();
  if (!p || !(await keyMatches(key, p.key_hash))) throw gone();
  return p;
}

export async function putMe(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await ensureClasses(env);
  const { id, key, body } = await readKeyed(request);
  await limitBy(env, "p:" + id);
  const p = await ownPlace(env, id, key);
  const c = await classOf(env, p.class_id);
  if (!c) throw gone();
  const at = nowIso();
  const writes = [env.DB.prepare(`UPDATE classes SET visited_at = ? WHERE id = ?`).bind(at, c.id)];
  if (body.summary !== undefined) {
    const s = checkSummary(body.summary, CLASS_FIELDS);
    if (!s) throw new HttpError(422, "bad_summary", "A class keeps only lessons passed, speed, accuracy, minutes this week and the weakest keys.");
    writes.push(env.DB.prepare(`UPDATE class_pupils SET summary = ?, week = ?, at = ? WHERE id = ?`).bind(JSON.stringify(s), weekOf(), at, id));
  }
  await env.DB.batch(writes);
  return json({ name: c.name, me: p.name, work: workOf(c) }, request, env, { headers: { "Cache-Control": "no-store" } });
}

export async function leave(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await ensureClasses(env);
  const { id, key } = await readKeyed(request);
  await limitBy(env, "p:" + id);
  await ownPlace(env, id, key);
  await env.DB.prepare(`DELETE FROM class_pupils WHERE id = ?`).bind(id).run();
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store", ...corsHeaders(request, env) } });
}

/* The hourly sweep (sweep.ts): a class nobody has visited for KEEP_DAYS
   days, with its pupils, a few at a time. */
export async function sweepClasses(env: Env, limit: number): Promise<number> {
  await ensureClasses(env);
  const cutoff = new Date(Date.now() - KEEP_DAYS * DAY_MS).toISOString();
  const old = await env.DB.prepare(`SELECT id FROM classes WHERE visited_at < ? LIMIT ?`).bind(cutoff, limit).all<{ id: string }>();
  const ids = (old.results ?? []).map((r) => r.id);
  if (!ids.length) return 0;
  const q = ids.map(() => "?").join(", ");
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM class_pupils WHERE class_id IN (${q})`).bind(...ids),
    env.DB.prepare(`DELETE FROM classes WHERE id IN (${q})`).bind(...ids),
  ]);
  return ids.length;
}
