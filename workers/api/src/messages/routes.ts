import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { reviewCount } from "../lb/review.js";
import { reportsCount } from "../lb/reported.js";
import { authenticate, requireUser } from "../auth/session.js";
import { clientKey } from "../auth/routes.js";
import { escapeHtml, sendMail } from "../auth/email.js";
import { DAY_MS, isoIn, nowIso, randomToken, sha256Hex, timingSafeEqual } from "../crypto.js";
import { isDev, isLoopbackRequest, type Env } from "../env.js";
import { cacheHeaders, limitClient, readJsonObject } from "../social/common.js";
import { putNotice } from "../social/inbox.js";
import { pushNotice } from "../push/send.js";
import {
  TOPICS, PUBLISHABLE, THREAD_CAP, POST_MAX, cleanFields, titleOf,
} from "../../../../src/assets/js/messages/fields.js";
import { boardAllowed, isSecurity } from "../../../../src/assets/js/board/fields.js";
import { postOfMessage } from "../board/routes.js";

/* Messages kept on the site (release 46; plans/board.md, release 46, and
   plans/boards.md, "Release 46").

   The contact form sends here. A message is kept exactly as sent, with a
   reference (M- and four random digits, so it says nothing of how many
   arrive), the sender's account if they were signed in, and a status:
   open, answered or closed. No IP address and nothing about the browser
   is kept.

   Who reads it:
   - the sender. Signed in, by their account (You, then Messages).
     Signed out, by a private key the browser keeps and the private link
     carries after its "#"; only the key's SHA-256 is stored, and a
     wrong key is answered as if there were no such message.
   - the owner, on the desk (/desk/), and nobody else. The Worker knows
     the owner by the account id in the OWNER_ACCOUNT secret; every desk
     route answers 404 to anyone else, signed in or not.

   A thread holds six entries at most: the first message and five more
   between the two (46.2). An owner's reply puts a notice in a signed-in
   sender's inbox, and marks the thread answered for anyone. The owner
   is told of each new message, and of each answer in a thread, at once,
   by one mail to OWNER_ALERT_TO through the sign-in mail service, which
   names the topic and the reference and links the desk, and never holds
   the words (46.8).

   Spam (46.7, 46.9): the form's hidden field, Cloudflare Turnstile (the
   challenge, checked here with TURNSTILE_SECRET), five messages a UTC
   day for each account and each browser, the MESSAGE_LIMIT limiter by
   client address, and the owner's rate-limiting rule on this address.

   Keeping (owner, 15 November 2026): a closed thread is deleted 180 days
   after it closed, and a signed-out sender's thread 180 days after its
   last visit (src/sweep.ts). The sender can delete a thread at any time,
   and Delete account deletes every one. Deleting a thread takes down
   what was published from it.

   The desk designed again (release 77; plans/boards.md, "Release 77,
   the desk designed again", the owner's notes): the owner may archive a
   thread, which takes it out of the Open, Answered and Closed lists into
   an Archived filter, and unarchive it. Nothing changes for the sender,
   nothing is deleted, and the keeping rules above are unchanged. The
   desk keeps when the owner last opened each thread, so it can count the
   new ones (GET /desk/count, and `desk` in GET /inbox/count for the
   owner alone), and the owner's account gets a notice in its inbox for
   each new message and each answer, beside the mail (kind "desk",
   social/inbox.ts).

   Reviews and thanks: the owner publishes them from the desk, with the
   name the sender gave, and only when the sender ticked the box. The
   reviews page and the thanks wall read them here (GET /published). */

export const CLOSED_KEEP_DAYS = 180;
export const UNVISITED_KEEP_DAYS = 180;
export const DAILY_MESSAGES = 5;
const DEFAULT_ALERT_DAILY_LIMIT = 10;
const MAX_BODY = 64 * 1024;
const MAX_KEYS = 50;
const ID_RE = /^[A-Za-z0-9_-]{8,40}$/;
const KEY_RE = /^[A-Za-z0-9_-]{20,64}$/;
const BROWSER_RE = /^[A-Za-z0-9_-]{16,64}$/;

type Row = {
  id: string; ref: string; topic: string; fields: string; user_id: string | null; key_hash: string | null;
  status: string; created_at: string; updated_at: string; visited_at: string; closed_at: string | null;
  security?: number;   // release 47 (migration 0027): the owner marked it as about security or privacy
  archived_at?: string | null;    // release 77 (migration 0048): the owner archived it on the desk
  owner_read_at?: string | null;  // release 77: when the owner last opened it on the desk
  site_release?: number | null;   // release 617 (migration 0110): the release of the page it was sent from
};
type Post = { by_owner: number; body: string; at: string };

