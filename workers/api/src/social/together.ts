import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { nowIso, randomToken } from "../crypto.js";
import { cleanPicture, limitUser, readJsonObject, userIdByHandle } from "./common.js";
import { areFriends, blockedEitherWay, putAsk, spendSend } from "./inbox.js";
import { bookProgressed } from "./shared.js";
import { pictureOf } from "./owner-picture.js";
import type { Env } from "../env.js";

/* Typing a book together (release 39; plans/boards.md, F10). On the
   site it is the Books together row on You, with a line on the book's
   page.

   Two friends and one of the site's books. One asks (one of the day's
   20 sends, Limits); the other joins or declines. Each one's own
   device reports the chapter it has reached in that book, and each
   sees the other's beside their own. Nothing else is kept: the book's
   id, the two accounts, two chapter numbers and the time. Either may
   leave, which deletes it. A pair whose two are no longer friends, or
   between whom there is a block, is left out and deleted when next
   read; a block deletes it at once (social/routes.ts). */

export const MAX_TOGETHER = 5;     // books together one person is in, asked or joined
const MAX_CHAPTER = 9999;
const BOOK_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;

type Row = {
  id: string; book: string; a_id: string; b_id: string; joined: number; a_ch: number | null; b_ch: number | null; at: string;
  a_whole_at: string | null; b_whole_at: string | null; a_done_at: string | null; b_done_at: string | null;
};

async function rowsOf(env: Env, userId: string): Promise<Row[]> {
  const r = await env.DB.prepare(
    `SELECT id, book, a_id, b_id, joined, a_ch, b_ch, at, a_whole_at, b_whole_at, a_done_at, b_done_at
       FROM book_pairs WHERE a_id = ? OR b_id = ? ORDER BY at DESC`,
  ).bind(userId, userId).all<Row>();
  return r.results ?? [];
}

/* GET /together -> { books: [{ id, book, with, pic, joined, asked, me, them, whole, done }] }

   `asked` is true for the one who asked; `me` and `them` are chapters,
   or null before a device has said. `whole` and `done` are your own
   times as last sent (release 62): the last whole chapter you finished
   and the whole book, or null. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const books = [];
  for (const r of await rowsOf(env, user.id)) {
    const mine = r.a_id === user.id;
    const them = mine ? r.b_id : r.a_id;
    if (!(await areFriends(env, user.id, them)) || (await blockedEitherWay(env, user.id, them))) {
      await env.DB.prepare(`DELETE FROM book_pairs WHERE id = ?`).bind(r.id).run();
      continue;
    }
    /* A friend, unblocked (checked above): their picture, always
       (release 41b, social/pictures.ts). */
    const h = await env.DB.prepare(
      `SELECT handle, COALESCE(pic, (SELECT p.pic FROM public_profiles p WHERE p.user_id = users.id)) AS pic FROM users WHERE id = ?`,
    ).bind(them).first<{ handle: string; pic: string | null }>();
    if (!h) continue;
    books.push({
      id: r.id, book: r.book, with: h.handle, pic: pictureOf(env, them, cleanPicture(h.pic)), joined: !!r.joined, asked: mine,
      me: mine ? r.a_ch : r.b_ch, them: mine ? r.b_ch : r.a_ch,
      whole: mine ? r.a_whole_at : r.b_whole_at, done: mine ? r.a_done_at : r.b_done_at,
    });
  }
  return json({ books }, request, env);
}

/* POST /together { book, to } -> { id }: ask a friend to type a book
   together. Asking again for the same book and friend answers with the
   one there is. */
export async function ask(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  if (typeof body.book !== "string" || !BOOK_ID.test(body.book)) throw new HttpError(400, "bad_book", "That is not a book of the library.");
  const target = typeof body.to === "string" ? await userIdByHandle(env, body.to) : null;
  if (!target || target === user.id || !(await areFriends(env, user.id, target)) || (await blockedEitherWay(env, user.id, target))) {
    throw new HttpError(404, "not_friend", "You can type a book together only with a friend.");
  }
  const there = await env.DB.prepare(
    `SELECT id FROM book_pairs WHERE book = ? AND ((a_id = ? AND b_id = ?) OR (a_id = ? AND b_id = ?))`,
  ).bind(body.book, user.id, target, target, user.id).first<{ id: string }>();
  if (there) return json({ id: there.id }, request, env);
  if ((await rowsOf(env, user.id)).length >= MAX_TOGETHER) {
    throw new HttpError(409, "too_many", `You can type up to ${MAX_TOGETHER} books together at a time. Leave one first.`);
  }
  await spendSend(env, user.id);
  const id = randomToken(12);
  await env.DB.prepare(`INSERT INTO book_pairs (id, book, a_id, b_id, joined, at) VALUES (?, ?, ?, ?, 0, ?)`)
    .bind(id, body.book, user.id, target, nowIso()).run();
  await putAsk(env, target, user.id, "book_ask", { book: body.book }, id);
  return json({ id }, request, env);
}

