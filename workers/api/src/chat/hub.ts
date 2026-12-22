import { DurableObject } from "cloudflare:workers";
import type { Env } from "../env.js";
import { expireIdle, founderNow, markOffline, markSeen } from "./presence.js";

/* The founder's side of the chat (plans/live-help.md, L2): one
   FounderHub, named "founder".

   It holds two kinds of socket, with the hibernation API:
   - "desk": the desk's chat panel. Its opening marks the founder online,
     each "seen" it sends (every 45 seconds) keeps them so, and an
     "offline" from it, or three minutes with no word, marks them
     offline; a socket closing alone does not (December 10, 2026). It
     hears every new conversation and message ("new", "msg", "end",
     "gone").
   - "watch": a visitor's panel, open, before a conversation starts. It
     hears only whether the founder is here, and at once.

   It also knows which conversations have a visitor's socket open
   (roomOpen and roomClosed, from each ChatRoom), so the founder coming
   or going reaches those rooms at once too.

   An alarm each minute while the founder is online writes down the
   three minutes' rule (presence.ts), so a desk that vanished without a
   word stops showing the founder. */

const send = (ws: WebSocket, data: unknown) => { try { ws.send(JSON.stringify(data)); } catch { /* gone */ } };
const MINUTE = 60_000;

export class FounderHub extends DurableObject<Env> {
  private open(tag: string, except?: WebSocket): WebSocket[] {
    return this.ctx.getWebSockets(tag).filter((ws) => ws !== except && ws.readyState === WebSocket.OPEN);
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") return new Response(null, { status: 404 });
    const role = request.headers.get("X-Hub-Role") === "desk" ? "desk" : "watch";
    const pair = new WebSocketPair();
    const [client, server] = [pair[0], pair[1]];
    this.ctx.acceptWebSocket(server, [role]);
    if (role === "desk") {
      await markSeen(this.env);
      await this.ctx.storage.setAlarm(Date.now() + MINUTE);
      await this.broadcastPresence();
    } else {
      send(server, { t: "presence", founder: await founderNow(this.env) });
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    if (!this.ctx.getTags(ws).includes("desk")) {
      /* A watcher may only ask again. */
      send(ws, { t: "presence", founder: await founderNow(this.env) });
      return;
    }
    let msg: { t?: unknown } | null = null;
    try { msg = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw)); } catch { msg = null; }
    if (!msg) return;
    if (msg.t === "seen") { await markSeen(this.env); send(ws, { t: "seen" }); }
    else if (msg.t === "offline") { await markOffline(this.env); await this.broadcastPresence(); }
  }

  /* A desk's socket closing is silence, not leaving (December 10, 2026):
     a phone pauses a tab it is not showing, and that closed the socket
     and marked the founder away mid-conversation. The founder is away
     once the desk says "offline", or after three minutes with no word
     from it (the alarm, presence.ts). */
  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, "closed"); } catch { /* already closed */ }
    if (this.ctx.getTags(ws).includes("desk")) await this.ctx.storage.setAlarm(Date.now() + MINUTE);
  }

  async webSocketError(ws: WebSocket): Promise<void> { await this.webSocketClose(ws, 1011); }

  async alarm(): Promise<void> {
    if (await expireIdle(this.env)) await this.broadcastPresence();
    else if (this.open("desk").length || (await founderNow(this.env))) await this.ctx.storage.setAlarm(Date.now() + MINUTE);
  }

  /* ---------------------------------------- called by the Worker and the rooms */

  /* Something the desk should see. True when a desk is open to see it. */
  async event(e: unknown): Promise<boolean> {
    const desks = this.open("desk");
    for (const ws of desks) send(ws, e);
    return desks.length > 0;
  }

  /* The founder came or went (the desk's own calls, presence.ts). */
  async presenceChanged(): Promise<void> {
    if (await founderNow(this.env)) await this.ctx.storage.setAlarm(Date.now() + MINUTE);
    await this.broadcastPresence();
  }

  async roomOpen(conv: string): Promise<void> {
    const rooms = new Set((await this.ctx.storage.get<string[]>("rooms")) ?? []);
    rooms.add(conv);
    await this.ctx.storage.put("rooms", [...rooms]);
  }

  async roomClosed(conv: string): Promise<void> {
    const rooms = new Set((await this.ctx.storage.get<string[]>("rooms")) ?? []);
    if (!rooms.delete(conv)) return;
    await this.ctx.storage.put("rooms", [...rooms]);
  }

  private async broadcastPresence(): Promise<void> {
    const founder = await founderNow(this.env);
    const data = { t: "presence", founder };
    for (const ws of this.open("watch")) send(ws, data);
    for (const ws of this.open("desk")) send(ws, { t: "presence", online: !!founder });
    const rooms = (await this.ctx.storage.get<string[]>("rooms")) ?? [];
    const ns = this.env.CHAT_ROOM;
    if (!ns) return;
    await Promise.all(rooms.map((c) => ns.get(ns.idFromName(c)).presence(founder).catch(() => {})));
  }
}