/* ---------------------------------------------------------------- helpers */

async function limit(env: Env, request: Request): Promise<void> {
  if (!env.MESSAGE_LIMIT) return;
  const { success } = await env.MESSAGE_LIMIT.limit({ key: clientKey(request.headers.get("CF-Connecting-IP")) });
  if (!success) throw new HttpError(429, "rate_limited", "Too many at once. Try again in a minute.");
}

const gone = () => new HttpError(404, "not_found", "That message is not here. It may have been deleted.");

export const parseFields = (row: Row): Record<string, string> => {
  try { return JSON.parse(row.fields) ?? {}; } catch { return {}; }
};

/* About security or privacy, by the sender's box or the owner's mark on
   the desk (release 47, 47.4 A): never published, on the board or
   anywhere else. */
export const isSecurityRow = (row: Row): boolean => !!row.security || isSecurity(parseFields(row));

/* Today's count of messages for each key, or refuse. Each key's count
   only rises while it is under the limit, in one statement each. */
async function spendBudget(env: Env, keys: string[]): Promise<void> {
  const day = nowIso().slice(0, 10);
  const counts = await Promise.all(keys.map((k) => env.DB.prepare(`SELECT n FROM message_budget WHERE key = ? AND day = ?`).bind(k, day).first<{ n: number }>()));
  if (counts.some((c) => (c?.n ?? 0) >= DAILY_MESSAGES)) {
    throw new HttpError(429, "daily_limit", `You can send ${DAILY_MESSAGES} messages a day. Try again tomorrow.`);
  }
  await env.DB.batch(keys.map((k) => env.DB.prepare(
    `INSERT INTO message_budget (key, day, n) VALUES (?, ?, 1) ON CONFLICT (key, day) DO UPDATE SET n = n + 1`,
  ).bind(k, day)));
}

async function budgetKeys(userId: string | null, browser: unknown): Promise<string[]> {
  if (typeof browser !== "string" || !BROWSER_RE.test(browser)) {
    throw new HttpError(400, "bad_message", "This browser could not be counted. Reload the page and try again.");
  }
  const keys = ["b:" + (await sha256Hex(browser))];
  if (userId) keys.unshift("u:" + userId);
  return keys;
}

/* A reference no message alive holds: M- and four digits, and six once
   four keep colliding. */
async function newRef(env: Env): Promise<string> {
  const pick = (digits: number) => {
    const lo = 10 ** (digits - 1);
    const n = crypto.getRandomValues(new Uint32Array(1))[0]! % (9 * lo);
    return `M-${lo + n}`;
  };
  for (let i = 0; i < 12; i++) {
    const ref = pick(i < 8 ? 4 : 6);
    if (!(await env.DB.prepare(`SELECT 1 FROM messages WHERE ref = ?`).bind(ref).first())) return ref;
  }
  return `M-${randomToken(6)}`;
}

/* The spam challenge (46.7): Cloudflare Turnstile's token, checked once
   with the secret. Without the secret, a local Worker lets messages
   through so the gates and a local copy of the site can send; a deployed
   one refuses them all with 503, and the form falls back to the old form
   service (plans/board.md, release 46, Deploy order). */
async function passChallenge(env: Env, request: Request, token: unknown): Promise<void> {
  if (!env.TURNSTILE_SECRET) {
    if (isDev(env) && isLoopbackRequest(request)) return;
    console.error("[guerillatype-api] TURNSTILE_SECRET is not set; refusing new messages");
    throw new HttpError(503, "messages_unavailable", "Messages cannot be sent here yet.");
  }
  const refuse = () => new HttpError(400, "challenge", "The check that you are a person did not finish. Wait a moment, then press Send again.");
  if (typeof token !== "string" || !token || token.length > 4096) throw refuse();
  let ok = false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // No client address: the check works without it, and it is not ours to pass on.
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token }),
    });
    const out = (await res.json().catch(() => null)) as { success?: unknown } | null;
    ok = res.ok && !!out && out.success === true;
  } catch {
    throw new HttpError(503, "challenge_unavailable", "The check that you are a person could not be reached. Try again shortly.");
  }
  if (!ok) throw refuse();
}

/* The owner's alert (46.8): the topic, the reference and the desk's link,
   never the words. One mail at once for each new message and each
   answer, within a daily allowance of its own, and never a reason for
   the message to fail. */
