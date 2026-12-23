import { HttpError, assertTrustedOrigin, corsHeaders, json, readBodyCapped } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso, randomToken, sha256Hex, timingSafeEqual } from "../crypto.js";
import { generateGroupName, isGroupName } from "../auth/handle.js";
import { limitBy, limitUser, readJsonObject } from "./common.js";
import { clientKey } from "../auth/routes.js";
import { weekOf } from "./groups.js";
import type { Env } from "../env.js";
import {
  CLASS_FIELDS, CODE_DIGITS, CODE_LETTERS, KEEP_DAYS, KEY_RE, MAX_CLASSES, MAX_PUPILS, PUPIL_RE,
  checkSummary, checkWork, normalizeCode,
} from "../../../../src/assets/js/social/classes.js";
import { pieceOf } from "../../../../src/assets/js/social/class-pieces.js";
import { stageOf } from "../../../../src/assets/js/engine/course.js";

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
     GET    /classes/:id              { id, name, code, work, pupils: [{ id, name, summary }] }
     POST   /classes/:id/name         { name }: another name the site picks,
                                      or with { back } the one it had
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

/* The work for a pupil's or a member's own page. A page opened before
   there were pieces (social/class-pieces.js) knows only the older kinds
   and would show a card with no name, so unless the page says that it
   knows pieces, it is given the stage the piece is part of: its card
   reads right, and its first lesson not passed is the course's next. The
   work's id is the same, so nobody does it twice. */
