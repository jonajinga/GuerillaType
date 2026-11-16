import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso, randomToken } from "../crypto.js";
import { limitUser, readJsonObject } from "./common.js";
import { picturesFor } from "./pictures.js";
import { groupOf, notFound, notOwner, weekOf } from "./groups.js";
import type { Env } from "../env.js";

/* Group reading schedules (release 66; plans/social.md, section 6, and
   plans/boards.md, "Release 66, group reading schedules").

   An option on typing a book together, for a whole group. The person
   who made a group picks a book of the library, and the first chapter
   opens this week or next; a new chapter opens every Monday at 00:00
   UTC (66.1 A), the same week the groups already use (groups.ts,
   weekOf). Chapters that have opened stay open, so a member who falls
   behind is only further back on the bar (66.2 A).

   Each member's own device says how far they have typed in the book:
   the furthest chapter reached, and whether they typed it to its end
   (PUT /groups/reading/progress, sent after a run of the book and when
   the Reading together page opens). Only the members of the group see
   it, as "Chapter N of M" and a bar for each (66.4 A), and among them
   nobody either has blocked. Nothing here sends anything to anyone: no
   notice, no message.

   When every member of the group at that moment has typed the book to
   its end, the group earns its mark: the reading is kept with the date,
   its progress is deleted, and the maker may start another. A member
   who leaves does not hold the group back (66.3 A): their progress goes
   with them, and the rest can finish without them.

   One reading open at a time in a group, and it needs two members, as a
   race does. The maker may stop it, which deletes it with its progress.
   Closing the group deletes its readings and its marks. */

export const MAX_CHAPTERS = 1000;   // the library's longest book has 929
const MAX_CHAPTER = 9999;           // as books together (together.ts)
export const MAX_MARKS = 20;        // marks a group's page lists, latest first
const BOOK_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;
const WEEK_MS = 7 * DAY_MS;

interface ReadingRow {
  id: string; group_id: string; book: string; chapters: number; starts: string;
  created_at: string; finished_at: string | null;
}

/* The Monday `n` weeks after the Monday `monday`, as YYYY-MM-DD. */
export function addWeeks(monday: string, n: number): string {
  return new Date(Date.parse(monday + "T00:00:00Z") + n * WEEK_MS).toISOString().slice(0, 10);
}

/* Where a schedule stands at `ms`: the week it is in (0 before its
   first Monday, then 1, 2, ...; it keeps counting after the last
   chapter), how many chapters are open, the Monday the next one opens
   (null once all are open) and the Monday the last one opens. */
export function scheduleAt(starts: string, chapters: number, ms = Date.now()) {
  const week = Math.max(0, Math.floor((Date.parse(weekOf(ms) + "T00:00:00Z") - Date.parse(starts + "T00:00:00Z")) / WEEK_MS) + 1);
  const open = Math.min(week, chapters);
  return {
    week,
    open,
    next: open < chapters ? addWeeks(starts, open) : null,
    last: addWeeks(starts, chapters - 1),
  };
}

async function openReading(env: Env, groupId: string): Promise<ReadingRow | null> {
  return env.DB.prepare(`SELECT * FROM group_readings WHERE group_id = ? AND finished_at IS NULL`)
    .bind(groupId).first<ReadingRow>();
}

/* The group earns its mark once every member it has now has typed the
   book to its end. True when this call gave it. */
export async function finishIfAll(env: Env, readingId: string): Promise<boolean> {
  const r = await env.DB.prepare(
    `UPDATE group_readings SET finished_at = ?
      WHERE id = ? AND finished_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM group_members m
                         WHERE m.group_id = group_readings.group_id AND m.joined = 1
                           AND NOT EXISTS (SELECT 1 FROM group_reading_progress p
                                            WHERE p.reading_id = group_readings.id AND p.user_id = m.user_id AND p.done = 1))`,
  ).bind(nowIso(), readingId).run();
  if (!r.meta.changes) return false;
  await env.DB.prepare(`DELETE FROM group_reading_progress WHERE reading_id = ?`).bind(readingId).run();
  return true;
}