export async function alertOwner(env: Env, request: Request, m: { id: string; ref: string; topic: string; answer: boolean }): Promise<void> {
  if (!env.OWNER_ALERT_TO) return;
  const name = (TOPICS as Record<string, { name: string }>)[m.topic]?.name ?? "Message";
  const subject = m.answer ? `GuerillaType: an answer in ${m.ref}` : `GuerillaType: new message ${m.ref}`;
  const link = `${env.APP_ORIGIN}/desk/#${m.id}`;
  const line = m.answer ? `${name}, ${m.ref}: the sender answered in the thread.` : `${name}, ${m.ref}.`;
  if (!env.RESEND_API_KEY) {
    if (isDev(env) && isLoopbackRequest(request)) console.log(`[guerillatype-api] owner alert: ${subject} ${link}`);
    else console.error("[guerillatype-api] RESEND_API_KEY is not set; no alert for", m.ref);
    return;
  }
  const configured = Number(env.ALERT_DAILY_LIMIT);
  const cap = Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_ALERT_DAILY_LIMIT;
  const room = await env.DB.prepare(
    `INSERT INTO alert_budget (day, sent) VALUES (?, 1)
     ON CONFLICT (day) DO UPDATE SET sent = sent + 1 WHERE sent < ?
     RETURNING sent`,
  ).bind(nowIso().slice(0, 10), cap).first<{ sent: number }>();
  if (!room) return;
  await sendMail(env, {
    to: env.OWNER_ALERT_TO,
    subject,
    text: `${line}\n\nOpen the desk: ${link}\n`,
    html: `<p>${escapeHtml(line)}</p><p><a href="${escapeHtml(link)}">Open the desk</a></p>`,
  });
}

/* The owner's account told on the site too (release 77): one notice in
   its inbox for each thread, which the newest message or answer
   replaces, and which opens the thread on the desk. Only when
   OWNER_ACCOUNT names an account that exists; never a reason for the
   message to fail. The notice holds the topic and the reference, never
   the words, as the mail does. */
export async function noticeOwner(env: Env, m: { id: string; ref: string; topic: string; answer: boolean }): Promise<void> {
  const owner = env.OWNER_ACCOUNT || "";
  if (!owner) return;
  const id = randomToken(12), data = { ref: m.ref, topic: m.topic, answer: m.answer };
  const [, made] = await env.DB.batch([
    env.DB.prepare(`DELETE FROM notices WHERE user_id = ? AND kind = 'desk' AND ref = ?`).bind(owner, m.id),
    env.DB.prepare(
      `INSERT INTO notices (id, user_id, from_id, kind, data, ref, at)
       SELECT ?, id, id, 'desk', ?, ?, ? FROM users WHERE id = ?`,
    ).bind(id, JSON.stringify(data), m.id, nowIso(), owner),
  ]);
  /* And on the owner's devices, when they turned notifications on
     (release 78, P.6 A): putNotice pushes every other kind; this one is
     written here, so it pushes here. Only when the notice was made. */
  if (made && made.meta && made.meta.changes) await pushNotice(env, { id, user_id: owner, from_id: owner, kind: "desk", data, ref: m.id });
}

const alertLater = (env: Env, request: Request, ctx: ExecutionContext, m: { id: string; ref: string; topic: string; answer: boolean }) => {
  ctx.waitUntil(alertOwner(env, request, m).catch((e) => console.error("[guerillatype-api] owner alert failed", e)));
  ctx.waitUntil(noticeOwner(env, m).catch((e) => console.error("[guerillatype-api] owner notice failed", e)));
};

async function postsOf(env: Env, id: string): Promise<Post[]> {
  const r = await env.DB.prepare(`SELECT by_owner, body, at FROM message_posts WHERE message_id = ? ORDER BY at, rowid`).bind(id).all<Post>();
  return r.results ?? [];
}

function summary(row: Row) {
  return { id: row.id, ref: row.ref, topic: row.topic, title: titleOf(row.topic, parseFields(row)), status: row.status, at: row.created_at, updated: row.updated_at };
}

/* New to the owner: never opened on the desk, or changed since (release
   77). UNREAD is the same rule in SQL. */
const isUnread = (row: Row) => !row.owner_read_at || row.owner_read_at < row.updated_at;
const UNREAD = `(m.owner_read_at IS NULL OR m.owner_read_at < m.updated_at)`;

function thread(row: Row, posts: Post[]) {
  return {
    ...summary(row),
    fields: parseFields(row),
    posts: posts.map((p) => ({ by: p.by_owner ? "owner" : "sender", body: p.body, at: p.at })),
    left: Math.max(0, THREAD_CAP - 1 - posts.length),
    account: !!row.user_id,
  };
}

