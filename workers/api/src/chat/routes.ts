import { HttpError, credentialedOrigins, json } from "../http.js";
import { authenticate } from "../auth/session.js";
import { DAY_MS, isoIn, nowIso, randomToken, sha256Hex, timingSafeEqual } from "../crypto.js";
import { readJsonObject, NO_STORE } from "../social/common.js";
import { burst } from "../help/limits.js";
import { requireOwner } from "../messages/routes.js";
import type { Env } from "../env.js";
import { HANDLE_RE, announce, expireIdle, founderHandle, founderNow, isOnline, markOffline, markSeen } from "./presence.js";
import { addBlock, blockedError, cleanMessage, isBlocked, spendMessage, visitorOf } from "./limits.js";
import { messagesOf, writeMessage, KEEP_DAYS } from "./room.js";
import { alertChat } from "./alert.js";

/* Talk with the founder (plans/live-help.md, L2): the routes.

   The visitor's (anyone, signed in or not):
     POST /help/chat/start { body, page, guide?, browser } -> { id }
       A conversation, while the founder is here. `guide` is the guide's
       questions and answers the visitor chose to bring along.
     GET  /help/chat (a socket) -> the hub, to hear the founder come and go
     GET  /help/chat?c=<id> (a socket) -> the conversation's room
     POST /help/chat/delete { id, browser } -> { ok }

   The desk's, 404 to anyone but OWNER_ACCOUNT (requireOwner):
     GET  /desk/chat -> { handle, online, conversations, blocks }
     GET  /desk/chat?c=<id> -> { conversation, messages }
     GET  /desk/chat/socket (a socket) -> the hub, as the desk
     POST /desk/chat/say { c, body } -> { message }
     POST /desk/chat/end { c }
     POST /desk/chat/block { c }
     POST /desk/chat/unblock { id }
     POST /desk/chat/seen { online }
     PUT  /desk/chat/handle { handle }

   GET /help/presence (guide.ts) says who is here, from presence.ts.

   What is kept, and for how long: the messages, their times, the page
   the visitor was on, and whether they were signed in, until 30 days
   after the last message (sweep.ts), or until the visitor deletes the
   conversation. No address and nothing about the browser. */

const MAX_BODY = 8 * 1024;
const ID_RE = /^[A-Za-z0-9_-]{8,40}$/;
const PAGE_RE = /^\/[A-Za-z0-9/_.~%-]{0,200}$/;
const GUIDE_MAX = 1000;

type ConvRow = {
  id: string; user_id: string | null; key_hash: string | null; started_at: string; last_at: string;
  ended_at: string | null; ended_by: string | null; page: string | null; founder_read_at: string | null;
};

const ready = (env: Env) => !!(env.CHAT_ROOM && env.FOUNDER_HUB && env.OWNER_ACCOUNT);
const away = () => new HttpError(409, "founder_away", "The founder is not here now. Send your question to the inbox instead.");
const gone = () => new HttpError(404, "not_found", "This conversation is gone.");
const hub = (env: Env) => env.FOUNDER_HUB!.get(env.FOUNDER_HUB!.idFromName("founder"));
const room = (env: Env, c: string) => env.CHAT_ROOM!.get(env.CHAT_ROOM!.idFromName(c));

/* A socket's origin must be the site's own: a browser always sends it,
   and a page elsewhere must not open a socket with the visitor's cookie. */
function assertSocketOrigin(request: Request, env: Env) {
  if (request.headers.get("Upgrade") !== "websocket") throw new HttpError(426, "upgrade_required", "This address takes a socket.");
  const origin = request.headers.get("Origin");
  if (!origin || !credentialedOrigins(env).includes(origin)) throw new HttpError(403, "forbidden_origin", "Request origin is not allowed.");
}

/* Pass the socket on, with only the headers the object reads. */
function forward(stub: { fetch(r: Request): Promise<Response> }, request: Request, path: string, headers: Record<string, string>) {
  const h = new Headers({ Upgrade: "websocket" });
  for (const [k, v] of Object.entries(headers)) h.set(k, v);
  for (const k of ["Sec-WebSocket-Key", "Sec-WebSocket-Version", "Sec-WebSocket-Extensions", "Sec-WebSocket-Protocol"]) {
    const v = request.headers.get(k);
    if (v) h.set(k, v);
  }
  return stub.fetch(new Request("https://chat.internal" + path, { headers: h }));
}

