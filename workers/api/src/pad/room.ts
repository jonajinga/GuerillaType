import { DurableObject } from "cloudflare:workers";
import type { Env } from "../env.js";

/* A person's phone and their computer, introduced (plans/keyboards-free.md,
   release 9). One room for each account, named by its id, with one socket for
   the phone and one for the computer; a newer one takes the older one's place.

   It passes on the few messages with which the two open a connection of their own
   (WebRTC), and after that they speak without it. Where a network refuses that,
   it passes the pad's own messages too. It reads none of it but the kind, keeps
   nothing, writes nothing, sets no alarm, and sleeps between messages.

   An opening ends after MINUTES or MESSAGES, whichever comes first. MESSAGES is
   set so that every pad and every game's room in a day stay together under half of
   what the service may do (test/pad.test.ts does the sum). */
export const MINUTES = 30, MESSAGES = 300, BYTES = 8192;
export type Side = "desk" | "phone";
type Att = { as: Side; at: number; n: number };
const KINDS = new Set(["rtc", "do", "turn", "now"]);
const send = (ws: WebSocket, m: unknown) => { try { ws.send(typeof m === "string" ? m : JSON.stringify(m)); } catch { /* gone */ } };

export class PadRoom extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong")); }
  private other(as: Side) { return this.ctx.getWebSockets(as === "desk" ? "phone" : "desk").filter((w) => w.readyState === 1); }
  async fetch(request: Request): Promise<Response> {
    const as = request.headers.get("X-Pad-As");
    if (request.headers.get("Upgrade") !== "websocket" || (as !== "desk" && as !== "phone")) return new Response(null, { status: 404 });
    for (const w of this.ctx.getWebSockets(as)) { try { w.close(4409, "replaced"); } catch { /* gone */ } }
    const pair = new WebSocketPair(), [client, server] = [pair[0], pair[1]];
    this.ctx.acceptWebSocket(server, [as]);
    server.serializeAttachment({ as, at: Date.now(), n: 0 } satisfies Att);
    const there = this.other(as);
    send(server, { t: "room", there: there.length > 0 });
    for (const w of there) send(w, { t: "room", there: true });
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const a = ws.deserializeAttachment() as Att;
    a.n++; ws.serializeAttachment(a);
    if (a.n > MESSAGES || Date.now() - a.at > MINUTES * 60_000) { ws.close(4408, "over"); return; }
    let kind: unknown;
    try { kind = typeof raw === "string" && raw.length <= BYTES ? (JSON.parse(raw) as { t?: unknown }).t : null; } catch { kind = null; }
    if (typeof kind !== "string" || !KINDS.has(kind)) { ws.close(4400, "bad_message"); return; }
    for (const w of this.other(a.as)) send(w, raw as string);
  }
  async webSocketClose(ws: WebSocket): Promise<void> {
    const a = ws.deserializeAttachment() as Att | null; if (!a) return;
    /* One that was replaced has a newer beside it, so the other side is told nothing. */
    if (this.ctx.getWebSockets(a.as).some((w) => w !== ws && w.readyState === 1)) return;
    for (const w of this.other(a.as)) send(w, { t: "room", there: false });
  }
  async webSocketError(ws: WebSocket): Promise<void> { await this.webSocketClose(ws); }
}