/* The thread, and the board's post made from it, if there is one
   (release 47): "Published as", its status and its dated changes. */
async function threadWithPost(env: Env, row: Row, posts: Post[]) {
  return { ...thread(row, posts), post: await postOfMessage(env, row.id) };
}

const keyOf = (body: Record<string, unknown>) => (typeof body.key === "string" && KEY_RE.test(body.key) ? body.key : null);

/* A message its sender may open: by their account, or by its key. Any
   other answer is the same 404, so a wrong key learns nothing. */
async function senderRow(env: Env, request: Request, ctx: ExecutionContext, id: string, key: string | null): Promise<{ row: Row; userId: string | null }> {
  if (!ID_RE.test(id)) throw gone();
  const row = await env.DB.prepare(`SELECT * FROM messages WHERE id = ?`).bind(id).first<Row>();
  if (!row) throw gone();
  if (key && row.key_hash && timingSafeEqual(await sha256Hex(key), row.key_hash)) {
    const s = await authenticate(request, env, ctx);
    return { row, userId: s ? s.user.id : null };
  }
  const s = await authenticate(request, env, ctx);
  if (s && row.user_id && row.user_id === s.user.id) return { row, userId: s.user.id };
  throw gone();
}

/* A visit by key keeps a signed-out thread from the 180 days' sweep. */
async function visited(env: Env, row: Row, byKey: boolean): Promise<void> {
  if (!byKey) return;
  await env.DB.prepare(`UPDATE messages SET visited_at = ? WHERE id = ?`).bind(nowIso(), row.id).run();
}

function cleanPost(v: unknown): string {
  const s = typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim() : "";
  if (!s) throw new HttpError(400, "empty", "Write something first.");
  if (s.length > POST_MAX) throw new HttpError(400, "too_long", `An answer can be at most ${POST_MAX.toLocaleString("en-US")} characters.`);
  return s;
}

async function addPost(env: Env, row: Row, byOwner: boolean, body: string): Promise<void> {
  if (row.status === "closed") throw new HttpError(409, "closed", "This thread is closed. Write a new message instead.");
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM message_posts WHERE message_id = ?`).bind(row.id).first<{ n: number }>();
  if ((n?.n ?? 0) >= THREAD_CAP - 1) throw new HttpError(409, "full", "This thread is full. Write a new message instead.");
  const at = nowIso();
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO message_posts (id, message_id, by_owner, body, at) VALUES (?, ?, ?, ?, ?)`)
      .bind(randomToken(12), row.id, byOwner ? 1 : 0, body, at),
    env.DB.prepare(`UPDATE messages SET status = ?, updated_at = ? WHERE id = ?`).bind(byOwner ? "answered" : "open", at, row.id),
  ]);
}

/* ---------------------------------------------------------- the sender */

/* The release number the form's page was built as (release 617): a whole
   number of one to five digits. Anything else is left out, and never stops
   a message: a page loaded before release 617 sends none. */
const releaseOf = (v: unknown): number | null =>
  (typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 99_999 ? v : null);

/* POST /messages { topic, fields, browser, challenge, release, hp } -> { id, ref, key? }

   Anyone may send, signed in or not. `hp` is the form's hidden field,
   which people never fill. `key` comes back only to a signed-out sender,
   once; this service keeps its hash. */
export async function send(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const body = await readJsonObject(request, MAX_BODY, "That message is too long to send.");
  if (body.hp) throw new HttpError(400, "bad_message", "That message could not be sent.");
  const topic = typeof body.topic === "string" ? body.topic : "";
  const fields = cleanFields(topic, body.fields);
  if (!fields) throw new HttpError(400, "bad_message", "Choose what you would like to do, and write your message.");
  const s = await authenticate(request, env, ctx);
  const userId = s ? s.user.id : null;
  const keys = await budgetKeys(userId, body.browser);
  await passChallenge(env, request, body.challenge);
  await spendBudget(env, keys);

  const id = randomToken(12);
  const ref = await newRef(env);
  const key = userId ? null : randomToken(24);
  const at = nowIso();
  await env.DB.prepare(
    `INSERT INTO messages (id, ref, topic, fields, user_id, key_hash, status, created_at, updated_at, visited_at, site_release)
     VALUES (?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, ?)`,
  ).bind(id, ref, topic, JSON.stringify(fields), userId, key ? await sha256Hex(key) : null, at, at, at, releaseOf(body.release)).run();
  alertLater(env, request, ctx, { id, ref, topic, answer: false });
  return json(key ? { id, ref, key } : { id, ref }, request, env);
}