/* The guide's turns a visitor chose to bring, as one plain message. */
function guideText(v: unknown): string {
  if (!Array.isArray(v)) return "";
  const lines = v.slice(-4).flatMap((t) => {
    const q = t && typeof t.q === "string" ? t.q.replace(/\s+/g, " ").trim().slice(0, 500) : "";
    const a = t && typeof t.a === "string" ? t.a.replace(/\s+/g, " ").trim().slice(0, 700) : "";
    return q ? [`Asked the guide: ${q}`, ...(a ? [`The guide answered: ${a}`] : [])] : [];
  });
  return lines.join("\n").slice(0, GUIDE_MAX);
}

async function ownConversation(env: Env, request: Request, ctx: ExecutionContext, id: unknown, browser: unknown): Promise<ConvRow> {
  if (typeof id !== "string" || !ID_RE.test(id)) throw gone();
  const row = await env.DB.prepare(`SELECT * FROM chat_conversations WHERE id = ?`).bind(id).first<ConvRow>();
  if (!row) throw gone();
  const s = await authenticate(request, env, ctx);
  if (s && row.user_id && timingSafeEqual(row.user_id, s.user.id)) return row;
  if (row.key_hash && typeof browser === "string" && timingSafeEqual(await sha256Hex(browser), row.key_hash)) return row;
  throw gone();
}

/* ------------------------------------------------------------- the visitor */

export async function start(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (!origin || !credentialedOrigins(env).includes(origin)) throw new HttpError(403, "forbidden_origin", "Request origin is not allowed.");
  if (!ready(env)) throw away();
  await burst(env, request);
  const body = await readJsonObject(request, MAX_BODY, "That message is too long to send.");
  const s = await authenticate(request, env, ctx);
  const userId = s ? s.user.id : null;
  const { who, keyHash } = await visitorOf(userId, body.browser);
  if (await isBlocked(env, userId, keyHash)) throw blockedError();
  if (!(await isOnline(env)) || !(await founderNow(env))) throw away();
  const clean = cleanMessage(body.body);
  if ("why" in clean) throw new HttpError(400, "bad_message", clean.why);
  const brought = guideText(body.guide);
  await spendMessage(env, who, !!userId);

  const id = randomToken(12);
  const at = nowIso();
  const page = typeof body.page === "string" && PAGE_RE.test(body.page) ? body.page : null;
  await env.DB.prepare(
    `INSERT INTO chat_conversations (id, user_id, key_hash, started_at, last_at, page) VALUES (?, ?, ?, ?, ?, ?)`,
  ).bind(id, userId, userId ? null : keyHash, at, at, page).run();
  if (brought) await writeMessage(env, id, false, brought);
  const first = await writeMessage(env, id, false, clean.body);
  try {
    await hub(env).event({ t: "new", conversation: { id, first: clean.body, page, signedIn: !!userId, started: at, last: first.at, ended: null, count: brought ? 2 : 1, unread: true } });
  } catch { /* the desk reads the list when it opens */ }
  /* A new conversation alerts the founder's phone, whether or not a
     desk is open: it may be open in a tab nobody is looking at. */
  ctx.waitUntil(alertChat(env, id, true));
  return json({ id }, request, env, { headers: NO_STORE });
}

/* The visitor's socket: to the hub to watch, or to their conversation. */
export async function socket(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertSocketOrigin(request, env);
  if (!ready(env)) throw away();
  await burst(env, request);
  const c = new URL(request.url).searchParams.get("c");
  if (!c) return forward(hub(env), request, "/watch", { "X-Hub-Role": "watch" });
  if (!ID_RE.test(c)) throw gone();
  const row = await env.DB.prepare(`SELECT id, user_id, key_hash FROM chat_conversations WHERE id = ?`).bind(c).first<ConvRow>();
  if (!row) throw gone();
  const s = await authenticate(request, env, ctx);
  const userId = s ? s.user.id : null;
  if (row.user_id) {
    if (!userId || !timingSafeEqual(row.user_id, userId)) throw gone();
    if (await isBlocked(env, userId, null)) throw blockedError();
  }
  /* Signed out: the room waits for the browser's number as the socket's
     first message, and checks it and the block there. */
  return forward(room(env, c), request, `/room?c=${encodeURIComponent(c)}`, userId && row.user_id ? { "X-Chat-User": userId } : {});
}

