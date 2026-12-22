import { DurableObject } from "cloudflare:workers";
import { hmacSha256 } from "../crypto.js";
import type { Env } from "../env.js";
import { STRIKES } from "../live/limits.js";

/* What every room of several people stands on: the live races' (live/
   room.ts) and the games' (play/seats.ts, play/room.ts). Only what the two
   do alike is here: the room's own storage, its sockets and who is behind
   them, a refusal and the third that closes, a seat's token, and letting a
   socket in. How fast a socket may speak, who may watch, how a block is
   kept and what a round is belong to each room.

   The Worker lets a socket through (the routes) and passes the person's
   number, codename, picture and rank in headers that a browser cannot set.
   A socket remembers them across hibernation, with the seat it holds: `n`,
   or -1 while it holds none. */

const OPEN = 1;
export type Person = { key: string; user: string; handle: string; pic: string | null; rank: number | null; guest: boolean };
export type BaseAtt = Person & { n: number; bad: number };

export const send = (ws: WebSocket, data: unknown) => { try { ws.send(JSON.stringify(data)); } catch { /* gone */ } };

export abstract class RoomBase<Att extends BaseAtt> extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) { super(ctx, env); }

  /* ---- storage ---- */
  protected rows<T>(query: string, ...binds: unknown[]): T[] {
    return this.ctx.storage.sql.exec(query, ...(binds as never[])).toArray() as T[];
  }
  protected run(query: string, ...binds: unknown[]) { this.ctx.storage.sql.exec(query, ...(binds as never[])); }
  protected now() { return Date.now(); }

  /* ---- sockets ---- */
  protected socks(): { ws: WebSocket; att: Att }[] {
    return this.ctx.getWebSockets().filter((ws) => ws.readyState === OPEN)
      .map((ws) => ({ ws, att: ws.deserializeAttachment() as Att }));
  }
  /* Is anyone at this seat, by any socket but `except`? */
  protected isHere(n: number, except?: WebSocket): boolean {
    return this.socks().some((s) => s.ws !== except && s.att.n === n);
  }
  protected err(ws: WebSocket, code: string, close = 0) {
    send(ws, { t: "err", code });
    if (close) { try { ws.close(close, code); } catch { /* gone */ } }
  }
  /* A message that was refused: counted against the socket, and the third
     closes it (B8, B12). */
  protected strike(ws: WebSocket, att: Att, code: string) {
    att.bad++;
    ws.serializeAttachment(att);
    if (att.bad >= STRIKES) { this.err(ws, "too_many_bad", 4408); return; }
    this.err(ws, code);
  }
  protected sign(name: string): Promise<string> { return hmacSha256(this.env.STATE_SECRET, name); }

  /* ---- the way in ---- */
  /* Is there a room to come into? */
  protected abstract isOpen(): boolean;
  /* What a socket of this person starts with. `header` reads one more thing
     the Worker passed, or "": what only one kind of room keeps. */
  protected abstract attOf(who: Person, header: (name: string) => string): Att;

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") return new Response(null, { status: 404 });
    const h = request.headers;
    const text = (k: string) => { try { return decodeURIComponent(h.get(k) || ""); } catch { return ""; } };
    const rank = Number(h.get("X-Live-Rank"));
    const att = this.attOf({
      key: text("X-Live-Key"), user: text("X-Live-User"), handle: text("X-Live-Handle").slice(0, 40),
      pic: text("X-Live-Pic").slice(0, 80) || null, rank: Number.isInteger(rank) && rank > 0 && rank < 100 ? rank : null,
      guest: h.get("X-Live-Guest") === "1",
    }, text);
    const pair = new WebSocketPair();
    const [client, server] = [pair[0], pair[1]];
    if (!att.key || !att.handle || !this.isOpen()) {
      /* Accepted and told, so the browser reads why, then closed. */
      server.accept();
      this.err(server, "not_open", 4404);
      return new Response(null, { status: 101, webSocket: client });
    }
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment(att);
    return new Response(null, { status: 101, webSocket: client });
  }

  abstract webSocketClose(ws: WebSocket, code: number): Promise<void>;
  async webSocketError(ws: WebSocket): Promise<void> { await this.webSocketClose(ws, 1011); }
}
