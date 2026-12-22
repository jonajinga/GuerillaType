import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { nowIso, randomToken } from "../crypto.js";
import type { Env } from "../env.js";
import { cacheHeaders, limitClient, readJsonObject } from "../social/common.js";
import { deskRow, isSecurityRow, parseFields, requireOwner } from "../messages/routes.js";
import {
  BOARDS, STATUSES, TITLE_MAX, SUMMARY_MAX, RESPONSE_MAX, UPDATE_MAX, CHANGELOG_RE,
  SIZES, NOTES_MAX, ESTIMATE_RE, estimatePassed, estimateShown,
  boardAllowed, cleanLabels, cleanText,
} from "../../../../src/assets/js/board/fields.js";
import { countsFor, deskExtras, mergedInto, notify, shown, shownPost } from "./votes.js";

/* The board (release 47; plans/board.md, release 47, and plans/boards.md,
   "Release 47").

   Ideas, Problems and Things to type, published by the owner from the
   desk. A post is the owner's: a title and a summary in his words, or in
   the sender's when the sender ticked "You may publish this on the
   board", with its board, status and labels (fixed lists, src/assets/js/
   board/fields.js), his response at the top, and his dated updates.

   The rules, each with a test in test/board.test.ts:
   - only the owner (OWNER_ACCOUNT) publishes, edits or takes a post down;
     every desk route answers 404 to anyone else, as the messages' do;
   - a post never carries who sent the message behind it: the public
     answer is built field by field (publicPost) and holds no message,
     reference, account or handle;
   - a message about security or privacy, by the sender's box or the
     owner's mark, is never published, and marking one takes down any
     post made from it;
   - the board, the status and the labels come from the fixed lists;
     Not planned always comes with a reason (the response), and Live
     names its What's new entry;
   - nothing is public until the owner publishes it;
   - the owner's size and private notes (release 50) never leave the
     desk's routes; his rough estimate is public only while its month is
     to come, and never on a post that is Live or Not planned.

   GET /board and GET /board/:n are public, carry no cookie and nothing
   about the visitor, and are what the board's pages and the build's copy
   (src/_data/boardPosts.js) read. */

export const MAX_POSTS = 500;
const MAX_UPDATES = 50;
const N_RE = /^[1-9]\d{0,8}$/;

type PostRow = {
  id: number; board: string; title: string; summary: string; status: string; labels: string;
  response: string | null; response_at: string | null; changelog: string | null; from_sender: number;
  message_id: string | null; user_id: string | null; created_at: string; updated_at: string;
  estimate?: string | null;
};
type PrivateRow = { post_id: number; size: string | null; notes: string | null; at: string };
type UpdateRow = { id: string; post_id: number; status: string | null; body: string | null; at: string };

const noPost = () => new HttpError(404, "no_post", "That post is not on the board. It may have been taken down.");
const has = (o: object, k: unknown) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);