/* GET /messages -> { messages }: a signed-in sender's, newest first. */
export async function mine(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limit(env, request);
  const r = await env.DB.prepare(`SELECT * FROM messages WHERE user_id = ? ORDER BY updated_at DESC LIMIT 200`).bind(user.id).all<Row>();
  return json({ messages: (r.results ?? []).map(summary) }, request, env);
}

/* POST /messages/read { items: [{ id, key }] } -> { messages, gone }

   The messages this browser holds keys for, signed in or not. A message
   whose key does not match, or that is gone, is in `gone`, so the
   browser can forget it. Each one found counts as a visit. */
export async function read(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const body = await readJsonObject(request, 16 * 1024, "Too many messages at once.");
  const items = Array.isArray(body.items) ? body.items.slice(0, MAX_KEYS) : [];
  const want = items.filter((i): i is { id: string; key: string } =>
    !!i && typeof i === "object" && typeof (i as any).id === "string" && ID_RE.test((i as any).id) && typeof (i as any).key === "string" && KEY_RE.test((i as any).key));
  const found: Row[] = [];
  const missing: string[] = [];
  if (want.length) {
    const rows = await env.DB.prepare(`SELECT * FROM messages WHERE id IN (${want.map(() => "?").join(",")})`).bind(...want.map((w) => w.id)).all<Row>();
    const byId = new Map((rows.results ?? []).map((r) => [r.id, r]));
    for (const w of want) {
      const row = byId.get(w.id);
      if (row && row.key_hash && timingSafeEqual(await sha256Hex(w.key), row.key_hash)) found.push(row);
      else missing.push(w.id);
    }
  }
  if (found.length) {
    await env.DB.prepare(`UPDATE messages SET visited_at = ? WHERE id IN (${found.map(() => "?").join(",")})`).bind(nowIso(), ...found.map((r) => r.id)).run();
  }
  found.sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
  return json({ messages: found.map((r) => ({ ...summary(r), account: !!r.user_id })), gone: missing }, request, env);
}

/* POST /messages/:id/open { key? } -> { message }: the whole thread. */
export async function open(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const body = await readJsonObject(request, 1024, "Too much to send.");
  const key = keyOf(body);
  const { row } = await senderRow(env, request, ctx, id, key);
  await visited(env, row, !!key);
  return json({ message: await threadWithPost(env, row, await postsOf(env, row.id)) }, request, env);
}

/* POST /messages/:id/reply { key?, text, browser } -> { message }

   The sender answers in their own thread: one of the day's five, while
   the thread is not closed and has room. */
export async function reply(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const body = await readJsonObject(request, 32 * 1024, "That answer is too long to send.");
  const key = keyOf(body);
  const { row, userId } = await senderRow(env, request, ctx, id, key);
  const text = cleanPost(body.text);
  await spendBudget(env, await budgetKeys(userId, body.browser));
  await addPost(env, row, false, text);
  /* An answer brings an archived thread back to the owner's lists, so it
     is not missed (release 77). The sender sees nothing change. */
  if (row.archived_at) await env.DB.prepare(`UPDATE messages SET archived_at = NULL WHERE id = ?`).bind(row.id).run();
  await visited(env, row, !!key);
  alertLater(env, request, ctx, { id: row.id, ref: row.ref, topic: row.topic, answer: true });
  const fresh = await env.DB.prepare(`SELECT * FROM messages WHERE id = ?`).bind(row.id).first<Row>();
  return json({ message: await threadWithPost(env, fresh!, await postsOf(env, row.id)) }, request, env);
}

/* DELETE /messages/:id { key? } -> { ok }: gone for good, with its
   replies and anything published from it. */
export async function remove(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limit(env, request);
  const body = await readJsonObject(request, 1024, "Too much to send.");
  const { row } = await senderRow(env, request, ctx, id, keyOf(body));
  await deleteThread(env, row.id);
  return json({ ok: true }, request, env);
}

/* A board post in the sender's words goes with the thread; one in the
   owner's words stays, unlinked (release 47, migration 0027). */