/* An open reading as `viewer` may see it: where the schedule stands and
   each member's place, you first and then by handle, so the order says
   nothing about who is ahead. `ch` is the chapter reached, from 0, or
   null before their device has said; `done` whether they typed the
   book to its end. */
export async function readingView(env: Env, r: ReadingRow, viewer: string, ms = Date.now()) {
  const { results } = await env.DB.prepare(
    `SELECT u.id, u.handle, p.ch, p.done
       FROM group_members m
       JOIN users u ON u.id = m.user_id
       LEFT JOIN group_reading_progress p ON p.reading_id = ? AND p.user_id = m.user_id
      WHERE m.group_id = ? AND m.joined = 1
        AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ? AND b.blocked_id = m.user_id)
                                                  OR (b.user_id = m.user_id AND b.blocked_id = ?))`,
  ).bind(r.id, r.group_id, viewer, viewer).all<{ id: string; handle: string; ch: number | null; done: number | null }>();
  const rows = results ?? [];
  const pics = await picturesFor(env, viewer, rows.map((p) => p.handle));
  const members = rows.map((p) => ({
    handle: p.handle,
    pic: pics.get(p.handle) ?? null,
    ch: p.ch ?? null,
    done: !!p.done,
    me: p.id === viewer,
  }));
  members.sort((a, b) => (a.me ? -1 : b.me ? 1 : a.handle < b.handle ? -1 : a.handle > b.handle ? 1 : 0));
  return {
    id: r.id,
    book: r.book,
    chapters: r.chapters,
    starts: r.starts,
    ...scheduleAt(r.starts, r.chapters, ms),
    members,
  };
}

/* The marks a group has earned, latest first: { book, at }. */
async function marksOf(env: Env, groupId: string) {
  const { results } = await env.DB.prepare(
    `SELECT book, finished_at AS at FROM group_readings WHERE group_id = ? AND finished_at IS NOT NULL ORDER BY finished_at DESC LIMIT ?`,
  ).bind(groupId, MAX_MARKS).all<{ book: string; at: string }>();
  return results ?? [];
}

/* GET /groups/readings -> { readings: [{ group: { id, name, mine, size }, reading, marks }] }

   One entry for each group you are in, in the order the groups were
   made: `reading`, its open reading as readingView has it, or null, and
   `marks`, the books it finished together. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const { results } = await env.DB.prepare(
    `SELECT g.id, g.name, g.owner_id,
            (SELECT COUNT(*) FROM group_members x WHERE x.group_id = g.id AND x.joined = 1) AS size
       FROM group_members m JOIN friend_groups g ON g.id = m.group_id
      WHERE m.user_id = ? AND m.joined = 1
      ORDER BY g.created_at`,
  ).bind(user.id).all<{ id: string; name: string; owner_id: string; size: number }>();
  const readings = [];
  for (const g of results ?? []) {
    let r = await openReading(env, g.id);
    /* A member who left, or was removed, may have been the last one
       still reading: the rest finish without them (66.3 A). */
    if (r && (await finishIfAll(env, r.id))) r = null;
    readings.push({
      group: { id: g.id, name: g.name, mine: g.owner_id === user.id, size: g.size },
      reading: r ? await readingView(env, r, user.id) : null,
      marks: await marksOf(env, g.id),
    });
  }
  return json({ readings }, request, env);
}

/* POST /groups/:id/reading { book, chapters, starts } -> the reading, as
   readingView has it: the maker starts one. `starts` is this week's
   Monday or next week's, as YYYY-MM-DD in UTC. `chapters` is the book's
   number of chapters, which the maker's browser read from the book. */
