import { DurableObject } from "cloudflare:workers";
import { DAY_MS, nowIso, randomToken, sha256Hex, timingSafeEqual } from "../crypto.js";
import type { Env } from "../env.js";
import { founderNow, type Founder } from "./presence.js";
import { BROWSER_RE, GAP_MS, MAX_MESSAGES, cleanMessage, isBlocked, spendMessage } from "./limits.js";
import { putNotice } from "../social/inbox.js";
import { alertChat } from "./alert.js";

/* One conversation's live part (plans/live-help.md, L2, "Live chat on
   Durable Objects"): a ChatRoom for each conversation, named by its id.

   It holds the visitor's sockets (a visitor may have the panel open in
   two tabs), with the hibernation API, so a quiet conversation costs
   nothing while it waits. The founder's own sockets are the desk's, in
   the FounderHub; the founder's words reach this room by the hub's call
   (say), and the visitor's reach the desk through the hub (event).

   Every message is written to D1 before it goes anywhere, so the room
   keeps nothing of its own but its conversation's id, and an alarm 30
   days after the last message deletes even that, the same day the sweep
   deletes the conversation (src/sweep.ts).

   A socket is let in by the Worker (routes.ts): signed in, by the
   account, already checked; signed out, the browser's number comes as
   the first message on the socket, never in the address, and is checked
   here against the conversation's key. Until then the socket hears
   nothing. */

type Attachment = { ok: boolean; userId: string | null; last: number };
type ConvRow = { id: string; user_id: string | null; key_hash: string | null; ended_at: string | null; ended_by: string | null };
export type ChatMessage = { id: string; by: "founder" | "visitor"; body: string; at: string };

export const KEEP_DAYS = 30;

const send = (ws: WebSocket, data: unknown) => { try { ws.send(JSON.stringify(data)); } catch { /* gone */ } };

export async function messagesOf(env: Env, conv: string): Promise<ChatMessage[]> {
  const r = await env.DB.prepare(`SELECT id, by_founder, body, at FROM chat_messages WHERE conversation_id = ? ORDER BY at, rowid`)
    .bind(conv).all<{ id: string; by_founder: number; body: string; at: string }>();
  return (r.results ?? []).map((m) => ({ id: m.id, by: m.by_founder ? "founder" : "visitor", body: m.body, at: m.at }));
}