async function deleteThread(env: Env, id: string): Promise<void> {
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM published_notes WHERE message_id = ?`).bind(id),
    env.DB.prepare(`DELETE FROM board_posts WHERE message_id = ? AND from_sender = 1`).bind(id),
    env.DB.prepare(`DELETE FROM notices WHERE kind IN ('message', 'desk') AND ref = ?`).bind(id),
    env.DB.prepare(`DELETE FROM messages WHERE id = ?`).bind(id),
  ]);
}

/* POST /messages/claim { items: [{ id, key }] } -> { claimed }

   Signed in: the messages this browser sent signed out join the
   account, so they follow it to every device and are kept until they
   close. A message already in an account stays where it is. */
export async function claim(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limit(env, request);
  const body = await readJsonObject(request, 16 * 1024, "Too many messages at once.");
  const items = Array.isArray(body.items) ? body.items.slice(0, MAX_KEYS) : [];
  let claimed = 0;
  for (const i of items) {
    if (!i || typeof i !== "object") continue;
    const { id, key } = i as { id?: unknown; key?: unknown };
    if (typeof id !== "string" || !ID_RE.test(id) || typeof key !== "string" || !KEY_RE.test(key)) continue;
    const r = await env.DB.batch([
      env.DB.prepare(`UPDATE messages SET user_id = ? WHERE id = ? AND user_id IS NULL AND key_hash = ?`).bind(user.id, id, await sha256Hex(key)),
      env.DB.prepare(`UPDATE published_notes SET user_id = ? WHERE message_id = ? AND user_id IS NULL
                        AND EXISTS (SELECT 1 FROM messages m WHERE m.id = ? AND m.user_id = ?)`).bind(user.id, id, id, user.id),
      env.DB.prepare(`UPDATE board_posts SET user_id = ? WHERE message_id = ? AND from_sender = 1 AND user_id IS NULL
                        AND EXISTS (SELECT 1 FROM messages m WHERE m.id = ? AND m.user_id = ?)`).bind(user.id, id, id, user.id),
    ]);
    claimed += r[0]?.meta.changes ?? 0;
  }
  return json({ claimed }, request, env);
}

/* -------------------------------------------------------------- the desk */

/* The owner, or a 404 for everyone else: the desk says nothing of
   itself to anybody but the account in OWNER_ACCOUNT. */
export async function requireOwner(request: Request, env: Env, ctx: ExecutionContext): Promise<string> {
  const s = await authenticate(request, env, ctx);
  const owner = env.OWNER_ACCOUNT || "";
  if (!s || !owner || !timingSafeEqual(s.user.id, owner)) throw new HttpError(404, "not_found", "No such endpoint.");
  return s.user.id;
}

const STATUS_FILTERS: Record<string, string[]> = {
  active: ["open", "answered"], open: ["open"], answered: ["answered"], closed: ["closed"], all: ["open", "answered", "closed"],
};

/* GET /desk/messages?topic=&status= -> { messages, counts }, newest
   first. The status is active (open and answered, the default), open,
   answered, closed, all, or archived (release 77); the topic one of the
   form's, or all. Every filter but archived leaves the archived threads
   out, and archived shows them whatever their status. Each row says
   whether it is new to the owner (`unread`) and archived. `counts` holds
   how many threads of the topic each of open, answered, closed and
   archived would show, for the desk's chips. */
export async function deskList(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  const q = new URL(request.url).searchParams;
  const status = q.get("status") || "active";
  const archived = status === "archived";
  const statuses = archived ? STATUS_FILTERS.all! : STATUS_FILTERS[status] ?? STATUS_FILTERS.active!;
  const topic = q.get("topic") || "all";
  const topics = topic !== "all" && Object.prototype.hasOwnProperty.call(TOPICS, topic) ? [topic] : Object.keys(TOPICS);
  const inTopics = `m.topic IN (${topics.map(() => "?").join(",")})`;
  const [r, c] = await Promise.all([
    env.DB.prepare(
      `SELECT m.*, u.handle FROM messages m LEFT JOIN users u ON u.id = m.user_id
        WHERE m.status IN (${statuses.map(() => "?").join(",")}) AND ${inTopics}
          AND m.archived_at IS ${archived ? "NOT NULL" : "NULL"}
        ORDER BY m.updated_at DESC LIMIT 300`,
    ).bind(...statuses, ...topics).all<Row & { handle: string | null }>(),
    env.DB.prepare(
      `SELECT CASE WHEN m.archived_at IS NULL THEN m.status ELSE 'archived' END AS k, COUNT(*) AS n
         FROM messages m WHERE ${inTopics} GROUP BY k`,
    ).bind(...topics).all<{ k: string; n: number }>(),
  ]);
  const counts: Record<string, number> = { open: 0, answered: 0, closed: 0, archived: 0 };
  for (const x of c.results ?? []) if (x.k in counts) counts[x.k] = x.n;
  return json({
    messages: (r.results ?? []).map((row) => ({ ...summary(row), handle: row.handle ?? null, unread: isUnread(row), archived: !!row.archived_at })),
    counts,
  }, request, env);
}

/* How many threads are new to the owner: never opened on the desk, or
   changed since, and not archived (release 77). */
export async function unreadCount(env: Env): Promise<number> {
  const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM messages m WHERE m.archived_at IS NULL AND ${UNREAD}`).first<{ n: number }>();
  return r?.n ?? 0;
}