export function workFor(row: WorkRow, request: Request) {
  const w = workOf(row), p = w && (w.work as { kind: string; piece?: number });
  if (!w || !p || p.kind !== "piece" || new URL(request.url).searchParams.has("pieces")) return w;
  const stage = stageOf(pieceOf(p.piece!)!.ids[0]!);
  return { ...w, work: { kind: "stage", stage: stage!.index + 1 } };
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

/* A new member of a room, under a name nobody else in it has, while it
   has a place: one statement, so that two who arrive in the same instant
   can neither share a name nor pass `max`. `row` is the member's other
   columns. The name they got, or null when the room is full. */
export async function addNamed(env: Env, table: string, column: string, roomId: string, max: number, row: Record<string, string | null>): Promise<string | null> {
  const cols = Object.keys(row);
  for (let i = 0; i < 8; i++) {
    const name = await freeName(env, table, column, roomId);
    /* RETURNING answers only for a row that was written. */
    const written = await env.DB.prepare(
      `INSERT INTO ${table} (${cols.join(", ")}, ${column}, name)
       SELECT ${cols.map(() => "?").join(", ")}, ?, ? WHERE (SELECT COUNT(*) FROM ${table} WHERE ${column} = ?) < ?
       ON CONFLICT DO NOTHING RETURNING name`,
    ).bind(...Object.values(row), roomId, name, roomId, max).first();
    if (written) return name;
    /* Nothing was written: the room filled, or someone drew that name first. */
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${column} = ?`).bind(roomId).first<{ n: number }>();
    if ((n?.n ?? 0) >= max) return null;
  }
  throw new HttpError(503, "busy", "A name could not be found. Try again.");
}

/* A visit is kept by its day, since the sweep counts in days (S.6 A):
   a page that reads every half minute writes the first time only. */
const visit = (env: Env, id: string, at = nowIso()) =>
  env.DB.prepare(`UPDATE classes SET visited_at = ? WHERE id = ? AND visited_at < ?`).bind(at, id, at.slice(0, 10));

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

/* A class sits down together: up to MAX_PUPILS browsers, often behind
   one address, each finding the class and then joining it, within a
   minute. One key passes 60 a minute, so no key here is asked to take
   more than a class needs:
     cj:<class>            joining, which MAX_PUPILS already bounds;
     cf:<class>:<0-3>      finding, spread at random over four keys, so a
                           class that presses Find twice still passes;
     cw:<address>:<0-3>    a code that matches nothing, apart from the
                           rest of the site's use of the address, about
                           240 a minute, so a class that mistypes does
                           not shut its school out.
   Once an address is refused a wrong code, every code from it is refused
   for a minute, a right one too, so that trying codes stops paying. A
   code is one of 23^3 x 8^4, about 50 million: 240 a minute is at most
   about 350,000 a day from one address, under 1% of them. A code that is
   found gives only a place under a name the site picks, which the
   teacher sees and can take out. The limiter and the hold count where
   the request lands, so these are sizes and not promises. */
const HOLD_MS = 60_000;
const held = new Map<string, number>();
export const spread = () => crypto.getRandomValues(new Uint8Array(1))[0]! & 3;

const addressOf = (request: Request) => clientKey(request.headers.get("CF-Connecting-IP"));
/* Refuses an address that is held (above). */
export function holdBack(request: Request): void {
  if ((held.get(addressOf(request)) ?? 0) > Date.now()) throw new HttpError(429, "rate_limited", "Too many requests. Try again shortly.");
}
/* Counts a code that matched nothing, and holds an address that goes on. */
export async function refuseCode(env: Env, request: Request): Promise<void> {
  const from = addressOf(request);
  try {
    await limitBy(env, `cw:${from}:${spread()}`);
  } catch (e) {
    /* Kept small: an old hold says nothing. */
    if (held.size >= 1000) held.clear();
    held.set(from, Date.now() + HOLD_MS);
    throw e;
  }
}

async function classByCode(env: Env, request: Request, body: Record<string, unknown>, step: "find" | "join"): Promise<ClassRow> {
  holdBack(request);
  const code = normalizeCode(body.code);
  const c = code ? await env.DB.prepare(`SELECT * FROM classes WHERE code = ?`).bind(code).first<ClassRow>() : null;
  if (!c) {
    await refuseCode(env, request);
    throw noClass();
  }
  await limitBy(env, step === "join" ? `cj:${c.id}` : `cf:${c.id}:${spread()}`);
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
  await visit(env, id).run();
  const rows = await env.DB.prepare(`SELECT id, name, summary, week FROM class_pupils WHERE class_id = ? ORDER BY name`)
    .bind(id).all<{ id: string; name: string; summary: string | null; week: string | null }>();
  const pupils = (rows.results ?? []).map((p) => ({ id: p.id, name: p.name, summary: summaryOf(p.summary, p.week) }));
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
  /* No body asks for another; Undo sends back the name it had, which is
     taken only if the site could have made it. */
  const bytes = await readBodyCapped(request, 128, "Too much to send.");
  let back: unknown;
  if (bytes.byteLength) {
    try { back = (JSON.parse(new TextDecoder().decode(bytes)) as { back?: unknown } | null)?.back; }
    catch { throw new HttpError(400, "bad_json", "The request body is not valid JSON."); }
  }
  if (back !== undefined && !isGroupName(back)) throw new HttpError(422, "bad_name", "The site picks a class's name. Choose Another name.");
  const name = isGroupName(back) ? back : generateGroupName();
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
  const c = await classByCode(env, request, await readJsonObject(request, 256, "Too much to send."), "find");
  return json({ name: c.name }, request, env);
}

export async function join(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await ensureClasses(env);
  const c = await classByCode(env, request, await readJsonObject(request, 256, "Too much to send."), "join");
  const pupil = randomToken(12);
  const key = randomToken(32);
  const at = nowIso();
  const me = await addNamed(env, "class_pupils", "class_id", c.id, MAX_PUPILS, { id: pupil, key_hash: await sha256Hex(key), joined_at: at });
  if (!me) throw new HttpError(409, "full", `A class holds up to ${MAX_PUPILS} pupils. Ask your teacher.`);
  await env.DB.prepare(`UPDATE classes SET visited_at = ? WHERE id = ?`).bind(at, c.id).run();
  return json({ pupil, key, name: c.name, me, work: workFor(c, request) }, request, env, { status: 201 });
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
  const writes = [visit(env, c.id, at)];
  if (body.summary !== undefined) {
    const s = checkSummary(body.summary, CLASS_FIELDS);
    if (!s) throw new HttpError(422, "bad_summary", "A class keeps only lessons passed, speed, accuracy, minutes this week and the weakest keys.");
    /* The same summary again (Practice opened, nothing typed since)
       writes nothing. */
    const text = JSON.stringify(s), week = weekOf();
    writes.push(env.DB.prepare(`UPDATE class_pupils SET summary = ?, week = ?, at = ? WHERE id = ? AND (summary IS NOT ? OR week IS NOT ?)`)
      .bind(text, week, at, id, text, week));
  }
  await env.DB.batch(writes);
  return json({ name: c.name, me: p.name, work: workFor(c, request) }, request, env, { headers: { "Cache-Control": "no-store" } });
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