export async function remove(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (!origin || !credentialedOrigins(env).includes(origin)) throw new HttpError(403, "forbidden_origin", "Request origin is not allowed.");
  const body = await readJsonObject(request, 1024, "That is not a conversation.");
  const row = await ownConversation(env, request, ctx, body.id, body.browser);
  await env.DB.prepare(`DELETE FROM chat_conversations WHERE id = ?`).bind(row.id).run();
  if (ready(env)) {
    try { await room(env, row.id).end(row.id, "deleted"); } catch { /* gone */ }
    try { await hub(env).event({ t: "gone", c: row.id }); } catch { /* fine */ }
  }
  return json({ ok: true }, request, env, { headers: NO_STORE });
}

/* ---------------------------------------------------------------- the desk */

function summaryOf(r: ConvRow & { first: string | null; n: number }) {
  return {
    id: r.id, first: r.first ?? "", page: r.page, signedIn: !!r.user_id,
    started: r.started_at, last: r.last_at, ended: r.ended_at ? (r.ended_by || "founder") : null,
    count: r.n, unread: !r.founder_read_at || r.founder_read_at < r.last_at,
  };
}

export async function deskList(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  const c = new URL(request.url).searchParams.get("c");
  if (c) {
    if (!ID_RE.test(c)) throw gone();
    const row = await env.DB.prepare(
      `SELECT c.*, (SELECT body FROM chat_messages m WHERE m.conversation_id = c.id AND m.by_founder = 0 AND m.body NOT LIKE 'Asked the guide:%' ORDER BY at, rowid LIMIT 1) AS first,
              (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id) AS n
         FROM chat_conversations c WHERE c.id = ?`,
    ).bind(c).first<ConvRow & { first: string | null; n: number }>();
    if (!row) throw gone();
    await env.DB.prepare(`UPDATE chat_conversations SET founder_read_at = ? WHERE id = ?`).bind(nowIso(), c).run();
    return json({ conversation: { ...summaryOf(row), unread: false }, messages: await messagesOf(env, c) }, request, env, { headers: NO_STORE });
  }
  const [conv, blocks, handle] = await Promise.all([
    env.DB.prepare(
      `SELECT c.*, (SELECT body FROM chat_messages m WHERE m.conversation_id = c.id AND m.by_founder = 0 AND m.body NOT LIKE 'Asked the guide:%' ORDER BY at, rowid LIMIT 1) AS first,
              (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id) AS n
         FROM chat_conversations c ORDER BY c.last_at DESC LIMIT 100`,
    ).all<ConvRow & { first: string | null; n: number }>(),
    env.DB.prepare(`SELECT id, user_id, at FROM chat_blocks ORDER BY at DESC LIMIT 200`).all<{ id: string; user_id: string | null; at: string }>(),
    founderHandle(env),
  ]);
  return json({
    handle,
    online: !!(await founderNow(env)),
    conversations: (conv.results ?? []).map(summaryOf),
    blocks: (blocks.results ?? []).map((b) => ({ id: b.id, signedIn: !!b.user_id, at: b.at })),
  }, request, env, { headers: NO_STORE });
}

export async function deskSocket(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertSocketOrigin(request, env);
  await requireOwner(request, env, ctx);
  if (!ready(env)) throw new HttpError(503, "chat_unavailable", "Chat is not set up on the account service yet.");
  if (!(await founderHandle(env))) throw new HttpError(409, "no_handle", "Choose your handle for chat first.");
  return forward(hub(env), request, "/desk", { "X-Hub-Role": "desk" });
}

async function deskRow(request: Request, env: Env, ctx: ExecutionContext): Promise<{ row: ConvRow; body: Record<string, unknown> }> {
  if (request.headers.get("Origin") && !credentialedOrigins(env).includes(request.headers.get("Origin")!)) {
    throw new HttpError(403, "forbidden_origin", "Request origin is not allowed.");
  }
  await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, MAX_BODY, "That message is too long to send.");
  const c = body.c;
  if (typeof c !== "string" || !ID_RE.test(c)) throw gone();
  const row = await env.DB.prepare(`SELECT * FROM chat_conversations WHERE id = ?`).bind(c).first<ConvRow>();
  if (!row) throw gone();
  return { row, body };
}