/* Is this account the owner? The desk's rule, without a 404. */
export const isOwner = (env: Env, userId: string): boolean => {
  const owner = env.OWNER_ACCOUNT || "";
  return !!owner && timingSafeEqual(userId, owner);
};

/* GET /desk/count -> { unread, open }: the new threads, for the desk's
   places and the Desk row under You (release 77); 404 to anyone else. */
export async function deskCount(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  const open = await env.DB.prepare(`SELECT COUNT(*) AS n FROM messages WHERE status = 'open' AND archived_at IS NULL`).first<{ n: number }>();
  /* Runs to review (release 246, lb/review.ts): the desk asks for the
     list only when this says one waits, so a desk served by an older
     service never asks for a route that service does not have. The
     same goes for the reported runs (lb/reported.ts) in `reports`. */
  return json({ unread: await unreadCount(env), open: open?.n ?? 0, review: await reviewCount(env), reports: await reportsCount(env) }, request, env);
}

/* POST /desk/messages/:id/archive -> { message }: out of the lists, into
   Archived; DELETE puts it back (release 77). Nothing changes for the
   sender and nothing is deleted. */
export async function deskArchive(request: Request, env: Env, ctx: ExecutionContext, id: string, on: boolean): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await deskRow(env, id);
  await env.DB.prepare(`UPDATE messages SET archived_at = ? WHERE id = ?`).bind(on ? nowIso() : null, row.id).run();
  return json({ message: await deskThread(env, await deskRow(env, id)) }, request, env);
}

export async function deskRow(env: Env, id: string): Promise<Row & { handle: string | null }> {
  if (!ID_RE.test(id)) throw gone();
  const row = await env.DB.prepare(`SELECT m.*, u.handle FROM messages m LEFT JOIN users u ON u.id = m.user_id WHERE m.id = ?`)
    .bind(id).first<Row & { handle: string | null }>();
  if (!row) throw gone();
  return row;
}

async function deskThread(env: Env, row: Row & { handle: string | null }) {
  const fields = parseFields(row);
  const pub = await env.DB.prepare(`SELECT 1 FROM published_notes WHERE message_id = ?`).bind(row.id).first();
  const security = isSecurityRow(row);
  return {
    ...(await threadWithPost(env, row, await postsOf(env, row.id))),
    handle: row.handle ?? null,
    canPublish: !security && Object.prototype.hasOwnProperty.call(PUBLISHABLE, row.topic) && fields.permission_publish === "yes",
    published: !!pub,
    // The board (release 47): never for a message about security or
    // privacy; in the sender's words only when they ticked the box.
    security,
    boardWords: !security && boardAllowed(fields),
    archived: !!row.archived_at,
    // The release of the page it was sent from; null for an older page.
    release: row.site_release ?? null,
  };
}

/* The owner opened the thread (release 77): it is no longer new, and its
   notice in the owner's inbox is seen. */
async function markRead(env: Env, id: string, owner: string): Promise<void> {
  await env.DB.batch([
    env.DB.prepare(`UPDATE messages SET owner_read_at = MAX(updated_at, ?) WHERE id = ?`).bind(nowIso(), id),
    env.DB.prepare(`UPDATE notices SET seen = 1 WHERE user_id = ? AND kind = 'desk' AND ref = ?`).bind(owner, id),
  ]);
}

/* POST /desk/messages/:id/security -> { message }: the owner marks a
   message as about security or privacy (47.4 A). It can then never be
   published, and whatever was published from it is taken down. The mark
   cannot be taken off. */
export async function deskSecurity(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await deskRow(env, id);
  await env.DB.batch([
    env.DB.prepare(`UPDATE messages SET security = 1 WHERE id = ?`).bind(row.id),
    env.DB.prepare(`DELETE FROM board_posts WHERE message_id = ?`).bind(row.id),
    env.DB.prepare(`DELETE FROM published_notes WHERE message_id = ?`).bind(row.id),
  ]);
  return json({ message: await deskThread(env, await deskRow(env, id)) }, request, env);
}