export async function start(request: Request, env: Env, ctx: ExecutionContext, groupId: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 512, "Too much to send.");
  const g = await groupOf(env, groupId);
  if (!g) throw notFound();
  if (g.owner_id !== user.id) throw notOwner();
  if (typeof body.book !== "string" || !BOOK_ID.test(body.book)) throw new HttpError(400, "bad_book", "That is not a book of the library.");
  const chapters = body.chapters;
  if (typeof chapters !== "number" || !Number.isInteger(chapters) || chapters < 1 || chapters > MAX_CHAPTERS) {
    throw new HttpError(400, "bad_chapters", "That book's chapters could not be counted.");
  }
  const thisWeek = weekOf();
  if (body.starts !== thisWeek && body.starts !== addWeeks(thisWeek, 1)) {
    throw new HttpError(400, "bad_start", "The first chapter opens this week or next. Choose again.");
  }
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM group_members WHERE group_id = ? AND joined = 1`)
    .bind(groupId).first<{ n: number }>();
  if ((n?.n ?? 0) < 2) throw new HttpError(409, "alone", "Reading together needs two people. Invite a friend first.");
  if (await openReading(env, groupId)) throw new HttpError(409, "open", "This group is already reading a book.");
  const id = randomToken(12);
  await env.DB.prepare(
    `INSERT INTO group_readings (id, group_id, starter_id, book, chapters, starts, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).bind(id, groupId, user.id, body.book, chapters, body.starts, nowIso()).run();
  const r = (await env.DB.prepare(`SELECT * FROM group_readings WHERE id = ?`).bind(id).first<ReadingRow>())!;
  return json(await readingView(env, r, user.id), request, env);
}

/* DELETE /groups/:id/reading -> { ok } (idempotent): the maker stops the
   open reading, which deletes it and everyone's progress in it. The
   group's marks stay. */
export async function stop(request: Request, env: Env, ctx: ExecutionContext, groupId: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const g = await groupOf(env, groupId);
  if (!g) throw notFound();
  if (g.owner_id !== user.id) throw notOwner();
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM group_reading_progress WHERE reading_id IN (SELECT id FROM group_readings WHERE group_id = ? AND finished_at IS NULL)`).bind(groupId),
    env.DB.prepare(`DELETE FROM group_readings WHERE group_id = ? AND finished_at IS NULL`).bind(groupId),
  ]);
  return json({ ok: true }, request, env);
}

/* PUT /groups/reading/progress { book, ch, done } -> { ok, kept }: how
   far this person has typed in a book, from their own device, for every
   open reading of that book in a group they are in. Kept only there. A
   place never moves back: the furthest chapter and a book once typed to
   its end stand. */
export async function putProgress(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  const ch = body.ch;
  if (typeof body.book !== "string" || !BOOK_ID.test(body.book)) throw new HttpError(400, "bad_book", "That is not a book of the library.");
  if (typeof ch !== "number" || !Number.isInteger(ch) || ch < 0 || ch > MAX_CHAPTER) throw new HttpError(400, "bad_chapter", "That is not a chapter.");
  if (body.done !== undefined && typeof body.done !== "boolean") throw new HttpError(400, "bad_done", "That is not a yes or a no.");
  const { results } = await env.DB.prepare(
    `SELECT r.id FROM group_readings r
       JOIN group_members m ON m.group_id = r.group_id AND m.user_id = ? AND m.joined = 1
      WHERE r.book = ? AND r.finished_at IS NULL`,
  ).bind(user.id, body.book).all<{ id: string }>();
  const ids = (results ?? []).map((r) => r.id);
  if (!ids.length) return json({ ok: true, kept: false }, request, env);
  const at = nowIso();
  const done = body.done === true ? 1 : 0;
  await env.DB.batch(ids.map((id) => env.DB.prepare(
    `INSERT INTO group_reading_progress (reading_id, user_id, ch, done, at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (reading_id, user_id) DO UPDATE SET ch = MAX(ch, excluded.ch), done = MAX(done, excluded.done), at = excluded.at`,
  ).bind(id, user.id, ch, done, at)));
  for (const id of ids) await finishIfAll(env, id);
  return json({ ok: true, kept: true }, request, env);
}