export async function deskSay(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { row, body } = await deskRow(request, env, ctx);
  if (!ready(env)) throw new HttpError(503, "chat_unavailable", "Chat is not set up on the account service yet.");
  if (row.ended_at) throw new HttpError(409, "ended", "This conversation has ended.");
  const clean = cleanMessage(body.body);
  if ("why" in clean) throw new HttpError(400, "bad_message", clean.why);
  await markSeen(env);
  const owner = env.OWNER_ACCOUNT || "";
  const m = await room(env, row.id).say(row.id, clean.body, owner);
  ctx.waitUntil(Promise.all([
    env.DB.prepare(`UPDATE chat_conversations SET founder_read_at = ? WHERE id = ?`).bind(m.at, row.id).run(),
    hub(env).event({ t: "msg", c: row.id, m }).catch(() => false),
  ]).catch(() => {}));
  return json({ message: m }, request, env, { headers: NO_STORE });
}

async function endConv(env: Env, row: ConvRow, why: "founder" | "blocked") {
  await env.DB.prepare(`UPDATE chat_conversations SET ended_at = COALESCE(ended_at, ?), ended_by = COALESCE(ended_by, 'founder') WHERE id = ?`)
    .bind(nowIso(), row.id).run();
  if (ready(env)) {
    try { await room(env, row.id).end(row.id, why); } catch { /* gone */ }
    try { await hub(env).event({ t: "end", c: row.id }); } catch { /* fine */ }
  }
}

export async function deskEnd(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { row } = await deskRow(request, env, ctx);
  await endConv(env, row, "founder");
  return json({ ok: true }, request, env, { headers: NO_STORE });
}

export async function deskBlock(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { row } = await deskRow(request, env, ctx);
  await addBlock(env, row.user_id, row.key_hash);
  await endConv(env, row, "blocked");
  return json({ ok: true }, request, env, { headers: NO_STORE });
}

export async function deskUnblock(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 1024, "That is not a block.");
  if (typeof body.id !== "string" || !ID_RE.test(body.id)) throw new HttpError(404, "not_found", "No such block.");
  await env.DB.prepare(`DELETE FROM chat_blocks WHERE id = ?`).bind(body.id).run();
  return json({ ok: true }, request, env, { headers: NO_STORE });
}

export async function deskSeen(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 256, "That is not a state.");
  if (body.online === false) await markOffline(env);
  else {
    if (!(await founderHandle(env))) throw new HttpError(409, "no_handle", "Choose your handle for chat first.");
    await markSeen(env);
  }
  await announce(env);
  return json({ online: !!(await founderNow(env)) }, request, env, { headers: NO_STORE });
}

export async function deskHandle(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const owner = await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 256, "That is not a handle.");
  const handle = typeof body.handle === "string" ? body.handle.replace(/\s+/g, " ").trim() : "";
  if (!HANDLE_RE.test(handle)) throw new HttpError(400, "bad_handle", "A handle is 3 to 24 letters, digits and spaces.");
  const mine = await env.DB.prepare(`SELECT handle FROM users WHERE id = ?`).bind(owner).first<{ handle: string | null }>();
  if (mine && mine.handle && mine.handle.toLowerCase() === handle.toLowerCase()) {
    throw new HttpError(400, "bad_handle", "Choose a handle other than your account's codename.");
  }
  await env.DB.prepare(
    `INSERT INTO founder_profile (id, handle, set_at) VALUES (1, ?1, ?2) ON CONFLICT (id) DO UPDATE SET handle = ?1, set_at = ?2`,
  ).bind(handle, nowIso()).run();
  await announce(env);
  return json({ handle }, request, env, { headers: NO_STORE });
}

/* ----------------------------------------------------------------- keeping */

/* A conversation 30 days after its last message, with its messages by
   the cascade; and the founder's three minutes, written down. */
export async function sweepChat(env: Env): Promise<number> {
  try {
    const r = await env.DB.prepare(`DELETE FROM chat_conversations WHERE last_at < ?`).bind(isoIn(-KEEP_DAYS * DAY_MS)).run();
    if (await expireIdle(env)) await announce(env);
    return r.meta?.changes ?? 0;
  } catch {
    return 0;
  }
}