/* GET /desk/messages/:id -> { message } */
export async function deskGet(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  const owner = await requireOwner(request, env, ctx);
  await markRead(env, (await deskRow(env, id)).id, owner);
  return json({ message: await deskThread(env, await deskRow(env, id)) }, request, env);
}

/* POST /desk/messages/:id/reply { text } -> { message }

   The owner's reply. A signed-in sender gets one notice in their inbox
   for the thread, which the newest reply replaces. */
export async function deskReply(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const owner = await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 32 * 1024, "That reply is too long to send.");
  const row = await deskRow(env, id);
  await addPost(env, row, true, cleanPost(body.text));
  await markRead(env, row.id, owner);
  if (row.user_id && row.user_id !== owner) {
    await env.DB.prepare(`DELETE FROM notices WHERE user_id = ? AND kind = 'message' AND ref = ?`).bind(row.user_id, row.id).run();
    await putNotice(env, row.user_id, owner, "message", { ref: row.ref, topic: row.topic }, row.id);
  }
  return json({ message: await deskThread(env, await deskRow(env, id)) }, request, env);
}

/* POST /desk/messages/:id/close -> { message } */
export async function deskClose(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await deskRow(env, id);
  if (row.status !== "closed") {
    await env.DB.prepare(`UPDATE messages SET status = 'closed', closed_at = ? WHERE id = ?`).bind(nowIso(), row.id).run();
  }
  return json({ message: await deskThread(env, await deskRow(env, id)) }, request, env);
}

/* DELETE /desk/messages/:id -> { ok } */
export async function deskDelete(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await deskRow(env, id);
  await deleteThread(env, row.id);
  return json({ ok: true }, request, env);
}

/* POST /desk/messages/:id/publish -> { message }: a review on the reviews
   page or a note on the thanks wall, with the name the sender gave, only
   when they ticked the box. DELETE takes it down. */
export async function deskPublish(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await deskRow(env, id);
  const fields = parseFields(row);
  const words = (PUBLISHABLE as Record<string, string>)[row.topic];
  if (!words || fields.permission_publish !== "yes" || !fields[words] || isSecurityRow(row)) {
    throw new HttpError(409, "not_allowed", "Only a review or a note whose sender allowed it can be published.");
  }
  await env.DB.prepare(
    `INSERT INTO published_notes (id, topic, name, body, at, message_id, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (message_id) DO NOTHING`,
  ).bind(randomToken(12), row.topic, fields.display_name || null, fields[words], nowIso(), row.id, row.user_id).run();
  return json({ message: await deskThread(env, row) }, request, env);
}

export async function deskUnpublish(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const row = await deskRow(env, id);
  await env.DB.prepare(`DELETE FROM published_notes WHERE message_id = ?`).bind(row.id).run();
  return json({ message: await deskThread(env, row) }, request, env);
}

/* ----------------------------------------------------- what is published */

/* GET /published?topic=review|thanks -> { notes: [{ name, body, at }] }

   Public, newest first: what the reviews page and the thanks wall show.
   It names nobody but the name the sender chose to show. */
export async function published(request: Request, env: Env): Promise<Response> {
  await limitClient(env, request);
  const topic = new URL(request.url).searchParams.get("topic") || "";
  if (!Object.prototype.hasOwnProperty.call(PUBLISHABLE, topic)) throw new HttpError(400, "bad_topic", "Ask for review or thanks.");
  const r = await env.DB.prepare(`SELECT name, body, at FROM published_notes WHERE topic = ? ORDER BY at DESC LIMIT 500`)
    .bind(topic).all<{ name: string | null; body: string; at: string }>();
  return json({ notes: (r.results ?? []).map((n) => ({ name: n.name, body: n.body, at: n.at })) }, request, env, { headers: cacheHeaders(false) });
}

/* --------------------------------------------------------------- keeping */

/* Closed threads 180 days after they closed, and signed-out threads 180
   days after their last visit (src/sweep.ts), a bounded batch at a time.
   What was published from a swept thread stays published. */
export async function sweepMessages(env: Env, batch: number): Promise<number> {
  const r = await env.DB.prepare(
    `DELETE FROM messages WHERE id IN (
       SELECT id FROM messages WHERE (status = 'closed' AND closed_at < ?) OR (user_id IS NULL AND visited_at < ?) LIMIT ?)`,
  ).bind(isoIn(-CLOSED_KEEP_DAYS * DAY_MS), isoIn(-UNVISITED_KEEP_DAYS * DAY_MS), batch).run();
  return r.meta.changes ?? 0;
}