const labelsOf = (row: PostRow): string[] => {
  try { const v = JSON.parse(row.labels); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
};

/* What anyone may read: these fields and nothing else. The counts never
   say who: votes and follows from 1 (release 92), the asks from 10
   (release 48). */
function publicPost(row: PostRow, updates: UpdateRow[], counts?: { votes: number; followers: number; asks: number }) {
  return {
    votes: shownPost(counts?.votes),
    followers: shownPost(counts?.followers),
    asks: shown(counts?.asks),
    n: row.id,
    board: row.board,
    title: row.title,
    summary: row.summary,
    status: row.status,
    labels: labelsOf(row),
    response: row.response,
    responseAt: row.response_at,
    changelog: row.status === "live" ? row.changelog : null,
    /* Release 50: the owner's rough estimate, only while it is to come
       (50.5 A). The size and the notes are never here: they live in a
       table of their own, which only the desk reads. */
    estimate: estimateShown(row.estimate, row.status, new Date(), true) ? row.estimate : null,
    at: row.created_at,
    updated: row.updated_at,
    updates: updates.map((u) => ({ at: u.at, status: u.status, body: u.body })),
  };
}

async function updatesFor(env: Env, ids: number[]): Promise<Map<number, UpdateRow[]>> {
  const out = new Map<number, UpdateRow[]>();
  if (!ids.length) return out;
  /* The numbers go as one value: D1 takes at most 100 in a query, and the
     board holds up to MAX_POSTS (release 613). */
  const r = await env.DB.prepare(
    `SELECT * FROM board_updates WHERE post_id IN (SELECT value FROM json_each(?)) ORDER BY at DESC, rowid DESC`,
  ).bind(JSON.stringify(ids)).all<UpdateRow>();
  for (const u of r.results ?? []) {
    const list = out.get(u.post_id) ?? [];
    list.push(u);
    out.set(u.post_id, list);
  }
  return out;
}

async function postRow(env: Env, n: string | number): Promise<PostRow> {
  const s = String(n);
  if (!N_RE.test(s)) throw noPost();
  const row = await env.DB.prepare(`SELECT * FROM board_posts WHERE id = ?`).bind(Number(s)).first<PostRow>();
  if (!row) throw noPost();
  return row;
}

/* ------------------------------------------------------------ the public */

/* GET /board -> { posts }, newest first, each with its updates. */
export async function list(request: Request, env: Env): Promise<Response> {
  await limitClient(env, request);
  const r = await env.DB.prepare(`SELECT * FROM board_posts ORDER BY created_at DESC, id DESC LIMIT ?`).bind(MAX_POSTS).all<PostRow>();
  const rows = r.results ?? [];
  const ids = rows.map((p) => p.id);
  const [ups, counts] = await Promise.all([updatesFor(env, ids), countsFor(env, ids)]);
  return json({ posts: rows.map((p) => publicPost(p, ups.get(p.id) ?? [], counts.get(p.id))) }, request, env, { headers: cacheHeaders(false) });
}

/* GET /board/:n -> { post }, or { merged: <n> } for a post merged into
   another (release 48), whose page then leads there. */
export async function get(request: Request, env: Env, n: string): Promise<Response> {
  await limitClient(env, request);
  const into = await mergedInto(env, n);
  if (into) return json({ merged: into }, request, env, { headers: cacheHeaders(false) });
  const row = await postRow(env, n);
  const [ups, counts] = await Promise.all([updatesFor(env, [row.id]), countsFor(env, [row.id])]);
  return json({ post: publicPost(row, ups.get(row.id) ?? [], counts.get(row.id)) }, request, env, { headers: cacheHeaders(false) });
}

/* What the sender's own thread shows of the post made from it: its
   number, title and status, and its dated changes (plans/board.md: the
   sender sees "Published as: ..." and every later status change). */
export async function postOfMessage(env: Env, messageId: string) {
  const row = await env.DB.prepare(`SELECT * FROM board_posts WHERE message_id = ?`).bind(messageId).first<PostRow>();
  if (!row) return null;
  const ups = (await updatesFor(env, [row.id])).get(row.id) ?? [];
  return { n: row.id, title: row.title, status: row.status, board: row.board, updates: ups.map((u) => ({ at: u.at, status: u.status, body: u.body })) };
}

/* -------------------------------------------------------------- the desk */

type Fields = { board: string; title: string; summary: string; status: string; labels: string[]; response: string | null; changelog: string | null };

/* A post as the desk sent it, every field checked against its list. */
function cleanPost(body: Record<string, unknown>): Fields {
  const bad = (m: string) => new HttpError(400, "bad_post", m);
  if (!has(BOARDS, body.board)) throw bad("Choose a board: Ideas, Problems or Things to type.");
  if (!has(STATUSES, body.status)) throw bad("Choose a status.");
  const title = cleanText(body.title, TITLE_MAX);
  if (!title) throw bad(`Write a title of at most ${TITLE_MAX} characters.`);
  const summary = cleanText(body.summary, SUMMARY_MAX);
  if (!summary) throw bad(`Write a summary of at most ${SUMMARY_MAX.toLocaleString("en-US")} characters.`);
  const labels = cleanLabels(body.labels ?? []);
  if (!labels) throw bad("Choose at most four labels, from What's new's.");
  let response: string | null = null;
  if (typeof body.response === "string" && body.response.trim()) {
    response = cleanText(body.response, RESPONSE_MAX);
    if (!response) throw bad(`A response can be at most ${RESPONSE_MAX.toLocaleString("en-US")} characters.`);
  }
  const status = body.status as string;
  if (status === "not_planned" && !response) throw bad("Not planned needs a reason: write it as your response.");
  let changelog: string | null = null;
  if (status === "live") {
    if (typeof body.changelog !== "string" || !CHANGELOG_RE.test(body.changelog)) throw bad("Live needs its What's new entry.");
    changelog = body.changelog;
  }
  return { board: body.board as string, title, summary, status, labels, response, changelog };
}

async function deskPost(env: Env, row: PostRow) {
  const ups = (await updatesFor(env, [row.id])).get(row.id) ?? [];
  let message: { id: string; ref: string } | null = null;
  if (row.message_id) {
    const m = await env.DB.prepare(`SELECT id, ref FROM messages WHERE id = ?`).bind(row.message_id).first<{ id: string; ref: string }>();
    if (m) message = { id: m.id, ref: m.ref };
  }
  /* The owner sees the exact counts and the asks (release 48), and his
     own size, notes and estimate as set, even one whose month has passed
     (release 50). */
  const arch = await env.DB.prepare(`SELECT 1 FROM board_archive WHERE post_id = ?`).bind(row.id).first();
  return {
    ...publicPost(row, ups), changelog: row.changelog, message, fromSender: !!row.from_sender, ...(await deskExtras(env, row.id)),
    plan: await planOf(env, row),
    /* Release 77: archived on the desk, which only the desk reads. */
    archived: !!arch,
  };
}

async function planOf(env: Env, row: PostRow) {
  const p = await env.DB.prepare(`SELECT * FROM board_private WHERE post_id = ?`).bind(row.id).first<PrivateRow>();
  const estimate = row.estimate && ESTIMATE_RE.test(row.estimate) ? row.estimate : null;
  return { size: p?.size ?? null, notes: p?.notes ?? "", estimate, estimatePassed: estimatePassed(estimate, new Date(), true) };
}

/* GET /desk/board -> { posts }: every post, newest first, with the
   message each came from, for the owner only. */
export async function deskList(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  const r = await env.DB.prepare(
    `SELECT p.*, m.ref AS ref FROM board_posts p LEFT JOIN messages m ON m.id = p.message_id ORDER BY p.created_at DESC, p.id DESC LIMIT ?`,
  ).bind(MAX_POSTS).all<PostRow & { ref: string | null }>();
  const rows = r.results ?? [];
  /* The owner's priorities (release 50): the exact counts, his size and
     his estimate, so the desk can sort by votes, asks, age and size, and
     mark a post whose estimate has passed (50.5 A). Never the notes. */
  const ids = rows.map((p) => p.id);
  const counts = await countsFor(env, ids);
  const sizes = new Map<number, string | null>();
  for (let i = 0; i < ids.length; i += 90) {
    const part = ids.slice(i, i + 90);
    const s = await env.DB.prepare(`SELECT post_id, size FROM board_private WHERE post_id IN (${part.map(() => "?").join(",")})`)
      .bind(...part).all<{ post_id: number; size: string | null }>();
    for (const x of s.results ?? []) sizes.set(x.post_id, x.size);
  }
  /* Release 77: the posts archived on the desk, for its Archived filter. */
  const archived = new Set(((await env.DB.prepare(`SELECT post_id FROM board_archive`).all<{ post_id: number }>()).results ?? []).map((x) => x.post_id));
  const now = new Date();
  return json({
    posts: rows.map((p) => ({
      archived: archived.has(p.id),
      n: p.id, board: p.board, title: p.title, status: p.status, labels: labelsOf(p), at: p.created_at, updated: p.updated_at,
      message: p.message_id && p.ref ? { id: p.message_id, ref: p.ref } : null,
      votes: counts.get(p.id)?.votes ?? 0, asks: counts.get(p.id)?.asks ?? 0,
      /* Release 190: whether the owner has written a response, for Today's "votes and no response". */
      responded: !!(p.response && p.response.trim()),
      size: sizes.get(p.id) ?? null,
      estimate: p.estimate && ESTIMATE_RE.test(p.estimate) ? p.estimate : null,
      estimatePassed: estimatePassed(p.estimate, now, true) && p.status !== "live" && p.status !== "not_planned",
    })),
  }, request, env);
}

/* GET /desk/board/:n -> { post } */
export async function deskGet(request: Request, env: Env, ctx: ExecutionContext, n: string): Promise<Response> {
  await requireOwner(request, env, ctx);
  return json({ post: await deskPost(env, await postRow(env, n)) }, request, env);
}

/* POST /desk/board { board, title, summary, status, labels, response?,
   changelog?, message?, fromSender? } -> { post }

   A post of the owner's own, or, with `message`, one made from a message
   on the desk: never from one about security or privacy, at most one
   for each message, and in the sender's words (`fromSender`) only when
   the sender allowed it. */
export async function deskCreate(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 16 * 1024, "That post is too long.");
  const f = cleanPost(body);
  let messageId: string | null = null, userId: string | null = null, fromSender = false;
  if (body.message !== undefined && body.message !== null) {
    if (typeof body.message !== "string") throw new HttpError(400, "bad_post", "That message is not here.");
    const row = await deskRow(env, body.message);
    if (isSecurityRow(row)) throw new HttpError(409, "security", "A message about security or privacy is never published.");
    if (await env.DB.prepare(`SELECT 1 FROM board_posts WHERE message_id = ?`).bind(row.id).first()) {
      throw new HttpError(409, "already", "This message is already on the board.");
    }
    /* A message the owner added to a post as an ask (release 48) is
       counted there; it does not also become a post of its own. */
    if (await env.DB.prepare(`SELECT 1 FROM board_asks WHERE message_id = ?`).bind(row.id).first()) {
      throw new HttpError(409, "already", "This message already asks for a post on the board.");
    }
    fromSender = body.fromSender === true;
    if (fromSender && !boardAllowed(parseFields(row))) {
      throw new HttpError(409, "not_allowed", "The sender did not tick the box that allows their words on the board.");
    }
    messageId = row.id;
    userId = fromSender ? row.user_id : null;
  } else if (body.fromSender === true) {
    throw new HttpError(400, "bad_post", "A post of your own is in your words.");
  }
  const at = nowIso();
  const created = await env.DB.prepare(
    `INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
  ).bind(f.board, f.title, f.summary, f.status, JSON.stringify(f.labels), f.response, f.response ? at : null, f.changelog,
    fromSender ? 1 : 0, messageId, userId, at, at).first<PostRow>();
  await env.DB.prepare(`INSERT INTO board_updates (id, post_id, status, body, at) VALUES (?, ?, ?, NULL, ?)`)
    .bind(randomToken(12), created!.id, f.status, at).run();
  return json({ post: await deskPost(env, (await postRow(env, created!.id))) }, request, env);
}

/* PUT /desk/board/:n { board, title, summary, status, labels, response?,
   changelog? } -> { post }: the owner edits a post. A new status adds a
   dated line under it; a new response takes today's date. */
export async function deskEdit(request: Request, env: Env, ctx: ExecutionContext, n: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const owner = await requireOwner(request, env, ctx);
  const row = await postRow(env, n);
  const f = cleanPost(await readJsonObject(request, 16 * 1024, "That post is too long."));
  const at = nowIso();
  const responseAt = f.response === row.response ? row.response_at : f.response ? at : null;
  const steps = [
    env.DB.prepare(
      `UPDATE board_posts SET board = ?, title = ?, summary = ?, status = ?, labels = ?, response = ?, response_at = ?, changelog = ?, updated_at = ? WHERE id = ?`,
    ).bind(f.board, f.title, f.summary, f.status, JSON.stringify(f.labels), f.response, responseAt, f.changelog, at, row.id),
  ];
  if (f.status !== row.status) {
    steps.push(env.DB.prepare(`INSERT INTO board_updates (id, post_id, status, body, at) VALUES (?, ?, ?, NULL, ?)`).bind(randomToken(12), row.id, f.status, at));
  }
  await env.DB.batch(steps);
  /* A new status reaches the post's followers and senders (release 48). */
  if (f.status !== row.status) await notify(env, { id: row.id, title: f.title }, owner, { status: f.status });
  return json({ post: await deskPost(env, await postRow(env, row.id)) }, request, env);
}

/* POST /desk/board/:n/updates { text } -> { post }: a dated update. */
export async function deskUpdate(request: Request, env: Env, ctx: ExecutionContext, n: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const owner = await requireOwner(request, env, ctx);
  const row = await postRow(env, n);
  const body = await readJsonObject(request, 16 * 1024, "That update is too long.");
  const text = cleanText(body.text, UPDATE_MAX);
  if (!text) throw new HttpError(400, "bad_update", `Write an update of at most ${UPDATE_MAX.toLocaleString("en-US")} characters.`);
  const count = await env.DB.prepare(`SELECT COUNT(*) AS n FROM board_updates WHERE post_id = ?`).bind(row.id).first<{ n: number }>();
  if ((count?.n ?? 0) >= MAX_UPDATES) throw new HttpError(409, "full", "This post has as many updates as it can hold.");
  const at = nowIso();
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO board_updates (id, post_id, status, body, at) VALUES (?, ?, NULL, ?, ?)`).bind(randomToken(12), row.id, text, at),
    env.DB.prepare(`UPDATE board_posts SET updated_at = ? WHERE id = ?`).bind(at, row.id),
  ]);
  await notify(env, { id: row.id, title: row.title }, owner, { update: true });
  return json({ post: await deskPost(env, await postRow(env, row.id)) }, request, env);
}