/* POST /together/:id/join -> { ok }: the friend who was asked joins. */
export async function join(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const r = await env.DB.prepare(`SELECT a_id, b_id, joined FROM book_pairs WHERE id = ?`).bind(id).first<Row>();
  if (!r || r.b_id !== user.id || (await blockedEitherWay(env, user.id, r.a_id))) {
    throw new HttpError(404, "not_found", "That book together is gone.");
  }
  if (!r.joined) {
    const joined = (await rowsOf(env, user.id)).filter((x) => x.joined || x.a_id === user.id).length;
    if (joined >= MAX_TOGETHER) throw new HttpError(409, "too_many", `You can type up to ${MAX_TOGETHER} books together at a time. Leave one first.`);
    await env.DB.prepare(`UPDATE book_pairs SET joined = 1, at = ? WHERE id = ?`).bind(nowIso(), id).run();
  }
  return json({ ok: true }, request, env);
}

/* DELETE /together/:id -> { ok } (idempotent): leave, decline or take
   back. It is deleted for both. */
export async function leave(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await env.DB.prepare(`DELETE FROM book_pairs WHERE id = ? AND (a_id = ? OR b_id = ?)`).bind(id, user.id, user.id).run();
  return json({ ok: true }, request, env);
}

/* A time a device sent for a whole chapter or book (release 62): an ISO
   time, not later than a few minutes from now, as the Worker writes it;
   null for none; undefined for anything else. */
const AHEAD_MS = 5 * 60 * 1000;
function timeOf(v: unknown): string | null | undefined {
  if (v === null || v === undefined) return null;
  if (typeof v !== "string" || v.length > 40) return undefined;
  const t = Date.parse(v);
  if (!Number.isFinite(t) || t > Date.now() + AHEAD_MS || t < Date.UTC(2020, 0, 1)) return undefined;
  return new Date(t).toISOString();
}

/* PUT /together/progress { book, ch, whole?, done? } -> { ok, kept }:
   the chapter this person has reached in a book, from their own device,
   for every pair of theirs on that book. Kept only where there is such
   a pair. Since release 62 it may carry `whole`, the time they last
   finished a whole chapter of it, and `done`, the time they finished
   every chapter, each an ISO time or null, which the shared achievements
   are judged from (shared.ts) once both have sent them. */
export async function putProgress(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 512, "Too much to save.");
  const ch = body.ch;
  if (typeof body.book !== "string" || !BOOK_ID.test(body.book)) throw new HttpError(400, "bad_book", "That is not a book of the library.");
  if (typeof ch !== "number" || !Number.isInteger(ch) || ch < 0 || ch > MAX_CHAPTER) throw new HttpError(400, "bad_chapter", "That is not a chapter.");
  /* An older site sends neither: what is kept stays as it is. */
  const sendsTimes = "whole" in body || "done" in body;
  const done = timeOf(body.done);
  let whole = timeOf(body.whole);
  if (whole === undefined || done === undefined) throw new HttpError(400, "bad_time", "That is not a time.");
  /* A whole book is a whole chapter too. */
  if (done && (!whole || whole < done)) whole = done;
  const r = await env.DB.batch(sendsTimes ? [
    env.DB.prepare(`UPDATE book_pairs SET a_ch = ?, a_whole_at = ?, a_done_at = ? WHERE book = ? AND a_id = ?`).bind(ch, whole, done, body.book, user.id),
    env.DB.prepare(`UPDATE book_pairs SET b_ch = ?, b_whole_at = ?, b_done_at = ? WHERE book = ? AND b_id = ?`).bind(ch, whole, done, body.book, user.id),
  ] : [
    env.DB.prepare(`UPDATE book_pairs SET a_ch = ? WHERE book = ? AND a_id = ?`).bind(ch, body.book, user.id),
    env.DB.prepare(`UPDATE book_pairs SET b_ch = ? WHERE book = ? AND b_id = ?`).bind(ch, body.book, user.id),
  ]);
  const kept = r.some((x) => (x.meta?.changes ?? 0) > 0);
  if (kept && sendsTimes) await bookProgressed(env, user.id, body.book);
  return json({ ok: true, kept }, request, env);
}