/* Write one message, and move the conversation's last time. */
export async function writeMessage(env: Env, conv: string, byFounder: boolean, body: string): Promise<ChatMessage> {
  const m: ChatMessage = { id: randomToken(12), by: byFounder ? "founder" : "visitor", body, at: nowIso() };
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO chat_messages (id, conversation_id, by_founder, body, at) VALUES (?, ?, ?, ?, ?)`)
      .bind(m.id, conv, byFounder ? 1 : 0, body, m.at),
    env.DB.prepare(`UPDATE chat_conversations SET last_at = ? WHERE id = ?`).bind(m.at, conv),
  ]);
  return m;
}

export class ChatRoom extends DurableObject<Env> {
  private conv: string | null = null;

  private async convId(fromUrl?: string | null): Promise<string | null> {
    if (this.conv) return this.conv;
    const kept = await this.ctx.storage.get<string>("conv");
    if (kept) return (this.conv = kept);
    if (fromUrl) { await this.ctx.storage.put("conv", fromUrl); this.conv = fromUrl; }
    return this.conv;
  }

  private async row(): Promise<ConvRow | null> {
    const id = await this.convId();
    if (!id) return null;
    return this.env.DB.prepare(`SELECT id, user_id, key_hash, ended_at, ended_by FROM chat_conversations WHERE id = ?`).bind(id).first<ConvRow>();
  }

  private visitors(): WebSocket[] {
    return this.ctx.getWebSockets("v").filter((ws) => (ws.deserializeAttachment() as Attachment | null)?.ok);
  }

  private broadcast(data: unknown) { for (const ws of this.visitors()) send(ws, data); }

  private async keepFor30Days() {
    await this.ctx.storage.setAlarm(Date.now() + KEEP_DAYS * DAY_MS);
  }

  /* The visitor's socket, from the Worker (routes.ts, GET /help/chat). */
  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") return new Response(null, { status: 404 });
    const id = await this.convId(new URL(request.url).searchParams.get("c"));
    const userId = request.headers.get("X-Chat-User") || null;
    const pair = new WebSocketPair();
    const [client, server] = [pair[0], pair[1]];
    this.ctx.acceptWebSocket(server, ["v"]);
    const att: Attachment = { ok: false, userId, last: 0 };
    const row = id ? await this.row() : null;
    if (row && userId && row.user_id && timingSafeEqual(row.user_id, userId)) att.ok = true;
    server.serializeAttachment(att);
    if (att.ok) await this.hello(server, row!);
    return new Response(null, { status: 101, webSocket: client });
  }

  private async hello(ws: WebSocket, row: ConvRow) {
    send(ws, {
      t: "hello",
      id: row.id,
      founder: await founderNow(this.env),
      ended: row.ended_at ? (row.ended_by === "founder" ? "founder" : "visitor") : null,
      messages: await messagesOf(this.env, row.id),
    });
    try { await this.hub().roomOpen(row.id); } catch { /* the hub hears on the next socket */ }
  }

  private hub() { return this.env.FOUNDER_HUB!.get(this.env.FOUNDER_HUB!.idFromName("founder")); }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    let msg: { t?: unknown; browser?: unknown; body?: unknown } | null = null;
    try { msg = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw)); } catch { msg = null; }
    if (!msg || typeof msg !== "object") return;
    const att = (ws.deserializeAttachment() as Attachment | null) ?? { ok: false, userId: null, last: 0 };

    if (!att.ok) {
      /* The first message of a signed-out visitor: the browser's number. */
      const row = await this.row();
      const good = msg.t === "key" && typeof msg.browser === "string" && BROWSER_RE.test(msg.browser) && row && row.key_hash
        && timingSafeEqual(await sha256Hex(msg.browser), row.key_hash);
      if (!good || !row) { send(ws, { t: "error", code: "not_found", message: "This conversation is gone." }); ws.close(4404, "not found"); return; }
      if (await isBlocked(this.env, null, row.key_hash)) { send(ws, { t: "blocked" }); ws.close(4403, "blocked"); return; }
      att.ok = true;
      ws.serializeAttachment(att);
      await this.hello(ws, row);
      return;
    }

    if (msg.t === "ping") { send(ws, { t: "pong" }); return; }
    if (msg.t !== "say") return;
    /* What may be said, and how much is left, in one read (December 10,
       2026: six reads before a message showed made the chat slow). The
       conversation keeps taking messages while the founder is away; the
       founder is told, and answers when back (the owner, December 10,
       2026). Only a new conversation needs the founder here. */
    const cid = typeof (msg as { cid?: unknown }).cid === "string" && /^[A-Za-z0-9_-]{1,40}$/.test((msg as { cid: string }).cid) ? (msg as { cid: string }).cid : null;
    const fail = (code: string, message: string) => send(ws, { t: "error", code, message, cid });
    const id = await this.convId();
    const row = id ? await this.env.DB.prepare(
      `SELECT c.id, c.user_id, c.key_hash, c.ended_at, c.ended_by,
              (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id) AS n,
              EXISTS (SELECT 1 FROM chat_blocks b WHERE (b.user_id IS NOT NULL AND b.user_id = c.user_id) OR (b.key_hash IS NOT NULL AND b.key_hash = c.key_hash)) AS blk
         FROM chat_conversations c WHERE c.id = ?`,
    ).bind(id).first<ConvRow & { n: number; blk: number }>() : null;
    if (!row) { fail("not_found", "This conversation is gone."); return; }
    if (row.ended_at) { send(ws, { t: "ended", by: row.ended_by === "founder" ? "founder" : "visitor" }); return; }
    if (row.blk) { send(ws, { t: "blocked" }); ws.close(4403, "blocked"); return; }
    const clean = cleanMessage(msg.body);
    if ("why" in clean) { fail("bad_message", clean.why); return; }
    const now = Date.now();
    if (now - att.last < GAP_MS) { fail("rate_limited", "That is a lot of messages at once. Wait a moment, then send it."); return; }
    if (row.n >= MAX_MESSAGES) { fail("full", "This conversation is full. Send the rest through the contact form."); return; }
    try {
      await spendMessage(this.env, row.user_id ? "u:" + row.user_id : "b:" + row.key_hash, !!row.user_id);
    } catch (e) {
      fail("daily_limit", (e as Error).message);
      return;
    }
    att.last = now;
    ws.serializeAttachment(att);
    const m = await writeMessage(this.env, row.id, false, clean.body);
    this.broadcast({ t: "msg", m, cid });
    /* The rest waits for nothing the visitor sees. */
    this.ctx.waitUntil((async () => {
      await this.keepFor30Days();
      let watched = false;
      try { watched = await this.hub().event({ t: "msg", c: row.id, m }); } catch { watched = false; }
      /* Alert the founder's phone when no desk is open to see it. */
      if (!watched) await alertChat(this.env, row.id, false);
    })());
  }

  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, "closed"); } catch { /* already closed */ }
    const left = this.visitors().filter((w) => w !== ws && w.readyState === WebSocket.OPEN);
    const id = await this.convId();
    if (!left.length && id) { try { await this.hub().roomClosed(id); } catch { /* fine */ } }
  }

  async webSocketError(ws: WebSocket): Promise<void> { await this.webSocketClose(ws, 1011); }

  /* ------------------------------------------- called by the Worker and the hub */

  /* The founder's words: written, then sent to the visitor. A signed-in
     visitor whose box is closed is told in their Field Post, and on their
     devices at once (the owner, December 10, 2026): one notice for each
     conversation, the newest reply's. `owner` is the founder's account. */
  async say(conv: string, body: string, owner?: string): Promise<ChatMessage> {
    await this.convId(conv);
    const m = await writeMessage(this.env, conv, true, body);
    this.broadcast({ t: "msg", m });
    const open = this.visitors().length > 0;
    this.ctx.waitUntil((async () => {
      await this.keepFor30Days();
      if (open || !owner) return;
      const row = await this.env.DB.prepare(`SELECT user_id FROM chat_conversations WHERE id = ?`).bind(conv).first<{ user_id: string | null }>();
      if (!row || !row.user_id) return;
      await this.env.DB.prepare(`DELETE FROM notices WHERE user_id = ? AND kind = 'chat' AND ref = ?`).bind(row.user_id, conv).run();
      await putNotice(this.env, row.user_id, owner, "chat", {}, conv, { now: true });
    })().catch((e) => console.error("[guerillatype-api] chat: the visitor's notice failed", e)));
    return m;
  }

  /* The founder came or went. */
  async presence(founder: Founder | null): Promise<void> { this.broadcast({ t: "presence", founder }); }

  /* Ended by the founder, blocked, or deleted by the visitor: every
     socket is told and closed. */
  async end(conv: string, why: "founder" | "visitor" | "blocked" | "deleted"): Promise<void> {
    await this.convId(conv);
    for (const ws of this.ctx.getWebSockets("v")) {
      send(ws, why === "blocked" ? { t: "blocked" } : why === "deleted" ? { t: "deleted" } : { t: "ended", by: why });
      try { ws.close(4000, why); } catch { /* gone */ }
    }
    if (why === "deleted") await this.ctx.storage.deleteAll();
  }

  /* 30 days after the last message: the room forgets its conversation. */
  async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
    this.conv = null;
  }
}