/* PUT /desk/board/:n/plan { size, notes, estimate } -> { post }: the
   owner's priorities for a post (release 50). The size (small, medium,
   large or null) and the notes are private; the estimate ("YYYY-MM" or
   null) shows on the board and the roadmap while its month is to come.
   Nothing here notifies anyone. */
export async function deskPlan(request: Request, env: Env, ctx: ExecutionContext, n: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await postRow(env, n);
  const body = await readJsonObject(request, 16 * 1024, "Those notes are too long.");
  const bad = (m: string) => new HttpError(400, "bad_plan", m);
  const size = body.size === null || body.size === undefined || body.size === "" ? null : body.size;
  if (size !== null && !has(SIZES, size)) throw bad("Choose a size: small, medium or large.");
  let notes: string | null = null;
  if (typeof body.notes === "string" && body.notes.trim()) {
    notes = cleanText(body.notes, NOTES_MAX);
    if (!notes) throw bad(`Notes can be at most ${NOTES_MAX.toLocaleString("en-US")} characters.`);
  } else if (body.notes !== undefined && body.notes !== null && typeof body.notes !== "string") {
    throw bad("Notes are words.");
  }
  const estimate = body.estimate === null || body.estimate === undefined || body.estimate === "" ? null : body.estimate;
  if (estimate !== null && (typeof estimate !== "string" || !ESTIMATE_RE.test(estimate))) throw bad("Choose an estimate: this month or this quarter.");
  const at = nowIso();
  await env.DB.batch([
    env.DB.prepare(`UPDATE board_posts SET estimate = ? WHERE id = ?`).bind(estimate, row.id),
    size === null && notes === null
      ? env.DB.prepare(`DELETE FROM board_private WHERE post_id = ?`).bind(row.id)
      : env.DB.prepare(
        `INSERT INTO board_private (post_id, size, notes, at) VALUES (?, ?, ?, ?)
         ON CONFLICT(post_id) DO UPDATE SET size = excluded.size, notes = excluded.notes, at = excluded.at`,
      ).bind(row.id, size, notes, at),
  ]);
  return json({ post: await deskPost(env, await postRow(env, row.id)) }, request, env);
}

/* POST /desk/board/:n/archive -> { post }: out of the desk's board list
   into its Archived filter; DELETE puts it back (release 77, the owner's
   addition of 16 November 2026). The desk's own view only: the public
   board and the roadmap are unchanged, and nobody is told. */
export async function deskArchive(request: Request, env: Env, ctx: ExecutionContext, n: string, on: boolean): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await postRow(env, n);
  await (on
    ? env.DB.prepare(`INSERT INTO board_archive (post_id, at) VALUES (?, ?) ON CONFLICT(post_id) DO NOTHING`).bind(row.id, nowIso())
    : env.DB.prepare(`DELETE FROM board_archive WHERE post_id = ?`).bind(row.id)).run();
  return json({ post: await deskPost(env, await postRow(env, row.id)) }, request, env);
}

/* DELETE /desk/board/:n -> { ok }: taken down, with its updates. */
export async function deskDelete(request: Request, env: Env, ctx: ExecutionContext, n: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await postRow(env, n);
  await env.DB.prepare(`DELETE FROM board_posts WHERE id = ?`).bind(row.id).run();
  return json({ ok: true }, request, env);
}
